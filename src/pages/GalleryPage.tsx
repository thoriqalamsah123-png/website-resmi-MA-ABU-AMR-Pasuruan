import React, { useState, useEffect } from 'react';
import {
  Image as ImageIcon,
  Video,
  X,
  ChevronRight,
  Play,
  Calendar,
  Sparkles
} from 'lucide-react';
import { GalleryItem, VideoItem } from '../types';
import { StorageService } from '../services/storageService';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { DEFAULT_ASSETS } from '../utils/defaultAssets';

interface Props {
  onNavigate: (page: string, param?: string) => void;
}

export const GalleryPage: React.FC<Props> = ({ onNavigate }) => {
  const [activeMedia, setActiveMedia] = useState<'foto' | 'video'>('foto');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryItem | null>(null);

  const [photos, setPhotos] = useState<GalleryItem[]>(StorageService.getGallery());
  const [videos, setVideos] = useState<VideoItem[]>(StorageService.getVideos());

  // Listen to real-time storage updates
  useEffect(() => {
    const handleUpdate = () => {
      setPhotos(StorageService.getGallery());
      setVideos(StorageService.getVideos());
    };
    window.addEventListener('ma_azzahrah_data_updated', handleUpdate);
    return () => window.removeEventListener('ma_azzahrah_data_updated', handleUpdate);
  }, []);

  const categories = ['Semua', 'Fasilitas', 'Pembelajaran', 'Keagamaan', 'Kegiatan', 'Prestasi', 'SPMB'];

  const filteredPhotos = selectedCategory === 'Semua'
    ? photos
    : photos.filter(p => p.category === selectedCategory);

  return (
    <div className="space-y-10 pb-16">
      <Breadcrumbs
        items={[
          { label: 'Informasi', page: 'galeri' },
          { label: activeMedia === 'foto' ? 'Galeri Foto' : 'Dokumentasi Video' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-[#EFECE4] border-y border-[#E2DDD3] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8C6723]">
                Dokumentasi & Arsip Visual
              </span>
              <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141923] mt-1">
                Galeri MA AZ ZAHRAH Kota Pasuruan
              </h1>
              <p className="text-[#4B5565] text-xs sm:text-sm max-w-2xl leading-relaxed mt-1">
                Menyajikan rekaman momen bersejarah, kehangatan belajar santri, aktivitas keagamaan, dan sarana prasarana madrasah.
              </p>
            </div>
          </div>

          {/* Media Switcher & Categories */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E2DDD3]">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveMedia('foto')}
                className={`px-4 py-2 text-xs font-semibold rounded-lg border flex items-center gap-1.5 transition-colors ${
                  activeMedia === 'foto'
                    ? 'bg-[#13294B] text-white border-[#13294B] shadow-xs'
                    : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Koleksi Foto ({photos.length})</span>
              </button>
              <button
                onClick={() => setActiveMedia('video')}
                className={`px-4 py-2 text-xs font-semibold rounded-lg border flex items-center gap-1.5 transition-colors ${
                  activeMedia === 'video'
                    ? 'bg-[#13294B] text-white border-[#13294B] shadow-xs'
                    : 'bg-white text-[#141923] hover:bg-[#F8F6F1] border-[#E2DDD3]'
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span>Video Dokumentasi ({videos.length})</span>
              </button>
            </div>

            {activeMedia === 'foto' && (
              <div className="flex flex-wrap items-center gap-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 text-xs rounded-lg border transition-colors ${
                      selectedCategory === cat
                        ? 'bg-[#8C6723] text-white border-[#8C6723] font-medium'
                        : 'bg-white text-[#4B5565] border-[#E2DDD3] hover:bg-[#F8F6F1]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* FOTO VIEW */}
        {activeMedia === 'foto' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPhotos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => setSelectedPhoto(photo)}
                className="bg-white rounded-xl border border-[#E2DDD3] overflow-hidden shadow-xs hover:shadow-md hover:border-[#13294B]/40 cursor-pointer group transition-all"
              >
                <div className="aspect-[4/3] bg-[#EFECE4] overflow-hidden relative">
                  <img
                    src={photo.imageUrl}
                    alt={photo.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-[#0B1B34]/15 group-hover:bg-transparent transition-colors"></div>
                </div>
                <div className="p-4 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6723] block">
                    {photo.category}
                  </span>
                  <h3 className="font-editorial text-sm font-bold text-[#141923] group-hover:text-[#13294B] transition-colors line-clamp-1">
                    {photo.title}
                  </h3>
                  <p className="text-xs text-[#4B5565] line-clamp-2">
                    {photo.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* VIDEO VIEW */}
        {activeMedia === 'video' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {videos.map((vid) => (
              <div
                key={vid.id}
                className="bg-white rounded-xl border border-[#E2DDD3] overflow-hidden shadow-xs hover:shadow-md hover:border-[#13294B]/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/9] bg-[#0B1B34] relative flex items-center justify-center group overflow-hidden">
                    <img
                      src={DEFAULT_ASSETS.hero}
                      alt={vid.title}
                      className="w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <a
                      href={`https://www.youtube.com/watch?v=${vid.youtubeId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="w-12 h-12 rounded-full bg-[#13294B] border border-[#B68D40] text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform relative z-10"
                      aria-label="Putar Video YouTube"
                    >
                      <Play className="w-5 h-5 ml-0.5 fill-current" />
                    </a>
                    <span className="absolute bottom-2 right-2 bg-[#0B1B34]/90 text-white text-[10px] font-mono px-1.5 py-0.5 rounded">
                      {vid.duration}
                    </span>
                  </div>

                  <div className="p-5 space-y-2">
                    <span className="text-[10px] font-bold text-[#8C6723] uppercase tracking-wider block">
                      {vid.category} · {vid.date}
                    </span>
                    <h3 className="font-editorial text-base font-bold text-[#141923] line-clamp-2">
                      {vid.title}
                    </h3>
                    <p className="text-xs text-[#4B5565] line-clamp-2 leading-relaxed">
                      {vid.description}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-[#F8F6F1] border-t border-[#EFECE4] flex items-center justify-between text-xs">
                  <span className="text-[#4B5565]">Kanal Resmi Madrasah</span>
                  <a
                    href={`https://www.youtube.com/watch?v=${vid.youtubeId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-[#13294B] hover:text-[#8C6723] hover:underline"
                  >
                    Tonton di YouTube &rarr;
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Lightbox Photo Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1B34]/85 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="w-full max-w-3xl bg-white rounded-2xl overflow-hidden shadow-2xl border border-[#E2DDD3] max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-[#0B1B34] overflow-hidden">
              <img
                src={selectedPhoto.imageUrl}
                alt={selectedPhoto.title}
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-[#0B1B34]/80 text-white hover:bg-[#13294B] transition-colors"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-2 bg-white">
              <div className="flex items-center gap-2 text-xs text-[#4B5565]">
                <span className="font-bold uppercase tracking-wider text-[10px] text-[#8C6723]">{selectedPhoto.category}</span>
                <span>·</span>
                <span>MA AZ ZAHRAH Kota Pasuruan</span>
              </div>
              <h3 className="font-editorial text-lg font-bold text-[#141923]">
                {selectedPhoto.title}
              </h3>
              <p className="text-xs text-[#4B5565] leading-relaxed">
                {selectedPhoto.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
