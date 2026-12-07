import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../services/firebase';
import { compressImageFile, CompressOptions } from './imageUpload';

export interface UploadedMediaResult {
  url: string;
  storagePath?: string;
  source: 'firebase-storage' | 'inline-compressed';
}

export interface MediaUploadOptions extends CompressOptions {
  folder?: 'cover' | 'inline' | 'general';
}

const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'image/gif',
]);

const MAX_RAW_FILE_BYTES = 15 * 1024 * 1024; // 15 MB raw guard
const inFlightUploads = new Map<string, Promise<UploadedMediaResult>>();

function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0]?.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binaryStr = atob(parts[1] || '');
  const len = binaryStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

/**
 * Uploads an image safely with:
 * - Strict MIME and size validation
 * - Duplicate concurrent click/upload protection
 * - Client-side adaptive compression
 * - Firebase Storage attempt (when bucket is active) with graceful compact Data URL fallback
 */
export async function uploadImageFile(
  file: File,
  options: MediaUploadOptions = {}
): Promise<UploadedMediaResult> {
  if (!ALLOWED_IMAGE_MIMES.has(file.type.toLowerCase()) && !file.type.startsWith('image/')) {
    throw new Error('Format file tidak didukung. Gunakan JPG, PNG, WebP, atau SVG.');
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('Ukuran file melebihi batas 15 MB. Silakan pilih gambar yang lebih kecil.');
  }

  const folder = options.folder || 'general';
  const dedupeKey = `${folder}:${file.name}:${file.size}:${file.lastModified}`;
  const activeUpload = inFlightUploads.get(dedupeKey);
  if (activeUpload) {
    return activeUpload;
  }

  const task = (async (): Promise<UploadedMediaResult> => {
    const defaultBudget = folder === 'inline' ? 140 * 1024 : folder === 'cover' ? 280 * 1024 : 360 * 1024;
    const compressedDataUrl = await compressImageFile(file, {
      maxWidth: folder === 'inline' ? 1080 : 1200,
      maxHeight: folder === 'inline' ? 960 : 800,
      quality: 0.8,
      preserveTransparency: false,
      maxSizeBytes: defaultBudget,
      ...options,
    });

    // Try Firebase Storage first if initialized, with short timeout so UI never hangs
    if (storage && typeof navigator !== 'undefined' && navigator.onLine !== false) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-60) || 'image.jpg';
      const storagePath = `news/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safeName}`;
      const storageRef = ref(storage, storagePath);

      try {
        const uploadBlob =
          file.type === 'image/svg+xml' ? file : dataUrlToBlob(compressedDataUrl);

        const downloadUrl = await Promise.race<string>([
          (async () => {
            await uploadBytes(storageRef, uploadBlob, {
              contentType: uploadBlob.type || 'image/jpeg',
              cacheControl: 'public,max-age=31536000',
            });
            return getDownloadURL(storageRef);
          })(),
          new Promise<string>((_, reject) =>
            setTimeout(() => reject(new Error('Storage upload timeout')), 3500)
          ),
        ]);

        return {
          url: downloadUrl,
          storagePath,
          source: 'firebase-storage',
        };
      } catch {
        // Attempt clean cleanup if partial object exists, then fall back safely
        deleteObject(storageRef).catch(() => {});
      }
    }

    return {
      url: compressedDataUrl,
      source: 'inline-compressed',
    };
  })();

  inFlightUploads.set(dedupeKey, task);
  try {
    return await task;
  } finally {
    inFlightUploads.delete(dedupeKey);
  }
}

/**
 * Deletes an old image from Firebase Storage ONLY after its replacement or item removal succeeds.
 */
export async function deleteStorageMedia(storagePath?: string): Promise<void> {
  if (!storage || !storagePath) return;
  try {
    await deleteObject(ref(storage, storagePath));
  } catch {
    // Ignore already-deleted or unprovisioned storage errors cleanly
  }
}
