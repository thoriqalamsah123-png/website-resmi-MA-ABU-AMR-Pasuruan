import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Calendar,
  FileText,
  DollarSign,
  Download,
  Phone,
  Printer,
  ArrowRight,
  ShieldCheck,
  Award,
  BookOpen,
  MessageCircle,
  Clock
} from 'lucide-react';
import { SiteSettings, SPMBApplication } from '../types';
import { StorageService } from '../services/storageService';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

interface Props {
  settings: SiteSettings;
  onNavigate: (page: string, param?: string) => void;
}

export const SPMBPage: React.FC<Props> = ({ settings, onNavigate }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    nisn: '',
    gender: 'Laki-laki' as 'Laki-laki' | 'Perempuan',
    birthPlace: '',
    birthDate: '',
    schoolOrigin: '',
    track: 'Prestasi' as 'Prestasi' | 'Reguler' | 'Tahfidz Al-Qur\'an' | 'Afirmasi / KIP',
    majorChoice: 'MIPA (Sains & Riset)' as 'MIPA (Sains & Riset)' | 'IPS (Sosial & Humaniora)' | 'Keagamaan (IIK / Keagamaan)',
    parentName: '',
    parentPhone: '',
    whatsappNumber: '',
    address: '',
  });

  const [submittedCard, setSubmittedCard] = useState<SPMBApplication | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const regNumber = `SPMB-${(settings.spmbYear || '2027').substring(0, 4)}-${Math.floor(1000 + Math.random() * 9000)}`;
      const newApp: SPMBApplication = {
        id: `spmb-${Date.now()}`,
        registrationNumber: regNumber,
        ...formData,
        parentPhone: formData.parentPhone || formData.whatsappNumber,
        status: 'Menunggu Verifikasi',
        submittedAt: new Date().toLocaleString('id-ID'),
      };

      const res = await StorageService.saveSPMBApplication(newApp);
      if (!res.savedLocally) {
        setSubmitError('Gagal menyimpan pendaftaran. Silakan periksa kembali isian formulir dan coba lagi.');
        return;
      }

      setSubmittedCard(newApp);
      window.scrollTo({ top: 350, behavior: 'smooth' });
    } catch {
      setSubmitError('Terjadi kendala saat menyimpan pendaftaran. Silakan coba beberapa saat lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-12 pb-20">
      <Breadcrumbs
        items={[
          { label: 'SPMB', page: 'spmb' },
          { label: `Penerimaan Murid Baru ${settings.spmbYear}` },
        ]}
        onNavigate={onNavigate}
      />

      {/* 1. HERO SPMB */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#0B1B34] to-[#13294B] text-white py-14 sm:py-18 px-4 sm:px-6 lg:px-8 border-b border-[#0B1B34]">
        <div className="max-w-7xl mx-auto space-y-6 text-center">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#E0BE74]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Penerimaan Murid Baru (SPMB) {settings.spmbYear}</span>
          </span>

          <h1 className="font-editorial text-3xl sm:text-5xl font-bold tracking-tight max-w-4xl mx-auto leading-tight">
            Raih Pendidikan Menengah Islami Berkualitas, Unggul Prestasi & Riset
          </h1>

          <p className="text-slate-200 text-xs sm:text-base max-w-2xl mx-auto leading-relaxed">
            MA AZ ZAHRAH Kota Pasuruan membuka kesempatan emas bagi lulusan SMP/MTs sederajat. Nikmati kemudahan beasiswa tahfidz 100% dan fasilitas laboratorium digital modern.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <a
              href="#form-pendaftaran"
              className="px-6 py-3 rounded-lg bg-[#B68D40] hover:bg-[#9E7832] text-white font-bold text-xs sm:text-sm transition-all shadow-md flex items-center gap-2"
            >
              <span>Isi Formulir Online Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={`https://wa.me/${settings.whatsapp}?text=Halo%20Panitia%20SPMB%20MA%20Az%20Zahrah,%20saya%20ingin%20konsultasi%20pendaftaran.`}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-3 rounded-lg bg-white/10 hover:bg-white/15 text-white font-medium text-xs sm:text-sm transition-colors border border-white/20 flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4 text-[#E0BE74]" />
              <span>WhatsApp Panitia (+{settings.whatsapp})</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. PERSYARATAN & JALUR SELEKSI */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
            Jalur & Ketentuan
          </span>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#141923]">
            4 Jalur Pendaftaran Tersedia
          </h2>
          <p className="text-xs sm:text-sm text-[#4B5565]">
            Pilihlah jalur seleksi yang paling sesuai dengan bakat dan prestasi calon santri.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Jalur 1: Prestasi */}
          <div className="bg-white p-6 rounded-xl border border-[#E2DDD3] border-t-2 border-t-[#13294B] shadow-xs space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <span className="text-[11px] font-bold text-[#8C6723] uppercase tracking-wider block font-mono-data">Jalur 01</span>
              <h3 className="font-editorial text-lg font-bold text-[#141923]">Jalur Prestasi Akademik & Non-akademik</h3>
              <p className="text-xs text-[#4B5565] leading-relaxed">
                Bagi siswa peringkat 1-3 paralel di kelas atau peraih juara olimpiade sains, riset, MTQ, dan olahraga minimal tingkat Kota/Kabupaten.
              </p>
            </div>
            <div className="pt-3 border-t border-[#EFECE4] text-xs font-semibold text-[#13294B]">
              Beasiswa Bebas Uang Gedung 50% - 100%
            </div>
          </div>

          {/* Jalur 2: Tahfidz */}
          <div className="bg-white p-6 rounded-xl border border-[#E2DDD3] border-t-2 border-t-[#B68D40] shadow-xs space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <span className="text-[11px] font-bold text-[#8C6723] uppercase tracking-wider block font-mono-data">Jalur 02</span>
              <h3 className="font-editorial text-lg font-bold text-[#141923]">Jalur Khusus Tahfidzul Qur’an</h3>
              <p className="text-xs text-[#4B5565] leading-relaxed">
                Bagi calon santri yang memiliki hafalan Al-Qur'an minimal 3 Juz mutqin (teruji saat tes wawancara tasmi’).
              </p>
            </div>
            <div className="pt-3 border-t border-[#EFECE4] text-xs font-semibold text-[#8C6723]">
              Bebas Infaq Pendidikan 100% + Asrama
            </div>
          </div>

          {/* Jalur 3: Reguler */}
          <div className="bg-white p-6 rounded-xl border border-[#E2DDD3] border-t-2 border-t-[#13294B] shadow-xs space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <span className="text-[11px] font-bold text-[#8C6723] uppercase tracking-wider block font-mono-data">Jalur 03</span>
              <h3 className="font-editorial text-lg font-bold text-[#141923]">Jalur Reguler</h3>
              <p className="text-xs text-[#4B5565] leading-relaxed">
                Terbuka untuk seluruh lulusan SMP/MTs/sederajat melalui tes potensi akademik (CBT) dan wawancara kepribadian.
              </p>
            </div>
            <div className="pt-3 border-t border-[#EFECE4] text-xs font-semibold text-[#4B5565]">
              Seleksi Nilai Rapor & CBT
            </div>
          </div>

          {/* Jalur 4: Afirmasi KIP */}
          <div className="bg-white p-6 rounded-xl border border-[#E2DDD3] border-t-2 border-t-[#B68D40] shadow-xs space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <span className="text-[11px] font-bold text-[#8C6723] uppercase tracking-wider block font-mono-data">Jalur 04</span>
              <h3 className="font-editorial text-lg font-bold text-[#141923]">Jalur Afirmasi / KIP</h3>
              <p className="text-xs text-[#4B5565] leading-relaxed">
                Dikhususkan bagi anak yatim/piatu atau pemegang Kartu Indonesia Pintar (KIP) / PKH / SKTM resmi kelurahan.
              </p>
            </div>
            <div className="pt-3 border-t border-[#EFECE4] text-xs font-semibold text-[#13294B]">
              Bantuan Biaya Seragam & SPP Penuh
            </div>
          </div>
        </div>

        {/* Persyaratan Berkas */}
        <div className="bg-[#EFECE4]/70 rounded-2xl p-6 sm:p-8 border border-[#E2DDD3] space-y-4">
          <h3 className="font-editorial text-xl font-bold text-[#141923]">
            Persyaratan Berkas Pendaftaran
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-[#141923]">
            <div className="p-4 bg-white rounded-lg border border-[#E2DDD3]">
              <span className="font-bold block mb-1 text-[#13294B]">1. Data Kependudukan</span>
              <p className="text-[#4B5565]">Fotokopi Kartu Keluarga (KK), Akta Kelahiran, dan KTP orang tua masing-masing 2 lembar.</p>
            </div>
            <div className="p-4 bg-white rounded-lg border border-[#E2DDD3]">
              <span className="font-bold block mb-1 text-[#13294B]">2. Berkas Akademik</span>
              <p className="text-[#4B5565]">Fotokopi rapor SMP/MTs semester 1-5 yang dilegalisir, dan cetak NISN resmi Kemdikbud.</p>
            </div>
            <div className="p-4 bg-white rounded-lg border border-[#E2DDD3]">
              <span className="font-bold block mb-1 text-[#13294B]">3. Sertifikat Pendukung</span>
              <p className="text-[#4B5565]">Sertifikat piagam kejuaraan atau syahadah tahfidz asli (bagi jalur prestasi/tahfidz).</p>
            </div>
            <div className="p-4 bg-white rounded-lg border border-[#E2DDD3]">
              <span className="font-bold block mb-1 text-[#13294B]">4. Pas Foto Resmi</span>
              <p className="text-[#4B5565]">Pas foto berwarna ukuran 3x4 (4 lembar) berbusana muslim/muslimah rapi latar belakang merah/biru.</p>
            </div>
          </div>
        </div>

      </section>

      {/* 3. JADWAL GELOMBANG & ALUR PENDAFTARAN */}
      <section className="bg-[#EFECE4] border-y border-[#E2DDD3] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left: Jadwal Gelombang (5 Cols) */}
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E2DDD3] shadow-xs space-y-4">
              <h3 className="font-editorial text-xl font-bold text-[#141923]">
                Jadwal Seleksi SPMB {settings.spmbYear}
              </h3>
              
              <div className="space-y-4 text-xs">
                {/* Gelombang 1 */}
                <div className="p-4 rounded-xl bg-[#EBF0F7] border border-[#13294B]/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#13294B]">Gelombang 1 (Unggulan)</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#13294B] text-[#E0BE74] uppercase tracking-wider">Sedang Dibuka</span>
                  </div>
                  <p className="text-[#4B5565]">Pendaftaran: <strong className="text-[#141923]">01 Oktober - 15 Desember 2026</strong></p>
                  <p className="text-[#4B5565]">Tes CBT & Wawancara: <strong className="text-[#141923]">20 Desember 2026</strong></p>
                  <p className="text-[#4B5565]">Pengumuman: <strong className="text-[#141923]">24 Desember 2026</strong></p>
                </div>

                {/* Gelombang 2 */}
                <div className="p-4 rounded-xl bg-[#F8F6F1] border border-[#E2DDD3] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#141923]">Gelombang 2 (Reguler)</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#EFECE4] text-[#4B5565] uppercase tracking-wider">Segera</span>
                  </div>
                  <p className="text-[#4B5565]">Pendaftaran: <strong className="text-[#141923]">05 Januari - 30 Maret 2027</strong></p>
                  <p className="text-[#4B5565]">Tes CBT & Wawancara: <strong className="text-[#141923]">04 April 2027</strong></p>
                  <p className="text-[#4B5565]">Pengumuman: <strong className="text-[#141923]">08 April 2027</strong></p>
                </div>
              </div>
            </div>

            {/* Right: Alur Pendaftaran (7 Cols) */}
            <div className="lg:col-span-7 space-y-4">
              <h3 className="font-editorial text-xl font-bold text-[#141923]">
                Alur Pendaftaran 5 Langkah Mudah
              </h3>
              
              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-[#E2DDD3]">
                  <div className="w-7 h-7 rounded-lg bg-[#13294B] text-[#E0BE74] flex items-center justify-center font-bold font-mono-data text-xs shrink-0">1</div>
                  <div>
                    <h4 className="font-bold text-[#141923] text-sm">Pengisian Formulir Online</h4>
                    <p className="text-[#4B5565]">Lengkapi formulir online di halaman ini atau langsung datang ke Sekretariat SPMB MA Az Zahrah.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-[#E2DDD3]">
                  <div className="w-7 h-7 rounded-lg bg-[#13294B] text-[#E0BE74] flex items-center justify-center font-bold font-mono-data text-xs shrink-0">2</div>
                  <div>
                    <h4 className="font-bold text-[#141923] text-sm">Cetak Bukti Pendaftaran</h4>
                    <p className="text-[#4B5565]">Simpan atau cetak nomor pendaftaran resmi sebagai tanda bukti sah verifikasi berkas.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-[#E2DDD3]">
                  <div className="w-7 h-7 rounded-lg bg-[#13294B] text-[#E0BE74] flex items-center justify-center font-bold font-mono-data text-xs shrink-0">3</div>
                  <div>
                    <h4 className="font-bold text-[#141923] text-sm">Verifikasi Berkas Fisik</h4>
                    <p className="text-[#4B5565]">Serahkan fotokopi KK, rapor, dan sertifikat prestasi ke panitia madrasah.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-[#E2DDD3]">
                  <div className="w-7 h-7 rounded-lg bg-[#13294B] text-[#E0BE74] flex items-center justify-center font-bold font-mono-data text-xs shrink-0">4</div>
                  <div>
                    <h4 className="font-bold text-[#141923] text-sm">Tes Potensi Akademik & Wawancara</h4>
                    <p className="text-[#4B5565]">Tes CBT dasar, tes baca Al-Qur'an, wawancara santri, dan pemetaan minat peminatan.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-[#E2DDD3]">
                  <div className="w-7 h-7 rounded-lg bg-[#13294B] text-[#E0BE74] flex items-center justify-center font-bold font-mono-data text-xs shrink-0">5</div>
                  <div>
                    <h4 className="font-bold text-[#141923] text-sm">Daftar Ulang & Orientasi Santri (Matsama)</h4>
                    <p className="text-[#4B5565]">Pengambilan seragam sekolah, buku panduan, dan persiapan Masa Ta'aruf Santri Madrasah.</p>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 4. FORMULIR PENDAFTARAN ONLINE INTERAKTIF */}
      <section id="form-pendaftaran" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* If user already submitted, show registration card with Print button */}
        {submittedCard ? (
          <div className="bg-white rounded-2xl border-2 border-[#13294B] shadow-xl overflow-hidden p-6 sm:p-8 space-y-6 print:m-0 print:border-none">
            
            {/* Header Card Print */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-[#E2DDD3] pb-4">
              <div className="flex items-center gap-3 text-center sm:text-left">
                <div className="w-12 h-12 rounded-xl bg-[#13294B] text-[#E0BE74] flex items-center justify-center font-editorial font-bold text-xl shrink-0">
                  AZ
                </div>
                <div>
                  <h3 className="font-editorial text-xl font-bold text-[#141923]">
                    KARTU BUKTI PENDAFTARAN SPMB
                  </h3>
                  <p className="text-xs text-[#8C6723] font-semibold">
                    {settings.schoolName} · TAHUN AJARAN {settings.spmbYear}
                  </p>
                </div>
              </div>

              <div className="text-center sm:text-right bg-[#EBF0F7] px-4 py-2 rounded-xl border border-[#13294B]/20">
                <span className="text-[10px] text-[#4B5565] block uppercase">Nomor Registrasi</span>
                <span className="font-mono text-base font-bold text-[#13294B]">{submittedCard.registrationNumber}</span>
              </div>
            </div>

            {/* Applicant Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5 p-3 rounded-lg bg-[#F8F6F1] border border-[#EFECE4]">
                <span className="text-[#4B5565] block">Nama Calon Santri:</span>
                <span className="font-bold text-[#141923] text-sm block">{submittedCard.fullName}</span>
              </div>
              <div className="space-y-1.5 p-3 rounded-lg bg-[#F8F6F1] border border-[#EFECE4]">
                <span className="text-[#4B5565] block">NISN:</span>
                <span className="font-bold text-[#141923] font-mono text-sm block">{submittedCard.nisn}</span>
              </div>
              <div className="space-y-1.5 p-3 rounded-lg bg-[#F8F6F1] border border-[#EFECE4]">
                <span className="text-[#4B5565] block">Asal Sekolah:</span>
                <span className="font-semibold text-[#141923] block">{submittedCard.schoolOrigin}</span>
              </div>
              <div className="space-y-1.5 p-3 rounded-lg bg-[#F8F6F1] border border-[#EFECE4]">
                <span className="text-[#4B5565] block">Tempat, Tanggal Lahir:</span>
                <span className="font-semibold text-[#141923] block">{submittedCard.birthPlace}, {submittedCard.birthDate}</span>
              </div>
              <div className="space-y-1.5 p-3 rounded-lg bg-[#F8F6F1] border border-[#EFECE4]">
                <span className="text-[#4B5565] block">Jalur Pilihan:</span>
                <span className="font-bold text-[#13294B] block">{submittedCard.track}</span>
              </div>
              <div className="space-y-1.5 p-3 rounded-lg bg-[#F8F6F1] border border-[#EFECE4]">
                <span className="text-[#4B5565] block">Peminatan Jurusan:</span>
                <span className="font-bold text-[#141923] block">{submittedCard.majorChoice}</span>
              </div>
              <div className="space-y-1.5 p-3 rounded-lg bg-[#F8F6F1] border border-[#EFECE4]">
                <span className="text-[#4B5565] block">Nama Orang Tua / Wali:</span>
                <span className="font-semibold text-[#141923] block">{submittedCard.parentName}</span>
              </div>
              <div className="space-y-1.5 p-3 rounded-lg bg-[#F8F6F1] border border-[#EFECE4]">
                <span className="text-[#4B5565] block">WhatsApp / Kontak:</span>
                <span className="font-mono text-[#141923] block">{submittedCard.whatsappNumber}</span>
              </div>
            </div>

            {/* Instruction Box */}
            <div className="p-4 rounded-xl bg-[#EFECE4] border border-[#B68D40]/40 text-xs text-[#141923] space-y-1">
              <p className="font-bold text-[#8C6723]">Langkah Selanjutnya:</p>
              <p>Simpan atau cetak kartu ini. Bawa kartu ini bersama fotokopi KK & Rapor ke Sekretariat SPMB {settings.shortName} ({settings.address}, {settings.city}, {settings.province}) untuk verifikasi data.</p>
            </div>

            {/* Print & Action Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 print:hidden">
              <button
                onClick={handlePrint}
                className="px-5 py-2.5 rounded-lg bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold text-xs transition-colors flex items-center gap-2 shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Bukti Pendaftaran (PDF / Print)</span>
              </button>
              
              <button
                onClick={() => setSubmittedCard(null)}
                className="text-xs text-[#4B5565] hover:text-[#13294B] underline"
              >
                Daftarkan Siswa Baru Lainnya
              </button>
            </div>

          </div>
        ) : (
          /* Registration Form */
          <div className="bg-white rounded-2xl border border-[#E2DDD3] shadow-xs p-6 sm:p-10 space-y-8">
            <div className="space-y-2 border-b border-[#E2DDD3] pb-4">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
                Formulir Pendaftaran
              </span>
              <h3 className="font-editorial text-2xl font-bold text-[#141923]">
                Registrasi Siswa Baru Online (SPMB {settings.spmbYear})
              </h3>
              <p className="text-xs text-[#4B5565]">
                Pastikan data yang Anda masukkan sesuai dengan Kartu Keluarga (KK) dan Ijazah/Rapor resmi.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 text-xs">
              {submitError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 font-medium">
                  {submitError}
                </div>
              )}
              
              {/* Data Calon Siswa */}
              <div className="space-y-4">
                <h4 className="font-bold text-[#13294B] text-sm border-b border-[#EFECE4] pb-2">
                  A. Identitas Calon Santri
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Nama Lengkap Siswa *</label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="Sesuai akta kelahiran"
                      className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">NISN (Nomor Induk Siswa Nasional) *</label>
                    <input
                      type="text"
                      required
                      pattern="[0-9]{10}"
                      maxLength={10}
                      value={formData.nisn}
                      onChange={(e) => setFormData({ ...formData, nisn: e.target.value })}
                      placeholder="10 digit nomor NISN"
                      className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Jenis Kelamin *</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                      className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    >
                      <option value="Laki-laki">Laki-laki (Santriwan)</option>
                      <option value="Perempuan">Perempuan (Santriwati)</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Tempat Lahir *</label>
                    <input
                      type="text"
                      required
                      value={formData.birthPlace}
                      onChange={(e) => setFormData({ ...formData, birthPlace: e.target.value })}
                      placeholder="Kota/Kabupaten"
                      className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Tanggal Lahir *</label>
                    <input
                      type="date"
                      required
                      value={formData.birthDate}
                      onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                      className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Asal Sekolah (SMP / MTs) *</label>
                  <input
                    type="text"
                    required
                    value={formData.schoolOrigin}
                    onChange={(e) => setFormData({ ...formData, schoolOrigin: e.target.value })}
                    placeholder="Contoh: MTsN 1 Kota Pasuruan / SMPN 2 Pasuruan"
                    className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>
              </div>

              {/* Pilihan Jalur & Jurusan */}
              <div className="space-y-4 pt-4 border-t border-[#E2DDD3]">
                <h4 className="font-bold text-[#13294B] text-sm border-b border-[#EFECE4] pb-2">
                  B. Pilihan Jalur Seleksi & Peminatan
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Jalur Pendaftaran *</label>
                    <select
                      value={formData.track}
                      onChange={(e) => setFormData({ ...formData, track: e.target.value as any })}
                      className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white font-medium"
                    >
                      <option value="Prestasi">Jalur Prestasi Akademik/Non-Akademik</option>
                      <option value="Tahfidz Al-Qur'an">Jalur Khusus Tahfidzul Qur’an</option>
                      <option value="Reguler">Jalur Reguler</option>
                      <option value="Afirmasi / KIP">Jalur Afirmasi / KIP / Yatim</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Pilihan Peminatan Jurusan *</label>
                    <select
                      value={formData.majorChoice}
                      onChange={(e) => setFormData({ ...formData, majorChoice: e.target.value as any })}
                      className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white font-medium"
                    >
                      <option value="MIPA (Sains & Riset)">MIPA (Sains, Riset & Robotika)</option>
                      <option value="IPS (Sosial & Humaniora)">IPS (Sosial & Entrepreneurship)</option>
                      <option value="Keagamaan (IIK / Keagamaan)">Keagamaan (Kajian Turats & Bahasa Arab)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Data Orang Tua & Kontak */}
              <div className="space-y-4 pt-4 border-t border-[#E2DDD3]">
                <h4 className="font-bold text-[#13294B] text-sm border-b border-[#EFECE4] pb-2">
                  C. Orang Tua / Wali & Kontak
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Nama Orang Tua / Wali *</label>
                    <input
                      type="text"
                      required
                      value={formData.parentName}
                      onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                      placeholder="Nama ayah / ibu / wali"
                      className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Nomor WhatsApp Aktif *</label>
                    <input
                      type="tel"
                      required
                      value={formData.whatsappNumber}
                      onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                      placeholder="Contoh: 081234567890"
                      className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-[#141923] block mb-1">Alamat Tempat Tinggal Lengkap *</label>
                  <textarea
                    rows={2}
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Nama jalan, RT/RW, Kelurahan, Kecamatan, Kota/Kabupaten"
                    className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                  />
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-[#13294B] hover:bg-[#0B1B34] text-white font-bold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-[#E0BE74]" />
                  <span>{isSubmitting ? 'Memproses Pendaftaran...' : 'Kirim Pendaftaran & Dapatkan Kartu Bukti'}</span>
                </button>
                <p className="text-center text-[#4B5565] text-[11px] mt-2">
                  Dengan mengirim formulir, Anda menyetujui ketentuan pendaftaran MA AZ ZAHRAH Kota Pasuruan.
                </p>
              </div>

            </form>
          </div>
        )}

      </section>

    </div>
  );
};
