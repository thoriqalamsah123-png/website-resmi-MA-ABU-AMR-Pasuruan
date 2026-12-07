import React, { useState, useEffect } from 'react';
import { Building, CheckCircle2, Users, Sparkles } from 'lucide-react';
import { SiteSettings, FacilityItem } from '../types';
import { StorageService } from '../services/storageService';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

interface Props {
  settings: SiteSettings;
  onNavigate: (page: string, param?: string) => void;
}

export const FacilitiesPage: React.FC<Props> = ({ settings, onNavigate }) => {
  const [facilities, setFacilities] = useState<FacilityItem[]>(() => StorageService.getFacilities());
  const [selectedCat, setSelectedCat] = useState<string>('Semua');

  useEffect(() => {
    const handleUpdate = () => {
      setFacilities(StorageService.getFacilities());
    };
    window.addEventListener('ma_azzahrah_data_updated', handleUpdate);
    return () => window.removeEventListener('ma_azzahrah_data_updated', handleUpdate);
  }, []);

  const categories = ['Semua', 'Akademik', 'Ibadah', 'Olahraga', 'Penunjang'];

  const filtered = selectedCat === 'Semua'
    ? facilities
    : facilities.filter(f => f.category === selectedCat);

  return (
    <div className="space-y-10 pb-16">
      <Breadcrumbs
        items={[
          { label: 'Profil Madrasah', page: 'profil' },
          { label: 'Fasilitas Madrasah' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-[#EFECE4] border-y border-[#E2DDD3] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
            Sarana & Prasarana
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141923]">
            Fasilitas Madrasah MA AZ ZAHRAH
          </h1>
          <p className="text-[#4B5565] text-xs sm:text-sm max-w-2xl leading-relaxed">
            Menyediakan ekosistem belajar yang asri, nyaman, representatif, dan berteknologi tinggi untuk mendukung kenyamanan belajar dan kesehatan seluruh civitas madrasah.
          </p>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 pt-4 border-t border-[#E2DDD3]">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCat(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-[#E2DDD3] overflow-hidden shadow-xs hover:shadow-md hover:border-[#13294B]/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] bg-[#EFECE4] overflow-hidden relative">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  {item.capacity && (
                    <div className="absolute bottom-3 right-3 bg-[#141923]/85 backdrop-blur text-white text-[10px] font-medium px-2.5 py-1 rounded">
                      Kapasitas: {item.capacity}
                    </div>
                  )}
                </div>

                <div className="p-5 space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6723] block">
                    {item.category}
                  </span>
                  <h3 className="font-editorial text-lg font-bold text-[#141923] leading-snug">
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#4B5565] leading-relaxed">
                    {item.description}
                  </p>
                  
                  {/* Features list */}
                  <div className="pt-2 border-t border-[#EFECE4] space-y-1.5">
                    {item.features.map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-[#141923]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#8C6723] shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[#F8F6F1] border-t border-[#EFECE4] flex items-center justify-between text-xs">
                <span className="text-[#4B5565]">MA Az Zahrah Pasuruan</span>
                <span className="text-[#13294B] font-semibold">Tersedia & Terawat</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
