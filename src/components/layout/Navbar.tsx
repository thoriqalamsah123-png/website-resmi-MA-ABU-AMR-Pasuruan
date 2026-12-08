import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Menu,
  X,
  ChevronDown,
  Search,
  GraduationCap,
  Sparkles,
  BookOpen,
  Users,
  Compass,
  Building,
  ShieldCheck,
  Award,
  Image as ImageIcon,
  FileText,
  Calendar,
  HeartHandshake,
  ArrowUpRight
} from 'lucide-react';
import { BlogspotIcon } from '../common/BrandIcons';
import { SiteSettings } from '../../types';
import { DEFAULT_ASSETS, resolveAssetUrl, getDisplaySchoolName, getDisplayLocation } from '../../utils/defaultAssets';

interface Props {
  settings: SiteSettings;
  currentPage: string;
  onNavigate: (page: string, param?: string) => void;
  onOpenSearch: () => void;
}

export const Navbar: React.FC<Props> = ({
  settings,
  currentPage,
  onNavigate,
  onOpenSearch
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const resolvedLogoUrl = resolveAssetUrl(settings.logoUrl, DEFAULT_ASSETS.logo);

  useEffect(() => {
    setLogoError(false);
  }, [resolvedLogoUrl]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (page: string, param?: string) => {
    onNavigate(page, param);
    setActiveDropdown(null);
    setMobileMenuOpen(false);
  };

  const isProfilActive = ['profil', 'sejarah', 'visi-misi', 'struktur', 'kepala-sekolah', 'fasilitas'].includes(currentPage);
  const isAkademikActive = ['program-unggulan', 'jurusan', 'kurikulum'].includes(currentPage);
  const isKesiswaanActive = ['guru', 'ekskul', 'prestasi', 'alumni'].includes(currentPage);
  const isInformasiActive = ['berita', 'berita-detail', 'pengumuman', 'pengumuman-detail', 'agenda', 'galeri', 'download'].includes(currentPage);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#FFFFFF]/95 backdrop-blur-md shadow-[0_6px_24px_-12px_rgba(19,41,75,0.12)] border-b border-[#E2DDD3] py-2.5'
          : 'bg-[#FFFFFF] border-b border-[#E2DDD3] py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">

          {/* Brand Zone: Institutional Monogram & Serif Wordmark */}
          <div
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3.5 cursor-pointer group shrink-0"
          >
            <motion.div
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 400, damping: 22 }}
              className="w-12 h-12 rounded-full bg-white flex items-center justify-center border border-[#E2DDD3] group-hover:border-[#B68D40] shadow-xs transition-all overflow-hidden p-0.5 shrink-0"
            >
              {!logoError ? (
                <img
                  src={resolvedLogoUrl}
                  alt={settings.schoolName}
                  className="w-full h-full object-contain"
                  onError={() => setLogoError(true)}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <BookOpen className="w-5 h-5 text-[#13294B]" />
              )}
            </motion.div>

            <div className="flex flex-col min-w-0">
              <span className="font-editorial text-base sm:text-xl font-bold tracking-tight text-[#13294B] group-hover:text-[#0B1B34] transition-colors leading-tight truncate">
                {getDisplaySchoolName(settings).toUpperCase()}
              </span>
              <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#8C6723] transition-colors truncate">
                {getDisplayLocation(settings)}
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav
            ref={dropdownRef}
            className="hidden lg:flex items-center gap-1 xl:gap-1.5 text-[13px] font-medium text-[#141923]"
          >
            <button
              onClick={() => handleNavClick('home')}
              className={`relative px-3 py-2 rounded-md transition-colors whitespace-nowrap hover:text-[#13294B] hover:bg-[#EBF0F7]/70 cursor-pointer ${
                currentPage === 'home' ? 'text-[#13294B] font-semibold' : 'text-[#4B5565]'
              }`}
            >
              <span>Beranda</span>
              {currentPage === 'home' && (
                <motion.div
                  layoutId="activeNavIndicator"
                  className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#B68D40]"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </button>

            {/* Dropdown: Profil Sekolah */}
            <div className="relative">
              <button
                onClick={() => setActiveDropdown(activeDropdown === 'profil' ? null : 'profil')}
                className={`relative flex items-center gap-1 px-3 py-2 rounded-md transition-colors hover:text-[#13294B] hover:bg-[#EBF0F7]/70 whitespace-nowrap cursor-pointer ${
                  isProfilActive ? 'text-[#13294B] font-semibold' : 'text-[#4B5565]'
                }`}
              >
                <span>Profil</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeDropdown === 'profil' ? 'rotate-180 text-[#13294B]' : ''
                  }`}
                />
                {isProfilActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#B68D40]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>

              <AnimatePresence>
                {activeDropdown === 'profil' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="absolute top-full left-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-[#E2DDD3] py-1.5 z-50 overflow-hidden divide-y divide-[#EFECE4]"
                  >
                    <button
                      onClick={() => handleNavClick('profil')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <Building className="w-4 h-4 text-[#13294B]" />
                      <span>Tentang Madrasah</span>
                    </button>
                    <button
                      onClick={() => handleNavClick('sejarah')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4 text-[#13294B]" />
                      <span>Sejarah Pendirian</span>
                    </button>
                    <button
                      onClick={() => handleNavClick('visi-misi')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#13294B]" />
                      <span>Visi, Misi & Nilai</span>
                    </button>
                    <button
                      onClick={() => handleNavClick('struktur')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <Users className="w-4 h-4 text-[#13294B]" />
                      <span>Struktur Organisasi</span>
                    </button>
                    <button
                      onClick={() => handleNavClick('kepala-sekolah')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <GraduationCap className="w-4 h-4 text-[#13294B]" />
                      <span>Sambutan Kepala Madrasah</span>
                    </button>
                    <button
                      onClick={() => handleNavClick('fasilitas')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <Building className="w-4 h-4 text-[#8C6723]" />
                      <span>Fasilitas Madrasah</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dropdown: Akademik */}
            <div className="relative">
              <button
                onClick={() => setActiveDropdown(activeDropdown === 'akademik' ? null : 'akademik')}
                className={`relative flex items-center gap-1 px-3 py-2 rounded-md transition-colors hover:text-[#13294B] hover:bg-[#EBF0F7]/70 whitespace-nowrap cursor-pointer ${
                  isAkademikActive ? 'text-[#13294B] font-semibold' : 'text-[#4B5565]'
                }`}
              >
                <span>Akademik</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeDropdown === 'akademik' ? 'rotate-180 text-[#13294B]' : ''
                  }`}
                />
                {isAkademikActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#B68D40]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>

              <AnimatePresence>
                {activeDropdown === 'akademik' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-[#E2DDD3] py-1.5 z-50 overflow-hidden divide-y divide-[#EFECE4]"
                  >
                    <button
                      onClick={() => handleNavClick('program-unggulan')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-[#B68D40]" />
                      <span>Program Unggulan (Tahfidz & Riset)</span>
                    </button>
                    <button
                      onClick={() => handleNavClick('jurusan')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <Compass className="w-4 h-4 text-[#13294B]" />
                      <span>Peminatan (MIPA, IPS, IIK)</span>
                    </button>
                    <button
                      onClick={() => handleNavClick('kurikulum')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4 text-[#13294B]" />
                      <span>Kurikulum Terintegrasi</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dropdown: Kesiswaan */}
            <div className="relative">
              <button
                onClick={() => setActiveDropdown(activeDropdown === 'kesiswaan' ? null : 'kesiswaan')}
                className={`relative flex items-center gap-1 px-3 py-2 rounded-md transition-colors hover:text-[#13294B] hover:bg-[#EBF0F7]/70 whitespace-nowrap cursor-pointer ${
                  isKesiswaanActive ? 'text-[#13294B] font-semibold' : 'text-[#4B5565]'
                }`}
              >
                <span>Kesiswaan</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeDropdown === 'kesiswaan' ? 'rotate-180 text-[#13294B]' : ''
                  }`}
                />
                {isKesiswaanActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#B68D40]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>

              <AnimatePresence>
                {activeDropdown === 'kesiswaan' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="absolute top-full left-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-[#E2DDD3] py-1.5 z-50 overflow-hidden divide-y divide-[#EFECE4]"
                  >
                    <button
                      onClick={() => handleNavClick('guru')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <Users className="w-4 h-4 text-[#13294B]" />
                      <span>Dewan Guru & Tendik</span>
                    </button>
                    <button
                      onClick={() => handleNavClick('prestasi')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <Award className="w-4 h-4 text-[#B68D40]" />
                      <span>Prestasi Santri</span>
                    </button>
                    <button
                      onClick={() => handleNavClick('ekskul')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-[#13294B]" />
                      <span>Ekstrakurikuler</span>
                    </button>
                    <button
                      onClick={() => handleNavClick('alumni')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <GraduationCap className="w-4 h-4 text-[#13294B]" />
                      <span>Alumni & Tracer Study</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dropdown: Informasi */}
            <div className="relative">
              <button
                onClick={() => setActiveDropdown(activeDropdown === 'informasi' ? null : 'informasi')}
                className={`relative flex items-center gap-1 px-3 py-2 rounded-md transition-colors hover:text-[#13294B] hover:bg-[#EBF0F7]/70 whitespace-nowrap cursor-pointer ${
                  isInformasiActive ? 'text-[#13294B] font-semibold' : 'text-[#4B5565]'
                }`}
              >
                <span>Informasi</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeDropdown === 'informasi' ? 'rotate-180 text-[#13294B]' : ''
                  }`}
                />
                {isInformasiActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#B68D40]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>

              <AnimatePresence>
                {activeDropdown === 'informasi' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="absolute top-full left-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-[#E2DDD3] py-1.5 z-50 overflow-hidden divide-y divide-[#EFECE4]"
                  >
                    <button
                      onClick={() => handleNavClick('berita')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-[#13294B]" />
                      <span>Warta & Berita</span>
                    </button>
                    <button
                      onClick={() => handleNavClick('pengumuman')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-[#8C6723]" />
                      <span>Pengumuman Resmi</span>
                    </button>
                    <button
                      onClick={() => handleNavClick('agenda')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 text-[#13294B]" />
                      <span>Kalender & Agenda</span>
                    </button>
                    <button
                      onClick={() => handleNavClick('galeri')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <ImageIcon className="w-4 h-4 text-[#13294B]" />
                      <span>Galeri Foto & Video</span>
                    </button>
                    <button
                      onClick={() => handleNavClick('download')}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#141923] hover:text-[#13294B] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-[#13294B]" />
                      <span>Download Dokumen</span>
                    </button>
                    {settings.blogspotUrl && (
                      <a
                        href={settings.blogspotUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full text-left px-4 py-2.5 hover:bg-[#F8F6F1] text-[#141923] hover:text-[#8C6723] transition-colors text-xs flex items-center gap-2.5 cursor-pointer"
                        title={`Kunjungi Blogspot Resmi ${getDisplaySchoolName(settings)}`}
                      >
                        <BlogspotIcon className="w-4 h-4 text-[#F57C00]" />
                        <span className="font-medium">Blogspot Resmi Madrasah</span>
                      </a>
                    )}
                    {(settings.serviceWebsiteUrl || settings.serviceWebsiteName) && (
                      <a
                        href={settings.serviceWebsiteUrl || 'https://sahabat.azzahrah.sch.id'}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full text-left px-4 py-2.5 hover:bg-[#EBF0F7] text-[#13294B] transition-colors text-xs flex items-center gap-2.5 font-semibold cursor-pointer"
                        title={`Website Pelayanan: ${settings.serviceWebsiteName || 'SAHABAT AZ ZAHRAH'}`}
                      >
                        <HeartHandshake className="w-4 h-4 text-[#8C6723]" />
                        <span>{settings.serviceWebsiteName || 'SAHABAT AZ ZAHRAH'}</span>
                      </a>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={() => handleNavClick('kontak')}
              className={`relative px-3 py-2 rounded-md transition-colors whitespace-nowrap hover:text-[#13294B] hover:bg-[#EBF0F7]/70 cursor-pointer ${
                currentPage === 'kontak' ? 'text-[#13294B] font-semibold' : 'text-[#4B5565]'
              }`}
            >
              <span>Kontak</span>
              {currentPage === 'kontak' && (
                <motion.div
                  layoutId="activeNavIndicator"
                  className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#B68D40]"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          </nav>

          {/* Action Zone */}
          <div className="flex items-center gap-2.5">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={onOpenSearch}
              className="p-2 text-[#4B5565] hover:text-[#13294B] hover:bg-[#F8F6F1] border border-transparent hover:border-[#E2DDD3] rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Cari Berita, Pengumuman, Agenda... (Ctrl+K)"
              aria-label="Cari di website"
            >
              <Search className="w-4 h-4" />
              <span className="hidden xl:inline text-[11px] text-[#4B5565] font-mono bg-[#F8F6F1] border border-[#E2DDD3] px-1.5 py-0.5 rounded">
                ⌘K
              </span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleNavClick('spmb')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#13294B] hover:bg-[#0B1B34] transition-all rounded-lg border border-[#B68D40]/40 flex items-center gap-1.5 whitespace-nowrap group cursor-pointer"
            >
              <span>SPMB {settings.spmbYear}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#E0BE74] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-[#141923] hover:text-[#13294B] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B]"
              aria-label="Buka Menu"
            >
              <AnimatePresence mode="wait" initial={false}>
                {mobileMenuOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <X className="w-6 h-6" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Menu className="w-6 h-6" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="lg:hidden border-t border-[#E2DDD3] bg-[#FFFFFF] px-4 pt-3 pb-6 max-h-[85vh] overflow-y-auto space-y-1 shadow-2xl"
          >
            <button
              onClick={() => handleNavClick('home')}
              className={`w-full text-left px-3 py-2.5 rounded-lg font-medium text-sm transition-colors ${
                currentPage === 'home'
                  ? 'bg-[#EBF0F7] text-[#13294B] font-bold'
                  : 'text-[#141923] hover:bg-[#F8F6F1]'
              }`}
            >
              Beranda
            </button>

            <div className="py-2 border-y border-[#EFECE4] space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C6723] px-3">
                Profil Sekolah
              </span>
              <button onClick={() => handleNavClick('profil')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Tentang Madrasah
              </button>
              <button onClick={() => handleNavClick('sejarah')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Sejarah Pendirian
              </button>
              <button onClick={() => handleNavClick('visi-misi')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Visi & Misi
              </button>
              <button onClick={() => handleNavClick('kepala-sekolah')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Sambutan Kepala Madrasah
              </button>
              <button onClick={() => handleNavClick('fasilitas')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Fasilitas Madrasah
              </button>
            </div>

            <div className="py-2 border-b border-[#EFECE4] space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C6723] px-3">
                Akademik & Peminatan
              </span>
              <button onClick={() => handleNavClick('program-unggulan')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Program Unggulan (Tahfidz & Riset)
              </button>
              <button onClick={() => handleNavClick('jurusan')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Jurusan / Program Keahlian
              </button>
              <button onClick={() => handleNavClick('kurikulum')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Kurikulum Merdeka Plus
              </button>
            </div>

            <div className="py-2 border-b border-[#EFECE4] space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C6723] px-3">
                Kesiswaan & Prestasi
              </span>
              <button onClick={() => handleNavClick('guru')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Guru & Tenaga Kependidikan
              </button>
              <button onClick={() => handleNavClick('prestasi')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Prestasi Santri
              </button>
              <button onClick={() => handleNavClick('ekskul')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Ekstrakurikuler
              </button>
              <button onClick={() => handleNavClick('alumni')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Alumni & Tracer Study
              </button>
            </div>

            <div className="py-2 border-b border-[#EFECE4] space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C6723] px-3">
                Informasi Publik
              </span>
              <button onClick={() => handleNavClick('berita')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Berita & Artikel
              </button>
              <button onClick={() => handleNavClick('pengumuman')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Pengumuman
              </button>
              <button onClick={() => handleNavClick('agenda')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Kalender Kegiatan
              </button>
              <button onClick={() => handleNavClick('galeri')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Galeri Foto & Video
              </button>
              <button onClick={() => handleNavClick('download')} className="w-full text-left px-3 py-2 text-sm text-[#4B5565] hover:bg-[#F8F6F1] rounded">
                Download Dokumen
              </button>
              {settings.blogspotUrl && (
                <a
                  href={settings.blogspotUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full text-left px-3 py-2 text-sm text-[#F57C00] font-semibold hover:bg-[#F8F6F1] rounded flex items-center gap-2"
                >
                  <BlogspotIcon className="w-4 h-4 text-[#F57C00]" />
                  <span>Blogspot Resmi Madrasah</span>
                </a>
              )}
              {(settings.serviceWebsiteUrl || settings.serviceWebsiteName) && (
                <a
                  href={settings.serviceWebsiteUrl || 'https://sahabat.azzahrah.sch.id'}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full text-left px-3 py-2 text-sm text-[#13294B] font-bold hover:bg-[#EBF0F7] rounded flex items-center gap-2"
                >
                  <HeartHandshake className="w-4 h-4 text-[#8C6723]" />
                  <span>{settings.serviceWebsiteName || 'SAHABAT AZ ZAHRAH'}</span>
                </a>
              )}
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={() => handleNavClick('kontak')}
                className="w-full text-left px-3 py-2 text-sm text-[#141923] hover:bg-[#F8F6F1] rounded font-medium"
              >
                Hubungi Kami
              </button>
              <button
                onClick={() => handleNavClick('admin')}
                className="w-full text-left px-3 py-2 text-sm text-[#13294B] hover:bg-[#EBF0F7] rounded font-semibold"
              >
                Portal Admin Madrasah
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
