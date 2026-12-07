import React, { useState, useEffect } from 'react';
import { Search, Users, Mail, GraduationCap, BookOpen, X, ChevronRight, Sparkles } from 'lucide-react';
import { Teacher } from '../types';
import { StorageService } from '../services/storageService';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

interface Props {
  onNavigate: (page: string, param?: string) => void;
}

export const TeachersPage: React.FC<Props> = ({ onNavigate }) => {
  const [teachers, setTeachers] = useState<Teacher[]>(() => StorageService.getTeachers());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('Semua');
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);

  useEffect(() => {
    const handleUpdate = () => {
      setTeachers(StorageService.getTeachers());
    };
    window.addEventListener('ma_azzahrah_data_updated', handleUpdate);
    return () => window.removeEventListener('ma_azzahrah_data_updated', handleUpdate);
  }, []);

  const departments = ['Semua', 'Keagamaan', 'MIPA', 'IPS', 'Bahasa', 'Tenaga Kependidikan'];

  const filteredTeachers = teachers.filter((t) => {
    const matchesDept = selectedDept === 'Semua' || t.department === selectedDept;
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.role.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesSearch;
  });

  return (
    <div className="space-y-10 pb-16">
      <Breadcrumbs
        items={[
          { label: 'Kesiswaan', page: 'guru' },
          { label: 'Guru & Tenaga Kependidikan' },
        ]}
        onNavigate={onNavigate}
      />

      {/* Header Banner */}
      <section className="bg-[#EFECE4] border-y border-[#E2DDD3] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
            Pendidik & Tenaga Kependidikan
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141923]">
            Dewan Guru & Tenaga Kependidikan
          </h1>
          <p className="text-[#4B5565] text-xs sm:text-sm max-w-2xl leading-relaxed">
            Didukung oleh para pendidik berkualifikasi magister dan doktoral (S2 & S3), huffadz Al-Qur’an bersanad, serta tenaga profesional yang berdedikasi membimbing santri dengan keteladanan.
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Search & Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-[#E2DDD3] shadow-xs">
          
          {/* Department Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {departments.map((dept) => (
              <button
                key={dept}
                onClick={() => setSelectedDept(dept)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  selectedDept === dept
                    ? 'bg-[#13294B] text-white border-[#13294B] shadow-xs'
                    : 'bg-[#F8F6F1] text-[#4B5565] border-[#E2DDD3] hover:bg-[#EFECE4] hover:text-[#141923]'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#4B5565] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama guru / mapel..."
              className="w-full pl-9 pr-4 py-2 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-xs text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white transition-all"
            />
          </div>

        </div>

        {/* Teachers Grid */}
        {filteredTeachers.length === 0 ? (
          <div className="py-16 text-center text-[#4B5565] bg-white rounded-xl border border-[#E2DDD3]">
            <Users className="w-12 h-12 mx-auto text-[#E2DDD3] mb-2" />
            <p className="font-semibold text-[#141923]">Guru tidak ditemukan</p>
            <p className="text-xs text-[#4B5565] mt-1">Coba sesuaikan kata kunci pencarian atau filter departemen.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeachers.map((teacher) => (
              <div
                key={teacher.id}
                onClick={() => setSelectedTeacher(teacher)}
                className="bg-white rounded-xl border border-[#E2DDD3] overflow-hidden shadow-xs hover:shadow-md hover:border-[#13294B]/40 transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="aspect-[4/3] bg-[#EFECE4] overflow-hidden relative">
                    <img
                      src={teacher.photoUrl}
                      alt={teacher.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="p-5 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6723] block">
                      {teacher.department}
                    </span>
                    <h3 className="font-editorial text-base font-bold text-[#141923] group-hover:text-[#13294B] transition-colors leading-tight">
                      {teacher.name}, {teacher.title}
                    </h3>
                    <p className="text-xs font-medium text-[#13294B]">
                      {teacher.role}
                    </p>
                    <p className="text-xs text-[#4B5565] line-clamp-2 leading-relaxed">
                      {teacher.bio}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3 bg-[#F8F6F1] border-t border-[#EFECE4] flex items-center justify-between text-xs text-[#4B5565]">
                  <span className="truncate max-w-[180px]">{teacher.subject}</span>
                  <span className="text-[#13294B] font-semibold group-hover:underline flex items-center gap-0.5">
                    <span>Detail</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Teacher Detail Modal */}
      {selectedTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1B34]/65 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#E2DDD3] overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-4 border-b border-[#EFECE4] flex items-center justify-between bg-[#F8F6F1]">
              <span className="text-[11px] font-bold text-[#8C6723] uppercase tracking-wider">
                Biodata Pendidik
              </span>
              <button
                onClick={() => setSelectedTeacher(null)}
                className="p-1 rounded text-[#4B5565] hover:text-[#141923] hover:bg-[#EFECE4]"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#EFECE4] shrink-0 border border-[#E2DDD3]">
                  <img
                    src={selectedTeacher.photoUrl}
                    alt={selectedTeacher.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h3 className="font-editorial text-lg font-bold text-[#141923] leading-tight">
                    {selectedTeacher.name}, {selectedTeacher.title}
                  </h3>
                  <p className="text-xs text-[#13294B] font-semibold mt-0.5">
                    {selectedTeacher.role}
                  </p>
                  <p className="text-xs text-[#4B5565] mt-1">
                    Departemen: {selectedTeacher.department}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-2 text-xs text-[#141923] border-t border-[#EFECE4]">
                {selectedTeacher.nip && (
                  <div>
                    <span className="font-semibold text-[#141923] block">NIP / NUPTK:</span>
                    <span className="text-[#4B5565] font-mono">{selectedTeacher.nip}</span>
                  </div>
                )}
                <div>
                  <span className="font-semibold text-[#141923] block">Mata Pelajaran yang Diampu:</span>
                  <span className="text-[#4B5565]">{selectedTeacher.subject}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#141923] block">Latar Belakang Pendidikan:</span>
                  <span className="text-[#4B5565]">{selectedTeacher.education}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#141923] block">Profil & Riwayat Pengabdian:</span>
                  <p className="text-[#4B5565] leading-relaxed mt-1">{selectedTeacher.bio}</p>
                </div>
                {selectedTeacher.email && (
                  <div className="pt-2 flex items-center gap-2 text-[#4B5565]">
                    <Mail className="w-4 h-4 text-[#13294B]" />
                    <span>{selectedTeacher.email}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-[#F8F6F1] border-t border-[#EFECE4] flex justify-end">
              <button
                onClick={() => setSelectedTeacher(null)}
                className="px-4 py-2 bg-[#13294B] hover:bg-[#0B1B34] text-white text-xs font-semibold rounded-lg transition-colors"
              >
                Tutup
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
