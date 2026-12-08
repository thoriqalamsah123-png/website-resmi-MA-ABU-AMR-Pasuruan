import {
  NewsItem,
  AnnouncementItem,
  AgendaEvent,
  Teacher,
  AchievementItem,
  FacilityItem,
  GalleryItem,
  VideoItem,
  DownloadItem,
  FAQItem,
  TestimonialItem,
  SiteSettings,
  SPMBApplication,
  OrgMember,
  OrgSettings,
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
import { DEFAULT_ASSETS } from '../utils/defaultAssets';

export const INITIAL_SETTINGS: SiteSettings = {
  schoolName: 'MA AZ ZAHRAH KOTA PASURUAN',
  shortName: 'MA Az Zahrah',
  npsn: '20584912',
  nsm: '131235750009',
  accreditation: 'Terakreditasi A (Unggul)',
  address: 'Jl. Gatot Subroto, RT.01/RW.08, Petahunan, Kec. Gadingrejo, Kota Pasuruan, Jawa Timur 67136',
  city: 'Kota Pasuruan',
  province: 'Jawa Timur',
  postalCode: '67136',
  phone: '(0343) 425678',
  whatsapp: '6285706911751',
  mapsUrl: 'https://maps.app.goo.gl/6tBigJgVRPKXQboc6',
  latitude: -7.649545781333972,
  longitude: 112.88595540463962,
  mapsDirectionNotes: 'Gedung MA Az Zahrah terletak strategis di Jl. Gatot Subroto Petahunan, Kec. Gadingrejo, Kota Pasuruan. Akses mudah dari pusat kota dan jalur pantura.',
  email: 'pcipnuippnukotapasuruan@gmail.com',
  headmasterName: 'Dr. H. Ahmad Fauzi, M.Pd.I',
  headmasterTitle: 'Kepala Madrasah Aliyah Az Zahrah Kota Pasuruan',
  headmasterNip: '19780512 200501 1 003',
  greetingText: 'Assalamu’alaikum Warahmatullahi Wabarakatuh. Selamat datang di portal resmi MA AZ ZAHRAH Kota Pasuruan. Kami berkomitmen menyelenggarakan pendidikan menengah berbasis nilai-nilai Islam Ahlussunnah wal Jama’ah an-Nahdliyyah yang mengintegrasikan penguasaan sains, teknologi riset modern, serta keluhuran akhlak karimah.',
  instagram: 'https://instagram.com/maazzahrah_pasuruan',
  facebook: 'https://facebook.com/maazzahrah.pasuruan',
  youtube: 'https://youtube.com/@maazzahrahpasuruan',
  serviceWebsiteName: 'SAHABAT AZ ZAHRAH',
  serviceWebsiteUrl: 'https://sahabat.azzahrah.sch.id',
  blogspotUrl: 'https://ma-azzahrah.blogspot.com',
  spmbOpen: true,
  spmbYear: '2027/2028',
  logoUrl: DEFAULT_ASSETS.logo,
  heroImageUrl: DEFAULT_ASSETS.hero,
  headmasterPhotoUrl: DEFAULT_ASSETS.principal,
  adminPassword: 'mazrah2303',
  foundationName: 'Yayasan Pendidikan Islam Az Zahrah',
  operationalPermit: 'Kd.13.34/4/PP.00.6/124/2008',
  kemenagRegion: 'Kantor Kementerian Agama Kota Pasuruan',
  educationLevel: 'Madrasah Aliyah (Setara SMA)',
  topBarAnnouncementText: 'Gelombang 1 Jalur Prestasi & Tahfidz Resmi Dibuka!',
  visionText: 'Terwujudnya Generasi Ulil Albab yang Unggul dalam Imtaq dan Iptek, Berakhlak Mulia, Berwawasan Lingkungan, serta Mampu Bersaing di Tingkat Nasional dan Global',
  missionText: `Menyelenggarakan pendidikan Islam berbasis Ahlussunnah wal Jama’ah an-Nahdliyyah yang mengedepankan keteladanan akhlak santri.
Melaksanakan pembelajaran sains dan teknologi riset secara inovatif, saintifik, dan berorientasi pada pemecahan masalah nyata umat.
Mengembangkan program Tahfidzul Qur’an dan kajian kitab turats secara berkesinambungan dengan asatidz bersanad muttashil.
Menumbuhkan budaya literasi, kemampuan dwibahasa (Arab & Inggris aktif), dan literasi digital santri.
Menciptakan lingkungan madrasah yang asri, bersih, ramah anak, dan peduli terhadap kelestarian ekosistem lingkungan hidup.
Membangun jejaring kemitraan dengan perguruan tinggi terkemuka, pesantren, dan dunia usaha untuk memperluas masa depan santri.`,
  totalStudents: 480,
  totalTeachers: 36,
  totalAchievements: 42,
  totalClasses: 12,
  officeHoursWeekdays: 'Senin – Kamis: 07.00 – 15.30 WIB',
  officeHoursFriday: 'Jumat: 07.00 – 11.00 WIB',
  officeHoursSaturday: 'Sabtu: 07.30 – 14.00 WIB',
  officeHoursHoliday: 'Ahad / Hari Libur Nasional: Libur',
  historyNarrative: `Berawal dari kegelisahan para tokoh ulama, cendekiawan muslim, dan tokoh masyarakat di kawasan Gadingrejo Kota Pasuruan pada awal dekade 2000-an. Kota Pasuruan yang masyhur sebagai Kota Santri dan episentrum pergerakan ulama memerlukan lembaga pendidikan tingkat menengah atas (Aliyah) yang mampu merajut dua kutub: kedalaman ilmu agama khas pesantren salaf dan kecanggihan ilmu pengetahuan umum (sains dan teknologi).

Melalui musyawarah mufakat para kyai sepuh dan pengurus yayasan, didirikanlah Madrasah Aliyah Az Zahrah dengan menempati lahan wakaf di Jalan Gatot Subroto Petahunan Gadingrejo. Nama "Az Zahrah" diambil dari gelar mulia Sayyidah Fatimah Az-Zahra binti Rasulillah SAW, yang bermakna "Yang Berkilau dan Suci", dengan doa agar madrasah ini selalu memancarkan cahaya ilmu yang menerangi umat.

Seiring berjalannya waktu, MA Az Zahrah membuktikan diri melalui transformasi berkelanjutan: mendirikan gedung madrasah terpadu, melengkapi laboratorium riset sains dan multimedia modern, merintis program tahfidzul qur’an bersanad, dan mengantarkan santri-santrinya menembus panggung prestasi nasional seperti MYRES Kemenag RI, Olimpiade Sains, serta menembus perguruan tinggi negeri favorit dan Universitas Al-Azhar di Kairo, Mesir.`,
  legalSummary: 'MA AZ ZAHRAH Kota Pasuruan memegang izin operasional resmi Kementerian Agama Republik Indonesia dengan akreditasi A (Unggul) dari BAN-S/M, bernaung di bawah Yayasan Pendidikan Islam Az Zahrah.',
};

export const INITIAL_NEWS: NewsItem[] = [
  {
    id: 'news-1',
    slug: 'siswa-ma-az-zahrah-raih-medali-emas-myres-kemenag-2026',
    title: 'Membanggakan! Siswa MA Az Zahrah Kota Pasuruan Raih Medali Emas Madrasah Young Researchers (MYRES)',
    category: 'Prestasi',
    summary: 'Tim riset MA Az Zahrah Pasuruan sukses mempresentasikan inovasi bioplastik berbasis limbah mangrove pesisir Pasuruan dan meraih medali emas tingkat nasional.',
    content: `Prestasi membanggakan kembali diukir oleh civitas akademika MA AZ ZAHRAH Kota Pasuruan di kancah nasional. Dalam ajang bergengsi Madrasah Young Researchers Supercamp (MYRES) yang diselenggarakan oleh Kementerian Agama Republik Indonesia, tim riset sains MA Az Zahrah berhasil menyabet Medali Emas untuk kategori Ilmu Terapan dan Lingkungan Hidup.

Tim yang beranggotakan M. Rizqi Firmansyah (Kelas XI MIPA) dan Nabila Syahidah (Kelas XI MIPA) di bawah bimbingan Guru Pembina Riset, Ust. Danang Hidayat, M.Si., mengusung judul karya ilmiah: "Sintesis Bioplastik Ramah Lingkungan dari Selulosa Limbah Ranting Mangrove Pesisir Gadingrejo Pasuruan".

Kepala Madrasah, Dr. H. Ahmad Fauzi, M.Pd.I, menyampaikan apresiasi setinggi-tingginya kepada para siswa dan guru pembimbing. "Kemenangan ini membuktikan bahwa madrasah di Kota Pasuruan memiliki daya saing saintifik yang unggul. Di MA Az Zahrah, kami menyeimbangkan antara kecintaan pada Al-Qur'an dan kedalaman eksplorasi riset teknologi," ungkap beliau.

Inovasi ini rencananya akan dipatenkan bekerjasama dengan Balai Riset Lingkungan Jawa Timur dan diikutsertakan dalam kompetisi sains internasional di tingkat Asia Tenggara.`,
    author: 'Tim Humas Madrasah',
    date: '24 September 2026',
    readTime: '3 min baca',
    featuredImage: DEFAULT_ASSETS.students,
    tags: ['MYRES', 'Prestasi', 'Riset Sains', 'Kemenag', 'Pasuruan'],
    isFeatured: true,
    views: 1240,
  },
  {
    id: 'news-2',
    slug: 'wisuda-tahfidz-juz-30-dan-kitab-fathul-qorib-angkatan-viii',
    title: 'Khidmat dan Haru: Wisuda Tahfidzul Qur’an 30 Juz dan Khataman Kitab Kuning Angkatan VIII',
    category: 'Keagamaan',
    summary: 'Sebanyak 48 santri MA Az Zahrah Kota Pasuruan diwisuda setelah menyelesaikan hafalan Al-Qur\'an serta penguasaan kitab fiqih turats.',
    content: `Aula Utama MA AZ ZAHRAH Kota Pasuruan dipenuhi haru dan kebahagiaan saat diselenggarakannya Wisuda Tahfidzul Qur’an Juz 30 & 30 Juz serta Khataman Kitab Fathul Qorib Angkatan VIII. Acara ini dihadiri oleh para wali santri, Dewan Pengurus Yayasan, jajaran Kementerian Agama Kota Pasuruan, serta alim ulama terkemuka.

Program Tahfidz dan Kajian Kitab Kuning merupakan pilar utama keunggulan MA Az Zahrah. Selain menempuh kurikulum nasional Merdeka Belajar, para siswa dibimbing oleh asatidz huffadz bersanad muttashil.

Dalam prosesi uji publik (imtihan 'alaniy), para wisudawan diuji langsung secara acak oleh dewan juri dan wali santri untuk menyambung ayat dan membaca makna kitab gundul pegon. Seluruh santri mampu menjawab dengan lancar dan fasih.`,
    author: 'Koordinator Keagamaan',
    date: '18 September 2026',
    readTime: '4 min baca',
    featuredImage: DEFAULT_ASSETS.tahfidz,
    tags: ['Tahfidz', 'Kitab Kuning', 'Wisuda', 'Pesantren'],
    isFeatured: true,
    views: 980,
  },
  {
    id: 'news-3',
    slug: 'peresmian-laboratorium-robotika-dan-ai-digital-hub',
    title: 'Peresmian Laboratorium Komputer Multimedia & Robotika Madrasah Digital',
    category: 'Kegiatan',
    summary: 'MA Az Zahrah resmi membuka fasilitas Digital Innovation Hub untuk mendukung pembelajaran coding, IoT, dan multimedia kreatif para santri.',
    content: `Sebagai langkah strategis menyongsong era transformasi digital pendidikan madrasah, MA AZ ZAHRAH Kota Pasuruan meresmikan Laboratorium Komputer Terpadu dan Ruang Inovasi Robotika & Coding.

Laboratorium ini dilengkapi dengan 45 unit workstation berspesifikasi tinggi, perangkat mikrokontroler Arduino & Raspberry Pi untuk ekstrakurikuler robotika, studio podcast penyiaran madrasah, dan jaringan fiber optic berkecepatan tinggi.

"Kami ingin santri madrasah tidak hanya melek moral dan spiritual, tetapi juga mampu menjadi produsen teknologi, bukan sekadar konsumen," tegas Dr. H. Ahmad Fauzi saat penandatanganan prasasti laboratorium.`,
    author: 'Divisi Sarpras & IT',
    date: '12 September 2026',
    readTime: '3 min baca',
    featuredImage: DEFAULT_ASSETS.hero,
    tags: ['Sarpras', 'Robotika', 'Madrasah Digital', 'Laboratorium'],
    isFeatured: false,
    views: 750,
  },
  {
    id: 'news-4',
    slug: 'apel-hari-santri-dan-pelantikan-pengurus-ipnu-ippnu-ma-az-zahrah',
    title: 'Semarak Apel Hari Santri & Pelantikan Pengurus PK IPNU-IPPNU Masa Khidmat Baru',
    category: 'Kesiswaan',
    summary: 'Ratusan siswa-siswi MA Az Zahrah mengikuti apel khidmat bersarung putih dan pelantikan pengurus pimpinan komisariat IPNU IPPNU.',
    content: `Ratusan santriwan dan santriwati MA AZ ZAHRAH Kota Pasuruan memadati lapangan upacara madrasah dengan mengenakan busana khas santri: sarung, peci hitam, dan busana putih bersih dalam rangka apel peringatan hari santri dan pelantikan pengurus Pimpinan Komisariat IPNU-IPPNU MA Az Zahrah.

Kegiatan ini bertujuan meneguhkan nilai patriotisme Resolusi Jihad Nahdlatul Ulama serta membekali para siswa dengan jiwa kepemimpinan organisasi Islam moderat yang toleran, inklusif, dan cinta tanah air.`,
    author: 'Waka Kesiswaan',
    date: '02 September 2026',
    readTime: '2 min baca',
    featuredImage: DEFAULT_ASSETS.students,
    tags: ['IPNU', 'IPPNU', 'Hari Santri', 'Kesiswaan'],
    isFeatured: false,
    views: 620,
  }
];

export const INITIAL_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann-1',
    slug: 'jadwal-spmb-gelombang-1-tahun-pelajaran-2027-2028',
    title: 'Pengumuman Resmi Jadwal SPMB Gelombang 1 Tahun Ajaran 2027/2028',
    category: 'SPMB',
    date: '25 September 2026',
    content: `Pemberitahuan kepada seluruh calon peserta didik baru dan orang tua wali murid, Seleksi Penerimaan Murid Baru (SPMB) MA AZ ZAHRAH Kota Pasuruan Gelombang 1 Jalur Prestasi dan Tahfidz resmi dibuka mulai 1 Oktober 2026 sampai dengan 15 Desember 2026.

Calon pendaftar berhak mendapatkan beasiswa bebas uang gedung (Infaq Pengembangan Pendidikan) 100% bagi pemegang sertifikat Tahfidz minimal 5 Juz atau Juara 1 tingkat Kota/Kabupaten. Pendaftaran dapat dilakukan secara online melalui website ini atau langsung ke Sekretariat Panitia SPMB di madrasah Jl. Gatot Subroto Petahunan Gadingrejo Kota Pasuruan.`,
    author: 'Panitia SPMB',
    attachmentName: 'Brosur_Panduan_SPMB_MA_Az_Zahrah_2027.pdf',
    attachmentSize: '2.4 MB',
    isImportant: true,
  },
  {
    id: 'ann-2',
    slug: 'pelaksanaan-penilaian-tengah-semester-pts-gasal',
    title: 'Pelaksanaan Penilaian Tengah Semester (PTS) Gasal Berbasis Computer Based Test (CBT)',
    category: 'Akademik',
    date: '20 September 2026',
    content: `Diberitahukan kepada seluruh siswa kelas X, XI, dan XII MA AZ ZAHRAH bahwa Penilaian Tengah Semester Gasal akan dilaksanakan secara serentak menggunakan sistem CBT Digital Madrasah mulai hari Senin mendatang. Siswa diwajibkan membawa gawai yang telah terpasang aplikasi Safe Exam Browser resmi madrasah.`,
    author: 'Waka Kurikulum',
    attachmentName: 'Jadwal_PTS_Gasal_2026_CBT.pdf',
    attachmentSize: '850 KB',
    isImportant: false,
  },
  {
    id: 'ann-3',
    slug: 'undangan-rapat-wali-murid-sosialisasi-program-keunggulan',
    title: 'Undangan Rapat Pleno Komite & Wali Murid Kelas X Tahun Ajaran Berjalan',
    category: 'Umum',
    date: '15 September 2026',
    content: `Mengharap kehadiran Bapak/Ibu Wali Murid kelas X MA AZ ZAHRAH dalam acara Silaturrahmi Akbar dan Sosialisasi Program Peminatan Riset & Tahfidz yang akan diselenggarakan pada hari Ahad, bertempat di Aula Pertemuan Lantai 2 MA Az Zahrah Pasuruan.`,
    author: 'Sekretariat Komite',
    attachmentName: 'Surat_Undangan_Wali_Murid_2026.pdf',
    attachmentSize: '420 KB',
    isImportant: false,
  }
];

export const INITIAL_AGENDA: AgendaEvent[] = [
  {
    id: 'ag-1',
    title: 'Simulasi CBT Madrasah & Uji Coba Asesmen Nasional',
    category: 'Akademik',
    startDate: '2026-10-05',
    endDate: '2026-10-07',
    time: '07.30 - 12.00 WIB',
    location: 'Lab Komputer 1 & 2 MA Az Zahrah',
    description: 'Gladi bersih asesmen kompetensi minimum dan survei karakter untuk siswa kelas XI.',
    targetAudience: 'Siswa Kelas XI & Proktor',
  },
  {
    id: 'ag-2',
    title: 'Munaqasyah Tahfidzul Qur’an Periode Triwulan I',
    category: 'Keagamaan',
    startDate: '2026-10-18',
    time: '08.00 - 15.00 WIB',
    location: 'Masjid & Aula Madin MA Az Zahrah',
    description: 'Ujian komprehensif hafalan Al-Qur’an bagi peserta program tahfidz 5, 10, dan 30 juz di hadapan penguji majelis tahfidz.',
    targetAudience: 'Seluruh Santri Tahfidz',
  },
  {
    id: 'ag-3',
    title: 'Pekan Olahraga, Sains & Seni Antar Kelas (CLASSMEETING)',
    category: 'Lomba',
    startDate: '2026-11-20',
    endDate: '2026-11-24',
    time: '08.00 - 16.00 WIB',
    location: 'Lapangan Utama & Gedung Serbaguna',
    description: 'Kompetisi futsal, bola voli, kaligrafi, pidato 3 bahasa, dan olimpiade sains antar kelas memperebutkan Piala Bergilir Kepala Madrasah.',
    targetAudience: 'Seluruh Civitas Akademika',
  },
  {
    id: 'ag-4',
    title: 'Kunjungan Edukasi Riset & Kampus ke Institut Teknologi & PTN Ternama',
    category: 'Akademik',
    startDate: '2026-12-08',
    time: '06.00 - 20.00 WIB',
    location: 'Kampus PTN Jawa Timur (ITS & UNAIR)',
    description: 'Study tour ilmiah untuk memperluas wawasan karir dan persiapan seleksi SNBP/SNBT perguruan tinggi negeri.',
    targetAudience: 'Siswa Kelas XII',
  }
];

export const INITIAL_TEACHERS: Teacher[] = [
  {
    id: 't-1',
    name: 'Dr. H. Ahmad Fauzi',
    title: 'M.Pd.I',
    nip: '197908152005011004',
    role: 'Kepala Madrasah & Pengampu Fiqih Ushul Fiqih',
    department: 'Keagamaan',
    subject: 'Fiqih & Keaswajaan',
    education: 'S3 Manajemen Pendidikan Islam UIN Malang',
    bio: 'Berpengalaman lebih dari 20 tahun dalam pengelolaan madrasah transformatif. Aktif di dewan pakar pendidikan dan organisasi keagamaan Jawa Timur.',
    photoUrl: DEFAULT_ASSETS.principal,
    email: 'ahmadfauzi@maazzahrah.sch.id',
  },
  {
    id: 't-2',
    name: 'Dra. Hj. Siti Maimunah',
    title: 'M.Pd',
    nip: '198203202008012015',
    role: 'Wakil Kepala Bidang Kurikulum',
    department: 'MIPA',
    subject: 'Matematika Peminatan & Statistika',
    education: 'S2 Pendidikan Matematika Universitas Negeri Malang',
    bio: 'Inovator pembelajaran kalkulus berbasis software dinamis GeoGebra dan pembina olimpiade matematika madrasah.',
    photoUrl: DEFAULT_ASSETS.students,
    email: 'sitimaimunah@maazzahrah.sch.id',
  },
  {
    id: 't-3',
    name: 'Ust. Danang Hidayat',
    title: 'M.Si',
    role: 'Koordinator Riset Sains & Pembina KIR MYRES',
    department: 'MIPA',
    subject: 'Biologi & Sains Terapan',
    education: 'S2 Bioteknologi Lingkungan Institut Teknologi Sepuluh Nopember (ITS)',
    bio: 'Berhasil mengantarkan siswa MA Az Zahrah menyabet 12 medali riset tingkat nasional dan internasional selama 5 tahun terakhir.',
    photoUrl: DEFAULT_ASSETS.students,
    email: 'danang.hidayat@maazzahrah.sch.id',
  },
  {
    id: 't-4',
    name: 'Ust. Muhammad Sholeh',
    title: 'Lc., M.Ag',
    role: 'Ketua Lembaga Tahfidz & Pengkaji Kitab Kuning',
    department: 'Keagamaan',
    subject: "Tahfidzul Qur'an, Hadits & Bahasa Arab Fushah",
    education: 'S1 Universitas Al-Azhar Kairo Mesir, S2 UIN Sunan Ampel Surabaya',
    bio: "Hafizh Al-Qur'an 30 Juz bersanad qira'ah 'Ashim riwayat Hafsh. Fasih bahasa Arab aktif dan pengasuh halaqah tafsir.",
    photoUrl: DEFAULT_ASSETS.tahfidz,
    email: 'msholeh@maazzahrah.sch.id',
  },
  {
    id: 't-5',
    name: 'Nurul Hidayati',
    title: 'S.Kom., M.Cs',
    role: 'Kepala Laboratorium Komputer & Pembina Coding-Robotika',
    department: 'Tenaga Kependidikan',
    subject: 'Informatika & Rekayasa Perangkat Lunak',
    education: 'S2 Ilmu Komputer Universitas Brawijaya',
    bio: 'Pengembang sistem informasi digital madrasah, membimbing siswa dalam rancang bangun smart home IoT dan pemrograman web.',
    photoUrl: DEFAULT_ASSETS.students,
    email: 'nurulh@maazzahrah.sch.id',
  },
  {
    id: 't-6',
    name: 'Bambang Prasetyo',
    title: 'S.Pd., M.A',
    role: 'Koordinator Peminatan IPS & Pembina Debat Bahasa Inggris',
    department: 'IPS',
    subject: 'Sosiologi & Ekonomi Bisnis Digital',
    education: 'S2 Hubungan Internasional & Pendidikan IPS',
    bio: 'Mentor tim debat bahasa Inggris madrasah dan pembimbing wirausaha santri berbasis e-commerce kreatif.',
    photoUrl: DEFAULT_ASSETS.principal,
    email: 'bambang.p@maazzahrah.sch.id',
  }
];

export const INITIAL_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach-1',
    title: 'Medali Emas Madrasah Young Researchers Supercamp (MYRES)',
    recipient: 'M. Rizqi Firmansyah & Nabila Syahidah (Tim Riset Sains)',
    level: 'Nasional',
    category: 'Akademik',
    year: 2026,
    description: 'Inovasi bioplastik ramah lingkungan dari selulosa ranting mangrove pesisir Kota Pasuruan.',
    imageUrl: DEFAULT_ASSETS.students,
  },
  {
    id: 'ach-2',
    title: 'Juara 1 Musabaqah Hifdzil Qur’an (MHQ) 30 Juz Tingkat Provinsi Jawa Timur',
    recipient: 'Ahmad Muzakki (Kelas XII Keagamaan)',
    level: 'Provinsi',
    category: 'Keagamaan',
    year: 2026,
    description: 'Berhasil meraih nilai tertinggi 98.5 dalam ketepatan tajwid, fashahah, dan muraja’ah hafalan 30 juz mutqin.',
    imageUrl: DEFAULT_ASSETS.tahfidz,
  },
  {
    id: 'ach-3',
    title: 'Juara 1 Kompetisi Robotika IoT Jalur Maze Solving & Line Follower',
    recipient: 'Tim Robotika MA Az Zahrah (Faris & Daffa)',
    level: 'Provinsi',
    category: 'Akademik',
    year: 2025,
    description: 'Mengalahkan puluhan tim dari SMA/SMK se-Jawa Timur dengan kecepatan algoritma sensor PID terbaik.',
    imageUrl: DEFAULT_ASSETS.students,
  },
  {
    id: 'ach-4',
    title: 'Juara 1 Kejuaraan Pencak Silat Pagar Nusa Kemenpora Cup',
    recipient: 'Izzul Haq Maulana (Kelas XI IPS)',
    level: 'Nasional',
    category: 'Olahraga',
    year: 2025,
    description: 'Meraih medali emas tanding kelas C putra dengan teknik kuncian dan tendangan stabil.',
    imageUrl: DEFAULT_ASSETS.hero,
  },
  {
    id: 'ach-5',
    title: 'Juara 1 Kaligrafi Kontemporer Festival Seni Islami Se-Kota Pasuruan',
    recipient: 'Siti Fatimatuz Zahra (Kelas X MIPA)',
    level: 'Kota',
    category: 'Seni',
    year: 2026,
    description: 'Karya lukis kaligrafi kanvas khat Tsuluts bertema Asmaul Husna dengan ornamen akrilik kontemporer.',
    imageUrl: DEFAULT_ASSETS.tahfidz,
  }
];

export const INITIAL_FACILITIES: FacilityItem[] = [
  {
    id: 'fac-1',
    name: 'Laboratorium Komputer & Digital Innovation Hub',
    category: 'Akademik',
    description: 'Laboratorium komputasi modern dengan 45 PC Core i7, pendingin ruangan, proyektor interaktif, dan koneksi internet gigabit untuk CBT dan coding.',
    capacity: '45 Siswa',
    features: ['45 PC Gaming/Workstation', 'Fiber Optic 500 Mbps', 'Full AC & Audio Sound', 'Safe Exam Browser Support'],
    imageUrl: DEFAULT_ASSETS.students,
  },
  {
    id: 'fac-2',
    name: 'Masjid Madrasah & Pusat Halaqah Tahfidz',
    category: 'Ibadah',
    description: 'Masjid dua lantai yang megah dan asri, menjadi sentra shalat dhuha berjamaah, dhuhur berjamaah, dan simakan hafalan Al-Qur’an asatidz bersanad.',
    capacity: '800 Jamaah',
    features: ['Kapasitas 800 Orang', 'Rehal Kayu Jati', 'Koleksi Mushaf Al-Qur\'an', 'Sound System Akustik Jernih'],
    imageUrl: DEFAULT_ASSETS.tahfidz,
  },
  {
    id: 'fac-3',
    name: 'Laboratorium Sains Terpadu (Fisika, Kimia, Biologi)',
    category: 'Akademik',
    description: 'Fasilitas praktikum lengkap bersertifikasi laboratorium madrasah dengan mikroskop digital optik, lemari asam, dan kit sensor eksperimen.',
    capacity: '40 Siswa',
    features: ['Mikroskop Digital Elektrik', 'Set Sensor Kimiawi', 'Perlengkapan Keamanan K3', 'Ruang Preparasi Khusus'],
    imageUrl: DEFAULT_ASSETS.students,
  },
  {
    id: 'fac-4',
    name: 'Perpustakaan Digital "Maktabah Az Zahrah"',
    category: 'Penunjang',
    description: 'Koleksi puluhan ribu buku fisik, ribuan e-book, koleksi kitab kuning syarah mu’tabarah, serta bilik baca tenang dengan akses e-library Kemenag.',
    capacity: '100 Pembaca',
    features: ['Katalog Digital OPAC', 'Akses Jurnal Internasional', 'Ruang Diskusi Kedap Suara', 'Koleksi Kitab Turats Lengkap'],
    imageUrl: DEFAULT_ASSETS.hero,
  },
  {
    id: 'fac-5',
    name: 'Lapangan Olahraga Serbaguna & Gedung Pertemuan',
    category: 'Olahraga',
    description: 'Lapangan serbaguna luar ruangan standar untuk olahraga futsal, bola voli, basket, bulutangkis, serta arena apel bendera resmi.',
    capacity: '1200 Orang',
    features: ['Standar Futsal & Voli', 'Ring Basket Portabel', 'Tribun Penonton Teduh', 'Pencahayaan Malam LED'],
    imageUrl: DEFAULT_ASSETS.hero,
  }
];

export const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Gedung Utama Madrasah Hijau MA Az Zahrah Pasuruan',
    category: 'Fasilitas',
    date: '2026-09-01',
    imageUrl: DEFAULT_ASSETS.hero,
    description: 'Tampak depan gedung madrasah yang representatif, asri, dan tertata rapi di Jalan Gatot Subroto Gadingrejo.',
  },
  {
    id: 'gal-2',
    title: 'Kegiatan Pembelajaran Kolaboratif di Lab Komputer & Sains',
    category: 'Pembelajaran',
    date: '2026-09-15',
    imageUrl: DEFAULT_ASSETS.students,
    description: 'Siswa antusias melakukan simulasi riset lingkungan dan pengolahan data saintifik terapan.',
  },
  {
    id: 'gal-3',
    title: 'Halaqah Tahfidzul Qur’an Pagi Bersama Pembina Asatidz',
    category: 'Keagamaan',
    date: '2026-09-20',
    imageUrl: DEFAULT_ASSETS.tahfidz,
    description: 'Rutinitas harian muraja’ah ayat suci Al-Qur’an sebelum memulai jam pelajaran formal.',
  },
  {
    id: 'gal-4',
    title: 'Sesi Diskusi Kepemimpinan dan Bimbingan Akademik Kepala Madrasah',
    category: 'Kegiatan',
    date: '2026-09-22',
    imageUrl: DEFAULT_ASSETS.principal,
    description: 'Komitmen keteladanan pimpinan dalam mendampingi tumbuh kembang karakter santri.',
  }
];

export const INITIAL_VIDEOS: VideoItem[] = [
  {
    id: 'vid-1',
    title: 'Profil Resmi MA AZ ZAHRAH KOTA PASURUAN - Generasi Qur\'ani Berwawasan Sains',
    youtubeId: 'dQw4w9WgXcQ',
    duration: '06:45',
    date: '10 September 2026',
    category: 'Profil',
    description: 'Video pengenalan madrasah, fasilitas unggulan, kurikulum terintegrasi, dan testimoni para lulusan.',
  },
  {
    id: 'vid-2',
    title: 'Dokumentasi Gelar Karya Riset & Science Expo Santri 2026',
    youtubeId: 'dQw4w9WgXcQ',
    duration: '04:20',
    date: '05 September 2026',
    category: 'Dokumentasi',
    description: 'Keseruan pameran 30 hasil karya inovasi sains teknologi dan kewirausahaan karya siswa MA Az Zahrah.',
  },
  {
    id: 'vid-3',
    title: 'Suara Santri Podcast: Tips Menghafal Al-Qur\'an Tanpa Mengorbankan Prestasi Akademik',
    youtubeId: 'dQw4w9WgXcQ',
    duration: '18:12',
    date: '28 Agustus 2026',
    category: 'Karya Santri',
    description: 'Bincang inspiratif santri kelas XII peraih medali olimpiade yang juga menyelesaikan hafalan 30 juz.',
  }
];

export const INITIAL_DOWNLOADS: DownloadItem[] = [
  {
    id: 'dl-1',
    title: 'Brosur & Panduan Lengkap SPMB 2027/2028',
    category: 'Brosur',
    date: '25 September 2026',
    fileSize: '3.8 MB',
    fileFormat: 'PDF',
    downloadCount: 1420,
    description: 'Memuat rincian jalur seleksi, beasiswa tahfidz, kurikulum peminatan, jadwal tes, dan kontak panitia.',
  },
  {
    id: 'dl-2',
    title: 'Formulir Pendaftaran Siswa Baru Jalur Offline (Cetak)',
    category: 'Formulir',
    date: '22 September 2026',
    fileSize: '520 KB',
    fileFormat: 'PDF',
    downloadCount: 890,
    description: 'Formulir biodata fisik bagi calon wali murid yang ingin mendaftar langsung di madrasah MA Az Zahrah.',
  },
  {
    id: 'dl-3',
    title: 'Kalender Pendidikan Resmi Madrasah Aliyah Tahun Ajaran 2026/2027',
    category: 'Kalender',
    date: '10 Juli 2026',
    fileSize: '1.2 MB',
    fileFormat: 'PDF',
    downloadCount: 3100,
    description: 'Jadwal hari efektif belajar, libur keagamaan, jadwal PTS, PAS, dan perayaan hari besar Islam.',
  },
  {
    id: 'dl-4',
    title: 'Buku Pedoman Tata Tertib & Kode Etik Santri Madrasah',
    category: 'Modul',
    date: '15 Juli 2026',
    fileSize: '950 KB',
    fileFormat: 'PDF',
    downloadCount: 1870,
    description: 'Panduan kedisiplinan, tata cara berpakaian syar’i, etika terhadap guru, dan sistem poin pelanggaran/prestasi.',
  },
  {
    id: 'dl-5',
    title: 'Surat Edaran Libur Hari Santri & Ketentuan Apel Khidmat',
    category: 'Surat Edaran',
    date: '18 Oktober 2026',
    fileSize: '340 KB',
    fileFormat: 'PDF',
    downloadCount: 760,
    description: 'Instruksi resmi pemakaian seragam santri sarung putih dan ketentuan penugasan bakti sosial kemasyarakatan.',
  }
];

export const INITIAL_FAQS: FAQItem[] = [
  {
    id: 'faq-1',
    question: 'Bagaimana jalur pendaftaran SPMB di MA AZ ZAHRAH Kota Pasuruan?',
    answer: 'Kami membuka 4 jalur pendaftaran: (1) Jalur Prestasi Akademik/Non-akademik, (2) Jalur Tahfidzul Qur’an (minimal 3 Juz), (3) Jalur Reguler, dan (4) Jalur Afirmasi KIP/Yatim Piatu. Pendaftaran dapat dilakukan secara online melalui website ini atau langsung ke sekretariat madrasah.',
    category: 'Pendaftaran',
  },
  {
    id: 'faq-6',
    question: 'Apa saja berkas persyaratan yang harus disiapkan saat mendaftar?',
    answer: 'Calon peserta didik menyiapkan fotokopi Kartu Keluarga (KK), Akta Kelahiran, NISN aktif, rapor semester 1–5 SMP/MTs, pas foto 3x4, serta sertifikat prestasi atau syahadah tahfidz (jika memilih jalur prestasi/tahfidz).',
    category: 'Pendaftaran',
  },
  {
    id: 'faq-3',
    question: 'Jurusan / Peminatan apa saja yang tersedia di MA Az Zahrah?',
    answer: 'Terdapat 3 peminatan unggulan berbasis Kurikulum Merdeka Plus: (1) Peminatan MIPA (Sains Riset & Robotika), (2) Peminatan IPS (Sosial, Bisnis Digital & Bahasa), dan (3) Peminatan Keagamaan / IIK (Pendalaman Kitab Kuning Turats, Fiqih, Ushul Fiqih & Bahasa Arab Aktif).',
    category: 'Kurikulum',
  },
  {
    id: 'faq-7',
    question: 'Bagaimana integrasi pelajaran umum dengan program Tahfidzul Qur’an dan kitab kuning?',
    answer: 'Kurikulum kami memadukan standar Kemendikbudristek & Kemenag pada pagi hingga siang hari dengan halaqah Tahfidz Al-Qur’an bersanad serta kajian turats di sore hari, sehingga siswa siap menghadapi SNBT/UTBK maupun seleksi perguruan tinggi Islam.',
    category: 'Kurikulum',
  },
  {
    id: 'faq-2',
    question: 'Apakah ada program beasiswa dan keringanan biaya bagi calon siswa baru?',
    answer: 'Ya, MA Az Zahrah menyediakan beasiswa Uang Gedung 100% dan keringanan SPP bulanan bagi hafidz/hafidzah minimal 5 juz, serta bagi peraih Juara 1 tingkat Kota/Kabupaten pada olimpiade sains, riset, MTQ, dan olahraga.',
    category: 'Biaya',
  },
  {
    id: 'faq-8',
    question: 'Bagaimana rincian dan sistem pembayaran biaya pendidikan di MA Az Zahrah?',
    answer: 'Rincian biaya pengembangan pendidikan dan SPP bulanan bersifat transparan tanpa pungutan tersembunyi. Wali murid dapat memilih skema angsuran ringan untuk dana pengembangan serta memanfaatkan jalur afirmasi KIP bagi keluarga yang membutuhkan.',
    category: 'Biaya',
  },
  {
    id: 'faq-4',
    question: 'Apakah siswa wajib tinggal di asrama (Boarding School)?',
    answer: 'MA Az Zahrah menyediakan sistem Full Day School (pagi sampai sore) untuk siswa non-asrama, serta opsi Pesantren Asrama (Boarding School) bagi santri luar kota maupun dalam kota yang ingin mendalami tahfidz intensif 24 jam.',
    category: 'Fasilitas & Asrama',
  },
  {
    id: 'faq-9',
    question: 'Fasilitas laboratorium dan ekstrakurikuler apa saja yang tersedia?',
    answer: 'Tersedia ruang kelas ber-AC, Laboratorium IPA & Riset, Lab Komputer & CBT, Perpustakaan Digital, Masjid Kampus, serta 12+ ekstrakurikuler mulai dari Karya Ilmiah Remaja (KIR), Robotika, Pramuka, Paskibra, hingga Seni Hadrah.',
    category: 'Fasilitas & Asrama',
  },
  {
    id: 'faq-5',
    question: 'Bagaimana rasio kelulusan dan keberlanjutan alumni ke Perguruan Tinggi Negeri?',
    answer: 'Alhamdulillah, lebih dari 88% lulusan MA Az Zahrah diterima di Perguruan Tinggi Negeri favorit (seperti ITS, Unair, UB, UM, UIN Maulana Malik Ibrahim, UIN Sunan Ampel) melalui jalur SNBP, SNBT, SPAN-PTKIN, serta beasiswa kuliah ke Timur Tengah (Universitas Al-Azhar Kairo).',
    category: 'Umum',
  }
];

export const INITIAL_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-1',
    name: 'dr. Naufal Azizi, S.Ked',
    role: 'Alumni',
    year: 'Angkatan 2021 · Kedokteran UNAIR',
    quote: 'Belajar di MA Az Zahrah memberikan saya pondasi moral yang kokoh sekaligus dorongan kuat untuk mengejar cita-cita di bidang kedokteran. Bimbingan ustadz-ustadzahnya luar biasa sabar dan saintifik.',
    detail: 'Lulusan jalur SNBP Fakultas Kedokteran Unair & Hafidz 10 Juz',
    photoUrl: DEFAULT_ASSETS.students,
  },
  {
    id: 'test-4',
    name: 'Nadia Rahmawati, Lc.',
    role: 'Alumni',
    year: 'Angkatan 2022 · Universitas Al-Azhar Kairo',
    quote: 'Pembiasaan bahasa Arab aktif dan halaqah tahfidz setiap pagi di MA Az Zahrah menjadi bekal utama saya lolos seleksi beasiswa ke Mesir tanpa kendala berarti.',
    detail: 'Alumni Program Keagamaan (IIK) · Mahasiswa Syariah Al-Azhar Kairo',
    photoUrl: DEFAULT_ASSETS.tahfidz,
  },
  {
    id: 'test-3',
    name: 'Fathiyah Azzahra',
    role: 'Siswa',
    year: 'Siswa Aktif · Kelas XI MIPA',
    quote: 'Lingkungan belajarnya suportif sekali. Fasilitas laboratorium komputernya lengkap dan kami dibimbing langsung oleh guru pembina saat menyiapkan karya ilmiah untuk kompetisi riset provinsi.',
    detail: 'Peraih Juara 2 Karya Ilmiah Remaja (KIR) Tingkat Jawa Timur',
    photoUrl: DEFAULT_ASSETS.tahfidz,
  },
  {
    id: 'test-5',
    name: 'M. Rayhan Al-Faruq',
    role: 'Siswa',
    year: 'Siswa Aktif · Kelas XII Riset',
    quote: 'Di asrama dan kelas reguler kami dilatih menyeimbangkan target hafalan Al-Qur’an dengan persiapan intensif UTBK-SNBT. Guru-guru selalu terbuka untuk konsultasi belajar di luar jam pelajaran.',
    detail: 'Finalis Olimpiade Sains Madrasah & Ketua OSIS MA Az Zahrah',
    photoUrl: DEFAULT_ASSETS.students,
  },
  {
    id: 'test-2',
    name: 'H. Sudarmanto, S.E.',
    role: 'Orang Tua',
    year: 'Wali Murid · Kelas XII MIPA',
    quote: 'Sebagai orang tua di era digital ini, saya merasa tenang menyekolahkan anak saya di MA Az Zahrah. Selain kemampuan akademiknya melejit, sopan santun dan kedisiplinan shalatnya sangat terjaga.',
    detail: 'Wali Murid Amanda Kirana · Gadingrejo, Kota Pasuruan',
    photoUrl: DEFAULT_ASSETS.principal,
  },
  {
    id: 'test-6',
    name: 'Ahmad Zaki Mubarrak, S.T.',
    role: 'Alumni',
    year: 'Angkatan 2020 · Teknik Informatika ITS',
    quote: 'Ekstrakurikuler riset dan robotika di MA Az Zahrah membuka wawasan teknologi saya sejak kelas X, membuat transisi ke jurusan teknik di kampus negeri terasa sangat alami.',
    detail: 'Lulusan Cumlaude Teknik Informatika ITS Surabaya',
    photoUrl: DEFAULT_ASSETS.hero,
  }
];

export const INITIAL_APPLICATIONS: SPMBApplication[] = [
  {
    id: 'spmb-demo-1',
    registrationNumber: 'SPMB-2027-001',
    fullName: 'M. Fikri Haikal',
    nisn: '0087654321',
    gender: 'Laki-laki',
    birthPlace: 'Pasuruan',
    birthDate: '2011-04-12',
    schoolOrigin: 'MTsN 1 Kota Pasuruan',
    track: 'Tahfidz Al-Qur\'an',
    majorChoice: 'MIPA (Sains & Riset)',
    parentName: 'H. Abdul Ghofur',
    parentPhone: '081234567890',
    whatsappNumber: '081234567890',
    address: 'Jl. KH. Wachid Hasyim No. 45 Kebonsari Kota Pasuruan',
    status: 'Lolos Seleksi',
    submittedAt: '2026-09-20 09:30:00',
  }
];

export const INITIAL_ORG_SETTINGS: OrgSettings = {
  periodText: 'Masa Khidmat 2024 - 2028 · Kepemimpinan Profesional Berorientasi Pelayanan',
  chartImageUrl: '',
  chartTitle: 'Bagan Struktur Organisasi Resmi MA Az Zahrah',
};

export const INITIAL_ORG_MEMBERS: OrgMember[] = [
  {
    id: 'org-1',
    category: 'pembina',
    categoryLabel: 'Penyelenggara / Yayasan',
    position: 'Ketua Yayasan',
    name: 'KH. Drs. Sholahuddin Malik',
    title: '',
    subText: 'Yayasan Pendidikan Az Zahrah',
    order: 1,
  },
  {
    id: 'org-2',
    category: 'komite',
    categoryLabel: 'Mitra Wali Murid',
    position: 'Ketua Komite Madrasah',
    name: 'H. Sudarmanto',
    title: 'S.E.',
    subText: 'Komite Madrasah & Perwakilan Wali Santri',
    order: 2,
  },
  {
    id: 'org-3',
    category: 'pimpinan',
    categoryLabel: 'Kepala Madrasah',
    position: 'Kepala Madrasah',
    name: 'Dr. H. Ahmad Fauzi',
    title: 'M.Pd.I',
    subText: 'Penanggung Jawab Utama Kebijakan & Akademik',
    order: 3,
  },
  {
    id: 'org-4',
    category: 'waka',
    categoryLabel: 'Wakil Kepala Madrasah',
    position: 'Waka Kurikulum',
    name: 'Dra. Hj. Siti Maimunah',
    title: 'M.Pd',
    subText: 'Pengembangan Pembelajaran & Kurikulum Merdeka',
    order: 4,
  },
  {
    id: 'org-5',
    category: 'waka',
    categoryLabel: 'Wakil Kepala Madrasah',
    position: 'Waka Kesiswaan',
    name: 'Ust. M. Ridlwan',
    title: 'S.Pd.I',
    subText: 'Pembinaan Prestasi & IPNU-IPPNU',
    order: 5,
  },
  {
    id: 'org-6',
    category: 'waka',
    categoryLabel: 'Wakil Kepala Madrasah',
    position: 'Waka Sarpras & IT',
    name: 'Nurul Hidayati',
    title: 'M.Cs',
    subText: 'Laboratorium & Digital Infrastructure',
    order: 6,
  },
  {
    id: 'org-7',
    category: 'waka',
    categoryLabel: 'Wakil Kepala Madrasah',
    position: 'Waka Humas & Riset',
    name: 'Ust. Danang Hidayat',
    title: 'M.Si',
    subText: 'Kemitraan PTN & Riset Sains MYRES',
    order: 7,
  },
  {
    id: 'org-8',
    category: 'unit',
    categoryLabel: 'Unit Pelaksana Khusus',
    position: 'Lembaga Tahfidzul Qur’an',
    name: 'Ust. Muhammad Sholeh',
    title: 'Lc., M.Ag',
    subText: 'Pengasuh Halaqah & Qiraah Bersanad',
    order: 8,
  },
  {
    id: 'org-9',
    category: 'unit',
    categoryLabel: 'Unit Pelaksana Khusus',
    position: 'Bimbingan & Konseling (BK)',
    name: 'Nia Wardani',
    title: 'S.Psi., M.A.',
    subText: 'Konsultasi Psikologi & Bimbingan Karir Santri',
    order: 9,
  },
  {
    id: 'org-10',
    category: 'unit',
    categoryLabel: 'Unit Pelaksana Khusus',
    position: 'Kepala Tata Usaha (TU)',
    name: 'Achmad Syaifullah',
    title: 'S.AP',
    subText: 'Pelayanan Administrasi & Kearsipan Madrasah',
    order: 10,
  },
];

// 1. INITIAL PROGRAM UNGGULAN
export const INITIAL_PROGRAMS: FeaturedProgram[] = [
  {
    id: 'prog-1',
    title: "Tahfidzul Qur'an Bersanad (5 - 30 Juz)",
    badge: 'Program Utama 01',
    category: 'Tahfidz Al-Qur’an',
    description: "Dirancang dengan sistem pendampingan halaqah eksklusif (1 ustadz membina 10-12 santri). Santri dibimbing menghafal dengan kaidah tajwid tahsin standar riwayat Hafsh ‘an ‘Ashim, pembiasaan setoran (tasmi’) satu juz sekali duduk, serta sertifikasi sanad muttashil sampai Rasulullah SAW.",
    features: [
      'Jalur Reguler Aliyah: Target tuntas minimal 3 - 5 Juz Mutqin',
      'Kelas Khusus Tahfidz: Target tuntas 30 Juz & Uji Publik Terbuka',
      'Beasiswa SPP 100% bagi santri yang hafal 5 juz ke atas'
    ],
    scholarshipInfo: 'Beasiswa SPP 100% bagi hafal 5 juz ke atas',
    imageUrl: DEFAULT_ASSETS.tahfidz,
    order: 1,
  },
  {
    id: 'prog-2',
    title: 'Madrasah Riset Saintifik (Science Research Center)',
    badge: 'Program Utama 02',
    category: 'Riset & Sains',
    description: "MA Az Zahrah Pasuruan ditunjuk sebagai percontohan Madrasah Riset di Jawa Timur. Setiap siswa dibekali metodologi penelitian ilmiah sejak kelas X, melakukan riset lapangan berbasis potensi lokal Pasuruan, serta didampingi menuju kompetisi prestisius MYRES Kemenag, LKIR BRIN, dan KOPSI.",
    features: [
      'Pembimbing lulusan S2 Bioteknologi ITS dan sains ternama',
      'Kerjasama laboratorium dengan universitas & balai penelitian',
      'Fasilitas jurnal ilmiah internal madrasah "Az-Zahrah Scientia"'
    ],
    scholarshipInfo: 'Peraih Medali Emas MYRES Nasional Kemenag RI 2026',
    imageUrl: DEFAULT_ASSETS.students,
    order: 2,
  },
  {
    id: 'prog-3',
    title: 'Robotika, Internet of Things (IoT) & Coding',
    badge: 'Program Unggulan 03',
    category: 'Teknologi & Digital',
    description: 'Santri dilatih merakit mikrokontroler Arduino/ESP32, sensor otomatisasi pertanian perkotaan, robot mobile pemadam api, serta dasar algoritma pemrograman Python & Web Development modern.',
    features: [
      'Praktikum IoT smart home & mikrokontroler mikrolab',
      'Laboratorium coding komputer terpadu dengan koneksi fiber optic',
      'Juara 1 Kompetisi Robotika Maze Solving Jawa Timur'
    ],
    imageUrl: DEFAULT_ASSETS.students,
    order: 3,
  },
  {
    id: 'prog-4',
    title: 'Kajian Kitab Kuning & Percakapan 2 Bahasa Asing',
    badge: 'Program Unggulan 04',
    category: 'Keagamaan & Bahasa',
    description: 'Pembelajaran gramatika Bahasa Arab (Nahwu-Sharaf) dengan kitab Jurumiyyah, Imrithi, dan Alfiyah, dipadukan dengan English Club untuk TOEFL Preparation dan debat bahasa asing aktif.',
    features: [
      'Sorogan & bandongan kitab turats bersama masyayikh pesantren',
      'Language Fair: English & Arabic Speech Contest tiap semester',
      'Bimbingan seleksi beasiswa kuliah ke Timur Tengah & Al-Azhar Mesir'
    ],
    imageUrl: DEFAULT_ASSETS.principal,
    order: 4,
  },
];

// 2. INITIAL PEMINATAN AKADEMIK
export const INITIAL_MAJORS: AcademicMajor[] = [
  {
    id: 'major-1',
    code: 'MIPA',
    name: 'MIPA (Matematika & Ilmu Pengetahuan Alam)',
    badge: 'Peminatan Unggulan 01',
    capacity: '3 Rombel (108 Santri)',
    description: 'Menyiapkan santri menjadi saintis muslim, dokter, insinyur, dan praktisi data teknologi masa depan. Pendekatan praktikum laboratorium intensif dan pengerjaan proyek riset inovatif.',
    subjects: 'Fisika Terapan, Kimia Analitik, Biologi Sel, Matematika Lanjut, Informatika Coding.',
    programs: 'Klinik Olimpiade Sains (OSN/KSM), Inkubasi Karya Ilmiah Remaja MYRES, Praktikum Laboratorium Terpadu.',
    careerOpportunities: 'Fakultas Kedokteran, Farmasi, Teknik Informatika, Teknik Elektro, Bioteknologi (ITS, UNAIR, UB).',
    order: 1,
  },
  {
    id: 'major-2',
    code: 'IPS',
    name: 'IPS (Ilmu Pengetahuan Sosial & Entrepreneurship)',
    badge: 'Peminatan Unggulan 02',
    capacity: '2 Rombel (72 Santri)',
    description: 'Menyiapkan santri berjiwa kepemimpinan, kritis terhadap dinamika sosial, serta terampil dalam analisis ekonomi dan kewirausahaan syariah di era digital.',
    subjects: 'Sosiologi Terapan, Ekonomi Bisnis Digital, Geografi Spasial, Sejarah Peradaban, Akuntansi Syariah.',
    programs: 'Model United Nations (MUN), Debat Bahasa, Inkubator Santripreneur, Kuliah Umum Pasar Modal Syariah.',
    careerOpportunities: 'Fakultas Hukum, Manajemen Bisnis, Ilmu Komunikasi, Hubungan Internasional, Administrasi Publik.',
    order: 2,
  },
  {
    id: 'major-3',
    code: 'IIK',
    name: 'Ilmu-Ilmu Keagamaan (IIK / Keagamaan)',
    badge: 'Peminatan Unggulan 03',
    capacity: '2 Rombel (72 Santri)',
    description: "Peminatan khusus calon ulama, da'i intelek, dan ahli fatwa. Menitikberatkan pada pembacaan kitab turats orisinil, metodologi istinbath hukum (Ushul Fiqih), dan kemahiran Bahasa Arab lisan maupun tulisan.",
    subjects: 'Ilmu Hadits, Ushul Fiqih, Fiqih Muamalah, Bahasa Arab Fushah, Balaghah, Ilmu Kalam & Tasawuf.',
    programs: 'Halaqah Bahtsul Masail, Sorogan Kitab Fathul Qorib & Fathul Wahhab, Bimbingan Seleksi Kemenag ke Mesir.',
    careerOpportunities: 'Universitas Al-Azhar Kairo Mesir, UIN Sunan Ampel, UIN Malang, Ma’had Aly, Fakultas Syariah & Hukum Islam.',
    order: 3,
  },
];

// 3. INITIAL DOKUMEN LEGALITAS
export const INITIAL_LEGAL_DOCS: LegalDocument[] = [
  {
    id: 'legal-1',
    title: 'Surat Keputusan Izin Operasional Satuan Pendidikan Madrasah',
    documentNumber: 'Kd.13.34/4/PP.00.6/124/2008',
    issuer: 'Kantor Wilayah Kementerian Agama Provinsi Jawa Timur',
    year: '2008',
    category: 'Legalitas Kemenag',
    order: 1,
  },
  {
    id: 'legal-2',
    title: 'Sertifikat Akreditasi Peringkat A (Unggul)',
    documentNumber: '1347/BAN-SM/SK/2021',
    issuer: 'Badan Akreditasi Nasional Sekolah/Madrasah (BAN-S/M)',
    year: '2021',
    category: 'Akreditasi',
    order: 2,
  },
  {
    id: 'legal-3',
    title: 'Nomor Pokok Sekolah Nasional (NPSN)',
    documentNumber: '20584912',
    issuer: 'Kementerian Pendidikan, Kebudayaan, Riset & Teknologi RI',
    year: '2008',
    category: 'Legalitas Kemenag',
    order: 3,
  },
  {
    id: 'legal-4',
    title: 'Nomor Statistik Madrasah (NSM)',
    documentNumber: '131235750009',
    issuer: 'Kementerian Agama Republik Indonesia',
    year: '2008',
    category: 'Legalitas Kemenag',
    order: 4,
  },
  {
    id: 'legal-5',
    title: 'Pengesahan Akta Notaris Yayasan & Kemenkumham RI',
    documentNumber: 'AHU-0012948.AH.01.04.Tahun 2008',
    issuer: 'Kementerian Hukum dan HAM Republik Indonesia',
    year: '2008',
    category: 'Yayasan',
    order: 5,
  },
  {
    id: 'legal-6',
    title: 'Nomor Pokok Wajib Pajak (NPWP) Satuan Pendidikan',
    documentNumber: '02.482.918.4-651.000',
    issuer: 'Kantor Pelayanan Pajak Pratama Pasuruan',
    year: '2009',
    category: 'Perpajakan',
    order: 6,
  },
];

// 4. INITIAL SEJARAH PENDIRIAN & MILESTONES
export const INITIAL_HISTORY_MILESTONES: HistoryMilestone[] = [
  {
    id: 'hist-1',
    year: 'Tahun 2008',
    title: 'Pendirian & Izin Operasional Kemenag',
    description: 'MA Az Zahrah resmi memperoleh izin operasional dari Kantor Wilayah Kementerian Agama Provinsi Jawa Timur dengan angkatan pertama santri.',
    order: 1,
  },
  {
    id: 'hist-2',
    year: 'Tahun 2015',
    title: 'Perolehan Akreditasi A & Perluasan Gedung Madrasah',
    description: 'Meraih predikat Akreditasi A (Unggul) dari BAN-S/M dan peresmian gedung laboratorium sains terpadu serta aula serbaguna.',
    order: 2,
  },
  {
    id: 'hist-3',
    year: 'Tahun 2021',
    title: 'Peluncuran Madrasah Riset & Program Tahfidz 30 Juz Bersanad',
    description: 'Penetapan MA Az Zahrah sebagai Madrasah Riset Unggulan Kota Pasuruan dan pembukaan asrama ma’had tahfidz intensif.',
    order: 3,
  },
  {
    id: 'hist-4',
    year: 'Tahun 2026 - Sekarang',
    title: 'Era Madrasah Digital & Prestasi Emas Nasional',
    description: 'Pencapaian Medali Emas MYRES Nasional Kemenag RI, transformasi Digital Hub komputer, dan pembukaan SPMB 2027/2028.',
    highlight: true,
    order: 4,
  },
];

// 5. INITIAL TUJUAN POKOK PENDIDIKAN
export const INITIAL_EDUCATIONAL_GOALS: EducationalGoal[] = [
  {
    id: 'goal-1',
    title: '1. Kematangan Spiritual & Ibadah',
    description: 'Siswa istiqamah dalam shalat berjamaah, berbakti kepada orang tua, mengamalkan adab Islami, dan hafal minimal 3 juz Al-Qur’an.',
    order: 1,
  },
  {
    id: 'goal-2',
    title: '2. Daya Serap Perguruan Tinggi',
    description: 'Minimal 85% lulusan terserap di Perguruan Tinggi Negeri (PTN) melalui jalur SNBP, SNBT, SPAN-PTKIN, dan universitas luar negeri.',
    order: 2,
  },
  {
    id: 'goal-3',
    title: '3. Jiwa Peneliti & Problem Solver',
    description: 'Setiap santri menghasilkan setidaknya satu karya tulis ilmiah atau proyek rekayasa inovasi sebelum kelulusan.',
    order: 3,
  },
  {
    id: 'goal-4',
    title: '4. Kepemimpinan Inklusif',
    description: 'Mencetak kader pemimpin muda yang moderat (tawasuth), berjiwa kebangsaan, dan aktif dalam perkhidmatan masyarakat.',
    order: 4,
  },
];

// 6. INITIAL STRUKTUR KURIKULUM MERDEKA PLUS
export const INITIAL_CURRICULUM: CurriculumStructure[] = [
  {
    id: 'curr-1',
    groupTitle: '1. Kelompok Mata Pelajaran Agama (Ciri Khas Kemenag & Pesantren)',
    category: 'Agama & Pesantren',
    subjects: [
      "Al-Qur'an & Hadits",
      'Akidah & Akhlak',
      'Fiqih & Ushul Fiqih',
      'Sejarah Kebudayaan Islam (SKI)',
      'Bahasa Arab Fushah',
      'Ke-NU-an / Keaswajaan'
    ],
    order: 1,
  },
  {
    id: 'curr-2',
    groupTitle: '2. Kelompok Mata Pelajaran Umum Nasional',
    category: 'Umum Nasional',
    subjects: [
      'Pendidikan Pancasila & Kewarganegaraan',
      'Bahasa Indonesia',
      'Matematika Wajib & Peminatan',
      'Bahasa Inggris Komunikatif',
      'Pendidikan Jasmani, Olahraga & Kesehatan',
      'Seni Budaya & Prakarya Santri'
    ],
    order: 2,
  },
  {
    id: 'curr-3',
    groupTitle: '3. Program Kokurikuler P5-PPRA (Projek Penguatan Karakter)',
    category: 'Projek P5-PPRA',
    description: 'Dilaksanakan 20-25% dari total alokasi jam pelajaran dengan tema-tema solutif bernilai praktis:',
    subjects: [
      'Gaya Hidup Berkelanjutan: Pengolahan limbah mangrove pesisir Pasuruan & bioplastik organik',
      'Kearifan Lokal: Pelestarian seni banjari shalawat dan kaligrafi mushaf Pasuruan',
      'Rekayasa & Teknologi: Rancang bangun alat penghemat air otomatis wudhu masjid',
      'Bhinneka Tunggal Ika: Dialog kerukunan antarumat beragama dan wawasan kebangsaan'
    ],
    order: 3,
  },
];

// 7. INITIAL EKSTRAKURIKULER
export const INITIAL_EXTRACURRICULARS: ExtracurricularItem[] = [
  {
    id: 'ekskul-1',
    name: 'Pimpinan Komisariat IPNU - IPPNU',
    category: 'Organisasi & Kepemimpinan',
    badge: 'Wajib Anggota',
    desc: 'Wadah pengkaderan santri Nahdlatul Ulama, melatih kepemimpinan, persidangan, jurnalistik, dan kegiatan sosial.',
    schedule: 'Jumat sore & Ahad berkala',
    order: 1,
  },
  {
    id: 'ekskul-2',
    name: 'Klub Riset & KIR MYRES',
    category: 'Akademik & Sains',
    badge: 'Medali Emas Kemenag',
    desc: 'Bimbingan intensif penyusunan karya tulis ilmiah, eksperimen laboratorium, dan keikutsertaan lomba riset nasional.',
    schedule: 'Sabtu pagi',
    order: 2,
  },
  {
    id: 'ekskul-3',
    name: 'Robotika & Smart IoT Coding',
    category: 'Teknologi & Digital',
    badge: 'Juara Jatim',
    desc: 'Praktikum robot maze-solving, line follower, mikroprosesor Arduino, dan pembuatan aplikasi web modern.',
    schedule: 'Jumat sore',
    order: 3,
  },
  {
    id: 'ekskul-4',
    name: 'Seni Hadrah & Banjari Shalawat',
    category: 'Kesenian Islami',
    badge: 'Favorit Santri',
    desc: 'Pelatihan pukulan terbang banjari kontemporer, qashidah klasik, dan vokal nada merdu festival shalawat.',
    schedule: 'Kamis malam & Sabtu sore',
    order: 4,
  },
  {
    id: 'ekskul-5',
    name: 'Pencak Silat Pagar Nusa',
    category: 'Bela Diri & Olahraga',
    badge: 'Juara Nasional',
    desc: 'Seni bela diri warisan para pendekar dan ulama NU untuk pembentukan ketahanan fisik, mental, dan tawadhu.',
    schedule: 'Jumat sore & Ahad pagi',
    order: 5,
  },
  {
    id: 'ekskul-6',
    name: 'Pramuka Penegak Ambalan Az Zahrah',
    category: 'Kepanduan',
    badge: 'Aktif Terampil',
    desc: 'Pelatihan survival, tali temali, penjelajahan alam bebas, perkemahan bakti santri, dan tanggap darurat bencana.',
    schedule: 'Jumat siang',
    order: 6,
  },
  {
    id: 'ekskul-7',
    name: 'Palang Merah Remaja (PMR Wira)',
    category: 'Kemanusiaan',
    badge: 'Kemanusiaan',
    desc: 'Edukasi pertolongan pertama pada kecelakaan (P3K), donor darah berkala, dan sanitasi kesehatan madrasah.',
    schedule: 'Sabtu pagi',
    order: 7,
  },
  {
    id: 'ekskul-8',
    name: 'English & Arabic Debate Club',
    category: 'Bahasa Asing',
    badge: 'Bilingual',
    desc: 'Asah ketangkasan argumentasi ilmiah dalam Bahasa Inggris dan Bahasa Arab, public speaking, dan persiapan kuliah LN.',
    schedule: 'Sabtu pagi',
    order: 8,
  },
  {
    id: 'ekskul-9',
    name: 'Klub Futsal & Bola Voli',
    category: 'Olahraga Prestasi',
    badge: 'Sportivitas',
    desc: 'Latihan taktik olahraga beregu, turnamen antar-madrasah, dan pembinaan kebugaran jasmani santri.',
    schedule: 'Jumat sore',
    order: 9,
  },
];

// 8. INITIAL ALUMNI HIGHLIGHTS & TRACER STUDIES
export const INITIAL_ALUMNI_HIGHLIGHTS: AlumniHighlight[] = [
  {
    id: 'alm-1',
    campusName: 'UNAIR & ITS',
    facultyDesc: 'Kedokteran & Teknik',
    badge: 'Jalur SNBP/SNBT',
    order: 1,
  },
  {
    id: 'alm-2',
    campusName: 'UB & UM',
    facultyDesc: 'Sains & Pendidikan',
    badge: 'Jalur SNBT',
    order: 2,
  },
  {
    id: 'alm-3',
    campusName: 'UIN Malang',
    facultyDesc: 'Kedokteran & Farmasi',
    badge: 'SPAN-PTKIN',
    order: 3,
  },
  {
    id: 'alm-4',
    campusName: 'Al-Azhar Kairo',
    facultyDesc: 'Syariah & Ushuluddin',
    badge: 'Beasiswa Kemenag',
    order: 4,
  },
];

export const INITIAL_TRACER_STUDIES: TracerStudyEntry[] = [
  {
    id: 'tracer-1',
    name: 'Ahmad Zaki Fauzan, S.T.',
    graduationYear: '2021',
    activity: 'Kuliah D3/S1/S2',
    campusOrCompany: 'Institut Teknologi Sepuluh Nopember (ITS)',
    phone: '081234567801',
    status: 'Terverifikasi',
    submittedAt: '2026-08-14 10:15',
  },
  {
    id: 'tracer-2',
    name: 'Fatimah Azzahra, Lc.',
    graduationYear: '2020',
    activity: 'Khidmah Pesantren',
    campusOrCompany: 'Universitas Al-Azhar Kairo Mesir',
    phone: '081234567802',
    status: 'Terverifikasi',
    submittedAt: '2026-08-20 14:30',
  },
  {
    id: 'tracer-3',
    name: 'Muhammad Ilham Akbar',
    graduationYear: '2023',
    activity: 'Bekerja / Wiraswasta',
    campusOrCompany: 'Software House & Agensi Digital Malang',
    phone: '081234567803',
    status: 'Terverifikasi',
    submittedAt: '2026-09-02 09:20',
  },
];
