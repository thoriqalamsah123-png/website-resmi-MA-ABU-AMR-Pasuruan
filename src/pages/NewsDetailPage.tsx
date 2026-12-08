import React, { useState, useEffect } from 'react';
import { Calendar, User, Clock, Copy, Check, MessageCircle, ArrowLeft, Eye, Tag, BookOpen } from 'lucide-react';
import { NewsItem } from '../types';
import { StorageService } from '../services/storageService';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { ArticleBlocksRenderer } from '../utils/articleBlocks';
import { getDisplaySchoolName } from '../utils/defaultAssets';

interface Props {
  slug: string;
  onNavigate: (page: string, param?: string) => void;
}

function formatUpdatedDate(iso?: string): string | null {
  if (!iso) return null;
  const parsed = Date.parse(iso);
  if (isNaN(parsed)) return null;
  return new Date(parsed).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export const NewsDetailPage: React.FC<Props> = ({ slug, onNavigate }) => {
  const [copied, setCopied] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [newsItem, setNewsItem] = useState<NewsItem | undefined>(() =>
    StorageService.getNewsBySlug(slug, false)
  );
  const [allNews, setAllNews] = useState<NewsItem[]>(() => StorageService.getNews(false));

  useEffect(() => {
    setHeroImgFailed(false);
    const handleUpdate = () => {
      setNewsItem(StorageService.getNewsBySlug(slug, false));
      setAllNews(StorageService.getNews(false));
    };
    handleUpdate();
    window.addEventListener('ma_azzahrah_data_updated', handleUpdate);
    return () => window.removeEventListener('ma_azzahrah_data_updated', handleUpdate);
  }, [slug]);

  useEffect(() => {
    if (newsItem) {
      StorageService.incrementNewsViews(newsItem.id);
      window.scrollTo(0, 0);
    }
  }, [slug, newsItem?.id]);

  if (!newsItem) {
    return (
      <div className="max-w-3xl mx-auto py-20 px-4 text-center space-y-4">
        <h1 className="font-editorial text-2xl font-bold text-[#141923]">Berita Tidak Ditemukan</h1>
        <p className="text-[#4B5565] text-sm max-w-md mx-auto">
          Berita yang Anda cari tidak tersedia, masih dalam tahap penyusunan, atau telah dipindahkan.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('berita')}
          className="px-4 py-2.5 bg-[#13294B] hover:bg-[#0B1B34] text-white text-xs rounded-lg font-semibold cursor-pointer inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Portal Berita</span>
        </button>
      </div>
    );
  }

  const relatedNews = allNews
    .filter((n) => n.id !== newsItem.id)
    .sort((a, b) => (a.category === newsItem.category ? -1 : b.category === newsItem.category ? 1 : 0))
    .slice(0, 3);

  const schoolDisplay = getDisplaySchoolName(StorageService.getSettings());
  const shareText = encodeURIComponent(
    `${newsItem.title} - Baca selengkapnya di ${schoolDisplay}: ${
      typeof window !== 'undefined' ? window.location.href : ''
    }`
  );
  const whatsappShareHref = `https://wa.me/?text=${shareText}`;

  const handleCopyLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formattedUpdated = formatUpdatedDate(newsItem.updatedAt);

  return (
    <div className="pb-16 overflow-x-hidden">
      <Breadcrumbs
        items={[
          { label: 'Informasi', page: 'berita' },
          { label: 'Warta & Berita', page: 'berita' },
          { label: newsItem.title },
        ]}
        onNavigate={onNavigate}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-8">
        {/* Reading Header Container */}
        <header className="max-w-[68ch] mx-auto space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#8C6723]">
            <span className="uppercase tracking-[0.16em]">{newsItem.category}</span>
            <span aria-hidden="true" className="text-[#E2DDD3]">·</span>
            <span className="text-[#4B5565] font-medium">Warta Madrasah</span>
          </div>

          <h1
            className="font-editorial font-bold text-[#141923] leading-[1.2] tracking-tight break-words"
            style={{ fontSize: 'clamp(1.625rem, 3.2vw, 2.5rem)' }}
          >
            {newsItem.title}
          </h1>

          {/* Author, Dates, Read Time & Share Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 border-y border-[#E2DDD3] text-xs text-[#4B5565]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              {newsItem.author && (
                <span className="inline-flex items-center gap-1.5 font-medium text-[#141923]">
                  <User className="w-3.5 h-3.5 text-[#8C6723]" />
                  <span>{newsItem.author}</span>
                </span>
              )}
              <span aria-hidden="true" className="text-[#E2DDD3]">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#8C6723]" />
                <span>{newsItem.date}</span>
              </span>
              {formattedUpdated && formattedUpdated !== newsItem.date && (
                <>
                  <span aria-hidden="true" className="text-[#E2DDD3]">·</span>
                  <span className="text-[#4B5565]">Diperbarui {formattedUpdated}</span>
                </>
              )}
              <span aria-hidden="true" className="text-[#E2DDD3]">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#8C6723]" />
                <span>{newsItem.readTime || '3 min baca'}</span>
              </span>
              {typeof newsItem.views === 'number' && newsItem.views > 0 && (
                <>
                  <span aria-hidden="true" className="text-[#E2DDD3]">·</span>
                  <span className="inline-flex items-center gap-1 text-[#4B5565] tabular-nums">
                    <Eye className="w-3.5 h-3.5 text-[#8C6723]" />
                    <span>{newsItem.views}x dibaca</span>
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyLink}
                className="min-h-[34px] px-3 py-1 rounded-lg bg-[#EFECE4] hover:bg-[#E2DDD3] text-[#141923] font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                title="Salin Tautan Artikel"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#13294B]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Tersalin' : 'Salin Link'}</span>
              </button>
              <a
                href={whatsappShareHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[34px] px-3 py-1 rounded-lg bg-[#EBF0F7] hover:bg-[#13294B] text-[#13294B] hover:text-white font-medium transition-colors inline-flex items-center gap-1.5 border border-[#13294B]/20"
                title="Bagikan ke WhatsApp"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </header>

        {/* Featured Image & Caption */}
        {newsItem.featuredImage && (
          <figure className="space-y-2.5">
            <div className="rounded-2xl overflow-hidden border border-[#E2DDD3] aspect-[16/9] bg-[#EFECE4]">
              {heroImgFailed ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-[#4B5565]">
                  <BookOpen className="w-9 h-9 text-[#13294B] mb-2" />
                  <span className="text-xs font-medium">{newsItem.title}</span>
                </div>
              ) : (
                <img
                  src={newsItem.featuredImage}
                  alt={newsItem.featuredImageCaption || newsItem.title}
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              )}
            </div>
            {newsItem.featuredImageCaption && (
              <figcaption className="max-w-[68ch] mx-auto text-xs text-[#4B5565] leading-relaxed">
                {newsItem.featuredImageCaption}
              </figcaption>
            )}
          </figure>
        )}

        {/* Reading Body Container (Comfortable measure max-w-[68ch]) */}
        <div className="max-w-[68ch] mx-auto space-y-6">
          {/* Editorial Lead Summary */}
          {newsItem.summary && (
            <p
              className="font-editorial text-[#141923] font-medium italic border-t-2 border-t-[#B68D40] border-b border-b-[#E2DDD3] bg-[#EFECE4]/50 px-5 py-4 rounded-lg leading-relaxed"
              style={{ fontSize: 'clamp(1.05rem, 1.4vw, 1.2rem)' }}
            >
              {newsItem.summary}
            </p>
          )}

          {/* Structured Rich Text & Inline Media */}
          <ArticleBlocksRenderer
            blocks={newsItem.blocks}
            fallbackContent={newsItem.content}
          />

          {/* Tags */}
          <div className="pt-6 border-t border-[#E2DDD3] flex flex-wrap items-center gap-2">
            <Tag className="w-4 h-4 text-[#8C6723] mr-1" />
            {(newsItem.tags || ['Madrasah']).map((tag, idx) => (
              <span
                key={idx}
                className="text-xs bg-[#EFECE4] text-[#141923] px-2.5 py-1 rounded-md font-medium border border-[#E2DDD3]"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Related News Section */}
        {relatedNews.length > 0 && (
          <section className="pt-10 border-t border-[#E2DDD3] space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-bold text-[#141923]">
                Berita Terkait Lainnya
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('berita')}
                className="text-xs font-semibold text-[#13294B] hover:text-[#8C6723] hover:underline cursor-pointer"
              >
                Lihat Semua &rarr;
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {relatedNews.map((rel) => (
                <article
                  key={rel.id}
                  onClick={() => onNavigate('berita-detail', rel.slug)}
                  className="bg-white rounded-xl border border-[#E2DDD3] hover:border-[#13294B]/40 overflow-hidden cursor-pointer transition-colors flex flex-col justify-between group"
                >
                  <div className="p-4 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6723] block">
                      {rel.category} · {rel.date}
                    </span>
                    <h3 className="font-editorial font-bold text-sm text-[#141923] line-clamp-2 group-hover:text-[#13294B] leading-snug">
                      {rel.title}
                    </h3>
                    <p className="text-xs text-[#4B5565] line-clamp-2 leading-relaxed">
                      {rel.summary}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
};
