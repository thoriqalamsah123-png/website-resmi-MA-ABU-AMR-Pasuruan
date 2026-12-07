export type TextAlign = 'left' | 'center' | 'right' | 'justify';
export type ImageWidthOption = 'small' | 'medium' | 'large' | 'full';
export type ImageAlignOption = 'left' | 'center' | 'right';
export type ImageSpacingOption = 'compact' | 'normal' | 'spacious';

export type ArticleBlock =
  | {
      id: string;
      type: 'paragraph';
      text: string;
      align?: TextAlign;
    }
  | {
      id: string;
      type: 'heading';
      level: 2 | 3;
      text: string;
      align?: TextAlign;
    }
  | {
      id: string;
      type: 'quote';
      text: string;
      citation?: string;
    }
  | {
      id: string;
      type: 'list';
      style: 'unordered' | 'ordered';
      items: string[];
    }
  | {
      id: string;
      type: 'image';
      url: string;
      storagePath?: string;
      caption?: string;
      alt?: string;
      width?: ImageWidthOption;
      align?: ImageAlignOption;
      spacing?: ImageSpacingOption;
    };

export interface NewsItem {
  id: string;
  slug: string;
  title: string;
  category: 'Akademik' | 'Prestasi' | 'Kegiatan' | 'Keagamaan' | 'Kesiswaan' | 'Pengumuman' | 'Artikel';
  summary: string;
  content: string;
  blocks?: ArticleBlock[];
  status?: 'draft' | 'published';
  author: string;
  date: string;
  readTime: string;
  featuredImage: string;
  featuredImageCaption?: string;
  featuredImageStoragePath?: string;
  tags: string[];
  isFeatured?: boolean;
  views: number;
  createdAt?: string;
  updatedAt?: string;
  revision?: number;
}

export interface AnnouncementItem {
  id: string;
  slug: string;
  title: string;
  category: 'Akademik' | 'SPMB' | 'Ujian' | 'Libur' | 'Umum';
  date: string;
  content: string;
  author: string;
  attachmentName?: string;
  attachmentSize?: string;
  attachmentUrl?: string;
  isImportant?: boolean;
}

export interface AgendaEvent {
  id: string;
  title: string;
  category: 'Akademik' | 'Ujian' | 'Keagamaan' | 'Lomba' | 'Libur';
  startDate: string;
  endDate?: string;
  time: string;
  location: string;
  description: string;
  targetAudience: string;
}

export interface Teacher {
  id: string;
  name: string;
  title: string;
  nip?: string;
  role: string;
  department: 'MIPA' | 'IPS' | 'Keagamaan' | 'Bahasa' | 'Tenaga Kependidikan';
  subject: string;
  education: string;
  bio: string;
  photoUrl: string;
  email?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  recipient: string;
  level: 'Kota' | 'Provinsi' | 'Nasional' | 'Internasional';
  category: 'Akademik' | 'Non-akademik' | 'Keagamaan' | 'Olahraga' | 'Seni';
  year: number;
  description: string;
  certificateNumber?: string;
  imageUrl?: string;
}

export interface FacilityItem {
  id: string;
  name: string;
  category: 'Akademik' | 'Ibadah' | 'Olahraga' | 'Penunjang';
  description: string;
  capacity?: string;
  features: string[];
  imageUrl: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Kegiatan' | 'Pembelajaran' | 'SPMB' | 'Prestasi' | 'Keagamaan' | 'Fasilitas';
  date: string;
  imageUrl: string;
  description: string;
}

export interface VideoItem {
  id: string;
  title: string;
  youtubeId: string;
  duration: string;
  date: string;
  category: 'Profil' | 'Dokumentasi' | 'Karya Santri';
  description: string;
}

export interface DownloadItem {
  id: string;
  title: string;
  category: 'Brosur' | 'Formulir' | 'Kalender' | 'Modul' | 'Surat Edaran';
  date: string;
  fileSize: string;
  fileFormat: string;
  fileUrl?: string;
  downloadCount: number;
  description: string;
}

export type FAQCategory =
  | 'Pendaftaran'
  | 'Kurikulum'
  | 'Biaya'
  | 'Fasilitas & Asrama'
  | 'Umum'
  | 'SPMB'
  | 'Akademik';

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: FAQCategory;
}

export interface SPMBApplication {
  id: string;
  registrationNumber: string;
  fullName: string;
  nisn: string;
  gender: 'Laki-laki' | 'Perempuan';
  birthPlace: string;
  birthDate: string;
  schoolOrigin: string;
  track: 'Prestasi' | 'Reguler' | 'Tahfidz Al-Qur\'an' | 'Afirmasi / KIP';
  majorChoice: 'MIPA (Sains & Riset)' | 'IPS (Sosial & Humaniora)' | 'Keagamaan (IIK / Keagamaan)';
  parentName: string;
  parentPhone: string;
  whatsappNumber: string;
  address: string;
  status: 'Menunggu Verifikasi' | 'Berkas Diterima' | 'Lolos Seleksi' | 'Cadangan';
  submittedAt: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: 'Siswa' | 'Orang Tua' | 'Alumni';
  year?: string;
  quote: string;
  detail: string;
  photoUrl: string;
}

export interface SiteSettings {
  schoolName: string;
  shortName: string;
  npsn: string;
  nsm: string;
  accreditation: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  phone: string;
  whatsapp: string;
  email: string;
  headmasterName: string;
  headmasterTitle: string;
  headmasterNip?: string;
  greetingText: string;
  instagram: string;
  facebook: string;
  youtube: string;
  spmbOpen: boolean;
  spmbYear: string;
  logoUrl?: string;
  heroImageUrl?: string;
  headmasterPhotoUrl?: string;
  githubUrl?: string;
  blogspotUrl?: string;
  serviceWebsiteName?: string;
  serviceWebsiteUrl?: string;
  adminPassword?: string;
  // Enhanced configurable school identity & statistics
  foundationName?: string;
  operationalPermit?: string;
  kemenagRegion?: string;
  educationLevel?: string;
  topBarAnnouncementText?: string;
  visionText?: string;
  missionText?: string;
  totalStudents?: number | string;
  totalTeachers?: number | string;
  totalAchievements?: number | string;
  totalClasses?: number | string;
  officeHoursWeekdays?: string;
  officeHoursFriday?: string;
  officeHoursSaturday?: string;
  officeHoursHoliday?: string;
  mapsUrl?: string;
  mapsEmbedUrl?: string;
  latitude?: number | string;
  longitude?: number | string;
  mapsDirectionNotes?: string;
  historyNarrative?: string;
  legalSummary?: string;
}

export type OrgCategory = 'pembina' | 'pimpinan' | 'waka' | 'unit' | 'komite' | 'lainnya';

export interface OrgMember {
  id: string;
  category: OrgCategory;
  categoryLabel?: string;
  position: string;
  name: string;
  title?: string;
  subText?: string;
  photoUrl?: string;
  order?: number;
}

export interface OrgSettings {
  periodText: string;
  chartImageUrl?: string;
  chartTitle?: string;
}

// 1. Program Unggulan
export interface FeaturedProgram {
  id: string;
  title: string;
  badge: string;
  category: string;
  description: string;
  features: string[];
  scholarshipInfo?: string;
  imageUrl?: string;
  order?: number;
}

// 2. Peminatan Akademik (Minat & Bakat)
export interface AcademicMajor {
  id: string;
  code: string;
  name: string;
  badge: string;
  capacity: string;
  description: string;
  subjects: string;
  programs: string;
  careerOpportunities: string;
  order?: number;
}

// 3. Dokumen Legalitas & Perizinan Resmi
export interface LegalDocument {
  id: string;
  title: string;
  documentNumber: string;
  issuer: string;
  year: string;
  category: 'Legalitas Kemenag' | 'Akreditasi' | 'Yayasan' | 'Perpajakan' | 'Lainnya';
  fileUrl?: string;
  order?: number;
}

// 4. Sejarah Pendirian & Milestones
export interface HistoryMilestone {
  id: string;
  year: string;
  title: string;
  description: string;
  highlight?: boolean;
  order?: number;
}

// 5. Tujuan Pokok Pendidikan
export interface EducationalGoal {
  id: string;
  title: string;
  description: string;
  order?: number;
}

// 6. Struktur Kurikulum Merdeka Plus
export interface CurriculumStructure {
  id: string;
  groupTitle: string;
  category: 'Agama & Pesantren' | 'Umum Nasional' | 'Projek P5-PPRA' | 'Muatan Lokal';
  description?: string;
  subjects: string[];
  order?: number;
}

// 7. Ekstrakulikuler
export interface ExtracurricularItem {
  id: string;
  name: string;
  category: string;
  badge: string;
  desc: string;
  schedule?: string;
  order?: number;
}

// 8. Alumni Highlights & Tracer Study
export interface AlumniHighlight {
  id: string;
  campusName: string;
  facultyDesc: string;
  badge?: string;
  order?: number;
}

export interface TracerStudyEntry {
  id: string;
  name: string;
  graduationYear: string;
  activity: 'Kuliah D3/S1/S2' | 'Bekerja / Wiraswasta' | 'Khidmah Pesantren' | 'Lainnya';
  campusOrCompany: string;
  phone?: string;
  status?: 'Terverifikasi' | 'Menunggu';
  submittedAt: string;
}

