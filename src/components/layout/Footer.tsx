import React from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Instagram,
  Facebook,
  Youtube,
  ExternalLink,
  BookOpen,
  ArrowRight,
  HeartHandshake
} from 'lucide-react';
import { BlogspotIcon } from '../common/BrandIcons';
import { SiteSettings } from '../../types';
import { DEFAULT_ASSETS, resolveAssetUrl } from '../../utils/defaultAssets';

interface Props {
  settings: SiteSettings;
  onNavigate: (page: string) => void;
}

export const Footer: React.FC<Props> = ({ settings, onNavigate }) => {
  const [logoError, setLogoError] = React.useState(false);
  const resolvedLogoUrl = resolveAssetUrl(settings.logoUrl, DEFAULT_ASSETS.logo);

  React.useEffect(() => {
    setLogoError(false);
  }, [resolvedLogoUrl]);

  return (
    <footer className="bg-[#0B1B34] text-slate-300 text-sm border-t border-white/10">
      {/* Top Banner CTA */}
      <div className="bg-[#13294B] border-b border-white/10 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E0BE74] block">
              Penerimaan Murid Baru {settings.spmbYear}
            </span>
            <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
              Mulai Masa Depan Gemilang Bersama {settings.schoolName}
            </h3>
            <p className="text-slate-300 text-xs sm:text-sm max-w-xl">
              Penerimaan Murid Baru (SPMB) Tahun Ajaran {settings.spmbYear} telah dibuka. Tersedia jalur beasiswa tahfidz dan prestasi akademik.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => onNavigate('spmb')}
              className="px-5 py-3 rounded-lg bg-[#B68D40] hover:bg-[#9E7730] text-[#0B1B34] font-bold text-xs transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>Daftar SPMB Online</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigate('kontak')}
              className="px-4 py-3 rounded-lg bg-white/10 hover:bg-white/15 text-white font-medium text-xs transition-colors border border-white/15 whitespace-nowrap cursor-pointer"
            >
              Konsultasi Langsung
            </button>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">

          {/* Col 1 & 2: School Identity & Address */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-13 h-13 rounded-full bg-white flex items-center justify-center border-2 border-[#B68D40]/60 shadow-sm overflow-hidden p-0.5 shrink-0">
                {!logoError ? (
                  <img
                    src={resolvedLogoUrl}
                    alt={settings.schoolName}
                    className="w-full h-full object-contain"
                    onError={() => setLogoError(true)}
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <BookOpen className="w-5 h-5 text-[#13294B]" />
                )}
              </div>
              <div>
                <h4 className="font-editorial text-lg font-bold text-white tracking-wide">
                  {settings.schoolName}
                </h4>
                <p className="text-xs text-[#E0BE74] font-mono tabular-nums">
                  NPSN: {settings.npsn} · NSM: {settings.nsm} · {settings.accreditation}
                </p>
              </div>
            </div>

            <p className="text-slate-300 text-xs leading-relaxed max-w-sm">
              Madrasah Aliyah unggulan di Kota Pasuruan yang memadukan keilmuan sains-teknologi modern dengan kematangan spiritual Ahlussunnah wal Jama&apos;ah an-Nahdliyyah.
            </p>

            {/* Address & Contacts */}
            <div className="space-y-2.5 text-xs text-slate-300 pt-2">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B68D40] shrink-0 mt-0.5" />
                <span>{settings.address}, {settings.city}, {settings.province} {settings.postalCode}</span>
              </div>
              <div className="flex items-center gap-2.5 tabular-nums">
                <Phone className="w-4 h-4 text-[#B68D40] shrink-0" />
                <span>{settings.phone} / WA: +{settings.whatsapp}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#B68D40] shrink-0" />
                <span>{settings.email}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#B68D40] shrink-0 mt-0.5" />
                <div>
                  <p>Senin – Kamis: 07.00 – 15.30 WIB</p>
                  <p>Jumat: 07.00 – 11.00 WIB | Sabtu: 07.30 – 14.00 WIB</p>
                </div>
              </div>
            </div>

            {/* Social & Digital Channel Links */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <a
                href={settings.instagram}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#B68D40] text-slate-200 hover:text-[#0B1B34] flex items-center justify-center transition-colors"
                aria-label="Instagram Resmi"
                title="Instagram Resmi"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={settings.facebook}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#B68D40] text-slate-200 hover:text-[#0B1B34] flex items-center justify-center transition-colors"
                aria-label="Facebook Resmi"
                title="Facebook Resmi"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={settings.youtube}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#B68D40] text-slate-200 hover:text-[#0B1B34] flex items-center justify-center transition-colors"
                aria-label="YouTube Resmi"
                title="YouTube Resmi"
              >
                <Youtube className="w-4 h-4" />
              </a>
              {settings.blogspotUrl && (
                <a
                  href={settings.blogspotUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#F57C00] text-amber-200 hover:text-white flex items-center justify-center transition-colors"
                  aria-label="Blogspot / Blogger Resmi"
                  title="Blogspot Resmi Madrasah (blogspot.com)"
                >
                  <BlogspotIcon className="w-4 h-4" />
                </a>
              )}
              {(settings.serviceWebsiteUrl || settings.serviceWebsiteName) && (
                <a
                  href={settings.serviceWebsiteUrl || 'https://sahabat.azzahrah.sch.id'}
                  target="_blank"
                  rel="noreferrer"
                  className="h-8 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#E0BE74] hover:text-white flex items-center gap-1.5 transition-colors border border-white/15 text-xs font-semibold"
                  aria-label={`Website Pelayanan: ${settings.serviceWebsiteName || 'SAHABAT AZ ZAHRAH'}`}
                  title={`Kunjungi Website Pelayanan: ${settings.serviceWebsiteName || 'SAHABAT AZ ZAHRAH'}`}
                >
                  <HeartHandshake className="w-3.5 h-3.5 text-[#B68D40]" />
                  <span className="text-[11px] font-bold tracking-tight">
                    {settings.serviceWebsiteName || 'SAHABAT AZ ZAHRAH'}
                  </span>
                </a>
              )}
            </div>
          </div>

          {/* Col 3: Profil & Akademik */}
          <div className="space-y-3">
            <h5 className="text-[#E0BE74] font-semibold text-[11px] tracking-[0.16em] uppercase border-b border-white/10 pb-2.5">
              Profil & Akademik
            </h5>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => onNavigate('profil')} className="hover:text-white transition-colors cursor-pointer">
                  Tentang Madrasah
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('visi-misi')} className="hover:text-white transition-colors cursor-pointer">
                  Visi & Misi
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('program-unggulan')} className="hover:text-white transition-colors cursor-pointer">
                  Program Unggulan Tahfidz
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('jurusan')} className="hover:text-white transition-colors cursor-pointer">
                  Peminatan MIPA, IPS, Keagamaan
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('kurikulum')} className="hover:text-white transition-colors cursor-pointer">
                  Kurikulum Merdeka Plus
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('fasilitas')} className="hover:text-white transition-colors cursor-pointer">
                  Fasilitas & Lab Riset
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Kesiswaan & Prestasi */}
          <div className="space-y-3">
            <h5 className="text-[#E0BE74] font-semibold text-[11px] tracking-[0.16em] uppercase border-b border-white/10 pb-2.5">
              Kesiswaan & Prestasi
            </h5>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => onNavigate('guru')} className="hover:text-white transition-colors cursor-pointer">
                  Dewan Guru & Pembina
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('prestasi')} className="hover:text-white transition-colors cursor-pointer">
                  Prestasi Santri (MYRES & Kemenag)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('ekskul')} className="hover:text-white transition-colors cursor-pointer">
                  Ekstrakurikuler Robotika & IPNU
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('alumni')} className="hover:text-white transition-colors cursor-pointer">
                  Jejaring Alumni & Tracer Study
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('galeri')} className="hover:text-white transition-colors cursor-pointer">
                  Dokumentasi Foto & Video
                </button>
              </li>
            </ul>
          </div>

          {/* Col 5: Informasi & Layanan Publik */}
          <div className="space-y-3">
            <h5 className="text-[#E0BE74] font-semibold text-[11px] tracking-[0.16em] uppercase border-b border-white/10 pb-2.5">
              Informasi Publik
            </h5>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => onNavigate('berita')} className="hover:text-white transition-colors cursor-pointer">
                  Kabar & Berita Terkini
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('pengumuman')} className="hover:text-white transition-colors cursor-pointer">
                  Pengumuman Resmi
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('agenda')} className="hover:text-white transition-colors cursor-pointer">
                  Kalender Akademik
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('download')} className="hover:text-white transition-colors cursor-pointer">
                  Download Brosur & Formulir
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('faq')} className="hover:text-white transition-colors cursor-pointer">
                  Tanya Jawab (FAQ)
                </button>
              </li>
              {settings.blogspotUrl && (
                <li>
                  <a
                    href={settings.blogspotUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-amber-300 transition-colors flex items-center gap-1.5 text-[#F57C00] font-medium"
                    title="Kunjungi Blogspot Resmi"
                  >
                    <BlogspotIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>Blogspot Resmi Madrasah</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </li>
              )}
              {(settings.serviceWebsiteUrl || settings.serviceWebsiteName) && (
                <li>
                  <a
                    href={settings.serviceWebsiteUrl || 'https://sahabat.azzahrah.sch.id'}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors flex items-center gap-1.5 text-[#E0BE74] font-medium"
                    title={`Buka Website Pelayanan ${settings.serviceWebsiteName || 'SAHABAT AZ ZAHRAH'}`}
                  >
                    <HeartHandshake className="w-3.5 h-3.5 shrink-0 text-[#B68D40]" />
                    <span>{settings.serviceWebsiteName || 'SAHABAT AZ ZAHRAH'}</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-80" />
                  </a>
                </li>
              )}
              <li>
                <button
                  onClick={() => onNavigate('admin')}
                  className="text-[#E0BE74] hover:underline transition-colors flex items-center gap-1 font-medium cursor-pointer"
                >
                  <span>Login Admin Madrasah</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Legal */}
        <div className="pt-10 mt-10 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            © {new Date().getFullYear()} {settings.schoolName}. Hak Cipta Dilindungi Undang-Undang.
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => onNavigate('privacy')} className="hover:text-white transition-colors cursor-pointer">
              Kebijakan Privasi
            </button>
            <span>·</span>
            <button onClick={() => onNavigate('terms')} className="hover:text-white transition-colors cursor-pointer">
              Syarat & Ketentuan
            </button>
            <span>·</span>
            <button onClick={() => onNavigate('sitemap')} className="hover:text-white transition-colors cursor-pointer">
              Peta Situs (Sitemap)
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
