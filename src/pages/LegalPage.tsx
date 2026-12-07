import React, { useState } from 'react';
import { ShieldCheck, FileText, CheckCircle2 } from 'lucide-react';
import { SiteSettings } from '../types';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

interface Props {
  settings: SiteSettings;
  mode?: 'privacy' | 'terms';
  onNavigate: (page: string, param?: string) => void;
}

export const LegalPage: React.FC<Props> = ({ settings, mode = 'privacy', onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'privacy' | 'terms'>(mode);

  return (
    <div className="space-y-10 pb-16">
      <Breadcrumbs
        items={[
          { label: activeTab === 'privacy' ? 'Kebijakan Privasi' : 'Syarat & Ketentuan' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-[#EFECE4] border-y border-[#E2DDD3] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
            Informasi Hukum & Regulasi
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141923]">
            {activeTab === 'privacy' ? 'Kebijakan Privasi (Privacy Policy)' : 'Syarat & Ketentuan Penggunaan Layanan'}
          </h1>
          <p className="text-[#4B5565] text-xs sm:text-sm max-w-2xl leading-relaxed">
            Komitmen MA AZ ZAHRAH Kota Pasuruan dalam menjaga kerahasiaan data pribadi civitas akademika, calon santri, dan pengguna situs web resmi.
          </p>

          <div className="flex items-center gap-2 pt-4 border-t border-[#E2DDD3]">
            <button
              onClick={() => setActiveTab('privacy')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                activeTab === 'privacy'
                  ? 'bg-[#13294B] text-white border-[#13294B]'
                  : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
              }`}
            >
              Kebijakan Privasi
            </button>
            <button
              onClick={() => setActiveTab('terms')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                activeTab === 'terms'
                  ? 'bg-[#13294B] text-white border-[#13294B]'
                  : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
              }`}
            >
              Syarat & Ketentuan
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white p-6 sm:p-10 rounded-2xl border border-[#E2DDD3] shadow-xs space-y-6 text-xs sm:text-sm text-[#4B5565] leading-relaxed font-sans">
          
          {activeTab === 'privacy' ? (
            <div className="space-y-6">
              <div>
                <h3 className="font-editorial text-lg font-bold text-[#141923] mb-2">1. Pengantar & Ruang Lingkup</h3>
                <p>Kebijakan Privasi ini menjelaskan bagaimana MA AZ ZAHRAH Kota Pasuruan mengumpulkan, mengelola, dan melindungi data pribadi yang Anda berikan melalui situs resmi ini, termasuk saat pengisian formulir Seleksi Penerimaan Murid Baru (SPMB) online, form alumni, dan layanan kontak.</p>
              </div>

              <div>
                <h3 className="font-editorial text-lg font-bold text-[#141923] mb-2">2. Data yang Dikumpulkan</h3>
                <p>Kami hanya mengumpulkan data yang relevan untuk kebutuhan administrasi pendidikan madrasah, antara lain:</p>
                <ul className="list-disc pl-5 mt-1 space-y-1">
                  <li>Nama lengkap santri dan orang tua/wali</li>
                  <li>Nomor Induk Siswa Nasional (NISN) & data sekolah asal</li>
                  <li>Tempat dan tanggal lahir</li>
                  <li>Nomor kontak aktif (WhatsApp/Telepon) dan alamat rumah</li>
                  <li>Prestasi akademik, piagam penghargaan, dan rekam jejak hafalan tahfidz</li>
                </ul>
              </div>

              <div>
                <h3 className="font-editorial text-lg font-bold text-[#141923] mb-2">3. Penggunaan Informasi</h3>
                <p>Data yang dikumpulkan semata-mata digunakan untuk:</p>
                <ul className="list-disc pl-5 mt-1 space-y-1">
                  <li>Verifikasi administratif kelayakan calon santri baru dalam SPMB</li>
                  <li>Komunikasi panitia dengan orang tua/wali terkait jadwal seleksi dan daftar ulang</li>
                  <li>Pelaporan resmi data pokok pendidikan kepada Kementerian Agama Republik Indonesia (EMIS / Simpatika)</li>
                  <li>Pengelolaan database alumni untuk tracer study mutu lulusan</li>
                </ul>
              </div>

              <div>
                <h3 className="font-editorial text-lg font-bold text-[#141923] mb-2">4. Keamanan & Kerahasiaan Data</h3>
                <p>MA AZ ZAHRAH Kota Pasuruan berkomitmen tidak akan pernah memperjualbelikan, menyewakan, atau memberikan data pribadi Anda kepada pihak ketiga manapun untuk kepentingan komersial.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h3 className="font-editorial text-lg font-bold text-[#141923] mb-2">1. Ketentuan Umum</h3>
                <p>Selamat datang di situs resmi MA AZ ZAHRAH Kota Pasuruan. Dengan mengakses dan menggunakan situs web ini, Anda menyatakan setuju untuk terikat dengan syarat dan ketentuan yang berlaku.</p>
              </div>

              <div>
                <h3 className="font-editorial text-lg font-bold text-[#141923] mb-2">2. Hak Cipta & Kekayaan Intelektual</h3>
                <p>Seluruh materi yang terdapat dalam situs web ini, termasuk tulisan warta, foto dokumentasi madrasah, silabus, logo yayasan, dan video merupakan hak milik sah MA AZ ZAHRAH Kota Pasuruan. Pengutipan untuk kepentingan edukasi diizinkan dengan mencantumkan sumber resmi secara jelas.</p>
              </div>

              <div>
                <h3 className="font-editorial text-lg font-bold text-[#141923] mb-2">3. Ketentuan Pendaftaran SPMB Online</h3>
                <p>Calon santri dan orang tua/wali bertanggung jawab penuh atas kebenaran data yang diisikan pada formulir pendaftaran SPMB online. Pemalsuan dokumen atau nilai rapor dapat menggugurkan status kelulusan seleksi calon santri.</p>
              </div>

              <div>
                <h3 className="font-editorial text-lg font-bold text-[#141923] mb-2">4. Perubahan Ketentuan</h3>
                <p>Pihak madrasah berhak memperbarui dan mengubah syarat serta ketentuan ini sewaktu-waktu sesuai dengan peraturan kedinasan Kementerian Agama dan kebijakan yayasan.</p>
              </div>
            </div>
          )}

          <div className="pt-6 border-t border-[#E2DDD3] text-xs text-[#4B5565]">
            Terakhir diperbarui: 25 September 2026 · Tim Hukum & Humas MA AZ ZAHRAH Pasuruan
          </div>
        </div>
      </div>
    </div>
  );
};
