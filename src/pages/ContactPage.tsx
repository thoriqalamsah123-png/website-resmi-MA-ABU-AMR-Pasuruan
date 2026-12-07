import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  MessageCircle,
  ExternalLink,
  CheckCircle2,
  Instagram,
  Facebook,
  Youtube,
  HeartHandshake
} from 'lucide-react';
import { BlogspotIcon } from '../components/common/BrandIcons';
import { SiteSettings } from '../types';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { MapEmbed } from '../components/common/MapEmbed';

interface Props {
  settings: SiteSettings;
  onNavigate: (page: string, param?: string) => void;
}

export const ContactPage: React.FC<Props> = ({ settings, onNavigate }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);
  const [lastSubmitted, setLastSubmitted] = useState<{
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLastSubmitted({ name, email, phone, subject, message });
    setSentSuccess(true);
    setName('');
    setEmail('');
    setPhone('');
    setSubject('');
    setMessage('');
  };

  const whatsappFollowUpHref = lastSubmitted
    ? `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
        `Assalamu'alaikum ${settings.shortName},\n\nNama: ${lastSubmitted.name}\nNo. WA: ${lastSubmitted.phone}\nEmail: ${lastSubmitted.email}\nKeperluan: ${lastSubmitted.subject}\nPesan:\n${lastSubmitted.message}`
      )}`
    : `https://wa.me/${settings.whatsapp}`;

  const mailtoFollowUpHref = lastSubmitted
    ? `mailto:${settings.email}?subject=${encodeURIComponent(
        `[${lastSubmitted.subject}] Pesan dari ${lastSubmitted.name}`
      )}&body=${encodeURIComponent(
        `Nama: ${lastSubmitted.name}\nNo. WA: ${lastSubmitted.phone}\nEmail: ${lastSubmitted.email}\n\n${lastSubmitted.message}`
      )}`
    : `mailto:${settings.email}`;

  return (
    <div className="space-y-10 pb-16">
      <Breadcrumbs
        items={[
          { label: 'Kontak & Lokasi' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-[#EFECE4] border-y border-[#E2DDD3] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
            Layanan Informasi & Silaturrahmi
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141923]">
            Hubungi MA AZ ZAHRAH Kota Pasuruan
          </h1>
          <p className="text-[#4B5565] text-xs sm:text-sm max-w-2xl leading-relaxed">
            Kami siap melayani kebutuhan informasi pendaftaran, akademik, kunjungan studi, dan kerjasama kelembagaan dengan sepenuh hati.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Contact Cards & Operating Hours (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Primary Details Card */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E2DDD3] shadow-xs space-y-6">
              <h2 className="font-editorial text-xl font-bold text-[#141923] border-b border-[#EFECE4] pb-3">
                Informasi Kontak Resmi
              </h2>

              <div className="space-y-4 text-xs text-[#141923]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#13294B] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#141923] block">Alamat Madrasah:</span>
                    <p className="text-[#4B5565] leading-relaxed">
                      {settings.address}, Kel. Petahunan, Kec. Gadingrejo, {settings.city}, {settings.province} {settings.postalCode}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#13294B] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#141923] block">Telepon / Fax:</span>
                    <p className="text-[#4B5565] font-mono">{settings.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle className="w-4 h-4 text-[#8C6723] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#141923] block">WhatsApp Panitia SPMB:</span>
                    <p className="text-[#4B5565] font-mono">+{settings.whatsapp}</p>
                    <a
                      href={`https://wa.me/${settings.whatsapp}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#13294B] font-semibold hover:text-[#8C6723] hover:underline inline-block mt-0.5"
                    >
                      Chat Langsung via WhatsApp &rarr;
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#13294B] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#141923] block">Surat Elektronik (Email):</span>
                    <p className="text-[#4B5565]">{settings.email}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#13294B] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#141923] block">Jam Pelayanan Tata Usaha (TU):</span>
                    <p className="text-[#4B5565]">{settings.officeHoursWeekdays || 'Senin – Kamis: 07.00 – 15.30 WIB'}</p>
                    <p className="text-[#4B5565]">{settings.officeHoursFriday || 'Jumat: 07.00 – 11.00 WIB'}</p>
                    <p className="text-[#4B5565]">
                      {settings.officeHoursSaturday || 'Sabtu: 07.30 – 14.00 WIB'}{' '}
                      <span className="text-[#4B5565] text-xs">({settings.officeHoursHoliday || 'Ahad / Hari Besar: Libur'})</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Social Channels */}
              <div className="pt-4 border-t border-[#EFECE4] space-y-2">
                <span className="text-[#8C6723] font-bold text-[10px] tracking-wider block uppercase">
                  Media Sosial & Kanal Digital Resmi
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={settings.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg bg-[#F8F6F1] border border-[#E2DDD3] hover:bg-[#EBF0F7] hover:text-[#13294B] text-[#141923] transition-colors flex items-center gap-1.5 text-xs"
                    title="Instagram Resmi"
                  >
                    <Instagram className="w-4 h-4 text-pink-600" />
                    <span>Instagram</span>
                  </a>
                  <a
                    href={settings.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg bg-[#F8F6F1] border border-[#E2DDD3] hover:bg-[#EBF0F7] hover:text-[#13294B] text-[#141923] transition-colors flex items-center gap-1.5 text-xs"
                    title="Facebook Resmi"
                  >
                    <Facebook className="w-4 h-4 text-blue-600" />
                    <span>Facebook</span>
                  </a>
                  <a
                    href={settings.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg bg-[#F8F6F1] border border-[#E2DDD3] hover:bg-[#EBF0F7] hover:text-[#13294B] text-[#141923] transition-colors flex items-center gap-1.5 text-xs"
                    title="YouTube Resmi"
                  >
                    <Youtube className="w-4 h-4 text-red-600" />
                    <span>YouTube</span>
                  </a>
                  {settings.blogspotUrl && (
                    <a
                      href={settings.blogspotUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-lg bg-[#F8F6F1] hover:bg-[#EFECE4] hover:text-[#8C6723] text-[#141923] border border-[#E2DDD3] transition-colors flex items-center gap-1.5 text-xs font-medium"
                      title="Blogspot / Blogger Resmi Madrasah"
                    >
                      <BlogspotIcon className="w-4 h-4 text-[#F57C00]" />
                      <span>Blogspot</span>
                    </a>
                  )}
                  {(settings.serviceWebsiteUrl || settings.serviceWebsiteName) && (
                    <a
                      href={settings.serviceWebsiteUrl || 'https://sahabat.azzahrah.sch.id'}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-lg bg-[#EBF0F7] hover:bg-[#13294B] text-[#13294B] hover:text-white border border-[#13294B]/20 transition-colors flex items-center gap-1.5 text-xs font-bold shadow-2xs"
                      title={`Website Pelayanan: ${settings.serviceWebsiteName || 'SAHABAT AZ ZAHRAH'}`}
                    >
                      <HeartHandshake className="w-4 h-4" />
                      <span>{settings.serviceWebsiteName || 'SAHABAT AZ ZAHRAH'}</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>
              </div>

            </div>

          </div>

          {/* Right Column: Contact Form & Map (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Form Box */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E2DDD3] shadow-xs space-y-6">
              <div className="space-y-1">
                <h2 className="font-editorial text-xl font-bold text-[#141923]">
                  Kirim Pesan / Pengaduan Pelayanan
                </h2>
                <p className="text-xs text-[#4B5565]">
                  Silakan isi formulir di bawah ini. Kami akan membalas pesan Anda sesegera mungkin.
                </p>
              </div>

              {sentSuccess ? (
                <div className="p-6 bg-[#EBF0F7] border border-[#13294B]/20 rounded-xl text-center space-y-4 animate-in fade-in">
                  <CheckCircle2 className="w-10 h-10 text-[#13294B] mx-auto" />
                  <div className="space-y-1">
                    <h4 className="font-bold text-[#141923] text-sm">Pesan Siap Diteruskan ke Admin Madrasah</h4>
                    <p className="text-xs text-[#4B5565]">
                      Ringkasan pesan Anda telah disiapkan. Klik salah satu saluran resmi di bawah ini untuk mengirim langsung ke tim pelayanan {settings.shortName}.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <a
                      href={whatsappFollowUpHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-[#13294B] hover:bg-[#0B1B34] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 shadow-xs transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#E0BE74]" />
                      <span>Kirim via WhatsApp</span>
                    </a>
                    <a
                      href={mailtoFollowUpHref}
                      className="px-4 py-2 bg-[#8C6723] hover:bg-[#B68D40] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 shadow-xs transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Kirim via Email</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSentSuccess(false);
                        setLastSubmitted(null);
                      }}
                      className="px-3.5 py-2 bg-white border border-[#E2DDD3] hover:bg-[#F8F6F1] text-[#141923] text-xs font-medium rounded-lg transition-colors"
                    >
                      Tulis Pesan Baru
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">Nama Lengkap *</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nama Anda"
                        className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">Nomor Telepon / WA *</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="081234567890"
                        className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">Alamat Email *</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="emailanda@gmail.com"
                        className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#141923] block mb-1">Kategori Keperluan *</label>
                      <select
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        required
                        className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                      >
                        <option value="">Pilih keperluan</option>
                        <option value="Informasi SPMB / Biaya">Informasi SPMB / Biaya</option>
                        <option value="Konsultasi Tahfidz & Asrama">Konsultasi Tahfidz & Asrama</option>
                        <option value="Legalisir Ijazah & Alumni">Legalisir Ijazah & Alumni</option>
                        <option value="Kerjasama Kelembagaan">Kerjasama Kelembagaan</option>
                        <option value="Lainnya">Lainnya</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-[#141923] block mb-1">Isi Pesan / Pertanyaan *</label>
                    <textarea
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tuliskan pertanyaan atau pesan Anda secara jelas..."
                      className="w-full p-2.5 bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg text-[#141923] focus:outline-none focus:ring-2 focus:ring-[#13294B] focus:bg-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-lg transition-colors shadow-xs flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Kirimkan Pesan Sekarang</span>
                  </button>
                </form>
              )}
            </div>

            {/* Map Direction Card */}
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E2DDD3] shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#8C6723] uppercase tracking-wider block">
                    Peta Lokasi Madrasah
                  </span>
                  <h3 className="font-editorial text-lg font-bold text-[#141923]">
                    Petunjuk Lokasi Google Maps
                  </h3>
                </div>
                <a
                  href={settings.mapsUrl || "https://www.google.com/maps/search/?api=1&query=MA+Az+Zahrah+Kota+Pasuruan"}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-[#13294B] font-bold hover:text-[#8C6723] hover:underline flex items-center gap-1"
                >
                  <span>Buka Peta Ukuran Penuh</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* MapEmbed Interactive Component */}
              <MapEmbed
                mapsUrl={settings.mapsUrl}
                latitude={settings.latitude}
                longitude={settings.longitude}
                address={`${settings.address}, ${settings.city}, ${settings.province}`}
                schoolName={settings.schoolName}
                directionNotes={settings.mapsDirectionNotes}
                height={320}
              />
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
