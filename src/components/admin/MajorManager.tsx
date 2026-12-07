import React, { useState } from 'react';
import {
  Compass,
  Plus,
  Trash2,
  Edit2,
  RotateCcw,
  Eye,
  Check,
  X,
  Search,
  GraduationCap,
  Briefcase
} from 'lucide-react';
import { AcademicMajor } from '../../types';
import { StorageService } from '../../services/storageService';

interface Props {
  onNavigate: (page: string) => void;
  onRequestDelete: (type: any, id: string, title: string) => void;
  onShowToast: (msg: string) => void;
  onTriggerSyncSuccess: (title: string, message: string, targetPage: string, targetLabel: string) => void;
}

export const MajorManager: React.FC<Props> = ({
  onNavigate,
  onRequestDelete,
  onShowToast,
  onTriggerSyncSuccess
}) => {
  const [majors, setMajors] = useState<AcademicMajor[]>(() => StorageService.getMajors());
  const [searchTerm, setSearchTerm] = useState('');
  const [editingMajor, setEditingMajor] = useState<AcademicMajor | null>(null);

  // Form states
  const [code, setCode] = useState('MIPA');
  const [name, setName] = useState('');
  const [badge, setBadge] = useState('Fokus Kedokteran & Sains');
  const [capacity, setCapacity] = useState('3 Rombel (108 Santri)');
  const [description, setDescription] = useState('');
  const [subjects, setSubjects] = useState('');
  const [programs, setPrograms] = useState('');
  const [careerOpportunities, setCareerOpportunities] = useState('');

  const reloadData = () => {
    setMajors(StorageService.getMajors());
  };

  const resetForm = () => {
    setEditingMajor(null);
    setCode('MIPA');
    setName('');
    setBadge('Fokus Kedokteran & Sains');
    setCapacity('3 Rombel (108 Santri)');
    setDescription('');
    setSubjects('');
    setPrograms('');
    setCareerOpportunities('');
  };

  const startEdit = (major: AcademicMajor) => {
    setEditingMajor(major);
    setCode(major.code);
    setName(major.name);
    setBadge(major.badge);
    setCapacity(major.capacity);
    setDescription(major.description);
    setSubjects(major.subjects);
    setPrograms(major.programs);
    setCareerOpportunities(major.careerOpportunities);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) {
      onShowToast('Harap lengkapi nama dan deskripsi peminatan.');
      return;
    }

    const majorData: AcademicMajor = {
      id: editingMajor ? editingMajor.id : `major-${Date.now()}`,
      code: code.trim(),
      name: name.trim(),
      badge: badge.trim() || 'Peminatan Unggulan',
      capacity: capacity.trim() || 'Kapasitas Standar',
      description: description.trim(),
      subjects: subjects.trim(),
      programs: programs.trim(),
      careerOpportunities: careerOpportunities.trim(),
      order: editingMajor?.order || majors.length + 1
    };

    StorageService.saveMajor(majorData);
    reloadData();
    resetForm();

    onTriggerSyncSuccess(
      editingMajor ? 'Peminatan Akademik Berhasil Diperbarui!' : 'Peminatan Akademik Baru Berhasil Ditambahkan!',
      `Data peminatan "${majorData.name}" telah tersimpan dan langsung sinkron ke halaman Akademik & Beranda.`,
      'academics',
      'Lihat di Halaman Akademik'
    );
  };

  const handleResetDefaults = () => {
    StorageService.resetMajors();
    reloadData();
    resetForm();
    onShowToast('Daftar Peminatan Akademik berhasil dipulihkan ke data standar.');
  };

  const filteredMajors = majors.filter(
    (m) =>
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.badge.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-[#EBF0F7] text-[#13294B]">
            <Compass className="w-6 h-6" />
          </span>
          <div>
            <h3 className="font-editorial text-xl font-bold text-[#141923]">
              Kelola Peminatan Akademik Sesuai Minat & Bakat
            </h3>
            <p className="text-xs text-[#4B5565]">
              Atur jurusan/peminatan santri MA Az Zahrah (MIPA, IPS, Keagamaan, Bahasa) beserta mata pelajaran dan prospek karir.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('academics')}
            className="px-3 py-2 bg-[#EBF0F7] hover:bg-[#DCE4F0] text-[#13294B] font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Lihat di Akademik</span>
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-2 bg-[#F4F5F7] hover:bg-[#E2E5EA] text-[#141923] font-medium text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Pulihkan data jurusan bawaan"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Pulihkan Standar</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Panel (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
          <div className="border-b border-[#EFECE4] pb-3 flex items-center justify-between">
            <h4 className="font-editorial text-base font-bold text-[#141923] flex items-center gap-2">
              {editingMajor ? <Edit2 className="w-4 h-4 text-[#13294B]" /> : <Plus className="w-4 h-4 text-[#13294B]" />}
              <span>{editingMajor ? 'Edit Data Peminatan' : 'Tambah Peminatan Baru'}</span>
            </h4>
            {editingMajor && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-[#4B5565] hover:text-[#141923] flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Batal Edit</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="font-semibold text-[#141923] block mb-1">
                  Kode Jurusan *
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="MIPA"
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                />
              </div>

              <div className="col-span-2">
                <label className="font-semibold text-[#141923] block mb-1">
                  Label / Badge Fokus
                </label>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="Contoh: Fokus Kedokteran & Teknik"
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Nama Lengkap Peminatan *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Peminatan MIPA (Matematika & Ilmu Pengetahuan Alam)"
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Daya Tampung / Rombel Santri
              </label>
              <input
                type="text"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                placeholder="Contoh: 3 Rombel (108 Santri)"
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Uraian Karakteristik Peminatan *
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan fokus keilmuan, pendekatan belajar dan target capaian santri..."
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Mata Pelajaran Pilihan / Pendukung
              </label>
              <textarea
                rows={2}
                value={subjects}
                onChange={(e) => setSubjects(e.target.value)}
                placeholder="Contoh: Fisika, Kimia, Biologi Lanjut, Matematika Tingkat Lanjut, Pemrograman Dasar"
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Program Pengayaan / Kegiatan Khas
              </label>
              <input
                type="text"
                value={programs}
                onChange={(e) => setPrograms(e.target.value)}
                placeholder="Contoh: Praktikum Laboratorium Sains Terpadu, Robotik & KIR Madrasah"
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Peluang Karir & Kelanjutan Perguruan Tinggi
              </label>
              <textarea
                rows={2}
                value={careerOpportunities}
                onChange={(e) => setCareerOpportunities(e.target.value)}
                placeholder="Contoh: Kedokteran, Farmasi, Teknik Informatika, Dosen Sains, Peneliti LIPI/BRIN"
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingMajor ? 'Simpan Perubahan Peminatan' : 'Tambah Peminatan'}</span>
              </button>
              {editingMajor && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="py-2.5 px-3 bg-[#F4F5F7] hover:bg-[#E2E5EA] text-[#4B5565] font-medium rounded-xl cursor-pointer"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        {/* List Panel (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-editorial text-lg font-bold text-[#141923]">
                Pilihan Peminatan Santri ({majors.length})
              </h4>
              <p className="text-xs text-[#4B5565]">
                Daftar jurusan aktif yang dipilih santri saat SPMB dan penjurusan kelas XI.
              </p>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#4B5565]" />
              <input
                type="text"
                placeholder="Cari jurusan..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#13294B]"
              />
            </div>
          </div>

          {filteredMajors.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-[#E2E5EA] text-[#4B5565] text-xs">
              Tidak ada data jurusan yang cocok dengan pencarian.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMajors.map((major) => (
                <div
                  key={major.id}
                  className="p-5 bg-white rounded-2xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B]/40 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-12 h-12 rounded-xl bg-[#13294B] text-[#E0BE74] font-bold text-sm flex items-center justify-center shrink-0 shadow-xs">
                        {major.code}
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-bold text-[#13294B] bg-[#EBF0F7] px-2 py-0.5 rounded border border-[#D4DFEE]">
                            {major.badge}
                          </span>
                          <span className="text-[10px] text-[#4B5565] bg-[#F4F5F7] px-2 py-0.5 rounded">
                            {major.capacity}
                          </span>
                        </div>
                        <h5 className="font-bold text-sm text-[#141923] leading-snug">
                          {major.name}
                        </h5>
                        <p className="text-xs text-[#4B5565] leading-relaxed">
                          {major.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(major)}
                        className="p-2 text-[#4B5565] hover:text-[#13294B] hover:bg-[#EBF0F7] rounded-lg transition-colors cursor-pointer"
                        title="Edit peminatan"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDelete('major', major.id, major.name)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus peminatan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#EFECE4] text-[11px]">
                    {major.subjects && (
                      <div className="p-2 bg-[#F8FAFC] rounded-lg space-y-0.5">
                        <span className="font-bold text-[#141923] flex items-center gap-1">
                          <GraduationCap className="w-3 h-3 text-[#13294B]" />
                          Mapel Pilihan:
                        </span>
                        <p className="text-[#4B5565] line-clamp-2">{major.subjects}</p>
                      </div>
                    )}
                    {major.careerOpportunities && (
                      <div className="p-2 bg-[#F8FAFC] rounded-lg space-y-0.5">
                        <span className="font-bold text-[#141923] flex items-center gap-1">
                          <Briefcase className="w-3 h-3 text-[#8C6723]" />
                          Prospek Karir & Kuliah:
                        </span>
                        <p className="text-[#4B5565] line-clamp-2">{major.careerOpportunities}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
