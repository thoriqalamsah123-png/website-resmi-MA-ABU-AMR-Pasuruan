import { useState, useEffect, useCallback } from 'react';

export interface SyncDetail {
  key?: string;
  title?: string;
  entity?: string;
  action?: 'SAVE' | 'DELETE' | 'RESET' | 'UPDATE';
  timestamp?: number;
}

/**
 * Custom Hook for real-time reactivity in Visitor Dashboard and Pages
 * Automatically detects changes saved in AdminDashboard or other browser tabs,
 * triggers a cool loading shimmer effect, and refreshes local page state.
 */
export function useRealtimeData() {
  const [dataVersion, setDataVersion] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncDetail, setLastSyncDetail] = useState<SyncDetail | null>(null);

  useEffect(() => {
    let timer: any;

    const handleDataUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<SyncDetail>;
      setLastSyncDetail(customEvent.detail || null);
      
      // Trigger cool loading/shimmer pulse
      setIsSyncing(true);
      setDataVersion((prev) => prev + 1);

      clearTimeout(timer);
      timer = setTimeout(() => {
        setIsSyncing(false);
      }, 750);
    };

    window.addEventListener('ma_azzahrah_data_updated', handleDataUpdate);
    return () => {
      window.removeEventListener('ma_azzahrah_data_updated', handleDataUpdate);
      clearTimeout(timer);
    };
  }, []);

  return {
    dataVersion,
    isSyncing,
    lastSyncDetail
  };
}
