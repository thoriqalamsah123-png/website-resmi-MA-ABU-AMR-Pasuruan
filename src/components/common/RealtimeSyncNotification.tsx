import React, { useState, useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';

interface UpdateDetail {
  key?: string;
  title?: string;
  entity?: string;
  action?: 'SAVE' | 'DELETE' | 'RESET' | 'UPDATE';
  timestamp?: number;
  isRemote?: boolean;
  isFirebaseLive?: boolean;
}

/**
 * Calm, unobtrusive realtime update pill.
 * Suppresses initial boot hydration events and shows only concise notification
 * when remote cloud changes arrive while the user is browsing.
 */
export const RealtimeSyncNotification: React.FC = () => {
  const [currentUpdate, setCurrentUpdate] = useState<UpdateDetail | null>(null);

  useEffect(() => {
    const bootGraceUntil = Date.now() + 3500;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const handleUpdate = (e: Event) => {
      if (Date.now() < bootGraceUntil) {
        return;
      }
      const customEvent = e as CustomEvent<UpdateDetail>;
      const detail = customEvent.detail;
      if (!detail || (!detail.isFirebaseLive && !detail.isRemote)) {
        return;
      }

      setCurrentUpdate(detail);
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setCurrentUpdate(null);
      }, 3000);
    };

    window.addEventListener('ma_azzahrah_data_updated', handleUpdate);
    return () => {
      window.removeEventListener('ma_azzahrah_data_updated', handleUpdate);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  if (!currentUpdate) return null;

  return (
    <div className="fixed bottom-5 left-4 z-40 max-w-xs w-auto pointer-events-auto">
      <div className="rounded-xl bg-white/95 backdrop-blur-xs border border-[#E2DDD3] shadow-md px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-[#141923]">
        <CheckCircle2 className="w-4 h-4 text-[#13294B] shrink-0" />
        <div className="min-w-0">
          <p className="font-medium truncate">
            {currentUpdate.title || 'Konten madrasah diperbarui'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCurrentUpdate(null)}
          className="p-0.5 text-[#6B7280] hover:text-[#141923] shrink-0 cursor-pointer"
          aria-label="Tutup pemberitahuan"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
