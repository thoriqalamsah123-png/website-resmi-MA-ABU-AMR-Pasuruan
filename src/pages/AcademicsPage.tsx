import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Sparkles,
  Award,
  Compass,
  CheckCircle2,
  Cpu,
  Globe2,
  Atom,
  TrendingUp,
  FileCheck,
  GraduationCap
} from 'lucide-react';
import { SiteSettings, FeaturedProgram, AcademicMajor, CurriculumStructure } from '../types';
import { StorageService } from '../services/storageService';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

interface Props {
  settings: SiteSettings;
  activeSection?: 'program-unggulan' | 'jurusan' | 'kurikulum';
  onNavigate: (page: string, param?: string) => void;
}

export const AcademicsPage: React.FC<Props> = ({
  settings,
  activeSection = 'program-unggulan',
  onNavigate
}) => {
  const [section, setSection] = useState<'program-unggulan' | 'jurusan' | 'kurikulum'>(activeSection);
  const [programs, setPrograms] = useState<FeaturedProgram[]>(() => StorageService.getPrograms());
  const [majors, setMajors] = useState<AcademicMajor[]>(() => StorageService.getMajors());
  const [curriculum, setCurriculum] = useState<CurriculumStructure[]>(() => StorageService.getCurriculum());

  useEffect(() => {
    if (activeSection) {
      setSection(activeSection);
    }
  }, [activeSection]);

  useEffect(() => {
    const handleUpdate = () => {
      setPrograms(StorageService.getPrograms());
      setMajors(StorageService.getMajors());
      setCurriculum(StorageService.getCurriculum());
    };
    window.addEventListener('ma_azzahrah_data_updated', handleUpdate);
    return () => window.removeEventListener('ma_azzahrah_data_updated', handleUpdate);
  }, []);

  return (
    <div className="space-y-10 pb-16">
      <Breadcrumbs
        items={[
          { label: 'Akademik', page: 'program-unggulan' },
          {
            label:
              section === 'program-unggulan'
                ? 'Program Unggulan'
                : section === 'jurusan'
                ? 'Peminatan & Jurusan'
                : 'Kurikulum Terintegrasi',
          },
        ]}
        onNavigate={onNavigate}
      />

      {/* Header Banner */}
      <section className="bg-[#EFECE4] border-y border-[#E2DDD3] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
            Sistem Pendidikan Unggul
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141923]">
            Akademik MA AZ ZAHRAH Kota Pasuruan
          </h1>
          <p className="text-[#4B5565] text-xs sm:text-sm max-w-2xl leading-relaxed">
            Menyelenggarakan kurikulum terintegrasi yang menyatukan standar nasional Kementerian Pendidikan, keilmuan khas Kementerian Agama, dan muatan lokal kepesantrenan.
          </p>

          {/* Interactive Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[#E2DDD3]">
            <button
              onClick={() => setSection('program-unggulan')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                section === 'program-unggulan'
                  ? 'bg-[#13294B] text-white border-[#13294B]'
                  : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
              }`}
            >
              Program Unggulan
            </button>
            <button
              onClick={() => setSection('jurusan')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                section === 'jurusan'
                  ? 'bg-[#13294B] text-white border-[#13294B]'
                  : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
              }`}
            >
              Peminatan / Jurusan
            </button>
            <button
              onClick={() => setSection('kurikulum')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                section === 'kurikulum'
                  ? 'bg-[#13294B] text-white border-[#13294B]'
                  : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
              }`}
            >
              Struktur Kurikulum Merdeka Plus
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* SECTION 1: PROGRAM UNGGULAN */}
        {section === 'program-unggulan' && (
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
                Pilar Keunggulan Santri
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#141923]">
                Program Unggulan MA Az Zahrah ({programs.length})
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5565]">
                Pendidikan komprehensif mengintegrasikan tahfidz Al-Qur'an bersanad, metodologi riset ilmiah saintifik, dan penguasaan teknologi era digital.
              </p>
            </div>

            <div className="space-y-8">
              {programs.map((prog, idx) => (
                <div key={prog.id} className="bg-white rounded-2xl border border-[#E2DDD3] overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12 hover:border-[#13294B]/40 transition-all">
                  {prog.imageUrl && (
                    <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto bg-[#EFECE4] overflow-hidden">
                      <img
                        src={prog.imageUrl}
                        alt={prog.title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}
                  <div className={`${prog.imageUrl ? 'lg:col-span-7' : 'lg:col-span-12'} p-6 sm:p-8 space-y-4 flex flex-col justify-between`}>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#8C6723] uppercase tracking-wider">
                        <BookOpen className="w-4 h-4 text-[#13294B]" />
                        <span>{prog.badge || `Program Unggulan ${idx + 1}`}</span>
                        <span className="text-[#E2DDD3]">·</span>
                        <span className="text-[#4B5565] font-normal">{prog.category}</span>
                      </div>
                      <h3 className="font-editorial text-2xl font-bold text-[#141923]">
                        {prog.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4B5565] leading-relaxed">
                        {prog.description}
                      </p>
                      {prog.features && prog.features.length > 0 && (
                        <ul className="space-y-1.5 text-xs text-[#141923] pt-2 border-t border-[#EFECE4]">
                          {prog.features.map((feat, fIdx) => (
                            <li key={fIdx} className="flex items-start gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#8C6723] shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="pt-4 border-t border-[#EFECE4] flex flex-wrap items-center justify-between gap-2 text-xs">
                      {prog.scholarshipInfo && (
                        <span className="text-[#13294B] font-semibold bg-[#EBF0F7] px-2.5 py-1 rounded-md border border-[#13294B]/15">
                          {prog.scholarshipInfo}
                        </span>
                      )}
                      <button
                        onClick={() => onNavigate('spmb')}
                        className="font-bold text-[#13294B] hover:text-[#8C6723] hover:underline ml-auto"
                      >
                        Daftar Program Ini &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 2: JURUSAN / PEMINATAN */}
        {section === 'jurusan' && (
          <div className="space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#141923]">
                Pilihan Peminatan Sesuai Minat dan Karir Santri ({majors.length})
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5565]">
                Sistem pembelajaran Kurikulum Merdeka memberikan kebebasan eksplorasi mata pelajaran pilihan dengan tetap mengakar pada keilmuan madrasah.
              </p>
            </div>

            <div className="space-y-8">
              {majors.map((major) => (
                <div key={major.id} className="bg-white rounded-2xl border border-[#E2DDD3] p-6 sm:p-8 shadow-xs space-y-4 hover:border-[#13294B]/40 transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EFECE4] pb-4">
                    <div>
                      <span className="text-xs font-bold text-[#8C6723] tracking-wider uppercase">{major.badge || major.code}</span>
                      <h3 className="font-editorial text-2xl font-bold text-[#141923]">
                        {major.name}
                      </h3>
                    </div>
                    {major.capacity && (
                      <span className="px-3 py-1 bg-[#EBF0F7] text-[#13294B] border border-[#13294B]/15 font-bold text-xs rounded-lg self-start sm:self-auto">
                        Kapasitas: {major.capacity}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-[#4B5565] leading-relaxed">
                    {major.description}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs">
                    <div className="p-3 bg-[#F8F6F1] rounded-lg border border-[#E2DDD3]">
                      <p className="font-bold text-[#141923] mb-1">Mata Pelajaran Khas</p>
                      <p className="text-[#4B5565]">{major.subjects}</p>
                    </div>
                    <div className="p-3 bg-[#F8F6F1] rounded-lg border border-[#E2DDD3]">
                      <p className="font-bold text-[#141923] mb-1">Program Pembinaan</p>
                      <p className="text-[#4B5565]">{major.programs}</p>
                    </div>
                    <div className="p-3 bg-[#EBF0F7] rounded-lg border border-[#13294B]/20">
                      <p className="font-bold text-[#13294B] mb-1">Peluang Karir / Kuliah</p>
                      <p className="text-[#141923]">{major.careerOpportunities}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 3: STRUKTUR KURIKULUM */}
        {section === 'kurikulum' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
                Struktur Pembelajaran
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#141923]">
                Struktur Kurikulum Merdeka Plus ({curriculum.length} Kelompok)
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5565] leading-relaxed">
                MA AZ ZAHRAH Kota Pasuruan menerapkan <strong>Kurikulum Merdeka</strong> sesuai Keputusan Menteri Agama (KMA) Nomor 347 Tahun 2022, diperkaya dengan <strong>Muatan Unggulan Pesantren Nahdliyyah</strong> dan <strong>Projek Penguatan Profil Pelajar Pancasila & Profil Pelajar Rahmatan Lil 'Alamin (P5-PPRA)</strong>.
              </p>
            </div>

            <div className="space-y-6">
              {curriculum.map((curr) => (
                <div key={curr.id} className="bg-white rounded-xl border border-[#E2DDD3] overflow-hidden">
                  <div className="bg-[#EFECE4]/70 px-5 py-3 border-b border-[#E2DDD3] font-bold text-xs text-[#141923] flex items-center justify-between">
                    <span>{curr.groupTitle}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6723]">
                      {curr.category}
                    </span>
                  </div>
                  <div className="p-5 space-y-3 text-xs text-[#141923]">
                    {curr.description && (
                      <p className="leading-relaxed text-[#4B5565]">
                        {curr.description}
                      </p>
                    )}
                    {curr.subjects && curr.subjects.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {curr.subjects.map((sub, sIdx) => (
                          <div key={sIdx} className="p-2.5 rounded bg-[#F8F6F1] border border-[#E2DDD3]">
                            • {sub}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-5 rounded-xl bg-[#EFECE4] border border-[#E2DDD3] text-center space-y-3">
              <p className="text-xs text-[#141923] font-semibold">
                Ingin mempelajari silabus dan buku pedoman akademik secara utuh?
              </p>
              <button
                onClick={() => onNavigate('download')}
                className="px-4 py-2 bg-[#13294B] hover:bg-[#0B1B34] text-white text-xs font-semibold rounded-lg transition-colors"
              >
                Unduh Buku Kurikulum & Kalender Akademik &rarr;
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
