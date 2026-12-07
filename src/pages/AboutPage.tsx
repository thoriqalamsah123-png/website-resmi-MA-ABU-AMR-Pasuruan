import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  ShieldCheck,
  Users,
  Compass,
  Award,
  CheckCircle2,
  Calendar,
  Building,
  Network,
  ZoomIn,
  X,
  Sparkles
} from 'lucide-react';
import { SiteSettings, OrgMember, OrgSettings, LegalDocument, HistoryMilestone, EducationalGoal } from '../types';
import { StorageService } from '../services/storageService';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

interface Props {
  settings: SiteSettings;
  activeTab?: string;
  onNavigate: (page: string, param?: string) => void;
}

export const AboutPage: React.FC<Props> = ({ settings, activeTab = 'profil', onNavigate }) => {
  const [tab, setTab] = useState<'profil' | 'sejarah' | 'visi-misi' | 'struktur'>(
    activeTab === 'sejarah'
      ? 'sejarah'
      : activeTab === 'visi-misi'
      ? 'visi-misi'
      : activeTab === 'struktur'
      ? 'struktur'
      : 'profil'
  );

  const [orgMembers, setOrgMembers] = useState<OrgMember[]>(() => StorageService.getOrgMembers());
  const [orgSettings, setOrgSettings] = useState<OrgSettings>(() => StorageService.getOrgSettings());
  const [legalDocs, setLegalDocs] = useState<LegalDocument[]>(() => StorageService.getLegalDocs());
  const [historyMilestones, setHistoryMilestones] = useState<HistoryMilestone[]>(() => StorageService.getHistoryMilestones());
  const [educationalGoals, setEducationalGoals] = useState<EducationalGoal[]>(() => StorageService.getEducationalGoals());
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab === 'sejarah' || activeTab === 'visi-misi' || activeTab === 'struktur' || activeTab === 'profil') {
      setTab(activeTab);
    }
  }, [activeTab]);

  useEffect(() => {
    const handleUpdate = () => {
      setOrgMembers(StorageService.getOrgMembers());
      setOrgSettings(StorageService.getOrgSettings());
      setLegalDocs(StorageService.getLegalDocs());
      setHistoryMilestones(StorageService.getHistoryMilestones());
      setEducationalGoals(StorageService.getEducationalGoals());
    };
    window.addEventListener('ma_azzahrah_data_updated', handleUpdate);
    return () => window.removeEventListener('ma_azzahrah_data_updated', handleUpdate);
  }, []);

  return (
    <div className="space-y-10 pb-16">
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: 'Profil Madrasah', page: 'profil' },
          {
            label:
              tab === 'profil'
                ? 'Tentang Madrasah'
                : tab === 'sejarah'
                ? 'Sejarah Pendirian'
                : tab === 'visi-misi'
                ? 'Visi, Misi & Tujuan'
                : 'Struktur Organisasi',
          },
        ]}
        onNavigate={onNavigate}
      />

      {/* Header Banner */}
      <section className="bg-[#EFECE4] border-y border-[#E2DDD3] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
            Profil Institusi
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141923]">
            {settings.schoolName}
          </h1>
          <p className="text-[#4B5565] text-sm max-w-2xl leading-relaxed">
            Mengenal lebih dekat sejarah, jati diri, visi-misi, dan tata kelola kepemimpinan MA AZ ZAHRAH Kota Pasuruan dalam mencetak generasi ulama intelek.
          </p>

          {/* Interactive Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[#E2DDD3]">
            <button
              onClick={() => setTab('profil')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                tab === 'profil'
                  ? 'bg-[#13294B] text-white border-[#13294B]'
                  : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
              }`}
            >
              Identitas & Legalitas
            </button>
            <button
              onClick={() => setTab('sejarah')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                tab === 'sejarah'
                  ? 'bg-[#13294B] text-white border-[#13294B]'
                  : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
              }`}
            >
              Sejarah Pendirian
            </button>
            <button
              onClick={() => setTab('visi-misi')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                tab === 'visi-misi'
                  ? 'bg-[#13294B] text-white border-[#13294B]'
                  : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
              }`}
            >
              Visi, Misi & Nilai Dasar
            </button>
            <button
              onClick={() => setTab('struktur')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                tab === 'struktur'
                  ? 'bg-[#13294B] text-white border-[#13294B]'
                  : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
              }`}
            >
              Struktur Organisasi
            </button>
          </div>
        </div>
      </section>

      {/* Main Tab Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* TAB 1: IDENTITAS & LEGALITAS */}
        {tab === 'profil' && (
          <div className="space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <h2 className="font-editorial text-2xl font-bold text-[#141923]">
                  Madrasah Aliyah Berdaya Saing Global di Pasuruan
                </h2>
                <p className="text-xs sm:text-sm text-[#4B5565] leading-relaxed">
                  MA AZ ZAHRAH Kota Pasuruan merupakan satuan pendidikan formal jenjang Madrasah Aliyah di bawah naungan Kementerian Agama Republik Indonesia. Berlokasi strategis di Jl. Gatot Subroto Petahunan Gadingrejo, madrasah ini didirikan untuk menjawab kerinduan umat akan lembaga pendidikan tingkat atas yang kokoh akidah Aswaja-nya, fasih kitab turats-nya, serta unggul dalam penguasaan sains teknologi modern.
                </p>
                <p className="text-xs sm:text-sm text-[#4B5565] leading-relaxed">
                  Dengan akreditasi <strong>{settings.accreditation || 'A (Unggul)'}</strong> dari Badan Akreditasi Nasional Sekolah/Madrasah (BAN-S/M), {settings.shortName} terus memperluas kemitraan strategis dengan perguruan tinggi negeri di Indonesia dan Timur Tengah, lembaga riset sains, serta industri teknologi.
                </p>
                {settings.legalSummary && (
                  <div className="p-4 rounded-xl bg-[#EBF0F7] border border-[#13294B]/20 text-xs text-[#13294B] leading-relaxed">
                    {settings.legalSummary}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5">
                <div className="bg-white rounded-xl border border-[#E2DDD3] shadow-xs p-6 space-y-4">
                  <h3 className="font-editorial text-lg font-bold text-[#141923] border-b border-[#EFECE4] pb-3">
                    Data Pokok Pendidikan Madrasah
                  </h3>
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between py-1 border-b border-[#EFECE4]">
                      <span className="text-[#4B5565]">Nama Madrasah</span>
                      <span className="font-semibold text-[#141923] text-right">{settings.schoolName}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#EFECE4]">
                      <span className="text-[#4B5565]">NPSN</span>
                      <span className="font-semibold text-[#141923] font-mono-data">{settings.npsn}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#EFECE4]">
                      <span className="text-[#4B5565]">NSM (Nomor Statistik)</span>
                      <span className="font-semibold text-[#141923] font-mono-data">{settings.nsm}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#EFECE4]">
                      <span className="text-[#4B5565]">Status Akreditasi</span>
                      <span className="font-semibold text-[#8C6723]">{settings.accreditation}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#EFECE4]">
                      <span className="text-[#4B5565]">Jenjang Pendidikan</span>
                      <span className="font-semibold text-[#141923]">{settings.educationLevel || 'Madrasah Aliyah (Setara SMA)'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#EFECE4]">
                      <span className="text-[#4B5565]">Penyelenggara</span>
                      <span className="font-semibold text-[#141923]">{settings.foundationName || 'Yayasan Pendidikan Islam Az Zahrah'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#EFECE4]">
                      <span className="text-[#4B5565]">Kemenag Wilayah</span>
                      <span className="font-semibold text-[#141923]">{settings.kemenagRegion || 'Kantor Kemenag Kota Pasuruan'}</span>
                    </div>
                    {settings.operationalPermit && (
                      <div className="flex justify-between py-1">
                        <span className="text-[#4B5565]">Izin Operasional</span>
                        <span className="font-semibold text-[#141923] font-mono text-[11px]">{settings.operationalPermit}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Dokumen & Sertifikat Legalitas Resmi (Full-width section) */}
            <div className="p-6 rounded-2xl bg-white border border-[#E2DDD3] shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-[#13294B]" />
                  <div>
                    <h3 className="font-editorial text-lg font-bold text-[#141923]">
                      Dokumen Legalitas & Perizinan Resmi ({legalDocs.length})
                    </h3>
                    <p className="text-xs text-[#4B5565]">
                      Seluruh dokumen perizinan, akreditasi, dan nomor pokok kelembagaan resmi madrasah.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                {legalDocs.map((doc) => (
                  <div key={doc.id} className="p-4 rounded-xl border border-[#E2DDD3] bg-[#F8F6F1]/70 hover:border-[#13294B]/40 transition-all space-y-2 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6723]">
                          {doc.category}
                        </span>
                        <span className="text-[11px] font-mono-data text-[#4B5565]">{doc.year}</span>
                      </div>
                      <h4 className="font-bold text-xs sm:text-sm text-[#141923] leading-tight">
                        {doc.title}
                      </h4>
                      <div className="text-[11px] text-[#4B5565] font-mono bg-white px-2.5 py-1 rounded border border-[#E2DDD3] break-all">
                        No: <strong className="text-[#141923]">{doc.documentNumber}</strong>
                      </div>
                      <p className="text-[11px] text-[#4B5565]">
                        Penerbit: {doc.issuer}
                      </p>
                    </div>
                    {doc.fileUrl && (
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#13294B] hover:text-[#8C6723] hover:underline pt-1"
                      >
                        <span>Lihat Berkas Dokumen</span>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Core Values / Nilai Utama */}
            <div className="space-y-6">
              <h3 className="font-editorial text-2xl font-bold text-[#141923] text-center">
                Tiga Pilar Ruh Pendidikan Kami
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-xl bg-white border border-[#E2DDD3] border-t-2 border-t-[#13294B] space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-[#EBF0F7] text-[#13294B] flex items-center justify-center font-bold font-mono-data">
                    01
                  </div>
                  <h4 className="font-bold text-base text-[#141923]">Al-Akhlaqul Karimah (Integritas Moral)</h4>
                  <p className="text-xs text-[#4B5565] leading-relaxed">
                    Pondasi budi pekerti luhur, ta'dzim kepada guru dan orang tua, serta pengamalan ajaran Islam rahmatan lil 'alamin.
                  </p>
                </div>
                <div className="p-6 rounded-xl bg-white border border-[#E2DDD3] border-t-2 border-t-[#B68D40] space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-[#EFECE4] text-[#8C6723] flex items-center justify-center font-bold font-mono-data">
                    02
                  </div>
                  <h4 className="font-bold text-base text-[#141923]">Al-Isti'dadul 'Ilmiy (Ketajaman Saintifik)</h4>
                  <p className="text-xs text-[#4B5565] leading-relaxed">
                    Kapasitas berpikir kritis, eksplorasi riset empiris, dan kecakapan teknologi informasi yang adaptif terhadap zaman.
                  </p>
                </div>
                <div className="p-6 rounded-xl bg-white border border-[#E2DDD3] border-t-2 border-t-[#13294B] space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-[#EBF0F7] text-[#13294B] flex items-center justify-center font-bold font-mono-data">
                    03
                  </div>
                  <h4 className="font-bold text-base text-[#141923]">Al-Khidmah Lil Ummah (Pengabdian Umat)</h4>
                  <p className="text-xs text-[#4B5565] leading-relaxed">
                    Menumbuhkan jiwa kepedulian sosial, kepekaan lingkungan hidup pesisir Pasuruan, dan kepemimpinan transformatif.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SEJARAH PENDIRIAN */}
        {tab === 'sejarah' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="space-y-4">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
                Napak Tilas & Perjalanan
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#141923]">
                Sejarah Pendirian MA AZ ZAHRAH Kota Pasuruan
              </h2>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-[#4B5565] leading-relaxed">
              {(settings.historyNarrative
                ? settings.historyNarrative.split(/\n\n+/).filter((p) => p.trim().length > 0)
                : [
                    'Berawal dari kegelisahan para tokoh ulama, cendekiawan muslim, dan tokoh masyarakat di kawasan Gadingrejo Kota Pasuruan pada awal dekade 2000-an. Kota Pasuruan yang masyhur sebagai Kota Santri dan episentrum pergerakan ulama memerlukan lembaga pendidikan tingkat menengah atas (Aliyah) yang mampu merajut dua kutub: kedalaman ilmu agama khas pesantren salaf dan kecanggihan ilmu pengetahuan umum (sains dan teknologi).',
                    'Melalui musyawarah mufakat para kyai sepuh dan pengurus yayasan, didirikanlah Madrasah Aliyah Az Zahrah dengan menempati lahan wakaf di Jalan Gatot Subroto Petahunan Gadingrejo. Nama "Az Zahrah" diambil dari gelar mulia Sayyidah Fatimah Az-Zahra binti Rasulillah SAW, yang bermakna "Yang Berkilau dan Suci", dengan doa agar madrasah ini selalu memancarkan cahaya ilmu yang menerangi umat.',
                    'Seiring berjalannya waktu, MA Az Zahrah membuktikan diri melalui transformasi berkelanjutan: mendirikan gedung madrasah terpadu, melengkapi laboratorium riset sains dan multimedia modern, merintis program tahfidzul qur’an bersanad, dan mengantarkan santri-santrinya menembus panggung prestasi nasional seperti MYRES Kemenag RI, Olimpiade Sains, serta menembus perguruan tinggi negeri favorit dan Universitas Al-Azhar di Kairo, Mesir.'
                  ]
              ).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {/* Milestones Timeline (Dynamic from StorageService) */}
            <div className="pt-6 border-t border-[#E2DDD3] space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-xl font-bold text-[#141923]">
                  Tonggak Sejarah Perjalanan Madrasah ({historyMilestones.length})
                </h3>
              </div>

              <div className="space-y-6 border-l-2 border-[#13294B] pl-6 ml-3">
                {historyMilestones.map((milestone) => (
                  <div key={milestone.id} className="relative">
                    <span className={`absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full ring-4 ring-[#F8F6F1] ${milestone.highlight ? 'bg-[#B68D40]' : 'bg-[#13294B]'}`}></span>
                    <span className={`text-xs font-bold font-mono-data ${milestone.highlight ? 'text-[#8C6723]' : 'text-[#13294B]'}`}>
                      {milestone.year}
                    </span>
                    <h4 className="font-bold text-sm text-[#141923] mt-0.5">
                      {milestone.title}
                    </h4>
                    <p className="text-xs text-[#4B5565] mt-1 leading-relaxed">
                      {milestone.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: VISI, MISI & TUJUAN */}
        {tab === 'visi-misi' && (
          <div className="max-w-4xl mx-auto space-y-10">
            {/* Visi */}
            <div className="bg-[#13294B] text-white rounded-2xl p-7 sm:p-10 space-y-3 text-center border border-[#0B1B34]">
              <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#E0BE74]">
                Visi Institusi
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-white italic leading-snug">
                "{settings.visionText || 'Terwujudnya Generasi Ulil Albab yang Unggul dalam Imtaq dan Iptek, Berakhlak Mulia, Berwawasan Lingkungan, serta Mampu Bersaing di Tingkat Nasional dan Global'}"
              </h2>
            </div>

            {/* Misi */}
            <div className="space-y-4">
              <h3 className="font-editorial text-2xl font-bold text-[#141923]">
                Misi {settings.schoolName}
              </h3>
              <div className="space-y-3">
                {(settings.missionText
                  ? settings.missionText.split('\n').filter((m) => m.trim().length > 0)
                  : [
                      'Menyelenggarakan pendidikan Islam berbasis Ahlussunnah wal Jama’ah an-Nahdliyyah yang mengedepankan keteladanan akhlak santri.',
                      'Melaksanakan pembelajaran sains dan teknologi riset secara inovatif, saintifik, dan berorientasi pada pemecahan masalah nyata umat.',
                      'Mengembangkan program Tahfidzul Qur’an dan kajian kitab turats secara berkesinambungan dengan asatidz bersanad muttashil.',
                      'Menumbuhkan budaya literasi, kemampuan dwibahasa (Arab & Inggris aktif), dan literasi digital santri.',
                      'Menciptakan lingkungan madrasah yang asri, bersih, ramah anak, dan peduli terhadap kelestarian ekosistem lingkungan hidup.',
                      'Membangun jejaring kemitraan dengan perguruan tinggi terkemuka, pesantren, dan dunia usaha untuk memperluas masa depan santri.'
                    ]
                ).map((misi, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-[#E2DDD3]">
                    <div className="w-6 h-6 rounded-lg bg-[#EBF0F7] text-[#13294B] flex items-center justify-center font-bold font-mono-data text-xs shrink-0 mt-0.5">
                      {idx + 1}
                    </div>
                    <p className="text-xs sm:text-sm text-[#141923] leading-relaxed">{misi}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tujuan Pendidikan (Dynamic from StorageService) */}
            <div className="space-y-4 pt-4 border-t border-[#E2DDD3]">
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-2xl font-bold text-[#141923]">
                  Tujuan Pokok Pendidikan ({educationalGoals.length})
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {educationalGoals.map((goal) => (
                  <div key={goal.id} className="p-4 rounded-xl bg-white border border-[#E2DDD3] space-y-2 hover:border-[#13294B]/40 transition-all shadow-2xs">
                    <h4 className="font-bold text-xs sm:text-sm text-[#13294B]">
                      {goal.title}
                    </h4>
                    <p className="text-xs text-[#4B5565] leading-relaxed">
                      {goal.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: STRUKTUR ORGANISASI */}
        {tab === 'struktur' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
                Tata Kelola & Manajemen
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#141923]">
                Struktur Organisasi MA Az Zahrah
              </h2>
              <p className="text-xs text-[#4B5565]">
                {orgSettings.periodText || 'Masa Khidmat 2024 - 2028 · Kepemimpinan Profesional Berorientasi Pelayanan'}
              </p>
            </div>

            {/* Optional Official Bagan / Chart Image */}
            {orgSettings.chartImageUrl && (
              <div className="bg-white p-5 rounded-2xl border border-[#E2DDD3] shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Network className="w-4 h-4 text-[#13294B]" />
                    <h3 className="font-bold text-xs sm:text-sm text-[#141923]">
                      {orgSettings.chartTitle || 'Bagan Resmi Struktur Organisasi MA Az Zahrah'}
                    </h3>
                  </div>
                  <button
                    onClick={() => setLightboxImage(orgSettings.chartImageUrl || null)}
                    className="text-xs font-semibold text-[#13294B] hover:text-[#8C6723] flex items-center gap-1 cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Perbesar Bagan</span>
                  </button>
                </div>
                <div
                  onClick={() => setLightboxImage(orgSettings.chartImageUrl || null)}
                  className="rounded-xl overflow-hidden border border-[#EFECE4] bg-[#F8F6F1] cursor-pointer group relative max-h-96 flex items-center justify-center"
                >
                  <img
                    src={orgSettings.chartImageUrl}
                    alt="Bagan Struktur Organisasi MA Az Zahrah"
                    className="w-full h-auto max-h-96 object-contain transition-transform duration-200 group-hover:scale-[1.01]"
                  />
                  <div className="absolute inset-0 bg-[#0B1B34]/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1.5 backdrop-blur-[1px]">
                    <ZoomIn className="w-4 h-4" />
                    <span>Klik untuk memperbesar bagan</span>
                  </div>
                </div>
              </div>
            )}

            {/* Hierarchical Tree Cards from Dynamic State */}
            <div className="space-y-6">
              {/* Level 1: Yayasan & Komite */}
              {(() => {
                const level1 = orgMembers.filter((m) => m.category === 'pembina' || m.category === 'komite');
                if (level1.length === 0) return null;
                return (
                  <div className="flex flex-wrap items-center justify-center gap-4">
                    {level1.map((m) => (
                      <div
                        key={m.id}
                        className="w-full sm:w-72 p-4 rounded-xl bg-white border border-[#E2DDD3] text-center shadow-xs space-y-1"
                      >
                        <p className="text-[11px] font-semibold text-[#4B5565] uppercase tracking-wide">
                          {m.position}
                        </p>
                        {m.photoUrl && (
                          <div className="w-12 h-12 mx-auto rounded-full overflow-hidden border border-[#E2DDD3] my-1">
                            <img src={m.photoUrl} alt={m.name} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <p className="font-bold text-sm text-[#141923]">
                          {m.name}{m.title ? `, ${m.title}` : ''}
                        </p>
                        {m.subText && <p className="text-xs text-[#8C6723]">{m.subText}</p>}
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* Level 2: Kepala Madrasah / Pimpinan */}
              {(() => {
                const level2 = orgMembers.filter((m) => m.category === 'pimpinan');
                if (level2.length === 0) return null;
                return (
                  <div className="flex justify-center">
                    {level2.map((m) => (
                      <div
                        key={m.id}
                        className="w-full sm:w-80 p-5 rounded-xl bg-[#13294B] text-white text-center shadow-md border border-[#0B1B34] space-y-1.5"
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E0BE74]">
                          {m.position}
                        </p>
                        {m.photoUrl && (
                          <div className="w-14 h-14 mx-auto rounded-full overflow-hidden border-2 border-[#B68D40] my-1">
                            <img src={m.photoUrl} alt={m.name} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <h3 className="font-editorial text-lg font-bold">
                          {m.name}{m.title ? `, ${m.title}` : ''}
                        </h3>
                        {m.subText && <p className="text-xs text-slate-200">{m.subText}</p>}
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* Level 3: Wakil Kepala Madrasah (Waka) */}
              {(() => {
                const level3 = orgMembers.filter((m) => m.category === 'waka');
                if (level3.length === 0) return null;
                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {level3.map((m) => (
                      <div
                        key={m.id}
                        className="p-4 rounded-xl bg-white border border-[#E2DDD3] shadow-xs text-center space-y-1"
                      >
                        <span className="text-[10px] font-bold text-[#8C6723] uppercase block tracking-wide">
                          {m.position}
                        </span>
                        {m.photoUrl && (
                          <div className="w-10 h-10 mx-auto rounded-full overflow-hidden border border-[#E2DDD3] my-1">
                            <img src={m.photoUrl} alt={m.name} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <h4 className="font-bold text-xs text-[#141923]">
                          {m.name}{m.title ? `, ${m.title}` : ''}
                        </h4>
                        {m.subText && <p className="text-[11px] text-[#4B5565] mt-0.5">{m.subText}</p>}
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* Level 4: Unit Pelaksana Khusus & Tata Usaha */}
              {(() => {
                const level4 = orgMembers.filter((m) => m.category === 'unit');
                if (level4.length === 0) return null;
                return (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    {level4.map((m) => (
                      <div
                        key={m.id}
                        className="p-3.5 rounded-lg bg-[#EFECE4]/60 border border-[#E2DDD3] text-center space-y-1"
                      >
                        <p className="text-xs font-bold text-[#141923]">{m.position}</p>
                        {m.photoUrl && (
                          <div className="w-9 h-9 mx-auto rounded-full overflow-hidden border border-[#E2DDD3] my-0.5">
                            <img src={m.photoUrl} alt={m.name} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <p className="text-xs font-semibold text-[#13294B]">
                          {m.name}{m.title ? `, ${m.title}` : ''}
                        </p>
                        {m.subText && <p className="text-[11px] text-[#4B5565]">{m.subText}</p>}
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* Level 5: Pengurus / Anggota Lainnya */}
              {(() => {
                const level5 = orgMembers.filter((m) => m.category === 'lainnya');
                if (level5.length === 0) return null;
                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
                    {level5.map((m) => (
                      <div
                        key={m.id}
                        className="p-3 rounded-lg bg-white border border-[#E2DDD3] text-center space-y-0.5"
                      >
                        <p className="text-[11px] font-bold text-[#4B5565]">{m.position}</p>
                        <p className="text-xs font-semibold text-[#13294B]">
                          {m.name}{m.title ? `, ${m.title}` : ''}
                        </p>
                        {m.subText && <p className="text-[10px] text-[#4B5565]">{m.subText}</p>}
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            {/* Lightbox Modal for Bagan Zoom */}
            {lightboxImage && (
              <div
                className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-xs"
                onClick={() => setLightboxImage(null)}
              >
                <div
                  className="relative max-w-4xl max-h-[90vh] bg-white rounded-2xl overflow-hidden p-2 shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => setLightboxImage(null)}
                    className="absolute top-3 right-3 p-1.5 bg-black/60 hover:bg-black text-white rounded-full transition-colors z-10 cursor-pointer"
                    title="Tutup perbesaran"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <img
                    src={lightboxImage}
                    alt="Bagan Struktur Organisasi Full"
                    className="max-h-[85vh] w-auto max-w-full object-contain mx-auto"
                  />
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
