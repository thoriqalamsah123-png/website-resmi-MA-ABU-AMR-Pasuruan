import React, { useState, useEffect, useMemo } from 'react';
import { ArrowRight, ChevronDown, Search, X } from 'lucide-react';
import { FAQItem } from '../types';
import { StorageService } from '../services/storageService';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

interface Props {
  onNavigate: (page: string, param?: string) => void;
}

type CanonicalFaqCategory =
  | 'Pendaftaran'
  | 'Kurikulum'
  | 'Biaya'
  | 'Fasilitas & Asrama'
  | 'Umum';

interface CategoryConfig {
  id: CanonicalFaqCategory;
  label: string;
  title: string;
  description: string;
  actionLabel?: string;
  actionPage?: string;
}

const FAQ_CATEGORY_CONFIGS: readonly CategoryConfig[] = [
  {
    id: 'Pendaftaran',
    label: 'Pendaftaran',
    title: 'Pendaftaran & Jalur Masuk',
    description: 'Jadwal gelombang, syarat berkas, pilihan jalur seleksi, dan tata cara pendaftaran SPMB.',
    actionLabel: 'Buka Portal SPMB',
    actionPage: 'spmb',
  },
  {
    id: 'Kurikulum',
    label: 'Kurikulum',
    title: 'Kurikulum & Peminatan',
    description: 'Kurikulum Merdeka Plus, peminatan MIPA/IPS/Keagamaan, riset, dan program Tahfidzul Qur’an.',
    actionLabel: 'Lihat Kurikulum',
    actionPage: 'kurikulum',
  },
  {
    id: 'Biaya',
    label: 'Biaya',
    title: 'Biaya & Beasiswa',
    description: 'Transparansi biaya pendidikan, skema pembayaran, dan informasi beasiswa prestasi serta tahfidz.',
    actionLabel: 'Lihat Program Beasiswa',
    actionPage: 'program-unggulan',
  },
  {
    id: 'Fasilitas & Asrama',
    label: 'Fasilitas & Asrama',
    title: 'Fasilitas & Asrama',
    description: 'Opsi Full Day School dan Boarding School, laboratorium sains/komputer, serta ekstrakurikuler.',
    actionLabel: 'Jelajahi Fasilitas',
    actionPage: 'fasilitas',
  },
  {
    id: 'Umum',
    label: 'Umum',
    title: 'Informasi Umum & Alumni',
    description: 'Akreditasi, sebaran lulusan PTN/luar negeri, dan layanan informasi madrasah.',
    actionLabel: 'Sebaran Kampus Alumni',
    actionPage: 'alumni',
  },
] as const;

const normalizeFaqCategory = (rawCategory: string): CanonicalFaqCategory => {
  const normalized = (rawCategory || '').trim().toLowerCase();
  if (normalized === 'pendaftaran' || normalized === 'spmb') return 'Pendaftaran';
  if (normalized === 'kurikulum' || normalized === 'akademik') return 'Kurikulum';
  if (normalized === 'biaya') return 'Biaya';
  if (normalized === 'fasilitas & asrama' || normalized === 'fasilitas' || normalized === 'asrama') {
    return 'Fasilitas & Asrama';
  }
  return 'Umum';
};

export const FAQPage: React.FC<Props> = ({ onNavigate }) => {
  const [faqs, setFaqs] = useState<FAQItem[]>(() => StorageService.getFAQs());
  const [selectedCat, setSelectedCat] = useState<'Semua' | CanonicalFaqCategory>('Semua');
  const [search, setSearch] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const initial = StorageService.getFAQs();
    return initial.length > 0 ? new Set([initial[0].id]) : new Set();
  });

  useEffect(() => {
    const handleUpdate = () => {
      setFaqs(StorageService.getFAQs());
    };
    window.addEventListener('ma_azzahrah_data_updated', handleUpdate);
    return () => window.removeEventListener('ma_azzahrah_data_updated', handleUpdate);
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<CanonicalFaqCategory, number> = {
      Pendaftaran: 0,
      Kurikulum: 0,
      Biaya: 0,
      'Fasilitas & Asrama': 0,
      Umum: 0,
    };
    faqs.forEach((item) => {
      const cat = normalizeFaqCategory(item.category);
      counts[cat] += 1;
    });
    return counts;
  }, [faqs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs.filter((item) => {
      const canonicalCat = normalizeFaqCategory(item.category);
      const matchesCat = selectedCat === 'Semua' || canonicalCat === selectedCat;
      const matchesSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        canonicalCat.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [faqs, selectedCat, search]);

  const groupedSections = useMemo(() => {
    return FAQ_CATEGORY_CONFIGS.map((config) => ({
      config,
      items: filtered.filter((item) => normalizeFaqCategory(item.category) === config.id),
    })).filter((group) => group.items.length > 0);
  }, [filtered]);

  const toggleItem = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const allExpanded = filtered.length > 0 && filtered.every((item) => expandedIds.has(item.id));

  const handleToggleAll = () => {
    if (allExpanded) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(filtered.map((item) => item.id)));
    }
  };

  const hasActiveFilter = selectedCat !== 'Semua' || search.trim().length > 0;

  return (
    <div className="space-y-10 pb-16">
      <Breadcrumbs
        items={[
          { label: 'Informasi', page: 'faq' },
          { label: 'Tanya Jawab (FAQ)' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-[#EFECE4] border-y border-[#E2DDD3] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-5">
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723] block">
              Pusat Bantuan &amp; Tanya Jawab
            </span>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141923] max-w-2xl text-balance">
              Pertanyaan yang Sering Diajukan (FAQ)
            </h1>
            <p className="text-[#4B5565] text-xs sm:text-sm max-w-2xl leading-relaxed">
              Pertanyaan dikelompokkan berdasarkan topik agar calon siswa dan orang tua lebih cepat menemukan informasi seputar pendaftaran, kurikulum, biaya pendidikan, dan fasilitas madrasah.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-5 border-t border-[#E2DDD3]">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter kategori FAQ">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCat === 'Semua'}
                onClick={() => setSelectedCat('Semua')}
                className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#13294B] flex items-center gap-1.5 ${
                  selectedCat === 'Semua'
                    ? 'bg-[#13294B] text-white border-[#13294B] shadow-xs'
                    : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
                }`}
              >
                <span>Semua Topik</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    selectedCat === 'Semua' ? 'text-[#E0BE74]' : 'text-[#4B5565]'
                  }`}
                >
                  {faqs.length}
                </span>
              </button>

              {FAQ_CATEGORY_CONFIGS.map((cat) => {
                const isActive = selectedCat === cat.id;
                const count = categoryCounts[cat.id] || 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCat(cat.id)}
                    className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#13294B] flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#13294B] text-white border-[#13294B] shadow-xs'
                        : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isActive ? 'text-[#E0BE74]' : 'text-[#4B5565]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="w-4 h-4 text-[#4B5565] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari pendaftaran, kurikulum, biaya..."
                aria-label="Cari pertanyaan FAQ"
                className="w-full min-h-[40px] pl-9 pr-9 py-2 bg-white border border-[#E2DDD3] rounded-lg text-xs text-[#141923] placeholder:text-[#4B5565] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Hapus kata pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#4B5565] hover:text-[#141923] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Accordion Summary & Expand/Collapse Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2DDD3]">
          <p className="text-xs text-[#4B5565] tabular-nums">
            Menampilkan <strong className="text-[#141923]">{filtered.length}</strong> pertanyaan dalam{' '}
            <strong className="text-[#141923]">{groupedSections.length}</strong> kategori
            {selectedCat !== 'Semua' ? ` · Filter ${selectedCat}` : ''}
          </p>

          {filtered.length > 0 && (
            <button
              type="button"
              onClick={handleToggleAll}
              className="text-xs font-semibold text-[#13294B] hover:text-[#8C6723] hover:underline whitespace-nowrap shrink-0 cursor-pointer py-1"
            >
              {allExpanded ? 'Tutup Semua Jawaban' : 'Buka Semua Jawaban'}
            </button>
          )}
        </div>

        {/* Categorized FAQ Sections */}
        {groupedSections.length === 0 ? (
          <div className="py-14 px-6 text-center bg-white rounded-2xl border border-[#E2DDD3] space-y-3">
            <p className="font-editorial text-lg font-bold text-[#141923]">
              Pertanyaan tidak ditemukan
            </p>
            <p className="text-xs text-[#4B5565] max-w-md mx-auto">
              Belum ada pertanyaan yang cocok dengan kata kunci atau kategori yang dipilih.
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCat('Semua');
                  setSearch('');
                }}
                className="min-h-[40px] px-4 py-2 bg-[#13294B] hover:bg-[#0B1B34] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Reset Pencarian &amp; Filter
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-10">
            {groupedSections.map((group, groupIdx) => {
              const sectionHeadingId = `faq-category-${group.config.id.replace(/\s+/g, '-').toLowerCase()}`;
              const sectionNumber = String(groupIdx + 1).padStart(2, '0');

              return (
                <section
                  key={group.config.id}
                  aria-labelledby={sectionHeadingId}
                  className="space-y-4"
                >
                  {/* Category Section Header */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-[11px] font-semibold">
                        <span className="font-mono text-[#8C6723] tabular-nums">{sectionNumber}</span>
                        <span aria-hidden="true" className="text-[#E2DDD3]">/</span>
                        <span className="uppercase tracking-wider text-[#8C6723]">{group.config.label}</span>
                        <span aria-hidden="true" className="text-[#E2DDD3]">·</span>
                        <span className="text-[#4B5565] tabular-nums">{group.items.length} Pertanyaan</span>
                      </div>
                      <h2
                        id={sectionHeadingId}
                        className="font-editorial text-xl sm:text-2xl font-bold text-[#13294B]"
                      >
                        {group.config.title}
                      </h2>
                      <p className="text-xs text-[#4B5565] max-w-2xl leading-relaxed">
                        {group.config.description}
                      </p>
                    </div>

                    {group.config.actionLabel && group.config.actionPage && (
                      <button
                        type="button"
                        onClick={() => onNavigate(group.config.actionPage!)}
                        className="text-xs font-semibold text-[#13294B] hover:text-[#8C6723] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-end py-1"
                      >
                        <span>{group.config.actionLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#B68D40]" />
                      </button>
                    )}
                  </div>

                  {/* Category Accordion List */}
                  <div className="divide-y divide-[#EFECE4] border border-[#E2DDD3] rounded-2xl bg-white overflow-hidden">
                    {group.items.map((item, idx) => {
                      const isOpen = expandedIds.has(item.id);
                      const headerId = `faq-header-${item.id}`;
                      const panelId = `faq-panel-${item.id}`;
                      const indexLabel = String(idx + 1).padStart(2, '0');

                      return (
                        <div
                          key={item.id}
                          className={`transition-colors duration-150 ${isOpen ? 'bg-[#F8F6F1]' : 'bg-white'}`}
                        >
                          <h3>
                            <button
                              type="button"
                              id={headerId}
                              aria-expanded={isOpen}
                              aria-controls={panelId}
                              onClick={() => toggleItem(item.id)}
                              className="w-full min-h-[56px] text-left px-5 py-4 sm:px-6 sm:py-5 flex items-start justify-between gap-4 cursor-pointer hover:bg-[#F8F6F1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#13294B]"
                            >
                              <div className="flex items-start gap-3.5 min-w-0">
                                <span className="font-mono-data text-xs font-semibold text-[#8C6723] pt-0.5 shrink-0 tabular-nums">
                                  {indexLabel}
                                </span>
                                <span
                                  className={`block font-semibold text-sm sm:text-base leading-snug ${
                                    isOpen ? 'text-[#13294B]' : 'text-[#141923]'
                                  }`}
                                >
                                  {item.question}
                                </span>
                              </div>

                              <span
                                aria-hidden="true"
                                className={`mt-0.5 w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition-colors duration-150 ${
                                  isOpen
                                    ? 'bg-[#13294B] border-[#13294B] text-white'
                                    : 'bg-white border-[#E2DDD3] text-[#4B5565]'
                                }`}
                              >
                                <ChevronDown
                                  className={`w-4 h-4 transition-transform duration-200 motion-reduce:transition-none ${
                                    isOpen ? 'rotate-180' : ''
                                  }`}
                                />
                              </span>
                            </button>
                          </h3>

                          <div
                            id={panelId}
                            role="region"
                            aria-labelledby={headerId}
                            className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
                              isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                            }`}
                          >
                            <div className="overflow-hidden">
                              <div className="px-5 pb-5 pl-12 sm:px-6 sm:pb-6 sm:pl-[3.375rem] text-xs sm:text-sm text-[#4B5565] leading-relaxed max-w-prose">
                                {item.answer}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* Still Have Questions Box */}
        <div className="p-6 sm:p-8 bg-[#EFECE4] rounded-2xl border border-[#E2DDD3] text-center space-y-4 mt-8">
          <div className="space-y-1.5">
            <h2 className="font-editorial text-lg sm:text-xl font-bold text-[#141923]">
              Pertanyaan Anda Belum Terjawab?
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5565] max-w-md mx-auto leading-relaxed">
              Tim layanan informasi dan panitia pendaftaran kami siap membantu menjawab pertanyaan Anda melalui WhatsApp atau telepon.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('kontak')}
              className="min-h-[40px] px-5 py-2.5 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold text-xs rounded-lg transition-colors shadow-xs cursor-pointer whitespace-nowrap"
            >
              Hubungi Panitia Langsung &rarr;
            </button>
            <button
              type="button"
              onClick={() => onNavigate('spmb')}
              className="min-h-[40px] px-5 py-2.5 bg-white hover:bg-[#F8F6F1] border border-[#E2DDD3] hover:border-[#13294B] text-[#13294B] font-semibold text-xs rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Daftar SPMB Online
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
