import React, { useState } from 'react';
import {
  Layers,
  Plus,
  Trash2,
  Edit2,
  RotateCcw,
  Eye,
  Check,
  X,
  Search,
  BookOpen
} from 'lucide-react';
import { CurriculumStructure } from '../../types';
import { StorageService } from '../../services/storageService';

interface Props {
  onNavigate: (page: string) => void;
  onRequestDelete: (type: any, id: string, title: string) => void;
  onShowToast: (msg: string) => void;
  onTriggerSyncSuccess: (title: string, message: string, targetPage: string, targetLabel: string) => void;
}

export const CurriculumManager: React.FC<Props> = ({
  onNavigate,
  onRequestDelete,
  onShowToast,
  onTriggerSyncSuccess
}) => {
  const [curriculumList, setCurriculumList] = useState<CurriculumStructure[]>(() =>
    StorageService.getCurriculum()
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [editingCurr, setEditingCurr] = useState<CurriculumStructure | null>(null);

  // Form states
  const [groupTitle, setGroupTitle] = useState('');
  const [category, setCategory] = useState<'Agama & Pesantren' | 'Umum Nasional' | 'Projek P5-PPRA' | 'Muatan Lokal'>('Agama & Pesantren');
  const [description, setDescription] = useState('');
  const [subjectsText, setSubjectsText] = useState('');

  const reloadData = () => {
    setCurriculumList(StorageService.getCurriculum());
  };

  const resetForm = () => {
    setEditingCurr(null);
    setGroupTitle('');
    setCategory('Agama & Pesantren');
    setDescription('');
    setSubjectsText('');
  };

  const startEdit = (item: CurriculumStructure) => {
    setEditingCurr(item);
    setGroupTitle(item.groupTitle);
    setCategory(item.category);
    setDescription(item.description || '');
    setSubjectsText(Array.isArray(item.subjects) ? item.subjects.join('\n') : '');
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupTitle.trim()) {
      onShowToast('Harap isi judul kelompok mata pelajaran.');
      return;
    }

    const subjectsArr = subjectsText
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const currData: CurriculumStructure = {
      id: editingCurr ? editingCurr.id : `curr-${Date.now()}`,
      groupTitle: groupTitle.trim(),
      category,
      description: description.trim() || undefined,
      subjects: subjectsArr.length > 0 ? subjectsArr : ['Mata Pelajaran Standar'],
      order: editingCurr?.order || curriculumList.length + 1
    };

    StorageService.saveCurriculum(currData);
    reloadData();
    resetForm();

    onTriggerSyncSuccess(
      editingCurr ? 'Kelompok Kurikulum Berhasil Diperbarui!' : 'Kelompok Kurikulum Baru Ditambahkan!',
      `Kelompok kurikulum "${currData.groupTitle}" telah tersimpan dan langsung tampil di halaman Kurikulum Akademik.`,
      'academics',
      'Lihat di Halaman Akademik'
    );
  };

  const handleResetDefaults = () => {
    StorageService.resetCurriculum();
    reloadData();
    resetForm();
    onShowToast('Struktur Kurikulum Merdeka Plus berhasil dipulihkan ke data standar.');
  };

  const filteredCurriculum = curriculumList.filter(
    (c) =>
      c.groupTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.subjects.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-[#EBF0F7] text-[#13294B]">
            <Layers className="w-6 h-6" />
          </span>
          <div>
            <h3 className="font-editorial text-xl font-bold text-[#141923]">
              Kelola Struktur Kurikulum Merdeka Plus
            </h3>
            <p className="text-xs text-[#4B5565]">
              Atur integrasi mata pelajaran Kemendikbudristek, Kemenag (PAI & Bahasa Arab), Kitab Kuning Pesantren, dan Projek P5-PPRA.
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
            title="Pulihkan kurikulum resmi standar"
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
              {editingCurr ? <Edit2 className="w-4 h-4 text-[#13294B]" /> : <Plus className="w-4 h-4 text-[#13294B]" />}
              <span>{editingCurr ? 'Edit Kelompok Kurikulum' : 'Tambah Kelompok Baru'}</span>
            </h4>
            {editingCurr && (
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
                Nama Kelompok Kurikulum *
              </label>
              <input
                type="text"
                required
                value={groupTitle}
                onChange={(e) => setGroupTitle(e.target.value)}
                placeholder="Contoh: Kelompok Mata Pelajaran Agama Islam & Kepesantrenan"
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Kategori Kurikulum *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              >
                <option value="Agama & Pesantren">Agama & Pesantren (Turats / Kemenag)</option>
                <option value="Umum Nasional">Umum Nasional (Kemendikbud)</option>
                <option value="Projek P5-PPRA">Projek P5-PPRA (Profil Pelajar Rahmatan Lil Alamin)</option>
                <option value="Muatan Lokal">Muatan Lokal & Kejuruan</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Deskripsi / Alokasi Waktu Pembelajaran
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Contoh: Menggunakan standar Kemenag RI diperkaya kurikulum madrasah salafiyah pesantren..."
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Daftar Mata Pelajaran (1 Mapel per baris) *
              </label>
              <textarea
                required
                rows={5}
                value={subjectsText}
                onChange={(e) => setSubjectsText(e.target.value)}
                placeholder={"Al-Qur'an Hadis\nAkidah Akhlak\nFikih & Ushul Fikih\nSejarah Kebudayaan Islam (SKI)\nBahasa Arab Wajib\nKajian Kitab Kuning (Fathul Qorib)"}
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
              <span className="text-[10px] text-[#4B5565]/80 mt-0.5 block">
                Tekan Enter untuk memisahkan setiap mata pelajaran dalam kelompok ini.
              </span>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingCurr ? 'Simpan Perubahan Kurikulum' : 'Tambah Kelompok Kurikulum'}</span>
              </button>
              {editingCurr && (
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
                Struktur Kurikulum Aktif ({curriculumList.length} Kelompok)
              </h4>
              <p className="text-xs text-[#4B5565]">
                Struktur mata pelajaran yang dipelajari santri MA Az Zahrah Pasuruan.
              </p>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#4B5565]" />
              <input
                type="text"
                placeholder="Cari mapel / kelompok..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#13294B]"
              />
            </div>
          </div>

          {filteredCurriculum.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-[#E2E5EA] text-[#4B5565] text-xs">
              Tidak ada kelompok kurikulum yang sesuai dengan pencarian.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredCurriculum.map((curr) => (
                <div
                  key={curr.id}
                  className="p-5 bg-white rounded-2xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B]/40 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-12 h-12 rounded-xl bg-[#EBF0F7] text-[#13294B] flex items-center justify-center shrink-0 border border-[#D4DFEE]">
                        <BookOpen className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-[#13294B] bg-[#EBF0F7] px-2 py-0.5 rounded border border-[#D4DFEE]">
                          {curr.category}
                        </span>
                        <h5 className="font-bold text-sm text-[#141923] leading-snug">
                          {curr.groupTitle}
                        </h5>
                        {curr.description && (
                          <p className="text-xs text-[#4B5565]">
                            {curr.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(curr)}
                        className="p-2 text-[#4B5565] hover:text-[#13294B] hover:bg-[#EBF0F7] rounded-lg transition-colors cursor-pointer"
                        title="Edit kelompok"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDelete('curriculum', curr.id, curr.groupTitle)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus kelompok"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* List of subjects in this group */}
                  {curr.subjects && curr.subjects.length > 0 && (
                    <div className="pt-2 border-t border-[#EFECE4] flex flex-wrap gap-1.5">
                      {curr.subjects.map((sub, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] bg-[#F8FAFC] border border-[#E2E5EA] text-[#141923] px-2.5 py-1 rounded-lg flex items-center gap-1.5"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#B68D40]" />
                          <span>{sub}</span>
                        </span>
                      ))}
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
