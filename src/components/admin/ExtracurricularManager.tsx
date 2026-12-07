import React, { useState } from 'react';
import {
  Activity,
  Plus,
  Trash2,
  Edit2,
  RotateCcw,
  Eye,
  Check,
  X,
  Search,
  Clock,
  Sparkles
} from 'lucide-react';
import { ExtracurricularItem } from '../../types';
import { StorageService } from '../../services/storageService';

interface Props {
  onNavigate: (page: string) => void;
  onRequestDelete: (type: any, id: string, title: string) => void;
  onShowToast: (msg: string) => void;
  onTriggerSyncSuccess: (title: string, message: string, targetPage: string, targetLabel: string) => void;
}

export const ExtracurricularManager: React.FC<Props> = ({
  onNavigate,
  onRequestDelete,
  onShowToast,
  onTriggerSyncSuccess
}) => {
  const [ekskulList, setEkskulList] = useState<ExtracurricularItem[]>(() =>
    StorageService.getExtracurriculars()
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [editingEkskul, setEditingEkskul] = useState<ExtracurricularItem | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Akademik & Sains');
  const [badge, setBadge] = useState('Unggulan');
  const [desc, setDesc] = useState('');
  const [schedule, setSchedule] = useState('Sabtu, 14.00 - 16.30 WIB');

  const reloadData = () => {
    setEkskulList(StorageService.getExtracurriculars());
  };

  const resetForm = () => {
    setEditingEkskul(null);
    setName('');
    setCategory('Akademik & Sains');
    setBadge('Unggulan');
    setDesc('');
    setSchedule('Sabtu, 14.00 - 16.30 WIB');
  };

  const startEdit = (item: ExtracurricularItem) => {
    setEditingEkskul(item);
    setName(item.name);
    setCategory(item.category);
    setBadge(item.badge);
    setDesc(item.desc);
    setSchedule(item.schedule || 'Sabtu, 14.00 - 16.30 WIB');
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !desc.trim()) {
      onShowToast('Harap lengkapi nama dan deskripsi ekstrakurikuler.');
      return;
    }

    const ekskulData: ExtracurricularItem = {
      id: editingEkskul ? editingEkskul.id : `ekskul-${Date.now()}`,
      name: name.trim(),
      category: category.trim(),
      badge: badge.trim() || 'Aktif',
      desc: desc.trim(),
      schedule: schedule.trim() || undefined,
      order: editingEkskul?.order || ekskulList.length + 1
    };

    StorageService.saveExtracurricular(ekskulData);
    reloadData();
    resetForm();

    onTriggerSyncSuccess(
      editingEkskul ? 'Ekstrakurikuler Berhasil Diperbarui!' : 'Ekstrakurikuler Baru Berhasil Ditambahkan!',
      `Kegiatan "${ekskulData.name}" telah tersimpan dan langsung tampil di halaman Kesiswaan & Ekskul bagi publik.`,
      'student-affairs',
      'Lihat di Halaman Kesiswaan'
    );
  };

  const handleResetDefaults = () => {
    StorageService.resetExtracurriculars();
    reloadData();
    resetForm();
    onShowToast('Daftar Ekstrakurikuler berhasil dipulihkan ke data standar.');
  };

  const filteredEkskuls = ekskulList.filter(
    (e) =>
      e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.badge.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-[#EBF0F7] text-[#13294B]">
            <Activity className="w-6 h-6" />
          </span>
          <div>
            <h3 className="font-editorial text-xl font-bold text-[#141923]">
              Kelola Ekstrakurikuler Santri
            </h3>
            <p className="text-xs text-[#4B5565]">
              Atur wadah pengembangan bakat santri (KIR, Robotik, Pramuka, Hadrah, Pencak Silat, Jurnalistik, Panahan).
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('student-affairs')}
            className="px-3 py-2 bg-[#EBF0F7] hover:bg-[#DCE4F0] text-[#13294B] font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Lihat di Kesiswaan</span>
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-2 bg-[#F4F5F7] hover:bg-[#E2E5EA] text-[#141923] font-medium text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Pulihkan ekskul bawaan madrasah"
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
              {editingEkskul ? <Edit2 className="w-4 h-4 text-[#13294B]" /> : <Plus className="w-4 h-4 text-[#13294B]" />}
              <span>{editingEkskul ? 'Edit Ekstrakurikuler' : 'Tambah Ekstrakurikuler Baru'}</span>
            </h4>
            {editingEkskul && (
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
                Nama Ekstrakurikuler *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: KIR (Karya Ilmiah Remaja) & Robotika"
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-[#141923] block mb-1">
                  Kategori Kegiatan *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                >
                  <option value="Akademik & Sains">Akademik & Sains</option>
                  <option value="Keagamaan & Bahasa">Keagamaan & Bahasa</option>
                  <option value="Kepanduan & Bela Negara">Kepanduan & Bela Negara</option>
                  <option value="Olahraga & Bela Diri">Olahraga & Bela Diri</option>
                  <option value="Seni & Media Kreatif">Seni & Media Kreatif</option>
                  <option value="Kewirausahaan">Kewirausahaan Santri</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#141923] block mb-1">
                  Label / Prestasi Khas
                </label>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="Contoh: Juara 1 Jatim, Terfavorit"
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Jadwal Latihan Rutin
              </label>
              <input
                type="text"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                placeholder="Contoh: Setiap Sabtu Pukul 14.00 - 16.30 WIB"
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Uraian Aktivitas & Target Santri *
              </label>
              <textarea
                required
                rows={4}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Jelaskan keterampilan yang dilatih, pembina, fasilitas pendukung, dan kompetisi yang diikuti..."
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingEkskul ? 'Simpan Perubahan Ekskul' : 'Tambah Ekstrakurikuler'}</span>
              </button>
              {editingEkskul && (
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
                Pilihan Ekstrakurikuler Santri ({ekskulList.length})
              </h4>
              <p className="text-xs text-[#4B5565]">
                Wadah minat & bakat yang aktif beroperasi di lingkungan MA Az Zahrah.
              </p>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#4B5565]" />
              <input
                type="text"
                placeholder="Cari ekskul..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#13294B]"
              />
            </div>
          </div>

          {filteredEkskuls.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-[#E2E5EA] text-[#4B5565] text-xs">
              Tidak ada ekstrakurikuler yang sesuai dengan pencarian.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEkskuls.map((item) => (
                <div
                  key={item.id}
                  className="p-5 bg-white rounded-2xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B]/40 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-12 h-12 rounded-xl bg-[#EBF0F7] text-[#13294B] flex items-center justify-center shrink-0 border border-[#D4DFEE]">
                        <Activity className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-bold text-[#13294B] bg-[#EBF0F7] px-2 py-0.5 rounded border border-[#D4DFEE]">
                            {item.badge}
                          </span>
                          <span className="text-[10px] text-[#4B5565] bg-[#F4F5F7] px-2 py-0.5 rounded">
                            {item.category}
                          </span>
                        </div>
                        <h5 className="font-bold text-sm text-[#141923] leading-snug">
                          {item.name}
                        </h5>
                        <p className="text-xs text-[#4B5565] leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="p-2 text-[#4B5565] hover:text-[#13294B] hover:bg-[#EBF0F7] rounded-lg transition-colors cursor-pointer"
                        title="Edit ekskul"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDelete('ekskul', item.id, item.name)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus ekskul"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {item.schedule && (
                    <div className="pt-2 border-t border-[#EFECE4] flex items-center gap-1.5 text-[11px] text-[#4B5565]">
                      <Clock className="w-3.5 h-3.5 text-[#8C6723]" />
                      <span>Jadwal Latihan: <strong className="text-[#141923]">{item.schedule}</strong></span>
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
