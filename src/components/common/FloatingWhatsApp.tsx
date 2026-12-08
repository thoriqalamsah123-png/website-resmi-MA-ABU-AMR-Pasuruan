import React, { useState, useEffect, useRef } from 'react';
import {
  MessageCircle,
  X,
  Send,
  ArrowUp,
  Volume2,
  VolumeX,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Receipt,
  Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';
import { SiteSettings } from '../../types';
import { getDisplaySchoolName } from '../../utils/defaultAssets';

interface Props {
  settings: SiteSettings;
  forceStatus?: 'online' | 'away' | 'auto';
}

type OnlineStatus = 'online' | 'away';

interface ServiceStatusInfo {
  status: OnlineStatus;
  label: string;
  badgeClass: string;
  dotClass: string;
  description: string;
  responseTime: string;
  currentTimeString: string;
}

// Subtle pleasant chime sound synthesized via Web Audio API
const playNotificationSound = () => {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Master volume - intentionally soft and subtle (gentle UX)
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.06, now);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    masterGain.connect(ctx.destination);

    // Note 1: E5 (659.25 Hz) bell tone
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(659.25, now);
    osc1.frequency.exponentialRampToValueAtTime(880, now + 0.12); // smooth subtle rise to A5
    osc1.connect(masterGain);
    osc1.start(now);
    osc1.stop(now + 0.32);

    // Note 2: C#6 (1108.7 Hz) harmonic chime accent
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1108.7, now + 0.06);
    const gain2 = ctx.createGain();
    gain2.gain.setValueAtTime(0.03, now + 0.06);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.06);
    osc2.stop(now + 0.28);
  } catch {
    // Gracefully ignore audio errors (e.g., if autoplay policy blocks audio)
  }
};

/**
 * Calculates whether the admission service is currently 'online' or 'away'
 * based on Western Indonesia Time (WIB / UTC+7, Pasuruan timezone).
 * Service Hours:
 * - Senin - Jumat: 07:30 - 15:30 WIB
 * - Sabtu: 07:30 - 12:30 WIB
 * - Minggu / Hari Libur: Away
 */
const calculateServiceStatus = (forcedMode?: 'online' | 'away' | 'auto'): ServiceStatusInfo => {
  // Current time in Western Indonesia Time (WIB, UTC+7)
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const wibDate = new Date(utcMs + 7 * 3600000);

  const dayOfWeek = wibDate.getDay(); // 0 = Sunday, 1 = Monday, ... 6 = Saturday
  const hours = wibDate.getHours();
  const minutes = wibDate.getMinutes();
  const timeInMinutes = hours * 60 + minutes;

  const timeFormatted = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} WIB`;

  let isOnline = false;

  if (forcedMode === 'online') {
    isOnline = true;
  } else if (forcedMode === 'away') {
    isOnline = false;
  } else {
    // Auto detection based on school administrative hours
    // Senin (1) s/d Jumat (5): 07:30 - 15:30 (450 to 930 mins)
    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
      if (timeInMinutes >= 7 * 60 + 30 && timeInMinutes <= 15 * 60 + 30) {
        isOnline = true;
      }
    }
    // Sabtu (6): 07:30 - 12:30 (450 to 750 mins)
    else if (dayOfWeek === 6) {
      if (timeInMinutes >= 7 * 60 + 30 && timeInMinutes <= 12 * 60 + 30) {
        isOnline = true;
      }
    }
  }

  if (isOnline) {
    return {
      status: 'online',
      label: 'Online',
      badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
      dotClass: 'bg-emerald-400',
      description: 'Layanan administrasi & panitia SPMB sedang aktif bertugas.',
      responseTime: 'Biasanya membalas dalam beberapa menit',
      currentTimeString: timeFormatted
    };
  }

  return {
    status: 'away',
    label: 'Away',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
    dotClass: 'bg-amber-400',
    description: 'Di luar jam kerja madrasah. Pesan Anda tetap diterima dan akan dibalas saat jam kerja.',
    responseTime: 'Dibalas saat jam kerja berikutnya (Mulai 07.30 WIB)',
    currentTimeString: timeFormatted
  };
};

export const FloatingWhatsApp: React.FC<Props> = ({ settings, forceStatus = 'auto' }) => {
  const schoolDisplay = getDisplaySchoolName(settings);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState('');
  const [customInput, setCustomInput] = useState('');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [statusInfo, setStatusInfo] = useState<ServiceStatusInfo>(() => calculateServiceStatus(forceStatus));

  // Sound preference state with persistent localStorage
  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('ma_azzahrah_wa_sound');
      return stored !== 'false'; // default true
    } catch {
      return true;
    }
  });

  const prevIsOpenRef = useRef(isOpen);

  // Update online/away status every 30 seconds
  useEffect(() => {
    setStatusInfo(calculateServiceStatus(forceStatus));
    const interval = setInterval(() => {
      setStatusInfo(calculateServiceStatus(forceStatus));
    }, 30000);
    return () => clearInterval(interval);
  }, [forceStatus]);

  // Back to top scroll listener
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Sound trigger on popover open
  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      if (isSoundEnabled) {
        playNotificationSound();
      }
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, isSoundEnabled]);

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextState = !isSoundEnabled;
    setIsSoundEnabled(nextState);
    try {
      localStorage.setItem('ma_azzahrah_wa_sound', String(nextState));
    } catch {
      // ignore storage errors
    }
    if (nextState) {
      playNotificationSound();
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const defaultMessage = `Assalamu’alaikum Panitia SPMB ${schoolDisplay}, mohon rincian informasi biaya pendaftaran, uang pangkal/gedung, serta SPP bulanan untuk calon murid baru.`;
  const messageToSend = customInput.trim() || selectedMessage || defaultMessage;
  const whatsappHref = `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(messageToSend)}`;

  const templates = [
    {
      id: 'biaya',
      title: 'Informasi Biaya Pendaftaran',
      shortLabel: 'Biaya Pendaftaran',
      icon: '💰',
      isPopular: true,
      text: defaultMessage
    },
    {
      id: 'spmb',
      title: 'Alur & Syarat SPMB',
      shortLabel: 'Syarat & Alur SPMB',
      icon: '🎓',
      isPopular: false,
      text: `Halo Panitia SPMB ${schoolDisplay}, saya ingin menanyakan alur pendaftaran, persyaratan berkas, dan jadwal tes seleksi murid baru tahun ajaran ${settings.spmbYear || '2027/2028'}.`
    },
    {
      id: 'tahfidz',
      title: 'Beasiswa Tahfidzul Qur’an',
      shortLabel: 'Beasiswa Tahfidz',
      icon: '📖',
      isPopular: false,
      text: `Assalamu’alaikum, mohon informasi mengenai kuota dan persyaratan beasiswa Tahfidzul Qur’an (kategori juz) di ${schoolDisplay}.`
    },
    {
      id: 'riset',
      title: 'Peminatan MIPA Riset',
      shortLabel: 'MIPA Riset',
      icon: '🔬',
      isPopular: false,
      text: 'Assalamu’alaikum, saya ingin konsultasi mengenai kurikulum peminatan MIPA Riset dan fasilitas laboratorium madrasah.'
    },
    {
      id: 'luar-kota',
      title: 'Santri Luar Kota & Asrama',
      shortLabel: 'Santri Luar Kota',
      icon: '📍',
      isPopular: false,
      text: 'Halo Admin, bagaimana alur pendaftaran santri baru dari luar Kota Pasuruan dan rekomendasi asrama/pondok mitra?'
    }
  ];

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      {/* Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          aria-label="Kembali ke atas"
          className="w-10 h-10 rounded-full bg-white text-[#141923] shadow-md border border-[#E2DDD3] flex items-center justify-center hover:bg-[#EBF0F7] hover:text-[#13294B] transition-all hover:scale-105 active:scale-95 cursor-pointer"
          title="Kembali ke atas"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* WhatsApp Chat Popover */}
      {isOpen && (
        <div className="w-[340px] sm:w-[380px] bg-white rounded-xl shadow-2xl border border-[#E2DDD3] overflow-hidden mb-2 animate-in fade-in slide-in-from-bottom-4 duration-200 flex flex-col max-h-[85vh]">
          {/* Header */}
          <div className="bg-[#13294B] text-white p-4 relative">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-lg bg-[#0B1B34] flex items-center justify-center border border-[#B68D40]/50">
                    <MessageCircle className="w-5 h-5 text-[#E0BE74]" />
                  </div>
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#13294B] ${
                      statusInfo.status === 'online' ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                    title={`Status: ${statusInfo.label}`}
                  />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white leading-tight">Layanan Konsultasi Online</h4>
                  <p className="text-[11px] text-slate-300 leading-tight mt-0.5">
                    Panitia SPMB {settings.schoolName}
                  </p>
                </div>
              </div>

              {/* Action Buttons: Sound Toggle + Close */}
              <div className="flex items-center gap-1">
                <button
                  onClick={toggleSound}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    isSoundEnabled
                      ? 'text-slate-200 hover:text-white hover:bg-white/10'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/10'
                  }`}
                  aria-label={isSoundEnabled ? 'Nonaktifkan suara notifikasi' : 'Aktifkan suara notifikasi'}
                  title={isSoundEnabled ? 'Suara notifikasi aktif (Klik untuk senyap)' : 'Suara notifikasi senyap (Klik untuk aktifkan)'}
                >
                  {isSoundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => setIsOpen(false)}
                  className="text-slate-300 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Tutup jendela WhatsApp"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Service Status Transparency */}
            <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#E0BE74]">
                  {statusInfo.label === 'Online' ? 'Petugas Online' : 'Status: Away'}
                </span>
                <span className="text-slate-300 text-[10px] font-mono">
                  ({statusInfo.currentTimeString})
                </span>
              </div>
              <span className="text-[10px] text-slate-300 font-medium">
                {statusInfo.status === 'online' ? 'Respons Cepat' : 'Dibalas Saat Jam Kerja'}
              </span>
            </div>
          </div>

          {/* Operational Hours Notice Bar */}
          <div className="px-4 py-2 border-b border-[#E2DDD3] bg-[#F8F6F1] text-[#141923] text-[11px] flex items-start gap-2">
            <Clock className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#8C6723]" />
            <div className="leading-snug">
              <span className="font-semibold">{statusInfo.responseTime}.</span>{' '}
              <span className="text-[#4B5565]">
                Jam Layanan: Sen–Jum 07.30–15.30 WIB | Sab 07.30–12.30 WIB.
              </span>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-4 space-y-3 bg-white overflow-y-auto max-h-[380px] text-xs">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-[#141923] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#B68D40]" />
                  <span>Pilihan Quick Reply</span>
                </span>
                <span className="text-[10px] text-[#4B5565] font-medium">
                  Klik untuk memilih
                </span>
              </div>

              {/* Quick Reply Template Action Buttons */}
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {templates.map((tmpl) => (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => {
                      setSelectedMessage(tmpl.text);
                      setCustomInput('');
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                      selectedMessage === tmpl.text && !customInput
                        ? 'bg-[#13294B] text-white'
                        : tmpl.id === 'biaya'
                          ? 'bg-[#F8F6F1] text-[#8C6723] border border-[#B68D40]/50 hover:bg-[#EFECE4] font-bold'
                          : 'bg-white text-[#4B5565] border border-[#E2DDD3] hover:bg-[#F8F6F1]'
                    }`}
                  >
                    {tmpl.id === 'biaya' ? (
                      <Receipt className="w-3.5 h-3.5 text-[#8C6723]" />
                    ) : (
                      <span className="text-xs">{tmpl.icon}</span>
                    )}
                    <span>{tmpl.shortLabel}</span>
                  </button>
                ))}
              </div>

              <p className="text-[#4B5565] font-medium mb-1.5 text-[11px]">
                Pratinjau topik pertanyaan:
              </p>
              <div className="space-y-1.5">
                {templates.map((tmpl) => (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => {
                      setSelectedMessage(tmpl.text);
                      setCustomInput('');
                    }}
                    className={`w-full text-left p-2.5 rounded-lg border transition-all text-xs flex items-start gap-2.5 cursor-pointer ${
                      selectedMessage === tmpl.text && !customInput
                        ? 'bg-[#EBF0F7]/70 border-[#13294B] text-[#13294B] font-medium'
                        : 'bg-white border-[#E2DDD3] text-[#4B5565] hover:bg-[#F8F6F1]'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {selectedMessage === tmpl.text && !customInput ? (
                        <CheckCircle2 className="w-4 h-4 text-[#13294B]" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-[#E2DDD3] flex items-center justify-center text-[10px] text-[#4B5565] font-mono">
                          ·
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className="font-bold text-[#141923] text-xs">
                          {tmpl.title}
                        </span>
                        {tmpl.isPopular && (
                          <span className="text-[10px] text-[#8C6723] font-semibold">
                            Sering Ditanya
                          </span>
                        )}
                      </div>
                      <p className="leading-relaxed text-[#4B5565] text-[11px]">
                        {tmpl.text}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Message Input */}
            <div className="pt-1">
              <label htmlFor="wa-custom-input" className="block text-[#141923] font-medium mb-1 text-[11px]">
                Atau tulis pesan kustom Anda:
              </label>
              <textarea
                id="wa-custom-input"
                rows={2}
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Ketik pertanyaan lain yang ingin disampaikan langsung..."
                className="w-full p-2.5 text-xs bg-[#F8F6F1] border border-[#E2DDD3] rounded-lg focus:ring-2 focus:ring-[#13294B] focus:border-[#13294B] focus:bg-white outline-none text-[#141923] placeholder-[#4B5565]/60 transition-all resize-none"
              />
            </div>

            {/* Direct Send WhatsApp Link */}
            <div className="pt-1">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="w-full py-2.5 px-4 bg-[#13294B] hover:bg-[#0B1B34] text-white font-semibold rounded-lg flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <span>Kirim via WhatsApp</span>
                <Send className="w-3.5 h-3.5 text-[#E0BE74]" />
              </a>
            </div>

            {/* Trust note */}
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-[#4B5565] pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#13294B]" />
              <span>Resmi Terhubung ke Kontak WhatsApp Madrasah</span>
            </div>
          </div>
        </div>
      )}

      {/* Floating Trigger Button */}
      <motion.button
        initial={{ y: 24, opacity: 0, scale: 0.9 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Chat WhatsApp Panitia Madrasah"
        className="relative flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#13294B] hover:bg-[#0B1B34] text-white font-medium text-xs sm:text-sm shadow-xl border border-[#B68D40]/50 transition-colors group cursor-pointer"
      >
        <div className="relative flex items-center justify-center">
          <MessageCircle className="w-5 h-5 text-[#E0BE74]" />
          <span
            className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border border-[#13294B] ${
              statusInfo.status === 'online' ? 'bg-emerald-400' : 'bg-amber-400'
            }`}
          />
        </div>

        <div className="flex flex-col text-left">
          <span className="font-bold leading-tight hidden sm:inline">Tanya Panitia SPMB</span>
          <span className="text-[10px] text-slate-300 font-medium hidden sm:inline leading-tight">
            {statusInfo.label === 'Online' ? 'Petugas Online Sekarang' : 'Layanan Jam Kerja'}
          </span>
        </div>
      </motion.button>
    </div>
  );
};
