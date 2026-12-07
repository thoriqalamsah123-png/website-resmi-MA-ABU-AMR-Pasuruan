import React from 'react';
import { Award, BookOpen, GraduationCap, Mail, Phone, Quote, Sparkles } from 'lucide-react';
import { SiteSettings } from '../types';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { DEFAULT_ASSETS, resolveAssetUrl } from '../utils/defaultAssets';

interface Props {
  settings: SiteSettings;
  onNavigate: (page: string, param?: string) => void;
}

export const PrincipalPage: React.FC<Props> = ({ settings, onNavigate }) => {
  return (
    <div className="space-y-10 pb-16">
      <Breadcrumbs
        items={[
          { label: 'Profil Madrasah', page: 'profil' },
          { label: 'Kepala Madrasah' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-[#EFECE4] border-y border-[#E2DDD3] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
            Kepemimpinan Madrasah
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141923]">
            Profil & Sambutan Kepala Madrasah
          </h1>
          <p className="text-[#4B5565] text-xs sm:text-sm max-w-2xl leading-relaxed">
            Meneguhkan komitmen keilmuan dan keteladanan akhlak santri di MA AZ ZAHRAH Kota Pasuruan.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Portrait & Bio Card (4 Cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl border border-[#E2DDD3] overflow-hidden shadow-xs">
              <div className="aspect-[3/4] bg-[#EFECE4] relative">
                <img
                  src={resolveAssetUrl(settings.headmasterPhotoUrl, DEFAULT_ASSETS.principal)}
                  alt={settings.headmasterName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-5 space-y-3">
                <h2 className="font-editorial text-xl font-bold text-[#141923]">
                  {settings.headmasterName}
                </h2>
                <p className="text-xs font-semibold text-[#8C6723]">
                  {settings.headmasterTitle}
                </p>
                <div className="pt-3 border-t border-[#EFECE4] space-y-2 text-xs text-[#4B5565]">
                  <div>
                    <span className="font-medium text-[#141923]">NIP:</span> {settings.headmasterNip || '19780512 200501 1 003'}
                  </div>
                  <div>
                    <span className="font-medium text-[#141923]">Pendidikan Terakhir:</span> S3 Manajemen Pendidikan Islam (UIN Malang)
                  </div>
                  <div>
                    <span className="font-medium text-[#141923]">Bidang Keahlian:</span> Manajemen Mutu Madrasah & Fiqih Ushul Fiqih
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Contact & Office */}
            <div className="bg-[#EBF0F7] border border-[#13294B]/20 rounded-xl p-4 text-xs text-[#141923] space-y-2">
              <p className="font-bold text-[#13294B]">Ruang Kerja Kepala Madrasah</p>
              <p className="text-[#4B5565]">Gedung Pimpinan Lantai 2, MA Az Zahrah Pasuruan</p>
              <p className="text-[#4B5565]">Menerima konsultasi wali murid & tamu dinas setiap hari kerja (dengan perjanjian).</p>
            </div>
          </div>

          {/* Letter / Sambutan Body (8 Cols) */}
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white p-6 sm:p-10 rounded-2xl border border-[#E2DDD3] shadow-xs space-y-6">
              
              <div className="border-b border-[#E2DDD3] pb-4">
                <span className="text-xs text-[#8C6723] font-mono tracking-wider">BISMILLAHIRRAHMANIRRAHIM</span>
                <h3 className="font-editorial text-2xl font-bold text-[#141923] mt-1">
                  Menyemai Karakter, Mengembangkan Potensi, Mengabdi untuk Umat
                </h3>
              </div>

              <div className="prose text-xs sm:text-sm text-[#4B5565] leading-relaxed space-y-4 font-sans">
                <p className="italic text-[#13294B] font-semibold text-sm">
                  Assalamu’alaikum Warahmatullahi Wabarakatuh.
                </p>
                <p>
                  Segala puji dan syukur senantiasa kita panjatkan ke hadirat Allah SWT, Rabb semesta alam, yang telah menganugerahkan taufik dan hidayah-Nya. Shalawat berbingkai salam semoga senantiasa tercurahkan kepada junjungan kita, Nabi Agung Muhammad SAW, sang uswah dan pelita ilmu sejati.
                </p>
                <p>
                  Atas nama seluruh pimpinan, dewan asatidz, dan tenaga kependidikan MA AZ ZAHRAH Kota Pasuruan, dengan penuh rasa syukur kami menyambut kehadiran Bapak/Ibu wali santri, calon peserta didik baru, dan masyarakat luas di media informasi resmi ini.
                </p>
                <p>
                  Madrasah Aliyah Az Zahrah didirikan di atas fondasi cinta: cinta kepada Al-Qur’an, cinta kepada ilmu pengetahuan, dan cinta kepada peradaban bangsa. Kami meyakini bahwa pendidikan sejati tidak hanya mencerdaskan otak kognitif, melainkan menyucikan hati spiritual dan mematangkan ketrampilan amaliah. Di madrasah ini, santri kami bimbing untuk bangun subuh bermunajat, melantunkan ayat suci Al-Qur’an, mendalami gramatika kitab turats, kemudian beranjak ke laboratorium riset sains dan komputer untuk mengurai rahasia alam semesta ciptaan-Nya.
                </p>
                <p>
                  Alhamdulillah, buah dari keikhlasan dan kedisiplinan tersebut terbukti nyata. Siswa-siswi kami telah menorehkan tinta emas: menjuarai kompetisi karya ilmiah MYRES Kemenag tingkat nasional, menjuarai olimpiade sains dan robotika, serta diterima di berbagai perguruan tinggi negeri ternama di tanah air dan luar negeri.
                </p>
                <p>
                  Kami senantiasa membuka pintu selebar-lebarnya bagi putra-putri terbaik lulusan SMP/MTs yang berkeinginan kuat menjadi generasi beriman tangguh, berilmu luas, dan siap memimpin peradaban masa depan.
                </p>
                <p className="italic font-semibold text-[#141923] pt-4">
                  Wassalamu’alaikum Warahmatullahi Wabarakatuh.
                </p>
              </div>

              <div className="pt-6 border-t border-[#E2DDD3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-[#141923] text-sm">{settings.headmasterName}</p>
                  <p className="text-xs text-[#4B5565]">Kepala Madrasah Aliyah Az Zahrah Kota Pasuruan</p>
                </div>
                <button
                  onClick={() => onNavigate('spmb')}
                  className="px-5 py-2.5 rounded-lg bg-[#13294B] hover:bg-[#0B1B34] text-white text-xs font-semibold shadow-xs transition-colors self-start sm:self-auto"
                >
                  Informasi Pendaftaran Murid Baru &rarr;
                </button>
              </div>

            </div>

            {/* Riwayat Pendidikan & Jejak Pengabdian */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E2DDD3] shadow-xs space-y-6">
              <h3 className="font-editorial text-xl font-bold text-[#141923]">
                Riwayat Akademik & Pengabdian
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                <div className="space-y-3">
                  <h4 className="font-bold text-sm text-[#13294B] flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-[#8C6723]" />
                    <span>Pendidikan Formal</span>
                  </h4>
                  <ul className="space-y-2 text-[#4B5565]">
                    <li>• S3 Manajemen Pendidikan Islam - Pascasarjana UIN Maulana Malik Ibrahim Malang (Cumlaude)</li>
                    <li>• S2 Manajemen Pendidikan Islam - UIN Sunan Ampel Surabaya</li>
                    <li>• S1 Tarbiyah & Kependidikan Islam - Institut Agama Islam Negeri</li>
                    <li>• Pendidikan Pesantren Salafiyah Pasuruan (Khatam Kitab Kuning Alfiyah Ibnu Malik & Fathul Wahhab)</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h4 className="font-bold text-sm text-[#13294B] flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#8C6723]" />
                    <span>Aktivitas & Pengabdian</span>
                  </h4>
                  <ul className="space-y-2 text-[#4B5565]">
                    <li>• Pengurus Lembaga Pendidikan Ma'arif NU Kota Pasuruan</li>
                    <li>• Tim Penilai dan Konsultan Riset Madrasah Kemenag RI</li>
                    <li>• Penulis Buku "Transformasi Madrasah Berbasis Riset & Karakter Islami" (2024)</li>
                    <li>• Pembicara Seminar Nasional Integrasi Keilmuan Pesantren & Sains</li>
                  </ul>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
