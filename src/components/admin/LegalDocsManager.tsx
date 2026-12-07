import React, { useState } from 'react';
import {
  ShieldCheck,
  Plus,
  Trash2,
  Edit2,
  RotateCcw,
  Eye,
  Check,
  X,
  Search,
  FileText,
  ExternalLink
} from 'lucide-react';
import { LegalDocument } from '../../types';
import { StorageService } from '../../services/storageService';

interface Props {
  onNavigate: (page: string) => void;
  onRequestDelete: (type: any, id: string, title: string) => void;
  onShowToast: (msg: string) => void;
  onTriggerSyncSuccess: (title: string, message: string, targetPage: string, targetLabel: string) => void;
}

export const LegalDocsManager: React.FC<Props> = ({
  onNavigate,
  onRequestDelete,
  onShowToast,
  onTriggerSyncSuccess
}) => {
  const [legalDocs, setLegalDocs] = useState<LegalDocument[]>(() => StorageService.getLegalDocs());
  const [searchTerm, setSearchTerm] = useState('');
  const [editingDoc, setEditingDoc] = useState<LegalDocument | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [documentNumber, setDocumentNumber] = useState('');
  const [issuer, setIssuer] = useState('');
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [category, setCategory] = useState<'Legalitas Kemenag' | 'Akreditasi' | 'Yayasan' | 'Perpajakan' | 'Lainnya'>('Legalitas Kemenag');
  const [fileUrl, setFileUrl] = useState('');

  const reloadData = () => {
    setLegalDocs(StorageService.getLegalDocs());
  };

  const resetForm = () => {
    setEditingDoc(null);
    setTitle('');
    setDocumentNumber('');
    setIssuer('');
    setYear(new Date().getFullYear().toString());
    setCategory('Legalitas Kemenag');
    setFileUrl('');
  };

  const startEdit = (doc: LegalDocument) => {
    setEditingDoc(doc);
    setTitle(doc.title);
    setDocumentNumber(doc.documentNumber);
    setIssuer(doc.issuer);
    setYear(doc.year);
    setCategory(doc.category);
    setFileUrl(doc.fileUrl || '');
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !documentNumber.trim() || !issuer.trim()) {
      onShowToast('Harap lengkapi nama dokumen, nomor SK, dan instansi penerbit.');
      return;
    }

    const docData: LegalDocument = {
      id: editingDoc ? editingDoc.id : `legal-${Date.now()}`,
      title: title.trim(),
      documentNumber: documentNumber.trim(),
      issuer: issuer.trim(),
      year: year.trim() || new Date().getFullYear().toString(),
      category,
      fileUrl: fileUrl.trim() || undefined,
      order: editingDoc?.order || legalDocs.length + 1
    };

    StorageService.saveLegalDoc(docData);
    reloadData();
    resetForm();

    onTriggerSyncSuccess(
      editingDoc ? 'Dokumen Legalitas Berhasil Diperbarui!' : 'Dokumen Legalitas Baru Berhasil Ditambahkan!',
      `Dokumen perizinan "${docData.title}" telah tersimpan dan langsung tampil di halaman Profil & Legalitas Madrasah.`,
      'about',
      'Lihat di Profil & Legalitas'
    );
  };

  const handleResetDefaults = () => {
    StorageService.resetLegalDocs();
    reloadData();
    resetForm();
    onShowToast('Daftar Dokumen Legalitas berhasil dipulihkan ke data standar.');
  };

  const filteredDocs = legalDocs.filter(
    (d) =>
      d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.documentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.issuer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-[#EBF0F7] text-[#13294B]">
            <ShieldCheck className="w-6 h-6" />
          </span>
          <div>
            <h3 className="font-editorial text-xl font-bold text-[#141923]">
              Kelola Identitas & Dokumen Legalitas Madrasah
            </h3>
            <p className="text-xs text-[#4B5565]">
              Kelola nomor SK izin operasional, sertifikat akreditasi BAN-S/M, SK Kemenkumham, NPWP, dan legal standing MA Az Zahrah.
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
            <span>Lihat di Profil Pengunjung</span>
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-2 bg-[#F4F5F7] hover:bg-[#E2E5EA] text-[#141923] font-medium text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Pulihkan data legalitas resmi bawaan"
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
              {editingDoc ? <Edit2 className="w-4 h-4 text-[#13294B]" /> : <Plus className="w-4 h-4 text-[#13294B]" />}
              <span>{editingDoc ? 'Edit Dokumen Legalitas' : 'Tambah Dokumen Legalitas'}</span>
            </h4>
            {editingDoc && (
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
                Nama / Jenis Dokumen *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Izin Operasional Madrasah Aliyah"
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Nomor SK / Sertifikat Dokumen Resmi *
              </label>
              <input
                type="text"
                required
                value={documentNumber}
                onChange={(e) => setDocumentNumber(e.target.value)}
                placeholder="Contoh: Kd.13.24/4/PP.00.4/1245/2018"
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-[#141923] block mb-1">
                  Kategori Dokumen *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                >
                  <option value="Legalitas Kemenag">Legalitas Kemenag</option>
                  <option value="Akreditasi">Akreditasi BAN-S/M</option>
                  <option value="Yayasan">Badan Hukum Yayasan</option>
                  <option value="Perpajakan">Perpajakan (NPWP/Kemenkeu)</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#141923] block mb-1">
                  Tahun Penetapan *
                </label>
                <input
                  type="text"
                  required
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="Contoh: 2018"
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                Instansi / Pejabat Penerbit SK *
              </label>
              <input
                type="text"
                required
                value={issuer}
                onChange={(e) => setIssuer(e.target.value)}
                placeholder="Contoh: Kantor Wilayah Kementerian Agama Provinsi Jawa Timur"
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
            </div>

            <div>
              <label className="font-semibold text-[#141923] block mb-1">
                URL / Tautan Dokumen PDF Resmi (Opsional)
              </label>
              <input
                type="url"
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                placeholder="https://drive.google.com/... atau tautan berkas resmi"
                className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
              />
              <span className="text-[10px] text-[#4B5565]/80 mt-0.5 block">
                Jika diisi, pengunjung dapat melihat/mengunduh salinan berkas resmi secara transparan.
              </span>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingDoc ? 'Simpan Perubahan Dokumen' : 'Simpan Dokumen Legalitas'}</span>
              </button>
              {editingDoc && (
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
                Daftar Dokumen Legalitas ({legalDocs.length})
              </h4>
              <p className="text-xs text-[#4B5565]">
                Data resmi yang menjamin keabsahan ijazah, operasional madrasah, dan legal standing.
              </p>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#4B5565]" />
              <input
                type="text"
                placeholder="Cari nomor SK / dokumen..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#13294B]"
              />
            </div>
          </div>

          {filteredDocs.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-[#E2E5EA] text-[#4B5565] text-xs">
              Tidak ada dokumen legalitas yang cocok dengan pencarian.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="p-5 bg-white rounded-2xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B]/40 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-12 h-12 rounded-xl bg-[#EBF0F7] text-[#13294B] flex items-center justify-center shrink-0 border border-[#D4DFEE]">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-bold text-[#13294B] bg-[#EBF0F7] px-2 py-0.5 rounded border border-[#D4DFEE]">
                            {doc.category}
                          </span>
                          <span className="text-[10px] text-[#4B5565] bg-[#F4F5F7] px-2 py-0.5 rounded">
                            Tahun {doc.year}
                          </span>
                        </div>
                        <h5 className="font-bold text-sm text-[#141923] leading-snug">
                          {doc.title}
                        </h5>
                        <p className="text-xs font-mono font-bold text-[#13294B] bg-[#EBF0F7]/70 px-2 py-1 rounded inline-block">
                          No: {doc.documentNumber}
                        </p>
                        <p className="text-xs text-[#4B5565]">
                          Penerbit: <strong className="text-[#141923]">{doc.issuer}</strong>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {doc.fileUrl && (
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 text-[#13294B] hover:bg-[#EBF0F7] rounded-lg transition-colors cursor-pointer"
                          title="Lihat berkas dokumen"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => startEdit(doc)}
                        className="p-2 text-[#4B5565] hover:text-[#13294B] hover:bg-[#EBF0F7] rounded-lg transition-colors cursor-pointer"
                        title="Edit dokumen"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDelete('legal', doc.id, doc.title)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus dokumen"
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
