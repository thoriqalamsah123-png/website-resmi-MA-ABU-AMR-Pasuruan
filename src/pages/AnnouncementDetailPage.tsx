import React, { useState } from 'react';
import { Calendar, User, Download, FileText, ArrowLeft, Check, Sparkles } from 'lucide-react';
import { StorageService } from '../services/storageService';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { triggerDocumentDownload } from '../utils/documentDownload';

interface Props {
  slug: string;
  onNavigate: (page: string, param?: string) => void;
}

export const AnnouncementDetailPage: React.FC<Props> = ({ slug, onNavigate }) => {
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [item, setItem] = useState(() => StorageService.getAnnouncementBySlug(slug));

  React.useEffect(() => {
    const handleUpdate = () => {
      setItem(StorageService.getAnnouncementBySlug(slug));
    };
    handleUpdate();
    window.addEventListener('ma_azzahrah_data_updated', handleUpdate);
    return () => window.removeEventListener('ma_azzahrah_data_updated', handleUpdate);
  }, [slug]);

  if (!item) {
    return (
      <div className="max-w-3xl mx-auto py-20 px-4 text-center space-y-4">
        <h1 className="font-editorial text-2xl font-bold text-[#141923]">Pengumuman Tidak Ditemukan</h1>
        <button
          onClick={() => onNavigate('pengumuman')}
          className="px-4 py-2 bg-[#13294B] hover:bg-[#0B1B34] text-white text-xs rounded-lg font-medium"
        >
          Kembali ke Daftar Pengumuman
        </button>
      </div>
    );
  }

  const handleDownload = () => {
    setDownloading(true);
    try {
      const settings = StorageService.getSettings();
      triggerDocumentDownload({
        title: item.title,
        category: item.category,
        date: item.date,
        author: item.author,
        fileFormat: 'Dokumen Pengumuman',
        fileSize: item.attachmentSize || '350 KB',
        content: item.content,
        fileUrl: item.attachmentUrl,
        attachmentName: item.attachmentName,
        schoolName: settings.schoolName,
        schoolAddress: `${settings.address}, ${settings.city}, ${settings.province}`,
      });
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 4000);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      <Breadcrumbs
        items={[
          { label: 'Informasi', page: 'pengumuman' },
          { label: 'Pengumuman Resmi', page: 'pengumuman' },
          { label: item.title },
        ]}
        onNavigate={onNavigate}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-white p-6 sm:p-10 rounded-2xl border border-[#E2DDD3] shadow-xs space-y-6">
          
          <div className="space-y-3 border-b border-[#E2DDD3] pb-5">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-[10px] text-[#8C6723]">
                Kategori: {item.category}
              </span>
              <span className="text-[#E2DDD3]">·</span>
              <span className="text-[#4B5565]">{item.date}</span>
            </div>

            <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#141923] leading-snug">
              {item.title}
            </h1>

            <div className="text-xs text-[#4B5565]">
              Diterbitkan oleh: <strong className="text-[#141923]">{item.author}</strong> · MA AZ ZAHRAH Pasuruan
            </div>
          </div>

          {/* Announcement Full Content */}
          <div className="prose text-xs sm:text-sm text-[#4B5565] leading-relaxed space-y-4 font-sans whitespace-pre-line">
            {item.content}
          </div>

          {/* Attachment Box */}
          {item.attachmentName && (
            <div className="p-4 sm:p-5 bg-[#F8F6F1] rounded-xl border border-[#E2DDD3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#EFECE4] text-[#8C6723] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-[#141923]">{item.attachmentName}</h4>
                  <p className="text-[11px] text-[#4B5565]">Ukuran: {item.attachmentSize} · Format Dokumen Resmi PDF</p>
                </div>
              </div>

              <button
                onClick={handleDownload}
                disabled={downloading}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs whitespace-nowrap self-start sm:self-auto ${
                  downloadSuccess
                    ? 'bg-[#8C6723] text-white'
                    : 'bg-[#13294B] hover:bg-[#0B1B34] text-white'
                }`}
              >
                {downloadSuccess ? (
                  <>
                    <Check className="w-4 h-4 text-[#E0BE74]" />
                    <span>Dokumen Berhasil Diunduh!</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>{downloading ? 'Mengunduh...' : 'Unduh Dokumen'}</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Footer Back */}
          <div className="pt-4 border-t border-[#EFECE4] flex items-center justify-between text-xs">
            <button
              onClick={() => onNavigate('pengumuman')}
              className="font-medium text-[#4B5565] hover:text-[#141923] flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Semua Pengumuman</span>
            </button>
            <button
              onClick={() => onNavigate('spmb')}
              className="font-bold text-[#13294B] hover:text-[#8C6723] hover:underline"
            >
              Info Pendaftaran SPMB &rarr;
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
