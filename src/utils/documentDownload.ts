export interface DocumentDownloadPayload {
  title: string;
  category?: string;
  date?: string;
  author?: string;
  fileFormat?: string;
  fileSize?: string;
  description?: string;
  content?: string;
  fileUrl?: string;
  attachmentName?: string;
  schoolName?: string;
  schoolAddress?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function toSafeFilename(name: string, ext: string): string {
  const base = name
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'dokumen-madrasah';
  return `${base}.${ext}`;
}

export function triggerDocumentDownload(payload: DocumentDownloadPayload): void {
  const {
    title,
    category = 'Dokumen Resmi',
    date = '-',
    author = 'Sekretariat Madrasah',
    fileFormat = 'Dokumen',
    fileSize = '-',
    description = '',
    content = '',
    fileUrl,
    attachmentName,
    schoolName = 'MA AZ ZAHRAH KOTA PASURUAN',
    schoolAddress = 'Jl. Gatot Subroto, Petahunan, Kec. Gadingrejo, Kota Pasuruan, Jawa Timur',
  } = payload;

  // Jika tersedia URL file eksternal atau data URL asli, langsung unduh file tersebut
  if (fileUrl && fileUrl.trim()) {
    const trimmed = fileUrl.trim();
    const link = document.createElement('a');
    link.href = trimmed;
    link.download = attachmentName || toSafeFilename(title, fileFormat.toLowerCase() === 'pdf' ? 'pdf' : 'dat');
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  // Hasilkan lembar dokumen HTML resmi siap cetak agar unduhan selalu nyata dan dapat dibuka di semua perangkat
  const bodyContent = (content || description || 'Dokumen informasi resmi madrasah.')
    .split(/\n+/)
    .filter((p) => p.trim().length > 0)
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} - ${escapeHtml(schoolName)}</title>
  <style>
    body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; color: #141923; background: #F8F6F1; margin: 0; padding: 32px 16px; line-height: 1.7; }
    .sheet { max-width: 820px; margin: 0 auto; background: #ffffff; border: 1px solid #E2DDD3; border-radius: 12px; padding: 40px; box-shadow: 0 10px 30px rgba(19,41,75,0.05); }
    .header { border-bottom: 2px solid #13294B; padding-bottom: 18px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; }
    .school { font-size: 18px; font-weight: 800; color: #13294B; letter-spacing: 0.02em; margin: 0; }
    .addr { font-size: 12px; color: #4B5565; margin: 4px 0 0; }
    .badge { display: inline-block; background: #EBF0F7; color: #13294B; border: 1px solid #C8D4E6; padding: 4px 12px; border-radius: 6px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; }
    h1 { font-size: 24px; color: #141923; margin: 0 0 16px; line-height: 1.35; }
    .meta { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 13px; background: #F8F6F1; border-radius: 8px; overflow: hidden; }
    .meta td { padding: 8px 14px; border-bottom: 1px solid #E2DDD3; }
    .meta td:first-child { width: 170px; font-weight: 600; color: #4B5565; }
    .content p { margin: 0 0 14px; font-size: 15px; color: #141923; }
    .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #E2DDD3; display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #4B5565; flex-wrap: wrap; gap: 12px; }
    .print-btn { background: #13294B; color: #ffffff; border: none; padding: 8px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 12px; }
    @media print { body { background: #ffffff; padding: 0; } .sheet { border: none; box-shadow: none; padding: 0; } .print-btn { display: none; } }
  </style>
</head>
<body>
  <article class="sheet">
    <header class="header">
      <div>
        <p class="school">${escapeHtml(schoolName)}</p>
        <p class="addr">${escapeHtml(schoolAddress)}</p>
      </div>
      <span class="badge">${escapeHtml(category)}</span>
    </header>
    <h1>${escapeHtml(title)}</h1>
    <table class="meta">
      <tr><td>Kategori</td><td>${escapeHtml(category)}</td></tr>
      <tr><td>Tanggal Dokumen</td><td>${escapeHtml(date)}</td></tr>
      <tr><td>Penyusun / Unit</td><td>${escapeHtml(author)}</td></tr>
      <tr><td>Referensi Berkas</td><td>${escapeHtml(attachmentName || `${title} (${fileFormat} • ${fileSize})`)}</td></tr>
    </table>
    <section class="content">
      ${bodyContent}
    </section>
    <footer class="footer">
      <span>Diunduh dari Portal Resmi ${escapeHtml(schoolName)}</span>
      <button class="print-btn" onclick="window.print()">Cetak / Simpan sebagai PDF</button>
    </footer>
  </article>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = toSafeFilename(attachmentName || title, 'html');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
}
