import React, { useState, useEffect, useMemo } from 'react';
import {
  MapPin,
  ExternalLink,
  Copy,
  Check,
  Navigation,
  Compass,
  Maximize2,
  RefreshCw,
  Info
} from 'lucide-react';
import { parseMapLocation } from '../../utils/mapUtils';

interface MapEmbedProps {
  mapsUrl?: string;
  latitude?: number | string;
  longitude?: number | string;
  address?: string;
  schoolName?: string;
  directionNotes?: string;
  className?: string;
  height?: string | number;
  aspectRatio?: '16/9' | '4/3' | '16/10' | 'auto';
  zoom?: number;
  showOverlay?: boolean;
  interactive?: boolean;
  title?: string;
}

export const MapEmbed: React.FC<MapEmbedProps> = ({
  mapsUrl,
  latitude,
  longitude,
  address = 'Jl. Gatot Subroto Petahunan Gadingrejo Kota Pasuruan',
  schoolName = 'MA AZ ZAHRAH Kota Pasuruan',
  directionNotes,
  className = '',
  height = '100%',
  aspectRatio = 'auto',
  zoom = 16,
  showOverlay = true,
  interactive = true,
  title = 'Peta Lokasi MA Az Zahrah'
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isOverlayCollapsed, setIsOverlayCollapsed] = useState(false);

  // Parse location and determine best embed & external URLs
  const locationData = useMemo(() => {
    return parseMapLocation({
      mapsUrl,
      latitude,
      longitude,
      address,
      zoom
    });
  }, [mapsUrl, latitude, longitude, address, zoom]);

  // Reset loading state if embed URL changes
  useEffect(() => {
    setIsLoading(true);
    setHasError(false);

    // Timeout safety: if iframe onLoad takes too long, fade in anyway
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2800);

    return () => clearTimeout(timer);
  }, [locationData.embedUrl]);

  const handleCopyCoordinates = () => {
    if (!locationData.displayCoordinates) return;
    navigator.clipboard.writeText(locationData.displayCoordinates);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const aspectClass = {
    '16/9': 'aspect-[16/9]',
    '4/3': 'aspect-[4/3]',
    '16/10': 'aspect-[16/10]',
    'auto': ''
  }[aspectRatio];

  return (
    <div
      className={`relative w-full rounded-xl overflow-hidden border border-[#E2DDD3] bg-[#EFECE4] shadow-xs group ${aspectClass} ${className}`}
      style={{ minHeight: typeof height === 'number' ? `${height}px` : height }}
    >
      {/* SKELETON LOADING STATE WITH FADE-OUT */}
      <div
        className={`absolute inset-0 z-10 flex flex-col items-center justify-center bg-gradient-to-b from-[#F8F6F1] to-[#EFECE4] p-6 transition-opacity duration-500 ease-out pointer-events-none ${
          isLoading ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#13294B15_1px,transparent_1px),linear-gradient(to_bottom,#13294B15_1px,transparent_1px)] bg-[size:24px_24px]" />

        <div className="relative mb-4">
          <div className="w-14 h-14 rounded-xl bg-[#13294B] text-[#E0BE74] flex items-center justify-center shadow-lg relative z-10 border border-[#B68D40]/40">
            <MapPin className="w-7 h-7" />
          </div>
        </div>

        <div className="space-y-2 text-center max-w-xs relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white/90 backdrop-blur text-[11px] font-semibold text-[#13294B] border border-[#E2DDD3] shadow-2xs">
            <Compass className="w-3.5 h-3.5 animate-spin text-[#8C6723]" />
            <span>Memuat Titik Lokasi Peta...</span>
          </div>
        </div>
      </div>

      {/* RESPONSIVE GOOGLE MAPS IFRAME WITH SUBTLE FADE-IN */}
      <iframe
        title={title}
        src={locationData.embedUrl}
        width="100%"
        height="100%"
        style={{ border: 0, minHeight: typeof height === 'number' ? `${height}px` : '320px' }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false);
          setHasError(true);
        }}
        className={`w-full h-full object-cover transition-opacity duration-700 ease-in-out ${
          isLoading ? 'opacity-0 scale-98' : 'opacity-100 scale-100'
        } ${!interactive ? 'pointer-events-none' : ''}`}
      />

      {/* ERROR FALLBACK */}
      {hasError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 bg-[#F8F6F1]/95 text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <Info className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-[#141923] text-sm">Pratinjau Peta Belum Dapat Dimuat</h4>
          <p className="text-xs text-[#4B5565] max-w-sm">
            Klik tombol di bawah ini untuk membuka lokasi tepat madrasah langsung di Google Maps.
          </p>
          <a
            href={locationData.directUrl}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 bg-[#13294B] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 shadow-sm"
          >
            <span>Buka Google Maps Langsung</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}

      {/* OVERLAY BADGES & CONTROLS */}
      {showOverlay && !isLoading && !hasError && (
        <>
          <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2 max-w-[85%]">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 backdrop-blur-md text-[#141923] border border-[#E2DDD3] shadow-sm text-xs font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#8C6723]" />
              <span className="font-semibold text-[#13294B]">
                {locationData.hasCoordinates ? 'Titik Koordinat Terverifikasi' : 'Titik Lokasi Madrasah'}
              </span>
            </div>

            {locationData.hasCoordinates && (
              <button
                type="button"
                onClick={handleCopyCoordinates}
                title="Salin koordinat GPS"
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B1B34]/85 hover:bg-[#0B1B34] text-white backdrop-blur text-[11px] font-mono transition-colors shadow-sm cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-[#E0BE74]" />
                    <span>Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-slate-300" />
                    <span>{locationData.displayCoordinates}</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="absolute top-3 right-3 z-20">
            <a
              href={locationData.directUrl}
              target="_blank"
              rel="noreferrer"
              title="Buka peta ukuran penuh di Google Maps"
              className="px-3.5 py-1.5 rounded-lg bg-[#13294B] hover:bg-[#0B1B34] text-white text-xs font-semibold shadow-md transition-all flex items-center gap-1.5 border border-[#B68D40]/40"
            >
              <span>Buka Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#E0BE74]" />
            </a>
          </div>

          <div className="absolute bottom-3 left-3 right-3 z-20">
            <div
              className={`rounded-xl bg-white/95 backdrop-blur-md border border-[#E2DDD3] shadow-md p-3.5 transition-all ${
                isOverlayCollapsed ? 'py-2' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#EBF0F7] text-[#13294B] flex items-center justify-center shrink-0 border border-[#C8D4E6] mt-0.5">
                    <Navigation className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="font-bold text-xs sm:text-sm text-[#141923] truncate">
                      {schoolName}
                    </h5>
                    {!isOverlayCollapsed && (
                      <>
                        <p className="text-[11px] text-[#4B5565] line-clamp-2 mt-0.5">
                          {address}
                        </p>
                        {directionNotes && (
                          <p className="text-[10px] text-[#13294B] font-medium mt-1 line-clamp-1">
                            Patokan: {directionNotes}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                      locationData.hasCoordinates
                        ? `${locationData.latitude},${locationData.longitude}`
                        : address
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1.5 rounded-lg bg-[#F8F6F1] hover:bg-[#EBF0F7] hover:text-[#13294B] text-[#141923] border border-[#E2DDD3] text-[11px] font-semibold transition-colors flex items-center gap-1"
                  >
                    <Navigation className="w-3 h-3 text-[#13294B]" />
                    <span className="hidden sm:inline">Rute / Petunjuk Arah</span>
                    <span className="sm:hidden">Rute</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setIsOverlayCollapsed(!isOverlayCollapsed)}
                    title={isOverlayCollapsed ? 'Tampilkan info alamat' : 'Ciutkan info'}
                    className="p-1.5 text-[#4B5565] hover:text-[#141923] rounded-lg hover:bg-[#F8F6F1] transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
