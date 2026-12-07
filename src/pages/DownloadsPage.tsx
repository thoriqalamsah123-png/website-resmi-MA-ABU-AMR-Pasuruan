import React, { useState, useEffect } from 'react';
import { Download, FileText, Search, CheckCircle2, Clock } from 'lucide-react';
import { DownloadItem } from '../types';
import { StorageService } from '../services/storageService';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { triggerDocumentDownload } from '../utils/documentDownload';

interface Props {
  onNavigate: (page: string, param?: string) => void;
}

export const DownloadsPage: React.FC<Props> = ({ onNavigate }) => {
  const [downloads, setDownloads] = useState<DownloadItem[]>(() => StorageService.getDownloads());
  const [selectedCat, setSelectedCat] = useState('Semua');
  const [search, setSearch] = useState('');
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  useEffect(() => {
    const handleUpdate = () => {
      setDownloads(StorageService.getDownloads());
    };
    window.addEventListener('ma_azzahrah_data_updated', handleUpdate);
    return () => window.removeEventListener('ma_azzahrah_data_updated', handleUpdate);
  }, []);

  const categories = ['Semua', 'Brosur', 'Formulir', 'Kalender', 'Modul', 'Surat Edaran'];

  const filtered = downloads.filter((d) => {
    const matchesCat = selectedCat === 'Semua' || d.category === selectedCat;
    const matchesSearch =
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.description.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleDownload = (item: DownloadItem) => {
    const settings = StorageService.getSettings();
    triggerDocumentDownload({
      title: item.title,
      category: item.category,
      date: item.date,
      fileFormat: item.fileFormat,
      fileSize: item.fileSize,
      description: item.description,
      fileUrl: item.fileUrl,
      schoolName: settings.schoolName,
      schoolAddress: `${settings.address}, ${settings.city}, ${settings.province}`,
    });
    StorageService.incrementDownloadCount(item.id);
    setDownloads(StorageService.getDownloads());
    setDownloadSuccess(item.title);
    setTimeout(() => setDownloadSuccess(null), 3500);
  };

  return (
    <div className="space-y-10 pb-16">
      <Breadcrumbs
        items={[
          { label: 'Informasi', page: 'download' },
          { label: 'Download Center' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-[#EFECE4] border-y border-[#E2DDD3] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
            Pusat Unduhan Dokumen
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141923]">
            Download Center MA AZ ZAHRAH
          </h1>
          <p className="text-[#4B5565] text-xs sm:text-sm max-w-2xl leading-relaxed">
            Akses dan unduh berkas resmi madrasah: brosur SPMB, formulir cetak, kalender akademik, modul pembelajaran, dan surat edaran.
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#E2DDD3]">
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCat(cat)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                    selectedCat === cat
                      ? 'bg-[#13294B] text-white border-[#13294B] shadow-xs'
                      : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#4B5565] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama dokumen..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-[#E2DDD3] rounded-lg text-xs text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        {downloadSuccess && (
          <div className="p-3 bg-[#EBF0F7] border border-[#13294B]/20 text-[#13294B] text-xs rounded-xl flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-[#13294B] shrink-0" />
            <span>Dokumen <strong>"{downloadSuccess}"</strong> berhasil disiapkan dan diunduh.</span>
          </div>
        )}

        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white p-5 rounded-xl border border-[#E2DDD3] hover:border-[#13294B]/40 transition-colors shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-[#EBF0F7] text-[#13294B] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[11px] text-[#4B5565]">
                    <span className="font-bold uppercase tracking-wider text-[10px] text-[#8C6723]">{item.category}</span>
                    <span>·</span>
                    <span>{item.date}</span>
                    <span>·</span>
                    <span>Format: {item.fileFormat}</span>
                    <span>·</span>
                    <span>Ukuran: {item.fileSize}</span>
                  </div>
                  <h3 className="font-editorial text-base font-bold text-[#141923] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#4B5565] leading-relaxed max-w-xl">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#EFECE4]">
                <span className="text-[11px] text-[#4B5565] font-mono-data">
                  {item.downloadCount} kali diunduh
                </span>
                <button
                  onClick={() => handleDownload(item)}
                  className="px-4 py-2 bg-[#13294B] hover:bg-[#0B1B34] text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh Berkas</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
