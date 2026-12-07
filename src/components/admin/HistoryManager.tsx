import React, { useState } from 'react';
import {
  History,
  Plus,
  Trash2,
  Edit2,
  RotateCcw,
  Eye,
  Check,
  X,
  Search,
  Calendar,
  Star
} from 'lucide-react';
import { HistoryMilestone } from '../../types';
import { StorageService } from '../../services/storageService';

interface Props {
  onNavigate: (page: string) => void;
  onRequestDelete: (type: any, id: string, title: string) => void;
  onShowToast: (msg: string) => void;
  onTriggerSyncSuccess: (title: string, message: string, targetPage: string, targetLabel: string) => void;
}

export const HistoryManager: React.FC<Props> = ({
  onNavigate,
  onRequestDelete,
  onShowToast,
  onTriggerSyncSuccess
}) => {
  const [milestones, setMilestones] = useState<HistoryMilestone[]>(() => StorageService.getHistoryMilestones());
  const [searchTerm, setSearchTerm] = useState('');
  const [editingMilestone, setEditingMilestone] = useState<HistoryMilestone | null>(null);

  // Form states
  const [year, setYear] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [highlight, setHighlight] = useState(false);

  const reloadData = () => {
    setMilestones(StorageService.getHistoryMilestones());
  };

  const resetForm = () => {
    setEditingMilestone(null);
    setYear('');
    setTitle('');
    setDescription('');
    setHighlight(false);
  };

  const startEdit = (item: HistoryMilestone) => {
    setEditingMilestone(item);
    setYear(item.year);
    setTitle(item.title);
    setDescription(item.description);
    setHighlight(Boolean(item.highlight));
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!year.trim() || !title.trim() || !description.trim()) {
      onShowToast('Harap isi tahun, judul peristiwa, dan penjelasan sejarah.');
      return;
    }

    const milestoneData: HistoryMilestone = {
      id: editingMilestone ? editingMilestone.id : `hist-${Date.now()}`,
      year: year.trim(),
      title: title.trim(),
      description: description.trim(),
      highlight,
      order: editingMilestone?.order || milestones.length + 1
    };

    StorageService.saveHistoryMilestone(milestoneData);
    reloadData();
    resetForm();

    onTriggerSyncSuccess(
      editingMilestone ? 'Tonggak Sejarah Berhasil Diperbarui!' : 'Tonggak Sejarah Baru Berhasil Ditambahkan!',
      `Perjalanan sejarah "${milestoneData.title}" (${milestoneData.year}) telah tersimpan dan langsung tampil di halaman Sejarah Pengunjung.`,
      'about',
      'Lihat di Halaman Tentang Madrasah'
    );
  };

  const handleResetDefaults = () => {
    StorageService.resetHistoryMilestones();
    reloadData();
    resetForm();
    onShowToast('Daftar Sejarah Pendirian berhasil dipulihkan ke data standar.');
  };

  const filteredMilestones = milestones.filter(
    (m) =>
      m.year.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-[#EBF0F7] text-[#13294B]">
            <History className="w-6 h-6" />
          </span>
          <div>
            <h3 className="font-editorial text-xl font-bold text-[#141923]">
              Kelola Sejarah Pendirian & Tonggak Perjalanan
            </h3>
            <p className="text-xs text-[#4B5565]">
              Catat perjalanan historis pendirian MA Az Zahrah, peran para kiai/muassis, dan fase transformasi madrasah.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="px-3 py-2 bg-[#EBF0F7] hover:bg-[#DCE4F0] text-[#13294B] font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Lihat di Tentang Kami</span>
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-2 bg-[#F4F5F7] hover:bg-[#E2E5EA] text-[#141923] font-medium text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Pulihkan sejarah resmi madrasah"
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
              {editingMilestone ? <Edit2 className="w-4 h-4 text-[#13294B]" /> : <Plus className="w-4 h-4 text-[#13294B]" />}
              <span>{editingMilestone ? 'Edit Tonggak Sejarah' : 'Tambah Tonggak Sejarah'}</span>
            </h4>
            {editingMilestone && (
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
                Tahun / Periode Sejarah *
              </label>
              <input
                type="text"
                required
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="Contoh: 2016 atau 2018 - 2020"
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Judul Peristiwa / Fase Sejarah *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Gagasan Awal & Peletakan Batu Pertama"
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Penjelasan Lengkap Peristiwa *
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ceritakan latar belakang, musyawarah para tokoh, peresmian gedung, atau momentum penting lainnya..."
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E5EA]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={highlight}
                  onChange={(e) => setHighlight(e.target.checked)}
                  className="rounded text-[#13294B] focus:ring-[#13294B] w-4 h-4"
                />
                <div>
                  <span className="font-semibold text-[#141923] block">
                    Tandai sebagai Titik Krusial (Highlight Emas)
                  </span>
                  <span className="text-[11px] text-[#4B5565]">
                    Akan ditampilkan dengan aksen kuningan khusus di linimasa sejarah pengunjung.
                  </span>
                </div>
              </label>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingMilestone ? 'Simpan Perubahan Sejarah' : 'Tambah ke Linimasa'}</span>
              </button>
              {editingMilestone && (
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
                Linimasa Tonggak Sejarah ({milestones.length})
              </h4>
              <p className="text-xs text-[#4B5565]">
                Rangkaian peristiwa dari awal gagasan hingga era madrasah digital saat ini.
              </p>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#4B5565]" />
              <input
                type="text"
                placeholder="Cari peristiwa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#13294B]"
              />
            </div>
          </div>

          {filteredMilestones.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-[#E2E5EA] text-[#4B5565] text-xs">
              Tidak ada catatan sejarah yang cocok dengan pencarian.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMilestones.map((item) => (
                <div
                  key={item.id}
                  className={`p-5 bg-white rounded-2xl border shadow-2xs transition-all space-y-3 ${
                    item.highlight ? 'border-[#B68D40]/60 bg-[#FEF7E6]/30' : 'border-[#E2E5EA] hover:border-[#13294B]/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div
                        className={`w-14 h-14 rounded-xl flex flex-col items-center justify-center shrink-0 border ${
                          item.highlight
                            ? 'bg-[#FEF7E6] text-[#8C6723] border-[#E0BE74] font-bold'
                            : 'bg-[#EBF0F7] text-[#13294B] border-[#D4DFEE] font-bold'
                        }`}
                      >
                        <Calendar className="w-4 h-4 mb-0.5 opacity-80" />
                        <span className="text-xs font-mono">{item.year}</span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.highlight && (
                            <span className="text-[10px] font-bold text-[#8C6723] bg-[#FEF7E6] px-2 py-0.5 rounded border border-[#E0BE74] flex items-center gap-1">
                              <Star className="w-2.5 h-2.5 fill-current" />
                              Tonggak Utama
                            </span>
                          )}
                          <span className="text-[10px] text-[#4B5565] bg-[#F4F5F7] px-2 py-0.5 rounded">
                            Tahun {item.year}
                          </span>
                        </div>
                        <h5 className="font-bold text-sm text-[#141923] leading-snug">
                          {item.title}
                        </h5>
                        <p className="text-xs text-[#4B5565] leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="p-2 text-[#4B5565] hover:text-[#13294B] hover:bg-[#EBF0F7] rounded-lg transition-colors cursor-pointer"
                        title="Edit sejarah"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDelete('history', item.id, `${item.year} - ${item.title}`)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus sejarah"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
