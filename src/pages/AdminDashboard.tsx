import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Lock,
  LogOut,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  FileText,
  Bell,
  Calendar,
  Users,
  Award,
  Building,
  Image as ImageIcon,
  Download,
  HelpCircle,
  Settings,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  UploadCloud,
  Check,
  RefreshCw,
  Eye,
  EyeOff,
  BookOpen,
  Database,
  HardDrive,
  Radio,
  ExternalLink,
  X,
  HeartHandshake,
  Copy,
  Globe,
  Code,
  School,
  MessageSquareQuote,
  Video,
  MapPin,
  Mail,
  Phone,
  Clock,
  Compass,
  Network,
  History,
  Target,
  Layers,
  Activity,
  GraduationCap,
  Search
} from 'lucide-react';
import {
  SiteSettings,
  NewsItem,
  ArticleBlock,
  AnnouncementItem,
  AgendaEvent,
  Teacher,
  AchievementItem,
  SPMBApplication,
  DownloadItem,
  FAQItem,
  GalleryItem,
  FacilityItem,
  VideoItem,
  TestimonialItem,
  OrgMember,
  OrgSettings,
  OrgCategory,
  FeaturedProgram,
  AcademicMajor,
  LegalDocument,
  HistoryMilestone,
  EducationalGoal,
  CurriculumStructure,
  ExtracurricularItem,
  AlumniHighlight,
  TracerStudyEntry
} from '../types';
import { StorageService, reconnectFirebaseLiveSync } from '../services/storageService';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { ImageUploader } from '../components/common/ImageUploader';
import { INITIAL_SETTINGS, INITIAL_ORG_MEMBERS, INITIAL_ORG_SETTINGS } from '../data/initialData';
import {
  CloudConnectionStatus,
  CloudDiagnostic,
  getLastCloudDiagnostic,
  isFirestoreQuotaExhausted,
  subscribeCloudConnectionStatus,
  subscribeCloudDiagnostic
} from '../services/firebase';
import { BlogspotIcon } from '../components/common/BrandIcons';
import { ProgramManager } from '../components/admin/ProgramManager';
import { MajorManager } from '../components/admin/MajorManager';
import { LegalDocsManager } from '../components/admin/LegalDocsManager';
import { HistoryManager } from '../components/admin/HistoryManager';
import { EducationalGoalsManager } from '../components/admin/EducationalGoalsManager';
import { CurriculumManager } from '../components/admin/CurriculumManager';
import { ExtracurricularManager } from '../components/admin/ExtracurricularManager';
import { AlumniTracerManager } from '../components/admin/AlumniTracerManager';
import { ArticleBlockEditor } from '../components/admin/ArticleBlockEditor';
import {
  ArticleBlocksRenderer,
  blocksToPlainText,
  createBlockId,
  parseLegacyContentToBlocks
} from '../utils/articleBlocks';
import { deleteStorageMedia } from '../utils/mediaUploadService';
import { MapEmbed } from '../components/common/MapEmbed';
import { extractCoordinatesFromInput } from '../utils/mapUtils';
import { DEFAULT_ASSETS, resolveAssetUrl, getDisplaySchoolName, getDisplayLocation } from '../utils/defaultAssets';
import firebaseConfig from '../../firebase-applet-config.json';

interface Props {
  settings: SiteSettings;
  onUpdateSettings: (newSettings: SiteSettings) => void;
  onNavigate: (page: string, param?: string) => void;
}

export const AdminDashboard: React.FC<Props> = ({ settings, onUpdateSettings, onNavigate }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState(false);

  // Active Admin Section
  const [activeTab, setActiveTab] = useState<
    | 'ringkasan'
    | 'media'
    | 'spmb'
    | 'berita'
    | 'pengumuman'
    | 'agenda'
    | 'guru'
    | 'struktur'
    | 'prestasi'
    | 'fasilitas'
    | 'testimoni'
    | 'download'
    | 'faq'
    | 'pengaturan'
    | 'program'
    | 'peminatan'
    | 'legalitas'
    | 'sejarah'
    | 'tujuan'
    | 'kurikulum'
    | 'ekskul'
    | 'alumni'
  >('ringkasan');

  // Local state mirrored from StorageService
  const [newsList, setNewsList] = useState<NewsItem[]>(() => StorageService.getNews(true));
  const [announcementList, setAnnouncementList] = useState<AnnouncementItem[]>(StorageService.getAnnouncements());
  const [agendaList, setAgendaList] = useState<AgendaEvent[]>(StorageService.getAgenda());
  const [teacherList, setTeacherList] = useState<Teacher[]>(StorageService.getTeachers());
  const [orgList, setOrgList] = useState<OrgMember[]>(() => StorageService.getOrgMembers());
  const [orgSettingsState, setOrgSettingsState] = useState<OrgSettings>(() => StorageService.getOrgSettings());
  const [achievementList, setAchievementList] = useState<AchievementItem[]>(StorageService.getAchievements());
  const [spmbList, setSpmbList] = useState<SPMBApplication[]>(StorageService.getSPMBApplications());
  const [downloadList, setDownloadList] = useState<DownloadItem[]>(StorageService.getDownloads());
  const [faqList, setFaqList] = useState<FAQItem[]>(StorageService.getFAQs());
  const [galleryList, setGalleryList] = useState<GalleryItem[]>(StorageService.getGallery());
  const [facilitiesList, setFacilitiesList] = useState<FacilityItem[]>(StorageService.getFacilities());
  const [videoList, setVideoList] = useState<VideoItem[]>(StorageService.getVideos());
  const [testimonialList, setTestimonialList] = useState<TestimonialItem[]>(StorageService.getTestimonials());

  // 8 Managed School Entities (Program Unggulan, Peminatan, Legalitas, Sejarah, Tujuan, Kurikulum, Ekskul, Alumni & Tracer)
  const [programList, setProgramList] = useState<FeaturedProgram[]>(() => StorageService.getPrograms());
  const [majorList, setMajorList] = useState<AcademicMajor[]>(() => StorageService.getMajors());
  const [legalList, setLegalList] = useState<LegalDocument[]>(() => StorageService.getLegalDocs());
  const [historyList, setHistoryList] = useState<HistoryMilestone[]>(() => StorageService.getHistoryMilestones());
  const [goalList, setGoalList] = useState<EducationalGoal[]>(() => StorageService.getEducationalGoals());
  const [curriculumList, setCurriculumList] = useState<CurriculumStructure[]>(() => StorageService.getCurriculum());
  const [ekskulList, setEkskulList] = useState<ExtracurricularItem[]>(() => StorageService.getExtracurriculars());
  const [alumniList, setAlumniList] = useState<AlumniHighlight[]>(() => StorageService.getAlumniHighlights());
  const [tracerList, setTracerList] = useState<TracerStudyEntry[]>(() => StorageService.getTracerStudies());

  // Form states for News (Create & Edit with Rich Block Editor)
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [editingNewsSlug, setEditingNewsSlug] = useState<string | undefined>(undefined);
  const [editingNewsCreatedAt, setEditingNewsCreatedAt] = useState<string | undefined>(undefined);
  const [editingNewsViews, setEditingNewsViews] = useState<number>(0);
  const [editingNewsRevision, setEditingNewsRevision] = useState<number | undefined>(undefined);
  const [editingOldStoragePath, setEditingOldStoragePath] = useState<string | undefined>(undefined);

  const [newNewsTitle, setNewNewsTitle] = useState('');
  const [newNewsCategory, setNewNewsCategory] = useState<'Prestasi' | 'Kegiatan' | 'Keagamaan' | 'Kesiswaan' | 'Akademik' | 'Pengumuman' | 'Artikel'>('Kegiatan');
  const [newNewsAuthor, setNewNewsAuthor] = useState('Humas MA Az Zahrah');
  const [newNewsDate, setNewNewsDate] = useState(() =>
    new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  );
  const [newNewsSummary, setNewNewsSummary] = useState('');
  const [newNewsImage, setNewNewsImage] = useState('');
  const [newNewsImageStoragePath, setNewNewsImageStoragePath] = useState<string | undefined>(undefined);
  const [newNewsImageCaption, setNewNewsImageCaption] = useState('');
  const [newNewsBlocks, setNewNewsBlocks] = useState<ArticleBlock[]>(() => [
    { id: createBlockId('p'), type: 'paragraph', text: '', align: 'left' }
  ]);
  const [isNewsImageProcessing, setIsNewsImageProcessing] = useState(false);
  const [isInlineImageUploading, setIsInlineImageUploading] = useState(false);
  const [isPublishingNews, setIsPublishingNews] = useState(false);
  const [newsPublishFeedback, setNewsPublishFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Admin News Management Filters & Preview
  const [newsSearchQuery, setNewsSearchQuery] = useState('');
  const [newsFilterCategory, setNewsFilterCategory] = useState<string>('Semua');
  const [newsFilterStatus, setNewsFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [newsPageIndex, setNewsPageIndex] = useState(1);
  const [previewNewsItem, setPreviewNewsItem] = useState<NewsItem | null>(null);

  const [isGalleryImageProcessing, setIsGalleryImageProcessing] = useState(false);
  const [isPublishingGallery, setIsPublishingGallery] = useState(false);
  const [isPublishingAnn, setIsPublishingAnn] = useState(false);

  // Form states for Announcements
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnCategory, setNewAnnCategory] = useState<'SPMB' | 'Akademik' | 'Ujian' | 'Libur' | 'Umum'>('Umum');
  const [newAnnContent, setNewAnnContent] = useState('');
  const [newAnnAttachmentName, setNewAnnAttachmentName] = useState('');
  const [newAnnAttachmentSize, setNewAnnAttachmentSize] = useState('');
  const [newAnnIsImportant, setNewAnnIsImportant] = useState(false);

  // Form states for Teachers
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherTitle, setNewTeacherTitle] = useState('');
  const [newTeacherRole, setNewTeacherRole] = useState('');
  const [newTeacherSubject, setNewTeacherSubject] = useState('');
  const [newTeacherDept, setNewTeacherDept] = useState<'MIPA' | 'IPS' | 'Keagamaan' | 'Bahasa' | 'Tenaga Kependidikan'>('MIPA');
  const [newTeacherPhoto, setNewTeacherPhoto] = useState('');

  // Form states for Struktur Organisasi
  const [editingOrgMember, setEditingOrgMember] = useState<OrgMember | null>(null);
  const [orgCategory, setOrgCategory] = useState<OrgCategory>('waka');
  const [orgPosition, setOrgPosition] = useState('');
  const [orgName, setOrgName] = useState('');
  const [orgTitle, setOrgTitle] = useState('');
  const [orgSubText, setOrgSubText] = useState('');
  const [orgPhoto, setOrgPhoto] = useState('');
  const [orgOrder, setOrgOrder] = useState<number>(1);
  const [orgPeriodText, setOrgPeriodText] = useState(() => StorageService.getOrgSettings().periodText);
  const [orgChartImageUrl, setOrgChartImageUrl] = useState(() => StorageService.getOrgSettings().chartImageUrl || '');
  const [orgChartTitle, setOrgChartTitle] = useState(() => StorageService.getOrgSettings().chartTitle || '');

  // Gallery form states
  const [newGalleryTitle, setNewGalleryTitle] = useState('');
  const [newGalleryCategory, setNewGalleryCategory] = useState<'Kegiatan' | 'Pembelajaran' | 'Fasilitas' | 'Keagamaan' | 'Prestasi' | 'SPMB'>('Kegiatan');
  const [newGalleryDate, setNewGalleryDate] = useState(() =>
    new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  );
  const [newGalleryImage, setNewGalleryImage] = useState('');
  const [newGalleryDesc, setNewGalleryDesc] = useState('');

  // Agenda form states
  const [newAgendaTitle, setNewAgendaTitle] = useState('');
  const [newAgendaCategory, setNewAgendaCategory] = useState<'Akademik' | 'Ujian' | 'Keagamaan' | 'Lomba' | 'Libur'>('Akademik');
  const [newAgendaStartDate, setNewAgendaStartDate] = useState('');
  const [newAgendaEndDate, setNewAgendaEndDate] = useState('');
  const [newAgendaTime, setNewAgendaTime] = useState('07:30 - Selesai WIB');
  const [newAgendaLocation, setNewAgendaLocation] = useState('MA Az Zahrah Pasuruan');
  const [newAgendaTargetAudience, setNewAgendaTargetAudience] = useState('Seluruh Santri & Dewan Guru');
  const [newAgendaDesc, setNewAgendaDesc] = useState('');

  // Achievement form states
  const [newAchTitle, setNewAchTitle] = useState('');
  const [newAchRecipient, setNewAchRecipient] = useState('');
  const [newAchLevel, setNewAchLevel] = useState<'Kota' | 'Provinsi' | 'Nasional' | 'Internasional'>('Nasional');
  const [newAchCategory, setNewAchCategory] = useState<'Akademik' | 'Non-akademik' | 'Keagamaan' | 'Olahraga' | 'Seni'>('Akademik');
  const [newAchYear, setNewAchYear] = useState<number>(new Date().getFullYear());
  const [newAchDesc, setNewAchDesc] = useState('');
  const [newAchCertNumber, setNewAchCertNumber] = useState('');
  const [newAchImage, setNewAchImage] = useState('');

  // Download form states
  const [newDlTitle, setNewDlTitle] = useState('');
  const [newDlCategory, setNewDlCategory] = useState<'Brosur' | 'Formulir' | 'Kalender' | 'Modul' | 'Surat Edaran'>('Surat Edaran');
  const [newDlFormat, setNewDlFormat] = useState('PDF');
  const [newDlSize, setNewDlSize] = useState('1.5 MB');
  const [newDlDesc, setNewDlDesc] = useState('');

  // FAQ form states
  const [newFaqQuestion, setNewFaqQuestion] = useState('');
  const [newFaqCategory, setNewFaqCategory] = useState<FAQItem['category']>('Pendaftaran');
  const [newFaqAnswer, setNewFaqAnswer] = useState('');

  // Facilities form states
  const [newFacName, setNewFacName] = useState('');
  const [newFacCategory, setNewFacCategory] = useState<'Akademik' | 'Ibadah' | 'Olahraga' | 'Penunjang'>('Akademik');
  const [newFacCapacity, setNewFacCapacity] = useState('');
  const [newFacFeatures, setNewFacFeatures] = useState('');
  const [newFacDesc, setNewFacDesc] = useState('');
  const [newFacImage, setNewFacImage] = useState('');

  // Testimonials form states
  const [newTestName, setNewTestName] = useState('');
  const [newTestRole, setNewTestRole] = useState<'Siswa' | 'Orang Tua' | 'Alumni'>('Alumni');
  const [newTestYear, setNewTestYear] = useState('');
  const [newTestQuote, setNewTestQuote] = useState('');
  const [newTestDetail, setNewTestDetail] = useState('');
  const [newTestPhoto, setNewTestPhoto] = useState('');

  // Video form states
  const [newVidTitle, setNewVidTitle] = useState('');
  const [newVidYoutubeId, setNewVidYoutubeId] = useState('');
  const [newVidDuration, setNewVidDuration] = useState('03:45');
  const [newVidCategory, setNewVidCategory] = useState<'Profil' | 'Dokumentasi' | 'Karya Santri'>('Dokumentasi');
  const [newVidDesc, setNewVidDesc] = useState('');

  // Settings form state
  const [schoolSettings, setSchoolSettings] = useState<SiteSettings>(settings);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [copiedServiceLink, setCopiedServiceLink] = useState(false);
  const [copiedBloggerCode, setCopiedBloggerCode] = useState(false);

  // Deletion and Reset Confirmation Modals (Custom, In-UI, 100% reliable in iframes)
  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState<{
    type:
      | 'news'
      | 'announcement'
      | 'agenda'
      | 'teacher'
      | 'achievement'
      | 'gallery'
      | 'download'
      | 'faq'
      | 'spmb'
      | 'facility'
      | 'testimonial'
      | 'video'
      | 'org'
      | 'program'
      | 'major'
      | 'legal'
      | 'history'
      | 'goal'
      | 'curriculum'
      | 'ekskul'
      | 'alumni'
      | 'tracer';
    id: string;
    title: string;
  } | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Live Sync Success Feedback Modal State
  const [syncFeedback, setSyncFeedback] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    targetPage: string;
    targetLabel: string;
  } | null>(null);

  const [isQuotaProtected, setIsQuotaProtected] = useState<boolean>(isFirestoreQuotaExhausted());
  const [cloudStatus, setCloudStatus] = useState<CloudConnectionStatus>('connected');
  const [cloudDiagnostic, setCloudDiagnostic] = useState<CloudDiagnostic>(getLastCloudDiagnostic());
  const [isReconnectingCloud, setIsReconnectingCloud] = useState<boolean>(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState<boolean>(false);

  // Sync teachers to Firestore cloud only after admin authenticates (guarded per session)
  React.useEffect(() => {
    if (isAuthenticated) {
      StorageService.syncAllTeachersToCloud().catch(console.warn);
    }
  }, [isAuthenticated]);

  // Listen for real-time updates and keep admin dashboard state perfectly synchronized
  React.useEffect(() => {
    const handleStorageUpdate = () => {
      setNewsList(StorageService.getNews(true));
      setAnnouncementList(StorageService.getAnnouncements());
      setAgendaList(StorageService.getAgenda());
      setTeacherList(StorageService.getTeachers());
      setOrgList(StorageService.getOrgMembers());
      setOrgSettingsState(StorageService.getOrgSettings());
      setAchievementList(StorageService.getAchievements());
      setGalleryList(StorageService.getGallery());
      setFacilitiesList(StorageService.getFacilities());
      setVideoList(StorageService.getVideos());
      setTestimonialList(StorageService.getTestimonials());
      setSpmbList(StorageService.getSPMBApplications());
      setDownloadList(StorageService.getDownloads());
      setFaqList(StorageService.getFAQs());
      setSchoolSettings(StorageService.getSettings());
      setProgramList(StorageService.getPrograms());
      setMajorList(StorageService.getMajors());
      setLegalList(StorageService.getLegalDocs());
      setHistoryList(StorageService.getHistoryMilestones());
      setGoalList(StorageService.getEducationalGoals());
      setCurriculumList(StorageService.getCurriculum());
      setEkskulList(StorageService.getExtracurriculars());
      setAlumniList(StorageService.getAlumniHighlights());
      setTracerList(StorageService.getTracerStudies());
    };
    const handleQuotaStatus = () => {
      setIsQuotaProtected(isFirestoreQuotaExhausted());
    };
    const unsubscribeStatus = subscribeCloudConnectionStatus(setCloudStatus);
    const unsubscribeDiag = subscribeCloudDiagnostic(setCloudDiagnostic);
    window.addEventListener('ma_azzahrah_data_updated', handleStorageUpdate);
    window.addEventListener('ma_azzahrah_quota_status', handleQuotaStatus);
    return () => {
      unsubscribeStatus();
      unsubscribeDiag();
      window.removeEventListener('ma_azzahrah_data_updated', handleStorageUpdate);
      window.removeEventListener('ma_azzahrah_quota_status', handleQuotaStatus);
    };
  }, []);

  const triggerSyncSuccess = (title: string, message: string, targetPage: string, targetLabel: string) => {
    setSyncFeedback({
      isOpen: true,
      title,
      message,
      targetPage,
      targetLabel
    });
    showToast(title);
  };

  const handleReconnectCloud = async () => {
    if (isReconnectingCloud) return;
    setIsReconnectingCloud(true);
    try {
      const ok = await reconnectFirebaseLiveSync(true);
      if (ok) {
        showToast('Koneksi Cloud Firestore berhasil dipulihkan dan terhubung kembali.', 'success');
      } else {
        const latestDiag = getLastCloudDiagnostic();
        showToast(
          latestDiag.summary || 'Belum dapat terhubung ke Cloud Firestore. Data lokal Anda tetap aman.',
          'error'
        );
      }
    } catch {
      showToast('Gagal menguji ulang koneksi Cloud Firestore. Data lokal tetap aman.', 'error');
    } finally {
      setIsReconnectingCloud(false);
    }
  };

  const handleSyncAllToCloud = async () => {
    setIsSyncingCloud(true);
    try {
      const res = await StorageService.syncAllDataToCloud();
      if (res.success) {
        showToast(`Sinkronisasi Cloud Berhasil! (${res.syncedEntities} modul data terunggah ke Cloud Firebase).`, 'success');
        triggerSyncSuccess(
          'Sinkronisasi Cloud Selesai',
          'Semua data, identitas, koordinat lokasi, dan pembaruan madrasah telah tersinkron ke Firebase Cloud Firestore dan dapat diakses langsung oleh perangkat lain.',
          'home',
          'Lihat Beranda'
        );
      } else {
        showToast('Sinkronisasi sebagian selesai. Data lokal Anda tetap aman.', 'error');
      }
    } catch {
      showToast('Gagal terhubung ke Cloud, data lokal tetap aman.', 'error');
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const handleExportDatabase = () => {
    const json = StorageService.exportDatabaseJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Cadangan_Database_MA_AZ_ZAHRAH_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Cadangan database lengkap (.json) berhasil diunduh!');
  };

  const handleImportDatabase = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const text = ev.target?.result as string;
      const success = await StorageService.importDatabaseJSON(text);
      if (success) {
        setNewsList(StorageService.getNews(true));
        setAnnouncementList(StorageService.getAnnouncements());
        setAgendaList(StorageService.getAgenda());
        setTeacherList(StorageService.getTeachers());
        setAchievementList(StorageService.getAchievements());
        setGalleryList(StorageService.getGallery());
        setSpmbList(StorageService.getSPMBApplications());
        setDownloadList(StorageService.getDownloads());
        setFaqList(StorageService.getFAQs());
        setSchoolSettings(StorageService.getSettings());
        onUpdateSettings(StorageService.getSettings());
        triggerSyncSuccess(
          'Database Berhasil Dipulihkan!',
          'Seluruh database, gambar galeri, dan pengaturan telah dipulihkan dan langsung disiarkan ke dashboard pengunjung.',
          'home',
          'Lihat di Beranda'
        );
      } else {
        showToast('Gagal memulihkan database. Pastikan berkas .json valid.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const activePassword = schoolSettings.adminPassword || settings.adminPassword || 'mazrah2303';
    if (password === activePassword) {
      setIsAuthenticated(true);
      setLoginError(false);
    } else {
      setLoginError(true);
    }
  };

  const resetNewsComposer = () => {
    setEditingNewsId(null);
    setEditingNewsSlug(undefined);
    setEditingNewsCreatedAt(undefined);
    setEditingNewsViews(0);
    setEditingNewsRevision(undefined);
    setEditingOldStoragePath(undefined);
    setNewNewsTitle('');
    setNewNewsCategory('Kegiatan');
    setNewNewsAuthor('Humas MA Az Zahrah');
    setNewNewsDate(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }));
    setNewNewsSummary('');
    setNewNewsImage('');
    setNewNewsImageStoragePath(undefined);
    setNewNewsImageCaption('');
    setNewNewsBlocks([{ id: createBlockId('p'), type: 'paragraph', text: '', align: 'left' }]);
  };

  const handleStartEditNews = (item: NewsItem) => {
    setNewsPublishFeedback(null);
    setEditingNewsId(item.id);
    setEditingNewsSlug(item.slug);
    setEditingNewsCreatedAt(item.createdAt);
    setEditingNewsViews(item.views || 0);
    setEditingNewsRevision(item.revision);
    setEditingOldStoragePath(item.featuredImageStoragePath);

    setNewNewsTitle(item.title || '');
    setNewNewsCategory(item.category || 'Kegiatan');
    setNewNewsAuthor(item.author || 'Humas MA Az Zahrah');
    setNewNewsDate(
      item.date || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    );
    setNewNewsSummary(item.summary || '');
    setNewNewsImage(item.featuredImage || '');
    setNewNewsImageStoragePath(item.featuredImageStoragePath);
    setNewNewsImageCaption(item.featuredImageCaption || '');
    setNewNewsBlocks(
      Array.isArray(item.blocks) && item.blocks.length > 0
        ? item.blocks
        : parseLegacyContentToBlocks(item.content)
    );
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCancelEditNews = () => {
    resetNewsComposer();
    setNewsPublishFeedback(null);
  };

  const handleSaveNewsWithStatus = async (targetStatus: 'draft' | 'published') => {
    if (isPublishingNews) return;
    if (isNewsImageProcessing || isInlineImageUploading) {
      const msg = 'Gambar masih diproses. Mohon tunggu hingga upload selesai.';
      setNewsPublishFeedback({ type: 'error', message: msg });
      showToast(msg, 'error');
      return;
    }

    const trimmedTitle = newNewsTitle.trim();
    const trimmedSummary = newNewsSummary.trim();
    const plainContent = blocksToPlainText(newNewsBlocks).trim();

    if (!trimmedTitle) {
      const msg = 'Harap isi judul berita terlebih dahulu.';
      setNewsPublishFeedback({ type: 'error', message: msg });
      showToast(msg, 'error');
      return;
    }

    if (targetStatus === 'published' && !plainContent && !trimmedSummary) {
      const msg = 'Harap tuliskan isi berita sebelum menerbitkan.';
      setNewsPublishFeedback({ type: 'error', message: msg });
      showToast(msg, 'error');
      return;
    }

    setNewsPublishFeedback(null);
    setIsPublishingNews(true);

    try {
      const ts = Date.now();
      const isEditing = Boolean(editingNewsId);
      const baseSlug =
        trimmedTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || `berita-${ts}`;
      const existingNews = StorageService.getNews(true);
      const uniqueSlug = isEditing
        ? editingNewsSlug || baseSlug
        : existingNews.some((n) => n.slug === baseSlug)
        ? `${baseSlug}-${String(ts).slice(-4)}`
        : baseSlug;

      const cleanedBlocks = newNewsBlocks.filter((blk) => {
        if (blk.type === 'paragraph' || blk.type === 'heading' || blk.type === 'quote') {
          return blk.text.trim().length > 0;
        }
        if (blk.type === 'list') {
          return blk.items.some((i) => i.trim().length > 0);
        }
        return Boolean(blk.url);
      });

      const item: NewsItem = {
        id: editingNewsId || `news-${ts}`,
        slug: uniqueSlug,
        title: trimmedTitle,
        category: newNewsCategory,
        summary: trimmedSummary || trimmedTitle,
        content: plainContent || trimmedSummary || trimmedTitle,
        blocks: cleanedBlocks,
        author: newNewsAuthor.trim() || 'Humas MA Az Zahrah',
        date:
          newNewsDate.trim() ||
          new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        readTime: '3 min baca',
        featuredImage: newNewsImage || DEFAULT_ASSETS.students,
        featuredImageCaption: newNewsImageCaption.trim() || undefined,
        featuredImageStoragePath: newNewsImageStoragePath,
        tags: ['Madrasah', newNewsCategory, 'Pasuruan'],
        views: isEditing ? editingNewsViews : 0,
        status: targetStatus,
        createdAt: isEditing ? editingNewsCreatedAt || new Date(ts).toISOString() : new Date(ts).toISOString(),
        revision: editingNewsRevision,
      };

      const res = await StorageService.saveNews(item, {
        expectedRevision: isEditing ? editingNewsRevision : undefined,
      });
      setNewsList(StorageService.getNews(true));

      if (targetStatus === 'published') {
        if (!res.syncedToCloud) {
          const reason = res.error ? ` (${res.error})` : '';
          const errMsg = `Gagal menyimpan.${reason}`;
          setNewsPublishFeedback({ type: 'error', message: errMsg });
          showToast(errMsg, 'error');
          return;
        }

        // Remove replaced cover image from storage ONLY after Firestore write succeeds
        if (editingOldStoragePath && editingOldStoragePath !== newNewsImageStoragePath) {
          deleteStorageMedia(editingOldStoragePath);
        }

        resetNewsComposer();
        const successMsg = isEditing
          ? `Berita "${trimmedTitle}" berhasil diperbarui.`
          : 'Berhasil diterbitkan.';
        setNewsPublishFeedback({ type: 'success', message: successMsg });
        showToast(successMsg, 'success');
      } else {
        // Draft saved
        if (res.savedLocally) {
          if (res.savedItem) {
            setEditingNewsId(res.savedItem.id);
            setEditingNewsSlug(res.savedItem.slug);
            setEditingNewsCreatedAt(res.savedItem.createdAt);
            setEditingNewsRevision(res.savedItem.revision);
          }
          const draftMsg = res.syncedToCloud
            ? 'Berhasil disimpan sebagai draft.'
            : 'Draft disimpan di perangkat (akan tersinkron saat terhubung).';
          setNewsPublishFeedback({ type: 'success', message: draftMsg });
          showToast(draftMsg, 'success');
        } else {
          const errMsg = res.error ? `Gagal menyimpan. (${res.error})` : 'Gagal menyimpan.';
          setNewsPublishFeedback({ type: 'error', message: errMsg });
          showToast(errMsg, 'error');
        }
      }
    } catch (err) {
      const errDetail = err instanceof Error ? err.message : 'Kesalahan tidak diketahui';
      const errMsg = `Gagal menyimpan. (${errDetail})`;
      setNewsPublishFeedback({ type: 'error', message: errMsg });
      showToast(errMsg, 'error');
    } finally {
      setIsPublishingNews(false);
    }
  };

  const handleAddNews = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleSaveNewsWithStatus('published');
  };

  const handleDeleteNews = (id: string, title?: string) => {
    setConfirmDeleteTarget({ type: 'news', id, title: title || 'Berita' });
  };

  // Media & Logo handlers
  const handleUpdateLogo = (logoUrl: string) => {
    const updated = { ...schoolSettings, logoUrl };
    setSchoolSettings(updated);
    StorageService.updateSettings(updated);
    onUpdateSettings(updated);
    triggerSyncSuccess(
      'Logo Website Berhasil Diperbarui!',
      'Logo baru telah tersimpan permanen dan langsung muncul di Navbar serta Footer semua pengunjung tanpa refresh.',
      'home',
      'Lihat di Beranda Pengunjung'
    );
  };

  const handleResetLogo = () => {
    const defaultLogo = INITIAL_SETTINGS.logoUrl || DEFAULT_ASSETS.logo;
    const updated = { ...schoolSettings, logoUrl: defaultLogo };
    setSchoolSettings(updated);
    StorageService.updateSettings(updated);
    onUpdateSettings(updated);
    triggerSyncSuccess(
      'Logo Dikembalikan ke Bawaan',
      'Logo madrasah telah dikembalikan ke logo default dan disinkronkan.',
      'home',
      'Lihat di Beranda'
    );
  };

  const handleUpdateHeroImage = (heroImageUrl: string) => {
    const updated = { ...schoolSettings, heroImageUrl };
    setSchoolSettings(updated);
    StorageService.updateSettings(updated);
    onUpdateSettings(updated);
    triggerSyncSuccess(
      'Foto Banner Gedung Berhasil Diperbarui!',
      'Foto gedung madrasah baru langsung tampil di halaman depan pengunjung.',
      'home',
      'Lihat di Beranda Pengunjung'
    );
  };

  const handleResetHeroImage = () => {
    const defaultHero = INITIAL_SETTINGS.heroImageUrl || '';
    const updated = { ...schoolSettings, heroImageUrl: defaultHero };
    setSchoolSettings(updated);
    StorageService.updateSettings(updated);
    onUpdateSettings(updated);
    triggerSyncSuccess(
      'Foto Banner Dikembalikan ke Bawaan',
      'Foto madrasah dikembalikan ke foto bawaan.',
      'home',
      'Lihat di Beranda'
    );
  };

  const handleUpdateHeadmasterPhoto = (headmasterPhotoUrl: string) => {
    const updated = { ...schoolSettings, headmasterPhotoUrl };
    setSchoolSettings(updated);
    StorageService.updateSettings(updated);
    onUpdateSettings(updated);
    triggerSyncSuccess(
      'Foto Kepala Madrasah Diperbarui!',
      'Foto resmi Kepala Madrasah langsung tampil di sambutan beranda dan profil kepala madrasah.',
      'kepala-sekolah',
      'Lihat Profil Kepala Madrasah'
    );
  };

  const handleResetHeadmasterPhoto = () => {
    const defaultPhoto = INITIAL_SETTINGS.headmasterPhotoUrl || '';
    const updated = { ...schoolSettings, headmasterPhotoUrl: defaultPhoto };
    setSchoolSettings(updated);
    StorageService.updateSettings(updated);
    onUpdateSettings(updated);
    triggerSyncSuccess(
      'Foto Kepala Madrasah Dikembalikan',
      'Foto potret Kepala Madrasah dikembalikan ke setelan awal.',
      'kepala-sekolah',
      'Lihat Profil Kepala'
    );
  };

  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPublishingGallery) return;
    if (isGalleryImageProcessing) {
      showToast('Foto masih dikompres, mohon tunggu sebentar...', 'error');
      return;
    }
    if (!newGalleryTitle.trim() || !newGalleryImage) {
      showToast('Harap masukkan judul foto dan upload gambar terlebih dahulu.', 'error');
      return;
    }
    setIsPublishingGallery(true);
    try {
      const item: GalleryItem = {
        id: `gallery-${Date.now()}`,
        title: newGalleryTitle.trim(),
        category: newGalleryCategory,
        date: newGalleryDate.trim() || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        imageUrl: newGalleryImage,
        description: newGalleryDesc.trim() || newGalleryTitle.trim(),
      };
      const res = await StorageService.saveGallery(item);
      setGalleryList(StorageService.getGallery());
      setNewGalleryTitle('');
      setNewGalleryImage('');
      setNewGalleryDesc('');
      setNewGalleryDate(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }));
      triggerSyncSuccess(
        res.syncedToCloud
          ? 'Foto Galeri Berhasil Dipublikasikan!'
          : 'Foto Galeri Tersimpan Lokal',
        res.syncedToCloud
          ? 'Foto baru telah disimpan ke database permanen dan langsung muncul di Galeri serta Beranda pengunjung.'
          : 'Foto sudah tersimpan aman di perangkat ini dan akan disinkronkan ke Cloud.',
        'galeri',
        'Buka Halaman Galeri Pengunjung'
      );
    } finally {
      setIsPublishingGallery(false);
    }
  };

  const handleDeleteGallery = (id: string, title?: string) => {
    setConfirmDeleteTarget({ type: 'gallery', id, title: title || 'Foto Galeri' });
  };

  // Announcements Handlers
  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPublishingAnn) return;
    const trimmedTitle = newAnnTitle.trim();
    if (!trimmedTitle) return;
    setIsPublishingAnn(true);
    try {
      const ts = Date.now();
      const baseSlug =
        trimmedTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || `pengumuman-${ts}`;
      const existingAnn = StorageService.getAnnouncements();
      const uniqueSlug = existingAnn.some((a) => a.slug === baseSlug)
        ? `${baseSlug}-${String(ts).slice(-4)}`
        : baseSlug;

      const ann: AnnouncementItem = {
        id: `ann-${ts}`,
        slug: uniqueSlug,
        title: trimmedTitle,
        category: newAnnCategory,
        date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        content: newAnnContent.trim() || trimmedTitle,
        author: 'Sekretariat MA Az Zahrah',
        attachmentName: newAnnAttachmentName.trim() || undefined,
        attachmentSize: newAnnAttachmentSize.trim() || (newAnnAttachmentName.trim() ? '350 KB' : undefined),
        isImportant: newAnnIsImportant,
      };
      const res = await StorageService.saveAnnouncement(ann);
      setAnnouncementList(StorageService.getAnnouncements());
      setNewAnnTitle('');
      setNewAnnContent('');
      setNewAnnAttachmentName('');
      setNewAnnAttachmentSize('');
      setNewAnnIsImportant(false);
      triggerSyncSuccess(
        res.syncedToCloud
          ? 'Pengumuman Baru Berhasil Diterbitkan!'
          : 'Pengumuman Tersimpan Lokal',
        res.syncedToCloud
          ? 'Pengumuman resmi berhasil disimpan dan langsung disiarkan ke pengunjung.'
          : 'Pengumuman resmi sudah aman tersimpan secara lokal dan menunggu sinkronisasi Cloud.',
        'pengumuman',
        'Buka Pengumuman Pengunjung'
      );
    } finally {
      setIsPublishingAnn(false);
    }
  };

  const handleDeleteAnnouncement = (id: string, title?: string) => {
    setConfirmDeleteTarget({ type: 'announcement', id, title: title || 'Pengumuman' });
  };

  // Teacher Handlers (Add & Edit)
  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeacherName) return;
    const t: Teacher = {
      id: editingTeacher ? editingTeacher.id : `teacher-${Date.now()}`,
      name: newTeacherName,
      title: newTeacherTitle || 'S.Pd',
      role: newTeacherRole || 'Guru Pengampu',
      department: newTeacherDept,
      subject: newTeacherSubject || 'Mata Pelajaran',
      education: editingTeacher?.education || 'S1/S2 Kependidikan',
      bio: editingTeacher?.bio || `Pendidik berdedikasi tinggi di MA AZ ZAHRAH Pasuruan mengampu bidang studi ${newTeacherSubject || 'keilmuan'}.`,
      photoUrl: newTeacherPhoto || editingTeacher?.photoUrl || DEFAULT_ASSETS.principal,
      email: editingTeacher?.email,
    };
    StorageService.saveTeacher(t);
    setTeacherList(StorageService.getTeachers());
    const isEdit = !!editingTeacher;
    setEditingTeacher(null);
    setNewTeacherName('');
    setNewTeacherTitle('');
    setNewTeacherRole('');
    setNewTeacherSubject('');
    setNewTeacherPhoto('');
    triggerSyncSuccess(
      isEdit ? 'Profil Pendidik Berhasil Diperbarui!' : 'Pendidik Baru Berhasil Ditambahkan!',
      'Profil guru tersimpan permanen dan langsung tampil di direktori pendidik pengunjung.',
      'guru',
      'Buka Direktori Guru Pengunjung'
    );
  };

  const handleEditTeacher = (t: Teacher) => {
    setEditingTeacher(t);
    setNewTeacherName(t.name);
    setNewTeacherTitle(t.title || '');
    setNewTeacherRole(t.role || '');
    setNewTeacherDept(t.department || 'MIPA');
    setNewTeacherSubject(t.subject || '');
    setNewTeacherPhoto(t.photoUrl || '');
  };

  const handleCancelEditTeacher = () => {
    setEditingTeacher(null);
    setNewTeacherName('');
    setNewTeacherTitle('');
    setNewTeacherRole('');
    setNewTeacherDept('MIPA');
    setNewTeacherSubject('');
    setNewTeacherPhoto('');
  };

  const handleDeleteTeacher = (id: string, title?: string) => {
    setConfirmDeleteTarget({ type: 'teacher', id, title: title || 'Guru' });
  };

  // Organizational Structure Handlers
  const handleSaveOrgMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName || !orgPosition) return;
    const isEdit = !!editingOrgMember;
    const item: OrgMember = {
      id: editingOrgMember ? editingOrgMember.id : `org-${Date.now()}`,
      category: orgCategory,
      position: orgPosition,
      name: orgName,
      title: orgTitle,
      subText: orgSubText,
      photoUrl: orgPhoto,
      order: orgOrder || (orgList.length + 1),
    };
    StorageService.saveOrgMember(item);
    setOrgList(StorageService.getOrgMembers());
    setEditingOrgMember(null);
    setOrgPosition('');
    setOrgName('');
    setOrgTitle('');
    setOrgSubText('');
    setOrgPhoto('');
    setOrgOrder(orgList.length + 2);
    triggerSyncSuccess(
      isEdit ? 'Pejabat Struktur Diperbarui!' : 'Pejabat Struktur Berhasil Ditambahkan!',
      'Perubahan struktur organisasi tersimpan permanen dan langsung tampil di halaman pengunjung.',
      'struktur',
      'Lihat di Halaman Struktur Pengunjung'
    );
  };

  const handleEditOrgMember = (m: OrgMember) => {
    setEditingOrgMember(m);
    setOrgCategory(m.category);
    setOrgPosition(m.position);
    setOrgName(m.name);
    setOrgTitle(m.title || '');
    setOrgSubText(m.subText || '');
    setOrgPhoto(m.photoUrl || '');
    setOrgOrder(m.order || 1);
  };

  const handleCancelEditOrgMember = () => {
    setEditingOrgMember(null);
    setOrgPosition('');
    setOrgName('');
    setOrgTitle('');
    setOrgSubText('');
    setOrgPhoto('');
    setOrgOrder(orgList.length + 1);
  };

  const handleDeleteOrgMember = (id: string, name: string) => {
    setConfirmDeleteTarget({ type: 'org', id, title: name });
  };

  const handleSaveOrgSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: OrgSettings = {
      periodText: orgPeriodText,
      chartImageUrl: orgChartImageUrl,
      chartTitle: orgChartTitle || 'Bagan Struktur Organisasi Resmi MA Az Zahrah',
    };
    StorageService.saveOrgSettings(updated);
    setOrgSettingsState(updated);
    triggerSyncSuccess(
      'Pengaturan Struktur Organisasi Tersimpan!',
      'Masa khidmat dan bagan diagram organisasi langsung disiarkan ke pengunjung.',
      'struktur',
      'Lihat di Halaman Struktur Pengunjung'
    );
  };

  const handleResetOrgStructure = () => {
    StorageService.resetOrgStructure();
    setOrgList(StorageService.getOrgMembers());
    setOrgSettingsState(StorageService.getOrgSettings());
    setOrgPeriodText(INITIAL_ORG_SETTINGS.periodText);
    setOrgChartImageUrl('');
    showToast('Struktur organisasi berhasil dikembalikan ke standar awal.');
  };

  // Agenda Handlers
  const handleAddAgenda = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgendaTitle) return;
    const item: AgendaEvent = {
      id: `agenda-${Date.now()}`,
      title: newAgendaTitle,
      category: newAgendaCategory,
      startDate: newAgendaStartDate || new Date().toISOString().slice(0, 10),
      endDate: newAgendaEndDate || undefined,
      time: newAgendaTime || '07:30 - Selesai WIB',
      location: newAgendaLocation || 'MA Az Zahrah Pasuruan',
      targetAudience: newAgendaTargetAudience || 'Seluruh Civitas Akademika',
      description: newAgendaDesc || newAgendaTitle,
    };
    StorageService.saveAgenda(item);
    setAgendaList(StorageService.getAgenda());
    setNewAgendaTitle('');
    setNewAgendaStartDate('');
    setNewAgendaEndDate('');
    setNewAgendaTime('07:30 - Selesai WIB');
    setNewAgendaLocation('MA Az Zahrah Pasuruan');
    setNewAgendaTargetAudience('Seluruh Civitas Akademika');
    setNewAgendaDesc('');
    triggerSyncSuccess(
      'Agenda Kegiatan Baru Berhasil Ditambahkan!',
      'Agenda acara telah tercatat dan langsung muncul di kalender kegiatan madrasah pengunjung.',
      'agenda',
      'Buka Agenda Pengunjung'
    );
  };

  const handleDeleteAgenda = (id: string, title?: string) => {
    setConfirmDeleteTarget({ type: 'agenda', id, title: title || 'Agenda Kegiatan' });
  };

  // Achievement Handlers
  const handleAddAchievement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAchTitle || !newAchRecipient) {
      showToast('Harap lengkapi nama kejuaraan dan nama peraih prestasi.');
      return;
    }
    const item: AchievementItem = {
      id: `ach-${Date.now()}`,
      title: newAchTitle,
      recipient: newAchRecipient,
      level: newAchLevel,
      category: newAchCategory,
      year: newAchYear || new Date().getFullYear(),
      description: newAchDesc || `${newAchTitle} berhasil diraih oleh ${newAchRecipient}.`,
      certificateNumber: newAchCertNumber.trim() || undefined,
      imageUrl: newAchImage || undefined,
    };
    StorageService.saveAchievement(item);
    setAchievementList(StorageService.getAchievements());
    setNewAchTitle('');
    setNewAchRecipient('');
    setNewAchDesc('');
    setNewAchCertNumber('');
    setNewAchImage('');
    triggerSyncSuccess(
      'Prestasi Santri Baru Berhasil Disimpan!',
      'Catatan prestasi membanggakan ini langsung tampil di Beranda dan Halaman Kesiswaan.',
      'home',
      'Lihat di Beranda Pengunjung'
    );
  };

  const handleDeleteAchievement = (id: string, title?: string) => {
    setConfirmDeleteTarget({ type: 'achievement', id, title: title || 'Prestasi' });
  };

  // Download Center Handlers
  const handleAddDownload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDlTitle) return;
    const item: DownloadItem = {
      id: `dl-${Date.now()}`,
      title: newDlTitle,
      category: newDlCategory,
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      fileSize: newDlSize || '1.5 MB',
      fileFormat: newDlFormat,
      downloadCount: 0,
      description: newDlDesc || newDlTitle,
    };
    StorageService.saveDownload(item);
    setDownloadList(StorageService.getDownloads());
    setNewDlTitle('');
    setNewDlSize('1.5 MB');
    setNewDlDesc('');
    triggerSyncSuccess(
      'Berkas Unduhan Baru Berhasil Diterbitkan!',
      'Dokumen resmi telah diunggah ke Download Center dan siap diunduh oleh pengunjung.',
      'download',
      'Buka Download Center Pengunjung'
    );
  };

  const handleDeleteDownload = (id: string, title?: string) => {
    setConfirmDeleteTarget({ type: 'download', id, title: title || 'Berkas Unduhan' });
  };

  // FAQ Handlers
  const handleAddFAQ = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaqQuestion || !newFaqAnswer) {
      showToast('Harap isi pertanyaan dan jawaban.');
      return;
    }
    const item: FAQItem = {
      id: `faq-${Date.now()}`,
      question: newFaqQuestion,
      category: newFaqCategory,
      answer: newFaqAnswer,
    };
    StorageService.saveFAQ(item);
    setFaqList(StorageService.getFAQs());
    setNewFaqQuestion('');
    setNewFaqAnswer('');
    triggerSyncSuccess(
      'Tanya Jawab Baru Berhasil Ditambahkan!',
      'FAQ baru telah dipublikasikan dan langsung membantu pengunjung.',
      'faq',
      'Buka Halaman FAQ Pengunjung'
    );
  };

  const handleDeleteFAQ = (id: string, title?: string) => {
    setConfirmDeleteTarget({ type: 'faq', id, title: title || 'FAQ' });
  };

  const handleUpdateSpmbStatus = (id: string, newStatus: any) => {
    const list = StorageService.getSPMBApplications();
    const app = list.find(a => a.id === id);
    if (app) {
      app.status = newStatus;
      StorageService.saveSPMBApplication(app);
      setSpmbList(StorageService.getSPMBApplications());
      showToast(`Status pendaftar diubah menjadi: ${newStatus}`);
    }
  };

  const handleDeleteSPMB = (id: string, name?: string) => {
    setConfirmDeleteTarget({ type: 'spmb', id, title: name || 'Pendaftar SPMB' });
  };

  // Facility Handlers
  const handleAddFacility = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFacName || !newFacDesc) {
      showToast('Harap isi nama dan deskripsi fasilitas.');
      return;
    }
    const featuresArr = newFacFeatures
      ? newFacFeatures.split(',').map(f => f.trim()).filter(Boolean)
      : ['Standar Kemenag', 'Ber-AC', 'Nyaman'];
    const item: FacilityItem = {
      id: `fac-${Date.now()}`,
      name: newFacName,
      category: newFacCategory,
      capacity: newFacCapacity || 'Kapasitas 40 Siswa',
      description: newFacDesc,
      features: featuresArr,
      imageUrl: newFacImage || DEFAULT_ASSETS.hero,
    };
    StorageService.saveFacility(item);
    setFacilitiesList(StorageService.getFacilities());
    setNewFacName('');
    setNewFacCapacity('');
    setNewFacFeatures('');
    setNewFacDesc('');
    setNewFacImage('');
    triggerSyncSuccess(
      'Fasilitas Baru Berhasil Ditambahkan!',
      'Fasilitas telah disimpan dan langsung tampil di halaman Fasilitas madrasah bagi pengunjung.',
      'fasilitas',
      'Buka Halaman Fasilitas Pengunjung'
    );
  };

  const handleDeleteFacility = (id: string, name?: string) => {
    setConfirmDeleteTarget({ type: 'facility', id, title: name || 'Fasilitas' });
  };

  // Testimonial Handlers
  const handleAddTestimonial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTestName || !newTestQuote) {
      showToast('Harap isi nama dan kutipan testimoni.');
      return;
    }
    const item: TestimonialItem = {
      id: `test-${Date.now()}`,
      name: newTestName,
      role: newTestRole,
      year: newTestYear || 'Civitas Akademika MA Az Zahrah',
      quote: newTestQuote,
      detail: newTestDetail || `${newTestRole} MA Az Zahrah Pasuruan`,
      photoUrl: newTestPhoto || '',
    };
    StorageService.saveTestimonial(item);
    setTestimonialList(StorageService.getTestimonials());
    setNewTestName('');
    setNewTestYear('');
    setNewTestQuote('');
    setNewTestDetail('');
    setNewTestPhoto('');
    triggerSyncSuccess(
      'Testimoni Baru Berhasil Diterbitkan!',
      'Testimoni telah disimpan dan langsung tampil di beranda sekolah bagi pengunjung.',
      'home',
      'Lihat di Beranda Pengunjung'
    );
  };

  const handleDeleteTestimonial = (id: string, name?: string) => {
    setConfirmDeleteTarget({ type: 'testimonial', id, title: name || 'Testimoni' });
  };

  // Video Handlers
  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVidTitle || !newVidYoutubeId) {
      showToast('Harap isi judul dan ID YouTube.');
      return;
    }
    let cleanId = newVidYoutubeId.trim();
    if (cleanId.includes('v=')) {
      cleanId = cleanId.split('v=')[1].split('&')[0];
    } else if (cleanId.includes('youtu.be/')) {
      cleanId = cleanId.split('youtu.be/')[1].split('?')[0];
    }
    const item: VideoItem = {
      id: `vid-${Date.now()}`,
      title: newVidTitle,
      youtubeId: cleanId,
      duration: newVidDuration || '03:45',
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      category: newVidCategory,
      description: newVidDesc || 'Dokumentasi video resmi MA AZ ZAHRAH Kota Pasuruan.',
    };
    StorageService.saveVideo(item);
    setVideoList(StorageService.getVideos());
    setNewVidTitle('');
    setNewVidYoutubeId('');
    setNewVidDuration('03:45');
    setNewVidDesc('');
    triggerSyncSuccess(
      'Video Baru Berhasil Ditambahkan!',
      'Video YouTube telah diterbitkan dan langsung tampil di Galeri Video pengunjung.',
      'galeri',
      'Buka Galeri Video Pengunjung'
    );
  };

  const handleDeleteVideo = (id: string, title?: string) => {
    setConfirmDeleteTarget({ type: 'video', id, title: title || 'Video YouTube' });
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    StorageService.updateSettings(schoolSettings);
    onUpdateSettings(schoolSettings);
    triggerSyncSuccess(
      'Pengaturan Madrasah Berhasil Disimpan!',
      'Semua identitas sekolah, NPSN, email, kontak, sambutan, dan data legalitas langsung tersinkronisasi ke seluruh halaman pengunjung.',
      'home',
      'Lihat di Beranda Pengunjung'
    );
  };

  // In-UI Safe Delete Execution (No window.confirm, 100% reliable in iframes)
  const executeDelete = () => {
    if (!confirmDeleteTarget) return;
    const { type, id } = confirmDeleteTarget;
    if (type === 'news') {
      StorageService.deleteNews(id);
      if (editingNewsId === id) {
        resetNewsComposer();
      }
      setNewsList(StorageService.getNews(true));
      showToast('Berita berhasil dihapus permanen');
    } else if (type === 'gallery') {
      StorageService.deleteGallery(id);
      setGalleryList(StorageService.getGallery());
      showToast('Foto galeri berhasil dihapus permanen');
    } else if (type === 'teacher') {
      StorageService.deleteTeacher(id);
      setTeacherList(StorageService.getTeachers());
      showToast('Data guru berhasil dihapus permanen');
    } else if (type === 'announcement') {
      StorageService.deleteAnnouncement(id);
      setAnnouncementList(StorageService.getAnnouncements());
      showToast('Pengumuman berhasil dihapus permanen');
    } else if (type === 'agenda') {
      StorageService.deleteAgenda(id);
      setAgendaList(StorageService.getAgenda());
      showToast('Agenda kegiatan berhasil dihapus permanen');
    } else if (type === 'achievement') {
      StorageService.deleteAchievement(id);
      setAchievementList(StorageService.getAchievements());
      showToast('Prestasi berhasil dihapus permanen');
    } else if (type === 'facility') {
      StorageService.deleteFacility(id);
      setFacilitiesList(StorageService.getFacilities());
      showToast('Fasilitas berhasil dihapus permanen');
    } else if (type === 'testimonial') {
      StorageService.deleteTestimonial(id);
      setTestimonialList(StorageService.getTestimonials());
      showToast('Testimoni berhasil dihapus permanen');
    } else if (type === 'video') {
      StorageService.deleteVideo(id);
      setVideoList(StorageService.getVideos());
      showToast('Video YouTube berhasil dihapus permanen');
    } else if (type === 'download') {
      StorageService.deleteDownload(id);
      setDownloadList(StorageService.getDownloads());
      showToast('Berkas unduhan berhasil dihapus permanen');
    } else if (type === 'faq') {
      StorageService.deleteFAQ(id);
      setFaqList(StorageService.getFAQs());
      showToast('Tanya Jawab FAQ berhasil dihapus permanen');
    } else if (type === 'spmb') {
      StorageService.deleteSPMBApplication(id);
      setSpmbList(StorageService.getSPMBApplications());
      showToast('Data pendaftar berhasil dihapus permanen');
    } else if (type === 'org') {
      StorageService.deleteOrgMember(id);
      setOrgList(StorageService.getOrgMembers());
      showToast('Pejabat struktur berhasil dihapus permanen');
    } else if (type === 'program') {
      StorageService.deleteProgram(id);
      setProgramList(StorageService.getPrograms());
      showToast('Program unggulan berhasil dihapus permanen');
    } else if (type === 'major') {
      StorageService.deleteMajor(id);
      setMajorList(StorageService.getMajors());
      showToast('Peminatan akademik berhasil dihapus permanen');
    } else if (type === 'legal') {
      StorageService.deleteLegalDoc(id);
      setLegalList(StorageService.getLegalDocs());
      showToast('Dokumen legalitas berhasil dihapus permanen');
    } else if (type === 'history') {
      StorageService.deleteHistoryMilestone(id);
      setHistoryList(StorageService.getHistoryMilestones());
      showToast('Tonggak sejarah berhasil dihapus permanen');
    } else if (type === 'goal') {
      StorageService.deleteEducationalGoal(id);
      setGoalList(StorageService.getEducationalGoals());
      showToast('Tujuan pendidikan berhasil dihapus permanen');
    } else if (type === 'curriculum') {
      StorageService.deleteCurriculum(id);
      setCurriculumList(StorageService.getCurriculum());
      showToast('Kelompok kurikulum berhasil dihapus permanen');
    } else if (type === 'ekskul') {
      StorageService.deleteExtracurricular(id);
      setEkskulList(StorageService.getExtracurriculars());
      showToast('Ekstrakurikuler berhasil dihapus permanen');
    } else if (type === 'alumni') {
      StorageService.deleteAlumniHighlight(id);
      setAlumniList(StorageService.getAlumniHighlights());
      showToast('Sebaran kampus alumni berhasil dihapus permanen');
    } else if (type === 'tracer') {
      StorageService.deleteTracerStudy(id);
      setTracerList(StorageService.getTracerStudies());
      showToast('Data tracer study berhasil dihapus permanen');
    }
    setConfirmDeleteTarget(null);
  };

  const executeResetData = () => {
    StorageService.resetAllData();
    setNewsList(StorageService.getNews(true));
    setAnnouncementList(StorageService.getAnnouncements());
    setAgendaList(StorageService.getAgenda());
    setTeacherList(StorageService.getTeachers());
    setAchievementList(StorageService.getAchievements());
    setGalleryList(StorageService.getGallery());
    setFacilitiesList(StorageService.getFacilities());
    setVideoList(StorageService.getVideos());
    setTestimonialList(StorageService.getTestimonials());
    setSpmbList(StorageService.getSPMBApplications());
    setDownloadList(StorageService.getDownloads());
    setFaqList(StorageService.getFAQs());
    setProgramList(StorageService.getPrograms());
    setMajorList(StorageService.getMajors());
    setLegalList(StorageService.getLegalDocs());
    setHistoryList(StorageService.getHistoryMilestones());
    setGoalList(StorageService.getEducationalGoals());
    setCurriculumList(StorageService.getCurriculum());
    setEkskulList(StorageService.getExtracurriculars());
    setAlumniList(StorageService.getAlumniHighlights());
    setTracerList(StorageService.getTracerStudies());
    setSchoolSettings(StorageService.getSettings());
    onUpdateSettings(StorageService.getSettings());
    setIsResetConfirmOpen(false);
    showToast('Seluruh data berhasil di-reset ke setelan awal pabrik');
  };

  const handleResetData = () => {
    setIsResetConfirmOpen(true);
  };

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message: msg, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, type === 'error' ? 6000 : 4000);
  };

  // If not logged in, render Authentication Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F8F6F1] flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-[#E2DDD3] overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-[#13294B] via-[#B68D40] to-[#13294B]" />
          <div className="p-7 sm:p-8 space-y-6">
            <div className="text-center space-y-2.5">
              <div className="w-12 h-12 rounded-xl bg-[#13294B] text-[#E0BE74] ring-1 ring-[#B68D40]/40 mx-auto flex items-center justify-center shadow-xs">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="font-editorial text-2xl font-bold text-[#141923]">
                Portal Admin Madrasah
              </h1>
              <p className="text-xs font-medium text-[#4B5565]">
                {settings.schoolName}
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-[#141923] block mb-1.5">
                  Kata Sandi Admin / PIN Akses
                </label>
                <div className="relative">
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi..."
                    className="w-full p-3 pr-10 bg-[#F8FAFC] border border-[#E2E5EA] rounded-xl text-sm text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4B5565] hover:text-[#141923] cursor-pointer"
                    title={showLoginPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-[#4B5565] mt-1.5">
                  Masukkan kata sandi administrator untuk mengelola konten madrasah.
                </p>
              </div>

              {loginError && (
                <p className="text-xs text-red-700 bg-red-50 p-2.5 rounded-xl border border-red-200">
                  Kata sandi salah. Silakan periksa kembali kata sandi Anda.
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-xl transition-colors text-sm shadow-xs cursor-pointer"
              >
                Masuk ke Dashboard Admin &rarr;
              </button>
            </form>

            <div className="pt-4 border-t border-[#EFECE4] text-center">
              <button
                onClick={() => onNavigate('home')}
                className="text-xs font-medium text-[#4B5565] hover:text-[#13294B] underline cursor-pointer"
              >
                &larr; Kembali ke Beranda Situs
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const adminNavGroups = [
    {
      group: 'Ikhtisar',
      items: [
        { id: 'ringkasan', label: 'Ringkasan', icon: Building, count: null },
      ],
    },
    {
      group: 'Publikasi & Media',
      items: [
        { id: 'berita', label: 'Kelola Berita', icon: FileText, count: newsList.length },
        { id: 'pengumuman', label: 'Pengumuman', icon: Bell, count: announcementList.length },
        { id: 'agenda', label: 'Agenda Kegiatan', icon: Calendar, count: agendaList.length },
        { id: 'media', label: 'Logo, Foto & Video', icon: ImageIcon, count: galleryList.length + videoList.length },
      ],
    },
    {
      group: 'Akademik & Profil',
      items: [
        { id: 'program', label: 'Program Unggulan', icon: Sparkles, count: programList.length },
        { id: 'peminatan', label: 'Peminatan Santri', icon: Compass, count: majorList.length },
        { id: 'kurikulum', label: 'Kurikulum Merdeka+', icon: Layers, count: curriculumList.length },
        { id: 'legalitas', label: 'Identitas & Legalitas', icon: ShieldCheck, count: legalList.length },
        { id: 'sejarah', label: 'Sejarah Pendirian', icon: History, count: historyList.length },
        { id: 'tujuan', label: 'Tujuan Pendidikan', icon: Target, count: goalList.length },
        { id: 'guru', label: 'Dewan Guru', icon: Users, count: teacherList.length },
        { id: 'struktur', label: 'Struktur Organisasi', icon: Network, count: orgList.length },
      ],
    },
    {
      group: 'Kesiswaan & Alumni',
      items: [
        { id: 'ekskul', label: 'Ekstrakulikuler', icon: Activity, count: ekskulList.length },
        { id: 'alumni', label: 'Alumni & Tracer Study', icon: GraduationCap, count: alumniList.length + tracerList.length },
        { id: 'prestasi', label: 'Prestasi', icon: Award, count: achievementList.length },
        { id: 'fasilitas', label: 'Kelola Fasilitas', icon: School, count: facilitiesList.length },
        { id: 'testimoni', label: 'Kelola Testimoni', icon: MessageSquareQuote, count: testimonialList.length },
      ],
    },
    {
      group: 'Layanan, SPMB & Sistem',
      items: [
        { id: 'spmb', label: 'Pendaftar SPMB', icon: CheckCircle2, count: spmbList.length },
        { id: 'download', label: 'Download Center', icon: Download, count: downloadList.length },
        { id: 'faq', label: 'Tanya Jawab', icon: HelpCircle, count: faqList.length },
        { id: 'pengaturan', label: 'Identitas Sekolah & SEO', icon: Settings, count: null },
      ],
    },
  ];

  // Admin Dashboard Main Content
  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#141923] pb-16">
      {/* Top Banner Bar */}
      <header className="bg-[#13294B] text-white py-3.5 px-4 sm:px-6 lg:px-8 border-b border-[#0B1B34] shadow-sm sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center ring-1 ring-[#E0BE74]/50 shrink-0 overflow-hidden p-0.5 shadow-xs">
              <img
                src={resolveAssetUrl(schoolSettings.logoUrl, DEFAULT_ASSETS.logo)}
                alt={settings.schoolName}
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-bold text-sm leading-tight text-white">Panel Administrasi Website</h1>
                <button
                  type="button"
                  onClick={handleReconnectCloud}
                  disabled={isReconnectingCloud}
                  title="Klik untuk menguji dan menyambungkan ulang koneksi Cloud Firestore"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium border transition-colors cursor-pointer whitespace-nowrap disabled:opacity-70 ${
                    cloudStatus === 'disconnected'
                      ? 'bg-red-950/80 hover:bg-red-900 border-red-400/50 text-red-100'
                      : cloudStatus === 'reconnecting' || isReconnectingCloud
                      ? 'bg-amber-950/80 border-amber-400/40 text-amber-200'
                      : isQuotaProtected
                      ? 'bg-amber-950/80 hover:bg-amber-900 border-amber-500/40 text-amber-200'
                      : 'bg-white/10 hover:bg-white/15 border-[#E0BE74]/30 text-[#E0BE74]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      cloudStatus === 'disconnected'
                        ? 'bg-red-400'
                        : cloudStatus === 'reconnecting' || isReconnectingCloud || isQuotaProtected
                        ? 'bg-amber-400 animate-pulse'
                        : 'bg-emerald-400'
                    }`}
                  />
                  {isReconnectingCloud || cloudStatus === 'reconnecting'
                    ? 'Menghubungkan ulang...'
                    : cloudStatus === 'disconnected'
                    ? 'Koneksi terputus · Hubungkan Ulang'
                    : isQuotaProtected
                    ? 'Mode Lokal Aman'
                    : 'Terhubung'}
                </button>
              </div>
              <p className="text-[11px] text-[#B8C7DE]">{settings.schoolName}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 text-xs">
            <button
              onClick={handleSyncAllToCloud}
              disabled={isSyncingCloud}
              className="px-3.5 py-2 bg-[#B68D40] hover:bg-[#9E7832] text-white font-semibold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs disabled:opacity-50 cursor-pointer"
              title="Kirim semua data & perubahan ke Cloud Firestore agar langsung tersinkron di semua HP, laptop, dan tablet pengunjung"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingCloud ? 'animate-spin' : ''}`} />
              <span>{isSyncingCloud ? 'Menyinkronkan...' : 'Sinkron ke Cloud (Semua HP/PC)'}</span>
            </button>

            <button
              onClick={handleResetData}
              className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-[#E2E8F0] hover:text-white transition-colors flex items-center gap-1.5 border border-white/15 cursor-pointer"
              title="Kembalikan data ke setelan awal pabrik"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Data Demo</span>
            </button>

            <button
              onClick={() => onNavigate('home')}
              className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-[#E2E8F0] hover:text-white transition-colors border border-white/15 cursor-pointer"
            >
              Lihat Website
            </button>

            <button
              onClick={() => setIsAuthenticated(false)}
              className="px-3 py-2 bg-red-600/90 hover:bg-red-600 rounded-lg text-white transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Diagnostic & Recovery Banner when Cloud Firestore is disconnected or quota-limited */}
      {(cloudStatus === 'disconnected' || (isQuotaProtected && cloudDiagnostic.reason === 'quota')) && (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div
            className={`rounded-xl border p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
              cloudStatus === 'disconnected'
                ? 'bg-red-50 border-red-200 text-red-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <AlertCircle
                className={`w-4 h-4 shrink-0 mt-0.5 ${
                  cloudStatus === 'disconnected' ? 'text-red-600' : 'text-amber-600'
                }`}
              />
              <div className="space-y-0.5 min-w-0">
                <p className="font-bold">
                  {cloudDiagnostic.summary ||
                    (cloudStatus === 'disconnected'
                      ? 'Koneksi ke Cloud Firestore sedang terputus.'
                      : 'Kuota harian gratis Firebase sedang penuh sementara.')}
                </p>
                <p className="text-[11px] opacity-90 leading-relaxed">
                  {cloudDiagnostic.actionHint ||
                    'Periksa koneksi internet Anda atau matikan pemblokir iklan (AdBlock/Brave Shield), lalu klik tombol Hubungkan Ulang.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReconnectCloud}
              disabled={isReconnectingCloud}
              className={`shrink-0 px-3.5 py-2 rounded-lg font-semibold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60 transition-colors ${
                cloudStatus === 'disconnected'
                  ? 'bg-red-700 hover:bg-red-800 text-white'
                  : 'bg-amber-700 hover:bg-amber-800 text-white'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isReconnectingCloud ? 'animate-spin' : ''}`} />
              <span>{isReconnectingCloud ? 'Menghubungkan...' : 'Hubungkan Ulang Cloud'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Success / Error Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[100] max-w-md w-[calc(100vw-2.5rem)] sm:w-auto animate-in fade-in slide-in-from-bottom-2"
        >
          <div
            className={`p-3.5 pr-10 rounded-xl border shadow-xl text-xs flex items-start gap-2.5 relative ${
              toast.type === 'error'
                ? 'bg-red-50 border-red-300 text-red-900'
                : 'bg-[#13294B] border-[#B68D40]/40 text-white'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#E0BE74] shrink-0 mt-0.5" />
            )}
            <span className="font-medium leading-relaxed">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className={`absolute right-2.5 top-2.5 p-1 rounded-md transition-colors cursor-pointer ${
                toast.type === 'error'
                  ? 'text-red-500 hover:bg-red-100 hover:text-red-800'
                  : 'text-[#B8C7DE] hover:bg-white/10 hover:text-white'
              }`}
              aria-label="Tutup notifikasi"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Two-Column SaaS Workspace */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex flex-col lg:flex-row gap-6 items-start">
        {/* Mobile Horizontal Navigation Strip */}
        <div className="lg:hidden w-full bg-white rounded-2xl border border-[#E2E5EA] p-2 shadow-2xs flex items-center gap-1 overflow-x-auto text-xs font-medium">
          {adminNavGroups.flatMap((grp) => grp.items).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-2 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#13294B] text-white shadow-xs font-semibold'
                    : 'text-[#4B5565] hover:bg-[#F4F5F7] hover:text-[#141923]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#E0BE74]' : ''}`} />
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono tabular-nums ${
                      isActive ? 'bg-white/15 text-[#E0BE74]' : 'bg-[#F4F5F7] text-[#4B5565]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Desktop Categorized Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 bg-white rounded-2xl border border-[#E2E5EA] p-3.5 shadow-xs space-y-4 lg:sticky lg:top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
          {adminNavGroups.map((grp) => (
            <div key={grp.group} className="space-y-1">
              <div className="px-2.5 pt-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                {grp.group}
              </div>
              <div className="space-y-0.5">
                {grp.items.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`w-full px-2.5 py-2 rounded-xl text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        isActive
                          ? 'bg-[#13294B] text-white font-semibold shadow-xs'
                          : 'text-[#4B5565] hover:bg-[#F4F5F7] hover:text-[#141923] font-medium'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#E0BE74]' : 'text-[#6B7280]'}`} />
                        <span className="truncate">{tab.label}</span>
                      </span>
                      {tab.count !== null && (
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono tabular-nums shrink-0 ${
                            isActive ? 'bg-white/15 text-[#E0BE74]' : 'bg-[#F4F5F7] text-[#4B5565]'
                          }`}
                        >
                          {tab.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </aside>

        {/* Main Workspace Panel */}
        <div className="flex-1 min-w-0 w-full space-y-6">

        {/* TAB: RINGKASAN */}
        {activeTab === 'ringkasan' && (
          <div className="space-y-6">
            {/* Quick School ID Banner */}
            <div className="bg-gradient-to-r from-[#13294B] to-[#0B1B34] text-white p-5 sm:p-6 rounded-2xl shadow-sm border border-[#1E3A63] flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-editorial font-bold text-lg text-white">{schoolSettings.schoolName}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#B68D40] text-white">
                    {schoolSettings.accreditation}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#B8C7DE] font-mono">
                  <span>NPSN: <strong className="text-white font-bold">{schoolSettings.npsn}</strong></span>
                  <span>·</span>
                  <span>NSM: <strong className="text-white font-bold">{schoolSettings.nsm}</strong></span>
                  <span>·</span>
                  <span className="font-sans">Email: <strong className="text-white">{schoolSettings.email}</strong></span>
                </div>
              </div>

              <button
                onClick={() => setActiveTab('pengaturan')}
                className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors text-xs font-semibold flex items-center gap-1.5 self-start md:self-auto border border-white/20 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-[#E0BE74]" />
                <span>Ubah Data Sekolah & NPSN</span>
              </button>
            </div>

            {/* Quick Access Statistics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
              <button
                onClick={() => setActiveTab('program')}
                className="p-3.5 bg-white rounded-xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B] transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-[#4B5565] mb-1">
                  <span className="text-[11px] font-medium">Program Unggulan</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#13294B] group-hover:scale-110 transition-transform" />
                </div>
                <span className="font-editorial text-2xl font-bold text-[#13294B] tabular-nums block">
                  {programList.length}
                </span>
                <span className="text-[10px] text-[#6B7280]">Tahfidz, Sains & Bahasa</span>
              </button>

              <button
                onClick={() => setActiveTab('peminatan')}
                className="p-3.5 bg-white rounded-xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B] transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-[#4B5565] mb-1">
                  <span className="text-[11px] font-medium">Peminatan Santri</span>
                  <Compass className="w-3.5 h-3.5 text-[#13294B] group-hover:scale-110 transition-transform" />
                </div>
                <span className="font-editorial text-2xl font-bold text-[#141923] tabular-nums block">
                  {majorList.length}
                </span>
                <span className="text-[10px] text-[#6B7280]">MIPA, IPS, Agama, Bahasa</span>
              </button>

              <button
                onClick={() => setActiveTab('legalitas')}
                className="p-3.5 bg-white rounded-xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B] transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-[#4B5565] mb-1">
                  <span className="text-[11px] font-medium">Dokumen Legalitas</span>
                  <ShieldCheck className="w-3.5 h-3.5 text-[#13294B] group-hover:scale-110 transition-transform" />
                </div>
                <span className="font-editorial text-2xl font-bold text-[#141923] tabular-nums block">
                  {legalList.length}
                </span>
                <span className="text-[10px] text-[#6B7280]">SK Kemenag & Akreditasi</span>
              </button>

              <button
                onClick={() => setActiveTab('sejarah')}
                className="p-3.5 bg-white rounded-xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B] transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-[#4B5565] mb-1">
                  <span className="text-[11px] font-medium">Sejarah Pendirian</span>
                  <History className="w-3.5 h-3.5 text-[#13294B] group-hover:scale-110 transition-transform" />
                </div>
                <span className="font-editorial text-2xl font-bold text-[#141923] tabular-nums block">
                  {historyList.length}
                </span>
                <span className="text-[10px] text-[#6B7280]">Tonggak perjalanan</span>
              </button>

              <button
                onClick={() => setActiveTab('tujuan')}
                className="p-3.5 bg-white rounded-xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B] transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-[#4B5565] mb-1">
                  <span className="text-[11px] font-medium">Tujuan Pendidikan</span>
                  <Target className="w-3.5 h-3.5 text-[#13294B] group-hover:scale-110 transition-transform" />
                </div>
                <span className="font-editorial text-2xl font-bold text-[#141923] tabular-nums block">
                  {goalList.length}
                </span>
                <span className="text-[10px] text-[#6B7280]">Sasaran mutu lulusan</span>
              </button>

              <button
                onClick={() => setActiveTab('kurikulum')}
                className="p-3.5 bg-white rounded-xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B] transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-[#4B5565] mb-1">
                  <span className="text-[11px] font-medium">Kurikulum Merdeka+</span>
                  <Layers className="w-3.5 h-3.5 text-[#13294B] group-hover:scale-110 transition-transform" />
                </div>
                <span className="font-editorial text-2xl font-bold text-[#141923] tabular-nums block">
                  {curriculumList.length}
                </span>
                <span className="text-[10px] text-[#6B7280]">Kelompok mapel</span>
              </button>

              <button
                onClick={() => setActiveTab('ekskul')}
                className="p-3.5 bg-white rounded-xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B] transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-[#4B5565] mb-1">
                  <span className="text-[11px] font-medium">Ekstrakulikuler</span>
                  <Activity className="w-3.5 h-3.5 text-[#13294B] group-hover:scale-110 transition-transform" />
                </div>
                <span className="font-editorial text-2xl font-bold text-[#141923] tabular-nums block">
                  {ekskulList.length}
                </span>
                <span className="text-[10px] text-[#6B7280]">Wadah bakat santri</span>
              </button>

              <button
                onClick={() => setActiveTab('alumni')}
                className="p-3.5 bg-white rounded-xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B] transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-[#4B5565] mb-1">
                  <span className="text-[11px] font-medium">Alumni & Tracer</span>
                  <GraduationCap className="w-3.5 h-3.5 text-[#13294B] group-hover:scale-110 transition-transform" />
                </div>
                <span className="font-editorial text-2xl font-bold text-[#141923] tabular-nums block">
                  {alumniList.length + tracerList.length}
                </span>
                <span className="text-[10px] text-[#6B7280]">Kampus & kuesioner</span>
              </button>

              <button
                onClick={() => setActiveTab('guru')}
                className="p-3.5 bg-white rounded-xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B] transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-[#4B5565] mb-1">
                  <span className="text-[11px] font-medium">Dewan Guru</span>
                  <Users className="w-3.5 h-3.5 text-[#4B5565] group-hover:scale-110 transition-transform" />
                </div>
                <span className="font-editorial text-2xl font-bold text-[#141923] tabular-nums block">
                  {teacherList.length}
                </span>
                <span className="text-[10px] text-[#6B7280]">Pendidik aktif</span>
              </button>

              <button
                onClick={() => setActiveTab('struktur')}
                className="p-3.5 bg-white rounded-xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B] transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-[#4B5565] mb-1">
                  <span className="text-[11px] font-medium">Struktur Organisasi</span>
                  <Network className="w-3.5 h-3.5 text-[#4B5565] group-hover:scale-110 transition-transform" />
                </div>
                <span className="font-editorial text-2xl font-bold text-[#141923] tabular-nums block">
                  {orgList.length}
                </span>
                <span className="text-[10px] text-[#6B7280]">Pejabat madrasah</span>
              </button>

              <button
                onClick={() => setActiveTab('prestasi')}
                className="p-3.5 bg-white rounded-xl border border-[#E2E5EA] shadow-2xs hover:border-[#B68D40] transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-[#4B5565] mb-1">
                  <span className="text-[11px] font-medium">Prestasi Santri</span>
                  <Award className="w-3.5 h-3.5 text-[#B68D40] group-hover:scale-110 transition-transform" />
                </div>
                <span className="font-editorial text-2xl font-bold text-[#8C6723] tabular-nums block">
                  {achievementList.length}
                </span>
                <span className="text-[10px] text-[#6B7280]">Kota s/d Nasional</span>
              </button>

              <button
                onClick={() => setActiveTab('spmb')}
                className="p-3.5 bg-white rounded-xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B] transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-[#4B5565] mb-1">
                  <span className="text-[11px] font-medium">Pendaftar SPMB</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#13294B] group-hover:scale-110 transition-transform" />
                </div>
                <span className="font-editorial text-2xl font-bold text-[#13294B] tabular-nums block">
                  {spmbList.length}
                </span>
                <span className="text-[10px] text-[#6B7280]">Tahun {schoolSettings.spmbYear}</span>
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-[#E2E5EA] shadow-xs p-6 space-y-4">
              <h3 className="font-editorial text-lg font-bold text-[#141923]">
                Aktivitas Pendaftaran SPMB Terkini
              </h3>
              {spmbList.length === 0 ? (
                <p className="text-xs text-[#6B7280]">Belum ada data pendaftar baru.</p>
              ) : (
                <div className="divide-y divide-[#EFECE4] text-xs">
                  {spmbList.slice(0, 5).map((app) => (
                    <div key={app.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-bold text-[#141923]">{app.fullName}</p>
                        <p className="text-[#4B5565]">{app.schoolOrigin} · Jalur {app.track}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-[11px] text-[#13294B] font-bold block">{app.registrationNumber}</span>
                        <span className="text-[10px] text-[#6B7280]">{app.submittedAt}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Database Permanen & Firebase Live Real-time Sync Status Card */}
            <div className="bg-white rounded-2xl border border-[#E2E5EA] shadow-xs p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#13294B] text-[#E0BE74] flex items-center justify-center shadow-xs shrink-0">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-editorial text-base font-bold text-[#141923] flex flex-wrap items-center gap-2">
                      <span>Firebase Live Cloud Database & Sinkronisasi Lintas Perangkat</span>
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#13294B] bg-[#EBF0F7] px-2.5 py-0.5 rounded-full border border-[#D4DFEE]">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                        Firebase Live Online
                      </span>
                    </h3>
                    <p className="text-xs text-[#4B5565]">
                      Tersinkronisasi otomatis via Cloud Firestore (ID: <code className="font-mono text-[11px] text-[#13294B] bg-[#EBF0F7] px-1.5 py-0.5 rounded">{firebaseConfig.projectId}</code>). Setiap pembaruan berita, foto galeri, logo, dan pengaturan langsung tampil dan update di seluruh HP, tablet, dan laptop pengunjung secara live!
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleExportDatabase}
                    className="px-3.5 py-2 bg-[#13294B] hover:bg-[#0B1B34] text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Cadangan (.json)</span>
                  </button>

                  <label className="px-3.5 py-2 bg-[#F8FAFC] hover:bg-[#F4F5F7] text-[#141923] border border-[#E2E5EA] text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs">
                    <UploadCloud className="w-3.5 h-3.5 text-[#13294B]" />
                    <span>Pulihkan / Impor JSON</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportDatabase}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#EFECE4] text-xs">
                <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E5EA]">
                  <span className="text-[#4B5565] block text-[11px]">Foto Galeri</span>
                  <span className="font-bold text-[#141923] font-mono text-sm">{galleryList.length} Foto</span>
                </div>
                <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E5EA]">
                  <span className="text-[#4B5565] block text-[11px]">Artikel Berita</span>
                  <span className="font-bold text-[#141923] font-mono text-sm">{newsList.length} Artikel</span>
                </div>
                <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E5EA]">
                  <span className="text-[#4B5565] block text-[11px]">Dewan Guru</span>
                  <span className="font-bold text-[#141923] font-mono text-sm">{teacherList.length} Orang</span>
                </div>
                <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E5EA]">
                  <span className="text-[#4B5565] block text-[11px]">Penggunaan Memori</span>
                  <span className="font-bold text-[#13294B] font-mono text-sm">~{StorageService.getStorageMetrics().totalKB} KB</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: KELOLA MEDIA & GAMBAR */}
        {activeTab === 'media' && (
          <div className="space-y-8">
            {/* Top Info Banner */}
            <div className="bg-gradient-to-r from-[#13294B] to-[#0B1B34] text-white p-6 rounded-2xl shadow-sm border border-[#1E3A63] space-y-2">
              <div className="flex items-center gap-2 text-[#E0BE74] text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>Pusat Manajemen Visual & Brand Madrasah</span>
              </div>
              <h2 className="font-editorial text-2xl font-bold">
                Upload & Kelola Logo serta Gambar Website
              </h2>
              <p className="text-xs text-[#B8C7DE] max-w-2xl leading-relaxed">
                Di sini Anda dapat mengupload logo resmi madrasah, mengganti foto banner gedung utama homepage, memperbarui foto Kepala Madrasah, serta mendokumentasikan kegiatan santri ke dalam galeri publik.
              </p>
            </div>

            {/* 1. LOGO SEKOLAH */}
            <div className="bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EFECE4] pb-4">
                <div>
                  <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#13294B]" />
                    <span>Logo & Lambang Resmi Website</span>
                  </h3>
                  <p className="text-[#4B5565] text-xs mt-0.5">
                    Logo ditampilkan di Navbar atas, Footer bawah, dan seluruh dokumen madrasah.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetLogo}
                    className="px-3 py-1.5 text-xs text-[#4B5565] hover:text-[#141923] border border-[#E2E5EA] rounded-lg hover:bg-[#F4F5F7] transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reset Logo Bawaan</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-6">
                  <ImageUploader
                    label="Upload Berkas Logo Madrasah"
                    value={resolveAssetUrl(schoolSettings.logoUrl, DEFAULT_ASSETS.logo)}
                    onChange={(dataUrl) => handleUpdateLogo(dataUrl)}
                    onReset={handleResetLogo}
                    aspectRatio="square"
                    helperText="Disarankan menggunakan format PNG transparan atau SVG. Ukuran file otomatis dioptimalkan."
                    compressOptions={{
                      maxWidth: 600,
                      maxHeight: 600,
                      quality: 0.9,
                      preserveTransparency: true,
                    }}
                  />
                </div>

                <div className="lg:col-span-6 space-y-4">
                  <span className="font-semibold text-[#141923] text-xs block">
                    Pratinjau Langsung (Live Preview) Logo Website:
                  </span>

                  {/* Preview Navbar */}
                  <div className="p-4 bg-[#F8F6F1] rounded-xl border border-[#E2DDD3] shadow-2xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-[#4B5565] font-mono uppercase tracking-wider">
                        Tampilan Navbar (Latar Terang)
                      </span>
                      <span className="text-[10px] bg-[#EBF0F7] text-[#13294B] px-2 py-0.5 rounded-full font-semibold">
                        Aktif di Navbar
                      </span>
                    </div>
                    <div className="flex items-center gap-3 pt-2">
                      <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center p-0.5 shadow-xs border border-[#E2DDD3] shrink-0 overflow-hidden">
                        <img
                          src={resolveAssetUrl(schoolSettings.logoUrl, DEFAULT_ASSETS.logo)}
                          alt="Preview Logo"
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div>
                        <div className="font-cinzel text-sm font-bold text-[#13294B]">
                          {getDisplaySchoolName(schoolSettings).toUpperCase()}
                        </div>
                        <div className="text-[11px] text-[#4B5565] uppercase tracking-widest">
                          {getDisplayLocation(schoolSettings)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Preview Footer */}
                  <div className="p-4 bg-[#0B1B34] text-white rounded-xl border border-[#1E3A63] shadow-2xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-[#B8C7DE] font-mono uppercase tracking-wider">
                        Tampilan Footer (Latar Indigo Gelap)
                      </span>
                      <span className="text-[10px] bg-white/10 text-[#E0BE74] px-2 py-0.5 rounded-full font-medium">
                        Aktif di Footer
                      </span>
                    </div>
                    <div className="flex items-center gap-3 pt-2">
                      <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center p-0.5 border-2 border-[#B68D40]/60 shrink-0 overflow-hidden">
                        <img
                          src={resolveAssetUrl(schoolSettings.logoUrl, DEFAULT_ASSETS.logo)}
                          alt="Preview Logo"
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div>
                        <div className="font-cinzel text-sm font-bold text-white tracking-wider">
                          {getDisplaySchoolName(schoolSettings).toUpperCase()}
                        </div>
                        <div className="text-[11px] text-[#E0BE74]">
                          {schoolSettings.accreditation}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. FOTO GEDUNG HERO & KEPALA MADRASAH */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Foto Gedung Banner Hero */}
              <div className="bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
                  <div>
                    <h3 className="font-editorial text-base font-bold text-[#141923] flex items-center gap-2">
                      <Building className="w-4 h-4 text-[#13294B]" />
                      <span>Foto Banner Gedung Utama</span>
                    </h3>
                    <p className="text-[#4B5565] text-xs">Foto hero utama beranda website</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetHeroImage}
                    className="text-xs text-[#4B5565] hover:text-[#141923] font-medium cursor-pointer"
                  >
                    Reset Bawaan
                  </button>
                </div>

                <ImageUploader
                  label="Pilih Foto Gedung Madrasah"
                  value={resolveAssetUrl(schoolSettings.heroImageUrl, DEFAULT_ASSETS.hero)}
                  onChange={(dataUrl) => handleUpdateHeroImage(dataUrl)}
                  onReset={handleResetHeroImage}
                  aspectRatio="video"
                  helperText="Rasio 16:9 atau 4:3. Format JPG, PNG, atau WebP."
                  compressOptions={{
                    maxWidth: 1600,
                    maxHeight: 1200,
                    quality: 0.85,
                  }}
                />
              </div>

              {/* Foto Resmi Kepala Madrasah */}
              <div className="bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
                  <div>
                    <h3 className="font-editorial text-base font-bold text-[#141923] flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#13294B]" />
                      <span>Foto Resmi Kepala Madrasah</span>
                    </h3>
                    <p className="text-[#4B5565] text-xs">Tampil di Sambutan & Profil Pimpinan</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetHeadmasterPhoto}
                    className="text-xs text-[#4B5565] hover:text-[#141923] font-medium cursor-pointer"
                  >
                    Reset Bawaan
                  </button>
                </div>

                <ImageUploader
                  label="Pilih Foto Potret Kepala Madrasah"
                  value={schoolSettings.headmasterPhotoUrl || INITIAL_SETTINGS.headmasterPhotoUrl}
                  onChange={(dataUrl) => handleUpdateHeadmasterPhoto(dataUrl)}
                  onReset={handleResetHeadmasterPhoto}
                  aspectRatio="portrait"
                  helperText="Rasio foto potret 3:4 dengan pakaian dinas/resmi."
                  compressOptions={{
                    maxWidth: 1000,
                    maxHeight: 1333,
                    quality: 0.85,
                  }}
                />
              </div>
            </div>

            {/* 3. GALERI FOTO SEKOLAH */}
            <div className="bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-6">
              <div className="border-b border-[#EFECE4] pb-4">
                <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-[#13294B]" />
                  <span>Kelola Album Galeri Foto ({galleryList.length} Foto)</span>
                </h3>
                <p className="text-[#4B5565] text-xs mt-0.5">
                  Upload dokumentasi kegiatan santri, fasilitas, perlombaan, dan aktivitas pembelajaran.
                </p>
              </div>

              {/* Upload New Gallery Photo Form */}
              <form onSubmit={handleAddGalleryItem} className="bg-[#F8FAFC] p-5 rounded-xl border border-[#E2E5EA] space-y-4">
                <h4 className="font-bold text-xs text-[#141923] flex items-center gap-1.5 uppercase tracking-wide">
                  <Plus className="w-4 h-4 text-[#13294B]" />
                  <span>Upload Foto Baru ke Galeri</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                  <div className="md:col-span-5">
                    <ImageUploader
                      label="Pilih Berkas Foto Galeri *"
                      value={newGalleryImage}
                      onChange={(dataUrl) => setNewGalleryImage(dataUrl)}
                      onProcessingChange={setIsGalleryImageProcessing}
                      aspectRatio="video"
                      helperText="Pilih foto dokumentasi berkualitas tinggi (otomatis dikompres aman untuk Cloud)."
                      compressOptions={{
                        maxWidth: 1280,
                        maxHeight: 960,
                        quality: 0.82,
                        preserveTransparency: false,
                        maxSizeBytes: 380 * 1024,
                      }}
                    />
                  </div>

                  <div className="md:col-span-7 space-y-3 text-xs">
                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">
                        Judul Foto / Kegiatan *
                      </label>
                      <input
                        type="text"
                        required
                        value={newGalleryTitle}
                        onChange={(e) => setNewGalleryTitle(e.target.value)}
                        placeholder="Contoh: Apel Peringatan Hari Santri Nasional 2026"
                        className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold text-[#141923] block mb-1">
                          Kategori Album
                        </label>
                        <select
                          value={newGalleryCategory}
                          onChange={(e) => setNewGalleryCategory(e.target.value as any)}
                          className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                        >
                          <option value="Kegiatan">Kegiatan</option>
                          <option value="Pembelajaran">Pembelajaran</option>
                          <option value="Fasilitas">Fasilitas</option>
                          <option value="Keagamaan">Keagamaan</option>
                          <option value="Prestasi">Prestasi</option>
                          <option value="SPMB">SPMB</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-semibold text-[#141923] block mb-1">
                          Tanggal Upload / Dokumentasi *
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            required
                            value={newGalleryDate}
                            onChange={(e) => setNewGalleryDate(e.target.value)}
                            placeholder="Contoh: 15 Oktober 2026"
                            className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] text-xs"
                          />
                          <input
                            type="date"
                            onChange={(e) => {
                              if (e.target.value) {
                                const [y, m, d] = e.target.value.split('-');
                                const dt = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
                                setNewGalleryDate(
                                  dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                                );
                              }
                            }}
                            className="p-2.5 bg-[#F4F5F7] hover:bg-[#E2E5EA] border border-[#E2E5EA] rounded-lg text-[#4B5565] cursor-pointer text-xs shrink-0"
                            title="Pilih tanggal dari kalender"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">
                        Keterangan Foto (Opsional)
                      </label>
                      <textarea
                        rows={2}
                        value={newGalleryDesc}
                        onChange={(e) => setNewGalleryDesc(e.target.value)}
                        placeholder="Uraikan cerita atau deskripsi foto..."
                        className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isPublishingGallery || isGalleryImageProcessing}
                      className="px-5 py-2.5 bg-[#13294B] hover:bg-[#0B1B34] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <UploadCloud className="w-4 h-4" />
                      <span>
                        {isGalleryImageProcessing
                          ? 'Mengompres Foto...'
                          : isPublishingGallery
                          ? 'Mempublikasikan...'
                          : 'Publikasikan ke Galeri →'}
                      </span>
                    </button>
                  </div>
                </div>
              </form>

              {/* Grid of Existing Gallery Items */}
              <div className="space-y-3">
                <span className="font-bold text-xs text-[#141923] block">
                  Koleksi Foto yang Sudah Terbit ({galleryList.length} item):
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                  {galleryList.map((item) => (
                    <div
                      key={item.id}
                      className="relative rounded-xl border border-[#E2E5EA] bg-white overflow-hidden shadow-2xs group flex flex-col"
                    >
                      <div className="aspect-[4/3] bg-[#F4F5F7] overflow-hidden relative">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-1.5 left-1.5">
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#13294B]/90 text-white backdrop-blur-xs">
                            {item.category}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteGallery(item.id, item.title)}
                          className="absolute top-1.5 right-1.5 p-1 bg-red-600 hover:bg-red-700 text-white rounded shadow transition-opacity opacity-0 group-hover:opacity-100 cursor-pointer"
                          title="Hapus foto dari galeri"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="p-2 space-y-0.5 flex-1 flex flex-col justify-between">
                        <p className="font-semibold text-[11px] text-[#141923] line-clamp-2 leading-tight">
                          {item.title}
                        </p>
                        <p className="text-[10px] text-[#6B7280]">
                          {item.date}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 5. VIDEO DOKUMENTASI KEGIATAN & YOUTUBE */}
            <div className="bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-6">
              <div className="border-b border-[#EFECE4] pb-4">
                <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center gap-2">
                  <Video className="w-4 h-4 text-red-600" />
                  <span>Video Dokumentasi YouTube Resmi</span>
                </h3>
                <p className="text-[#4B5565] text-xs mt-0.5">
                  Tampil di Galeri Video website bagi pengunjung dan calon santri.
                </p>
              </div>

              <form onSubmit={handleAddVideo} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Judul Video *</label>
                    <input
                      type="text"
                      required
                      value={newVidTitle}
                      onChange={(e) => setNewVidTitle(e.target.value)}
                      placeholder="Contoh: Profil Madrasah MA Az Zahrah Pasuruan 2027"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">
                      ID Video YouTube atau URL Lengkap *
                    </label>
                    <input
                      type="text"
                      required
                      value={newVidYoutubeId}
                      onChange={(e) => setNewVidYoutubeId(e.target.value)}
                      placeholder="Contoh: dQw4w9WgXcQ atau https://youtu.be/..."
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Kategori Video</label>
                    <select
                      value={newVidCategory}
                      onChange={(e) => setNewVidCategory(e.target.value as any)}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    >
                      <option value="Profil">Profil Madrasah</option>
                      <option value="Dokumentasi">Dokumentasi Kegiatan</option>
                      <option value="Karya Santri">Karya Santri & Riset</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Durasi Video</label>
                    <input
                      type="text"
                      value={newVidDuration}
                      onChange={(e) => setNewVidDuration(e.target.value)}
                      placeholder="Contoh: 04:32"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Deskripsi Singkat</label>
                  <textarea
                    rows={2}
                    value={newVidDesc}
                    onChange={(e) => setNewVidDesc(e.target.value)}
                    placeholder="Penjelasan ringkas tentang video..."
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-red-700 hover:bg-red-800 text-white font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Video className="w-4 h-4" />
                  <span>Tambahkan Video YouTube &rarr;</span>
                </button>
              </form>

              {/* Video List */}
              <div className="space-y-3 pt-2">
                <span className="font-bold text-xs text-[#141923] block">
                  Daftar Video YouTube ({videoList.length} video):
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {videoList.map((v) => (
                    <div
                      key={v.id}
                      className="rounded-xl border border-[#E2E5EA] bg-white overflow-hidden shadow-2xs group flex flex-col justify-between"
                    >
                      <div className="relative aspect-video bg-[#0B1B34] overflow-hidden">
                        <img
                          src={`https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`}
                          alt={v.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded text-[10px] font-bold bg-black/80 text-white font-mono">
                          {v.duration}
                        </span>
                        <button
                          onClick={() => handleDeleteVideo(v.id, v.title)}
                          className="absolute top-2 right-2 p-1.5 bg-red-600 hover:bg-red-700 text-white rounded shadow cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Hapus video"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="p-3 space-y-1">
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-[#EBF0F7] text-[#13294B] border border-[#D4DFEE]">
                          {v.category}
                        </span>
                        <h4 className="font-bold text-xs text-[#141923] line-clamp-1">{v.title}</h4>
                        <p className="text-[11px] text-[#4B5565] line-clamp-2">{v.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB: PENDAFTAR SPMB */}
        {activeTab === 'spmb' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-bold text-[#141923]">
                Daftar Calon Siswa Baru ({spmbList.length} Pendaftar)
              </h2>
            </div>

            <div className="bg-white rounded-2xl border border-[#E2E5EA] overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8FAFC] text-[#4B5565] border-b border-[#E2E5EA] uppercase text-[10px] font-semibold">
                    <tr>
                      <th className="p-3">No. Registrasi</th>
                      <th className="p-3">Nama Siswa</th>
                      <th className="p-3">Asal Sekolah</th>
                      <th className="p-3">Jalur & Jurusan</th>
                      <th className="p-3">Kontak WA</th>
                      <th className="p-3">Status Verifikasi</th>
                      <th className="p-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE4]">
                    {spmbList.map((app) => (
                      <tr key={app.id} className="hover:bg-[#F8FAFC]">
                        <td className="p-3 font-mono font-bold text-[#13294B]">{app.registrationNumber}</td>
                        <td className="p-3">
                          <p className="font-bold text-[#141923]">{app.fullName}</p>
                          <p className="text-[11px] text-[#6B7280] font-mono">NISN: {app.nisn}</p>
                        </td>
                        <td className="p-3 text-[#4B5565]">{app.schoolOrigin}</td>
                        <td className="p-3 text-[#4B5565]">
                          <p className="font-medium text-[#141923]">{app.track}</p>
                          <p className="text-[11px] text-[#4B5565]">{app.majorChoice}</p>
                        </td>
                        <td className="p-3 font-mono text-[#4B5565]">{app.whatsappNumber}</td>
                        <td className="p-3">
                          <select
                            value={app.status}
                            onChange={(e) => handleUpdateSpmbStatus(app.id, e.target.value)}
                            className="p-1.5 bg-white border border-[#E2E5EA] rounded text-xs text-[#141923] focus:outline-none focus:ring-1 focus:ring-[#13294B]"
                          >
                            <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                            <option value="Berkas Diterima">Berkas Diterima</option>
                            <option value="Lolos Seleksi">Lolos Seleksi</option>
                            <option value="Cadangan">Cadangan</option>
                          </select>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleDeleteSPMB(app.id, app.fullName)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                            title="Hapus pendaftar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: KELOLA BERITA */}
        {activeTab === 'berita' && (() => {
          const filteredAdminNews = newsList.filter((item) => {
            const matchCat = newsFilterCategory === 'Semua' || item.category === newsFilterCategory;
            const itemStatus = item.status === 'draft' ? 'draft' : 'published';
            const matchStatus = newsFilterStatus === 'all' || itemStatus === newsFilterStatus;
            const q = newsSearchQuery.trim().toLowerCase();
            const matchSearch =
              !q ||
              (item.title || '').toLowerCase().includes(q) ||
              (item.summary || '').toLowerCase().includes(q);
            return matchCat && matchStatus && matchSearch;
          });
          const ITEMS_PER_PAGE = 8;
          const totalPages = Math.max(1, Math.ceil(filteredAdminNews.length / ITEMS_PER_PAGE));
          const safePage = Math.min(newsPageIndex, totalPages);
          const pagedNews = filteredAdminNews.slice(
            (safePage - 1) * ITEMS_PER_PAGE,
            safePage * ITEMS_PER_PAGE
          );
          const isAnyMediaBusy = isNewsImageProcessing || isInlineImageUploading;

          return (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Composer Form (7 Cols) */}
              <div className="xl:col-span-7 bg-white p-5 sm:p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE4] pb-3">
                  <div>
                    <h3 className="font-editorial text-lg font-bold text-[#141923]">
                      {editingNewsId ? 'Edit Berita / Artikel' : 'Tulis Berita Baru'}
                    </h3>
                    <p className="text-[11px] text-[#4B5565]">
                      {editingNewsId
                        ? 'Perbarui konten, gambar, atau ubah status publikasi berita.'
                        : 'Susun berita terstruktur dengan gambar di dalam isi artikel dan preview sebelum terbit.'}
                    </p>
                  </div>
                  {editingNewsId && (
                    <button
                      type="button"
                      onClick={handleCancelEditNews}
                      className="px-3 py-1.5 rounded-lg border border-[#E2E5EA] bg-[#F8FAFC] hover:bg-[#F4F5F7] text-xs font-medium text-[#141923] cursor-pointer"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <form onSubmit={handleAddNews} className="space-y-4 text-xs">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Judul Berita *</label>
                    <input
                      type="text"
                      required
                      value={newNewsTitle}
                      onChange={(e) => setNewNewsTitle(e.target.value)}
                      placeholder="Tuliskan judul berita atau artikel..."
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-sm font-medium text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">Kategori *</label>
                      <select
                        value={newNewsCategory}
                        onChange={(e) => setNewNewsCategory(e.target.value as any)}
                        className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                      >
                        <option value="Kegiatan">Kegiatan</option>
                        <option value="Akademik">Akademik</option>
                        <option value="Kesiswaan">Kesiswaan</option>
                        <option value="Prestasi">Prestasi</option>
                        <option value="Keagamaan">Keagamaan</option>
                        <option value="Artikel">Artikel</option>
                        <option value="Pengumuman">Pengumuman</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">Penulis</label>
                      <input
                        type="text"
                        value={newNewsAuthor}
                        onChange={(e) => setNewNewsAuthor(e.target.value)}
                        placeholder="Humas MA Az Zahrah"
                        className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">Tanggal Publikasi *</label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          required
                          value={newNewsDate}
                          onChange={(e) => setNewNewsDate(e.target.value)}
                          placeholder="15 Oktober 2026"
                          className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white text-xs"
                        />
                        <input
                          type="date"
                          onChange={(e) => {
                            if (e.target.value) {
                              const [y, m, d] = e.target.value.split('-');
                              const dt = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
                              setNewNewsDate(
                                dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                              );
                            }
                          }}
                          className="p-2 bg-[#F4F5F7] hover:bg-[#E2E5EA] border border-[#E2E5EA] rounded-lg text-[#4B5565] cursor-pointer text-xs shrink-0"
                          title="Pilih tanggal dari kalender"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Ringkasan Berita *</label>
                    <textarea
                      rows={2}
                      required
                      value={newNewsSummary}
                      onChange={(e) => setNewNewsSummary(e.target.value)}
                      placeholder="Ringkasan singkat 1–2 kalimat untuk tampilan daftar berita..."
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                    <ImageUploader
                      label="Gambar Utama / Thumbnail"
                      folder="cover"
                      value={newNewsImage}
                      onChange={(dataUrl) => setNewNewsImage(dataUrl)}
                      onUploadMeta={(meta) => setNewNewsImageStoragePath(meta.storagePath)}
                      onProcessingChange={setIsNewsImageProcessing}
                      aspectRatio="video"
                      helperText="Format JPG, PNG, WebP. Gambar lama tetap aman bila upload gagal."
                      compressOptions={{
                        maxWidth: 1200,
                        maxHeight: 800,
                        quality: 0.8,
                        preserveTransparency: false,
                        maxSizeBytes: 280 * 1024,
                      }}
                    />

                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">
                        Caption Foto Utama (Opsional)
                      </label>
                      <textarea
                        rows={3}
                        value={newNewsImageCaption}
                        onChange={(e) => setNewNewsImageCaption(e.target.value)}
                        placeholder="Keterangan singkat foto utama (ditampilkan di bawah foto sampul artikel)..."
                        className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-[#141923] block">
                      Isi Berita & Media Artikel *
                    </label>
                    <ArticleBlockEditor
                      blocks={newNewsBlocks}
                      onChange={setNewNewsBlocks}
                      onUploadingChange={setIsInlineImageUploading}
                      onError={(errMsg) => {
                        setNewsPublishFeedback({ type: 'error', message: errMsg });
                        showToast(errMsg, 'error');
                      }}
                      previewMeta={{
                        title: newNewsTitle,
                        category: newNewsCategory,
                        date: newNewsDate,
                        author: newNewsAuthor,
                        summary: newNewsSummary,
                        featuredImage: newNewsImage,
                        featuredImageCaption: newNewsImageCaption,
                      }}
                    />
                  </div>

                  {newsPublishFeedback && (
                    <div
                      role="alert"
                      className={`p-3 rounded-lg border text-xs flex items-start justify-between gap-2 ${
                        newsPublishFeedback.type === 'error'
                          ? 'bg-red-50 border-red-200 text-red-800'
                          : 'bg-[#EBF0F7] border-[#D4DFEE] text-[#13294B]'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {newsPublishFeedback.type === 'error' ? (
                          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-[#13294B] shrink-0 mt-0.5" />
                        )}
                        <span className="leading-relaxed">{newsPublishFeedback.message}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setNewsPublishFeedback(null)}
                        className="text-[#4B5565] hover:text-[#141923] shrink-0 cursor-pointer"
                        aria-label="Tutup pesan status"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      disabled={isPublishingNews || isAnyMediaBusy}
                      onClick={() => handleSaveNewsWithStatus('draft')}
                      className="px-4 py-2.5 rounded-lg border border-[#E2E5EA] bg-[#F4F5F7] hover:bg-[#E2E5EA] disabled:opacity-60 text-[#141923] font-semibold transition-colors cursor-pointer"
                    >
                      {isPublishingNews ? 'Menyimpan...' : 'Simpan Draft'}
                    </button>

                    <button
                      type="submit"
                      disabled={isPublishingNews || isAnyMediaBusy}
                      className="flex-1 min-w-[180px] py-2.5 px-4 bg-[#13294B] hover:bg-[#0B1B34] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isAnyMediaBusy ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Memproses Gambar...</span>
                        </>
                      ) : isPublishingNews ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Menyimpan...</span>
                        </>
                      ) : (
                        <span>{editingNewsId ? 'Perbarui Berita' : 'Terbitkan Berita'}</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* News Management List (5 Cols) */}
              <div className="xl:col-span-5 bg-white p-5 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE4] pb-3">
                  <div>
                    <h3 className="font-editorial text-lg font-bold text-[#141923]">
                      Daftar Berita ({filteredAdminNews.length})
                    </h3>
                    <p className="text-[11px] text-[#4B5565]">
                      Kelola berita diterbitkan maupun draft yang belum tayang.
                    </p>
                  </div>
                </div>

                {/* Search & Filters */}
                <div className="space-y-2.5 text-xs">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={newsSearchQuery}
                      onChange={(e) => {
                        setNewsSearchQuery(e.target.value);
                        setNewsPageIndex(1);
                      }}
                      placeholder="Cari judul berita..."
                      className="w-full pl-8 pr-3 py-2 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:bg-white focus:ring-1 focus:ring-[#13294B]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={newsFilterCategory}
                      onChange={(e) => {
                        setNewsFilterCategory(e.target.value);
                        setNewsPageIndex(1);
                      }}
                      className="p-2 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-xs text-[#141923]"
                    >
                      <option value="Semua">Semua Kategori</option>
                      <option value="Kegiatan">Kegiatan</option>
                      <option value="Akademik">Akademik</option>
                      <option value="Kesiswaan">Kesiswaan</option>
                      <option value="Prestasi">Prestasi</option>
                      <option value="Keagamaan">Keagamaan</option>
                      <option value="Artikel">Artikel</option>
                      <option value="Pengumuman">Pengumuman</option>
                    </select>
                    <select
                      value={newsFilterStatus}
                      onChange={(e) => {
                        setNewsFilterStatus(e.target.value as 'all' | 'published' | 'draft');
                        setNewsPageIndex(1);
                      }}
                      className="p-2 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-xs text-[#141923]"
                    >
                      <option value="all">Semua Status</option>
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>

                {/* News Items */}
                <div className="space-y-2.5">
                  {pagedNews.length === 0 ? (
                    <div className="py-10 text-center text-xs text-[#4B5565] border border-dashed border-[#E2E5EA] rounded-xl">
                      Tidak ada berita yang sesuai filter.
                    </div>
                  ) : (
                    pagedNews.map((item) => {
                      const isDraft = item.status === 'draft';
                      const isBeingEdited = editingNewsId === item.id;
                      const updatedLabel = item.updatedAt
                        ? new Date(item.updatedAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : null;

                      return (
                        <div
                          key={item.id}
                          className={`p-3.5 rounded-xl border transition-colors space-y-2 ${
                            isBeingEdited
                              ? 'border-[#13294B] bg-[#EBF0F7]/50'
                              : 'border-[#E2E5EA] bg-white hover:border-[#D4DFEE]'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            {item.featuredImage && (
                              <img
                                src={item.featuredImage}
                                alt={item.title}
                                className="w-16 h-12 rounded-lg object-cover border border-[#E2E5EA] shrink-0 bg-[#F4F5F7]"
                              />
                            )}
                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                                <span
                                  className={`px-1.5 py-0.5 rounded font-semibold ${
                                    isDraft
                                      ? 'bg-[#FEF7E6] text-[#8C6723]'
                                      : 'bg-[#EBF0F7] text-[#13294B]'
                                  }`}
                                >
                                  {isDraft ? 'Draft' : 'Published'}
                                </span>
                                <span className="font-semibold text-[#4B5565]">{item.category}</span>
                                <span className="text-[#6B7280]">·</span>
                                <span className="text-[#4B5565]">{item.date}</span>
                              </div>
                              <h4 className="font-bold text-xs text-[#141923] leading-snug line-clamp-2">
                                {item.title}
                              </h4>
                              {updatedLabel && (
                                <p className="text-[10px] text-[#6B7280]">
                                  Diperbarui: {updatedLabel}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-[#EFECE4] text-[11px]">
                            <button
                              type="button"
                              onClick={() => setPreviewNewsItem(item)}
                              className="px-2 py-1 rounded hover:bg-[#F4F5F7] text-[#4B5565] flex items-center gap-1 cursor-pointer"
                              title="Preview berita"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Preview</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStartEditNews(item)}
                              className="px-2 py-1 rounded hover:bg-[#EBF0F7] text-[#13294B] font-medium flex items-center gap-1 cursor-pointer"
                              title="Edit berita"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteNews(item.id, item.title)}
                              className="px-2 py-1 rounded hover:bg-red-50 text-red-600 flex items-center gap-1 cursor-pointer"
                              title="Hapus berita"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between pt-2 border-t border-[#EFECE4] text-xs">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setNewsPageIndex((p) => Math.max(1, p - 1))}
                      className="px-2.5 py-1 rounded border border-[#E2E5EA] bg-white disabled:opacity-40 cursor-pointer"
                    >
                      Sebelumnya
                    </button>
                    <span className="text-[#4B5565] tabular-nums">
                      Hal {safePage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => setNewsPageIndex((p) => Math.min(totalPages, p + 1))}
                      className="px-2.5 py-1 rounded border border-[#E2E5EA] bg-white disabled:opacity-40 cursor-pointer"
                    >
                      Berikutnya
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* TAB: KELOLA GURU */}
        {activeTab === 'guru' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-[#E2E5EA] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-xl bg-[#EBF0F7] text-[#13294B]">
                    <Users className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="font-editorial text-lg sm:text-xl font-bold text-[#141923]">
                      Kelola Dewan Guru & Tenaga Kependidikan
                    </h3>
                    <p className="text-xs text-[#4B5565]">
                      Total {teacherList.length} pendidik aktif · Perubahan tersimpan permanen dan langsung tayang bagi pengunjung madrasah.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('guru')}
                  className="px-3 py-2 bg-[#EBF0F7] hover:bg-[#DCE4F0] text-[#13294B] font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Lihat Tampilan Pengunjung</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    StorageService.resetTeachers();
                    setTeacherList(StorageService.getTeachers());
                    showToast('Daftar dewan guru berhasil dipulihkan ke data standar bawaan madrasah.');
                  }}
                  className="px-3 py-2 bg-[#F4F5F7] hover:bg-[#E2E5EA] text-[#141923] font-medium text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Pulihkan dewan guru ke 6 pendidik standar madrasah"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Pulihkan Standar</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-[#EFECE4] pb-2">
                  <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center gap-2">
                    {editingTeacher ? (
                      <>
                        <Edit2 className="w-4 h-4 text-[#8C6723]" />
                        <span>Edit Guru / Pendidik</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 text-[#13294B]" />
                        <span>Tambah Guru / Pendidik</span>
                      </>
                    )}
                  </h3>
                  {editingTeacher && (
                    <button
                      type="button"
                      onClick={handleCancelEditTeacher}
                      className="text-xs text-[#4B5565] hover:text-[#141923] underline cursor-pointer"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <form onSubmit={handleAddTeacher} className="space-y-3 text-xs">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Nama Lengkap *</label>
                    <input
                      type="text"
                      required
                      value={newTeacherName}
                      onChange={(e) => setNewTeacherName(e.target.value)}
                      placeholder="Contoh: Muhammad Ilham"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">Gelar</label>
                      <input
                        type="text"
                        value={newTeacherTitle}
                        onChange={(e) => setNewTeacherTitle(e.target.value)}
                        placeholder="M.Pd / Lc"
                        className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">Departemen</label>
                      <select
                        value={newTeacherDept}
                        onChange={(e) => setNewTeacherDept(e.target.value as any)}
                        className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                      >
                        <option value="MIPA">MIPA</option>
                        <option value="IPS">IPS</option>
                        <option value="Keagamaan">Keagamaan</option>
                        <option value="Bahasa">Bahasa</option>
                        <option value="Tenaga Kependidikan">Tenaga Kependidikan</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Jabatan / Amanah</label>
                    <input
                      type="text"
                      value={newTeacherRole}
                      onChange={(e) => setNewTeacherRole(e.target.value)}
                      placeholder="Contoh: Koordinator Laboratorium"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Mata Pelajaran yang Diampu</label>
                    <input
                      type="text"
                      value={newTeacherSubject}
                      onChange={(e) => setNewTeacherSubject(e.target.value)}
                      placeholder="Contoh: Fisika & Robotika"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>

                  <div>
                    <ImageUploader
                      label="Foto Profil Guru / Pendidik"
                      value={newTeacherPhoto}
                      onChange={(dataUrl) => setNewTeacherPhoto(dataUrl)}
                      aspectRatio="portrait"
                      helperText="Upload pasfoto guru (rasio 3:4). Otomatis dioptimalkan untuk penyimpanan permanen."
                      compressOptions={{
                        maxWidth: 480,
                        maxHeight: 640,
                        quality: 0.72,
                      }}
                    />
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-lg transition-colors shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      {editingTeacher ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Perbarui Data Guru</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Simpan Guru Baru</span>
                        </>
                      )}
                    </button>
                    {editingTeacher && (
                      <button
                        type="button"
                        onClick={handleCancelEditTeacher}
                        className="py-2.5 px-4 bg-[#F4F5F7] hover:bg-[#E2E5EA] text-[#141923] font-medium rounded-lg transition-colors cursor-pointer"
                      >
                        Batal
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial text-lg font-bold text-[#141923]">
                    Daftar Pendidik ({teacherList.length})
                  </h3>
                  <span className="text-[11px] text-[#6B7280]">
                    Tersinkronisasi otomatis
                  </span>
                </div>
                <div className="space-y-2.5">
                  {teacherList.map((t) => (
                    <div
                      key={t.id}
                      className={`p-3.5 bg-white rounded-xl border transition-all flex items-center justify-between gap-4 ${
                        editingTeacher?.id === t.id
                          ? 'border-[#13294B] ring-1 ring-[#13294B] shadow-xs'
                          : 'border-[#E2E5EA]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#F4F5F7] shrink-0 border border-[#E2E5EA]">
                          <img
                            src={resolveAssetUrl(t.photoUrl, DEFAULT_ASSETS.principal)}
                            alt={t.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-xs sm:text-sm text-[#141923] truncate">
                            {t.name}{t.title ? `, ${t.title}` : ''}
                          </h4>
                          <p className="text-xs text-[#13294B] truncate">
                            {t.role} · {t.subject} ({t.department})
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditTeacher(t)}
                          className="p-1.5 text-[#4B5565] hover:text-[#8C6723] hover:bg-[#FEF7E6] rounded cursor-pointer"
                          title="Edit data guru"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTeacher(t.id, `${t.name}, ${t.title}`)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                          title="Hapus data guru"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: KELOLA STRUKTUR ORGANISASI */}
        {activeTab === 'struktur' && (
          <div className="space-y-6">
            {/* Header & Quick Action */}
            <div className="bg-white p-5 rounded-2xl border border-[#E2E5EA] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-xl bg-[#EBF0F7] text-[#13294B]">
                    <Network className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="font-editorial text-lg sm:text-xl font-bold text-[#141923]">
                      Kelola Struktur Organisasi Madrasah
                    </h3>
                    <p className="text-xs text-[#4B5565]">
                      Kelola bagan struktur resmi dan dewan pengurus madrasah. Langsung tampil bagi pengunjung di halaman Tentang Kami &gt; Struktur Organisasi.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('struktur')}
                  className="px-3 py-2 bg-[#EBF0F7] hover:bg-[#DCE4F0] text-[#13294B] font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Lihat di Halaman Pengunjung</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetOrgStructure}
                  className="px-3 py-2 bg-[#F4F5F7] hover:bg-[#E2E5EA] text-[#141923] font-medium text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Kembalikan struktur ke susunan resmi bawaan madrasah"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Pulihkan Standar</span>
                </button>
              </div>
            </div>

            {/* Panel 1: Pengaturan Masa Khidmat & Bagan Gambar Struktur */}
            <div className="bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
              <div className="border-b border-[#EFECE4] pb-3 flex items-center justify-between">
                <div>
                  <h4 className="font-editorial text-base font-bold text-[#141923]">
                    Pengaturan Periode & Bagan Diagram Struktur
                  </h4>
                  <p className="text-xs text-[#4B5565]">
                    Bagan visual dan teks masa khidmat resmi kepengurusan madrasah.
                  </p>
                </div>
                <span className="text-[10px] font-bold text-[#13294B] bg-[#EBF0F7] px-2.5 py-1 rounded-full border border-[#D4DFEE]">
                  Bagan Pengunjung
                </span>
              </div>

              <form onSubmit={handleSaveOrgSettings} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">
                      Masa Khidmat / Periode Kepengurusan
                    </label>
                    <input
                      type="text"
                      value={orgPeriodText}
                      onChange={(e) => setOrgPeriodText(e.target.value)}
                      placeholder="Contoh: Masa Khidmat 2024 - 2028 · Kepemimpinan Profesional Berorientasi Pelayanan"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">
                      Judul Bagan Diagram
                    </label>
                    <input
                      type="text"
                      value={orgChartTitle}
                      onChange={(e) => setOrgChartTitle(e.target.value)}
                      placeholder="Contoh: Bagan Struktur Organisasi Resmi MA Az Zahrah"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <ImageUploader
                    label="Unggah Gambar Bagan Diagram Struktur (Opsional)"
                    value={orgChartImageUrl}
                    onChange={(dataUrl) => setOrgChartImageUrl(dataUrl)}
                    onReset={() => setOrgChartImageUrl('')}
                    aspectRatio="video"
                    helperText="Upload gambar bagan/diagram hirarki struktur organisasi resmi madrasah. Pengunjung dapat memperbesar bagan ini secara interaktif."
                    compressOptions={{
                      maxWidth: 1200,
                      maxHeight: 900,
                      quality: 0.82,
                    }}
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="py-2.5 px-5 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-lg transition-colors shadow-xs cursor-pointer flex items-center gap-2"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Simpan Pengaturan Bagan & Periode</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Panel 2 & 3: Kelola Pejabat Struktur Organisasi (Grid 12) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Form Tambah / Edit Pejabat */}
              <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-[#EFECE4] pb-2">
                  <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center gap-2">
                    {editingOrgMember ? (
                      <>
                        <Edit2 className="w-4 h-4 text-[#8C6723]" />
                        <span>Edit Pejabat Struktur</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 text-[#13294B]" />
                        <span>Tambah Pejabat Struktur</span>
                      </>
                    )}
                  </h3>
                  {editingOrgMember && (
                    <button
                      type="button"
                      onClick={handleCancelEditOrgMember}
                      className="text-xs text-[#4B5565] hover:text-[#141923] underline cursor-pointer"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveOrgMember} className="space-y-3 text-xs">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">
                      Kategori Posisi / Tingkatan Hirarki *
                    </label>
                    <select
                      value={orgCategory}
                      onChange={(e) => setOrgCategory(e.target.value as OrgCategory)}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    >
                      <option value="pembina">Level 1 - Penyelenggara / Yayasan</option>
                      <option value="komite">Level 1 - Komite Madrasah & Wali Santri</option>
                      <option value="pimpinan">Level 2 - Kepala Madrasah (Pimpinan Utama)</option>
                      <option value="waka">Level 3 - Wakil Kepala Madrasah (Waka)</option>
                      <option value="unit">Level 4 - Unit Pelaksana Khusus & Tata Usaha</option>
                      <option value="lainnya">Level 5 - Pengurus / Anggota Lainnya</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">
                        Jabatan / Amanah *
                      </label>
                      <input
                        type="text"
                        required
                        value={orgPosition}
                        onChange={(e) => setOrgPosition(e.target.value)}
                        placeholder="Contoh: Waka Kurikulum"
                        className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">
                        Urutan Tampilan
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={orgOrder}
                        onChange={(e) => setOrgOrder(Number(e.target.value))}
                        placeholder="1, 2, 3..."
                        className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">
                      Nama Lengkap Pejabat *
                    </label>
                    <input
                      type="text"
                      required
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      placeholder="Contoh: Dra. Hj. Siti Maimunah"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">
                      Gelar Akademik / Keagamaan
                    </label>
                    <input
                      type="text"
                      value={orgTitle}
                      onChange={(e) => setOrgTitle(e.target.value)}
                      placeholder="Contoh: M.Pd / Lc., M.Ag / S.Kom"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">
                      Tugas Pokok / Keterangan Singkat
                    </label>
                    <input
                      type="text"
                      value={orgSubText}
                      onChange={(e) => setOrgSubText(e.target.value)}
                      placeholder="Contoh: Pengembangan Pembelajaran & Kurikulum Merdeka"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>

                  <div>
                    <ImageUploader
                      label="Foto Profil Pejabat (Opsional)"
                      value={orgPhoto}
                      onChange={(dataUrl) => setOrgPhoto(dataUrl)}
                      aspectRatio="square"
                      helperText="Pasfoto formal pejabat (rasio 1:1). Jika kosong, avatar nama pejabat akan digunakan."
                      compressOptions={{
                        maxWidth: 400,
                        maxHeight: 400,
                        quality: 0.72,
                      }}
                    />
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-lg transition-colors shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      {editingOrgMember ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Perbarui Pejabat Struktur</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Simpan Pejabat Struktur</span>
                        </>
                      )}
                    </button>
                    {editingOrgMember && (
                      <button
                        type="button"
                        onClick={handleCancelEditOrgMember}
                        className="py-2.5 px-4 bg-[#F4F5F7] hover:bg-[#E2E5EA] text-[#141923] font-medium rounded-lg transition-colors cursor-pointer"
                      >
                        Batal
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Daftar Pejabat Struktur */}
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-editorial text-lg font-bold text-[#141923]">
                      Daftar Pejabat Struktur Organisasi ({orgList.length})
                    </h3>
                    <p className="text-xs text-[#4B5565]">
                      Diurutkan berdasarkan urutan hierarki tampilan
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-[#13294B] bg-[#EBF0F7] px-2.5 py-1 rounded-full border border-[#D4DFEE]">
                    Live Sync Pengunjung
                  </span>
                </div>

                <div className="space-y-2.5">
                  {orgList.length === 0 ? (
                    <div className="p-8 text-center bg-white rounded-xl border border-[#E2E5EA] space-y-2">
                      <Network className="w-8 h-8 text-[#6B7280] mx-auto" />
                      <p className="text-xs text-[#4B5565]">Belum ada data pejabat struktur organisasi.</p>
                      <button
                        type="button"
                        onClick={handleResetOrgStructure}
                        className="text-xs text-[#13294B] font-semibold underline cursor-pointer"
                      >
                        Muat Pejabat Bawaan Madrasah
                      </button>
                    </div>
                  ) : (
                    orgList.map((m) => {
                      const getCatBadge = (c: OrgCategory) => {
                        switch (c) {
                          case 'pembina':
                            return { label: 'Yayasan', color: 'bg-[#F4F5F7] text-[#141923]' };
                          case 'komite':
                            return { label: 'Komite', color: 'bg-blue-50 text-blue-800' };
                          case 'pimpinan':
                            return { label: 'Pimpinan Utama', color: 'bg-[#13294B] text-white font-bold' };
                          case 'waka':
                            return { label: 'Waka', color: 'bg-[#EBF0F7] text-[#13294B]' };
                          case 'unit':
                            return { label: 'Unit / TU', color: 'bg-[#FEF7E6] text-[#8C6723]' };
                          default:
                            return { label: 'Pengurus', color: 'bg-[#F8FAFC] text-[#4B5565]' };
                        }
                      };
                      const catBadge = getCatBadge(m.category);

                      return (
                        <div
                          key={m.id}
                          className={`p-3.5 bg-white rounded-xl border transition-all flex items-center justify-between gap-4 ${
                            editingOrgMember?.id === m.id
                              ? 'border-[#13294B] ring-1 ring-[#13294B] shadow-xs'
                              : 'border-[#E2E5EA]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#F4F5F7] shrink-0 border border-[#E2E5EA] flex items-center justify-center">
                              {m.photoUrl ? (
                                <img
                                  src={m.photoUrl}
                                  alt={m.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="font-bold text-[#4B5565] text-xs">
                                  {m.name.charAt(0)}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="text-[10px] font-bold text-[#6B7280]">
                                  #{m.order || 1}
                                </span>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${catBadge.color}`}>
                                  {catBadge.label}
                                </span>
                                <span className="text-xs font-semibold text-[#13294B]">
                                  {m.position}
                                </span>
                              </div>
                              <h4 className="font-bold text-xs sm:text-sm text-[#141923] truncate">
                                {m.name}{m.title ? `, ${m.title}` : ''}
                              </h4>
                              {m.subText && (
                                <p className="text-[11px] text-[#4B5565] truncate mt-0.5">
                                  {m.subText}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleEditOrgMember(m)}
                              className="p-1.5 text-[#4B5565] hover:text-[#8C6723] hover:bg-[#FEF7E6] rounded cursor-pointer"
                              title="Edit pejabat struktur"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteOrgMember(m.id, `${m.position} - ${m.name}`)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                              title="Hapus pejabat struktur"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: KELOLA PENGUMUMAN */}
        {activeTab === 'pengumuman' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Form Tambah Pengumuman (5 Cols) */}
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
              <div className="border-b border-[#EFECE4] pb-2 flex items-center justify-between">
                <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#13294B]" />
                  <span>Terbitkan Pengumuman Baru</span>
                </h3>
              </div>

              <form onSubmit={handleAddAnnouncement} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Judul Pengumuman *</label>
                  <input
                    type="text"
                    required
                    value={newAnnTitle}
                    onChange={(e) => setNewAnnTitle(e.target.value)}
                    placeholder="Contoh: Jadwal Ujian Akhir Semester Ganjil 2026/2027"
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Kategori Pengumuman *</label>
                  <select
                    value={newAnnCategory}
                    onChange={(e) => setNewAnnCategory(e.target.value as any)}
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  >
                    <option value="SPMB">SPMB / Penerimaan Siswa Baru</option>
                    <option value="Akademik">Akademik & Pembelajaran</option>
                    <option value="Ujian">Ujian & Evaluasi</option>
                    <option value="Libur">Libur & Kalender</option>
                    <option value="Umum">Umum / Surat Edaran</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Nama Lampiran (Opsional)</label>
                    <input
                      type="text"
                      value={newAnnAttachmentName}
                      onChange={(e) => setNewAnnAttachmentName(e.target.value)}
                      placeholder="Surat_Edaran.pdf"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Ukuran Lampiran</label>
                    <input
                      type="text"
                      value={newAnnAttachmentSize}
                      onChange={(e) => setNewAnnAttachmentSize(e.target.value)}
                      placeholder="Contoh: 450 KB"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 p-2.5 bg-[#EBF0F7]/70 border border-[#D4DFEE] rounded-lg">
                  <input
                    type="checkbox"
                    id="importantCheck"
                    checked={newAnnIsImportant}
                    onChange={(e) => setNewAnnIsImportant(e.target.checked)}
                    className="w-4 h-4 accent-[#13294B] rounded border-[#E2E5EA] focus:ring-[#13294B]"
                  />
                  <label htmlFor="importantCheck" className="text-xs text-[#141923] font-medium cursor-pointer">
                    Sematkan sebagai <strong className="text-[#13294B]">Pengumuman Penting / Pinned</strong>
                  </label>
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Isi Pengumuman Lengkap *</label>
                  <textarea
                    rows={5}
                    required
                    value={newAnnContent}
                    onChange={(e) => setNewAnnContent(e.target.value)}
                    placeholder="Tuliskan isi pengumuman resmi..."
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-lg transition-colors shadow-xs cursor-pointer flex items-center justify-center gap-2"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>Publikasikan Pengumuman &rarr;</span>
                </button>
              </form>
            </div>

            {/* List Pengumuman (7 Cols) */}
            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center justify-between">
                <span>Daftar Pengumuman Resmi ({announcementList.length})</span>
                <span className="text-xs text-[#4B5565] font-sans font-normal">Sinkronisasi Cloud Aktif</span>
              </h3>

              {announcementList.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-xl border border-[#E2E5EA] text-[#6B7280] text-xs">
                  Belum ada pengumuman yang diterbitkan.
                </div>
              ) : (
                <div className="space-y-3">
                  {announcementList.map((ann) => (
                    <div key={ann.id} className="p-4 bg-white rounded-xl border border-[#E2E5EA] flex items-start justify-between gap-4 shadow-2xs hover:border-[#13294B]/40 transition-colors">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-bold text-[#13294B] bg-[#EBF0F7] px-2 py-0.5 rounded border border-[#D4DFEE]">
                            {ann.category}
                          </span>
                          {ann.isImportant && (
                            <span className="text-[10px] font-bold text-[#8C6723] bg-[#FEF7E6] px-2 py-0.5 rounded border border-[#E0BE74]">
                              ★ Penting
                            </span>
                          )}
                          <span className="text-[11px] text-[#6B7280]">
                            {ann.date}
                          </span>
                        </div>
                        <h4 className="font-bold text-xs sm:text-sm text-[#141923] leading-snug">
                          {ann.title}
                        </h4>
                        <p className="text-xs text-[#4B5565] line-clamp-2 leading-relaxed">
                          {ann.content}
                        </p>
                        {ann.attachmentName && (
                          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#13294B] font-medium bg-[#F8FAFC] px-2 py-0.5 rounded border border-[#E2E5EA] mt-1">
                            <Download className="w-3 h-3 text-[#13294B]" />
                            <span>{ann.attachmentName} ({ann.attachmentSize || 'PDF'})</span>
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => handleDeleteAnnouncement(ann.id, ann.title)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded shrink-0 cursor-pointer"
                        title="Hapus pengumuman"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: KELOLA AGENDA KEGIATAN */}
        {activeTab === 'agenda' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Form Tambah Agenda (5 Cols) */}
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
              <div className="border-b border-[#EFECE4] pb-2">
                <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#13294B]" />
                  <span>Tambah Agenda Kegiatan Baru</span>
                </h3>
              </div>

              <form onSubmit={handleAddAgenda} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Nama / Judul Kegiatan *</label>
                  <input
                    type="text"
                    required
                    value={newAgendaTitle}
                    onChange={(e) => setNewAgendaTitle(e.target.value)}
                    placeholder="Contoh: Peringatan Maulid Nabi & Khotmil Qur'an"
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Kategori Agenda *</label>
                  <select
                    value={newAgendaCategory}
                    onChange={(e) => setNewAgendaCategory(e.target.value as any)}
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  >
                    <option value="Akademik">Akademik & Pembelajaran</option>
                    <option value="Ujian">Ujian & Penilaian</option>
                    <option value="Keagamaan">Keagamaan & Peringatan Hari Besar</option>
                    <option value="Lomba">Lomba & Kompetisi</option>
                    <option value="Libur">Libur Madrasah</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Tanggal Mulai *</label>
                    <input
                      type="text"
                      required
                      value={newAgendaStartDate}
                      onChange={(e) => setNewAgendaStartDate(e.target.value)}
                      placeholder="Contoh: 15 Oktober 2026"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Tanggal Selesai (Opsional)</label>
                    <input
                      type="text"
                      value={newAgendaEndDate}
                      onChange={(e) => setNewAgendaEndDate(e.target.value)}
                      placeholder="Contoh: 17 Oktober 2026"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Waktu Pelaksanaan</label>
                    <input
                      type="text"
                      value={newAgendaTime}
                      onChange={(e) => setNewAgendaTime(e.target.value)}
                      placeholder="07:30 - 12:00 WIB"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Tempat / Lokasi</label>
                    <input
                      type="text"
                      value={newAgendaLocation}
                      onChange={(e) => setNewAgendaLocation(e.target.value)}
                      placeholder="Masjid Madrasah / Aula"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Target Peserta / Audiens</label>
                  <input
                    type="text"
                    value={newAgendaTargetAudience}
                    onChange={(e) => setNewAgendaTargetAudience(e.target.value)}
                    placeholder="Contoh: Santri Kelas X - XII & Dewan Asatidz"
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Keterangan / Deskripsi Kegiatan</label>
                  <textarea
                    rows={3}
                    value={newAgendaDesc}
                    onChange={(e) => setNewAgendaDesc(e.target.value)}
                    placeholder="Uraikan detail agenda kegiatan..."
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-lg transition-colors shadow-xs cursor-pointer flex items-center justify-center gap-2"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Simpan Agenda Kegiatan &rarr;</span>
                </button>
              </form>
            </div>

            {/* List Agenda (7 Cols) */}
            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center justify-between">
                <span>Daftar Agenda Kegiatan ({agendaList.length})</span>
                <span className="text-xs text-[#4B5565] font-sans font-normal">Tampil di Kalender Pengunjung</span>
              </h3>

              {agendaList.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-xl border border-[#E2E5EA] text-[#6B7280] text-xs">
                  Belum ada agenda kegiatan yang tercatat.
                </div>
              ) : (
                <div className="space-y-3">
                  {agendaList.map((item) => (
                    <div key={item.id} className="p-4 bg-white rounded-xl border border-[#E2E5EA] flex items-start justify-between gap-4 shadow-2xs hover:border-[#13294B]/40 transition-colors">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-bold text-[#13294B] bg-[#EBF0F7] px-2 py-0.5 rounded border border-[#D4DFEE]">
                            {item.category}
                          </span>
                          <span className="text-[11px] font-semibold text-[#141923]">
                            📅 {item.startDate} {item.endDate ? `s/d ${item.endDate}` : ''}
                          </span>
                          <span className="text-[11px] text-[#4B5565]">
                            ⏰ {item.time}
                          </span>
                        </div>
                        <h4 className="font-bold text-xs sm:text-sm text-[#141923] leading-snug">
                          {item.title}
                        </h4>
                        <p className="text-xs text-[#4B5565] line-clamp-2">
                          {item.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#4B5565] pt-1">
                          <span>📍 {item.location}</span>
                          <span>👥 {item.targetAudience}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteAgenda(item.id, item.title)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded shrink-0 cursor-pointer"
                        title="Hapus agenda"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: KELOLA PRESTASI SANTRI */}
        {activeTab === 'prestasi' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Form Tambah Prestasi (5 Cols) */}
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
              <div className="border-b border-[#EFECE4] pb-2">
                <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#B68D40]" />
                  <span>Catat Prestasi Santri / Madrasah Baru</span>
                </h3>
              </div>

              <form onSubmit={handleAddAchievement} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Nama Kejuaraan / Prestasi *</label>
                  <input
                    type="text"
                    required
                    value={newAchTitle}
                    onChange={(e) => setNewAchTitle(e.target.value)}
                    placeholder="Contoh: Juara 1 Olimpiade Sains Madrasah Nasional"
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Nama Peraih / Santri / Tim *</label>
                  <input
                    type="text"
                    required
                    value={newAchRecipient}
                    onChange={(e) => setNewAchRecipient(e.target.value)}
                    placeholder="Contoh: M. Rizqi Firmansyah (Kelas XI MIPA)"
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Tingkat</label>
                    <select
                      value={newAchLevel}
                      onChange={(e) => setNewAchLevel(e.target.value as any)}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    >
                      <option value="Kota">Kota / Kab</option>
                      <option value="Provinsi">Jawa Timur</option>
                      <option value="Nasional">Nasional</option>
                      <option value="Internasional">Internasional</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Bidang</label>
                    <select
                      value={newAchCategory}
                      onChange={(e) => setNewAchCategory(e.target.value as any)}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    >
                      <option value="Akademik">Akademik</option>
                      <option value="Keagamaan">Keagamaan</option>
                      <option value="Olahraga">Olahraga</option>
                      <option value="Seni">Seni & Budaya</option>
                      <option value="Non-akademik">Non-akademik</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Tahun Perolehan</label>
                    <input
                      type="number"
                      value={newAchYear}
                      onChange={(e) => setNewAchYear(parseInt(e.target.value) || new Date().getFullYear())}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Nomor Piagam / Sertifikat (Opsional)</label>
                  <input
                    type="text"
                    value={newAchCertNumber}
                    onChange={(e) => setNewAchCertNumber(e.target.value)}
                    placeholder="No. 142/KEMENAG/OSN/2026"
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white font-mono"
                  />
                </div>

                <div>
                  <ImageUploader
                    label="Foto Tropi / Piagam / Dokumentasi (Opsional)"
                    value={newAchImage}
                    onChange={(dataUrl) => setNewAchImage(dataUrl)}
                    aspectRatio="video"
                    helperText="Dokumentasi penyerahan piala atau sertifikat juara."
                    compressOptions={{
                      maxWidth: 1000,
                      maxHeight: 750,
                      quality: 0.85,
                    }}
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Uraian / Deskripsi Prestasi</label>
                  <textarea
                    rows={3}
                    value={newAchDesc}
                    onChange={(e) => setNewAchDesc(e.target.value)}
                    placeholder="Keterangan kompetisi, dewan juri, atau pembina..."
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-lg transition-colors shadow-xs cursor-pointer flex items-center justify-center gap-2"
                >
                  <Award className="w-3.5 h-3.5 text-[#E0BE74]" />
                  <span>Simpan Prestasi Santri &rarr;</span>
                </button>
              </form>
            </div>

            {/* List Prestasi (7 Cols) */}
            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center justify-between">
                <span>Daftar Prestasi Santri ({achievementList.length})</span>
                <span className="text-xs text-[#4B5565] font-sans font-normal">Tampil di Beranda & Kesiswaan</span>
              </h3>

              {achievementList.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-xl border border-[#E2E5EA] text-[#6B7280] text-xs">
                  Belum ada data prestasi yang dicatat.
                </div>
              ) : (
                <div className="space-y-3">
                  {achievementList.map((ach) => (
                    <div key={ach.id} className="p-4 bg-white rounded-xl border border-[#E2E5EA] flex items-start justify-between gap-4 shadow-2xs hover:border-[#B68D40] transition-colors">
                      <div className="flex items-start gap-3 flex-1">
                        {ach.imageUrl ? (
                          <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#F4F5F7] shrink-0 border border-[#E2E5EA]">
                            <img src={ach.imageUrl} alt={ach.title} className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-[#FEF7E6] text-[#8C6723] border border-[#E0BE74] flex items-center justify-center shrink-0">
                            <Award className="w-6 h-6" />
                          </div>
                        )}
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-bold text-[#8C6723] bg-[#FEF7E6] border border-[#E0BE74]/60 px-2 py-0.5 rounded">
                              Tingkat {ach.level}
                            </span>
                            <span className="text-[10px] text-[#4B5565] bg-[#F4F5F7] px-2 py-0.5 rounded">
                              {ach.category} · {ach.year}
                            </span>
                          </div>
                          <h4 className="font-bold text-xs sm:text-sm text-[#141923] leading-snug">
                            {ach.title}
                          </h4>
                          <p className="text-xs font-semibold text-[#13294B]">
                            Peraih: {ach.recipient}
                          </p>
                          <p className="text-xs text-[#4B5565] line-clamp-2">
                            {ach.description}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteAchievement(ach.id, ach.title)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded shrink-0 cursor-pointer"
                        title="Hapus prestasi"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: KELOLA DOWNLOAD CENTER */}
        {activeTab === 'download' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Form Tambah Download (5 Cols) */}
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
              <div className="border-b border-[#EFECE4] pb-2">
                <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center gap-2">
                  <Download className="w-4 h-4 text-[#13294B]" />
                  <span>Tambah Berkas Download Center Baru</span>
                </h3>
              </div>

              <form onSubmit={handleAddDownload} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Nama Dokumen / Berkas *</label>
                  <input
                    type="text"
                    required
                    value={newDlTitle}
                    onChange={(e) => setNewDlTitle(e.target.value)}
                    placeholder="Contoh: Formulir Pendaftaran SPMB 2027/2028 (Cetak)"
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Kategori</label>
                    <select
                      value={newDlCategory}
                      onChange={(e) => setNewDlCategory(e.target.value as any)}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    >
                      <option value="Brosur">Brosur</option>
                      <option value="Formulir">Formulir</option>
                      <option value="Kalender">Kalender</option>
                      <option value="Modul">Modul</option>
                      <option value="Surat Edaran">Surat Edaran</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Format File</label>
                    <select
                      value={newDlFormat}
                      onChange={(e) => setNewDlFormat(e.target.value)}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    >
                      <option value="PDF">PDF</option>
                      <option value="DOCX">DOCX</option>
                      <option value="XLSX">XLSX</option>
                      <option value="ZIP">ZIP</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Ukuran File</label>
                    <input
                      type="text"
                      value={newDlSize}
                      onChange={(e) => setNewDlSize(e.target.value)}
                      placeholder="Contoh: 1.5 MB"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Keterangan / Deskripsi Berkas</label>
                  <textarea
                    rows={3}
                    value={newDlDesc}
                    onChange={(e) => setNewDlDesc(e.target.value)}
                    placeholder="Uraikan isi dokumen unduhan..."
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-lg transition-colors shadow-xs cursor-pointer flex items-center justify-center gap-2"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Terbitkan Dokumen Unduhan &rarr;</span>
                </button>
              </form>
            </div>

            {/* List Download Center (7 Cols) */}
            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center justify-between">
                <span>Daftar Dokumen Unduhan ({downloadList.length})</span>
                <span className="text-xs text-[#4B5565] font-sans font-normal">Tampil di Halaman Download Center</span>
              </h3>

              {downloadList.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-xl border border-[#E2E5EA] text-[#6B7280] text-xs">
                  Belum ada berkas unduhan yang diterbitkan.
                </div>
              ) : (
                <div className="space-y-3">
                  {downloadList.map((dl) => (
                    <div key={dl.id} className="p-4 bg-white rounded-xl border border-[#E2E5EA] flex items-start justify-between gap-4 shadow-2xs hover:border-[#13294B]/40 transition-colors">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="w-10 h-10 rounded-lg bg-[#EBF0F7] text-[#13294B] flex items-center justify-center font-bold text-xs shrink-0 font-mono">
                          {dl.fileFormat || 'PDF'}
                        </div>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-bold text-[#13294B] bg-[#EBF0F7] px-2 py-0.5 rounded border border-[#D4DFEE]">
                              {dl.category}
                            </span>
                            <span className="text-[11px] text-[#6B7280]">
                              {dl.fileSize} · {dl.date}
                            </span>
                            <span className="text-[10px] text-[#4B5565] bg-[#F4F5F7] px-1.5 py-0.5 rounded">
                              Diunduh {dl.downloadCount || 0}x
                            </span>
                          </div>
                          <h4 className="font-bold text-xs sm:text-sm text-[#141923] leading-snug">
                            {dl.title}
                          </h4>
                          <p className="text-xs text-[#4B5565] line-clamp-1">
                            {dl.description}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteDownload(dl.id, dl.title)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded shrink-0 cursor-pointer"
                        title="Hapus berkas"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: KELOLA TANYA JAWAB (FAQ) */}
        {activeTab === 'faq' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Form Tambah FAQ (5 Cols) */}
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
              <div className="border-b border-[#EFECE4] pb-2">
                <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#13294B]" />
                  <span>Tambah Tanya Jawab (FAQ) Baru</span>
                </h3>
              </div>

              <form onSubmit={handleAddFAQ} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Pertanyaan (Question) *</label>
                  <input
                    type="text"
                    required
                    value={newFaqQuestion}
                    onChange={(e) => setNewFaqQuestion(e.target.value)}
                    placeholder="Contoh: Apakah MA Az Zahrah menyediakan asrama santri?"
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Kategori FAQ *</label>
                  <select
                    value={newFaqCategory}
                    onChange={(e) => setNewFaqCategory(e.target.value as FAQItem['category'])}
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  >
                    <option value="Pendaftaran">Pendaftaran (SPMB)</option>
                    <option value="Kurikulum">Kurikulum &amp; Akademik</option>
                    <option value="Biaya">Biaya &amp; Beasiswa</option>
                    <option value="Fasilitas & Asrama">Fasilitas &amp; Asrama</option>
                    <option value="Umum">Umum</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Jawaban Lengkap (Answer) *</label>
                  <textarea
                    rows={6}
                    required
                    value={newFaqAnswer}
                    onChange={(e) => setNewFaqAnswer(e.target.value)}
                    placeholder="Tuliskan jawaban penjelasan secara ramah dan informatif..."
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-lg transition-colors shadow-xs cursor-pointer flex items-center justify-center gap-2"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Publikasikan Tanya Jawab &rarr;</span>
                </button>
              </form>
            </div>

            {/* List FAQ (7 Cols) */}
            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center justify-between">
                <span>Daftar Tanya Jawab FAQ ({faqList.length})</span>
                <span className="text-xs text-[#4B5565] font-sans font-normal">Tampil di Halaman Bantuan FAQ</span>
              </h3>

              {faqList.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-xl border border-[#E2E5EA] text-[#6B7280] text-xs">
                  Belum ada pertanyaan & jawaban yang diterbitkan.
                </div>
              ) : (
                <div className="space-y-3">
                  {faqList.map((faq) => (
                    <div key={faq.id} className="p-4 bg-white rounded-xl border border-[#E2E5EA] flex items-start justify-between gap-4 shadow-2xs hover:border-[#13294B]/40 transition-colors">
                      <div className="space-y-1.5 flex-1">
                        <span className="text-[10px] font-bold text-[#13294B] bg-[#EBF0F7] px-2 py-0.5 rounded border border-[#D4DFEE]">
                          {faq.category}
                        </span>
                        <h4 className="font-bold text-xs sm:text-sm text-[#141923] leading-snug">
                          {faq.question}
                        </h4>
                        <p className="text-xs text-[#4B5565] leading-relaxed whitespace-pre-line pt-0.5">
                          {faq.answer}
                        </p>
                      </div>

                      <button
                        onClick={() => handleDeleteFAQ(faq.id, faq.question)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded shrink-0 cursor-pointer"
                        title="Hapus FAQ"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: KELOLA FASILITAS MADRASAH */}
        {activeTab === 'fasilitas' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Form Tambah Fasilitas (5 Cols) */}
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
              <div className="border-b border-[#EFECE4] pb-2">
                <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center gap-2">
                  <School className="w-4 h-4 text-[#13294B]" />
                  <span>Tambah Fasilitas Madrasah Baru</span>
                </h3>
                <p className="text-[#4B5565] text-xs mt-0.5">
                  Fasilitas akan langsung tampil di halaman Fasilitas madrasah bagi pengunjung.
                </p>
              </div>

              <form onSubmit={handleAddFacility} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Nama Fasilitas *</label>
                  <input
                    type="text"
                    required
                    value={newFacName}
                    onChange={(e) => setNewFacName(e.target.value)}
                    placeholder="Contoh: Laboratorium Digital Hub & Robotika"
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Kategori Fasilitas</label>
                    <select
                      value={newFacCategory}
                      onChange={(e) => setNewFacCategory(e.target.value as any)}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    >
                      <option value="Akademik">Akademik & Riset</option>
                      <option value="Ibadah">Sarana Ibadah & Ma'had</option>
                      <option value="Olahraga">Olahraga & Kebugaran</option>
                      <option value="Penunjang">Sarana Penunjang</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Kapasitas</label>
                    <input
                      type="text"
                      value={newFacCapacity}
                      onChange={(e) => setNewFacCapacity(e.target.value)}
                      placeholder="Contoh: 40 Unit PC / 100 Siswa"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Fitur & Fasilitas Unggulan (Pisahkan Koma)</label>
                  <input
                    type="text"
                    value={newFacFeatures}
                    onChange={(e) => setNewFacFeatures(e.target.value)}
                    placeholder="Contoh: Full AC, Proyektor 4K, WiFi 100 Mbps, Audio Terpadu"
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Deskripsi Lengkap *</label>
                  <textarea
                    rows={4}
                    required
                    value={newFacDesc}
                    onChange={(e) => setNewFacDesc(e.target.value)}
                    placeholder="Jelaskan sarana dan kegunaan fasilitas ini untuk civitas akademika..."
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <div>
                  <ImageUploader
                    label="Foto Fasilitas"
                    value={newFacImage}
                    onChange={(url) => setNewFacImage(url)}
                    onReset={() => setNewFacImage('')}
                    aspectRatio="video"
                    helperText="Foto lanskap ruang/gedung fasilitas resolusi jernih."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-lg transition-colors shadow-xs cursor-pointer flex items-center justify-center gap-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambahkan Fasilitas Madrasah &rarr;</span>
                </button>
              </form>
            </div>

            {/* List Fasilitas (7 Cols) */}
            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center justify-between">
                <span>Daftar Fasilitas Madrasah ({facilitiesList.length})</span>
                <span className="text-xs text-[#4B5565] font-sans font-normal">Tampil di Halaman Fasilitas</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {facilitiesList.map((fac) => (
                  <div
                    key={fac.id}
                    className="bg-white rounded-xl border border-[#E2E5EA] overflow-hidden shadow-2xs group flex flex-col justify-between"
                  >
                    <div className="relative aspect-video bg-[#F4F5F7] overflow-hidden">
                      <img
                        src={fac.imageUrl}
                        alt={fac.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-[#13294B]/90 text-white backdrop-blur-xs">
                        {fac.category}
                      </span>
                      <button
                        onClick={() => handleDeleteFacility(fac.id, fac.name)}
                        className="absolute top-2 right-2 p-1.5 bg-red-600 hover:bg-red-700 text-white rounded shadow cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Hapus fasilitas"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-sm text-[#141923]">{fac.name}</h4>
                        {fac.capacity && (
                          <span className="text-[11px] text-[#13294B] font-medium block mt-0.5">
                            {fac.capacity}
                          </span>
                        )}
                        <p className="text-xs text-[#4B5565] line-clamp-2 mt-1">{fac.description}</p>
                      </div>
                      {fac.features && fac.features.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-2 border-t border-[#EFECE4]">
                          {fac.features.map((feat, idx) => (
                            <span key={idx} className="text-[9px] px-1.5 py-0.5 bg-[#F4F5F7] text-[#4B5565] rounded">
                              {feat}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: KELOLA TESTIMONI SANTRI, WALI & ALUMNI */}
        {activeTab === 'testimoni' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Form Tambah Testimoni (5 Cols) */}
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
              <div className="border-b border-[#EFECE4] pb-2">
                <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center gap-2">
                  <MessageSquareQuote className="w-4 h-4 text-[#13294B]" />
                  <span>Tambah Testimoni Baru</span>
                </h3>
                <p className="text-[#4B5565] text-xs mt-0.5">
                  Testimoni tampil di Beranda madrasah untuk memberikan bukti mutu pendidikan.
                </p>
              </div>

              <form onSubmit={handleAddTestimonial} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Nama Lengkap *</label>
                  <input
                    type="text"
                    required
                    value={newTestName}
                    onChange={(e) => setNewTestName(e.target.value)}
                    placeholder="Contoh: dr. Naufal Azizi, S.Ked"
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Peran / Status</label>
                    <select
                      value={newTestRole}
                      onChange={(e) => setNewTestRole(e.target.value as any)}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    >
                      <option value="Alumni">Alumni</option>
                      <option value="Orang Tua">Orang Tua / Wali Murid</option>
                      <option value="Siswa">Siswa Aktif</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Tahun / Angkatan / Kelas</label>
                    <input
                      type="text"
                      value={newTestYear}
                      onChange={(e) => setNewTestYear(e.target.value)}
                      placeholder="Contoh: Alumni 2021 / Kelas XI MIPA"
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Keterangan Detail (Profesi/Jurusan/Prestasi)</label>
                  <input
                    type="text"
                    value={newTestDetail}
                    onChange={(e) => setNewTestDetail(e.target.value)}
                    placeholder="Contoh: Dokter Muda FK UNAIR · Hafidz 10 Juz"
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Isi Kutipan Testimoni *</label>
                  <textarea
                    rows={4}
                    required
                    value={newTestQuote}
                    onChange={(e) => setNewTestQuote(e.target.value)}
                    placeholder="Tuliskan pengalaman belajar, bimbingan ustadz/ustadzah, atau kesan tentang MA Az Zahrah..."
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <div>
                  <ImageUploader
                    label="Foto Profil (Opsional)"
                    value={newTestPhoto}
                    onChange={(url) => setNewTestPhoto(url)}
                    onReset={() => setNewTestPhoto('')}
                    aspectRatio="square"
                    helperText="Foto profil kotak/lingkaran pemberi testimoni."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-lg transition-colors shadow-xs cursor-pointer flex items-center justify-center gap-2"
                >
                  <MessageSquareQuote className="w-3.5 h-3.5" />
                  <span>Publikasikan Testimoni &rarr;</span>
                </button>
              </form>
            </div>

            {/* List Testimoni (7 Cols) */}
            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-editorial text-lg font-bold text-[#141923] flex items-center justify-between">
                <span>Daftar Testimoni ({testimonialList.length})</span>
                <span className="text-xs text-[#4B5565] font-sans font-normal">Tampil di Beranda</span>
              </h3>

              <div className="space-y-3">
                {testimonialList.map((test) => (
                  <div
                    key={test.id}
                    className="p-4 bg-white rounded-xl border border-[#E2E5EA] shadow-2xs flex items-start justify-between gap-4 group"
                  >
                    <div className="flex items-start gap-3">
                      {test.photoUrl ? (
                        <img
                          src={test.photoUrl}
                          alt={test.name}
                          className="w-12 h-12 rounded-full object-cover border border-[#E2E5EA] shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-[#EBF0F7] text-[#13294B] flex items-center justify-center font-bold text-sm shrink-0">
                          {test.name.substring(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-xs text-[#141923]">{test.name}</h4>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#EBF0F7] text-[#13294B] border border-[#D4DFEE]">
                            {test.role}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#4B5565]">{test.detail || test.year}</p>
                        <p className="text-xs text-[#141923] italic pt-1 leading-relaxed">
                          "{test.quote}"
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteTestimonial(test.id, test.name)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded shrink-0 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Hapus testimoni"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: PENGATURAN IDENTITAS SEKOLAH, LEGALITAS, KONTAK & METRIK */}
        {activeTab === 'pengaturan' && (
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E2E5EA] shadow-xs max-w-4xl space-y-8">
            <div className="border-b border-[#EFECE4] pb-4">
              <div className="flex items-center gap-2 text-[#13294B] text-xs font-semibold uppercase tracking-wider">
                <Settings className="w-4 h-4 text-[#B68D40]" />
                <span>Pusat Kendali Data Terpadu</span>
              </div>
              <h3 className="font-editorial text-2xl font-bold text-[#141923] mt-1">
                Identitas Sekolah, NPSN, Email & Konfigurasi Web
              </h3>
              <p className="text-xs text-[#4B5565] mt-1">
                Kelola seluruh data pokok institusi (NPSN, NSM, Email, Legalitas, Visi-Misi, Kontak, Jam Layanan TU, Statistik Beranda, dan Kata Sandi Portal).
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-8 text-xs">
              
              {/* 1. LOGO WEBSITE */}
              <div className="p-4 sm:p-5 bg-[#F8FAFC] rounded-xl border border-[#E2E5EA] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#B68D40]" />
                    <span className="font-bold text-[#141923] text-xs">Logo / Lambang Resmi Madrasah</span>
                  </div>
                  <span className="text-[11px] text-[#6B7280]">Tampil di Navbar & Footer</span>
                </div>
                <ImageUploader
                  label="Upload / Ganti Logo Website"
                  value={resolveAssetUrl(schoolSettings.logoUrl, DEFAULT_ASSETS.logo)}
                  onChange={(dataUrl) => setSchoolSettings({ ...schoolSettings, logoUrl: dataUrl })}
                  onReset={() => setSchoolSettings({ ...schoolSettings, logoUrl: INITIAL_SETTINGS.logoUrl || DEFAULT_ASSETS.logo })}
                  aspectRatio="square"
                  helperText="Format PNG transparan atau SVG direkomendasikan."
                  compressOptions={{
                    maxWidth: 600,
                    maxHeight: 600,
                    quality: 0.9,
                    preserveTransparency: true,
                  }}
                />
              </div>

              {/* 2. IDENTITAS POKOK & DATA LEGALITAS (NPSN, NSM, AKREDITASI, DLL) */}
              <div className="p-4 sm:p-5 bg-[#EBF0F7]/45 rounded-xl border border-[#D4DFEE] space-y-4">
                <div className="flex items-center justify-between border-b border-[#D4DFEE] pb-2">
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-[#13294B]" />
                    <h4 className="font-bold text-[#141923] text-xs">
                      Identitas Pokok & Legalitas Resmi (Kemenag & Kemendikbud)
                    </h4>
                  </div>
                  <span className="text-[10px] text-[#13294B] font-semibold bg-[#EBF0F7] border border-[#D4DFEE] px-2.5 py-0.5 rounded-full">
                    Data Pokok Pendidikan
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Nama Resmi Sekolah / Madrasah *</label>
                    <input
                      type="text"
                      required
                      value={schoolSettings.schoolName}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, schoolName: e.target.value })}
                      placeholder="MA AZ ZAHRAH KOTA PASURUAN"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Singkatan / Nama Populer *</label>
                    <input
                      type="text"
                      required
                      value={schoolSettings.shortName}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, shortName: e.target.value })}
                      placeholder="MA Az Zahrah"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="font-semibold text-[#13294B] block mb-1">
                      NPSN (Nomor Pokok Sekolah Nasional) *
                    </label>
                    <input
                      type="text"
                      required
                      value={schoolSettings.npsn}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, npsn: e.target.value })}
                      placeholder="20584912"
                      className="w-full p-2.5 bg-white border border-[#D4DFEE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono font-bold text-[#141923]"
                    />
                    <p className="text-[10px] text-[#6B7280] mt-0.5">Tampil di Data Pokok, Footer & Profil.</p>
                  </div>

                  <div>
                    <label className="font-semibold text-[#13294B] block mb-1">
                      NSM (Nomor Statistik Madrasah) *
                    </label>
                    <input
                      type="text"
                      required
                      value={schoolSettings.nsm}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, nsm: e.target.value })}
                      placeholder="131235750009"
                      className="w-full p-2.5 bg-white border border-[#D4DFEE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono font-bold text-[#141923]"
                    />
                    <p className="text-[10px] text-[#6B7280] mt-0.5">Kemenag EMIS / Simpatika resmi.</p>
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Status Akreditasi *</label>
                    <input
                      type="text"
                      required
                      value={schoolSettings.accreditation}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, accreditation: e.target.value })}
                      placeholder="Terakreditasi A (Unggul)"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Penyelenggara / Nama Yayasan</label>
                    <input
                      type="text"
                      value={schoolSettings.foundationName || ''}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, foundationName: e.target.value })}
                      placeholder="Yayasan Pendidikan Islam Az Zahrah"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">SK Izin Operasional Kemenag</label>
                    <input
                      type="text"
                      value={schoolSettings.operationalPermit || ''}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, operationalPermit: e.target.value })}
                      placeholder="Kd.13.34/4/PP.00.6/124/2008"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono text-[11px]"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Kantor Kemenag Wilayah</label>
                    <input
                      type="text"
                      value={schoolSettings.kemenagRegion || ''}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, kemenagRegion: e.target.value })}
                      placeholder="Kantor Kementerian Agama Kota Pasuruan"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Jenjang Pendidikan</label>
                  <input
                    type="text"
                    value={schoolSettings.educationLevel || ''}
                    onChange={(e) => setSchoolSettings({ ...schoolSettings, educationLevel: e.target.value })}
                    placeholder="Madrasah Aliyah (Setara SMA)"
                    className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                  />
                </div>
              </div>

              {/* 3. KONTAK RESMI & ALAMAT MADRASAH */}
              <div className="p-4 sm:p-5 bg-[#F8FAFC] rounded-xl border border-[#E2E5EA] space-y-4">
                <div className="flex items-center justify-between border-b border-[#EFECE4] pb-2">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#13294B]" />
                    <h4 className="font-bold text-[#141923] text-xs">
                      Kontak Resmi, Email & Alamat Madrasah
                    </h4>
                  </div>
                  <span className="text-[10px] text-[#13294B] font-semibold bg-[#EBF0F7] border border-[#D4DFEE] px-2.5 py-0.5 rounded-full">
                    Kanal Pengunjung
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="font-semibold text-[#13294B] block mb-1">
                      Surat Elektronik (Email Resmi) *
                    </label>
                    <input
                      type="email"
                      required
                      value={schoolSettings.email}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, email: e.target.value })}
                      placeholder="pcipnuippnukotapasuruan@gmail.com"
                      className="w-full p-2.5 bg-white border border-[#D4DFEE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono text-[#141923]"
                    />
                    <p className="text-[10px] text-[#6B7280] mt-0.5">Tampil di Bar Atas, Kontak & Footer.</p>
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Nomor Telepon Kantor / Fax *</label>
                    <input
                      type="text"
                      required
                      value={schoolSettings.phone}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, phone: e.target.value })}
                      placeholder="(0343) 425678"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">WhatsApp Panitia / Hotline SPMB *</label>
                    <input
                      type="text"
                      required
                      value={schoolSettings.whatsapp}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, whatsapp: e.target.value })}
                      placeholder="6281234567890"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono"
                    />
                    <p className="text-[10px] text-[#6B7280] mt-0.5">Gunakan format kode negara (misal: 628...)</p>
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Alamat Gedung Madrasah Terpadu *</label>
                  <input
                    type="text"
                    required
                    value={schoolSettings.address}
                    onChange={(e) => setSchoolSettings({ ...schoolSettings, address: e.target.value })}
                    placeholder="Jl. Gatot Subroto Petahunan Gadingrejo"
                    className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Kota / Kabupaten *</label>
                    <input
                      type="text"
                      required
                      value={schoolSettings.city}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, city: e.target.value })}
                      placeholder="Kota Pasuruan"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Provinsi *</label>
                    <input
                      type="text"
                      required
                      value={schoolSettings.province}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, province: e.target.value })}
                      placeholder="Jawa Timur"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Kode Pos *</label>
                    <input
                      type="text"
                      required
                      value={schoolSettings.postalCode}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, postalCode: e.target.value })}
                      placeholder="67134"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-4 pt-3 border-t border-[#EFECE4]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <label className="font-bold text-[#141923] text-xs block">
                        Pengaturan Titik Peta Google Maps & Koordinat GPS
                      </label>
                      <p className="text-[11px] text-[#4B5565]">
                        Tempelkan link Google Maps atau ketikkan koordinat titik madrasah agar pin lokasi di website pengunjung akurat 100%.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSchoolSettings({
                          ...schoolSettings,
                          mapsUrl: 'https://maps.app.goo.gl/6tBigJgVRPKXQboc6',
                          latitude: -7.649545781333972,
                          longitude: 112.88595540463962,
                          mapsDirectionNotes: 'Gedung MA Az Zahrah terletak strategis di Jl. Gatot Subroto Petahunan, Kec. Gadingrejo, Kota Pasuruan. Akses mudah dari pusat kota dan jalur pantura.'
                        });
                        showToast('Titik koordinat resmi MA Az Zahrah diterapkan!');
                      }}
                      className="px-3 py-1.5 bg-[#EBF0F7] hover:bg-[#DCE6F3] text-[#13294B] text-[11px] font-semibold rounded-lg border border-[#D4DFEE] transition-colors cursor-pointer shrink-0"
                    >
                      Gunakan Titik Resmi MA Az Zahrah
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-12">
                      <label className="font-semibold text-[#141923] block mb-1">
                        Tautan Google Maps / Share Link / Kode Embed *
                      </label>
                      <input
                        type="text"
                        value={schoolSettings.mapsUrl || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          const extracted = extractCoordinatesFromInput(val);
                          if (extracted) {
                            setSchoolSettings({
                              ...schoolSettings,
                              mapsUrl: val,
                              latitude: extracted.lat,
                              longitude: extracted.lng
                            });
                          } else {
                            setSchoolSettings({
                              ...schoolSettings,
                              mapsUrl: val
                            });
                          }
                        }}
                        placeholder="Contoh: https://maps.app.goo.gl/... atau https://www.google.com/maps/@-7.653600,112.898800,17z"
                        className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono text-[11px]"
                      />
                      <p className="text-[10px] text-[#6B7280] mt-1">
                        Sistem otomatis mendeteksi titik koordinat saat Anda menempelkan URL Google Maps.
                      </p>
                    </div>

                    <div className="sm:col-span-6">
                      <label className="font-semibold text-[#141923] block mb-1">
                        Garis Lintang (Latitude / Lintang Selatan)
                      </label>
                      <input
                        type="text"
                        value={schoolSettings.latitude !== undefined ? String(schoolSettings.latitude) : ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          const parsed = parseFloat(val);
                          setSchoolSettings({
                            ...schoolSettings,
                            latitude: isNaN(parsed) ? val : parsed
                          });
                        }}
                        placeholder="Contoh: -7.653600"
                        className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono text-[11px]"
                      />
                    </div>

                    <div className="sm:col-span-6">
                      <label className="font-semibold text-[#141923] block mb-1">
                        Garis Bujur (Longitude / Bujur Timur)
                      </label>
                      <input
                        type="text"
                        value={schoolSettings.longitude !== undefined ? String(schoolSettings.longitude) : ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          const parsed = parseFloat(val);
                          setSchoolSettings({
                            ...schoolSettings,
                            longitude: isNaN(parsed) ? val : parsed
                          });
                        }}
                        placeholder="Contoh: 112.898800"
                        className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono text-[11px]"
                      />
                    </div>

                    <div className="sm:col-span-12">
                      <label className="font-semibold text-[#141923] block mb-1">
                        Patokan Arah / Petunjuk Lokasi Tambahan
                      </label>
                      <input
                        type="text"
                        value={schoolSettings.mapsDirectionNotes || ''}
                        onChange={(e) => setSchoolSettings({ ...schoolSettings, mapsDirectionNotes: e.target.value })}
                        placeholder="Contoh: Dekat pertigaan jalan arteri Gadingrejo arah Pelabuhan Pasuruan..."
                        className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                      />
                    </div>
                  </div>

                  {/* LIVE PRATINJAU PETA LANGSUNG DI PORTAL ADMIN */}
                  <div className="pt-3 border-t border-[#EFECE4] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#141923] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#13294B]" />
                        <span>Pratinjau Live Peta Wilayah Madrasah (Tampilan Pengunjung)</span>
                      </span>
                      <span className="text-[10px] text-[#13294B] bg-[#EBF0F7] px-2 py-0.5 rounded border border-[#D4DFEE] font-semibold">
                        Interaktif Real-time
                      </span>
                    </div>

                    <div className="rounded-xl overflow-hidden border border-[#E2E5EA] shadow-inner bg-[#F4F5F7]">
                      <MapEmbed
                        mapsUrl={schoolSettings.mapsUrl}
                        latitude={schoolSettings.latitude}
                        longitude={schoolSettings.longitude}
                        address={`${schoolSettings.address}, ${schoolSettings.city}, ${schoolSettings.province}`}
                        schoolName={schoolSettings.schoolName}
                        directionNotes={schoolSettings.mapsDirectionNotes}
                        height={280}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. KEPEMIMPINAN MADRASAH */}
              <div className="p-4 sm:p-5 bg-[#F8FAFC] rounded-xl border border-[#E2E5EA] space-y-4">
                <div className="flex items-center gap-2 border-b border-[#EFECE4] pb-2">
                  <Users className="w-4 h-4 text-[#13294B]" />
                  <h4 className="font-bold text-[#141923] text-xs">
                    Kepemimpinan Madrasah (Kepala Madrasah)
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Nama Kepala Madrasah *</label>
                    <input
                      type="text"
                      required
                      value={schoolSettings.headmasterName}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, headmasterName: e.target.value })}
                      placeholder="Dr. H. Ahmad Fauzi, M.Pd.I"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Gelar & Jabatan Lengkap *</label>
                    <input
                      type="text"
                      required
                      value={schoolSettings.headmasterTitle}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, headmasterTitle: e.target.value })}
                      placeholder="Kepala Madrasah Aliyah Az Zahrah Kota Pasuruan"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">NIP Kepala Madrasah</label>
                    <input
                      type="text"
                      value={schoolSettings.headmasterNip || ''}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, headmasterNip: e.target.value })}
                      placeholder="19780512 200501 1 003"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Teks Sambutan Resmi Kepala Madrasah</label>
                  <textarea
                    rows={4}
                    value={schoolSettings.greetingText}
                    onChange={(e) => setSchoolSettings({ ...schoolSettings, greetingText: e.target.value })}
                    className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] leading-relaxed"
                  />
                </div>
              </div>

              {/* 5. VISI & MISI MADRASAH */}
              <div className="p-4 sm:p-5 bg-[#FEF7E6]/55 rounded-xl border border-[#B68D40]/35 space-y-4">
                <div className="flex items-center gap-2 border-b border-[#B68D40]/25 pb-2">
                  <Compass className="w-4 h-4 text-[#8C6723]" />
                  <h4 className="font-bold text-[#141923] text-xs">
                    Visi & Misi Madrasah (Tampil di Halaman Profil)
                  </h4>
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Visi Institusi</label>
                  <textarea
                    rows={2}
                    value={schoolSettings.visionText || ''}
                    onChange={(e) => setSchoolSettings({ ...schoolSettings, visionText: e.target.value })}
                    placeholder="Terwujudnya Generasi Ulil Albab yang Unggul dalam Imtaq dan Iptek..."
                    className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">
                    Misi Madrasah (Satu Poin per Baris)
                  </label>
                  <textarea
                    rows={6}
                    value={schoolSettings.missionText || ''}
                    onChange={(e) => setSchoolSettings({ ...schoolSettings, missionText: e.target.value })}
                    placeholder="Tuliskan setiap butir misi pada baris baru..."
                    className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono text-[11px] leading-relaxed"
                  />
                  <p className="text-[10px] text-[#6B7280] mt-1">
                    Poin akan otomatis dinomori secara berurutan di Halaman Profil pengunjung.
                  </p>
                </div>
              </div>

              {/* 6. DATA STATISTIK & METRIK CAPAIAN (BERANDA & PROFIL) */}
              <div className="p-4 sm:p-5 bg-[#F8FAFC] rounded-xl border border-[#E2E5EA] space-y-4">
                <div className="flex items-center justify-between border-b border-[#EFECE4] pb-2">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#13294B]" />
                    <h4 className="font-bold text-[#141923] text-xs">
                      Data Statistik Madrasah (Angka Animasi di Beranda)
                    </h4>
                  </div>
                  <span className="text-[10px] text-[#4B5565] font-semibold bg-[#F4F5F7] border border-[#E2E5EA] px-2.5 py-0.5 rounded-full">
                    Metrik Dinamis
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Siswa / Santri Aktif</label>
                    <input
                      type="number"
                      value={schoolSettings.totalStudents || 480}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, totalStudents: Number(e.target.value) })}
                      placeholder="480"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Dewan Guru (S2/S3)</label>
                    <input
                      type="number"
                      value={schoolSettings.totalTeachers || 36}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, totalTeachers: Number(e.target.value) })}
                      placeholder="36"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Prestasi Terukir</label>
                    <input
                      type="number"
                      value={schoolSettings.totalAchievements || 42}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, totalAchievements: Number(e.target.value) })}
                      placeholder="42"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Rombel / Kelas</label>
                    <input
                      type="number"
                      value={schoolSettings.totalClasses || 12}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, totalClasses: Number(e.target.value) })}
                      placeholder="12"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* 7. JAM LAYANAN TATA USAHA (TU) */}
              <div className="p-4 sm:p-5 bg-[#F8FAFC] rounded-xl border border-[#E2E5EA] space-y-4">
                <div className="flex items-center gap-2 border-b border-[#EFECE4] pb-2">
                  <Clock className="w-4 h-4 text-[#13294B]" />
                  <h4 className="font-bold text-[#141923] text-xs">
                    Jam Pelayanan Kantor Tata Usaha (TU)
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Senin – Kamis</label>
                    <input
                      type="text"
                      value={schoolSettings.officeHoursWeekdays || ''}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, officeHoursWeekdays: e.target.value })}
                      placeholder="Senin – Kamis: 07.00 – 15.30 WIB"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Jumat</label>
                    <input
                      type="text"
                      value={schoolSettings.officeHoursFriday || ''}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, officeHoursFriday: e.target.value })}
                      placeholder="Jumat: 07.00 – 11.00 WIB"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Sabtu</label>
                    <input
                      type="text"
                      value={schoolSettings.officeHoursSaturday || ''}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, officeHoursSaturday: e.target.value })}
                      placeholder="Sabtu: 07.30 – 14.00 WIB"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Hari Libur / Ahad</label>
                    <input
                      type="text"
                      value={schoolSettings.officeHoursHoliday || ''}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, officeHoursHoliday: e.target.value })}
                      placeholder="Ahad / Hari Besar: Libur"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                    />
                  </div>
                </div>
              </div>

              {/* 8. KONFIGURASI SPMB & PENGUMUMAN BAR ATAS */}
              <div className="p-4 sm:p-5 bg-[#F8FAFC] rounded-xl border border-[#E2E5EA] space-y-4">
                <div className="flex items-center gap-2 border-b border-[#EFECE4] pb-2">
                  <Sparkles className="w-4 h-4 text-[#B68D40]" />
                  <h4 className="font-bold text-[#141923] text-xs">
                    Konfigurasi SPMB & Teks Pengumuman Bar Atas
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Tahun Akademik SPMB</label>
                    <input
                      type="text"
                      value={schoolSettings.spmbYear}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, spmbYear: e.target.value })}
                      placeholder="2027/2028"
                      className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono"
                    />
                  </div>

                  <div className="pt-2 sm:pt-4">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={schoolSettings.spmbOpen}
                        onChange={(e) => setSchoolSettings({ ...schoolSettings, spmbOpen: e.target.checked })}
                        className="w-5 h-5 accent-[#13294B] rounded cursor-pointer"
                      />
                      <div>
                        <span className="font-bold text-[#141923] block text-xs">Pendaftaran SPMB Online Dibuka</span>
                        <span className="text-[11px] text-[#4B5565]">
                          {schoolSettings.spmbOpen ? 'Status: Buka (Pengunjung dapat mengisi formulir)' : 'Status: Ditutup'}
                        </span>
                      </div>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">
                    Teks Pengumuman Berjalan (Top Announcement Bar)
                  </label>
                  <input
                    type="text"
                    value={schoolSettings.topBarAnnouncementText || ''}
                    onChange={(e) => setSchoolSettings({ ...schoolSettings, topBarAnnouncementText: e.target.value })}
                    placeholder="Gelombang 1 Jalur Prestasi & Tahfidz Resmi Dibuka!"
                    className="w-full p-2.5 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B]"
                  />
                </div>
              </div>

              {/* 9. MEDIA SOSIAL & TAUTAN EKSTERNAL */}
              <div className="p-4 sm:p-5 bg-[#EBF0F7]/45 rounded-xl border border-[#D4DFEE] space-y-4">
                <div className="flex items-center justify-between border-b border-[#D4DFEE] pb-2">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#13294B]" />
                    <h4 className="font-bold text-[#141923] text-xs">
                      Media Sosial, Website Pelayanan (SAHABAT AZ ZAHRAH) & Blogspot.com
                    </h4>
                  </div>
                  <span className="text-[10px] text-[#13294B] font-semibold bg-[#EBF0F7] border border-[#D4DFEE] px-2.5 py-0.5 rounded-full">
                    Tautan Publik
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-medium text-[#141923] block mb-1 text-[11px]">Instagram</label>
                    <input
                      type="text"
                      value={schoolSettings.instagram}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, instagram: e.target.value })}
                      placeholder="https://instagram.com/..."
                      className="w-full p-2 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-1 focus:ring-[#13294B] text-[11px]"
                    />
                  </div>
                  <div>
                    <label className="font-medium text-[#141923] block mb-1 text-[11px]">Facebook</label>
                    <input
                      type="text"
                      value={schoolSettings.facebook}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, facebook: e.target.value })}
                      placeholder="https://facebook.com/..."
                      className="w-full p-2 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-1 focus:ring-[#13294B] text-[11px]"
                    />
                  </div>
                  <div>
                    <label className="font-medium text-[#141923] block mb-1 text-[11px]">YouTube</label>
                    <input
                      type="text"
                      value={schoolSettings.youtube}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, youtube: e.target.value })}
                      placeholder="https://youtube.com/..."
                      className="w-full p-2 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-1 focus:ring-[#13294B] text-[11px]"
                    />
                  </div>
                </div>

                {/* Integrasi Website Pelayanan SAHABAT AZ ZAHRAH (Nama & Link Bisa Diedit) */}
                <div className="p-3.5 bg-white rounded-xl border border-[#D4DFEE] space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-md bg-[#13294B] text-[#E0BE74] flex items-center justify-center shrink-0">
                        <HeartHandshake className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className="font-bold text-[#141923] text-xs block">
                          Website Pelayanan: {schoolSettings.serviceWebsiteName || 'SAHABAT AZ ZAHRAH'}
                        </span>
                        <span className="text-[10px] text-[#4B5565]">
                          Portal pelayanan publik, pengaduan, dan bantuan madrasah (Nama & Link dapat diedit bebas)
                        </span>
                      </div>
                    </div>
                    {schoolSettings.serviceWebsiteUrl && (
                      <a
                        href={schoolSettings.serviceWebsiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#13294B] hover:text-[#0B1B34] font-semibold text-[10px] flex items-center gap-1 bg-[#F8FAFC] px-2.5 py-1 rounded-md border border-[#E2E5EA] hover:bg-[#F4F5F7] transition-all shrink-0"
                      >
                        <span>Uji Buka Layanan</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-medium text-[#141923] block mb-1 text-[11px]">
                        Nama Website Pelayanan:
                      </label>
                      <input
                        type="text"
                        value={schoolSettings.serviceWebsiteName ?? 'SAHABAT AZ ZAHRAH'}
                        onChange={(e) => setSchoolSettings({ ...schoolSettings, serviceWebsiteName: e.target.value })}
                        placeholder="Contoh: SAHABAT AZ ZAHRAH"
                        className="w-full p-2 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#13294B] focus:bg-white text-[11px] font-semibold text-[#13294B]"
                      />
                      <p className="text-[10px] text-[#6B7280] mt-1">
                        Nama tombol/menu layanan yang ditampilkan kepada publik di footer, kontak, dan navigasi.
                      </p>
                    </div>

                    <div>
                      <label className="font-medium text-[#141923] block mb-1 text-[11px]">
                        Tautan / URL Website Pelayanan:
                      </label>
                      <input
                        type="text"
                        value={schoolSettings.serviceWebsiteUrl ?? 'https://sahabat.azzahrah.sch.id'}
                        onChange={(e) => setSchoolSettings({ ...schoolSettings, serviceWebsiteUrl: e.target.value })}
                        placeholder="https://sahabat.azzahrah.sch.id"
                        className="w-full p-2 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-1 focus:ring-[#13294B] focus:bg-white text-[11px]"
                      />
                      <p className="text-[10px] text-[#6B7280] mt-1">
                        URL tujuan ketika pengunjung mengklik website pelayanan.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#D4DFEE]">
                  {/* Blogspot URL */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-medium text-[#141923] flex items-center gap-1.5 text-[11px]">
                        <BlogspotIcon className="w-3.5 h-3.5 text-[#F57C00]" />
                        <span>Tautan Blogspot / Blogger</span>
                      </label>
                      {schoolSettings.blogspotUrl && (
                        <a
                          href={schoolSettings.blogspotUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#8C6723] hover:underline text-[10px] flex items-center gap-1"
                        >
                          <span>Uji Buka</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                    </div>
                    <input
                      type="text"
                      value={schoolSettings.blogspotUrl || ''}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, blogspotUrl: e.target.value })}
                      placeholder="https://ma-azzahrah.blogspot.com"
                      className="w-full p-2 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-1 focus:ring-[#13294B] text-[11px]"
                    />
                    <p className="text-[10px] text-[#6B7280] mt-1">
                      Tampil sebagai banner khusus di Halaman Berita, Navbar, dan Footer.
                    </p>
                  </div>
                </div>
              </div>

              {/* 10. KEAMANAN & KATA SANDI AKSES ADMIN */}
              <div className="p-4 sm:p-5 bg-[#FEF7E6]/65 rounded-xl border border-[#B68D40]/40 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#8C6723]" />
                    <h4 className="font-bold text-[#141923] text-xs">
                      Keamanan & Kata Sandi Akses Admin
                    </h4>
                  </div>
                  <span className="text-[10px] text-[#8C6723] font-semibold bg-[#FEF7E6] border border-[#B68D40]/35 px-2.5 py-0.5 rounded-full">
                    Akses Rahasia Portal
                  </span>
                </div>
                <div>
                  <label className="font-medium text-[#141923] block mb-1 text-[11px]">
                    Kata Sandi Admin / PIN Akses Dashboard
                  </label>
                  <div className="relative max-w-sm">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={schoolSettings.adminPassword || 'mazrah2303'}
                      onChange={(e) => setSchoolSettings({ ...schoolSettings, adminPassword: e.target.value })}
                      placeholder="Masukkan kata sandi baru..."
                      className="w-full p-2.5 pr-10 bg-white border border-[#E2E5EA] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#141923] cursor-pointer"
                      title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-[10px] text-[#4B5565] mt-1.5">
                    Gunakan kata sandi ini untuk otentikasi masuk ke portal admin (<code>#/admin</code>). Kata sandi dirahasiakan dan tersimpan aman.
                  </p>
                </div>
              </div>

              {/* TOMBOL SIMPAN UTAMA */}
              <button
                type="submit"
                className="w-full py-3.5 bg-[#13294B] hover:bg-[#0B1B34] text-white font-bold text-sm rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 text-[#E0BE74]" />
                <span>Simpan Seluruh Pengaturan & Sinkronkan ke Pengunjung</span>
              </button>
            </form>

            {/* INTEGRASI WEBSITE PELAYANAN SAHABAT AZ ZAHRAH & BLOGSPOT.COM CARD */}
            <div className="mt-8 pt-6 border-t border-[#EFECE4] space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-editorial text-base font-bold text-[#141923] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#B68D40]" />
                    <span>Panduan Integrasi: Website Pelayanan ({schoolSettings.serviceWebsiteName || 'SAHABAT AZ ZAHRAH'}) & Blogspot.com</span>
                  </h4>
                  <p className="text-xs text-[#4B5565] mt-0.5">
                    Petunjuk integrasi website pelayanan madrasah satu pintu dan keterhubungan dengan Blogspot resmi.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Panel 1: Integrasi Website Pelayanan SAHABAT AZ ZAHRAH */}
                <div className="p-4 bg-gradient-to-br from-[#13294B] to-[#0B1B34] text-white rounded-xl border border-[#1E3A63] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#1E3A63] text-[#E0BE74] flex items-center justify-center">
                        <HeartHandshake className="w-4 h-4" />
                      </div>
                      <div>
                        <h5 className="font-bold text-white text-xs">
                          1. Portal Pelayanan: {schoolSettings.serviceWebsiteName || 'SAHABAT AZ ZAHRAH'}
                        </h5>
                        <span className="text-[10px] text-emerald-400 font-medium">Tersambung Publik · Aktif</span>
                      </div>
                    </div>
                    {schoolSettings.serviceWebsiteUrl && (
                      <a
                        href={schoolSettings.serviceWebsiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-[#E0BE74] rounded text-[10px] flex items-center gap-1 font-semibold transition-colors"
                      >
                        <span>Buka Layanan</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>

                  <p className="text-[11px] text-[#B8C7DE] leading-relaxed">
                    Website pelayanan <strong className="text-white font-semibold">{schoolSettings.serviceWebsiteName || 'SAHABAT AZ ZAHRAH'}</strong> terintegrasi langsung dengan portal resmi ini. Memudahkan santri, wali murid, dan masyarakat mengakses layanan administrasi, konsultasi, dan pengaduan madrasah.
                  </p>

                  <div className="p-2.5 bg-[#081326] rounded-lg border border-[#1E3A63] text-[10px] space-y-1">
                    <div className="flex items-center justify-between text-[#E0BE74]">
                      <span className="font-bold">Link Akses Aktif:</span>
                      <span className="text-[9px] text-[#B8C7DE]">Dapat diedit kapan saja</span>
                    </div>
                    <p className="font-mono text-white/90 truncate select-all">
                      {schoolSettings.serviceWebsiteUrl || 'https://sahabat.azzahrah.sch.id'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const link = schoolSettings.serviceWebsiteUrl || 'https://sahabat.azzahrah.sch.id';
                        navigator.clipboard.writeText(link);
                        setCopiedServiceLink(true);
                        setTimeout(() => setCopiedServiceLink(false), 3000);
                      }}
                      className="px-3 py-1.5 bg-[#B68D40] hover:bg-[#9E7732] text-white rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {copiedServiceLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedServiceLink ? 'Tautan Tersalin!' : 'Salin Link Pelayanan'}</span>
                    </button>
                    <span className="text-[10px] text-[#B8C7DE]">Tampil otomatis di Footer & Kontak</span>
                  </div>
                </div>

                {/* Panel 2: Panduan Blogspot.com */}
                <div className="p-4 bg-[#FEF7E6]/65 rounded-xl border border-[#B68D40]/40 space-y-3 text-[#141923]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#F57C00] flex items-center justify-center text-white">
                        <BlogspotIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <h5 className="font-bold text-[#141923] text-xs">2. Hubungkan ke Blogspot.com</h5>
                        <span className="text-[10px] text-[#8C6723] font-semibold">Tersambung Dua Arah</span>
                      </div>
                    </div>
                    <a
                      href="https://www.blogger.com"
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 bg-white hover:bg-[#F4F5F7] text-[#141923] border border-[#E2E5EA] rounded text-[10px] flex items-center gap-1"
                    >
                      <span>Buka Blogger</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>

                  <p className="text-[11px] text-[#4B5565] leading-relaxed">
                    Website ini telah dilengkapi banner otomatis di <strong>Halaman Berita</strong>, <strong>Navbar</strong>, dan <strong>Footer</strong> yang langsung mengarah ke Blogspot Anda.
                  </p>

                  <div className="p-2.5 bg-white rounded-lg border border-[#B68D40]/30 text-[10px] space-y-1">
                    <span className="font-bold text-[#141923] block">Widget Tombol Kembali untuk Blogger:</span>
                    <p className="text-[#6B7280]">
                      Pasang di Blogger (Tata Letak &gt; Tambah Gadget HTML/JavaScript) agar pembaca blogspot dapat kembali ke website resmi:
                    </p>
                    <code className="block p-1.5 bg-[#F4F5F7] rounded text-[#141923] text-[9px] overflow-x-auto whitespace-pre">
                      {`<a href="${window.location.origin}" target="_blank" style="display:inline-block;padding:10px 18px;background:#13294B;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;">🏛️ Kunjungi Website Resmi ${getDisplaySchoolName(schoolSettings)}</a>`}
                    </code>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const code = `<a href="${window.location.origin}" target="_blank" style="display:inline-block;padding:10px 18px;background:#13294B;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;">🏛️ Kunjungi Website Resmi ${getDisplaySchoolName(schoolSettings)}</a>`;
                      navigator.clipboard.writeText(code);
                      setCopiedBloggerCode(true);
                      setTimeout(() => setCopiedBloggerCode(false), 3000);
                    }}
                    className="px-3 py-1.5 bg-[#F57C00] hover:bg-[#E65100] text-white rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedBloggerCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedBloggerCode ? 'Kode HTML Tersalin!' : 'Salin Kode Widget Blogger'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Database Backup & Restore Box in Settings Tab */}
            <div className="mt-8 pt-6 border-t border-[#EFECE4] space-y-3">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#13294B]" />
                <h4 className="font-editorial text-base font-bold text-[#141923]">
                  Cadangan & Keamanan Database Madrasah
                </h4>
              </div>
              <p className="text-xs text-[#4B5565] leading-relaxed">
                Unduh salinan cadangan lengkap semua data (berita, pengumuman, dewan guru, foto galeri, logo, dan pengaturan) dalam format berkas JSON. Berkas ini dapat dipulihkan kapan saja.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleExportDatabase}
                  className="px-4 py-2 bg-[#13294B] hover:bg-[#0B1B34] text-white rounded-lg text-xs font-semibold flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-[#E0BE74]" />
                  <span>Unduh File Cadangan Database (.json)</span>
                </button>

                <label className="px-4 py-2 bg-white hover:bg-[#F4F5F7] border border-[#E2E5EA] text-[#141923] rounded-lg text-xs font-semibold flex items-center gap-2 shadow-xs cursor-pointer transition-colors">
                  <UploadCloud className="w-3.5 h-3.5 text-[#13294B]" />
                  <span>Pulihkan dari File Cadangan</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportDatabase}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* TAB: PROGRAM UNGGULAN */}
        {activeTab === 'program' && (
          <ProgramManager
            onNavigate={onNavigate}
            onRequestDelete={(type, id, title) => setConfirmDeleteTarget({ type, id, title })}
            onShowToast={showToast}
            onTriggerSyncSuccess={triggerSyncSuccess}
          />
        )}

        {/* TAB: PEMINATAN AKADEMIK (MINAT & BAKAT) */}
        {activeTab === 'peminatan' && (
          <MajorManager
            onNavigate={onNavigate}
            onRequestDelete={(type, id, title) => setConfirmDeleteTarget({ type, id, title })}
            onShowToast={showToast}
            onTriggerSyncSuccess={triggerSyncSuccess}
          />
        )}

        {/* TAB: IDENTITAS & LEGALITAS */}
        {activeTab === 'legalitas' && (
          <LegalDocsManager
            onNavigate={onNavigate}
            onRequestDelete={(type, id, title) => setConfirmDeleteTarget({ type, id, title })}
            onShowToast={showToast}
            onTriggerSyncSuccess={triggerSyncSuccess}
          />
        )}

        {/* TAB: SEJARAH PENDIRIAN */}
        {activeTab === 'sejarah' && (
          <HistoryManager
            onNavigate={onNavigate}
            onRequestDelete={(type, id, title) => setConfirmDeleteTarget({ type, id, title })}
            onShowToast={showToast}
            onTriggerSyncSuccess={triggerSyncSuccess}
          />
        )}

        {/* TAB: TUJUAN POKOK PENDIDIKAN */}
        {activeTab === 'tujuan' && (
          <EducationalGoalsManager
            onNavigate={onNavigate}
            onRequestDelete={(type, id, title) => setConfirmDeleteTarget({ type, id, title })}
            onShowToast={showToast}
            onTriggerSyncSuccess={triggerSyncSuccess}
          />
        )}

        {/* TAB: STRUKTUR KURIKULUM MERDEKA PLUS */}
        {activeTab === 'kurikulum' && (
          <CurriculumManager
            onNavigate={onNavigate}
            onRequestDelete={(type, id, title) => setConfirmDeleteTarget({ type, id, title })}
            onShowToast={showToast}
            onTriggerSyncSuccess={triggerSyncSuccess}
          />
        )}

        {/* TAB: EKSTRAKURIKULER */}
        {activeTab === 'ekskul' && (
          <ExtracurricularManager
            onNavigate={onNavigate}
            onRequestDelete={(type, id, title) => setConfirmDeleteTarget({ type, id, title })}
            onShowToast={showToast}
            onTriggerSyncSuccess={triggerSyncSuccess}
          />
        )}

        {/* TAB: ALUMNI & TRACER STUDY */}
        {activeTab === 'alumni' && (
          <AlumniTracerManager
            onNavigate={onNavigate}
            onRequestDelete={(type, id, title) => setConfirmDeleteTarget({ type, id, title })}
            onShowToast={showToast}
            onTriggerSyncSuccess={triggerSyncSuccess}
          />
        )}

        </div>
      </div>

      {/* Dynamic Live Sync Feedback Modal */}
      <AnimatePresence>
        {syncFeedback?.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1B34]/75 backdrop-blur-xs animate-in fade-in duration-200">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 10 }}
              transition={{ type: 'spring', stiffness: 450, damping: 30 }}
              className="bg-white rounded-2xl shadow-2xl border border-[#E2E5EA] p-6 sm:p-7 max-w-md w-full space-y-5 text-center relative overflow-hidden"
            >
              {/* Glowing Ambient Gradient Top Border */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#13294B] via-[#B68D40] to-[#13294B]" />

              <div className="w-16 h-16 rounded-2xl bg-[#EBF0F7] text-[#13294B] mx-auto flex items-center justify-center relative shadow-[0_0_20px_rgba(19,41,75,0.18)] border border-[#D4DFEE]">
                <CheckCircle2 className="w-9 h-9 text-[#13294B] animate-in zoom-in duration-300" />
                <span className="absolute -top-1 -right-1 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500" />
                </span>
              </div>

              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FEF7E6] text-[#8C6723] border border-[#B68D40]/35">
                  <Radio className="w-3 h-3 text-[#B68D40] animate-pulse" />
                  Tersimpan & Disiarkan Real-Time
                </span>
                <h3 className="font-editorial text-xl font-bold text-[#141923]">
                  {syncFeedback.title}
                </h3>
                <p className="text-xs text-[#4B5565] leading-relaxed max-w-sm mx-auto">
                  {syncFeedback.message}
                </p>
              </div>

              <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E5EA] text-[11px] text-[#4B5565] space-y-1 text-left">
                <div className="flex items-center justify-between">
                  <span>Penyimpanan:</span>
                  <span className="font-semibold text-[#13294B]">IndexedDB Permanen (Aman)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Dashboard Pengunjung:</span>
                  <span className="font-semibold text-[#13294B]">Langsung Terbarui</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  onClick={() => {
                    const page = syncFeedback.targetPage;
                    setSyncFeedback(null);
                    onNavigate(page);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold text-xs transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{syncFeedback.targetLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#E0BE74]" />
                </button>
                <button
                  onClick={() => setSyncFeedback(null)}
                  className="py-2.5 px-4 rounded-xl border border-[#E2E5EA] bg-[#F4F5F7] hover:bg-[#E2E5EA] text-[#141923] font-medium text-xs transition-colors cursor-pointer"
                >
                  Tetap di Admin
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Safe In-UI Delete Confirmation Modal (Zero browser alert/confirm blocking) */}
      <AnimatePresence>
        {confirmDeleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1B34]/75 backdrop-blur-xs animate-in fade-in duration-200">
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 10 }}
              transition={{ type: 'spring', stiffness: 450, damping: 30 }}
              className="bg-white rounded-2xl shadow-2xl border border-[#E2E5EA] p-6 max-w-md w-full space-y-4 text-center relative overflow-hidden"
            >
              <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 mx-auto flex items-center justify-center">
                <Trash2 className="w-7 h-7" />
              </div>

              <div className="space-y-1.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-red-800 border border-red-200">
                  Konfirmasi Penghapusan
                </span>
                <h3 className="font-editorial text-lg font-bold text-[#141923]">
                  Hapus {
                    confirmDeleteTarget.type === 'news' ? 'Berita' :
                    confirmDeleteTarget.type === 'gallery' ? 'Foto Galeri Kegiatan' :
                    confirmDeleteTarget.type === 'teacher' ? 'Data Pendidik' :
                    confirmDeleteTarget.type === 'announcement' ? 'Pengumuman' :
                    confirmDeleteTarget.type === 'agenda' ? 'Agenda Kegiatan' :
                    confirmDeleteTarget.type === 'achievement' ? 'Prestasi Santri' :
                    confirmDeleteTarget.type === 'download' ? 'Dokumen Unduhan' :
                    confirmDeleteTarget.type === 'org' ? 'Pejabat Struktur Organisasi' :
                    confirmDeleteTarget.type === 'faq' ? 'Tanya Jawab' :
                    confirmDeleteTarget.type === 'program' ? 'Program Unggulan' :
                    confirmDeleteTarget.type === 'major' ? 'Peminatan Akademik' :
                    confirmDeleteTarget.type === 'legal' ? 'Dokumen Legalitas' :
                    confirmDeleteTarget.type === 'history' ? 'Tonggak Sejarah Madrasah' :
                    confirmDeleteTarget.type === 'goal' ? 'Tujuan Pokok Pendidikan' :
                    confirmDeleteTarget.type === 'curriculum' ? 'Kelompok Kurikulum' :
                    confirmDeleteTarget.type === 'ekskul' ? 'Ekstrakurikuler' :
                    confirmDeleteTarget.type === 'alumni' ? 'Sebaran Kampus Alumni' :
                    confirmDeleteTarget.type === 'tracer' ? 'Data Tracer Study' :
                    confirmDeleteTarget.type === 'facility' ? 'Fasilitas' :
                    confirmDeleteTarget.type === 'testimonial' ? 'Testimoni' :
                    confirmDeleteTarget.type === 'video' ? 'Video YouTube' : 'Data Pendaftar SPMB'
                  }?
                </h3>
                <p className="text-xs text-[#4B5565] leading-relaxed">
                  Apakah Anda yakin ingin menghapus <strong className="text-[#141923]">&ldquo;{confirmDeleteTarget.title}&rdquo;</strong>? Data akan dihapus secara permanen dan disinkronkan ke seluruh perangkat via Firebase Live.
                </p>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={executeDelete}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-colors shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Ya, Hapus Permanen</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteTarget(null)}
                  className="py-2.5 px-4 rounded-xl border border-[#E2E5EA] bg-[#F4F5F7] hover:bg-[#E2E5EA] text-[#141923] font-medium text-xs transition-colors cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Safe In-UI Reset Data Confirmation Modal */}
      <AnimatePresence>
        {isResetConfirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1B34]/75 backdrop-blur-xs animate-in fade-in duration-200">
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 10 }}
              transition={{ type: 'spring', stiffness: 450, damping: 30 }}
              className="bg-white rounded-2xl shadow-2xl border border-[#E2E5EA] p-6 max-w-md w-full space-y-4 text-center relative overflow-hidden"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#FEF7E6] text-[#8C6723] border border-[#B68D40]/35 mx-auto flex items-center justify-center">
                <RotateCcw className="w-7 h-7" />
              </div>

              <div className="space-y-1.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FEF7E6] text-[#8C6723] border border-[#B68D40]/35">
                  Reset Data Awal Pabrik
                </span>
                <h3 className="font-editorial text-lg font-bold text-[#141923]">
                  Pulihkan Semua Data ke Setelan Awal?
                </h3>
                <p className="text-xs text-[#4B5565] leading-relaxed">
                  Tindakan ini akan mengembalikan seluruh data (berita, agenda, dewan guru, galeri, pengumuman, prestasi, unduhan, FAQ) ke data bawaan madrasah.
                </p>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={executeResetData}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#B68D40] hover:bg-[#9E7732] text-white font-semibold text-xs transition-colors shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Ya, Reset Data Demo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsResetConfirmOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-[#E2E5EA] bg-[#F4F5F7] hover:bg-[#E2E5EA] text-[#141923] font-medium text-xs transition-colors cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Quick Article Preview Modal from Admin News List */}
      {previewNewsItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1B34]/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-[#E2E5EA] shadow-2xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E5EA] flex items-center justify-between bg-[#F8FAFC]">
              <div className="flex items-center gap-2 text-xs">
                <span
                  className={`px-2 py-0.5 rounded font-semibold ${
                    previewNewsItem.status === 'draft'
                      ? 'bg-[#FEF7E6] text-[#8C6723] border border-[#B68D40]/35'
                      : 'bg-[#EBF0F7] text-[#13294B] border border-[#D4DFEE]'
                  }`}
                >
                  {previewNewsItem.status === 'draft' ? 'Draft' : 'Published'}
                </span>
                <span className="text-[#4B5565]">Preview Tampilan Pembaca</span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewNewsItem(null)}
                className="p-1 rounded-lg text-[#4B5565] hover:bg-[#E2E5EA] hover:text-[#141923] cursor-pointer"
                aria-label="Tutup preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-8 overflow-y-auto space-y-6">
              <div className="max-w-[68ch] mx-auto space-y-5">
                <header className="space-y-3 border-b border-[#EFECE4] pb-4">
                  <div className="text-xs font-semibold text-[#8C6723]">
                    {previewNewsItem.category} · {previewNewsItem.date} · {previewNewsItem.author}
                  </div>
                  <h2
                    className="font-editorial font-bold text-[#141923] leading-tight"
                    style={{ fontSize: 'clamp(1.4rem, 2.5vw, 2rem)' }}
                  >
                    {previewNewsItem.title}
                  </h2>
                  {previewNewsItem.summary && (
                    <p className="font-editorial text-base text-[#4B5565] italic border-l-4 border-[#B68D40] pl-4 py-1 leading-relaxed">
                      {previewNewsItem.summary}
                    </p>
                  )}
                </header>

                {previewNewsItem.featuredImage && (
                  <figure className="space-y-2">
                    <div className="rounded-xl overflow-hidden border border-[#E2E5EA] aspect-[16/9] bg-[#F4F5F7]">
                      <img
                        src={previewNewsItem.featuredImage}
                        alt={previewNewsItem.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {previewNewsItem.featuredImageCaption && (
                      <figcaption className="text-xs text-[#6B7280]">
                        {previewNewsItem.featuredImageCaption}
                      </figcaption>
                    )}
                  </figure>
                )}

                <ArticleBlocksRenderer
                  blocks={previewNewsItem.blocks}
                  fallbackContent={previewNewsItem.content}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
