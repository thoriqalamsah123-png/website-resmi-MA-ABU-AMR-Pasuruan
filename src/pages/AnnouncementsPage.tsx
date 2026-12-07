import React, { useState, useEffect } from 'react';
import { Bell, Calendar, Download, FileText, ArrowRight, Search, Sparkles } from 'lucide-react';
import { AnnouncementItem } from '../types';
import { StorageService } from '../services/storageService';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

interface Props {
  onNavigate: (page: string, param?: string) => void;
}

export const AnnouncementsPage: React.FC<Props> = ({ onNavigate }) => {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(() => StorageService.getAnnouncements());
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('Semua');

  useEffect(() => {
    const handleUpdate = () => {
      setAnnouncements(StorageService.getAnnouncements());
    };
    window.addEventListener('ma_azzahrah_data_updated', handleUpdate);
    return () => window.removeEventListener('ma_azzahrah_data_updated', handleUpdate);
  }, []);

  const categories = ['Semua', 'SPMB', 'Akademik', 'Ujian', 'Libur', 'Umum'];

  const filtered = announcements.filter((a) => {
    const matchesCat = filterCat === 'Semua' || a.category === filterCat;
    const matchesSearch =
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.content.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-10 pb-16">
      <Breadcrumbs
        items={[
          { label: 'Informasi', page: 'pengumuman' },
          { label: 'Pengumuman Resmi' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-[#EFECE4] border-y border-[#E2DDD3] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
            Pemberitahuan Institusi
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141923]">
            Pengumuman Resmi Madrasah
          </h1>
          <p className="text-[#4B5565] text-xs sm:text-sm max-w-2xl leading-relaxed">
            Surat edaran, jadwal SPMB, agenda ujian, dan instruksi resmi dari pimpinan MA AZ ZAHRAH Kota Pasuruan.
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#E2DDD3]">
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCat(cat)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                    filterCat === cat
                      ? 'bg-[#13294B] text-white border-[#13294B]'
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
                placeholder="Cari pengumuman..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-[#E2DDD3] rounded-lg text-xs text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        {filtered.map((ann) => (
          <div
            key={ann.id}
            className="bg-white p-6 rounded-xl border border-[#E2DDD3] hover:border-[#13294B]/40 transition-colors shadow-xs space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold uppercase tracking-wider text-[10px] text-[#8C6723]">
                  {ann.category}
                </span>
                <span className="text-[#E2DDD3]">·</span>
                <span className="text-[#4B5565]">{ann.date}</span>
              </div>
              <span className="text-[#4B5565] text-[11px]">Oleh: {ann.author}</span>
            </div>

            <h2
              onClick={() => onNavigate('pengumuman-detail', ann.slug)}
              className="font-editorial text-lg sm:text-xl font-bold text-[#141923] hover:text-[#13294B] cursor-pointer leading-snug"
            >
              {ann.title}
            </h2>

            <p className="text-xs sm:text-sm text-[#4B5565] line-clamp-3 leading-relaxed">
              {ann.content}
            </p>

            <div className="pt-3 border-t border-[#EFECE4] flex flex-wrap items-center justify-between gap-3 text-xs">
              {ann.attachmentName ? (
                <div className="flex items-center gap-2 text-[#141923] bg-[#F8F6F1] px-3 py-1.5 rounded-lg border border-[#E2DDD3]">
                  <FileText className="w-3.5 h-3.5 text-[#8C6723]" />
                  <span className="font-medium truncate max-w-xs">{ann.attachmentName}</span>
                  <span className="text-[#4B5565] font-mono text-[11px]">({ann.attachmentSize})</span>
                </div>
              ) : (
                <span className="text-[#4B5565]">Tidak ada lampiran berkas</span>
              )}

              <button
                onClick={() => onNavigate('pengumuman-detail', ann.slug)}
                className="font-bold text-[#13294B] hover:text-[#8C6723] flex items-center gap-1"
              >
                <span>Baca Lengkap & Unduh</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
