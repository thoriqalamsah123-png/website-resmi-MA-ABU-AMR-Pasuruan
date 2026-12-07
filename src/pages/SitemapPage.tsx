import React from 'react';
import { Compass, ExternalLink, ChevronRight } from 'lucide-react';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

interface Props {
  onNavigate: (page: string, param?: string) => void;
}

export const SitemapPage: React.FC<Props> = ({ onNavigate }) => {
  const siteHierarchy = [
    {
      group: 'Halaman Utama',
      links: [
        { name: '1. Beranda (Home)', page: 'home', desc: 'Gerbang utama warta dan informasi madrasah' },
        { name: '2. Profil & Tentang Sekolah', page: 'profil', desc: 'Identitas pokok, legalitas, dan akreditasi' },
        { name: '3. Sejarah Pendirian', page: 'sejarah', desc: 'Kronologi napak tilas berdirinya madrasah di Pasuruan' },
        { name: '4. Visi & Misi', page: 'visi-misi', desc: 'Landasan nilai, cita-cita, dan tujuan pokok' },
        { name: '5. Struktur Organisasi', page: 'struktur', desc: 'Bagan kepemimpinan dan manajemen madrasah' },
        { name: '6. Kepala Sekolah / Madrasah', page: 'kepala-sekolah', desc: 'Sambutan resmi dan biodata kepala madrasah' },
      ],
    },
    {
      group: 'Akademik & Keunggulan',
      links: [
        { name: '7. Program Unggulan', page: 'program-unggulan', desc: 'Tahfidzul Qur’an, riset sains MYRES, robotika, turats' },
        { name: '8. Jurusan / Program Keahlian', page: 'jurusan', desc: 'Peminatan MIPA, IPS, dan Keagamaan IIK' },
        { name: '9. Kurikulum Terintegrasi', page: 'kurikulum', desc: 'Kurikulum Merdeka plus muatan lokal pesantren' },
        { name: '10. Fasilitas Madrasah', page: 'fasilitas', desc: 'Laboratorium komputer, laboratorium sains, masjid' },
      ],
    },
    {
      group: 'Kesiswaan & Prestasi',
      links: [
        { name: '11. Guru & Tenaga Kependidikan', page: 'guru', desc: 'Direktori dewan asatidz dan pembina santri' },
        { name: '12. Prestasi Santri', page: 'prestasi', desc: 'Daftar capaian kejuaraan tingkat kota hingga nasional' },
        { name: '13. Ekstrakurikuler', page: 'ekskul', desc: 'Wadah pengembangan bakat, IPNU, dan olahraga' },
        { name: '14. Alumni & Tracer Study', page: 'alumni', desc: 'Jejaring lulusan di perguruan tinggi dan dunia kerja' },
      ],
    },
    {
      group: 'Informasi Publik & Layanan',
      links: [
        { name: '15. Warta & Berita', page: 'berita', desc: 'Kabar aktual dan dokumentasi kegiatan sekolah' },
        { name: '16. Pengumuman Resmi', page: 'pengumuman', desc: 'Surat edaran dan pemberitahuan penting pimpinan' },
        { name: '17. Agenda & Kalender', page: 'agenda', desc: 'Jadwal kegiatan akademik, ujian, dan libur madrasah' },
        { name: '18. Galeri Foto & Video', page: 'galeri', desc: 'Dokumentasi visual kehidupan dan prestasi santri' },
        { name: '19. Pusat Unduhan (Download)', page: 'download', desc: 'Brosur, modul, formulir, dan kalender pendidikan' },
        { name: '20. Informasi SPMB / PPDB', page: 'spmb', desc: 'Penerimaan murid baru online dan beasiswa' },
      ],
    },
    {
      group: 'Layanan & Bantuan',
      links: [
        { name: '21. Tanya Jawab (FAQ)', page: 'faq', desc: 'Pertanyaan yang kerap ditanyakan seputar madrasah' },
        { name: '22. Kontak & Lokasi', page: 'kontak', desc: 'Alamat Pasuruan, peta lokasi, nomor WhatsApp, email' },
        { name: '23. Kebijakan Privasi', page: 'privacy', desc: 'Perlindungan data dan privasi pengguna situs' },
        { name: '24. Syarat & Ketentuan', page: 'terms', desc: 'Aturan hak cipta dan ketentuan layanan situs' },
        { name: '25. Peta Situs (Sitemap)', page: 'sitemap', desc: 'Daftar indeks lengkap seluruh halaman' },
        { name: '26. Portal Admin Madrasah', page: 'admin', desc: 'Panel kendali konten dan pendaftar SPMB' },
      ],
    },
  ];

  return (
    <div className="space-y-10 pb-16">
      <Breadcrumbs
        items={[
          { label: 'Peta Situs (Sitemap)' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-[#EFECE4] border-y border-[#E2DDD3] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
            Indeks Navigasi Struktur
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141923]">
            Peta Situs (Sitemap) MA AZ ZAHRAH Kota Pasuruan
          </h1>
          <p className="text-[#4B5565] text-xs sm:text-sm max-w-2xl leading-relaxed">
            Daftar lengkap 26 halaman dan modul informasi yang tersedia di situs web resmi untuk memudahkan perambanan pengunjung dan perayapan mesin pencari (SEO).
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {siteHierarchy.map((group, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl border border-[#E2DDD3] border-t-2 border-t-[#13294B] shadow-xs space-y-4">
              <h3 className="font-editorial text-lg font-bold border-b border-[#EFECE4] pb-2 text-[#13294B]">
                {group.group}
              </h3>
              <ul className="space-y-3">
                {group.links.map((link, lIdx) => (
                  <li key={lIdx}>
                    <button
                      onClick={() => onNavigate(link.page)}
                      className="text-left w-full group transition-colors"
                    >
                      <p className="font-semibold text-xs sm:text-sm text-[#141923] group-hover:text-[#13294B] flex items-center justify-between">
                        <span>{link.name}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#8C6723] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                      </p>
                      <p className="text-[11px] text-[#4B5565] mt-0.5 line-clamp-1">
                        {link.desc}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
