import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, type Variants } from 'motion/react';
import {
  ArrowRight,
  Sparkles,
  BookOpen,
  Award,
  Compass,
  CheckCircle2,
  Calendar,
  FileText,
  MapPin,
  Phone,
  Mail,
  ChevronRight,
  ExternalLink,
  Image as ImageIcon,
  Quote
} from 'lucide-react';
import {
  SiteSettings,
  NewsItem,
  AnnouncementItem,
  AgendaEvent,
  AchievementItem,
  FAQItem,
  GalleryItem,
  TestimonialItem,
  FeaturedProgram,
  AcademicMajor,
  FacilityItem
} from '../types';
import { StorageService } from '../services/storageService';
import { AnimatedCounter } from '../components/common/AnimatedCounter';
import { MapEmbed } from '../components/common/MapEmbed';
import { DEFAULT_ASSETS, resolveAssetUrl, formatAgendaDateParts, getDisplaySchoolName } from '../utils/defaultAssets';

const sectionFadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

interface Props {
  settings: SiteSettings;
  onNavigate: (page: string, param?: string) => void;
}

interface AvatarProps {
  src?: string;
  name: string;
}

const TestimonialAvatar: React.FC<AvatarProps> = ({ src, name }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        aria-hidden="true"
        className="w-11 h-11 rounded-full bg-[#13294B] text-[#E0BE74] flex items-center justify-center font-bold text-xs shrink-0 border border-[#E2DDD3]"
      >
        {name.substring(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`Foto ${name}`}
      onError={() => setFailed(true)}
      referrerPolicy="no-referrer"
      className="w-11 h-11 rounded-full object-cover border border-[#E2DDD3] shrink-0 bg-[#EFECE4]"
    />
  );
};

const TESTIMONIAL_FILTERS = ['Semua', 'Alumni', 'Siswa', 'Orang Tua'] as const;
type TestimonialFilter = (typeof TESTIMONIAL_FILTERS)[number];

export const HomePage: React.FC<Props> = ({ settings, onNavigate }) => {
  const [news, setNews] = useState<NewsItem[]>(() => StorageService.getNews(false).slice(0, 3));
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(() => StorageService.getAnnouncements().slice(0, 3));
  const [agenda, setAgenda] = useState<AgendaEvent[]>(() => StorageService.getAgenda().slice(0, 3));
  const [achievements, setAchievements] = useState<AchievementItem[]>(() => StorageService.getAchievements().slice(0, 3));
  const [faqs, setFaqs] = useState<FAQItem[]>(() => StorageService.getFAQs().slice(0, 4));
  const [gallery, setGallery] = useState<GalleryItem[]>(() => StorageService.getGallery().slice(0, 4));
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(() => StorageService.getTestimonials());
  const [programs, setPrograms] = useState<FeaturedProgram[]>(() => StorageService.getPrograms());
  const [majors, setMajors] = useState<AcademicMajor[]>(() => StorageService.getMajors());
  const [facilities, setFacilities] = useState<FacilityItem[]>(() => StorageService.getFacilities());

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [testimonialFilter, setTestimonialFilter] = useState<TestimonialFilter>('Semua');

  useEffect(() => {
    const handleStorageUpdate = () => {
      setNews(StorageService.getNews(false).slice(0, 3));
      setAnnouncements(StorageService.getAnnouncements().slice(0, 3));
      setAgenda(StorageService.getAgenda().slice(0, 3));
      setAchievements(StorageService.getAchievements().slice(0, 3));
      setFaqs(StorageService.getFAQs().slice(0, 4));
      setGallery(StorageService.getGallery().slice(0, 4));
      setTestimonials(StorageService.getTestimonials());
      setPrograms(StorageService.getPrograms());
      setMajors(StorageService.getMajors());
      setFacilities(StorageService.getFacilities());
    };

    handleStorageUpdate();
    window.addEventListener('ma_azzahrah_data_updated', handleStorageUpdate);
    return () => window.removeEventListener('ma_azzahrah_data_updated', handleStorageUpdate);
  }, []);

  const leadNews = news[0];
  const secondaryNews = news.slice(1, 3);
  const leadProgram = programs[0];
  const otherPrograms = programs.slice(1, 4);
  const visibleTestimonials = (
    testimonialFilter === 'Semua'
      ? testimonials
      : testimonials.filter((item) => item.role === testimonialFilter)
  ).slice(0, 6);

  return (
    <div className="bg-[#F8F6F1] text-[#141923] overflow-hidden relative">

      {/* 1. EDITORIAL ARCHIVAL HERO SECTION */}
      <section className="relative pt-10 pb-14 lg:pt-16 lg:pb-20 border-b border-[#E2DDD3] bg-[#F8F6F1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">

            {/* Left Editorial Column (7 Cols) */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.1, delayChildren: 0.05 },
                },
              }}
              className="lg:col-span-7 space-y-6 text-center lg:text-left"
            >
              {/* Unboxed Institutional Kicker */}
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: -8 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
                }}
                className="flex flex-wrap items-center gap-2.5 text-xs font-semibold tracking-wider uppercase justify-center lg:justify-start"
              >
                <span className="text-[#13294B]">Madrasah Aliyah Unggulan {settings.city || 'Pasuruan'}</span>
                <span aria-hidden="true" className="text-[#B68D40]">·</span>
                <span className="text-[#8C6723]">{settings.accreditation || 'Terakreditasi A BAN-S/M'}</span>
                <span aria-hidden="true" className="text-[#B68D40]">·</span>
                <span className="text-[#4B5565] font-mono">NPSN {settings.npsn}</span>
              </motion.div>

              {/* Monumental Balanced Headline */}
              <motion.h1
                variants={{
                  hidden: { opacity: 0, y: 18 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const } },
                }}
                className="font-editorial text-3xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-[#13294B] leading-[1.1] text-balance"
              >
                Membentuk Generasi Berilmu,{' '}
                <span className="text-[#8C6723] italic font-semibold">Berakhlak Qur&apos;ani</span>, dan Berprestasi Nasional
              </motion.h1>

              {/* Refined Subheadline */}
              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                }}
                className="text-[#4B5565] text-sm sm:text-base leading-relaxed max-w-2xl mx-auto lg:mx-0"
              >
                Selamat datang di <strong className="text-[#141923] font-semibold">{settings.schoolName}</strong>.
                Lembaga pendidikan Islam modern yang memadukan kedalaman Tahfidzul Qur&apos;an, kemandirian riset sains teknologi, serta keadaban moral santri Ahlussunnah wal Jama&apos;ah.
              </motion.p>

              {/* Clean Hairline Top-Border Key Pillars */}
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                }}
                className="grid grid-cols-3 gap-4 py-2 max-w-lg mx-auto lg:mx-0 text-left"
              >
                <div className="border-t-2 border-[#13294B] pt-2.5">
                  <span className="block font-editorial font-bold text-[#13294B] text-lg sm:text-xl tabular-nums">100%</span>
                  <span className="text-[11px] text-[#4B5565] leading-snug block">Kelulusan PTN &amp; Al-Azhar</span>
                </div>
                <div className="border-t-2 border-[#B68D40] pt-2.5">
                  <span className="block font-editorial font-bold text-[#13294B] text-lg sm:text-xl tabular-nums">30 Juz</span>
                  <span className="text-[11px] text-[#4B5565] leading-snug block">Program Tahfidz Bersanad</span>
                </div>
                <div className="border-t-2 border-[#13294B] pt-2.5">
                  <span className="block font-editorial font-bold text-[#13294B] text-lg sm:text-xl tabular-nums">Emas</span>
                  <span className="text-[11px] text-[#4B5565] leading-snug block">Juara Riset MYRES Kemenag</span>
                </div>
              </motion.div>

              {/* CTA Hierarchy */}
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                }}
                className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1"
              >
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onNavigate('spmb')}
                  className="px-6 py-3.5 rounded-lg bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold text-xs sm:text-sm transition-all shadow-sm flex items-center gap-2 whitespace-nowrap cursor-pointer border border-[#B68D40]/40"
                >
                  <Sparkles className="w-4 h-4 text-[#E0BE74]" />
                  <span>Daftar SPMB {settings.spmbYear}</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onNavigate('profil')}
                  className="px-5 py-3.5 rounded-lg bg-white border border-[#E2DDD3] hover:border-[#13294B] hover:bg-[#EBF0F7]/50 text-[#13294B] font-semibold text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer"
                >
                  Jelajahi Profil Madrasah
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onNavigate('kontak')}
                  className="px-4 py-3.5 rounded-lg text-[#4B5565] hover:text-[#13294B] font-medium text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  Hubungi Kami &rarr;
                </motion.button>
              </motion.div>
            </motion.div>

            {/* Right Framed Architectural Photo (5 Cols) - No overlapping floating corner clutter */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.15, ease: [0.16, 1, 0.3, 1] as const }}
              className="lg:col-span-5"
            >
              <div className="bg-white p-2.5 sm:p-3 rounded-2xl border border-[#E2DDD3] shadow-[0_18px_40px_-18px_rgba(19,41,75,0.22)]">
                <div className="relative rounded-xl overflow-hidden aspect-[4/3] bg-[#EFECE4] ring-1 ring-inset ring-[#13294B]/8 group">
                  <img
                    src={resolveAssetUrl(settings.heroImageUrl, DEFAULT_ASSETS.hero)}
                    alt={`Lingkungan Kampus ${settings.schoolName}`}
                    className="w-full h-full object-cover object-[56%_48%] contrast-[1.03] saturate-[1.04] group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                    referrerPolicy="no-referrer"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0B1B34]/20 via-transparent to-transparent" />
                </div>
                <div className="pt-3.5 pb-1 px-1.5 flex items-center justify-between gap-4 border-t border-[#EFECE4] mt-3">
                  <div className="min-w-0">
                    <p className="font-editorial font-bold text-sm text-[#13294B] truncate">
                      Kampus {settings.schoolName}
                    </p>
                    <p className="text-[11px] text-[#4B5565] truncate">
                      {settings.address} · Lingkungan Belajar Asri &amp; Kondusif
                    </p>
                  </div>
                  <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-[#8C6723]">
                    Riset &amp; Tahfidz
                  </span>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* 2. INSTITUTIONAL KPI METRICS BAND (FULL WIDTH ARCHITECTURAL NAVY) */}
      <section className="bg-[#13294B] text-white border-b border-[#0B1B34]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 text-center lg:divide-x divide-white/15">
            <div className="px-4">
              <span className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-bold text-[#E0BE74] block">
                {settings.accreditation ? settings.accreditation.replace('Terakreditasi ', '') : 'A (Unggul)'}
              </span>
              <span className="text-[11px] text-slate-300 font-semibold tracking-widest uppercase mt-1.5 block">
                Akreditasi BAN-S/M
              </span>
            </div>

            <div className="px-4">
              <AnimatedCounter
                target={Number(settings.totalStudents) || 480}
                suffix="+"
                className="font-editorial text-3xl sm:text-4xl font-bold text-white tabular-nums block"
              />
              <span className="text-[11px] text-slate-300 font-semibold tracking-widest uppercase mt-1.5 block">
                Santri &amp; Siswa Aktif
              </span>
            </div>

            <div className="px-4">
              <AnimatedCounter
                target={Number(settings.totalTeachers) || 36}
                suffix="+"
                className="font-editorial text-3xl sm:text-4xl font-bold text-[#E0BE74] tabular-nums block"
              />
              <span className="text-[11px] text-slate-300 font-semibold tracking-widest uppercase mt-1.5 block">
                Dewan Guru S2 / S3
              </span>
            </div>

            <div className="px-4">
              <AnimatedCounter
                target={Number(settings.totalAchievements) || 42}
                suffix="+"
                className="font-editorial text-3xl sm:text-4xl font-bold text-white tabular-nums block"
              />
              <span className="text-[11px] text-slate-300 font-semibold tracking-widest uppercase mt-1.5 block">
                Prestasi Kota – Nasional
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. WARTA TERKINI, PENGUMUMAN & AGENDA BROADSHEET (ELEVATED HIGHER FOR VISITORS) */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={sectionFadeUpVariants}
        className="py-16 lg:py-20 bg-[#F8F6F1]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Editorial Broadsheet Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2DDD3] pb-5">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8C6723]">
                Warta &amp; Informasi Publik
              </span>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#13294B]">
                Kabar Terkini &amp; Agenda Madrasah
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <button onClick={() => onNavigate('berita')} className="text-[#13294B] hover:underline cursor-pointer">
                Semua Berita
              </button>
              <span className="text-[#E2DDD3]">/</span>
              <button onClick={() => onNavigate('pengumuman')} className="text-[#8C6723] hover:underline cursor-pointer">
                Semua Pengumuman
              </button>
              <span className="text-[#E2DDD3]">/</span>
              <button onClick={() => onNavigate('agenda')} className="text-[#4B5565] hover:text-[#13294B] hover:underline cursor-pointer">
                Kalender Agenda
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 8 Cols: 1 Horizontal Lead Feature Story + 2 Clean Secondary Stories */}
            <div className="lg:col-span-8 space-y-6">
              {leadNews && (
                <article
                  onClick={() => onNavigate('berita-detail', leadNews.slug)}
                  className="bg-white rounded-xl border border-[#E2DDD3] overflow-hidden hover:border-[#13294B]/40 transition-all cursor-pointer group grid grid-cols-1 md:grid-cols-12"
                >
                  <div className="md:col-span-6 aspect-[16/10] md:aspect-auto overflow-hidden bg-[#EFECE4]">
                    <img
                      src={leadNews.featuredImage}
                      alt={leadNews.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="md:col-span-6 p-6 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                        <span className="uppercase tracking-wider text-[#8C6723]">{leadNews.category}</span>
                        <span className="text-[#E2DDD3]">·</span>
                        <span className="text-[#4B5565] font-mono">{leadNews.date}</span>
                        <span className="text-[#E2DDD3]">·</span>
                        <span className="text-[#4B5565]">{leadNews.readTime}</span>
                      </div>
                      <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#141923] group-hover:text-[#13294B] transition-colors leading-snug">
                        {leadNews.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4B5565] line-clamp-3 leading-relaxed">
                        {leadNews.summary}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-[#EFECE4] flex items-center justify-between text-xs font-semibold text-[#13294B]">
                      <span className="flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                        <span>Baca Liputan Utama</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#B68D40]" />
                      </span>
                      <span className="text-[#4B5565] font-normal text-[11px]">{leadNews.author}</span>
                    </div>
                  </div>
                </article>
              )}

              {secondaryNews.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {secondaryNews.map((item) => (
                    <article
                      key={item.id}
                      onClick={() => onNavigate('berita-detail', item.slug)}
                      className="bg-white rounded-xl border border-[#E2DDD3] overflow-hidden hover:border-[#13294B]/40 transition-all cursor-pointer flex flex-col justify-between group"
                    >
                      <div>
                        <div className="aspect-[16/9] overflow-hidden bg-[#EFECE4]">
                          <img
                            src={item.featuredImage}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="p-5 space-y-2">
                          <div className="flex items-center gap-2 text-[11px] font-semibold">
                            <span className="text-[#8C6723] uppercase tracking-wider">{item.category}</span>
                            <span className="text-[#E2DDD3]">·</span>
                            <span className="text-[#4B5565] font-mono">{item.date}</span>
                          </div>
                          <h3 className="font-editorial text-base font-bold text-[#141923] group-hover:text-[#13294B] transition-colors leading-snug line-clamp-2">
                            {item.title}
                          </h3>
                          <p className="text-xs text-[#4B5565] line-clamp-2 leading-relaxed">
                            {item.summary}
                          </p>
                        </div>
                      </div>
                      <div className="px-5 pb-4 pt-3 border-t border-[#EFECE4] text-xs font-semibold text-[#13294B] flex items-center justify-between">
                        <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                          <span>Selengkapnya</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#B68D40]" />
                        </span>
                        <span className="text-[#4B5565] font-normal text-[11px]">{item.readTime}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Right 4 Cols: Pengumuman & Kalender Agenda Index */}
            <div className="lg:col-span-4 space-y-6">
              {/* Pengumuman Resmi */}
              <div className="bg-white rounded-xl border border-[#E2DDD3] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[#E2DDD3] pb-3">
                  <h4 className="font-editorial text-base font-bold text-[#13294B] flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#8C6723]" />
                    <span>Pengumuman Resmi</span>
                  </h4>
                  <button
                    onClick={() => onNavigate('pengumuman')}
                    className="text-xs text-[#8C6723] font-semibold hover:underline cursor-pointer"
                  >
                    Semua
                  </button>
                </div>

                <div className="divide-y divide-[#EFECE4]">
                  {announcements.map((ann) => (
                    <div
                      key={ann.id}
                      onClick={() => onNavigate('pengumuman-detail', ann.slug)}
                      className="py-3 first:pt-1 last:pb-1 cursor-pointer group space-y-1"
                    >
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="font-semibold text-[#8C6723] uppercase tracking-wider">{ann.category}</span>
                        <span className="text-[#E2DDD3]">·</span>
                        <span className="text-[#4B5565] font-mono">{ann.date}</span>
                      </div>
                      <h5 className="font-semibold text-xs sm:text-sm text-[#141923] line-clamp-2 group-hover:text-[#13294B] transition-colors">
                        {ann.title}
                      </h5>
                    </div>
                  ))}
                </div>
              </div>

              {/* Kalender Agenda */}
              <div className="bg-white rounded-xl border border-[#E2DDD3] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[#E2DDD3] pb-3">
                  <h4 className="font-editorial text-base font-bold text-[#13294B] flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#13294B]" />
                    <span>Agenda Mendatang</span>
                  </h4>
                  <button
                    onClick={() => onNavigate('agenda')}
                    className="text-xs text-[#13294B] font-semibold hover:underline cursor-pointer"
                  >
                    Kalender
                  </button>
                </div>

                <div className="space-y-3">
                  {agenda.map((item) => {
                    const dateParts = formatAgendaDateParts(item.startDate);
                    return (
                      <div
                        key={item.id}
                        onClick={() => onNavigate('agenda')}
                        className="flex items-start gap-3 p-2.5 rounded-lg border border-[#EFECE4] hover:border-[#13294B]/30 hover:bg-[#F8F6F1] transition-colors cursor-pointer"
                      >
                        <div className="w-11 h-11 rounded-lg bg-[#13294B] text-white flex flex-col items-center justify-center shrink-0">
                          <span className="text-xs font-bold leading-tight tabular-nums font-mono">
                            {dateParts.day}
                          </span>
                          <span className="text-[9px] uppercase font-semibold text-[#E0BE74]">
                            {dateParts.monthShort}
                          </span>
                        </div>

                        <div className="flex-1 space-y-0.5 min-w-0">
                          <h5 className="font-semibold text-xs text-[#141923] truncate">
                            {item.title}
                          </h5>
                          <p className="text-[11px] text-[#4B5565] truncate">
                            {item.time} · {item.location}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 4. PROGRAM UNGGULAN ASYMMETRIC BENTO SHOWCASE (LIMESTONE BAND) */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={sectionFadeUpVariants}
        className="bg-[#EFECE4] border-y border-[#E2DDD3] py-16 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8C6723]">
                Pilar Pendidikan Unggulan
              </span>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#13294B]">
                Program Prioritas {getDisplaySchoolName(settings)}
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5565]">
                Dirancang untuk membentuk lulusan yang berdaya saing global tanpa kehilangan akar keislaman dan jati diri santri nusantara.
              </p>
            </div>
            <button
              onClick={() => onNavigate('program-unggulan')}
              className="px-4 py-2.5 bg-white border border-[#E2DDD3] hover:border-[#13294B] text-[#13294B] text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-2 self-start md:self-auto cursor-pointer"
            >
              <span>Pelajari Semua Program</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#8C6723]" />
            </button>
          </div>

          {/* Asymmetric Grid: Featured Program (5 cols) + Numbered Capability Stack (7 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {leadProgram && (
              <div className="lg:col-span-5 bg-[#13294B] text-white rounded-xl p-7 sm:p-8 flex flex-col justify-between space-y-6 border border-[#0B1B34]">
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-widest text-[#E0BE74]">
                    <span>01 / {leadProgram.category}</span>
                    <span>{leadProgram.badge || 'Program Utama'}</span>
                  </div>
                  <h3 className="font-editorial text-2xl sm:text-3xl font-bold leading-snug text-white">
                    {leadProgram.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {leadProgram.description}
                  </p>
                  {leadProgram.features && leadProgram.features.length > 0 && (
                    <ul className="space-y-2 pt-2 border-t border-white/15 text-xs text-slate-200">
                      {leadProgram.features.slice(0, 3).map((feat, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#E0BE74] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="pt-4 border-t border-white/15 flex items-center justify-between text-xs">
                  <span className="text-[#E0BE74] font-semibold">
                    {leadProgram.scholarshipInfo || 'Tersedia Jalur Beasiswa Penuh'}
                  </span>
                  <button
                    onClick={() => onNavigate('program-unggulan')}
                    className="text-white hover:text-[#E0BE74] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Detail</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="lg:col-span-7 grid grid-cols-1 gap-4">
              {otherPrograms.map((prog, idx) => (
                <div
                  key={prog.id}
                  onClick={() => onNavigate('program-unggulan')}
                  className="bg-white rounded-xl border border-[#E2DDD3] hover:border-[#13294B]/40 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all cursor-pointer group"
                >
                  <div className="flex items-start gap-4 flex-1">
                    <span className="font-editorial text-2xl font-bold text-[#B68D40] tabular-nums shrink-0 leading-none pt-1">
                      0{idx + 2}
                    </span>
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                        <span className="text-[#13294B] uppercase tracking-wider">{prog.category}</span>
                        <span className="text-[#E2DDD3]">·</span>
                        <span className="text-[#8C6723]">{prog.badge || 'Program Unggulan'}</span>
                      </div>
                      <h3 className="font-editorial text-lg font-bold text-[#141923] group-hover:text-[#13294B] transition-colors">
                        {prog.title}
                      </h3>
                      <p className="text-xs text-[#4B5565] line-clamp-2 leading-relaxed">
                        {prog.description}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-1.5 text-xs font-semibold text-[#13294B]">
                    <span className="hidden sm:inline">Pelajari</span>
                    <ArrowRight className="w-4 h-4 text-[#B68D40] group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      {/* 5. SAMBUTAN KEPALA MADRASAH MONOGRAPH */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={sectionFadeUpVariants}
        className="bg-white border-b border-[#E2DDD3] py-16 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">

            {/* Portrait Frame (4 Cols) */}
            <div className="lg:col-span-4">
              <div className="mx-auto max-w-sm bg-[#F8F6F1] p-3 rounded-xl border border-[#E2DDD3]">
                <div className="overflow-hidden rounded-lg aspect-[3/4] bg-[#EFECE4] group">
                  <img
                    src={resolveAssetUrl(settings.headmasterPhotoUrl, DEFAULT_ASSETS.principal)}
                    alt={settings.headmasterName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="pt-4 pb-2 px-2 text-center space-y-1">
                  <h4 className="font-editorial text-lg font-bold text-[#13294B]">
                    {settings.headmasterName}
                  </h4>
                  <p className="text-xs text-[#8C6723] font-semibold">
                    {settings.headmasterTitle}
                  </p>
                  <p className="text-[11px] text-[#4B5565]">
                    S3 Manajemen Pendidikan Islam
                  </p>
                </div>
              </div>
            </div>

            {/* Greeting Prose (8 Cols) */}
            <div className="lg:col-span-8 space-y-5 max-w-[68ch]">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8C6723] block">
                Sambutan Resmi Kepala Madrasah
              </span>

              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#13294B] leading-snug">
                &ldquo;Menyiapkan Generasi Berotak London, Berhati Masjidil Haram&rdquo;
              </h2>

              <div className="border-t border-[#E2DDD3] pt-5 space-y-4 text-[#4B5565] text-sm sm:text-base leading-relaxed">
                <p>{settings.greetingText}</p>
                <p>
                  Di era disrupsi teknologi saat ini, tantangan generasi muda kian kompleks. {getDisplaySchoolName(settings)} hadir memberikan jawaban konkret dengan memadukan kurikulum nasional Merdeka Belajar, penguatan riset ilmiah (Science &amp; AI Literacy), serta pendalaman turats pesantren klasik.
                </p>
                <p>
                  Mari bergabung bersama keluarga besar {settings.schoolName}, bersama-sama menjemput masa depan yang gemilang di dunia dan mulia di akhirat.
                </p>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => onNavigate('kepala-sekolah')}
                  className="text-xs font-semibold text-[#13294B] hover:underline flex items-center gap-1.5 group cursor-pointer"
                >
                  <span>Baca Profil Lengkap Kepala Madrasah</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#B68D40] group-hover:translate-x-1 transition-transform" />
                </button>
                <span className="text-[#E2DDD3]">·</span>
                <button
                  onClick={() => onNavigate('sejarah')}
                  className="text-xs font-medium text-[#4B5565] hover:text-[#13294B] cursor-pointer"
                >
                  Sejarah Pendirian Madrasah
                </button>
              </div>
            </div>

          </div>
        </div>
      </motion.section>

      {/* 6. PEMINATAN AKADEMIK ARCHITECTURAL INDEX */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={sectionFadeUpVariants}
        className="py-16 lg:py-20 bg-[#F8F6F1]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8C6723]">
                Jalur Peminatan Akademik
              </span>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#13294B]">
                Peminatan Sesuai Minat &amp; Bakat Santri
              </h2>
            </div>
            <button
              onClick={() => onNavigate('jurusan')}
              className="text-xs font-semibold text-[#13294B] hover:underline flex items-center gap-1 self-start md:self-auto cursor-pointer"
            >
              <span>Rincian Kurikulum Jurusan</span>
              <ChevronRight className="w-4 h-4 text-[#B68D40]" />
            </button>
          </div>

          <div className="bg-white rounded-xl border border-[#E2DDD3] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E2DDD3]">
            {majors.slice(0, 3).map((major, idx) => (
              <div
                key={major.id}
                onClick={() => onNavigate('jurusan')}
                className="p-6 sm:p-8 flex flex-col justify-between space-y-5 hover:bg-[#F8F6F1]/70 transition-colors cursor-pointer group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold tracking-widest uppercase text-[#8C6723]">
                      0{idx + 1} / {major.code || 'JURUSAN'}
                    </span>
                    <span className="text-[11px] text-[#4B5565] font-medium">
                      {major.capacity || 'Tersedia'}
                    </span>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#13294B] mb-1">
                      {major.badge || `Peminatan ${major.code}`}
                    </p>
                    <h3 className="font-editorial text-xl font-bold text-[#141923] group-hover:text-[#13294B]">
                      {major.name}
                    </h3>
                  </div>
                  <p className="text-xs text-[#4B5565] leading-relaxed line-clamp-3">
                    {major.description}
                  </p>
                </div>

                {major.subjects && (
                  <div className="pt-4 border-t border-[#EFECE4] space-y-2 text-xs text-[#141923]">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#13294B] shrink-0 mt-0.5" />
                      <span className="line-clamp-2 text-[#4B5565]">
                        <strong className="text-[#141923] font-medium">Mapel Pilihan:</strong> {major.subjects}
                      </span>
                    </div>
                    {major.careerOpportunities && (
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#B68D40] shrink-0 mt-0.5" />
                        <span className="line-clamp-1 text-[#4B5565]">
                          <strong className="text-[#141923] font-medium">Prospek:</strong> {major.careerOpportunities}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 7. PRESTASI & GALERI PAMERAN VISUAL (LIMESTONE BAND) */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.12 }}
        variants={sectionFadeUpVariants}
        className="bg-[#EFECE4] border-y border-[#E2DDD3] py-16 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">

          {/* Prestasi Santri */}
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8C6723]">
                  Rekam Jejak Prestasi
                </span>
                <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#13294B]">
                  Prestasi Civitas Madrasah
                </h2>
              </div>
              <button
                onClick={() => onNavigate('prestasi')}
                className="text-xs font-semibold text-[#13294B] hover:underline flex items-center gap-1 self-start md:self-auto cursor-pointer"
              >
                <span>Lihat Semua Galeri Prestasi</span>
                <ChevronRight className="w-4 h-4 text-[#B68D40]" />
              </button>
            </div>

            <motion.div
              variants={staggerContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {achievements.map((item) => (
                <motion.div
                  key={item.id}
                  variants={staggerItemVariants}
                  className="bg-white rounded-xl border border-[#E2DDD3] overflow-hidden hover:border-[#13294B]/40 transition-all flex flex-col justify-between h-full group"
                >
                  {item.imageUrl && (
                    <div className="aspect-[16/9] w-full overflow-hidden bg-[#EFECE4]">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}
                  <div className="p-5 space-y-2.5 flex-1">
                    <div className="flex items-center gap-2 text-[11px] font-semibold">
                      <span className="text-[#8C6723] uppercase tracking-wider">Tingkat {item.level}</span>
                      <span className="text-[#E2DDD3]">·</span>
                      <span className="text-[#4B5565]">{item.category}</span>
                      <span className="text-[#E2DDD3]">·</span>
                      <span className="text-[#4B5565] font-mono tabular-nums">{item.year}</span>
                    </div>
                    <h3 className="font-editorial text-base font-bold text-[#141923] line-clamp-2">
                      {item.title}
                    </h3>
                    <p className="text-xs font-medium text-[#13294B]">
                      Peraih: {item.recipient}
                    </p>
                    <p className="text-xs text-[#4B5565] line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Galeri Dokumentasi Visual */}
          <div className="pt-8 border-t border-[#E2DDD3] space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8C6723]">
                  Dokumentasi Visual
                </span>
                <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[#13294B]">
                  Galeri Kegiatan &amp; Potret Madrasah
                </h3>
              </div>
              <button
                onClick={() => onNavigate('galeri')}
                className="text-xs font-semibold text-[#13294B] hover:bg-white flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2DDD3] bg-[#F8F6F1] transition-colors cursor-pointer self-start md:self-auto"
              >
                <ImageIcon className="w-4 h-4 text-[#8C6723]" />
                <span>Buka Seluruh Galeri ({gallery.length}+ Foto)</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
              {gallery.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  onClick={() => onNavigate('galeri')}
                  className="bg-white p-2 rounded-xl border border-[#E2DDD3] hover:border-[#13294B]/40 transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#EFECE4]">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="pt-2.5 pb-1 px-1 space-y-1">
                    <span className="text-[10px] font-bold text-[#8C6723] uppercase tracking-wider block">
                      {item.category}
                    </span>
                    <h4 className="font-editorial text-xs sm:text-sm font-bold text-[#141923] line-clamp-2 leading-snug group-hover:text-[#13294B]">
                      {item.title}
                    </h4>
                    <p className="text-[10px] text-[#4B5565] font-mono">{item.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </motion.section>

      {/* 8. FASILITAS MADRASAH REPRESENTATIF (FULL-WIDTH ARCHITECTURAL SHOWCASE) */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={sectionFadeUpVariants}
        className="py-16 lg:py-20 bg-white border-b border-[#E2DDD3]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2DDD3] pb-5">
            <div className="space-y-1.5 max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8C6723]">
                Infrastruktur Belajar
              </span>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#13294B] text-balance">
                Fasilitas Madrasah Representatif
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5565]">
                Lingkungan belajar kondusif dengan laboratorium sains, pusat teknologi informasi, perpustakaan digital, dan asrama santri terpadu.
              </p>
            </div>
            <button
              onClick={() => onNavigate('fasilitas')}
              className="text-xs font-semibold text-[#13294B] hover:underline flex items-center gap-1 cursor-pointer shrink-0 self-start md:self-auto"
            >
              <span>Jelajahi Seluruh Fasilitas</span>
              <ChevronRight className="w-4 h-4 text-[#B68D40]" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {facilities.slice(0, 3).map((item) => (
              <div
                key={item.id}
                onClick={() => onNavigate('fasilitas')}
                className="rounded-xl border border-[#E2DDD3] bg-[#F8F6F1]/60 hover:bg-[#F8F6F1] hover:border-[#13294B]/40 transition-all cursor-pointer group flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#EFECE4]">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="p-5 sm:p-6 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold uppercase tracking-wider text-[#8C6723]">{item.category}</span>
                      {item.capacity && <span className="text-[#4B5565] font-mono tabular-nums">{item.capacity}</span>}
                    </div>
                    <h3 className="font-editorial text-lg font-bold text-[#141923] group-hover:text-[#13294B] transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#4B5565] line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
                <div className="px-5 sm:px-6 pb-4 pt-3 border-t border-[#EFECE4] text-xs font-semibold text-[#13294B] flex items-center justify-between">
                  <span>Lihat Sarana &amp; Kapasitas</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#B68D40] group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 9. DEDICATED TESTIMONIALS SECTION: SUARA ALUMNI, SANTRI AKTIF & WALI MURID */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.12 }}
        variants={sectionFadeUpVariants}
        aria-labelledby="home-testimonials-heading"
        className="py-16 lg:py-20 bg-[#F8F6F1] border-b border-[#E2DDD3]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Editorial Header + Interactive Role Filter */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E2DDD3] pb-6">
            <div className="space-y-1.5 max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8C6723] block">
                Testimoni &amp; Kepercayaan Keluarga
              </span>
              <h2
                id="home-testimonials-heading"
                className="font-editorial text-2xl sm:text-4xl font-bold text-[#13294B] text-balance"
              >
                Suara Alumni &amp; Santri Berprestasi
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5565] leading-relaxed">
                Kisah nyata dari para alumni di perguruan tinggi favorit, santri aktif berprestasi, dan wali murid yang mempercayakan pendidikan keluarganya kepada {getDisplaySchoolName(settings)}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE4] rounded-lg border border-[#E2DDD3]"
                role="tablist"
                aria-label="Filter testimoni berdasarkan peran"
              >
                {TESTIMONIAL_FILTERS.map((roleOption) => {
                  const isActive = testimonialFilter === roleOption;
                  return (
                    <button
                      key={roleOption}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setTestimonialFilter(roleOption)}
                      className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#13294B] ${
                        isActive
                          ? 'bg-[#13294B] text-white shadow-2xs'
                          : 'text-[#4B5565] hover:text-[#141923] hover:bg-white/60'
                      }`}
                    >
                      {roleOption}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onNavigate('alumni')}
                className="text-xs font-semibold text-[#13294B] hover:text-[#8C6723] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer py-2"
              >
                <span>Sebaran Kampus Alumni</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#B68D40]" />
              </button>
            </div>
          </div>

          {/* Responsive Editorial Testimonial Grid */}
          {visibleTestimonials.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#E2DDD3] p-10 text-center space-y-3">
              <p className="font-editorial text-lg font-bold text-[#141923]">
                Belum ada testimoni untuk kategori {testimonialFilter}
              </p>
              <button
                type="button"
                onClick={() => setTestimonialFilter('Semua')}
                className="px-4 py-2 bg-[#13294B] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Tampilkan Semua Testimoni
              </button>
            </div>
          ) : (
            <motion.div
              variants={staggerContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
            >
              {visibleTestimonials.map((item) => (
                <motion.article
                  key={item.id}
                  variants={staggerItemVariants}
                  className="bg-white rounded-xl border border-[#E2DDD3] hover:border-[#13294B]/40 p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors"
                >
                  <div className="space-y-4">
                    {/* Unboxed Editorial Metadata Header */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                        <span className="uppercase tracking-wider text-[#8C6723]">{item.role}</span>
                        {item.year && (
                          <>
                            <span aria-hidden="true" className="text-[#E2DDD3]">·</span>
                            <span className="text-[#4B5565] font-medium">{item.year}</span>
                          </>
                        )}
                      </div>
                      <Quote className="w-4 h-4 text-[#B68D40] shrink-0" aria-hidden="true" />
                    </div>

                    {/* Editorial Quote */}
                    <blockquote className="font-editorial text-base sm:text-[1.05rem] text-[#141923] italic leading-relaxed">
                      &ldquo;{item.quote}&rdquo;
                    </blockquote>
                  </div>

                  {/* Attributable Author Footer */}
                  <div className="pt-4 border-t border-[#EFECE4] flex items-center gap-3.5">
                    <TestimonialAvatar src={item.photoUrl} name={item.name} />
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-[#13294B] truncate">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#4B5565] line-clamp-2 leading-snug">
                        {item.detail || item.role}
                      </p>
                    </div>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          )}
        </div>
      </motion.section>

      {/* 10. FULL-BLEED MIDNIGHT INDIGO SPMB BANNER (CLAIM-TO-PROOF CONVERSION) */}
      <section className="py-14 bg-[#EFECE4] border-b border-[#E2DDD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl bg-[#13294B] text-white p-8 sm:p-12 border border-[#0B1B34] flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#E0BE74] block">
                Penerimaan Murid Baru (SPMB) {settings.spmbYear}
              </span>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold leading-tight text-balance">
                Daftarkan Putra-Putri Anda di Madrasah Pilihan Masa Depan
              </h2>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Pendaftaran Gelombang 1 Jalur Prestasi dan Tahfidzul Qur&apos;an telah dibuka. Dapatkan fasilitas beasiswa 100% biaya pendidikan dan pembinaan eksklusif olimpiade &amp; tahfidz.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('spmb')}
                className="px-6 py-3.5 rounded-lg bg-[#B68D40] hover:bg-[#9E7730] text-[#0B1B34] font-bold text-xs sm:text-sm transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Daftar Online Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
              <button
                onClick={() => onNavigate('download')}
                className="px-5 py-3.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-medium text-xs sm:text-sm transition-colors border border-white/15 cursor-pointer whitespace-nowrap"
              >
                Download Brosur &amp; Panduan
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 10. SPLIT FAQ ACCORDION + CAMPUS MAP DIRECTORY */}
      <section className="pb-16 lg:pb-24 bg-[#F8F6F1] space-y-16">
        {/* FAQ Split */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8C6723]">
                Pusat Informasi
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#13294B]">
                Pertanyaan yang Sering Diajukan
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5565] leading-relaxed">
                Jawaban lengkap seputar SPMB, biaya pendidikan, jalur beasiswa, dan asrama santri.
              </p>
              <button
                onClick={() => onNavigate('faq')}
                className="text-xs font-semibold text-[#13294B] hover:underline inline-flex items-center gap-1 pt-2 cursor-pointer"
              >
                <span>Lihat Semua Tanya Jawab</span>
                <ChevronRight className="w-3.5 h-3.5 text-[#B68D40]" />
              </button>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#E2DDD3] bg-white rounded-xl border border-[#E2DDD3] px-5 sm:px-7">
              {faqs.map((faq, idx) => (
                <div key={faq.id} className="py-1">
                  <button
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full text-left py-4 flex items-center justify-between gap-4 font-semibold text-xs sm:text-sm text-[#141923] hover:text-[#13294B] transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <span className="font-mono text-xs font-bold text-[#8C6723] mt-0.5">
                        0{idx + 1}
                      </span>
                      <span>{faq.question}</span>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 text-[#4B5565] shrink-0 transition-transform duration-200 ${
                        openFaq === idx ? 'rotate-90 text-[#13294B]' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {openFaq === idx && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: 'easeInOut' }}
                        className="overflow-hidden"
                      >
                        <div className="pb-4 pl-7 text-xs sm:text-sm text-[#4B5565] leading-relaxed">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Location & Map Split */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl border border-[#E2DDD3] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 p-6 sm:p-8 space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8C6723]">
                  Kunjungi Kampus Kami
                </span>
                <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[#13294B]">
                  Lokasi Strategis di Kota Pasuruan
                </h3>
                <p className="text-xs sm:text-sm text-[#4B5565] leading-relaxed">
                  Madrasah {settings.schoolName} beralamat di {settings.address}, mudah dijangkau dari berbagai penjuru Kota dan Kabupaten Pasuruan.
                </p>

                <div className="space-y-3 text-xs text-[#141923] pt-2">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#8C6723] shrink-0 mt-0.5" />
                    <span>{settings.address}, {settings.city}, {settings.province}</span>
                  </div>
                  <div className="flex items-center gap-3 tabular-nums">
                    <Phone className="w-4 h-4 text-[#8C6723] shrink-0" />
                    <span>{settings.phone} / WA: +{settings.whatsapp}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#8C6723] shrink-0" />
                    <span>{settings.email}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#EFECE4] flex flex-wrap items-center gap-3">
                <button
                  onClick={() => onNavigate('kontak')}
                  className="px-4 py-2.5 bg-[#13294B] hover:bg-[#0B1B34] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Kirim Pesan / Pertanyaan
                </button>
                <a
                  href={settings.mapsUrl || 'https://www.google.com/maps/search/?api=1&query=MA+Az+Zahrah+Kota+Pasuruan'}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 border border-[#E2DDD3] hover:border-[#13294B] text-[#141923] text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <span>Buka Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#8C6723]" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#EFECE4] relative min-h-[380px] p-2 sm:p-3 flex items-center justify-center">
              <MapEmbed
                mapsUrl={settings.mapsUrl}
                latitude={settings.latitude}
                longitude={settings.longitude}
                address={`${settings.address}, ${settings.city}, ${settings.province}`}
                schoolName={settings.schoolName}
                directionNotes={settings.mapsDirectionNotes}
                className="h-full min-h-[360px]"
              />
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
