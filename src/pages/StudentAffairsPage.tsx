import React, { useState, useEffect } from 'react';
import {
  Award,
  Sparkles,
  GraduationCap,
  Users,
  Compass,
  CheckCircle2,
  ExternalLink,
  Search,
  Filter
} from 'lucide-react';
import { SiteSettings, AchievementItem, ExtracurricularItem, AlumniHighlight, TracerStudyEntry } from '../types';
import { StorageService } from '../services/storageService';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

interface Props {
  settings: SiteSettings;
  activeSection?: 'prestasi' | 'ekskul' | 'alumni';
  onNavigate: (page: string, param?: string) => void;
}

export const StudentAffairsPage: React.FC<Props> = ({
  settings,
  activeSection = 'prestasi',
  onNavigate
}) => {
  const [section, setSection] = useState<'prestasi' | 'ekskul' | 'alumni'>(activeSection);
  const [achievements, setAchievements] = useState<AchievementItem[]>(() => StorageService.getAchievements());
  const [extracurriculars, setExtracurriculars] = useState<ExtracurricularItem[]>(() => StorageService.getExtracurriculars());
  const [alumniHighlights, setAlumniHighlights] = useState<AlumniHighlight[]>(() => StorageService.getAlumniHighlights());

  useEffect(() => {
    if (activeSection) {
      setSection(activeSection);
    }
  }, [activeSection]);

  useEffect(() => {
    const handleUpdate = () => {
      setAchievements(StorageService.getAchievements());
      setExtracurriculars(StorageService.getExtracurriculars());
      setAlumniHighlights(StorageService.getAlumniHighlights());
    };
    window.addEventListener('ma_azzahrah_data_updated', handleUpdate);
    return () => window.removeEventListener('ma_azzahrah_data_updated', handleUpdate);
  }, []);

  // Filters for Achievements
  const [categoryFilter, setCategoryFilter] = useState<string>('Semua');
  const [levelFilter, setLevelFilter] = useState<string>('Semua');

  // Alumni Tracer form states
  const [alumniName, setAlumniName] = useState('');
  const [alumniGradYear, setAlumniGradYear] = useState('');
  const [alumniActivity, setAlumniActivity] = useState<any>('Kuliah D3/S1/S2');
  const [alumniCampus, setAlumniCampus] = useState('');
  const [alumniPhone, setAlumniPhone] = useState('');
  const [tracerSubmitted, setTracerSubmitted] = useState(false);

  const filteredAchievements = achievements.filter((a) => {
    const matchesCat = categoryFilter === 'Semua' || a.category === categoryFilter;
    const matchesLevel = levelFilter === 'Semua' || a.level === levelFilter;
    return matchesCat && matchesLevel;
  });

  const handleTracerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alumniName) return;
    const entry: TracerStudyEntry = {
      id: `tracer-${Date.now()}`,
      name: alumniName,
      graduationYear: alumniGradYear || `${new Date().getFullYear()}`,
      activity: alumniActivity || 'Kuliah D3/S1/S2',
      campusOrCompany: alumniCampus || 'Perguruan Tinggi / Dunia Kerja',
      phone: alumniPhone || '',
      status: 'Menunggu',
      submittedAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };
    StorageService.saveTracerStudy(entry);
    setTracerSubmitted(true);
    setAlumniName('');
    setAlumniGradYear('');
    setAlumniCampus('');
    setAlumniPhone('');
  };

  return (
    <div className="space-y-10 pb-16">
      <Breadcrumbs
        items={[
          { label: 'Kesiswaan', page: 'prestasi' },
          {
            label:
              section === 'prestasi'
                ? 'Prestasi Santri'
                : section === 'ekskul'
                ? 'Ekstrakurikuler'
                : 'Alumni & Tracer Study',
          },
        ]}
        onNavigate={onNavigate}
      />

      {/* Header Banner */}
      <section className="bg-[#EFECE4] border-y border-[#E2DDD3] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
            Kesiswaan & Prestasi
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141923]">
            Aktivitas, Bakat & Jejak Keberhasilan Santri
          </h1>
          <p className="text-[#4B5565] text-xs sm:text-sm max-w-2xl leading-relaxed">
            Menumbuhkembangkan potensi spiritual, intelektual, seni, dan kepemimpinan setiap santri melalui wadah pembinaan yang terarah dan berprestasi.
          </p>

          {/* Interactive Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[#E2DDD3]">
            <button
              onClick={() => setSection('prestasi')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                section === 'prestasi'
                  ? 'bg-[#13294B] text-white border-[#13294B]'
                  : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
              }`}
            >
              Galeri Prestasi
            </button>
            <button
              onClick={() => setSection('ekskul')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                section === 'ekskul'
                  ? 'bg-[#13294B] text-white border-[#13294B]'
                  : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
              }`}
            >
              Ekstrakurikuler
            </button>
            <button
              onClick={() => setSection('alumni')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                section === 'alumni'
                  ? 'bg-[#13294B] text-white border-[#13294B]'
                  : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
              }`}
            >
              Alumni & Tracer Study
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* SECTION 1: PRESTASI */}
        {section === 'prestasi' && (
          <div className="space-y-8">
            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-xl border border-[#E2DDD3] shadow-xs flex flex-wrap items-center justify-between gap-4">
              
              {/* Category Filter */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#4B5565]">Kategori:</span>
                <div className="flex flex-wrap gap-1">
                  {['Semua', 'Akademik', 'Non-akademik', 'Keagamaan', 'Olahraga', 'Seni'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-3 py-1 text-xs rounded-lg border transition-colors ${
                        categoryFilter === cat
                          ? 'bg-[#13294B] text-white border-[#13294B] font-medium'
                          : 'bg-[#F8F6F1] text-[#4B5565] border-[#E2DDD3] hover:bg-[#EFECE4]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Level Filter */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#4B5565]">Tingkat:</span>
                <div className="flex flex-wrap gap-1">
                  {['Semua', 'Kota', 'Provinsi', 'Nasional', 'Internasional'].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setLevelFilter(lvl)}
                      className={`px-3 py-1 text-xs rounded-lg border transition-colors ${
                        levelFilter === lvl
                          ? 'bg-[#8C6723] text-white border-[#8C6723] font-medium'
                          : 'bg-[#F8F6F1] text-[#4B5565] border-[#E2DDD3] hover:bg-[#EFECE4]'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Achievements Grid */}
            {filteredAchievements.length === 0 ? (
              <div className="py-16 text-center text-[#4B5565] bg-white rounded-xl border border-[#E2DDD3]">
                <Award className="w-12 h-12 mx-auto text-[#E2DDD3] mb-2" />
                <p className="font-semibold text-[#141923]">Prestasi tidak ditemukan</p>
                <p className="text-xs text-[#4B5565] mt-1">Silakan pilih kategori atau tingkat prestasi yang lain.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAchievements.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl border border-[#E2DDD3] overflow-hidden shadow-xs hover:shadow-md hover:border-[#13294B]/40 transition-all flex flex-col justify-between"
                  >
                    {item.imageUrl && (
                      <div className="aspect-[16/9] w-full overflow-hidden bg-[#EFECE4]">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                    <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-[#4B5565]">
                          <span className="font-bold uppercase tracking-wider text-[10px] text-[#8C6723]">Tingkat {item.level}</span>
                          <span className="font-mono-data">{item.year}</span>
                        </div>
                        <h3 className="font-editorial text-base font-bold text-[#141923] leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs font-semibold text-[#13294B]">
                          {item.recipient}
                        </p>
                        <p className="text-xs text-[#4B5565] leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-[#EFECE4] text-[11px] text-[#4B5565]">
                        Kategori: {item.category}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SECTION 2: EKSTRAKURIKULER */}
        {section === 'ekskul' && (
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
                Pengembangan Minat & Bakat
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#141923]">
                Pilihan Ekstrakurikuler Santri ({extracurriculars.length})
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5565]">
                Mengembangkan bakat kepemimpinan, teknologi, olahraga, dan seni islami di luar jam pelajaran formal.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {extracurriculars.map((ekskul) => (
                <div
                  key={ekskul.id}
                  className="bg-white p-6 rounded-xl border border-[#E2DDD3] shadow-xs hover:border-[#13294B]/40 transition-colors flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold text-[#4B5565] uppercase tracking-wider">
                        {ekskul.category}
                      </span>
                      {ekskul.badge && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6723]">
                          {ekskul.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="font-editorial text-lg font-bold text-[#141923]">
                      {ekskul.name}
                    </h3>
                    <p className="text-xs text-[#4B5565] leading-relaxed">
                      {ekskul.desc}
                    </p>
                  </div>
                  {ekskul.schedule && (
                    <div className="pt-3 border-t border-[#EFECE4] text-[11px] text-[#4B5565]">
                      Jadwal: {ekskul.schedule}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 3: ALUMNI & TRACER STUDY */}
        {section === 'alumni' && (
          <div className="space-y-12">
            
            {/* Sebaran Alumni Stats (Dynamic from StorageService) */}
            <div className="bg-[#13294B] text-white rounded-2xl p-6 sm:p-10 shadow-sm border border-[#0B1B34] space-y-6">
              <div className="max-w-2xl space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E0BE74]">
                  Jejaring Sukses Alumni
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold">
                  88% Lulusan Diterima di PTN & Kampus Luar Negeri
                </h2>
                <p className="text-slate-200 text-xs sm:text-sm leading-relaxed">
                  Lulusan MA AZ ZAHRAH tersebar di berbagai universitas favorit melalui jalur SNBP, SNBT, SPAN-PTKIN, serta beasiswa internasional Kementerian Agama ke Al-Azhar Kairo, Mesir.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/15 text-center">
                {alumniHighlights.map((alm) => (
                  <div key={alm.id} className="p-3.5 bg-[#0B1B34] border border-white/10 rounded-xl">
                    <span className="font-editorial text-2xl sm:text-3xl font-bold text-[#E0BE74] block">
                      {alm.campusName}
                    </span>
                    <span className="text-[11px] text-slate-300 block mt-0.5">
                      {alm.facultyDesc}
                    </span>
                    {alm.badge && (
                      <span className="inline-block mt-1.5 text-[9px] uppercase tracking-wider text-[#E0BE74] font-semibold">
                        {alm.badge}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Form Tracer Study Alumni */}
            <div className="bg-white rounded-2xl border border-[#E2DDD3] p-6 sm:p-8 shadow-xs max-w-2xl mx-auto space-y-6">
              <div className="text-center space-y-1">
                <h3 className="font-editorial text-xl font-bold text-[#141923]">
                  Formulir Pendataan Alumni (Tracer Study)
                </h3>
                <p className="text-xs text-[#4B5565]">
                  Mohon kesediaan alumni MA Az Zahrah melengkapi formulir untuk pemutakhiran data karir dan silaturrahmi ikatan alumni.
                </p>
              </div>

              {tracerSubmitted ? (
                <div className="p-6 bg-[#EBF0F7] rounded-xl text-center space-y-2 border border-[#13294B]/20">
                  <CheckCircle2 className="w-10 h-10 text-[#13294B] mx-auto" />
                  <h4 className="font-bold text-[#141923] text-sm">Terima Kasih, Data Anda Telah Tersimpan!</h4>
                  <p className="text-xs text-[#4B5565]">Jejak langkah Anda sangat menginspirasi adik-adik santri MA Az Zahrah.</p>
                  <button
                    onClick={() => setTracerSubmitted(false)}
                    className="text-xs text-[#13294B] font-semibold underline mt-2"
                  >
                    Kirim data lainnya
                  </button>
                </div>
              ) : (
                <form onSubmit={handleTracerSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Nama Lengkap Alumni *</label>
                    <input
                      type="text"
                      required
                      value={alumniName}
                      onChange={(e) => setAlumniName(e.target.value)}
                      placeholder="Masukkan nama lengkap beserta gelar jika ada"
                      className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">Tahun Lulus / Angkatan *</label>
                      <input
                        type="number"
                        required
                        value={alumniGradYear}
                        onChange={(e) => setAlumniGradYear(e.target.value)}
                        placeholder="Contoh: 2022"
                        className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">Aktivitas Saat Ini *</label>
                      <select
                        value={alumniActivity}
                        onChange={(e) => setAlumniActivity(e.target.value)}
                        className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                      >
                        <option value="Kuliah D3/S1/S2">Kuliah D3/S1/S2</option>
                        <option value="Bekerja / Wiraswasta">Bekerja / Wiraswasta</option>
                        <option value="Khidmah Pesantren">Khidmah Pesantren</option>
                        <option value="Lainnya">Lainnya</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">Nama Kampus / Instansi / Usaha *</label>
                      <input
                        type="text"
                        required
                        value={alumniCampus}
                        onChange={(e) => setAlumniCampus(e.target.value)}
                        placeholder="Contoh: Universitas Airlangga / PT Telkom"
                        className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">Nomor WhatsApp / Kontak</label>
                      <input
                        type="tel"
                        value={alumniPhone}
                        onChange={(e) => setAlumniPhone(e.target.value)}
                        placeholder="Contoh: 081234567890"
                        className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-lg transition-colors shadow-xs cursor-pointer"
                  >
                    Kirim Data Tracer Study
                  </button>
                </form>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
