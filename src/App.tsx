import React, { useState, useEffect } from 'react';
import { SiteSettings } from './types';
import { StorageService } from './services/storageService';
import { TopAnnouncementBar } from './components/layout/TopAnnouncementBar';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { FloatingWhatsApp } from './components/common/FloatingWhatsApp';
import { RealtimeSyncNotification } from './components/common/RealtimeSyncNotification';

// Pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { PrincipalPage } from './pages/PrincipalPage';
import { AcademicsPage } from './pages/AcademicsPage';
import { TeachersPage } from './pages/TeachersPage';
import { StudentAffairsPage } from './pages/StudentAffairsPage';
import { FacilitiesPage } from './pages/FacilitiesPage';
import { GalleryPage } from './pages/GalleryPage';
import { NewsPage } from './pages/NewsPage';
import { NewsDetailPage } from './pages/NewsDetailPage';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { AnnouncementDetailPage } from './pages/AnnouncementDetailPage';
import { AgendaPage } from './pages/AgendaPage';
import { SPMBPage } from './pages/SPMBPage';
import { DownloadsPage } from './pages/DownloadsPage';
import { FAQPage } from './pages/FAQPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPage } from './pages/LegalPage';
import { SitemapPage } from './pages/SitemapPage';
import { AdminDashboard } from './pages/AdminDashboard';

export default function App() {
  const [settings, setSettings] = useState<SiteSettings>(StorageService.getSettings());
  const [currentPage, setCurrentPage] = useState<string>('home');
  const [pageParam, setPageParam] = useState<string | undefined>(undefined);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Sync settings when storage updates
  useEffect(() => {
    const handleDataUpdate = () => {
      setSettings(StorageService.getSettings());
    };
    window.addEventListener('ma_azzahrah_data_updated', handleDataUpdate);
    return () => window.removeEventListener('ma_azzahrah_data_updated', handleDataUpdate);
  }, []);

  // Keep browser tab title and runtime meta tags synchronized with updated school identity
  useEffect(() => {
    if (settings.schoolName) {
      const fullTitle = `${settings.schoolName} - Website Resmi`;
      const desc = `Website resmi ${settings.schoolName}. Unggul dalam Imtaq dan Iptek, berkarakter Islami, berprestasi nasional, dan siap mengabdi.`;
      document.title = fullTitle;

      const updateMeta = (selector: string, content: string) => {
        const el = document.querySelector(selector);
        if (el) el.setAttribute('content', content);
      };
      updateMeta('meta[name="description"]', desc);
      updateMeta('meta[property="og:title"]', fullTitle);
      updateMeta('meta[property="og:description"]', desc);
      updateMeta('meta[property="og:site_name"]', settings.schoolName);
      updateMeta('meta[name="twitter:title"]', fullTitle);
      updateMeta('meta[name="twitter:description"]', desc);
    }
  }, [settings.schoolName]);

  // Listen to open-global-search custom event
  useEffect(() => {
    const handleOpenSearch = () => setIsSearchOpen(true);
    window.addEventListener('open-global-search', handleOpenSearch);
    return () => window.removeEventListener('open-global-search', handleOpenSearch);
  }, []);

  // Handle URL hash / routing on load & popstate
  useEffect(() => {
    const syncRouteFromUrl = () => {
      const hash = window.location.hash.replace('#/', '').replace('#', '');
      if (hash) {
        const parts = hash.split('/');
        setCurrentPage(parts[0] || 'home');
        setPageParam(parts[1]);
      } else {
        setCurrentPage('home');
        setPageParam(undefined);
      }
    };

    syncRouteFromUrl();
    window.addEventListener('popstate', syncRouteFromUrl);
    return () => window.removeEventListener('popstate', syncRouteFromUrl);
  }, []);

  const navigateTo = (page: string, param?: string) => {
    setCurrentPage(page);
    setPageParam(param);
    const hash = param ? `#/${page}/${param}` : `#/${page}`;
    window.history.pushState(null, '', hash);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage settings={settings} onNavigate={navigateTo} />;

      // Profil
      case 'profil':
        return <AboutPage settings={settings} activeTab="profil" onNavigate={navigateTo} />;
      case 'sejarah':
        return <AboutPage settings={settings} activeTab="sejarah" onNavigate={navigateTo} />;
      case 'visi-misi':
        return <AboutPage settings={settings} activeTab="visi-misi" onNavigate={navigateTo} />;
      case 'struktur':
        return <AboutPage settings={settings} activeTab="struktur" onNavigate={navigateTo} />;
      case 'kepala-sekolah':
        return <PrincipalPage settings={settings} onNavigate={navigateTo} />;

      // Akademik
      case 'program-unggulan':
        return <AcademicsPage settings={settings} activeSection="program-unggulan" onNavigate={navigateTo} />;
      case 'jurusan':
        return <AcademicsPage settings={settings} activeSection="jurusan" onNavigate={navigateTo} />;
      case 'kurikulum':
        return <AcademicsPage settings={settings} activeSection="kurikulum" onNavigate={navigateTo} />;

      // Kesiswaan
      case 'guru':
        return <TeachersPage onNavigate={navigateTo} />;
      case 'prestasi':
        return <StudentAffairsPage settings={settings} activeSection="prestasi" onNavigate={navigateTo} />;
      case 'ekskul':
        return <StudentAffairsPage settings={settings} activeSection="ekskul" onNavigate={navigateTo} />;
      case 'alumni':
        return <StudentAffairsPage settings={settings} activeSection="alumni" onNavigate={navigateTo} />;

      // Fasilitas & Galeri
      case 'fasilitas':
        return <FacilitiesPage settings={settings} onNavigate={navigateTo} />;
      case 'galeri':
        return <GalleryPage onNavigate={navigateTo} />;

      // Warta & Pengumuman
      case 'berita':
        return <NewsPage settings={settings} onNavigate={navigateTo} />;
      case 'berita-detail':
        return <NewsDetailPage slug={pageParam || ''} onNavigate={navigateTo} />;
      case 'pengumuman':
        return <AnnouncementsPage onNavigate={navigateTo} />;
      case 'pengumuman-detail':
        return <AnnouncementDetailPage slug={pageParam || ''} onNavigate={navigateTo} />;

      // Agenda & Unduhan
      case 'agenda':
        return <AgendaPage onNavigate={navigateTo} />;
      case 'download':
        return <DownloadsPage onNavigate={navigateTo} />;

      // SPMB / PPDB
      case 'spmb':
        return <SPMBPage settings={settings} onNavigate={navigateTo} />;

      // Bantuan & Kontak
      case 'faq':
        return <FAQPage onNavigate={navigateTo} />;
      case 'kontak':
        return <ContactPage settings={settings} onNavigate={navigateTo} />;

      // Legal & Peta Situs
      case 'privacy':
        return <LegalPage settings={settings} mode="privacy" onNavigate={navigateTo} />;
      case 'terms':
        return <LegalPage settings={settings} mode="terms" onNavigate={navigateTo} />;
      case 'sitemap':
        return <SitemapPage onNavigate={navigateTo} />;

      // Admin Dashboard
      case 'admin':
        return (
          <AdminDashboard
            settings={settings}
            onUpdateSettings={setSettings}
            onNavigate={navigateTo}
          />
        );

      default:
        return <HomePage settings={settings} onNavigate={navigateTo} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F1] text-[#141923] font-sans selection:bg-[#13294B] selection:text-white">
      {/* Real-time Dynamic Sync HUD & High-Tech Laser Progress Bar */}
      <RealtimeSyncNotification />

      {/* Top Announcement Bar */}
      <TopAnnouncementBar
        settings={settings}
        onNavigate={navigateTo}
      />

      {/* Main Navbar */}
      <Navbar
        settings={settings}
        currentPage={currentPage}
        onNavigate={navigateTo}
        onOpenSearch={() => setIsSearchOpen(true)}
      />

      {/* Page Content */}
      <main className="flex-1">
        {renderCurrentPage()}
      </main>

      {/* Global Footer */}
      <Footer settings={settings} onNavigate={navigateTo} />

      {/* Global Search Modal (Ctrl/Cmd + K) */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={navigateTo}
      />



      {/* Floating WhatsApp Widget & Back to Top */}
      <FloatingWhatsApp settings={settings} />
    </div>
  );
}
