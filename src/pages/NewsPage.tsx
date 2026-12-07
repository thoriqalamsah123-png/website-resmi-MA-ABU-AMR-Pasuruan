import React, { useState, useEffect, useMemo } from 'react';
import { Search, ArrowRight, ExternalLink, X, Bell, BookOpen } from 'lucide-react';
import { NewsItem, AnnouncementItem, SiteSettings } from '../types';
import { StorageService, parseIndonesianDate } from '../services/storageService';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { BlogspotIcon } from '../components/common/BrandIcons';

interface Props {
  settings?: SiteSettings;
  onNavigate: (page: string, param?: string) => void;
}

type FeedCategory =
  | 'Semua'
  | 'Akademik'
  | 'Kesiswaan'
  | 'Prestasi'
  | 'Keagamaan'
  | 'Kegiatan'
  | 'Artikel'
  | 'Pengumuman';

interface UnifiedFeedEntry {
  id: string;
  kind: 'news' | 'announcement';
  slug: string;
  title: string;
  category: string;
  summary: string;
  author: string;
  date: string;
  readTime: string;
  featuredImage?: string;
  tags: string[];
  isImportant?: boolean;
  timestamp: number;
}

const FILTER_CATEGORIES: FeedCategory[] = [
  'Semua',
  'Akademik',
  'Kesiswaan',
  'Prestasi',
  'Keagamaan',
  'Kegiatan',
  'Artikel',
  'Pengumuman',
];

export const NewsPage: React.FC<Props> = ({ settings, onNavigate }) => {
  const [news, setNews] = useState<NewsItem[]>(() => StorageService.getNews(false));
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(() => StorageService.getAnnouncements());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FeedCategory>('Semua');
  const [visibleCount, setVisibleCount] = useState(9);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const handleUpdate = () => {
      setNews(StorageService.getNews(false));
      setAnnouncements(StorageService.getAnnouncements());
    };
    window.addEventListener('ma_azzahrah_data_updated', handleUpdate);
    return () => window.removeEventListener('ma_azzahrah_data_updated', handleUpdate);
  }, []);

  useEffect(() => {
    setVisibleCount(9);
  }, [selectedCategory, searchQuery]);

  const unifiedItems = useMemo<UnifiedFeedEntry[]>(() => {
    const newsEntries: UnifiedFeedEntry[] = news.map((item) => ({
      id: item.id,
      kind: 'news',
      slug: item.slug,
      title: item.title,
      category: item.category,
      summary: item.summary,
      author: item.author,
      date: item.date,
      readTime: item.readTime || '3 min baca',
      featuredImage: item.featuredImage,
      tags: Array.isArray(item.tags) ? item.tags : [],
      timestamp: parseIndonesianDate(item.date, item.id, item.createdAt),
    }));

    const annEntries: UnifiedFeedEntry[] = announcements.map((ann) => ({
      id: ann.id,
      kind: 'announcement',
      slug: ann.slug,
      title: ann.title,
      category: 'Pengumuman',
      summary: ann.content,
      author: ann.author || 'Sekretariat MA Az Zahrah',
      date: ann.date,
      readTime: ann.attachmentName ? `Lampiran ${ann.attachmentName}` : 'Edaran Resmi',
      tags: ['Pengumuman', ann.category],
      isImportant: ann.isImportant,
      timestamp: parseIndonesianDate(ann.date, ann.id),
    }));

    return [...newsEntries, ...annEntries].sort((a, b) => b.timestamp - a.timestamp);
  }, [news, announcements]);

  const matchesCategory = (item: UnifiedFeedEntry, cat: FeedCategory): boolean => {
    if (cat === 'Semua') return true;
    if (cat === 'Pengumuman') {
      return item.kind === 'announcement' || item.category === 'Pengumuman';
    }
    if (cat === 'Artikel') {
      return item.kind === 'news' && item.category !== 'Pengumuman';
    }
    if (cat === 'Akademik') {
      return (
        item.category === 'Akademik' ||
        (item.kind === 'announcement' && item.tags.includes('Akademik'))
      );
    }
    return item.category === cat;
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<FeedCategory, number> = {
      Semua: unifiedItems.length,
      Akademik: 0,
      Kesiswaan: 0,
      Prestasi: 0,
      Keagamaan: 0,
      Kegiatan: 0,
      Artikel: 0,
      Pengumuman: 0,
    };
    for (const cat of FILTER_CATEGORIES) {
      if (cat === 'Semua') continue;
      counts[cat] = unifiedItems.filter((item) => matchesCategory(item, cat)).length;
    }
    return counts;
  }, [unifiedItems]);

  const filteredNews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return unifiedItems.filter((item) => {
      if (!matchesCategory(item, selectedCategory)) return false;
      if (!q) return true;
      return (
        (item.title || '').toLowerCase().includes(q) ||
        (item.summary || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [unifiedItems, selectedCategory, searchQuery]);

  const handleOpenItem = (item: UnifiedFeedEntry) => {
    if (item.kind === 'announcement') {
      onNavigate('pengumuman-detail', item.slug);
    } else {
      onNavigate('berita-detail', item.slug);
    }
  };

  const handleImageError = (id: string) => {
    setBrokenImages((prev) => ({ ...prev, [id]: true }));
  };

  const renderCardMedia = (item: UnifiedFeedEntry, isLead = false) => {
    const showFallback = !item.featuredImage || brokenImages[item.id];
    if (showFallback) {
      return (
        <div
          className={`w-full h-full flex flex-col items-center justify-center p-6 text-center ${
            item.kind === 'announcement'
              ? 'bg-gradient-to-br from-[#0B1B34] via-[#13294B] to-[#1D3B68] text-white'
              : 'bg-gradient-to-br from-[#EFECE4] via-[#F8F6F1] to-[#EBF0F7] text-[#141923]'
          }`}
        >
          {item.kind === 'announcement' ? (
            <Bell className="w-8 h-8 text-[#E0BE74] mb-2" aria-hidden="true" />
          ) : (
            <BookOpen className="w-8 h-8 text-[#13294B] mb-2" aria-hidden="true" />
          )}
          <span className="text-[11px] uppercase tracking-widest font-semibold opacity-80">
            {item.category}
          </span>
          {isLead && (
            <span className="font-editorial text-sm mt-1 max-w-xs line-clamp-2 opacity-90">
              {item.title}
            </span>
          )}
        </div>
      );
    }

    return (
      <img
        src={item.featuredImage}
        alt={item.title}
        onError={() => handleImageError(item.id)}
        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        referrerPolicy="no-referrer"
      />
    );
  };

  const hasActiveFilter = selectedCategory !== 'Semua' || searchQuery.trim().length > 0;
  const visibleItems = filteredNews.slice(0, visibleCount);
  const leadItem = visibleItems.length > 0 ? visibleItems[0] : null;
  const gridItems = visibleItems.length > 1 ? visibleItems.slice(1) : [];
  const hasMoreItems = filteredNews.length > visibleCount;

  return (
    <div className="space-y-10 pb-16">
      <Breadcrumbs
        items={[
          { label: 'Informasi', page: 'berita' },
          { label: 'Warta & Berita' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-[#EFECE4] border-y border-[#E2DDD3] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-5">
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723] block">
              Portal Berita & Informasi Resmi
            </span>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141923] max-w-2xl">
              Warta MA AZ ZAHRAH Kota Pasuruan
            </h1>
            <p className="text-[#4B5565] text-xs sm:text-sm max-w-2xl leading-relaxed">
              Telusuri berita akademik, kegiatan kesiswaan, capaian prestasi, artikel madrasah, dan pengumuman resmi dalam satu indeks yang terstruktur.
            </p>
          </div>

          {/* Filter & Search Toolbar */}
          <div className="pt-5 border-t border-[#E2DDD3] space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Filter kategori berita"
                className="flex flex-wrap items-center gap-1.5"
              >
                {FILTER_CATEGORIES.map((cat) => {
                  const isActive = selectedCategory === cat;
                  const count = categoryCounts[cat];
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(cat)}
                      className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#13294B] ${
                        isActive
                          ? 'bg-[#13294B] text-white border-[#13294B] shadow-xs'
                          : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
                      }`}
                    >
                      <span>{cat}</span>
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
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari judul, topik, atau tagar..."
                  aria-label="Cari berita dan artikel"
                  className="w-full min-h-[40px] pl-9 pr-9 py-2 bg-white border border-[#E2DDD3] rounded-lg text-xs text-[#141923] placeholder:text-[#4B5565] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Hapus kata pencarian"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#4B5565] hover:text-[#141923] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5565]">
              <p className="tabular-nums">
                Menampilkan <strong className="text-[#141923]">{filteredNews.length}</strong> konten
                {selectedCategory !== 'Semua' ? ` pada kategori ${selectedCategory}` : ''}
                {searchQuery.trim() ? ` untuk "${searchQuery.trim()}"` : ''}.
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('Semua');
                    setSearchQuery('');
                  }}
                  className="text-xs font-medium text-[#13294B] hover:text-[#8C6723] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Reset filter
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main News List & External Blogspot Integration */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Official Blogspot Banner */}
        {settings?.blogspotUrl && (
          <div className="bg-[#EFECE4]/70 border border-[#E2DDD3] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#F57C00] text-white flex items-center justify-center shrink-0">
                <BlogspotIcon className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#4B5565]">
                  <span className="text-[#8C6723]">Kanal Blogger Resmi</span>
                  <span aria-hidden="true">·</span>
                  <span>blogspot.com</span>
                </div>
                <h2 className="font-editorial text-sm sm:text-base font-bold text-[#141923]">
                  Arsip Karya Literasi, Esai Santri & Berita di Blogspot MA Az Zahrah
                </h2>
                <p className="text-[#4B5565] text-xs max-w-2xl">
                  Telusuri arsip penulisan santri, kegiatan ekstra, catatan guru, dan opini keagamaan di blog resmi madrasah.
                </p>
              </div>
            </div>
            <a
              href={settings.blogspotUrl}
              target="_blank"
              rel="noreferrer"
              className="min-h-[40px] px-4 py-2 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-2 shrink-0 whitespace-nowrap"
            >
              <span>Kunjungi Blogspot</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {filteredNews.length === 0 ? (
          <div className="py-16 px-6 text-center text-[#4B5565] bg-white rounded-2xl border border-[#E2DDD3] space-y-3">
            <p className="font-editorial text-lg font-bold text-[#141923]">
              Tidak ada berita atau artikel yang sesuai
            </p>
            <p className="text-xs text-[#4B5565] max-w-md mx-auto">
              Coba pilih kategori lain di bilah filter atau ubah kata kunci pencarian Anda.
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('Semua');
                  setSearchQuery('');
                }}
                className="min-h-[40px] px-4 py-2 bg-[#13294B] hover:bg-[#0B1B34] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Tampilkan Semua Konten
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Lead Story */}
            {leadItem && (
              <article
                onClick={() => handleOpenItem(leadItem)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenItem(leadItem);
                  }
                }}
                tabIndex={0}
                role="button"
                className="bg-white rounded-2xl border border-[#E2DDD3] overflow-hidden hover:border-[#13294B]/40 transition-colors cursor-pointer grid grid-cols-1 lg:grid-cols-12 items-stretch group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#13294B]"
              >
                <div className="lg:col-span-6 aspect-[16/9] lg:aspect-auto lg:min-h-[300px] bg-[#EFECE4] overflow-hidden">
                  {renderCardMedia(leadItem, true)}
                </div>
                <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5565]">
                      <span className="font-bold uppercase tracking-wider text-[11px] text-[#8C6723]">
                        {leadItem.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{leadItem.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{leadItem.readTime}</span>
                    </div>
                    <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#141923] group-hover:text-[#13294B] transition-colors leading-snug">
                      {leadItem.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#4B5565] line-clamp-3 leading-relaxed">
                      {leadItem.summary}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#EFECE4] flex items-center justify-between text-xs text-[#4B5565]">
                    <span className="truncate max-w-[200px]">{leadItem.author}</span>
                    <span className="text-[#13294B] font-semibold group-hover:underline flex items-center gap-1.5 whitespace-nowrap shrink-0">
                      <span>{leadItem.kind === 'announcement' ? 'Lihat Pengumuman' : 'Baca Selengkapnya'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            )}

            {/* Secondary Stories Grid */}
            {gridItems.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {gridItems.map((item) => (
                  <article
                    key={item.id}
                    onClick={() => handleOpenItem(item)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleOpenItem(item);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    className="bg-white rounded-xl border border-[#E2DDD3] overflow-hidden hover:border-[#13294B]/40 transition-colors cursor-pointer flex flex-col justify-between group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#13294B]"
                  >
                    <div>
                      <div className="aspect-[16/9] bg-[#EFECE4] overflow-hidden">
                        {renderCardMedia(item)}
                      </div>

                      <div className="p-5 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5565]">
                          <span className="font-bold uppercase tracking-wider text-[10px] text-[#8C6723]">{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.date}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.readTime}</span>
                        </div>

                        <h3 className="font-editorial text-base sm:text-lg font-bold text-[#141923] group-hover:text-[#13294B] transition-colors leading-snug line-clamp-2">
                          {item.title}
                        </h3>

                        <p className="text-xs text-[#4B5565] line-clamp-2 leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 flex items-center justify-between text-xs text-[#4B5565] border-t border-[#EFECE4]">
                      <span className="truncate max-w-[160px]">{item.author}</span>
                      <span className="text-[#13294B] font-semibold group-hover:underline flex items-center gap-1 whitespace-nowrap shrink-0">
                        <span>{item.kind === 'announcement' ? 'Lihat' : 'Baca'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {hasMoreItems && (
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 9)}
                  className="min-h-[42px] px-6 py-2.5 bg-white hover:bg-[#EFECE4] border border-[#E2DDD3] text-[#141923] font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Muat Lebih Banyak ({filteredNews.length - visibleCount} lagi)
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
