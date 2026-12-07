import React, { useState } from 'react';
import {
  GraduationCap,
  Plus,
  Trash2,
  Edit2,
  RotateCcw,
  Eye,
  Check,
  X,
  Search,
  CheckCircle2,
  Clock,
  Phone,
  Building,
  Calendar,
  Sparkles,
  FileCheck2
} from 'lucide-react';
import { AlumniHighlight, TracerStudyEntry } from '../../types';
import { StorageService } from '../../services/storageService';

interface Props {
  onNavigate: (page: string) => void;
  onRequestDelete: (type: any, id: string, title: string) => void;
  onShowToast: (msg: string) => void;
  onTriggerSyncSuccess: (title: string, message: string, targetPage: string, targetLabel: string) => void;
}

export const AlumniTracerManager: React.FC<Props> = ({
  onNavigate,
  onRequestDelete,
  onShowToast,
  onTriggerSyncSuccess
}) => {
  const [subTab, setSubTab] = useState<'highlights' | 'tracer'>('highlights');

  // Highlights state
  const [highlights, setHighlights] = useState<AlumniHighlight[]>(() =>
    StorageService.getAlumniHighlights()
  );
  const [searchHighlight, setSearchHighlight] = useState('');
  const [editingHighlight, setEditingHighlight] = useState<AlumniHighlight | null>(null);
  const [campusName, setCampusName] = useState('');
  const [facultyDesc, setFacultyDesc] = useState('');
  const [alumniBadge, setAlumniBadge] = useState('PTN Favorit');

  // Tracer state
  const [tracerEntries, setTracerEntries] = useState<TracerStudyEntry[]>(() =>
    StorageService.getTracerStudies()
  );
  const [searchTracer, setSearchTracer] = useState('');
  const [editingTracer, setEditingTracer] = useState<TracerStudyEntry | null>(null);
  const [tracerName, setTracerName] = useState('');
  const [tracerGradYear, setTracerGradYear] = useState(`${new Date().getFullYear() - 1}`);
  const [tracerActivity, setTracerActivity] = useState<'Kuliah D3/S1/S2' | 'Bekerja / Wiraswasta' | 'Khidmah Pesantren' | 'Lainnya'>('Kuliah D3/S1/S2');
  const [tracerCampusOrCompany, setTracerCampusOrCompany] = useState('');
  const [tracerPhone, setTracerPhone] = useState('');
  const [tracerStatus, setTracerStatus] = useState<'Terverifikasi' | 'Menunggu'>('Terverifikasi');

  const reloadData = () => {
    setHighlights(StorageService.getAlumniHighlights());
    setTracerEntries(StorageService.getTracerStudies());
  };

  // Highlights handlers
  const resetHighlightForm = () => {
    setEditingHighlight(null);
    setCampusName('');
    setFacultyDesc('');
    setAlumniBadge('PTN Favorit');
  };

  const startEditHighlight = (item: AlumniHighlight) => {
    setEditingHighlight(item);
    setCampusName(item.campusName);
    setFacultyDesc(item.facultyDesc);
    setAlumniBadge(item.badge || 'PTN Favorit');
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleSaveHighlight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campusName.trim() || !facultyDesc.trim()) {
      onShowToast('Harap isi nama kampus dan jurusan alumni.');
      return;
    }

    const item: AlumniHighlight = {
      id: editingHighlight ? editingHighlight.id : `alm-${Date.now()}`,
      campusName: campusName.trim(),
      facultyDesc: facultyDesc.trim(),
      badge: alumniBadge.trim() || undefined,
      order: editingHighlight?.order || highlights.length + 1
    };

    StorageService.saveAlumniHighlight(item);
    reloadData();
    resetHighlightForm();

    onTriggerSyncSuccess(
      editingHighlight ? 'Sebaran Kampus Alumni Diperbarui!' : 'Sebaran Kampus Baru Ditambahkan!',
      `Data sebaran alumni "${item.campusName}" telah tersimpan dan langsung tampil di halaman Kesiswaan & Alumni.`,
      'student-affairs',
      'Lihat di Halaman Kesiswaan'
    );
  };

  const handleResetHighlights = () => {
    StorageService.resetAlumniHighlights();
    reloadData();
    resetHighlightForm();
    onShowToast('Data sebaran alumni berhasil dipulihkan ke standar.');
  };

  // Tracer handlers
  const resetTracerForm = () => {
    setEditingTracer(null);
    setTracerName('');
    setTracerGradYear(`${new Date().getFullYear() - 1}`);
    setTracerActivity('Kuliah D3/S1/S2');
    setTracerCampusOrCompany('');
    setTracerPhone('');
    setTracerStatus('Terverifikasi');
  };

  const startEditTracer = (entry: TracerStudyEntry) => {
    setEditingTracer(entry);
    setTracerName(entry.name);
    setTracerGradYear(entry.graduationYear);
    setTracerActivity(entry.activity);
    setTracerCampusOrCompany(entry.campusOrCompany);
    setTracerPhone(entry.phone || '');
    setTracerStatus(entry.status || 'Terverifikasi');
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleSaveTracer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tracerName.trim() || !tracerCampusOrCompany.trim()) {
      onShowToast('Harap isi nama alumni dan kampus/instansi.');
      return;
    }

    const entry: TracerStudyEntry = {
      id: editingTracer ? editingTracer.id : `tracer-${Date.now()}`,
      name: tracerName.trim(),
      graduationYear: tracerGradYear.trim(),
      activity: tracerActivity,
      campusOrCompany: tracerCampusOrCompany.trim(),
      phone: tracerPhone.trim() || undefined,
      status: tracerStatus,
      submittedAt: editingTracer ? editingTracer.submittedAt : new Date().toISOString().replace('T', ' ').slice(0, 16)
    };

    StorageService.saveTracerStudy(entry);
    reloadData();
    resetTracerForm();

    onTriggerSyncSuccess(
      editingTracer ? 'Data Tracer Study Diperbarui!' : 'Data Tracer Study Baru Ditambahkan!',
      `Data alumni "${entry.name}" (${entry.graduationYear}) telah tersimpan ke database tracer study madrasah.`,
      'student-affairs',
      'Lihat di Kesiswaan & Alumni'
    );
  };

  const handleToggleTracerStatus = (entry: TracerStudyEntry) => {
    const updated: TracerStudyEntry = {
      ...entry,
      status: entry.status === 'Terverifikasi' ? 'Menunggu' : 'Terverifikasi'
    };
    StorageService.saveTracerStudy(updated);
    reloadData();
    onShowToast(`Status alumni diubah menjadi ${updated.status}`);
  };

  const handleResetTracers = () => {
    StorageService.resetTracerStudies();
    reloadData();
    resetTracerForm();
    onShowToast('Data Tracer Study berhasil dipulihkan ke data standar.');
  };

  const filteredHighlights = highlights.filter(
    (h) =>
      h.campusName.toLowerCase().includes(searchHighlight.toLowerCase()) ||
      h.facultyDesc.toLowerCase().includes(searchHighlight.toLowerCase())
  );

  const filteredTracers = tracerEntries.filter(
    (t) =>
      t.name.toLowerCase().includes(searchTracer.toLowerCase()) ||
      t.campusOrCompany.toLowerCase().includes(searchTracer.toLowerCase()) ||
      t.graduationYear.includes(searchTracer) ||
      t.activity.toLowerCase().includes(searchTracer.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-[#EBF0F7] text-[#13294B]">
            <GraduationCap className="w-6 h-6" />
          </span>
          <div>
            <h3 className="font-editorial text-xl font-bold text-[#141923]">
              Kelola Alumni & Tracer Study Madrasah
            </h3>
            <p className="text-xs text-[#4B5565]">
              Kelola sebaran kampus favorit alumni serta verifikasi data kuesioner tracer study karir santri lulusan.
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
            <span>Lihat di Halaman Alumni</span>
          </button>
          <button
            type="button"
            onClick={subTab === 'highlights' ? handleResetHighlights : handleResetTracers}
            className="px-3 py-2 bg-[#F4F5F7] hover:bg-[#E2E5EA] text-[#141923] font-medium text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Pulihkan data standar"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Pulihkan Standar</span>
          </button>
        </div>
      </div>

      {/* Sub Tabs Selector */}
      <div className="flex border-b border-[#E2E5EA] gap-2">
        <button
          onClick={() => setSubTab('highlights')}
          className={`pb-3 px-4 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
            subTab === 'highlights'
              ? 'border-[#13294B] text-[#13294B]'
              : 'border-transparent text-[#4B5565] hover:text-[#141923]'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Sebaran Kampus & PTN Favorit</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[#F4F5F7] font-mono text-[#4B5565]">
            {highlights.length}
          </span>
        </button>

        <button
          onClick={() => setSubTab('tracer')}
          className={`pb-3 px-4 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
            subTab === 'tracer'
              ? 'border-[#13294B] text-[#13294B]'
              : 'border-transparent text-[#4B5565] hover:text-[#141923]'
          }`}
        >
          <FileCheck2 className="w-4 h-4" />
          <span>Data Formulir Tracer Study Masuk</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[#EBF0F7] font-mono text-[#13294B]">
            {tracerEntries.length}
          </span>
        </button>
      </div>

      {/* SUBTAB 1: HIGHLIGHTS KAMPUS */}
      {subTab === 'highlights' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Panel (5 cols) */}
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
            <div className="border-b border-[#EFECE4] pb-3 flex items-center justify-between">
              <h4 className="font-editorial text-base font-bold text-[#141923] flex items-center gap-2">
                {editingHighlight ? <Edit2 className="w-4 h-4 text-[#13294B]" /> : <Plus className="w-4 h-4 text-[#13294B]" />}
                <span>{editingHighlight ? 'Edit Sebaran Kampus' : 'Tambah Sebaran Kampus Baru'}</span>
              </h4>
              {editingHighlight && (
                <button
                  type="button"
                  onClick={resetHighlightForm}
                  className="text-xs text-[#4B5565] hover:text-[#141923] flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Batal Edit</span>
                </button>
              )}
            </div>

            <form onSubmit={handleSaveHighlight} className="space-y-3.5 text-xs">
              <div>
                <label className="font-semibold text-[#141923] block mb-1">
                  Nama Perguruan Tinggi / Instansi *
                </label>
                <input
                  type="text"
                  required
                  value={campusName}
                  onChange={(e) => setCampusName(e.target.value)}
                  placeholder="Contoh: Universitas Airlangga (UNAIR) Surabaya"
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                />
              </div>

              <div>
                <label className="font-semibold text-[#141923] block mb-1">
                  Fakultas / Jurusan / Karir Alumni *
                </label>
                <textarea
                  required
                  rows={3}
                  value={facultyDesc}
                  onChange={(e) => setFacultyDesc(e.target.value)}
                  placeholder="Contoh: Fakultas Kedokteran, Farmasi, Keperawatan & Sains Kebumian"
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                />
              </div>

              <div>
                <label className="font-semibold text-[#141923] block mb-1">
                  Label / Jalur Kelulusan (Opsional)
                </label>
                <input
                  type="text"
                  value={alumniBadge}
                  onChange={(e) => setAlumniBadge(e.target.value)}
                  placeholder="Contoh: SNBP Prestasi, Beasiswa Kemenag, Mandiri"
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                />
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingHighlight ? 'Simpan Perubahan' : 'Tambah Sebaran Kampus'}</span>
                </button>
                {editingHighlight && (
                  <button
                    type="button"
                    onClick={resetHighlightForm}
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
                  Daftar Sebaran Kampus Alumni ({highlights.length})
                </h4>
                <p className="text-xs text-[#4B5565]">
                  Data kampus yang ditampilkan sebagai inspirasi santri di halaman Kesiswaan.
                </p>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#4B5565]" />
                <input
                  type="text"
                  placeholder="Cari kampus..."
                  value={searchHighlight}
                  onChange={(e) => setSearchHighlight(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#13294B]"
                />
              </div>
            </div>

            {filteredHighlights.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-[#E2E5EA] text-[#4B5565] text-xs">
                Tidak ada data kampus yang cocok dengan pencarian.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredHighlights.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 bg-white rounded-2xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B]/40 transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="w-12 h-12 rounded-xl bg-[#EBF0F7] text-[#13294B] flex items-center justify-center shrink-0 border border-[#D4DFEE]">
                          <Building className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                          {item.badge && (
                            <span className="text-[10px] font-bold text-[#13294B] bg-[#EBF0F7] px-2 py-0.5 rounded border border-[#D4DFEE] inline-block">
                              {item.badge}
                            </span>
                          )}
                          <h5 className="font-bold text-sm text-[#141923] leading-snug">
                            {item.campusName}
                          </h5>
                          <p className="text-xs text-[#4B5565] leading-relaxed">
                            {item.facultyDesc}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditHighlight(item)}
                          className="p-2 text-[#4B5565] hover:text-[#13294B] hover:bg-[#EBF0F7] rounded-lg transition-colors cursor-pointer"
                          title="Edit kampus"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestDelete('alumni', item.id, item.campusName)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus kampus"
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
      )}

      {/* SUBTAB 2: TRACER STUDY MASUK */}
      {subTab === 'tracer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Panel (5 cols) */}
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E2E5EA] shadow-xs space-y-4">
            <div className="border-b border-[#EFECE4] pb-3 flex items-center justify-between">
              <h4 className="font-editorial text-base font-bold text-[#141923] flex items-center gap-2">
                {editingTracer ? <Edit2 className="w-4 h-4 text-[#13294B]" /> : <Plus className="w-4 h-4 text-[#13294B]" />}
                <span>{editingTracer ? 'Edit Data Tracer' : 'Tambah Data Alumni Manual'}</span>
              </h4>
              {editingTracer && (
                <button
                  type="button"
                  onClick={resetTracerForm}
                  className="text-xs text-[#4B5565] hover:text-[#141923] flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Batal Edit</span>
                </button>
              )}
            </div>

            <form onSubmit={handleSaveTracer} className="space-y-3.5 text-xs">
              <div>
                <label className="font-semibold text-[#141923] block mb-1">
                  Nama Lengkap Alumni *
                </label>
                <input
                  type="text"
                  required
                  value={tracerName}
                  onChange={(e) => setTracerName(e.target.value)}
                  placeholder="Contoh: Ahmad Fauzan"
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#141923] block mb-1">
                    Tahun Lulus *
                  </label>
                  <input
                    type="text"
                    required
                    value={tracerGradYear}
                    onChange={(e) => setTracerGradYear(e.target.value)}
                    placeholder="2023"
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">
                    Aktivitas Saat Ini *
                  </label>
                  <select
                    value={tracerActivity}
                    onChange={(e) => setTracerActivity(e.target.value as any)}
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  >
                    <option value="Kuliah D3/S1/S2">Kuliah D3/S1/S2</option>
                    <option value="Bekerja / Wiraswasta">Bekerja / Wiraswasta</option>
                    <option value="Khidmah Pesantren">Khidmah Pesantren</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#141923] block mb-1">
                  Nama Kampus / Instansi / Tempat Usaha *
                </label>
                <input
                  type="text"
                  required
                  value={tracerCampusOrCompany}
                  onChange={(e) => setTracerCampusOrCompany(e.target.value)}
                  placeholder="Contoh: Universitas Airlangga / PT Telekomunikasi Indonesia"
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#141923] block mb-1">
                    WhatsApp / Kontak
                  </label>
                  <input
                    type="tel"
                    value={tracerPhone}
                    onChange={(e) => setTracerPhone(e.target.value)}
                    placeholder="081234567890"
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">
                    Status Verifikasi
                  </label>
                  <select
                    value={tracerStatus}
                    onChange={(e) => setTracerStatus(e.target.value as any)}
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  >
                    <option value="Terverifikasi">Terverifikasi</option>
                    <option value="Menunggu">Menunggu</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingTracer ? 'Simpan Perubahan Data' : 'Tambah Data Tracer'}</span>
                </button>
                {editingTracer && (
                  <button
                    type="button"
                    onClick={resetTracerForm}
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
                  Responden Tracer Study Masuk ({tracerEntries.length})
                </h4>
                <p className="text-xs text-[#4B5565]">
                  Data alumni yang masuk dari formulir online di halaman kesiswaan.
                </p>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#4B5565]" />
                <input
                  type="text"
                  placeholder="Cari nama / kampus / tahun..."
                  value={searchTracer}
                  onChange={(e) => setSearchTracer(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E2E5EA] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#13294B]"
                />
              </div>
            </div>

            {filteredTracers.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-[#E2E5EA] text-[#4B5565] text-xs">
                Tidak ada data tracer study yang cocok.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTracers.map((t) => (
                  <div
                    key={t.id}
                    className="p-5 bg-white rounded-2xl border border-[#E2E5EA] shadow-2xs hover:border-[#13294B]/40 transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="w-12 h-12 rounded-xl bg-[#EBF0F7] text-[#13294B] flex items-center justify-center shrink-0 border border-[#D4DFEE]">
                          <GraduationCap className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded cursor-pointer ${
                                t.status === 'Terverifikasi'
                                  ? 'bg-[#EBF0F7] text-[#13294B]'
                                  : 'bg-[#FEF7E6] text-[#8C6723]'
                              }`}
                              onClick={() => handleToggleTracerStatus(t)}
                              title="Klik untuk mengubah status"
                            >
                              {t.status || 'Terverifikasi'}
                            </span>
                            <span className="text-[10px] text-[#4B5565] bg-[#F4F5F7] px-2 py-0.5 rounded">
                              Lulusan {t.graduationYear}
                            </span>
                            <span className="text-[10px] text-[#4B5565] bg-[#F4F5F7] px-2 py-0.5 rounded">
                              {t.activity}
                            </span>
                          </div>
                          <h5 className="font-bold text-sm text-[#141923] leading-snug">
                            {t.name}
                          </h5>
                          <p className="text-xs font-semibold text-[#13294B]">
                            {t.campusOrCompany}
                          </p>
                          {t.phone && (
                            <p className="text-[11px] text-[#4B5565] flex items-center gap-1">
                              <Phone className="w-3 h-3 text-[#8C6723]" />
                              <span>{t.phone}</span>
                            </p>
                          )}
                          <p className="text-[10px] text-[#4B5565]/80">
                            Dikirim: {t.submittedAt}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditTracer(t)}
                          className="p-2 text-[#4B5565] hover:text-[#13294B] hover:bg-[#EBF0F7] rounded-lg transition-colors cursor-pointer"
                          title="Edit tracer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestDelete('tracer', t.id, `${t.name} (${t.graduationYear})`)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus tracer"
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
      )}
    </div>
  );
};
