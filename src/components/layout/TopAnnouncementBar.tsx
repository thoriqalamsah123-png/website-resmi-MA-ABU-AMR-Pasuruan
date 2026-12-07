import React from 'react';
import { Phone, Mail, HeartHandshake } from 'lucide-react';
import { SiteSettings } from '../../types';

interface Props {
  settings: SiteSettings;
  onNavigate: (page: string) => void;
}

export const TopAnnouncementBar: React.FC<Props> = ({ settings, onNavigate }) => {
  return (
    <div className="bg-[#0B1B34] text-slate-200 text-xs py-2 px-4 border-b border-white/10 relative z-40">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2">
        {/* Left: Institutional Contacts */}
        <div className="flex items-center gap-4 text-slate-300">
          <span className="flex items-center gap-1.5 hover:text-white transition-colors tabular-nums">
            <Phone className="w-3.5 h-3.5 text-[#B68D40]" />
            <span>{settings.phone}</span>
          </span>
          <span className="hidden sm:inline text-white/20">/</span>
          <span className="hidden sm:flex items-center gap-1.5 hover:text-white transition-colors">
            <Mail className="w-3.5 h-3.5 text-[#B68D40]" />
            <span>{settings.email}</span>
          </span>
        </div>

        {/* Right: SPMB Notice & Quick Utility Links */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[#E0BE74] font-semibold tracking-wider uppercase text-[11px]">
              SPMB {settings.spmbYear}
            </span>
            <span className="text-slate-300 hidden md:inline">
              {settings.topBarAnnouncementText || 'Gelombang 1 Jalur Prestasi & Tahfidz Resmi Dibuka!'}
            </span>
            <button
              onClick={() => onNavigate('spmb')}
              className="text-white underline decoration-[#B68D40] underline-offset-4 hover:text-[#E0BE74] transition-colors ml-1 font-medium cursor-pointer"
            >
              Daftar Sekarang &rarr;
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-3 pl-4 border-l border-white/15">
            {(settings.serviceWebsiteUrl || settings.serviceWebsiteName) && (
              <>
                <a
                  href={settings.serviceWebsiteUrl || 'https://sahabat.azzahrah.sch.id'}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#E0BE74] hover:text-white font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                  title={`Website Pelayanan: ${settings.serviceWebsiteName || 'SAHABAT AZ ZAHRAH'}`}
                >
                  <HeartHandshake className="w-3.5 h-3.5 text-[#B68D40]" />
                  <span>{settings.serviceWebsiteName || 'SAHABAT AZ ZAHRAH'}</span>
                </a>
                <span className="text-white/20">|</span>
              </>
            )}
            <button
              onClick={() => onNavigate('faq')}
              className="text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              FAQ
            </button>
            <span className="text-white/20">|</span>
            <button
              onClick={() => onNavigate('sitemap')}
              className="text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              Sitemap
            </button>
            <span className="text-white/20">|</span>
            <button
              onClick={() => onNavigate('admin')}
              className="text-[#E0BE74] hover:text-white font-medium transition-colors cursor-pointer"
            >
              Portal Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
