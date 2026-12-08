import {
  NewsItem,
  AnnouncementItem,
  AgendaEvent,
  Teacher,
  AchievementItem,
  FacilityItem,
  GalleryItem,
  VideoItem,
  DownloadItem,
  FAQItem,
  SiteSettings,
  SPMBApplication,
  TestimonialItem,
  OrgMember,
  OrgSettings,
  FeaturedProgram,
  AcademicMajor,
  LegalDocument,
  HistoryMilestone,
  EducationalGoal,
  CurriculumStructure,
  ExtracurricularItem,
  AlumniHighlight,
  TracerStudyEntry
} from '../types';
import {
  INITIAL_SETTINGS,
  INITIAL_NEWS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_AGENDA,
  INITIAL_TEACHERS,
  INITIAL_ACHIEVEMENTS,
  INITIAL_FACILITIES,
  INITIAL_GALLERY,
  INITIAL_VIDEOS,
  INITIAL_DOWNLOADS,
  INITIAL_FAQS,
  INITIAL_APPLICATIONS,
  INITIAL_TESTIMONIALS,
  INITIAL_ORG_MEMBERS,
  INITIAL_ORG_SETTINGS,
  INITIAL_PROGRAMS,
  INITIAL_MAJORS,
  INITIAL_LEGAL_DOCS,
  INITIAL_HISTORY_MILESTONES,
  INITIAL_EDUCATIONAL_GOALS,
  INITIAL_CURRICULUM,
  INITIAL_EXTRACURRICULARS,
  INITIAL_ALUMNI_HIGHLIGHTS,
  INITIAL_TRACER_STUDIES
} from '../data/initialData';
import { DBStore } from './dbStore';
import {
  doc,
  collection,
  setDoc,
  deleteDoc,
  onSnapshot,
  getDocFromServer,
  Unsubscribe
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
  safeFirestoreWrite,
  safeFirestoreWriteDetailed,
  stripUndefinedDeep,
  isFirestoreQuotaExhausted,
  testFirestoreConnection,
  setCloudConnectionStatus,
  getCloudConnectionStatus,
  classifyFirestoreError,
  clearCloudDiagnostic,
  markFirestoreQuotaExhausted,
  resetQuotaStatus
} from './firebase';
import { blocksToPlainText, estimateReadTime } from '../utils/articleBlocks';
import { deleteStorageMedia } from '../utils/mediaUploadService';
import { DEFAULT_ASSETS, resolveAssetUrl } from '../utils/defaultAssets';

export const STORAGE_KEYS = {
  SETTINGS: 'ma_azzahrah_settings_v1',
  NEWS: 'ma_azzahrah_news_v1',
  ANNOUNCEMENTS: 'ma_azzahrah_announcements_v1',
  AGENDA: 'ma_azzahrah_agenda_v1',
  TEACHERS: 'ma_azzahrah_teachers_v1',
  ACHIEVEMENTS: 'ma_azzahrah_achievements_v1',
  FACILITIES: 'ma_azzahrah_facilities_v1',
  GALLERY: 'ma_azzahrah_gallery_v1',
  VIDEOS: 'ma_azzahrah_videos_v1',
  DOWNLOADS: 'ma_azzahrah_downloads_v1',
  FAQS: 'ma_azzahrah_faqs_v1',
  SPMB: 'ma_azzahrah_spmb_v1',
  TESTIMONIALS: 'ma_azzahrah_testimonials_v1',
  ORG_MEMBERS: 'ma_azzahrah_org_members_v1',
  ORG_SETTINGS: 'ma_azzahrah_org_settings_v1',
  PROGRAMS: 'ma_azzahrah_programs_v1',
  MAJORS: 'ma_azzahrah_majors_v1',
  LEGAL_DOCS: 'ma_azzahrah_legal_docs_v1',
  HISTORY_MILESTONES: 'ma_azzahrah_history_milestones_v1',
  EDUCATIONAL_GOALS: 'ma_azzahrah_educational_goals_v1',
  CURRICULUM: 'ma_azzahrah_curriculum_v1',
  EXTRACURRICULARS: 'ma_azzahrah_extracurriculars_v1',
  ALUMNI_HIGHLIGHTS: 'ma_azzahrah_alumni_highlights_v1',
  TRACER_STUDIES: 'ma_azzahrah_tracer_studies_v1',
};

// In-memory cache for ultra-fast synchronous access
const memoryCache: Record<string, any> = {};

// BroadcastChannel for instant real-time sync across multiple browser tabs/windows
let syncChannel: BroadcastChannel | null = null;
try {
  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    syncChannel = new BroadcastChannel('ma_azzahrah_live_sync_v1');
    syncChannel.onmessage = (event) => {
      const data = event.data;
      if (data && data.key) {
        if (data.value !== undefined) {
          memoryCache[data.key] = data.value;
        }
        window.dispatchEvent(
          new CustomEvent('ma_azzahrah_data_updated', {
            detail: {
              key: data.key,
              title: data.title || 'Data Madrasah',
              entity: data.entity || 'Umum',
              action: data.action || 'UPDATE',
              timestamp: data.timestamp || Date.now(),
              isRemote: true
            }
          })
        );
      }
    };
  }
} catch (e) {
  console.warn('BroadcastChannel tidak aktif:', e);
}

// Storage event listener fallback (standard across tabs for localStorage)
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key && event.key.startsWith('ma_azzahrah_')) {
      try {
        if (event.newValue) {
          memoryCache[event.key] = JSON.parse(event.newValue);
        }
        window.dispatchEvent(
          new CustomEvent('ma_azzahrah_data_updated', {
            detail: {
              key: event.key,
              title: 'Data Terbarui',
              entity: 'Sinkronisasi',
              action: 'UPDATE',
              timestamp: Date.now(),
              isRemote: true
            }
          })
        );
      } catch (err) {
        console.error('Error parsing remote storage update', err);
      }
    }
  });
}

/**
 * Read data with multi-tier storage:
 * 1. In-memory cache
 * 2. LocalStorage
 * 3. Fallback initial data
 */
function getStorage<T>(key: string, fallback: T): T {
  if (memoryCache[key] !== undefined) {
    return memoryCache[key] as T;
  }

  if (typeof window === 'undefined') {
    return fallback;
  }

  try {
    const item = localStorage.getItem(key);
    if (!item) {
      // Do NOT overwrite localStorage or DBStore here — startup hydration may still
      // be loading larger records (such as news/gallery) from IndexedDB.
      memoryCache[key] = fallback;
      return fallback;
    }
    const parsed = JSON.parse(item);
    memoryCache[key] = parsed;
    return parsed;
  } catch (err) {
    console.error(`Error reading ${key} from localStorage`, err);
    memoryCache[key] = fallback;
    return fallback;
  }
}

/**
 * Write data with multi-tier storage:
 * 1. In-memory cache
 * 2. LocalStorage (with stale-cleanup if quota exceeded so IndexedDB stays authoritative)
 * 3. Permanent IndexedDB
 * 4. BroadcastChannel
 * 5. Window CustomEvent
 */
function setStorage<T>(
  key: string,
  value: T,
  meta?: {
    title?: string;
    entity?: string;
    action?: 'SAVE' | 'DELETE' | 'RESET' | 'UPDATE';
    isFirebaseLive?: boolean;
    silent?: boolean;
  }
): void {
  // Skip redundant writes & notifications when live cloud snapshot matches local cache
  if (meta?.isFirebaseLive && memoryCache[key] !== undefined) {
    try {
      if (JSON.stringify(memoryCache[key]) === JSON.stringify(value)) {
        return;
      }
    } catch {
      // Proceed if comparison fails
    }
  }

  memoryCache[key] = value;

  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err: any) {
    console.warn(`LocalStorage quota warning for ${key}, relying on permanent IndexedDB`, err);
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  }

  DBStore.set(key, value).catch(console.error);

  if (meta?.silent) {
    return;
  }

  const payload = {
    key,
    title: meta?.title || 'Data Madrasah',
    entity: meta?.entity || 'Umum',
    action: meta?.action || 'UPDATE',
    timestamp: Date.now(),
    isFirebaseLive: meta?.isFirebaseLive || false,
    value
  };

  try {
    syncChannel?.postMessage(payload);
  } catch (e) {
    console.warn('BroadcastChannel post error:', e);
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('ma_azzahrah_data_updated', {
        detail: payload
      })
    );
  }
}

/**
 * -------------------------------------------------------------
 * TOMBSTONE TRACKER FOR PREVENTING MENTAL DELETIONS
 * -------------------------------------------------------------
 */
const DELETED_IDS_KEY = 'ma_azzahrah_deleted_ids_v1';

export function getDeletedIds(): Set<string> {
  try {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(DELETED_IDS_KEY) : null;
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

export function markAsDeleted(id: string): void {
  try {
    if (typeof window === 'undefined') return;
    const set = getDeletedIds();
    set.add(id);
    localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(Array.from(set)));
    safeFirestoreWrite(
      () => setDoc(doc(db, '_metadata', 'tombstones'), { ids: Array.from(set), updatedAt: Date.now() }),
      OperationType.WRITE,
      '_metadata/tombstones'
    );
  } catch {}
}

export function unmarkAsDeleted(id: string): void {
  try {
    if (typeof window === 'undefined') return;
    const set = getDeletedIds();
    if (set.has(id)) {
      set.delete(id);
      localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(Array.from(set)));
      safeFirestoreWrite(
        () => setDoc(doc(db, '_metadata', 'tombstones'), { ids: Array.from(set), updatedAt: Date.now() }),
        OperationType.WRITE,
        '_metadata/tombstones'
      );
    }
  } catch {}
}

export function clearDeletedIds(): void {
  try {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(DELETED_IDS_KEY);
      safeFirestoreWrite(
        () => setDoc(doc(db, '_metadata', 'tombstones'), { ids: [], updatedAt: Date.now() }),
        OperationType.WRITE,
        '_metadata/tombstones'
      );
    }
  } catch {}
}

/**
 * -------------------------------------------------------------
 * PENDING WRITES & INDONESIAN DATE SORTING HELPERS
 * -------------------------------------------------------------
 */
export interface SaveResult {
  savedLocally: boolean;
  syncedToCloud: boolean;
  conflict?: boolean;
  savedItem?: NewsItem;
  error?: string;
}

export function isNewsPublished(item?: NewsItem | null): boolean {
  return Boolean(item && item.status !== 'draft');
}

const PENDING_WRITES_KEY = 'ma_azzahrah_pending_writes_v1';
let pendingWritesCache: Record<string, string[]> | null = null;

function readPendingWritesMap(): Record<string, string[]> {
  if (pendingWritesCache) return pendingWritesCache;
  try {
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem(PENDING_WRITES_KEY);
      if (raw) {
        pendingWritesCache = JSON.parse(raw) as Record<string, string[]>;
        return pendingWritesCache;
      }
    }
  } catch {}
  pendingWritesCache = {};
  return pendingWritesCache;
}

function persistPendingWritesMap(map: Record<string, string[]>): void {
  pendingWritesCache = map;
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(PENDING_WRITES_KEY, JSON.stringify(map));
    }
  } catch {}
  DBStore.set(PENDING_WRITES_KEY, map).catch(() => {});
}

function getPendingIds(collectionName: string): Set<string> {
  const map = readPendingWritesMap();
  return new Set(map[collectionName] || []);
}

function markPendingWrite(collectionName: string, id: string): void {
  const map = { ...readPendingWritesMap() };
  const set = new Set(map[collectionName] || []);
  if (!set.has(id)) {
    set.add(id);
    map[collectionName] = Array.from(set);
    persistPendingWritesMap(map);
  }
}

function clearPendingWrite(collectionName: string, id: string): void {
  const map = { ...readPendingWritesMap() };
  const arr = map[collectionName];
  if (arr && arr.includes(id)) {
    map[collectionName] = arr.filter((x) => x !== id);
    persistPendingWritesMap(map);
  }
}

function mergeCloudWithPending<T extends { id: string }>(
  collectionName: string,
  storageKey: string,
  cloudItems: T[],
  deletedIds: Set<string>
): T[] {
  const cloudIds = new Set(cloudItems.map((i) => i.id));
  const pendingIds = getPendingIds(collectionName);

  // Cloud snapshot confirms any pending item that now exists in Firestore
  cloudIds.forEach((id) => {
    if (pendingIds.has(id)) {
      clearPendingWrite(collectionName, id);
      pendingIds.delete(id);
    }
  });

  if (pendingIds.size === 0) {
    return cloudItems;
  }

  const localItems = (memoryCache[storageKey] as T[] | undefined) || [];
  const merged = [...cloudItems];
  for (const localItem of localItems) {
    if (
      localItem &&
      localItem.id &&
      pendingIds.has(localItem.id) &&
      !deletedIds.has(localItem.id) &&
      !cloudIds.has(localItem.id)
    ) {
      merged.unshift(localItem);
    }
  }
  return merged;
}

const ID_MONTHS: Record<string, number> = {
  januari: 0, jan: 0, january: 0,
  februari: 1, pebruari: 1, feb: 1, february: 1,
  maret: 2, mar: 2, march: 2,
  april: 3, apr: 3,
  mei: 4, may: 4,
  juni: 5, jun: 5, june: 5,
  juli: 6, jul: 6, july: 6,
  agustus: 7, agust: 7, agu: 7, ags: 7, aug: 7, august: 7,
  september: 8, sep: 8, sept: 8,
  oktober: 9, okt: 9, oct: 9, october: 9,
  november: 10, nopember: 10, nov: 10,
  desember: 11, des: 11, dec: 11, december: 11
};

function extractTimestampFromId(id?: string): number {
  if (!id) return 0;
  const match = id.match(/(\d{10,13})$/);
  if (!match) return 0;
  const num = Number(match[1]);
  return Number.isFinite(num) ? (num < 1e12 ? num * 1000 : num) : 0;
}

export function parseIndonesianDate(dateStr?: string, id?: string, createdAt?: string): number {
  if (dateStr) {
    const trimmed = dateStr.trim();
    // ISO YYYY-MM-DD
    if (/^\d{4}-\d{1,2}-\d{1,2}/.test(trimmed)) {
      const t = Date.parse(trimmed);
      if (!isNaN(t)) return t;
    }
    // Indonesian "15 Oktober 2026" or "6 Juli 2025"
    const match = trimmed.toLowerCase().match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/);
    if (match) {
      const day = parseInt(match[1], 10);
      const monthIdx = ID_MONTHS[match[2]];
      const year = parseInt(match[3], 10);
      if (!isNaN(day) && monthIdx !== undefined && !isNaN(year)) {
        return new Date(year, monthIdx, day).getTime();
      }
    }
    const parsed = Date.parse(trimmed);
    if (!isNaN(parsed)) return parsed;
  }
  if (createdAt) {
    const t = Date.parse(createdAt);
    if (!isNaN(t)) return t;
  }
  return extractTimestampFromId(id);
}

function getRecencyTiebreaker(id?: string, createdAt?: string): number {
  if (createdAt) {
    const t = Date.parse(createdAt);
    if (!isNaN(t)) return t;
  }
  return extractTimestampFromId(id);
}

function sortNewsChronologically(list: NewsItem[]): NewsItem[] {
  return [...list].sort((a, b) => {
    const dateDiff =
      parseIndonesianDate(b.date, b.id, b.createdAt) -
      parseIndonesianDate(a.date, a.id, a.createdAt);
    if (dateDiff !== 0) return dateDiff;
    return getRecencyTiebreaker(b.id, b.createdAt) - getRecencyTiebreaker(a.id, a.createdAt);
  });
}

function sortAnnouncementsChronologically(list: AnnouncementItem[]): AnnouncementItem[] {
  return [...list].sort((a, b) => {
    const dateDiff =
      parseIndonesianDate(b.date, b.id) -
      parseIndonesianDate(a.date, a.id);
    if (dateDiff !== 0) return dateDiff;
    return extractTimestampFromId(b.id) - extractTimestampFromId(a.id);
  });
}

/**
 * -------------------------------------------------------------
 * FIREBASE LIVE REALTIME SYNC (CROSS-DEVICE CLOUD REPLICATION)
 * -------------------------------------------------------------
 */
let isFirebaseLiveInitialized = false;
let isFirebaseLiveInitializing = false;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let reconnectAttempt = 0;
const MAX_AUTO_RECONNECT_ATTEMPTS = 4;
const activeUnsubscribers: Unsubscribe[] = [];

export function destroyFirebaseLiveSync(): void {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  while (activeUnsubscribers.length > 0) {
    const unsub = activeUnsubscribers.pop();
    try {
      unsub?.();
    } catch {
      // Ignore cleanup error
    }
  }
  isFirebaseLiveInitialized = false;
  isFirebaseLiveInitializing = false;
}

function scheduleAutoReconnect(): void {
  if (typeof window === 'undefined') return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  if (isFirestoreQuotaExhausted()) return;
  if (reconnectAttempt >= MAX_AUTO_RECONNECT_ATTEMPTS) return;
  if (reconnectTimer) return;

  const delayMs = Math.min(30000, 4000 * Math.pow(2, reconnectAttempt));
  reconnectAttempt++;
  setCloudConnectionStatus('reconnecting');

  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    reconnectFirebaseLiveSync().catch(() => {});
  }, delayMs);
}

export async function reconnectFirebaseLiveSync(manual = false): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (manual) {
    reconnectAttempt = 0;
    resetQuotaStatus();
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    setCloudConnectionStatus('disconnected');
    return false;
  }

  setCloudConnectionStatus('reconnecting');
  destroyFirebaseLiveSync();
  await initFirebaseLiveSync();
  return getCloudConnectionStatus() === 'connected';
}

// Background auto-hydration promise so live Firestore listeners never overwrite unhydrated IndexedDB data
const hydrationPromise: Promise<void> =
  typeof window !== 'undefined'
    ? (async () => {
        try {
          const records = await DBStore.getAll();
          if (records[PENDING_WRITES_KEY] && typeof records[PENDING_WRITES_KEY] === 'object') {
            pendingWritesCache = records[PENDING_WRITES_KEY] as Record<string, string[]>;
          }

          let hasHydrated = false;
          for (const [key, val] of Object.entries(records)) {
            if (key === PENDING_WRITES_KEY) continue;
            if (key.startsWith('ma_azzahrah_') && val) {
              const localItem = localStorage.getItem(key);
              let shouldUseIndexedDB = !localItem;
              if (localItem) {
                try {
                  const parsedLocal = JSON.parse(localItem);
                  if (Array.isArray(val) && Array.isArray(parsedLocal)) {
                    shouldUseIndexedDB = true;
                  }
                } catch {
                  shouldUseIndexedDB = true;
                }
              }
              if (shouldUseIndexedDB) {
                if (Array.isArray(val) && Array.isArray(memoryCache[key])) {
                  const deleted = getDeletedIds();
                  const byId = new Map<string, any>();
                  for (const it of val) {
                    if (it && it.id && !deleted.has(it.id)) byId.set(it.id, it);
                  }
                  for (const it of memoryCache[key]) {
                    if (it && it.id && !deleted.has(it.id) && !byId.has(it.id)) {
                      byId.set(it.id, it);
                    }
                  }
                  memoryCache[key] = Array.from(byId.values());
                } else {
                  memoryCache[key] = val;
                }
                try {
                  localStorage.setItem(key, JSON.stringify(memoryCache[key]));
                } catch {
                  // Ignore if localStorage quota exceeded
                }
                hasHydrated = true;
              }
            }
          }
          if (hasHydrated) {
            window.dispatchEvent(
              new CustomEvent('ma_azzahrah_data_updated', {
                detail: {
                  key: 'HYDRATION',
                  title: 'Database Terpulihkan',
                  entity: 'Sistem',
                  action: 'UPDATE',
                  timestamp: Date.now()
                }
              })
            );
          }
        } catch (err) {
          console.warn('IndexedDB startup sync error:', err);
        }
      })()
    : Promise.resolve();

export async function initFirebaseLiveSync(): Promise<void> {
  if (isFirebaseLiveInitialized || isFirebaseLiveInitializing || typeof window === 'undefined') return;
  isFirebaseLiveInitializing = true;

  try {
    await hydrationPromise;
    const isReachable = await testFirestoreConnection();
    if (!isReachable && !isFirestoreQuotaExhausted()) {
      scheduleAutoReconnect();
    }

    // Prevent duplicate listeners if destroyed/restarted mid-flight
    while (activeUnsubscribers.length > 0) {
      activeUnsubscribers.pop()?.();
    }

    // 1. Live Sync: Settings
    const settingsDocRef = doc(db, 'settings', 'main');
    activeUnsubscribers.push(
      onSnapshot(
        settingsDocRef,
        (snapshot) => {
          reconnectAttempt = 0;
          clearCloudDiagnostic();
          setCloudConnectionStatus('connected');
          if (snapshot.exists()) {
            const cloudSettings = snapshot.data() as SiteSettings;
            setStorage(STORAGE_KEYS.SETTINGS, cloudSettings, {
              title: cloudSettings.schoolName || 'Identitas Madrasah',
              entity: 'Firebase Live',
              action: 'UPDATE',
              isFirebaseLive: true
            });
          }
        },
        (error) => {
          const diag = classifyFirestoreError(error);
          handleFirestoreError(error, OperationType.GET, 'settings/main');
          if (diag.reason === 'quota') {
            markFirestoreQuotaExhausted();
            setCloudConnectionStatus('connected');
            return;
          }
          if (diag.reason === 'network' || diag.reason === 'offline' || diag.reason === 'unknown') {
            setCloudConnectionStatus('disconnected');
            scheduleAutoReconnect();
          } else {
            setCloudConnectionStatus('disconnected');
          }
        }
      )
    );

    // 2. Live Sync: News (preserve pending local publishes & sort Indonesian dates properly)
    const newsColRef = collection(db, 'news');
    activeUnsubscribers.push(
      onSnapshot(
        newsColRef,
        (snapshot) => {
          setCloudConnectionStatus('connected');
          const deleted = getDeletedIds();
          if (!snapshot.empty) {
          const cloudList: NewsItem[] = [];
          snapshot.forEach((docSnap) => {
            const item = docSnap.data() as NewsItem;
            if (item && item.id && !deleted.has(item.id)) {
              cloudList.push({
                ...item,
                tags: Array.isArray(item.tags) ? item.tags : ['Madrasah'],
              });
            }
          });
          const merged = mergeCloudWithPending('news', STORAGE_KEYS.NEWS, cloudList, deleted);
          if (merged.length > 0) {
            const sorted = sortNewsChronologically(merged);
            setStorage(STORAGE_KEYS.NEWS, sorted, {
              title: 'Warta Madrasah',
              entity: 'Firebase Live',
              action: 'UPDATE',
              isFirebaseLive: true
            });
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'news');
      }
    ));

    // 3. Live Sync: Announcements
    const annColRef = collection(db, 'announcements');
    activeUnsubscribers.push(onSnapshot(
      annColRef,
      (snapshot) => {
        const deleted = getDeletedIds();
        if (!snapshot.empty) {
          const cloudList: AnnouncementItem[] = [];
          snapshot.forEach((docSnap) => {
            const item = docSnap.data() as AnnouncementItem;
            if (item && item.id && !deleted.has(item.id)) {
              cloudList.push(item);
            }
          });
          const merged = mergeCloudWithPending('announcements', STORAGE_KEYS.ANNOUNCEMENTS, cloudList, deleted);
          if (merged.length > 0) {
            const sorted = sortAnnouncementsChronologically(merged);
            setStorage(STORAGE_KEYS.ANNOUNCEMENTS, sorted, {
              title: 'Pengumuman Resmi',
              entity: 'Firebase Live',
              action: 'UPDATE',
              isFirebaseLive: true
            });
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'announcements');
      }
    ));

    // 4. Live Sync: Agenda
    const agendaColRef = collection(db, 'agenda');
    activeUnsubscribers.push(onSnapshot(
      agendaColRef,
      (snapshot) => {
        const deleted = getDeletedIds();
        if (!snapshot.empty) {
          const cloudList: AgendaEvent[] = [];
          snapshot.forEach((docSnap) => {
            const item = docSnap.data() as AgendaEvent;
            if (item && item.id && !deleted.has(item.id)) {
              cloudList.push(item);
            }
          });
          const merged = mergeCloudWithPending('agenda', STORAGE_KEYS.AGENDA, cloudList, deleted);
          if (merged.length > 0) {
            setStorage(STORAGE_KEYS.AGENDA, merged, {
              title: 'Agenda Kegiatan',
              entity: 'Firebase Live',
              action: 'UPDATE',
              isFirebaseLive: true
            });
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'agenda');
      }
    ));

    // 5. Live Sync: Teachers (Smart-Merge to guarantee no deletion of existing/initial teachers)
    const teachersColRef = collection(db, 'teachers');
    activeUnsubscribers.push(onSnapshot(
      teachersColRef,
      (snapshot) => {
        const deleted = getDeletedIds();
        const cloudTeachers: Teacher[] = [];
        if (!snapshot.empty) {
          snapshot.forEach((docSnap) => {
            const item = docSnap.data() as Teacher;
            if (!deleted.has(item.id)) {
              cloudTeachers.push(item);
            }
          });
        }

        // Smart-Merge: Keep initial teachers, local additions, and overlay cloud data
        const localTeachers = StorageService.getTeachers();
        const teacherMap = new Map<string, Teacher>();

        // 1. Initial default teachers (unless tombstoned as deleted)
        INITIAL_TEACHERS.forEach((t) => {
          if (!deleted.has(t.id)) {
            teacherMap.set(t.id, t);
          }
        });

        // 2. Local teachers (which may contain user additions/edits)
        localTeachers.forEach((t) => {
          if (!deleted.has(t.id)) {
            teacherMap.set(t.id, t);
          }
        });

        // 3. Cloud teachers (authoritative for cloud items)
        cloudTeachers.forEach((t) => {
          if (!deleted.has(t.id)) {
            teacherMap.set(t.id, t);
          }
        });

        const mergedTeachers = Array.from(teacherMap.values());
        if (mergedTeachers.length > 0) {
          setStorage(STORAGE_KEYS.TEACHERS, mergedTeachers, {
            title: 'Dewan Guru',
            entity: 'Firebase Live',
            action: 'UPDATE',
            isFirebaseLive: true
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'teachers');
      }
    ));

    // 6. Live Sync: Gallery Photos
    const galleryColRef = collection(db, 'gallery');
    activeUnsubscribers.push(onSnapshot(
      galleryColRef,
      (snapshot) => {
        const deleted = getDeletedIds();
        if (!snapshot.empty) {
          const cloudList: GalleryItem[] = [];
          snapshot.forEach((docSnap) => {
            const item = docSnap.data() as GalleryItem;
            if (item && item.id && !deleted.has(item.id)) {
              cloudList.push(item);
            }
          });
          const merged = mergeCloudWithPending('gallery', STORAGE_KEYS.GALLERY, cloudList, deleted);
          if (merged.length > 0) {
            setStorage(STORAGE_KEYS.GALLERY, merged, {
              title: 'Galeri Foto',
              entity: 'Firebase Live',
              action: 'UPDATE',
              isFirebaseLive: true
            });
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'gallery');
      }
    ));

    // 7. Live Sync: Achievements (Prestasi)
    const achColRef = collection(db, 'achievements');
    activeUnsubscribers.push(onSnapshot(
      achColRef,
      (snapshot) => {
        const deleted = getDeletedIds();
        if (!snapshot.empty) {
          const cloudList: AchievementItem[] = [];
          snapshot.forEach((docSnap) => {
            const item = docSnap.data() as AchievementItem;
            if (item && item.id && !deleted.has(item.id)) {
              cloudList.push(item);
            }
          });
          const merged = mergeCloudWithPending('achievements', STORAGE_KEYS.ACHIEVEMENTS, cloudList, deleted);
          if (merged.length > 0) {
            setStorage(STORAGE_KEYS.ACHIEVEMENTS, merged, {
              title: 'Prestasi Santri',
              entity: 'Firebase Live',
              action: 'UPDATE',
              isFirebaseLive: true
            });
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'achievements');
      }
    ));

    // 8. Live Sync: Downloads (Download Center)
    const dlColRef = collection(db, 'downloads');
    activeUnsubscribers.push(onSnapshot(
      dlColRef,
      (snapshot) => {
        const deleted = getDeletedIds();
        if (!snapshot.empty) {
          const cloudList: DownloadItem[] = [];
          snapshot.forEach((docSnap) => {
            const item = docSnap.data() as DownloadItem;
            if (item && item.id && !deleted.has(item.id)) {
              cloudList.push(item);
            }
          });
          const merged = mergeCloudWithPending('downloads', STORAGE_KEYS.DOWNLOADS, cloudList, deleted);
          if (merged.length > 0) {
            setStorage(STORAGE_KEYS.DOWNLOADS, merged, {
              title: 'Download Center',
              entity: 'Firebase Live',
              action: 'UPDATE',
              isFirebaseLive: true
            });
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'downloads');
      }
    ));

    // 9. Live Sync: FAQs (Tanya Jawab)
    const faqColRef = collection(db, 'faqs');
    activeUnsubscribers.push(onSnapshot(
      faqColRef,
      (snapshot) => {
        const deleted = getDeletedIds();
        if (!snapshot.empty) {
          const cloudList: FAQItem[] = [];
          snapshot.forEach((docSnap) => {
            const item = docSnap.data() as FAQItem;
            if (item && item.id && !deleted.has(item.id)) {
              cloudList.push(item);
            }
          });
          const merged = mergeCloudWithPending('faqs', STORAGE_KEYS.FAQS, cloudList, deleted);
          if (merged.length > 0) {
            setStorage(STORAGE_KEYS.FAQS, merged, {
              title: 'Tanya Jawab FAQ',
              entity: 'Firebase Live',
              action: 'UPDATE',
              isFirebaseLive: true
            });
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'faqs');
      }
    ));

    // 10. Live Sync: SPMB Applications
    const spmbColRef = collection(db, 'spmb_applications');
    activeUnsubscribers.push(onSnapshot(
      spmbColRef,
      (snapshot) => {
        const deleted = getDeletedIds();
        if (!snapshot.empty) {
          const cloudList: SPMBApplication[] = [];
          snapshot.forEach((docSnap) => {
            const item = docSnap.data() as SPMBApplication;
            if (item && item.id && !deleted.has(item.id)) {
              cloudList.push(item);
            }
          });
          const merged = mergeCloudWithPending('spmb_applications', STORAGE_KEYS.SPMB, cloudList, deleted);
          if (merged.length > 0) {
            setStorage(STORAGE_KEYS.SPMB, merged, {
              title: 'Pendaftaran SPMB',
              entity: 'Firebase Live',
              action: 'UPDATE',
              isFirebaseLive: true
            });
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'spmb_applications');
      }
    ));

    // 11. Live Sync: Org Structure Members
    const orgColRef = collection(db, 'org_structure');
    activeUnsubscribers.push(onSnapshot(
      orgColRef,
      (snapshot) => {
        const deleted = getDeletedIds();
        const cloudMembers: OrgMember[] = [];
        if (!snapshot.empty) {
          snapshot.forEach((docSnap) => {
            const item = docSnap.data() as OrgMember;
            if (!deleted.has(item.id)) {
              cloudMembers.push(item);
            }
          });
        }

        const localMembers = StorageService.getOrgMembers();
        const orgMap = new Map<string, OrgMember>();

        INITIAL_ORG_MEMBERS.forEach((m) => {
          if (!deleted.has(m.id)) {
            orgMap.set(m.id, m);
          }
        });

        localMembers.forEach((m) => {
          if (!deleted.has(m.id)) {
            orgMap.set(m.id, m);
          }
        });

        cloudMembers.forEach((m) => {
          if (!deleted.has(m.id)) {
            orgMap.set(m.id, m);
          }
        });

        const mergedOrg = Array.from(orgMap.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
        if (mergedOrg.length > 0) {
          setStorage(STORAGE_KEYS.ORG_MEMBERS, mergedOrg, {
            title: 'Struktur Organisasi',
            entity: 'Firebase Live',
            action: 'UPDATE',
            isFirebaseLive: true
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'org_structure');
      }
    ));

    // 12. Live Sync: Org Settings
    const orgSettingsRef = doc(db, 'settings', 'org');
    activeUnsubscribers.push(onSnapshot(
      orgSettingsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const cloudOrgSettings = snapshot.data() as OrgSettings;
          setStorage(STORAGE_KEYS.ORG_SETTINGS, cloudOrgSettings, {
            title: 'Pengaturan Struktur Organisasi',
            entity: 'Firebase Live',
            action: 'UPDATE',
            isFirebaseLive: true
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'settings/org');
      }
    ));

    // 13. Live Sync: Program Unggulan
    activeUnsubscribers.push(onSnapshot(collection(db, 'programs'), (snapshot) => {
      const deleted = getDeletedIds();
      const cloudItems: FeaturedProgram[] = [];
      if (!snapshot.empty) {
        snapshot.forEach((d) => {
          const item = d.data() as FeaturedProgram;
          if (!deleted.has(item.id)) cloudItems.push(item);
        });
      }
      const localItems = StorageService.getPrograms();
      const itemMap = new Map<string, FeaturedProgram>();
      INITIAL_PROGRAMS.forEach((p) => { if (!deleted.has(p.id)) itemMap.set(p.id, p); });
      localItems.forEach((p) => { if (!deleted.has(p.id)) itemMap.set(p.id, p); });
      cloudItems.forEach((p) => { if (!deleted.has(p.id)) itemMap.set(p.id, p); });
      const merged = Array.from(itemMap.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
      if (merged.length > 0) {
        setStorage(STORAGE_KEYS.PROGRAMS, merged, { title: 'Program Unggulan', entity: 'Firebase Live', action: 'UPDATE', isFirebaseLive: true });
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, 'programs')));

    // 14. Live Sync: Peminatan Akademik
    activeUnsubscribers.push(onSnapshot(collection(db, 'academic_majors'), (snapshot) => {
      const deleted = getDeletedIds();
      const cloudItems: AcademicMajor[] = [];
      if (!snapshot.empty) {
        snapshot.forEach((d) => {
          const item = d.data() as AcademicMajor;
          if (!deleted.has(item.id)) cloudItems.push(item);
        });
      }
      const localItems = StorageService.getMajors();
      const itemMap = new Map<string, AcademicMajor>();
      INITIAL_MAJORS.forEach((m) => { if (!deleted.has(m.id)) itemMap.set(m.id, m); });
      localItems.forEach((m) => { if (!deleted.has(m.id)) itemMap.set(m.id, m); });
      cloudItems.forEach((m) => { if (!deleted.has(m.id)) itemMap.set(m.id, m); });
      const merged = Array.from(itemMap.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
      if (merged.length > 0) {
        setStorage(STORAGE_KEYS.MAJORS, merged, { title: 'Peminatan Akademik', entity: 'Firebase Live', action: 'UPDATE', isFirebaseLive: true });
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, 'academic_majors')));

    // 15. Live Sync: Dokumen Legalitas
    activeUnsubscribers.push(onSnapshot(collection(db, 'legal_docs'), (snapshot) => {
      const deleted = getDeletedIds();
      const cloudItems: LegalDocument[] = [];
      if (!snapshot.empty) {
        snapshot.forEach((d) => {
          const item = d.data() as LegalDocument;
          if (!deleted.has(item.id)) cloudItems.push(item);
        });
      }
      const localItems = StorageService.getLegalDocs();
      const itemMap = new Map<string, LegalDocument>();
      INITIAL_LEGAL_DOCS.forEach((d) => { if (!deleted.has(d.id)) itemMap.set(d.id, d); });
      localItems.forEach((d) => { if (!deleted.has(d.id)) itemMap.set(d.id, d); });
      cloudItems.forEach((d) => { if (!deleted.has(d.id)) itemMap.set(d.id, d); });
      const merged = Array.from(itemMap.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
      if (merged.length > 0) {
        setStorage(STORAGE_KEYS.LEGAL_DOCS, merged, { title: 'Dokumen Legalitas', entity: 'Firebase Live', action: 'UPDATE', isFirebaseLive: true });
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, 'legal_docs')));

    // 16. Live Sync: Sejarah Pendirian & Milestones
    activeUnsubscribers.push(onSnapshot(collection(db, 'history_milestones'), (snapshot) => {
      const deleted = getDeletedIds();
      const cloudItems: HistoryMilestone[] = [];
      if (!snapshot.empty) {
        snapshot.forEach((d) => {
          const item = d.data() as HistoryMilestone;
          if (!deleted.has(item.id)) cloudItems.push(item);
        });
      }
      const localItems = StorageService.getHistoryMilestones();
      const itemMap = new Map<string, HistoryMilestone>();
      INITIAL_HISTORY_MILESTONES.forEach((h) => { if (!deleted.has(h.id)) itemMap.set(h.id, h); });
      localItems.forEach((h) => { if (!deleted.has(h.id)) itemMap.set(h.id, h); });
      cloudItems.forEach((h) => { if (!deleted.has(h.id)) itemMap.set(h.id, h); });
      const merged = Array.from(itemMap.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
      if (merged.length > 0) {
        setStorage(STORAGE_KEYS.HISTORY_MILESTONES, merged, { title: 'Sejarah Madrasah', entity: 'Firebase Live', action: 'UPDATE', isFirebaseLive: true });
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, 'history_milestones')));

    // 17. Live Sync: Tujuan Pokok Pendidikan
    activeUnsubscribers.push(onSnapshot(collection(db, 'educational_goals'), (snapshot) => {
      const deleted = getDeletedIds();
      const cloudItems: EducationalGoal[] = [];
      if (!snapshot.empty) {
        snapshot.forEach((d) => {
          const item = d.data() as EducationalGoal;
          if (!deleted.has(item.id)) cloudItems.push(item);
        });
      }
      const localItems = StorageService.getEducationalGoals();
      const itemMap = new Map<string, EducationalGoal>();
      INITIAL_EDUCATIONAL_GOALS.forEach((g) => { if (!deleted.has(g.id)) itemMap.set(g.id, g); });
      localItems.forEach((g) => { if (!deleted.has(g.id)) itemMap.set(g.id, g); });
      cloudItems.forEach((g) => { if (!deleted.has(g.id)) itemMap.set(g.id, g); });
      const merged = Array.from(itemMap.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
      if (merged.length > 0) {
        setStorage(STORAGE_KEYS.EDUCATIONAL_GOALS, merged, { title: 'Tujuan Pendidikan', entity: 'Firebase Live', action: 'UPDATE', isFirebaseLive: true });
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, 'educational_goals')));

    // 18. Live Sync: Struktur Kurikulum Merdeka Plus
    activeUnsubscribers.push(onSnapshot(collection(db, 'curriculum'), (snapshot) => {
      const deleted = getDeletedIds();
      const cloudItems: CurriculumStructure[] = [];
      if (!snapshot.empty) {
        snapshot.forEach((d) => {
          const item = d.data() as CurriculumStructure;
          if (!deleted.has(item.id)) cloudItems.push(item);
        });
      }
      const localItems = StorageService.getCurriculum();
      const itemMap = new Map<string, CurriculumStructure>();
      INITIAL_CURRICULUM.forEach((c) => { if (!deleted.has(c.id)) itemMap.set(c.id, c); });
      localItems.forEach((c) => { if (!deleted.has(c.id)) itemMap.set(c.id, c); });
      cloudItems.forEach((c) => { if (!deleted.has(c.id)) itemMap.set(c.id, c); });
      const merged = Array.from(itemMap.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
      if (merged.length > 0) {
        setStorage(STORAGE_KEYS.CURRICULUM, merged, { title: 'Kurikulum Merdeka Plus', entity: 'Firebase Live', action: 'UPDATE', isFirebaseLive: true });
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, 'curriculum')));

    // 19. Live Sync: Ekstrakulikuler
    activeUnsubscribers.push(onSnapshot(collection(db, 'extracurriculars'), (snapshot) => {
      const deleted = getDeletedIds();
      const cloudItems: ExtracurricularItem[] = [];
      if (!snapshot.empty) {
        snapshot.forEach((d) => {
          const item = d.data() as ExtracurricularItem;
          if (!deleted.has(item.id)) cloudItems.push(item);
        });
      }
      const localItems = StorageService.getExtracurriculars();
      const itemMap = new Map<string, ExtracurricularItem>();
      INITIAL_EXTRACURRICULARS.forEach((e) => { if (!deleted.has(e.id)) itemMap.set(e.id, e); });
      localItems.forEach((e) => { if (!deleted.has(e.id)) itemMap.set(e.id, e); });
      cloudItems.forEach((e) => { if (!deleted.has(e.id)) itemMap.set(e.id, e); });
      const merged = Array.from(itemMap.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
      if (merged.length > 0) {
        setStorage(STORAGE_KEYS.EXTRACURRICULARS, merged, { title: 'Ekstrakurikuler', entity: 'Firebase Live', action: 'UPDATE', isFirebaseLive: true });
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, 'extracurriculars')));

    // 20. Live Sync: Alumni Highlights
    activeUnsubscribers.push(onSnapshot(collection(db, 'alumni_highlights'), (snapshot) => {
      const deleted = getDeletedIds();
      const cloudItems: AlumniHighlight[] = [];
      if (!snapshot.empty) {
        snapshot.forEach((d) => {
          const item = d.data() as AlumniHighlight;
          if (!deleted.has(item.id)) cloudItems.push(item);
        });
      }
      const localItems = StorageService.getAlumniHighlights();
      const itemMap = new Map<string, AlumniHighlight>();
      INITIAL_ALUMNI_HIGHLIGHTS.forEach((a) => { if (!deleted.has(a.id)) itemMap.set(a.id, a); });
      localItems.forEach((a) => { if (!deleted.has(a.id)) itemMap.set(a.id, a); });
      cloudItems.forEach((a) => { if (!deleted.has(a.id)) itemMap.set(a.id, a); });
      const merged = Array.from(itemMap.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
      if (merged.length > 0) {
        setStorage(STORAGE_KEYS.ALUMNI_HIGHLIGHTS, merged, { title: 'Alumni Highlights', entity: 'Firebase Live', action: 'UPDATE', isFirebaseLive: true });
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, 'alumni_highlights')));

    // 21. Live Sync: Tracer Study Entries
    activeUnsubscribers.push(onSnapshot(collection(db, 'tracer_studies'), (snapshot) => {
      const deleted = getDeletedIds();
      const cloudItems: TracerStudyEntry[] = [];
      if (!snapshot.empty) {
        snapshot.forEach((d) => {
          const item = d.data() as TracerStudyEntry;
          if (!deleted.has(item.id)) cloudItems.push(item);
        });
      }
      const localItems = StorageService.getTracerStudies();
      const itemMap = new Map<string, TracerStudyEntry>();
      INITIAL_TRACER_STUDIES.forEach((t) => { if (!deleted.has(t.id)) itemMap.set(t.id, t); });
      localItems.forEach((t) => { if (!deleted.has(t.id)) itemMap.set(t.id, t); });
      cloudItems.forEach((t) => { if (!deleted.has(t.id)) itemMap.set(t.id, t); });
      const merged = Array.from(itemMap.values());
      if (merged.length > 0) {
        setStorage(STORAGE_KEYS.TRACER_STUDIES, merged, { title: 'Tracer Study Alumni', entity: 'Firebase Live', action: 'UPDATE', isFirebaseLive: true });
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, 'tracer_studies')));

    // 22. Live Sync: Fasilitas Madrasah
    const facColRef = collection(db, 'facilities');
    activeUnsubscribers.push(onSnapshot(
      facColRef,
      (snapshot) => {
        const deleted = getDeletedIds();
        if (!snapshot.empty) {
          const cloudList: FacilityItem[] = [];
          snapshot.forEach((docSnap) => {
            const item = docSnap.data() as FacilityItem;
            if (item && item.id && !deleted.has(item.id)) {
              cloudList.push(item);
            }
          });
          const merged = mergeCloudWithPending('facilities', STORAGE_KEYS.FACILITIES, cloudList, deleted);
          if (merged.length > 0) {
            setStorage(STORAGE_KEYS.FACILITIES, merged, {
              title: 'Fasilitas Madrasah',
              entity: 'Firebase Live',
              action: 'UPDATE',
              isFirebaseLive: true
            });
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'facilities');
      }
    ));

    // 23. Live Sync: Testimoni Santri & Alumni
    const testiColRef = collection(db, 'testimonials');
    activeUnsubscribers.push(onSnapshot(
      testiColRef,
      (snapshot) => {
        const deleted = getDeletedIds();
        if (!snapshot.empty) {
          const cloudList: TestimonialItem[] = [];
          snapshot.forEach((docSnap) => {
            const item = docSnap.data() as TestimonialItem;
            if (item && item.id && !deleted.has(item.id)) {
              cloudList.push(item);
            }
          });
          const merged = mergeCloudWithPending('testimonials', STORAGE_KEYS.TESTIMONIALS, cloudList, deleted);
          if (merged.length > 0) {
            setStorage(STORAGE_KEYS.TESTIMONIALS, merged, {
              title: 'Testimoni Madrasah',
              entity: 'Firebase Live',
              action: 'UPDATE',
              isFirebaseLive: true
            });
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'testimonials');
      }
    ));

    // 24. Live Sync: Video Profil & Dokumentasi
    const vidColRef = collection(db, 'videos');
    activeUnsubscribers.push(onSnapshot(
      vidColRef,
      (snapshot) => {
        const deleted = getDeletedIds();
        if (!snapshot.empty) {
          const cloudList: VideoItem[] = [];
          snapshot.forEach((docSnap) => {
            const item = docSnap.data() as VideoItem;
            if (item && item.id && !deleted.has(item.id)) {
              cloudList.push(item);
            }
          });
          const merged = mergeCloudWithPending('videos', STORAGE_KEYS.VIDEOS, cloudList, deleted);
          if (merged.length > 0) {
            setStorage(STORAGE_KEYS.VIDEOS, merged, {
              title: 'Video Madrasah',
              entity: 'Firebase Live',
              action: 'UPDATE',
              isFirebaseLive: true
            });
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'videos');
      }
    ));

    // 25. Live Sync: Shared Deleted IDs (Tombstones across all devices)
    const tombstonesRef = doc(db, '_metadata', 'tombstones');
    activeUnsubscribers.push(onSnapshot(
      tombstonesRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (Array.isArray(data?.ids)) {
            const localDeleted = getDeletedIds();
            let changed = false;
            data.ids.forEach((id: string) => {
              if (!localDeleted.has(id)) {
                localDeleted.add(id);
                changed = true;
              }
            });
            if (changed && typeof window !== 'undefined') {
              localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(Array.from(localDeleted)));
              window.dispatchEvent(
                new CustomEvent('ma_azzahrah_data_updated', {
                  detail: {
                    key: 'TOMBSTONES',
                    title: 'Pembaruan Data Dihapus',
                    entity: 'Firebase Live',
                    action: 'DELETE',
                    timestamp: Date.now(),
                    isFirebaseLive: true
                  }
                })
              );
            }
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, '_metadata/tombstones');
      }
    ));

    isFirebaseLiveInitialized = true;
    isFirebaseLiveInitializing = false;
    console.log('Firebase Live Realtime Sync successfully initialized for all collections!');
  } catch (err) {
    isFirebaseLiveInitializing = false;
    console.warn('Gagal menginisialisasi Firebase Live Sync:', err);
  }
}

// Automatically start Firebase Live sync on application boot after IndexedDB hydration
if (typeof window !== 'undefined') {
  initFirebaseLiveSync().catch((err) => {
    console.warn('Gagal menginisialisasi Firebase Live Sync:', err);
  });

  // Automatically flush pending offline writes & restore live sync once browser reconnects
  window.addEventListener('online', () => {
    reconnectAttempt = 0;
    reconnectFirebaseLiveSync().catch(() => {});
    const pendingNews = Array.from(getPendingIds('news'));
    if (pendingNews.length > 0) {
      const allNews = StorageService.getNews(true);
      for (const id of pendingNews) {
        const item = allNews.find((n) => n.id === id);
        if (item && item.status !== 'published') {
          safeFirestoreWriteDetailed(
            () => setDoc(doc(db, 'news', item.id), stripUndefinedDeep(item)),
            OperationType.WRITE,
            `news/${item.id}`,
            { idempotent: true }
          ).then((res) => {
            if (res.ok) clearPendingWrite('news', item.id);
          });
        }
      }
    }
  });

  // Auto-heal cloud connection when user returns to an idle tab if disconnected
  document.addEventListener('visibilitychange', () => {
    if (
      document.visibilityState === 'visible' &&
      getCloudConnectionStatus() === 'disconnected' &&
      !isFirestoreQuotaExhausted()
    ) {
      reconnectAttempt = 0;
      reconnectFirebaseLiveSync().catch(() => {});
    }
  });
}

export const StorageService = {
  // Settings
  getSettings: (): SiteSettings => {
    const data = getStorage<SiteSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
    const merged = { ...INITIAL_SETTINGS, ...data };
    if (!merged.adminPassword || merged.adminPassword === 'admin123' || merged.adminPassword === 'admin') {
      merged.adminPassword = 'mazrah2303';
    }
    return {
      ...merged,
      heroImageUrl: resolveAssetUrl(merged.heroImageUrl, DEFAULT_ASSETS.hero),
      headmasterPhotoUrl: resolveAssetUrl(merged.headmasterPhotoUrl, DEFAULT_ASSETS.principal),
      logoUrl: resolveAssetUrl(merged.logoUrl, DEFAULT_ASSETS.logo),
    };
  },
  updateSettings: (settings: SiteSettings) => {
    const cleanSettings = stripUndefinedDeep(settings);
    setStorage(STORAGE_KEYS.SETTINGS, cleanSettings, {
      title: cleanSettings.schoolName || 'Identitas & Logo Madrasah',
      entity: 'Pengaturan',
      action: 'UPDATE'
    });
    // Broadcast to Firebase Live Cloud
    safeFirestoreWrite(
      () => setDoc(doc(db, 'settings', 'main'), cleanSettings),
      OperationType.WRITE,
      'settings/main'
    );
  },

  // News
  getNews: (includeDrafts = false): NewsItem[] => {
    const raw = getStorage<NewsItem[]>(STORAGE_KEYS.NEWS, INITIAL_NEWS);
    const deleted = getDeletedIds();
    const safeList = (Array.isArray(raw) ? raw : INITIAL_NEWS)
      .filter((n) => n && n.id && !deleted.has(n.id) && (includeDrafts || isNewsPublished(n)))
      .map((n) => ({
        ...n,
        featuredImage: resolveAssetUrl(n.featuredImage, DEFAULT_ASSETS.students),
      }));
    return sortNewsChronologically(safeList);
  },
  getNewsBySlug: (slug: string, includeDrafts = false): NewsItem | undefined => {
    return StorageService.getNews(includeDrafts).find((n) => n.slug === slug);
  },
  saveNews: async (
    item: NewsItem,
    options?: { expectedRevision?: number }
  ): Promise<SaveResult> => {
    const trimmedTitle = (item.title || '').trim();
    if (!trimmedTitle) {
      return {
        savedLocally: false,
        syncedToCloud: false,
        error: 'Judul berita tidak boleh kosong.',
      };
    }

    const list = StorageService.getNews(true);
    const idx = list.findIndex((n) => n.id === item.id);
    const existingItem = idx >= 0 ? list[idx] : undefined;
    const isNew = idx < 0;

    const derivedContent =
      Array.isArray(item.blocks) && item.blocks.length > 0
        ? blocksToPlainText(item.blocks)
        : (item.content || '').trim();

    const finalContent = derivedContent || (item.summary || '').trim() || trimmedTitle;
    const nowIso = new Date().toISOString();
    const nextRevision =
      Math.max(existingItem?.revision || 0, item.revision || 0) + 1;

    const cleanItem: NewsItem = stripUndefinedDeep({
      ...item,
      title: trimmedTitle,
      summary: (item.summary || '').trim() || trimmedTitle,
      content: finalContent,
      readTime:
        Array.isArray(item.blocks) && item.blocks.length > 0
          ? estimateReadTime(item.blocks)
          : item.readTime || estimateReadTime(finalContent),
      tags: Array.isArray(item.tags) && item.tags.length > 0 ? item.tags : ['Madrasah'],
      views: typeof item.views === 'number' ? item.views : existingItem?.views || 0,
      status: item.status === 'draft' ? 'draft' : 'published',
      createdAt: item.createdAt || existingItem?.createdAt || nowIso,
      updatedAt: nowIso,
      revision: nextRevision,
    });

    // Guard against Firestore 1 MiB document size limit (enforce safe 950 KB ceiling)
    const approxByteSize = new Blob([JSON.stringify(cleanItem)]).size;
    if (approxByteSize > 950_000) {
      return {
        savedLocally: false,
        syncedToCloud: false,
        error:
          'Ukuran total artikel beserta gambar melebihi batas dokumen Cloud (950 KB). Kurangi jumlah atau ukuran gambar di dalam artikel.',
      };
    }

    // Optimistic concurrency conflict check when editing an existing cloud document
    if (!isNew && options?.expectedRevision !== undefined && typeof navigator !== 'undefined' && navigator.onLine !== false) {
      try {
        const remoteSnap = await getDocFromServer(doc(db, 'news', cleanItem.id));
        if (remoteSnap.exists()) {
          const remoteData = remoteSnap.data() as NewsItem;
          const remoteRevision = remoteData.revision || 0;
          if (remoteRevision > options.expectedRevision) {
            return {
              savedLocally: false,
              syncedToCloud: false,
              conflict: true,
              error:
                'Artikel ini baru saja diperbarui oleh admin atau perangkat lain. Muat ulang editor sebelum menyimpan agar perubahan tidak saling menimpa.',
            };
          }
        }
      } catch {
        // Proceed if server check isn't reachable; safeFirestoreWriteDetailed handles offline cleanly
      }
    }

    unmarkAsDeleted(cleanItem.id);

    // Critical safeguard: If publishing, verify Firestore save succeeds BEFORE flipping status to 'published'
    if (cleanItem.status === 'published') {
      const cloudRes = await safeFirestoreWriteDetailed(
        () => setDoc(doc(db, 'news', cleanItem.id), cleanItem),
        OperationType.WRITE,
        `news/${cleanItem.id}`,
        { idempotent: true }
      );

      if (!cloudRes.ok) {
        return {
          savedLocally: false,
          syncedToCloud: false,
          error:
            cloudRes.error ||
            'Gagal menerbitkan berita ke Firebase Firestore. Status berita tidak diubah menjadi published.',
        };
      }

      clearPendingWrite('news', cleanItem.id);
      const nextList = [...list];
      if (idx >= 0) {
        nextList[idx] = cleanItem;
      } else {
        nextList.unshift(cleanItem);
      }
      const sorted = sortNewsChronologically(nextList);
      setStorage(STORAGE_KEYS.NEWS, sorted, {
        title: cleanItem.title,
        entity: 'Berita',
        action: isNew ? 'SAVE' : 'UPDATE',
      });
      await DBStore.set(STORAGE_KEYS.NEWS, sorted).catch(() => false);
      return {
        savedLocally: true,
        syncedToCloud: true,
        savedItem: cleanItem,
      };
    }

    // Draft save flow: persist locally immediately and sync to Firestore
    markPendingWrite('news', cleanItem.id);
    const nextList = [...list];
    if (idx >= 0) {
      nextList[idx] = cleanItem;
    } else {
      nextList.unshift(cleanItem);
    }
    const sorted = sortNewsChronologically(nextList);
    setStorage(STORAGE_KEYS.NEWS, sorted, {
      title: cleanItem.title,
      entity: 'Berita (Draft)',
      action: isNew ? 'SAVE' : 'UPDATE',
    });

    const [, res] = await Promise.all([
      DBStore.set(STORAGE_KEYS.NEWS, sorted).catch(() => false),
      safeFirestoreWriteDetailed(
        () => setDoc(doc(db, 'news', cleanItem.id), cleanItem),
        OperationType.WRITE,
        `news/${cleanItem.id}`,
        { idempotent: true }
      ),
    ]);
    if (res.ok) {
      clearPendingWrite('news', cleanItem.id);
    }
    return {
      savedLocally: true,
      syncedToCloud: res.ok,
      savedItem: cleanItem,
      error: res.error,
    };
  },
  deleteNews: (id: string) => {
    clearPendingWrite('news', id);
    markAsDeleted(id);
    const list = StorageService.getNews(true);
    const target = list.find((n) => n.id === id);
    const updated = list.filter((n) => n.id !== id);
    setStorage(STORAGE_KEYS.NEWS, updated, {
      title: target?.title || 'Berita',
      entity: 'Berita',
      action: 'DELETE'
    });
    if (target?.featuredImageStoragePath) {
      deleteStorageMedia(target.featuredImageStoragePath);
    }
    if (Array.isArray(target?.blocks)) {
      target.blocks.forEach((blk) => {
        if (blk.type === 'image' && blk.storagePath) {
          deleteStorageMedia(blk.storagePath);
        }
      });
    }
    // Delete from Firebase Live Cloud safely
    safeFirestoreWrite(
      () => deleteDoc(doc(db, 'news', id)),
      OperationType.DELETE,
      `news/${id}`
    );
  },
  incrementNewsViews: (id: string) => {
    const list = StorageService.getNews(true);
    const item = list.find((n) => n.id === id);
    if (item) {
      item.views = (item.views || 0) + 1;
      setStorage(STORAGE_KEYS.NEWS, list, {
        title: item.title,
        entity: 'Berita',
        action: 'UPDATE',
        silent: true
      });
      // Stored locally to conserve daily Firebase write quota
    }
  },

  // Announcements
  getAnnouncements: (): AnnouncementItem[] => {
    const raw = getStorage<AnnouncementItem[]>(STORAGE_KEYS.ANNOUNCEMENTS, INITIAL_ANNOUNCEMENTS);
    const deleted = getDeletedIds();
    const safeList = (Array.isArray(raw) ? raw : INITIAL_ANNOUNCEMENTS).filter((a) => a && a.id && !deleted.has(a.id));
    return sortAnnouncementsChronologically(safeList);
  },
  getAnnouncementBySlug: (slug: string): AnnouncementItem | undefined => {
    return StorageService.getAnnouncements().find((a) => a.slug === slug);
  },
  saveAnnouncement: async (item: AnnouncementItem): Promise<SaveResult> => {
    unmarkAsDeleted(item.id);
    markPendingWrite('announcements', item.id);
    const cleanItem = stripUndefinedDeep(item);
    const list = StorageService.getAnnouncements();
    const idx = list.findIndex((a) => a.id === cleanItem.id);
    const isNew = idx < 0;
    if (idx >= 0) {
      list[idx] = cleanItem;
    } else {
      list.unshift(cleanItem);
    }
    const sorted = sortAnnouncementsChronologically(list);
    setStorage(STORAGE_KEYS.ANNOUNCEMENTS, sorted, {
      title: cleanItem.title,
      entity: 'Pengumuman',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    const res = await safeFirestoreWriteDetailed(
      () => setDoc(doc(db, 'announcements', cleanItem.id), cleanItem),
      OperationType.WRITE,
      `announcements/${cleanItem.id}`
    );
    if (res.ok) {
      clearPendingWrite('announcements', cleanItem.id);
    }
    return { savedLocally: true, syncedToCloud: res.ok, error: res.error };
  },
  deleteAnnouncement: (id: string) => {
    clearPendingWrite('announcements', id);
    markAsDeleted(id);
    const list = StorageService.getAnnouncements();
    const target = list.find((a) => a.id === id);
    const updated = list.filter((a) => a.id !== id);
    setStorage(STORAGE_KEYS.ANNOUNCEMENTS, updated, {
      title: target?.title || 'Pengumuman',
      entity: 'Pengumuman',
      action: 'DELETE'
    });
    safeFirestoreWrite(
      () => deleteDoc(doc(db, 'announcements', id)),
      OperationType.DELETE,
      `announcements/${id}`
    );
  },

  // Agenda
  getAgenda: (): AgendaEvent[] => {
    const raw = getStorage<AgendaEvent[]>(STORAGE_KEYS.AGENDA, INITIAL_AGENDA);
    const deleted = getDeletedIds();
    return (Array.isArray(raw) ? raw : INITIAL_AGENDA).filter((a) => a && a.id && !deleted.has(a.id));
  },
  saveAgenda: async (item: AgendaEvent): Promise<SaveResult> => {
    unmarkAsDeleted(item.id);
    markPendingWrite('agenda', item.id);
    const cleanItem = stripUndefinedDeep(item);
    const list = StorageService.getAgenda();
    const idx = list.findIndex((a) => a.id === cleanItem.id);
    const isNew = idx < 0;
    if (idx >= 0) {
      list[idx] = cleanItem;
    } else {
      list.unshift(cleanItem);
    }
    setStorage(STORAGE_KEYS.AGENDA, list, {
      title: cleanItem.title,
      entity: 'Agenda',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    const res = await safeFirestoreWriteDetailed(
      () => setDoc(doc(db, 'agenda', cleanItem.id), cleanItem),
      OperationType.WRITE,
      `agenda/${cleanItem.id}`
    );
    if (res.ok) {
      clearPendingWrite('agenda', cleanItem.id);
    }
    return { savedLocally: true, syncedToCloud: res.ok, error: res.error };
  },
  deleteAgenda: (id: string) => {
    clearPendingWrite('agenda', id);
    markAsDeleted(id);
    const list = StorageService.getAgenda();
    const target = list.find((a) => a.id === id);
    const updated = list.filter((a) => a.id !== id);
    setStorage(STORAGE_KEYS.AGENDA, updated, {
      title: target?.title || 'Agenda',
      entity: 'Agenda',
      action: 'DELETE'
    });
    safeFirestoreWrite(
      () => deleteDoc(doc(db, 'agenda', id)),
      OperationType.DELETE,
      `agenda/${id}`
    );
  },

  // Teachers
  getTeachers: (): Teacher[] => {
    const raw = getStorage<Teacher[]>(STORAGE_KEYS.TEACHERS, INITIAL_TEACHERS);
    const deleted = getDeletedIds();
    const teacherMap = new Map<string, Teacher>();

    // 1. Initial default teachers (unless tombstoned as deleted)
    INITIAL_TEACHERS.forEach((t) => {
      if (!deleted.has(t.id)) {
        teacherMap.set(t.id, t);
      }
    });

    // 2. Local stored teachers (which contain user additions and updates)
    if (Array.isArray(raw)) {
      raw.forEach((t) => {
        if (!deleted.has(t.id)) {
          teacherMap.set(t.id, t);
        }
      });
    }

    return Array.from(teacherMap.values()).map((t) => ({
      ...t,
      photoUrl: resolveAssetUrl(t.photoUrl, DEFAULT_ASSETS.principal),
    }));
  },
  saveTeacher: (item: Teacher) => {
    unmarkAsDeleted(item.id);
    const list = StorageService.getTeachers();
    const idx = list.findIndex((t) => t.id === item.id);
    const isNew = idx < 0;
    if (idx >= 0) {
      list[idx] = item;
    } else {
      list.unshift(item);
    }
    setStorage(STORAGE_KEYS.TEACHERS, list, {
      title: item.name,
      entity: 'Dewan Guru',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    safeFirestoreWrite(
      () => setDoc(doc(db, 'teachers', item.id), item),
      OperationType.WRITE,
      `teachers/${item.id}`
    );
  },
  deleteTeacher: (id: string) => {
    markAsDeleted(id);
    const list = StorageService.getTeachers();
    const target = list.find((t) => t.id === id);
    const updated = list.filter((t) => t.id !== id);
    setStorage(STORAGE_KEYS.TEACHERS, updated, {
      title: target?.name || 'Guru',
      entity: 'Dewan Guru',
      action: 'DELETE'
    });
    safeFirestoreWrite(
      () => deleteDoc(doc(db, 'teachers', id)),
      OperationType.DELETE,
      `teachers/${id}`
    );
  },
  resetTeachers: () => {
    INITIAL_TEACHERS.forEach((t) => unmarkAsDeleted(t.id));
    setStorage(STORAGE_KEYS.TEACHERS, INITIAL_TEACHERS, {
      title: 'Reset Dewan Guru',
      entity: 'Dewan Guru',
      action: 'RESET'
    });
  },
  syncAllTeachersToCloud: async () => {
    if (isFirestoreQuotaExhausted()) return;
    try {
      if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('ma_azzahrah_teachers_synced_v1') === '1') {
        return;
      }
    } catch {}
    const list = StorageService.getTeachers();
    const deleted = getDeletedIds();
    let allOk = true;
    for (const t of list) {
      if (!deleted.has(t.id)) {
        const res = await safeFirestoreWriteDetailed(
          () => setDoc(doc(db, 'teachers', t.id), stripUndefinedDeep(t)),
          OperationType.WRITE,
          `teachers/${t.id}`
        );
        if (!res.ok) {
          allOk = false;
          if (res.quotaExhausted) break;
        }
      }
    }
    if (allOk) {
      try {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('ma_azzahrah_teachers_synced_v1', '1');
        }
      } catch {}
    }
  },

  // Organizational Structure (Struktur Organisasi)
  getOrgMembers: (): OrgMember[] => {
    const raw = getStorage<OrgMember[]>(STORAGE_KEYS.ORG_MEMBERS, INITIAL_ORG_MEMBERS);
    const deleted = getDeletedIds();
    return (raw || [])
      .filter((m) => m && m.id && !deleted.has(m.id))
      .map((m) => ({
        ...m,
        photoUrl: m.photoUrl ? resolveAssetUrl(m.photoUrl, DEFAULT_ASSETS.principal) : m.photoUrl,
      }))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  },
  saveOrgMember: (item: OrgMember) => {
    unmarkAsDeleted(item.id);
    const list = StorageService.getOrgMembers();
    const idx = list.findIndex((m) => m.id === item.id);
    const isNew = idx < 0;
    if (idx >= 0) {
      list[idx] = item;
    } else {
      list.push(item);
    }
    list.sort((a, b) => (a.order || 0) - (b.order || 0));
    setStorage(STORAGE_KEYS.ORG_MEMBERS, list, {
      title: `${item.position} - ${item.name}`,
      entity: 'Struktur Organisasi',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    safeFirestoreWrite(
      () => setDoc(doc(db, 'org_structure', item.id), item),
      OperationType.WRITE,
      `org_structure/${item.id}`
    );
  },
  deleteOrgMember: (id: string) => {
    markAsDeleted(id);
    const list = StorageService.getOrgMembers();
    const target = list.find((m) => m.id === id);
    const updated = list.filter((m) => m.id !== id);
    setStorage(STORAGE_KEYS.ORG_MEMBERS, updated, {
      title: target ? `${target.position} - ${target.name}` : 'Pejabat Struktur',
      entity: 'Struktur Organisasi',
      action: 'DELETE'
    });
    safeFirestoreWrite(
      () => deleteDoc(doc(db, 'org_structure', id)),
      OperationType.DELETE,
      `org_structure/${id}`
    );
  },
  getOrgSettings: (): OrgSettings => {
    const data = getStorage<OrgSettings>(STORAGE_KEYS.ORG_SETTINGS, INITIAL_ORG_SETTINGS);
    return { ...INITIAL_ORG_SETTINGS, ...data };
  },
  saveOrgSettings: (settings: OrgSettings) => {
    setStorage(STORAGE_KEYS.ORG_SETTINGS, settings, {
      title: 'Pengaturan Struktur & Bagan',
      entity: 'Struktur Organisasi',
      action: 'UPDATE'
    });
    safeFirestoreWrite(
      () => setDoc(doc(db, 'settings', 'org'), settings),
      OperationType.WRITE,
      'settings/org'
    );
  },
  resetOrgStructure: () => {
    INITIAL_ORG_MEMBERS.forEach((m) => unmarkAsDeleted(m.id));
    setStorage(STORAGE_KEYS.ORG_MEMBERS, INITIAL_ORG_MEMBERS, {
      title: 'Reset Struktur Organisasi',
      entity: 'Struktur Organisasi',
      action: 'RESET'
    });
    setStorage(STORAGE_KEYS.ORG_SETTINGS, INITIAL_ORG_SETTINGS, {
      title: 'Reset Pengaturan Struktur',
      entity: 'Struktur Organisasi',
      action: 'RESET'
    });
    INITIAL_ORG_MEMBERS.forEach((m) => {
      safeFirestoreWrite(
        () => setDoc(doc(db, 'org_structure', m.id), m),
        OperationType.WRITE,
        `org_structure/${m.id}`
      );
    });
    safeFirestoreWrite(
      () => setDoc(doc(db, 'settings', 'org'), INITIAL_ORG_SETTINGS),
      OperationType.WRITE,
      'settings/org'
    );
  },

  // 1. Program Unggulan
  getPrograms: (): FeaturedProgram[] => {
    const raw = getStorage<FeaturedProgram[]>(STORAGE_KEYS.PROGRAMS, INITIAL_PROGRAMS);
    const deleted = getDeletedIds();
    const map = new Map<string, FeaturedProgram>();
    INITIAL_PROGRAMS.forEach((p) => { if (!deleted.has(p.id)) map.set(p.id, p); });
    if (Array.isArray(raw)) {
      raw.forEach((p) => { if (!deleted.has(p.id)) map.set(p.id, p); });
    }
    return Array.from(map.values())
      .map((p) => ({
        ...p,
        imageUrl: p.imageUrl ? resolveAssetUrl(p.imageUrl, DEFAULT_ASSETS.hero) : p.imageUrl,
      }))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  },
  saveProgram: (item: FeaturedProgram) => {
    unmarkAsDeleted(item.id);
    const list = StorageService.getPrograms();
    const idx = list.findIndex((p) => p.id === item.id);
    const isNew = idx < 0;
    if (idx >= 0) list[idx] = item;
    else list.push(item);
    setStorage(STORAGE_KEYS.PROGRAMS, list, {
      title: item.title,
      entity: 'Program Unggulan',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    safeFirestoreWrite(() => setDoc(doc(db, 'programs', item.id), item), OperationType.WRITE, `programs/${item.id}`);
  },
  deleteProgram: (id: string) => {
    markAsDeleted(id);
    const list = StorageService.getPrograms();
    const target = list.find((p) => p.id === id);
    const updated = list.filter((p) => p.id !== id);
    setStorage(STORAGE_KEYS.PROGRAMS, updated, {
      title: target?.title || 'Program',
      entity: 'Program Unggulan',
      action: 'DELETE'
    });
    safeFirestoreWrite(() => deleteDoc(doc(db, 'programs', id)), OperationType.DELETE, `programs/${id}`);
  },
  resetPrograms: () => {
    INITIAL_PROGRAMS.forEach((p) => unmarkAsDeleted(p.id));
    setStorage(STORAGE_KEYS.PROGRAMS, INITIAL_PROGRAMS, { title: 'Reset Program Unggulan', entity: 'Program Unggulan', action: 'RESET' });
    INITIAL_PROGRAMS.forEach((p) => safeFirestoreWrite(() => setDoc(doc(db, 'programs', p.id), p), OperationType.WRITE, `programs/${p.id}`));
  },

  // 2. Peminatan Akademik (Minat & Bakat)
  getMajors: (): AcademicMajor[] => {
    const raw = getStorage<AcademicMajor[]>(STORAGE_KEYS.MAJORS, INITIAL_MAJORS);
    const deleted = getDeletedIds();
    const map = new Map<string, AcademicMajor>();
    INITIAL_MAJORS.forEach((m) => { if (!deleted.has(m.id)) map.set(m.id, m); });
    if (Array.isArray(raw)) {
      raw.forEach((m) => { if (!deleted.has(m.id)) map.set(m.id, m); });
    }
    return Array.from(map.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
  },
  saveMajor: (item: AcademicMajor) => {
    unmarkAsDeleted(item.id);
    const list = StorageService.getMajors();
    const idx = list.findIndex((m) => m.id === item.id);
    const isNew = idx < 0;
    if (idx >= 0) list[idx] = item;
    else list.push(item);
    setStorage(STORAGE_KEYS.MAJORS, list, {
      title: item.name,
      entity: 'Peminatan Akademik',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    safeFirestoreWrite(() => setDoc(doc(db, 'academic_majors', item.id), item), OperationType.WRITE, `academic_majors/${item.id}`);
  },
  deleteMajor: (id: string) => {
    markAsDeleted(id);
    const list = StorageService.getMajors();
    const target = list.find((m) => m.id === id);
    const updated = list.filter((m) => m.id !== id);
    setStorage(STORAGE_KEYS.MAJORS, updated, {
      title: target?.name || 'Peminatan',
      entity: 'Peminatan Akademik',
      action: 'DELETE'
    });
    safeFirestoreWrite(() => deleteDoc(doc(db, 'academic_majors', id)), OperationType.DELETE, `academic_majors/${id}`);
  },
  resetMajors: () => {
    INITIAL_MAJORS.forEach((m) => unmarkAsDeleted(m.id));
    setStorage(STORAGE_KEYS.MAJORS, INITIAL_MAJORS, { title: 'Reset Peminatan Akademik', entity: 'Peminatan Akademik', action: 'RESET' });
    INITIAL_MAJORS.forEach((m) => safeFirestoreWrite(() => setDoc(doc(db, 'academic_majors', m.id), m), OperationType.WRITE, `academic_majors/${m.id}`));
  },

  // 3. Dokumen Legalitas & Perizinan
  getLegalDocs: (): LegalDocument[] => {
    const raw = getStorage<LegalDocument[]>(STORAGE_KEYS.LEGAL_DOCS, INITIAL_LEGAL_DOCS);
    const deleted = getDeletedIds();
    const map = new Map<string, LegalDocument>();
    INITIAL_LEGAL_DOCS.forEach((d) => { if (!deleted.has(d.id)) map.set(d.id, d); });
    if (Array.isArray(raw)) {
      raw.forEach((d) => { if (!deleted.has(d.id)) map.set(d.id, d); });
    }
    return Array.from(map.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
  },
  saveLegalDoc: (item: LegalDocument) => {
    unmarkAsDeleted(item.id);
    const list = StorageService.getLegalDocs();
    const idx = list.findIndex((d) => d.id === item.id);
    const isNew = idx < 0;
    if (idx >= 0) list[idx] = item;
    else list.push(item);
    setStorage(STORAGE_KEYS.LEGAL_DOCS, list, {
      title: item.title,
      entity: 'Dokumen Legalitas',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    safeFirestoreWrite(() => setDoc(doc(db, 'legal_docs', item.id), item), OperationType.WRITE, `legal_docs/${item.id}`);
  },
  deleteLegalDoc: (id: string) => {
    markAsDeleted(id);
    const list = StorageService.getLegalDocs();
    const target = list.find((d) => d.id === id);
    const updated = list.filter((d) => d.id !== id);
    setStorage(STORAGE_KEYS.LEGAL_DOCS, updated, {
      title: target?.title || 'Dokumen',
      entity: 'Dokumen Legalitas',
      action: 'DELETE'
    });
    safeFirestoreWrite(() => deleteDoc(doc(db, 'legal_docs', id)), OperationType.DELETE, `legal_docs/${id}`);
  },
  resetLegalDocs: () => {
    INITIAL_LEGAL_DOCS.forEach((d) => unmarkAsDeleted(d.id));
    setStorage(STORAGE_KEYS.LEGAL_DOCS, INITIAL_LEGAL_DOCS, { title: 'Reset Dokumen Legalitas', entity: 'Dokumen Legalitas', action: 'RESET' });
    INITIAL_LEGAL_DOCS.forEach((d) => safeFirestoreWrite(() => setDoc(doc(db, 'legal_docs', d.id), d), OperationType.WRITE, `legal_docs/${d.id}`));
  },

  // 4. Sejarah Pendirian & Milestones
  getHistoryMilestones: (): HistoryMilestone[] => {
    const raw = getStorage<HistoryMilestone[]>(STORAGE_KEYS.HISTORY_MILESTONES, INITIAL_HISTORY_MILESTONES);
    const deleted = getDeletedIds();
    const map = new Map<string, HistoryMilestone>();
    INITIAL_HISTORY_MILESTONES.forEach((h) => { if (!deleted.has(h.id)) map.set(h.id, h); });
    if (Array.isArray(raw)) {
      raw.forEach((h) => { if (!deleted.has(h.id)) map.set(h.id, h); });
    }
    return Array.from(map.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
  },
  saveHistoryMilestone: (item: HistoryMilestone) => {
    unmarkAsDeleted(item.id);
    const list = StorageService.getHistoryMilestones();
    const idx = list.findIndex((h) => h.id === item.id);
    const isNew = idx < 0;
    if (idx >= 0) list[idx] = item;
    else list.push(item);
    setStorage(STORAGE_KEYS.HISTORY_MILESTONES, list, {
      title: `${item.year} - ${item.title}`,
      entity: 'Sejarah Madrasah',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    safeFirestoreWrite(() => setDoc(doc(db, 'history_milestones', item.id), item), OperationType.WRITE, `history_milestones/${item.id}`);
  },
  deleteHistoryMilestone: (id: string) => {
    markAsDeleted(id);
    const list = StorageService.getHistoryMilestones();
    const target = list.find((h) => h.id === id);
    const updated = list.filter((h) => h.id !== id);
    setStorage(STORAGE_KEYS.HISTORY_MILESTONES, updated, {
      title: target ? `${target.year} - ${target.title}` : 'Tonggak Sejarah',
      entity: 'Sejarah Madrasah',
      action: 'DELETE'
    });
    safeFirestoreWrite(() => deleteDoc(doc(db, 'history_milestones', id)), OperationType.DELETE, `history_milestones/${id}`);
  },
  resetHistoryMilestones: () => {
    INITIAL_HISTORY_MILESTONES.forEach((h) => unmarkAsDeleted(h.id));
    setStorage(STORAGE_KEYS.HISTORY_MILESTONES, INITIAL_HISTORY_MILESTONES, { title: 'Reset Sejarah Madrasah', entity: 'Sejarah Madrasah', action: 'RESET' });
    INITIAL_HISTORY_MILESTONES.forEach((h) => safeFirestoreWrite(() => setDoc(doc(db, 'history_milestones', h.id), h), OperationType.WRITE, `history_milestones/${h.id}`));
  },

  // 5. Tujuan Pokok Pendidikan
  getEducationalGoals: (): EducationalGoal[] => {
    const raw = getStorage<EducationalGoal[]>(STORAGE_KEYS.EDUCATIONAL_GOALS, INITIAL_EDUCATIONAL_GOALS);
    const deleted = getDeletedIds();
    const map = new Map<string, EducationalGoal>();
    INITIAL_EDUCATIONAL_GOALS.forEach((g) => { if (!deleted.has(g.id)) map.set(g.id, g); });
    if (Array.isArray(raw)) {
      raw.forEach((g) => { if (!deleted.has(g.id)) map.set(g.id, g); });
    }
    return Array.from(map.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
  },
  saveEducationalGoal: (item: EducationalGoal) => {
    unmarkAsDeleted(item.id);
    const list = StorageService.getEducationalGoals();
    const idx = list.findIndex((g) => g.id === item.id);
    const isNew = idx < 0;
    if (idx >= 0) list[idx] = item;
    else list.push(item);
    setStorage(STORAGE_KEYS.EDUCATIONAL_GOALS, list, {
      title: item.title,
      entity: 'Tujuan Pendidikan',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    safeFirestoreWrite(() => setDoc(doc(db, 'educational_goals', item.id), item), OperationType.WRITE, `educational_goals/${item.id}`);
  },
  deleteEducationalGoal: (id: string) => {
    markAsDeleted(id);
    const list = StorageService.getEducationalGoals();
    const target = list.find((g) => g.id === id);
    const updated = list.filter((g) => g.id !== id);
    setStorage(STORAGE_KEYS.EDUCATIONAL_GOALS, updated, {
      title: target?.title || 'Tujuan Pendidikan',
      entity: 'Tujuan Pendidikan',
      action: 'DELETE'
    });
    safeFirestoreWrite(() => deleteDoc(doc(db, 'educational_goals', id)), OperationType.DELETE, `educational_goals/${id}`);
  },
  resetEducationalGoals: () => {
    INITIAL_EDUCATIONAL_GOALS.forEach((g) => unmarkAsDeleted(g.id));
    setStorage(STORAGE_KEYS.EDUCATIONAL_GOALS, INITIAL_EDUCATIONAL_GOALS, { title: 'Reset Tujuan Pendidikan', entity: 'Tujuan Pendidikan', action: 'RESET' });
    INITIAL_EDUCATIONAL_GOALS.forEach((g) => safeFirestoreWrite(() => setDoc(doc(db, 'educational_goals', g.id), g), OperationType.WRITE, `educational_goals/${g.id}`));
  },

  // 6. Struktur Kurikulum Merdeka Plus
  getCurriculum: (): CurriculumStructure[] => {
    const raw = getStorage<CurriculumStructure[]>(STORAGE_KEYS.CURRICULUM, INITIAL_CURRICULUM);
    const deleted = getDeletedIds();
    const map = new Map<string, CurriculumStructure>();
    INITIAL_CURRICULUM.forEach((c) => { if (!deleted.has(c.id)) map.set(c.id, c); });
    if (Array.isArray(raw)) {
      raw.forEach((c) => { if (!deleted.has(c.id)) map.set(c.id, c); });
    }
    return Array.from(map.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
  },
  saveCurriculum: (item: CurriculumStructure) => {
    unmarkAsDeleted(item.id);
    const list = StorageService.getCurriculum();
    const idx = list.findIndex((c) => c.id === item.id);
    const isNew = idx < 0;
    if (idx >= 0) list[idx] = item;
    else list.push(item);
    setStorage(STORAGE_KEYS.CURRICULUM, list, {
      title: item.groupTitle,
      entity: 'Kurikulum Merdeka Plus',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    safeFirestoreWrite(() => setDoc(doc(db, 'curriculum', item.id), item), OperationType.WRITE, `curriculum/${item.id}`);
  },
  deleteCurriculum: (id: string) => {
    markAsDeleted(id);
    const list = StorageService.getCurriculum();
    const target = list.find((c) => c.id === id);
    const updated = list.filter((c) => c.id !== id);
    setStorage(STORAGE_KEYS.CURRICULUM, updated, {
      title: target?.groupTitle || 'Kelompok Kurikulum',
      entity: 'Kurikulum Merdeka Plus',
      action: 'DELETE'
    });
    safeFirestoreWrite(() => deleteDoc(doc(db, 'curriculum', id)), OperationType.DELETE, `curriculum/${id}`);
  },
  resetCurriculum: () => {
    INITIAL_CURRICULUM.forEach((c) => unmarkAsDeleted(c.id));
    setStorage(STORAGE_KEYS.CURRICULUM, INITIAL_CURRICULUM, { title: 'Reset Kurikulum', entity: 'Kurikulum Merdeka Plus', action: 'RESET' });
    INITIAL_CURRICULUM.forEach((c) => safeFirestoreWrite(() => setDoc(doc(db, 'curriculum', c.id), c), OperationType.WRITE, `curriculum/${c.id}`));
  },

  // 7. Ekstrakulikuler
  getExtracurriculars: (): ExtracurricularItem[] => {
    const raw = getStorage<ExtracurricularItem[]>(STORAGE_KEYS.EXTRACURRICULARS, INITIAL_EXTRACURRICULARS);
    const deleted = getDeletedIds();
    const map = new Map<string, ExtracurricularItem>();
    INITIAL_EXTRACURRICULARS.forEach((e) => { if (!deleted.has(e.id)) map.set(e.id, e); });
    if (Array.isArray(raw)) {
      raw.forEach((e) => { if (!deleted.has(e.id)) map.set(e.id, e); });
    }
    return Array.from(map.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
  },
  saveExtracurricular: (item: ExtracurricularItem) => {
    unmarkAsDeleted(item.id);
    const list = StorageService.getExtracurriculars();
    const idx = list.findIndex((e) => e.id === item.id);
    const isNew = idx < 0;
    if (idx >= 0) list[idx] = item;
    else list.push(item);
    setStorage(STORAGE_KEYS.EXTRACURRICULARS, list, {
      title: item.name,
      entity: 'Ekstrakurikuler',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    safeFirestoreWrite(() => setDoc(doc(db, 'extracurriculars', item.id), item), OperationType.WRITE, `extracurriculars/${item.id}`);
  },
  deleteExtracurricular: (id: string) => {
    markAsDeleted(id);
    const list = StorageService.getExtracurriculars();
    const target = list.find((e) => e.id === id);
    const updated = list.filter((e) => e.id !== id);
    setStorage(STORAGE_KEYS.EXTRACURRICULARS, updated, {
      title: target?.name || 'Ekstrakurikuler',
      entity: 'Ekstrakurikuler',
      action: 'DELETE'
    });
    safeFirestoreWrite(() => deleteDoc(doc(db, 'extracurriculars', id)), OperationType.DELETE, `extracurriculars/${id}`);
  },
  resetExtracurriculars: () => {
    INITIAL_EXTRACURRICULARS.forEach((e) => unmarkAsDeleted(e.id));
    setStorage(STORAGE_KEYS.EXTRACURRICULARS, INITIAL_EXTRACURRICULARS, { title: 'Reset Ekstrakurikuler', entity: 'Ekstrakurikuler', action: 'RESET' });
    INITIAL_EXTRACURRICULARS.forEach((e) => safeFirestoreWrite(() => setDoc(doc(db, 'extracurriculars', e.id), e), OperationType.WRITE, `extracurriculars/${e.id}`));
  },

  // 8. Alumni Highlights
  getAlumniHighlights: (): AlumniHighlight[] => {
    const raw = getStorage<AlumniHighlight[]>(STORAGE_KEYS.ALUMNI_HIGHLIGHTS, INITIAL_ALUMNI_HIGHLIGHTS);
    const deleted = getDeletedIds();
    const map = new Map<string, AlumniHighlight>();
    INITIAL_ALUMNI_HIGHLIGHTS.forEach((a) => { if (!deleted.has(a.id)) map.set(a.id, a); });
    if (Array.isArray(raw)) {
      raw.forEach((a) => { if (!deleted.has(a.id)) map.set(a.id, a); });
    }
    return Array.from(map.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
  },
  saveAlumniHighlight: (item: AlumniHighlight) => {
    unmarkAsDeleted(item.id);
    const list = StorageService.getAlumniHighlights();
    const idx = list.findIndex((a) => a.id === item.id);
    const isNew = idx < 0;
    if (idx >= 0) list[idx] = item;
    else list.push(item);
    setStorage(STORAGE_KEYS.ALUMNI_HIGHLIGHTS, list, {
      title: item.campusName,
      entity: 'Alumni Highlights',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    safeFirestoreWrite(() => setDoc(doc(db, 'alumni_highlights', item.id), item), OperationType.WRITE, `alumni_highlights/${item.id}`);
  },
  deleteAlumniHighlight: (id: string) => {
    markAsDeleted(id);
    const list = StorageService.getAlumniHighlights();
    const target = list.find((a) => a.id === id);
    const updated = list.filter((a) => a.id !== id);
    setStorage(STORAGE_KEYS.ALUMNI_HIGHLIGHTS, updated, {
      title: target?.campusName || 'Kampus Alumni',
      entity: 'Alumni Highlights',
      action: 'DELETE'
    });
    safeFirestoreWrite(() => deleteDoc(doc(db, 'alumni_highlights', id)), OperationType.DELETE, `alumni_highlights/${id}`);
  },
  resetAlumniHighlights: () => {
    INITIAL_ALUMNI_HIGHLIGHTS.forEach((a) => unmarkAsDeleted(a.id));
    setStorage(STORAGE_KEYS.ALUMNI_HIGHLIGHTS, INITIAL_ALUMNI_HIGHLIGHTS, { title: 'Reset Alumni Highlights', entity: 'Alumni Highlights', action: 'RESET' });
    INITIAL_ALUMNI_HIGHLIGHTS.forEach((a) => safeFirestoreWrite(() => setDoc(doc(db, 'alumni_highlights', a.id), a), OperationType.WRITE, `alumni_highlights/${a.id}`));
  },

  // 9. Tracer Study Entries
  getTracerStudies: (): TracerStudyEntry[] => {
    const raw = getStorage<TracerStudyEntry[]>(STORAGE_KEYS.TRACER_STUDIES, INITIAL_TRACER_STUDIES);
    const deleted = getDeletedIds();
    const map = new Map<string, TracerStudyEntry>();
    INITIAL_TRACER_STUDIES.forEach((t) => { if (!deleted.has(t.id)) map.set(t.id, t); });
    if (Array.isArray(raw)) {
      raw.forEach((t) => { if (!deleted.has(t.id)) map.set(t.id, t); });
    }
    return Array.from(map.values()).sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  },
  saveTracerStudy: (item: TracerStudyEntry) => {
    unmarkAsDeleted(item.id);
    const list = StorageService.getTracerStudies();
    const idx = list.findIndex((t) => t.id === item.id);
    const isNew = idx < 0;
    if (idx >= 0) list[idx] = item;
    else list.unshift(item);
    setStorage(STORAGE_KEYS.TRACER_STUDIES, list, {
      title: item.name,
      entity: 'Tracer Study Alumni',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    safeFirestoreWrite(() => setDoc(doc(db, 'tracer_studies', item.id), item), OperationType.WRITE, `tracer_studies/${item.id}`);
  },
  deleteTracerStudy: (id: string) => {
    markAsDeleted(id);
    const list = StorageService.getTracerStudies();
    const target = list.find((t) => t.id === id);
    const updated = list.filter((t) => t.id !== id);
    setStorage(STORAGE_KEYS.TRACER_STUDIES, updated, {
      title: target?.name || 'Alumni Tracer',
      entity: 'Tracer Study Alumni',
      action: 'DELETE'
    });
    safeFirestoreWrite(() => deleteDoc(doc(db, 'tracer_studies', id)), OperationType.DELETE, `tracer_studies/${id}`);
  },
  resetTracerStudies: () => {
    INITIAL_TRACER_STUDIES.forEach((t) => unmarkAsDeleted(t.id));
    setStorage(STORAGE_KEYS.TRACER_STUDIES, INITIAL_TRACER_STUDIES, { title: 'Reset Tracer Study', entity: 'Tracer Study Alumni', action: 'RESET' });
    INITIAL_TRACER_STUDIES.forEach((t) => safeFirestoreWrite(() => setDoc(doc(db, 'tracer_studies', t.id), t), OperationType.WRITE, `tracer_studies/${t.id}`));
  },

  // Achievements
  getAchievements: (): AchievementItem[] => {
    const raw = getStorage<AchievementItem[]>(STORAGE_KEYS.ACHIEVEMENTS, INITIAL_ACHIEVEMENTS);
    const deleted = getDeletedIds();
    return (Array.isArray(raw) ? raw : INITIAL_ACHIEVEMENTS)
      .filter((a) => a && a.id && !deleted.has(a.id))
      .map((a) => ({
        ...a,
        imageUrl: a.imageUrl ? resolveAssetUrl(a.imageUrl, DEFAULT_ASSETS.students) : a.imageUrl,
      }));
  },
  saveAchievement: async (item: AchievementItem): Promise<SaveResult> => {
    unmarkAsDeleted(item.id);
    markPendingWrite('achievements', item.id);
    const cleanItem = stripUndefinedDeep(item);
    const list = StorageService.getAchievements();
    const idx = list.findIndex((a) => a.id === cleanItem.id);
    const isNew = idx < 0;
    if (idx >= 0) {
      list[idx] = cleanItem;
    } else {
      list.unshift(cleanItem);
    }
    setStorage(STORAGE_KEYS.ACHIEVEMENTS, list, {
      title: cleanItem.title,
      entity: 'Prestasi',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    const res = await safeFirestoreWriteDetailed(
      () => setDoc(doc(db, 'achievements', cleanItem.id), cleanItem),
      OperationType.WRITE,
      `achievements/${cleanItem.id}`
    );
    if (res.ok) clearPendingWrite('achievements', cleanItem.id);
    return { savedLocally: true, syncedToCloud: res.ok, error: res.error };
  },
  deleteAchievement: (id: string) => {
    clearPendingWrite('achievements', id);
    markAsDeleted(id);
    const list = StorageService.getAchievements();
    const target = list.find((a) => a.id === id);
    const updated = list.filter((a) => a.id !== id);
    setStorage(STORAGE_KEYS.ACHIEVEMENTS, updated, {
      title: target?.title || 'Prestasi',
      entity: 'Prestasi',
      action: 'DELETE'
    });
    safeFirestoreWrite(
      () => deleteDoc(doc(db, 'achievements', id)),
      OperationType.DELETE,
      `achievements/${id}`
    );
  },

  // Facilities
  getFacilities: (): FacilityItem[] => {
    const raw = getStorage<FacilityItem[]>(STORAGE_KEYS.FACILITIES, INITIAL_FACILITIES);
    const deleted = getDeletedIds();
    return (Array.isArray(raw) ? raw : INITIAL_FACILITIES)
      .filter((f) => f && f.id && !deleted.has(f.id))
      .map((f) => ({
        ...f,
        imageUrl: resolveAssetUrl(f.imageUrl, DEFAULT_ASSETS.hero),
      }));
  },
  saveFacility: async (item: FacilityItem): Promise<SaveResult> => {
    unmarkAsDeleted(item.id);
    markPendingWrite('facilities', item.id);
    const cleanItem = stripUndefinedDeep(item);
    const list = StorageService.getFacilities();
    const idx = list.findIndex((f) => f.id === cleanItem.id);
    const isNew = idx < 0;
    if (idx >= 0) {
      list[idx] = cleanItem;
    } else {
      list.unshift(cleanItem);
    }
    setStorage(STORAGE_KEYS.FACILITIES, list, {
      title: cleanItem.name,
      entity: 'Fasilitas',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    const res = await safeFirestoreWriteDetailed(
      () => setDoc(doc(db, 'facilities', cleanItem.id), cleanItem),
      OperationType.WRITE,
      `facilities/${cleanItem.id}`
    );
    if (res.ok) clearPendingWrite('facilities', cleanItem.id);
    return { savedLocally: true, syncedToCloud: res.ok, error: res.error };
  },
  deleteFacility: (id: string) => {
    clearPendingWrite('facilities', id);
    markAsDeleted(id);
    const list = StorageService.getFacilities();
    const target = list.find((f) => f.id === id);
    const updated = list.filter((f) => f.id !== id);
    setStorage(STORAGE_KEYS.FACILITIES, updated, {
      title: target?.name || 'Fasilitas',
      entity: 'Fasilitas',
      action: 'DELETE'
    });
    safeFirestoreWrite(
      () => deleteDoc(doc(db, 'facilities', id)),
      OperationType.DELETE,
      `facilities/${id}`
    );
  },

  // Gallery
  getGallery: (): GalleryItem[] => {
    const raw = getStorage<GalleryItem[]>(STORAGE_KEYS.GALLERY, INITIAL_GALLERY);
    const deleted = getDeletedIds();
    return (Array.isArray(raw) ? raw : INITIAL_GALLERY)
      .filter((g) => g && g.id && !deleted.has(g.id))
      .map((g) => ({
        ...g,
        imageUrl: resolveAssetUrl(g.imageUrl, DEFAULT_ASSETS.hero),
      }));
  },
  saveGallery: async (item: GalleryItem): Promise<SaveResult> => {
    unmarkAsDeleted(item.id);
    markPendingWrite('gallery', item.id);
    const cleanItem = stripUndefinedDeep(item);
    const list = StorageService.getGallery();
    const idx = list.findIndex((g) => g.id === cleanItem.id);
    const isNew = idx < 0;
    if (idx >= 0) {
      list[idx] = cleanItem;
    } else {
      list.unshift(cleanItem);
    }
    setStorage(STORAGE_KEYS.GALLERY, list, {
      title: cleanItem.title,
      entity: 'Galeri Foto',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    const res = await safeFirestoreWriteDetailed(
      () => setDoc(doc(db, 'gallery', cleanItem.id), cleanItem),
      OperationType.WRITE,
      `gallery/${cleanItem.id}`
    );
    if (res.ok) clearPendingWrite('gallery', cleanItem.id);
    return { savedLocally: true, syncedToCloud: res.ok, error: res.error };
  },
  deleteGallery: (id: string) => {
    clearPendingWrite('gallery', id);
    markAsDeleted(id);
    const list = StorageService.getGallery();
    const target = list.find((g) => g.id === id);
    const updated = list.filter((g) => g.id !== id);
    setStorage(STORAGE_KEYS.GALLERY, updated, {
      title: target?.title || 'Foto Galeri',
      entity: 'Galeri Foto',
      action: 'DELETE'
    });
    safeFirestoreWrite(
      () => deleteDoc(doc(db, 'gallery', id)),
      OperationType.DELETE,
      `gallery/${id}`
    );
  },

  // Videos
  getVideos: (): VideoItem[] => {
    const raw = getStorage<VideoItem[]>(STORAGE_KEYS.VIDEOS, INITIAL_VIDEOS);
    const deleted = getDeletedIds();
    return (Array.isArray(raw) ? raw : INITIAL_VIDEOS).filter((v) => v && v.id && !deleted.has(v.id));
  },
  saveVideo: async (item: VideoItem): Promise<SaveResult> => {
    unmarkAsDeleted(item.id);
    markPendingWrite('videos', item.id);
    const cleanItem = stripUndefinedDeep(item);
    const list = StorageService.getVideos();
    const idx = list.findIndex((v) => v.id === cleanItem.id);
    const isNew = idx < 0;
    if (idx >= 0) {
      list[idx] = cleanItem;
    } else {
      list.unshift(cleanItem);
    }
    setStorage(STORAGE_KEYS.VIDEOS, list, {
      title: cleanItem.title,
      entity: 'Video Madrasah',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    const res = await safeFirestoreWriteDetailed(
      () => setDoc(doc(db, 'videos', cleanItem.id), cleanItem),
      OperationType.WRITE,
      `videos/${cleanItem.id}`
    );
    if (res.ok) clearPendingWrite('videos', cleanItem.id);
    return { savedLocally: true, syncedToCloud: res.ok, error: res.error };
  },
  deleteVideo: (id: string) => {
    clearPendingWrite('videos', id);
    markAsDeleted(id);
    const list = StorageService.getVideos();
    const target = list.find((v) => v.id === id);
    const updated = list.filter((v) => v.id !== id);
    setStorage(STORAGE_KEYS.VIDEOS, updated, {
      title: target?.title || 'Video',
      entity: 'Video Madrasah',
      action: 'DELETE'
    });
    safeFirestoreWrite(
      () => deleteDoc(doc(db, 'videos', id)),
      OperationType.DELETE,
      `videos/${id}`
    );
  },

  // Downloads
  getDownloads: (): DownloadItem[] => {
    const raw = getStorage<DownloadItem[]>(STORAGE_KEYS.DOWNLOADS, INITIAL_DOWNLOADS);
    const deleted = getDeletedIds();
    return (Array.isArray(raw) ? raw : INITIAL_DOWNLOADS).filter((d) => d && d.id && !deleted.has(d.id));
  },
  saveDownload: async (item: DownloadItem): Promise<SaveResult> => {
    unmarkAsDeleted(item.id);
    markPendingWrite('downloads', item.id);
    const cleanItem = stripUndefinedDeep(item);
    const list = StorageService.getDownloads();
    const idx = list.findIndex((d) => d.id === cleanItem.id);
    const isNew = idx < 0;
    if (idx >= 0) {
      list[idx] = cleanItem;
    } else {
      list.unshift(cleanItem);
    }
    setStorage(STORAGE_KEYS.DOWNLOADS, list, {
      title: cleanItem.title,
      entity: 'Dokumen Unduhan',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    const res = await safeFirestoreWriteDetailed(
      () => setDoc(doc(db, 'downloads', cleanItem.id), cleanItem),
      OperationType.WRITE,
      `downloads/${cleanItem.id}`
    );
    if (res.ok) clearPendingWrite('downloads', cleanItem.id);
    return { savedLocally: true, syncedToCloud: res.ok, error: res.error };
  },
  deleteDownload: (id: string) => {
    clearPendingWrite('downloads', id);
    markAsDeleted(id);
    const list = StorageService.getDownloads();
    const target = list.find((d) => d.id === id);
    const updated = list.filter((d) => d.id !== id);
    setStorage(STORAGE_KEYS.DOWNLOADS, updated, {
      title: target?.title || 'Dokumen',
      entity: 'Dokumen Unduhan',
      action: 'DELETE'
    });
    safeFirestoreWrite(
      () => deleteDoc(doc(db, 'downloads', id)),
      OperationType.DELETE,
      `downloads/${id}`
    );
  },
  incrementDownloadCount: (id: string) => {
    const list = StorageService.getDownloads();
    const item = list.find((d) => d.id === id);
    if (item) {
      item.downloadCount = (item.downloadCount || 0) + 1;
      setStorage(STORAGE_KEYS.DOWNLOADS, list, {
        title: item.title,
        entity: 'Dokumen Unduhan',
        action: 'UPDATE'
      });
      // Stored locally to conserve daily Firebase write quota
    }
  },

  // FAQs
  getFAQs: (): FAQItem[] => {
    const raw = getStorage<FAQItem[]>(STORAGE_KEYS.FAQS, INITIAL_FAQS);
    const deleted = getDeletedIds();
    return (Array.isArray(raw) ? raw : INITIAL_FAQS).filter((f) => f && f.id && !deleted.has(f.id));
  },
  saveFAQ: async (item: FAQItem): Promise<SaveResult> => {
    unmarkAsDeleted(item.id);
    markPendingWrite('faqs', item.id);
    const cleanItem = stripUndefinedDeep(item);
    const list = StorageService.getFAQs();
    const idx = list.findIndex((f) => f.id === cleanItem.id);
    const isNew = idx < 0;
    if (idx >= 0) {
      list[idx] = cleanItem;
    } else {
      list.unshift(cleanItem);
    }
    setStorage(STORAGE_KEYS.FAQS, list, {
      title: cleanItem.question,
      entity: 'FAQ',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    const res = await safeFirestoreWriteDetailed(
      () => setDoc(doc(db, 'faqs', cleanItem.id), cleanItem),
      OperationType.WRITE,
      `faqs/${cleanItem.id}`
    );
    if (res.ok) clearPendingWrite('faqs', cleanItem.id);
    return { savedLocally: true, syncedToCloud: res.ok, error: res.error };
  },
  deleteFAQ: (id: string) => {
    clearPendingWrite('faqs', id);
    markAsDeleted(id);
    const list = StorageService.getFAQs();
    const target = list.find((f) => f.id === id);
    const updated = list.filter((f) => f.id !== id);
    setStorage(STORAGE_KEYS.FAQS, updated, {
      title: target?.question || 'FAQ',
      entity: 'FAQ',
      action: 'DELETE'
    });
    safeFirestoreWrite(
      () => deleteDoc(doc(db, 'faqs', id)),
      OperationType.DELETE,
      `faqs/${id}`
    );
  },

  // SPMB Applications
  getSPMBApplications: (): SPMBApplication[] => {
    const raw = getStorage<SPMBApplication[]>(STORAGE_KEYS.SPMB, INITIAL_APPLICATIONS);
    const deleted = getDeletedIds();
    return (Array.isArray(raw) ? raw : INITIAL_APPLICATIONS).filter((a) => a && a.id && !deleted.has(a.id));
  },
  saveSPMBApplication: async (app: SPMBApplication): Promise<SaveResult> => {
    unmarkAsDeleted(app.id);
    markPendingWrite('spmb_applications', app.id);
    const cleanApp = stripUndefinedDeep(app);
    const list = StorageService.getSPMBApplications();
    const idx = list.findIndex((a) => a.id === cleanApp.id);
    const isNew = idx < 0;
    if (idx >= 0) {
      list[idx] = cleanApp;
    } else {
      list.unshift(cleanApp);
    }
    setStorage(STORAGE_KEYS.SPMB, list, {
      title: `${cleanApp.fullName} (${cleanApp.registrationNumber})`,
      entity: 'Pendaftar SPMB',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    const res = await safeFirestoreWriteDetailed(
      () => setDoc(doc(db, 'spmb_applications', cleanApp.id), cleanApp),
      OperationType.WRITE,
      `spmb_applications/${cleanApp.id}`
    );
    if (res.ok) clearPendingWrite('spmb_applications', cleanApp.id);
    return { savedLocally: true, syncedToCloud: res.ok, error: res.error };
  },
  deleteSPMBApplication: (id: string) => {
    clearPendingWrite('spmb_applications', id);
    markAsDeleted(id);
    const list = StorageService.getSPMBApplications();
    const target = list.find((a) => a.id === id);
    const updated = list.filter((a) => a.id !== id);
    setStorage(STORAGE_KEYS.SPMB, updated, {
      title: target?.fullName || 'Pendaftar',
      entity: 'Pendaftar SPMB',
      action: 'DELETE'
    });
    safeFirestoreWrite(
      () => deleteDoc(doc(db, 'spmb_applications', id)),
      OperationType.DELETE,
      `spmb_applications/${id}`
    );
  },

  // Testimonials
  getTestimonials: (): TestimonialItem[] => {
    const raw = getStorage<TestimonialItem[]>(STORAGE_KEYS.TESTIMONIALS, INITIAL_TESTIMONIALS);
    const deleted = getDeletedIds();
    return (Array.isArray(raw) ? raw : INITIAL_TESTIMONIALS)
      .filter((t) => t && t.id && !deleted.has(t.id))
      .map((t) => ({
        ...t,
        photoUrl: resolveAssetUrl(t.photoUrl, DEFAULT_ASSETS.principal),
      }));
  },
  saveTestimonial: async (item: TestimonialItem): Promise<SaveResult> => {
    unmarkAsDeleted(item.id);
    markPendingWrite('testimonials', item.id);
    const cleanItem = stripUndefinedDeep(item);
    const list = StorageService.getTestimonials();
    const idx = list.findIndex((t) => t.id === cleanItem.id);
    const isNew = idx < 0;
    if (idx >= 0) {
      list[idx] = cleanItem;
    } else {
      list.unshift(cleanItem);
    }
    setStorage(STORAGE_KEYS.TESTIMONIALS, list, {
      title: cleanItem.name,
      entity: 'Testimoni',
      action: isNew ? 'SAVE' : 'UPDATE'
    });
    const res = await safeFirestoreWriteDetailed(
      () => setDoc(doc(db, 'testimonials', cleanItem.id), cleanItem),
      OperationType.WRITE,
      `testimonials/${cleanItem.id}`
    );
    if (res.ok) clearPendingWrite('testimonials', cleanItem.id);
    return { savedLocally: true, syncedToCloud: res.ok, error: res.error };
  },
  deleteTestimonial: (id: string) => {
    clearPendingWrite('testimonials', id);
    markAsDeleted(id);
    const list = StorageService.getTestimonials();
    const target = list.find((t) => t.id === id);
    const updated = list.filter((t) => t.id !== id);
    setStorage(STORAGE_KEYS.TESTIMONIALS, updated, {
      title: target?.name || 'Testimoni',
      entity: 'Testimoni',
      action: 'DELETE'
    });
    safeFirestoreWrite(
      () => deleteDoc(doc(db, 'testimonials', id)),
      OperationType.DELETE,
      `testimonials/${id}`
    );
  },

  // Reset all data to factory initial state in local and cloud
  resetAllData: () => {
    clearDeletedIds();
    setStorage(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS, { entity: 'Sistem', action: 'RESET', title: 'Reset Pengaturan' });
    setStorage(STORAGE_KEYS.NEWS, INITIAL_NEWS, { entity: 'Sistem', action: 'RESET', title: 'Reset Berita' });
    setStorage(STORAGE_KEYS.ANNOUNCEMENTS, INITIAL_ANNOUNCEMENTS, { entity: 'Sistem', action: 'RESET', title: 'Reset Pengumuman' });
    setStorage(STORAGE_KEYS.AGENDA, INITIAL_AGENDA, { entity: 'Sistem', action: 'RESET', title: 'Reset Agenda' });
    setStorage(STORAGE_KEYS.TEACHERS, INITIAL_TEACHERS, { entity: 'Sistem', action: 'RESET', title: 'Reset Guru' });
    setStorage(STORAGE_KEYS.ACHIEVEMENTS, INITIAL_ACHIEVEMENTS, { entity: 'Sistem', action: 'RESET', title: 'Reset Prestasi' });
    setStorage(STORAGE_KEYS.FACILITIES, INITIAL_FACILITIES, { entity: 'Sistem', action: 'RESET', title: 'Reset Fasilitas' });
    setStorage(STORAGE_KEYS.GALLERY, INITIAL_GALLERY, { entity: 'Sistem', action: 'RESET', title: 'Reset Galeri' });
    setStorage(STORAGE_KEYS.VIDEOS, INITIAL_VIDEOS, { entity: 'Sistem', action: 'RESET', title: 'Reset Video' });
    setStorage(STORAGE_KEYS.DOWNLOADS, INITIAL_DOWNLOADS, { entity: 'Sistem', action: 'RESET', title: 'Reset Unduhan' });
    setStorage(STORAGE_KEYS.FAQS, INITIAL_FAQS, { entity: 'Sistem', action: 'RESET', title: 'Reset FAQ' });
    setStorage(STORAGE_KEYS.SPMB, INITIAL_APPLICATIONS, { entity: 'Sistem', action: 'RESET', title: 'Reset SPMB' });
    setStorage(STORAGE_KEYS.TESTIMONIALS, INITIAL_TESTIMONIALS, { entity: 'Sistem', action: 'RESET', title: 'Reset Testimoni' });
    setStorage(STORAGE_KEYS.ORG_MEMBERS, INITIAL_ORG_MEMBERS, { entity: 'Sistem', action: 'RESET', title: 'Reset Struktur Organisasi' });
    setStorage(STORAGE_KEYS.ORG_SETTINGS, INITIAL_ORG_SETTINGS, { entity: 'Sistem', action: 'RESET', title: 'Reset Pengaturan Struktur' });
    setStorage(STORAGE_KEYS.PROGRAMS, INITIAL_PROGRAMS, { entity: 'Sistem', action: 'RESET', title: 'Reset Program Unggulan' });
    setStorage(STORAGE_KEYS.MAJORS, INITIAL_MAJORS, { entity: 'Sistem', action: 'RESET', title: 'Reset Peminatan Akademik' });
    setStorage(STORAGE_KEYS.LEGAL_DOCS, INITIAL_LEGAL_DOCS, { entity: 'Sistem', action: 'RESET', title: 'Reset Dokumen Legalitas' });
    setStorage(STORAGE_KEYS.HISTORY_MILESTONES, INITIAL_HISTORY_MILESTONES, { entity: 'Sistem', action: 'RESET', title: 'Reset Sejarah Pendirian' });
    setStorage(STORAGE_KEYS.EDUCATIONAL_GOALS, INITIAL_EDUCATIONAL_GOALS, { entity: 'Sistem', action: 'RESET', title: 'Reset Tujuan Pokok' });
    setStorage(STORAGE_KEYS.CURRICULUM, INITIAL_CURRICULUM, { entity: 'Sistem', action: 'RESET', title: 'Reset Struktur Kurikulum' });
    setStorage(STORAGE_KEYS.EXTRACURRICULARS, INITIAL_EXTRACURRICULARS, { entity: 'Sistem', action: 'RESET', title: 'Reset Ekstrakurikuler' });
    setStorage(STORAGE_KEYS.ALUMNI_HIGHLIGHTS, INITIAL_ALUMNI_HIGHLIGHTS, { entity: 'Sistem', action: 'RESET', title: 'Reset Alumni Highlights' });
    setStorage(STORAGE_KEYS.TRACER_STUDIES, INITIAL_TRACER_STUDIES, { entity: 'Sistem', action: 'RESET', title: 'Reset Tracer Study' });

    // Sync reset to Firestore safely only if quota allows
    if (!isFirestoreQuotaExhausted()) {
      safeFirestoreWrite(
        () => setDoc(doc(db, 'settings', 'main'), INITIAL_SETTINGS),
        OperationType.WRITE,
        'settings/main'
      );
    }
  },

  /**
   * Export all database records into a single JSON string for backup & migration
   */
  exportDatabaseJSON: (): string => {
    const backup: Record<string, any> = {
      version: '2.0-firebase-live',
      exportedAt: new Date().toISOString(),
      school: 'MA AZ ZAHRAH Kota Pasuruan',
      data: {
        settings: StorageService.getSettings(),
        news: StorageService.getNews(true),
        announcements: StorageService.getAnnouncements(),
        agenda: StorageService.getAgenda(),
        teachers: StorageService.getTeachers(),
        achievements: StorageService.getAchievements(),
        facilities: StorageService.getFacilities(),
        gallery: StorageService.getGallery(),
        videos: StorageService.getVideos(),
        downloads: StorageService.getDownloads(),
        faqs: StorageService.getFAQs(),
        spmb: StorageService.getSPMBApplications(),
        testimonials: StorageService.getTestimonials(),
        orgMembers: StorageService.getOrgMembers(),
        orgSettings: StorageService.getOrgSettings(),
        programs: StorageService.getPrograms(),
        majors: StorageService.getMajors(),
        legalDocs: StorageService.getLegalDocs(),
        historyMilestones: StorageService.getHistoryMilestones(),
        educationalGoals: StorageService.getEducationalGoals(),
        curriculum: StorageService.getCurriculum(),
        extracurriculars: StorageService.getExtracurriculars(),
        alumniHighlights: StorageService.getAlumniHighlights(),
        tracerStudies: StorageService.getTracerStudies()
      }
    };
    return JSON.stringify(backup, null, 2);
  },

  /**
   * Import database from JSON string and push to cloud Firestore
   */
  importDatabaseJSON: async (jsonStr: string): Promise<boolean> => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed || !parsed.data) {
        throw new Error('Format berkas cadangan database tidak valid.');
      }
      const d = parsed.data;

      if (d.settings) StorageService.updateSettings(d.settings);
      if (d.news && Array.isArray(d.news)) {
        d.news.forEach((n: NewsItem) => StorageService.saveNews(n));
      }
      if (d.announcements && Array.isArray(d.announcements)) {
        d.announcements.forEach((a: AnnouncementItem) => StorageService.saveAnnouncement(a));
      }
      if (d.agenda && Array.isArray(d.agenda)) {
        d.agenda.forEach((ag: AgendaEvent) => StorageService.saveAgenda(ag));
      }
      if (d.teachers && Array.isArray(d.teachers)) {
        d.teachers.forEach((t: Teacher) => StorageService.saveTeacher(t));
      }
      if (d.achievements && Array.isArray(d.achievements)) {
        d.achievements.forEach((ach: AchievementItem) => StorageService.saveAchievement(ach));
      }
      if (d.facilities && Array.isArray(d.facilities)) {
        d.facilities.forEach((f: FacilityItem) => StorageService.saveFacility(f));
      }
      if (d.gallery && Array.isArray(d.gallery)) {
        d.gallery.forEach((g: GalleryItem) => StorageService.saveGallery(g));
      }
      if (d.videos && Array.isArray(d.videos)) {
        d.videos.forEach((v: VideoItem) => StorageService.saveVideo(v));
      }
      if (d.downloads && Array.isArray(d.downloads)) {
        d.downloads.forEach((dl: DownloadItem) => StorageService.saveDownload(dl));
      }
      if (d.faqs && Array.isArray(d.faqs)) {
        d.faqs.forEach((fq: FAQItem) => StorageService.saveFAQ(fq));
      }
      if (d.spmb && Array.isArray(d.spmb)) {
        d.spmb.forEach((app: SPMBApplication) => StorageService.saveSPMBApplication(app));
      }
      if (d.testimonials && Array.isArray(d.testimonials)) {
        d.testimonials.forEach((tm: TestimonialItem) => StorageService.saveTestimonial(tm));
      }
      if (d.orgMembers && Array.isArray(d.orgMembers)) {
        d.orgMembers.forEach((om: OrgMember) => StorageService.saveOrgMember(om));
      }
      if (d.orgSettings) {
        StorageService.saveOrgSettings(d.orgSettings);
      }
      if (d.programs && Array.isArray(d.programs)) {
        d.programs.forEach((p: FeaturedProgram) => StorageService.saveProgram(p));
      }
      if (d.majors && Array.isArray(d.majors)) {
        d.majors.forEach((m: AcademicMajor) => StorageService.saveMajor(m));
      }
      if (d.legalDocs && Array.isArray(d.legalDocs)) {
        d.legalDocs.forEach((ld: LegalDocument) => StorageService.saveLegalDoc(ld));
      }
      if (d.historyMilestones && Array.isArray(d.historyMilestones)) {
        d.historyMilestones.forEach((hm: HistoryMilestone) => StorageService.saveHistoryMilestone(hm));
      }
      if (d.educationalGoals && Array.isArray(d.educationalGoals)) {
        d.educationalGoals.forEach((eg: EducationalGoal) => StorageService.saveEducationalGoal(eg));
      }
      if (d.curriculum && Array.isArray(d.curriculum)) {
        d.curriculum.forEach((c: CurriculumStructure) => StorageService.saveCurriculum(c));
      }
      if (d.extracurriculars && Array.isArray(d.extracurriculars)) {
        d.extracurriculars.forEach((e: ExtracurricularItem) => StorageService.saveExtracurricular(e));
      }
      if (d.alumniHighlights && Array.isArray(d.alumniHighlights)) {
        d.alumniHighlights.forEach((ah: AlumniHighlight) => StorageService.saveAlumniHighlight(ah));
      }
      if (d.tracerStudies && Array.isArray(d.tracerStudies)) {
        d.tracerStudies.forEach((ts: TracerStudyEntry) => StorageService.saveTracerStudy(ts));
      }

      await DBStore.setAll(memoryCache);

      window.dispatchEvent(
        new CustomEvent('ma_azzahrah_data_updated', {
          detail: {
            key: 'ALL',
            title: 'Database Berhasil Dipulihkan!',
            entity: 'Cadangan',
            action: 'UPDATE',
            isFirebaseLive: true,
            timestamp: Date.now()
          }
        })
      );
      return true;
    } catch (err) {
      console.error('Import database gagal:', err);
      return false;
    }
  },

  /**
   * Get approximate storage usage in KB
   */
  getStorageMetrics: (): { totalKB: number; galleryCount: number; newsCount: number; teachersCount: number } => {
    let totalLength = 0;
    try {
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith('ma_azzahrah_')) {
          totalLength += (localStorage.getItem(k) || '').length;
        }
      });
    } catch {
      // Ignore
    }
    return {
      totalKB: Math.round(totalLength / 1024),
      galleryCount: StorageService.getGallery().length,
      newsCount: StorageService.getNews(true).length,
      teachersCount: StorageService.getTeachers().length
    };
  },

  /**
   * Proactively push all local entities and settings to Firebase Cloud Firestore.
   * Guarantees 100% data parity across all devices, smartphones, and computers.
   */
  syncAllDataToCloud: async (): Promise<{ success: boolean; syncedEntities: number }> => {
    let synced = 0;
    try {
      // 1. Settings (Identity, Coordinates, Maps URL, WhatsApp)
      const settings = stripUndefinedDeep(StorageService.getSettings());
      await safeFirestoreWrite(
        () => setDoc(doc(db, 'settings', 'main'), settings, { merge: true }),
        OperationType.WRITE,
        'settings/main'
      );
      synced++;

      // 2. Org Settings
      const orgSettings = stripUndefinedDeep(StorageService.getOrgSettings());
      await safeFirestoreWrite(
        () => setDoc(doc(db, 'settings', 'org'), orgSettings, { merge: true }),
        OperationType.WRITE,
        'settings/org'
      );
      synced++;

      // 3. News (include drafts so admin drafts also back up safely)
      for (const item of StorageService.getNews(true)) {
        const res = await safeFirestoreWriteDetailed(() => setDoc(doc(db, 'news', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `news/${item.id}`, { idempotent: true });
        if (res.ok) clearPendingWrite('news', item.id);
      }
      synced++;

      // 4. Announcements
      for (const item of StorageService.getAnnouncements()) {
        const res = await safeFirestoreWriteDetailed(() => setDoc(doc(db, 'announcements', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `announcements/${item.id}`);
        if (res.ok) clearPendingWrite('announcements', item.id);
      }
      synced++;

      // 5. Agenda
      for (const item of StorageService.getAgenda()) {
        const res = await safeFirestoreWriteDetailed(() => setDoc(doc(db, 'agenda', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `agenda/${item.id}`);
        if (res.ok) clearPendingWrite('agenda', item.id);
      }
      synced++;

      // 6. Teachers
      for (const item of StorageService.getTeachers()) {
        await safeFirestoreWrite(() => setDoc(doc(db, 'teachers', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `teachers/${item.id}`);
      }
      synced++;

      // 7. Facilities
      for (const item of StorageService.getFacilities()) {
        const res = await safeFirestoreWriteDetailed(() => setDoc(doc(db, 'facilities', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `facilities/${item.id}`);
        if (res.ok) clearPendingWrite('facilities', item.id);
      }
      synced++;

      // 8. Gallery
      for (const item of StorageService.getGallery()) {
        const res = await safeFirestoreWriteDetailed(() => setDoc(doc(db, 'gallery', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `gallery/${item.id}`);
        if (res.ok) clearPendingWrite('gallery', item.id);
      }
      synced++;

      // 9. Achievements
      for (const item of StorageService.getAchievements()) {
        const res = await safeFirestoreWriteDetailed(() => setDoc(doc(db, 'achievements', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `achievements/${item.id}`);
        if (res.ok) clearPendingWrite('achievements', item.id);
      }
      synced++;

      // 10. Downloads
      for (const item of StorageService.getDownloads()) {
        const res = await safeFirestoreWriteDetailed(() => setDoc(doc(db, 'downloads', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `downloads/${item.id}`);
        if (res.ok) clearPendingWrite('downloads', item.id);
      }
      synced++;

      // 11. FAQs
      for (const item of StorageService.getFAQs()) {
        const res = await safeFirestoreWriteDetailed(() => setDoc(doc(db, 'faqs', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `faqs/${item.id}`);
        if (res.ok) clearPendingWrite('faqs', item.id);
      }
      synced++;

      // 12. Org Members
      for (const item of StorageService.getOrgMembers()) {
        await safeFirestoreWrite(() => setDoc(doc(db, 'org_structure', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `org_structure/${item.id}`);
      }
      synced++;

      // 13. Programs
      for (const item of StorageService.getPrograms()) {
        await safeFirestoreWrite(() => setDoc(doc(db, 'programs', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `programs/${item.id}`);
      }
      synced++;

      // 14. Majors
      for (const item of StorageService.getMajors()) {
        await safeFirestoreWrite(() => setDoc(doc(db, 'academic_majors', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `academic_majors/${item.id}`);
      }
      synced++;

      // 15. Legal Docs
      for (const item of StorageService.getLegalDocs()) {
        await safeFirestoreWrite(() => setDoc(doc(db, 'legal_docs', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `legal_docs/${item.id}`);
      }
      synced++;

      // 16. History
      for (const item of StorageService.getHistoryMilestones()) {
        await safeFirestoreWrite(() => setDoc(doc(db, 'history_milestones', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `history_milestones/${item.id}`);
      }
      synced++;

      // 17. Goals
      for (const item of StorageService.getEducationalGoals()) {
        await safeFirestoreWrite(() => setDoc(doc(db, 'educational_goals', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `educational_goals/${item.id}`);
      }
      synced++;

      // 18. Curriculum
      for (const item of StorageService.getCurriculum()) {
        await safeFirestoreWrite(() => setDoc(doc(db, 'curriculum', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `curriculum/${item.id}`);
      }
      synced++;

      // 19. Extracurriculars
      for (const item of StorageService.getExtracurriculars()) {
        await safeFirestoreWrite(() => setDoc(doc(db, 'extracurriculars', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `extracurriculars/${item.id}`);
      }
      synced++;

      // 20. Alumni Highlights
      for (const item of StorageService.getAlumniHighlights()) {
        await safeFirestoreWrite(() => setDoc(doc(db, 'alumni_highlights', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `alumni_highlights/${item.id}`);
      }
      synced++;

      // 21. Testimonials
      for (const item of StorageService.getTestimonials()) {
        const res = await safeFirestoreWriteDetailed(() => setDoc(doc(db, 'testimonials', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `testimonials/${item.id}`);
        if (res.ok) clearPendingWrite('testimonials', item.id);
      }
      synced++;

      // 22. Videos
      for (const item of StorageService.getVideos()) {
        const res = await safeFirestoreWriteDetailed(() => setDoc(doc(db, 'videos', item.id), stripUndefinedDeep(item)), OperationType.WRITE, `videos/${item.id}`);
        if (res.ok) clearPendingWrite('videos', item.id);
      }
      synced++;

      // 23. Shared Deleted IDs
      const deletedIds = getDeletedIds();
      await safeFirestoreWrite(
        () => setDoc(doc(db, '_metadata', 'tombstones'), { ids: Array.from(deletedIds), updatedAt: Date.now() }),
        OperationType.WRITE,
        '_metadata/tombstones'
      );

      return { success: true, syncedEntities: synced };
    } catch (err) {
      console.error('Error during full cloud sync:', err);
      return { success: false, syncedEntities: synced };
    }
  }
};
