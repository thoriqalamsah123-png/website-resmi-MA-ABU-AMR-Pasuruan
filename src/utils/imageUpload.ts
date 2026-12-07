/**
 * Utility to process and compress uploaded image files to Base64 Data URL.
 * Resizes and compresses images client-side so each document stays safely
 * below Firestore's 1 MiB limit and avoids saturating browser localStorage.
 */

export interface CompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0 to 1
  preserveTransparency?: boolean;
  maxSizeBytes?: number; // target maximum decoded byte budget (default ~400 KB)
}

const DEFAULT_MAX_SIZE_BYTES = 400 * 1024; // ~400 KB (~548 KB Base64), well below Firestore's 1 MiB doc limit

const encodeCanvasWithBudget = (
  sourceImg: HTMLImageElement,
  initialWidth: number,
  initialHeight: number,
  initialQuality: number,
  preserveTransparency: boolean,
  maxBase64Length: number
): string => {
  let width = Math.max(1, Math.round(initialWidth));
  let height = Math.max(1, Math.round(initialHeight));

  const tryRender = (w: number, h: number, mime: string, q: number): string => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Gagal menginisialisasi canvas untuk kompresi gambar.');
    }

    if (mime === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.clearRect(0, 0, w, h);
    }

    ctx.drawImage(sourceImg, 0, 0, w, h);
    return canvas.toDataURL(mime, q);
  };

  // Prefer WebP when transparency is explicitly requested (supports alpha + lossy compression);
  // fall back to JPEG for photos so PNG screenshots don't balloon to 2-4 MB.
  let outputMime = preserveTransparency ? 'image/webp' : 'image/jpeg';
  let dataUrl = tryRender(width, height, outputMime, initialQuality);

  // Some browsers don't support WebP encoding and silently return image/png
  if (preserveTransparency && !dataUrl.startsWith('data:image/webp')) {
    // If PNG is already within budget, keep transparency; otherwise convert to JPEG to stay publishable
    if (dataUrl.length <= maxBase64Length) {
      return dataUrl;
    }
    outputMime = 'image/jpeg';
    dataUrl = tryRender(width, height, outputMime, initialQuality);
  }

  if (dataUrl.length <= maxBase64Length) {
    return dataUrl;
  }

  // Adaptive quality & dimension step-down loop until within safe Firestore/storage budget
  const qualitySteps = [
    Math.min(initialQuality, 0.78),
    0.65,
    0.52,
    0.42,
  ];

  for (let dimPass = 0; dimPass < 4; dimPass++) {
    for (const q of qualitySteps) {
      dataUrl = tryRender(width, height, outputMime, q);
      if (dataUrl.length <= maxBase64Length) {
        return dataUrl;
      }
    }
    // Scale dimensions down by 22% each pass if still too large
    width = Math.max(320, Math.round(width * 0.78));
    height = Math.max(240, Math.round(height * 0.78));
  }

  // Final guaranteed compact JPEG fallback if transparent WebP couldn't shrink enough
  if (outputMime !== 'image/jpeg') {
    dataUrl = tryRender(width, height, 'image/jpeg', 0.55);
  }

  return dataUrl;
};

export const compressImageFile = (
  file: File,
  options: CompressOptions = {}
): Promise<string> => {
  return new Promise((resolve, reject) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      reject(new Error('Berkas yang dipilih harus berupa file gambar (JPG, PNG, WebP, SVG).'));
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      reject(new Error('Ukuran file terlalu besar (maksimal 15 MB). Silakan pilih gambar yang lebih kecil.'));
      return;
    }

    const {
      maxWidth = 1280,
      maxHeight = 1280,
      quality = 0.82,
      preserveTransparency = false,
      maxSizeBytes = DEFAULT_MAX_SIZE_BYTES,
    } = options;

    const maxBase64Length = Math.round(maxSizeBytes * 1.37);

    // For SVG files, read directly if compact; otherwise reject oversized vector files
    if (file.type === 'image/svg+xml') {
      if (file.size > maxSizeBytes) {
        reject(new Error('File SVG terlalu besar (maksimal 400 KB). Gunakan SVG yang lebih ringkas atau format PNG/JPG.'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        try {
          let width = img.width;
          let height = img.height;

          // Calculate scaled dimensions maintaining aspect ratio
          if (width > maxWidth || height > maxHeight) {
            if (width / height > maxWidth / maxHeight) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            } else {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          const dataUrl = encodeCanvasWithBudget(
            img,
            width,
            height,
            quality,
            preserveTransparency,
            maxBase64Length
          );
          resolve(dataUrl);
        } catch (err) {
          reject(err instanceof Error ? err : new Error('Gagal mengompres gambar.'));
        }
      };

      img.onerror = () => {
        reject(new Error('Gagal memuat gambar untuk diproses. Pastikan berkas gambar tidak rusak.'));
      };

      img.src = e.target?.result as string;
    };

    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};

/**
 * Triggers a file picker dialog and returns the compressed base64 data URL
 */
export const openImageFileDialog = (options: CompressOptions = {}): Promise<string> => {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/webp,image/svg+xml,image/gif';
    input.style.display = 'none';

    input.onchange = async () => {
      if (input.files && input.files[0]) {
        try {
          const dataUrl = await compressImageFile(input.files[0], options);
          resolve(dataUrl);
        } catch (error) {
          reject(error);
        } finally {
          document.body.removeChild(input);
        }
      } else {
        document.body.removeChild(input);
      }
    };

    input.oncancel = () => {
      document.body.removeChild(input);
    };

    document.body.appendChild(input);
    input.click();
  });
};
