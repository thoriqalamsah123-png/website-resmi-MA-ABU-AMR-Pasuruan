import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Users, Tag, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { AgendaEvent } from '../types';
import { StorageService } from '../services/storageService';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { formatAgendaDateParts } from '../utils/defaultAssets';

interface Props {
  onNavigate: (page: string, param?: string) => void;
}

export const AgendaPage: React.FC<Props> = ({ onNavigate }) => {
  const [agendaList, setAgendaList] = useState<AgendaEvent[]>(() => StorageService.getAgenda());
  const [selectedCat, setSelectedCat] = useState('Semua');

  useEffect(() => {
    const handleUpdate = () => {
      setAgendaList(StorageService.getAgenda());
    };
    window.addEventListener('ma_azzahrah_data_updated', handleUpdate);
    return () => window.removeEventListener('ma_azzahrah_data_updated', handleUpdate);
  }, []);

  const categories = ['Semua', 'Akademik', 'Ujian', 'Keagamaan', 'Lomba', 'Libur'];

  const filtered = selectedCat === 'Semua'
    ? agendaList
    : agendaList.filter(a => a.category === selectedCat);

  return (
    <div className="space-y-10 pb-16">
      <Breadcrumbs
        items={[
          { label: 'Informasi', page: 'agenda' },
          { label: 'Kalender & Agenda Kegiatan' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-[#EFECE4] border-y border-[#E2DDD3] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
            Jadwal Akademik & Kesiswaan
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141923]">
            Agenda Kegiatan MA AZ ZAHRAH
          </h1>
          <p className="text-[#4B5565] text-xs sm:text-sm max-w-2xl leading-relaxed">
            Pantau seluruh agenda ujian madrasah, peringatan hari besar Islam, asesmen nasional, dan kegiatan pembinaan santri secara berkala.
          </p>

          <div className="flex flex-wrap gap-1.5 pt-4 border-t border-[#E2DDD3]">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCat(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  selectedCat === cat
                    ? 'bg-[#13294B] text-white border-[#13294B] shadow-xs'
                    : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        {filtered.map((item) => {
          const dateParts = formatAgendaDateParts(item.startDate);
          return (
          <div
            key={item.id}
            className="bg-white p-6 rounded-xl border border-[#E2DDD3] shadow-xs hover:border-[#13294B]/40 transition-colors flex flex-col sm:flex-row gap-5 items-start"
          >
            {/* Date Box */}
            <div className="w-16 h-16 rounded-xl bg-[#EBF0F7] text-[#13294B] border border-[#13294B]/15 flex flex-col items-center justify-center shrink-0 px-1 text-center">
              <span className="font-editorial text-xl font-bold leading-none font-mono-data">
                {dateParts.day}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C6723] mt-1">
                {dateParts.monthYear}
              </span>
            </div>

            {/* Event Info */}
            <div className="flex-1 space-y-2.5">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold uppercase tracking-wider text-[10px] text-[#8C6723]">
                  {item.category}
                </span>
                <span className="text-[#E2DDD3]">·</span>
                <span className="text-[#4B5565] font-medium">Sasaran: {item.targetAudience}</span>
              </div>

              <h2 className="font-editorial text-lg sm:text-xl font-bold text-[#141923] leading-snug">
                {item.title}
              </h2>

              <p className="text-xs sm:text-sm text-[#4B5565] leading-relaxed">
                {item.description}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#4B5565] pt-2 border-t border-[#EFECE4]">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#8C6723]" />
                  <span>{item.time}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#8C6723]" />
                  <span>{item.location}</span>
                </span>
              </div>
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
};
