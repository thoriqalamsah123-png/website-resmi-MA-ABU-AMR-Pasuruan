import React, { useState } from 'react';
import {
  Sparkles,
  Plus,
  Trash2,
  Edit2,
  RotateCcw,
  Eye,
  Check,
  X,
  Search,
  BookOpen,
  Award
} from 'lucide-react';
import { FeaturedProgram } from '../../types';
import { StorageService } from '../../services/storageService';
import { ImageUploader } from '../common/ImageUploader';

interface Props {
  onNavigate: (page: string) => void;
  onRequestDelete: (type: any, id: string, title: string) => void;
  onShowToast: (msg: string) => void;
  onTriggerSyncSuccess: (title: string, message: string, targetPage: string, targetLabel: string) => void;
}

export const ProgramManager: React.FC<Props> = ({
  onNavigate,
  onRequestDelete,
  onShowToast,
  onTriggerSyncSuccess
}) => {
  const [programs, setPrograms] = useState<FeaturedProgram[]>(() => StorageService.getPrograms());
  const [searchTerm, setSearchTerm] = useState('');
  const [editingProgram, setEditingProgram] = useState<FeaturedProgram | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [badge, setBadge] = useState('Program Unggulan Utama');
  const [category, setCategory] = useState('Tahfidz & Al-Qur\'an');
  const [description, setDescription] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [scholarshipInfo, setScholarshipInfo] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const reloadData = () => {
    setPrograms(StorageService.getPrograms());
  };

  const resetForm = () => {
    setEditingProgram(null);
    setTitle('');
    setBadge('Program Unggulan Utama');
    setCategory('Tahfidz & Al-Qur\'an');
    setDescription('');
    setFeaturesText('');
    setScholarshipInfo('');
    setImageUrl('');
  };

  const startEdit = (prog: FeaturedProgram) => {
    setEditingProgram(prog);
    setTitle(prog.title);
    setBadge(prog.badge || '');
    setCategory(prog.category || 'Tahfidz & Al-Qur\'an');
    setDescription(prog.description || '');
    setFeaturesText(Array.isArray(prog.features) ? prog.features.join('\n') : '');
    setScholarshipInfo(prog.scholarshipInfo || '');
    setImageUrl(prog.imageUrl || '');
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      onShowToast('Harap isi judul dan deskripsi program.');
      return;
    }

    const featuresArray = featuresText
      .split('\n')
      .map((f) => f.trim())
      .filter((f) => f.length > 0);

    const programData: FeaturedProgram = {
      id: editingProgram ? editingProgram.id : `prog-${Date.now()}`,
      title: title.trim(),
      badge: badge.trim() || 'Program Unggulan',
      category: category.trim() || 'Umum',
      description: description.trim(),
      features: featuresArray.length > 0 ? featuresArray : ['Bimbingan intensif', 'Kurikulum terpadu'],
      scholarshipInfo: scholarshipInfo.trim() || undefined,
      imageUrl: imageUrl.trim() || undefined,
      order: editingProgram?.order || programs.length + 1
    };

    StorageService.saveProgram(programData);
    reloadData();
    resetForm();

    onTriggerSyncSuccess(
      editingProgram ? 'Program Unggulan Berhasil Diperbarui!' : 'Program Unggulan Baru Berhasil Diterbitkan!',
      `Data program "${programData.title}" telah tersimpan dan langsung tampil di halaman Akademik & Beranda bagi publik.`,
      'academics',
      'Lihat di Halaman Akademik'
    );
  };

  const handleResetDefaults = () => {
    StorageService.resetPrograms();
    reloadData();
    resetForm();
    onShowToast('Daftar Program Unggulan berhasil dipulihkan ke data standar.');
  };

  const filteredPrograms = programs.filter(
    (p) =>
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.badge.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-[#EBF0F7] text-[#13294B]">
            <Sparkles className="w-6 h-6" />
          </span>
          <div>
            <h3 className="font-editorial text-xl font-bold text-[#141923]">
              Kelola Program Unggulan Madrasah
            </h3>
            <p className="text-xs text-[#4B5565]">
              Tambah, edit, dan hapus kurikulum khas & program prioritas MA Az Zahrah (Tahfidz, Sains, Bahasa Asing, Turats).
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
            title="Pulihkan data program bawaan"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Pulihkan Standar</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Form on Left, List on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Panel (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
          <div className="border-b border-[#EFECE4] pb-3 flex items-center justify-between">
            <h4 className="font-editorial text-base font-bold text-[#141923] flex items-center gap-2">
              {editingProgram ? <Edit2 className="w-4 h-4 text-[#13294B]" /> : <Plus className="w-4 h-4 text-[#13294B]" />}
              <span>{editingProgram ? 'Edit Program Unggulan' : 'Tambah Program Baru'}</span>
            </h4>
            {editingProgram && (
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
            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Nama Program Unggulan *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Tahfidzul Qur'an Bersanad 30 Juz"
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-[#141923] block mb-1">
                  Kategori Program *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                >
                  <option value="Tahfidz & Al-Qur'an">Tahfidz & Al-Qur'an</option>
                  <option value="Sains, Riset & Robotik">Sains, Riset & Robotik</option>
                  <option value="Kitab Kuning & Dirasah Islamiyah">Kitab Kuning & Turats</option>
                  <option value="Bahasa Arab & Inggris">Bahasa Internasional</option>
                  <option value="Leadership & Kewirausahaan">Leadership & Santripreneur</option>
                  <option value="Umum & Kejuruan">Umum & Kejuruan</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#141923] block mb-1">
                  Label / Badge Promosi
                </label>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="Contoh: Program Utama, Beasiswa Penuh"
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Deskripsi Singkat & Sasaran Mutu *
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan tujuan program, metode pengajaran, dan target kompetensi lulusan santri..."
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Poin Keunggulan / Fitur Program (1 baris per poin)
              </label>
              <textarea
                rows={4}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                placeholder={"Contoh:\nMetode talaqqi bersanad muttashil\nMunaqasyah berkala dengan penguji nasional\nSertifikasi tahfidz resmi Kemenag & Pondok"}
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
              <span className="text-[10px] text-[#4B5565]/80 mt-0.5 block">
                Tekan Enter untuk memisahkan setiap poin keunggulan program.
              </span>
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Info Fasilitas / Beasiswa (Opsional)
              </label>
              <input
                type="text"
                value={scholarshipInfo}
                onChange={(e) => setScholarshipInfo(e.target.value)}
                placeholder="Contoh: Bebas SPP bagi hafizh 30 juz & beasiswa santri berprestasi"
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div>
              <ImageUploader
                label="Foto Cover / Dokumentasi Program"
                value={imageUrl}
                onChange={setImageUrl}
              />
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingProgram ? 'Simpan Perubahan Program' : 'Terbitkan Program Baru'}</span>
              </button>
              {editingProgram && (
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
                Daftar Program Unggulan ({programs.length})
              </h4>
              <p className="text-xs text-[#4B5565]">
                Data aktif yang ditampilkan pada kartu program di halaman pengunjung.
              </p>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#4B5565]" />
              <input
                type="text"
                placeholder="Cari program..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#13294B]"
              />
            </div>
          </div>

          {filteredPrograms.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-[#E2E5EA] text-[#4B5565] text-xs">
              Tidak ada program unggulan yang sesuai dengan pencarian.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPrograms.map((prog) => (
                <div
                  key={prog.id}
                  className="p-5 bg-white rounded-2xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B]/40 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      {prog.imageUrl ? (
                        <img
                          src={prog.imageUrl}
                          alt={prog.title}
                          className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#E2E5EA]"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-[#EBF0F7] text-[#13294B] flex items-center justify-center shrink-0 border border-[#D4DFEE]">
                          <BookOpen className="w-6 h-6" />
                        </div>
                      )}
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-bold text-[#13294B] bg-[#EBF0F7] px-2 py-0.5 rounded border border-[#D4DFEE]">
                            {prog.badge}
                          </span>
                          <span className="text-[10px] text-[#4B5565] bg-[#F4F5F7] px-2 py-0.5 rounded">
                            {prog.category}
                          </span>
                        </div>
                        <h5 className="font-bold text-sm text-[#141923] leading-snug">
                          {prog.title}
                        </h5>
                        <p className="text-xs text-[#4B5565] line-clamp-2 leading-relaxed">
                          {prog.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(prog)}
                        className="p-2 text-[#4B5565] hover:text-[#13294B] hover:bg-[#EBF0F7] rounded-lg transition-colors cursor-pointer"
                        title="Edit program"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDelete('program', prog.id, prog.title)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus program"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Program Features Bullet Highlights */}
                  {prog.features && prog.features.length > 0 && (
                    <div className="pt-2 border-t border-[#EFECE4] flex flex-wrap gap-1.5">
                      {prog.features.map((feat, i) => (
                        <span
                          key={i}
                          className="text-[10px] bg-[#F8FAFC] border border-[#E2E5EA] text-[#4B5565] px-2 py-0.5 rounded-md flex items-center gap-1"
                        >
                          <Check className="w-2.5 h-2.5 text-[#13294B]" />
                          <span>{feat}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  {prog.scholarshipInfo && (
                    <div className="text-[11px] text-[#8C6723] bg-[#FEF7E6] p-2 rounded-lg border border-[#E0BE74] flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-[#B68D40] shrink-0" />
                      <span>{prog.scholarshipInfo}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
