import React, { useState, useEffect, useRef } from 'react';
import { Search, X, FileText, Bell, Users, Calendar, Award, Download, Building, ArrowRight } from 'lucide-react';
import { StorageService } from '../../services/storageService';
import { getDisplaySchoolName } from '../../utils/defaultAssets';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (page: string, param?: string) => void;
}

export const GlobalSearchModal: React.FC<Props> = ({ isOpen, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Global keydown for Escape and Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // If modal isn't open, open it
          const openEvent = new CustomEvent('open-global-search');
          window.dispatchEvent(openEvent);
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const news = StorageService.getNews();
  const announcements = StorageService.getAnnouncements();
  const teachers = StorageService.getTeachers();
  const agenda = StorageService.getAgenda();
  const achievements = StorageService.getAchievements();
  const downloads = StorageService.getDownloads();
  const facilities = StorageService.getFacilities();

  const q = query.trim().toLowerCase();

  // Search logic
  const filteredNews = q
    ? news.filter(n => n.title.toLowerCase().includes(q) || n.summary.toLowerCase().includes(q))
    : [];

  const filteredAnnouncements = q
    ? announcements.filter(a => a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q))
    : [];

  const filteredTeachers = q
    ? teachers.filter(t => t.name.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q) || t.role.toLowerCase().includes(q))
    : [];

  const filteredAgenda = q
    ? agenda.filter(ev => ev.title.toLowerCase().includes(q) || ev.description.toLowerCase().includes(q))
    : [];

  const filteredAchievements = q
    ? achievements.filter(ac => ac.title.toLowerCase().includes(q) || ac.recipient.toLowerCase().includes(q))
    : [];

  const filteredDownloads = q
    ? downloads.filter(d => d.title.toLowerCase().includes(q) || d.description.toLowerCase().includes(q))
    : [];

  const staticPages = [
    { title: 'Beranda (Home)', page: 'home', desc: 'Halaman utama profil madrasah' },
    { title: 'Profil & Tentang Sekolah', page: 'profil', desc: 'Identitas, sejarah, dan legalitas' },
    { title: 'Visi, Misi & Tujuan', page: 'visi-misi', desc: 'Arah haluan pendidikan Islam unggul' },
    { title: 'Program Unggulan', page: 'program-unggulan', desc: 'Tahfidzul Qur’an & Riset Sains' },
    { title: 'Peminatan / Jurusan', page: 'jurusan', desc: 'MIPA, IPS, Keagamaan' },
    { title: 'SPMB / PPDB 2027/2028', page: 'spmb', desc: 'Penerimaan Murid Baru Online' },
    { title: 'Fasilitas Madrasah', page: 'fasilitas', desc: 'Laboratorium, masjid, perpustakaan' },
    { title: 'Ekstrakurikuler', page: 'ekskul', desc: 'Robotika, IPNU, silat, banjari' },
    { title: 'Kontak & Lokasi', page: 'kontak', desc: 'Alamat Pasuruan, peta, nomor WA' },
    { title: 'Tanya Jawab (FAQ)', page: 'faq', desc: 'Informasi umum & biaya madrasah' },
  ].filter(p => !q || p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q));

  const totalResults =
    filteredNews.length +
    filteredAnnouncements.length +
    filteredTeachers.length +
    filteredAgenda.length +
    filteredAchievements.length +
    filteredDownloads.length +
    (q ? staticPages.length : 0);

  const handleSelect = (page: string, param?: string) => {
    onNavigate(page, param);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 md:p-20 bg-[#0B1B34]/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-[#E2DDD3] overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-[#E2DDD3] gap-3">
          <Search className="w-5 h-5 text-[#13294B] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Ketik kata kunci (misal: Tahfidz, Biaya, Riset, Beasiswa, Guru)..."
            className="w-full text-[#141923] placeholder-[#4B5565]/60 focus:outline-none text-sm sm:text-base bg-transparent"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-[#4B5565] hover:text-[#141923] rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs bg-[#F8F6F1] hover:bg-[#EFECE4] text-[#4B5565] border border-[#E2DDD3] px-2 py-1 rounded font-mono cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Search Results Area */}
        <div className="overflow-y-auto p-4 space-y-4 text-xs sm:text-sm">
          {!q && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8C6723] mb-2">
                Halaman Populer
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {staticPages.slice(0, 6).map((page, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelect(page.page)}
                    className="flex items-center justify-between p-2.5 rounded-lg border border-[#EFECE4] hover:border-[#13294B]/30 hover:bg-[#EBF0F7]/60 text-left transition-colors group cursor-pointer"
                  >
                    <div>
                      <p className="font-medium text-[#141923] group-hover:text-[#13294B]">
                        {page.title}
                      </p>
                      <p className="text-[11px] text-[#4B5565]">{page.desc}</p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#4B5565]/40 group-hover:text-[#13294B] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {q && totalResults === 0 && (
            <div className="py-12 text-center text-[#4B5565]">
              <Search className="w-10 h-10 mx-auto text-[#E2DDD3] mb-2" />
              <p className="font-medium text-[#141923]">Tidak ada hasil untuk "{query}"</p>
              <p className="text-xs text-[#4B5565] mt-1">Coba gunakan kata kunci lain seperti "SPMB", "Prestasi", atau "Tahfidz".</p>
            </div>
          )}

          {/* News Results */}
          {filteredNews.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#13294B] mb-2 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>Berita & Kabar ({filteredNews.length})</span>
              </p>
              <div className="space-y-1.5">
                {filteredNews.map(item => (
                  <button
                    key={item.id}
                    onClick={() => handleSelect('berita-detail', item.slug)}
                    className="w-full text-left p-2.5 rounded-lg hover:bg-[#EBF0F7]/70 transition-colors flex items-start justify-between gap-3 group cursor-pointer"
                  >
                    <div>
                      <p className="font-medium text-[#141923] group-hover:text-[#13294B] line-clamp-1">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#4B5565] line-clamp-1 mt-0.5">
                        {item.summary}
                      </p>
                    </div>
                    <span className="text-[10px] text-[#4B5565] font-mono shrink-0 mt-0.5">{item.date}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Announcements Results */}
          {filteredAnnouncements.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8C6723] mb-2 flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5" />
                <span>Pengumuman ({filteredAnnouncements.length})</span>
              </p>
              <div className="space-y-1.5">
                {filteredAnnouncements.map(item => (
                  <button
                    key={item.id}
                    onClick={() => handleSelect('pengumuman-detail', item.slug)}
                    className="w-full text-left p-2.5 rounded-lg hover:bg-[#F8F6F1] transition-colors flex items-start justify-between gap-3 group cursor-pointer"
                  >
                    <div>
                      <p className="font-medium text-[#141923] group-hover:text-[#8C6723] line-clamp-1">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#4B5565] line-clamp-1 mt-0.5">
                        {item.content}
                      </p>
                    </div>
                    <span className="text-[10px] text-[#4B5565] font-mono shrink-0 mt-0.5">{item.date}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Teachers Results */}
          {filteredTeachers.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#13294B] mb-2 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                <span>Guru & Tenaga Kependidikan ({filteredTeachers.length})</span>
              </p>
              <div className="space-y-1.5">
                {filteredTeachers.map(teacher => (
                  <button
                    key={teacher.id}
                    onClick={() => handleSelect('guru')}
                    className="w-full text-left p-2 rounded-lg hover:bg-[#EBF0F7]/70 transition-colors flex items-center gap-3 group cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#EBF0F7] text-[#13294B] flex items-center justify-center font-bold text-xs shrink-0">
                      {teacher.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-[#141923] group-hover:text-[#13294B]">
                        {teacher.name}, {teacher.title}
                      </p>
                      <p className="text-[11px] text-[#4B5565]">
                        {teacher.role} · {teacher.subject}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Agenda Results */}
          {filteredAgenda.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#13294B] mb-2 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>Agenda Kegiatan ({filteredAgenda.length})</span>
              </p>
              <div className="space-y-1.5">
                {filteredAgenda.map(item => (
                  <button
                    key={item.id}
                    onClick={() => handleSelect('agenda')}
                    className="w-full text-left p-2.5 rounded-lg hover:bg-[#EBF0F7]/70 transition-colors flex items-start justify-between gap-3 group cursor-pointer"
                  >
                    <div>
                      <p className="font-medium text-[#141923] group-hover:text-[#13294B] line-clamp-1">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#4B5565]">
                        {item.startDate} · {item.location}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Downloads Results */}
          {filteredDownloads.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#13294B] mb-2 flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" />
                <span>Dokumen Download ({filteredDownloads.length})</span>
              </p>
              <div className="space-y-1.5">
                {filteredDownloads.map(dl => (
                  <button
                    key={dl.id}
                    onClick={() => handleSelect('download')}
                    className="w-full text-left p-2.5 rounded-lg hover:bg-[#EBF0F7]/70 transition-colors flex items-center justify-between gap-3 group cursor-pointer"
                  >
                    <div>
                      <p className="font-medium text-[#141923] group-hover:text-[#13294B]">
                        {dl.title}
                      </p>
                      <p className="text-[11px] text-[#4B5565]">
                        Format: {dl.fileFormat} · Ukuran: {dl.fileSize}
                      </p>
                    </div>
                    <Download className="w-4 h-4 text-[#13294B] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Hint */}
        <div className="p-3 bg-[#F8F6F1] border-t border-[#E2DDD3] text-[#4B5565] text-[11px] flex items-center justify-between">
          <span>Gunakan <strong>↑</strong> <strong>↓</strong> untuk memilih, <strong>ESC</strong> untuk menutup</span>
          <span className="text-[#13294B] font-semibold">{getDisplaySchoolName(StorageService.getSettings())}</span>
        </div>
      </div>
    </div>
  );
};
