import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  doc,
  getDocFromServer,
  Firestore
} from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// CRITICAL: Specify firestoreDatabaseId explicitly and enable auto-detect long polling
// so strict ISPs, mobile carriers, Safari, adblockers, or Vercel proxies never hang on WebChannel.
let dbInstance: Firestore;
try {
  dbInstance = initializeFirestore(
    app,
    { experimentalAutoDetectLongPolling: true },
    firebaseConfig.firestoreDatabaseId
  );
} catch {
  dbInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
}
export const db = dbInstance;
export const auth = getAuth(app);

let storageInstance: FirebaseStorage | null = null;
try {
  storageInstance = getStorage(app);
} catch {
  storageInstance = null;
}
export const storage = storageInstance;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export type CloudConnectionStatus = 'connected' | 'disconnected' | 'reconnecting';

export type CloudErrorReason =
  | 'none'
  | 'offline'
  | 'network'
  | 'quota'
  | 'permission'
  | 'api-key'
  | 'database'
  | 'unknown';

export interface CloudDiagnostic {
  reason: CloudErrorReason;
  rawError: string;
  summary: string;
  actionHint: string;
}

const DEFAULT_DIAGNOSTIC: CloudDiagnostic = {
  reason: 'none',
  rawError: '',
  summary: '',
  actionHint: '',
};

let currentCloudStatus: CloudConnectionStatus =
  typeof navigator !== 'undefined' && navigator.onLine === false ? 'disconnected' : 'connected';

let currentDiagnostic: CloudDiagnostic = DEFAULT_DIAGNOSTIC;

const statusListeners = new Set<(status: CloudConnectionStatus) => void>();
const diagnosticListeners = new Set<(diag: CloudDiagnostic) => void>();

export function getCloudConnectionStatus(): CloudConnectionStatus {
  return currentCloudStatus;
}

export function getLastCloudDiagnostic(): CloudDiagnostic {
  return currentDiagnostic;
}

export function setCloudDiagnostic(nextDiag: CloudDiagnostic): void {
  if (
    currentDiagnostic.reason === nextDiag.reason &&
    currentDiagnostic.rawError === nextDiag.rawError
  ) {
    return;
  }
  currentDiagnostic = nextDiag;
  diagnosticListeners.forEach((cb) => {
    try {
      cb(nextDiag);
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function clearCloudDiagnostic(): void {
  setCloudDiagnostic(DEFAULT_DIAGNOSTIC);
}

export function subscribeCloudDiagnostic(
  cb: (diag: CloudDiagnostic) => void
): () => void {
  diagnosticListeners.add(cb);
  cb(currentDiagnostic);
  return () => {
    diagnosticListeners.delete(cb);
  };
}

export function setCloudConnectionStatus(nextStatus: CloudConnectionStatus): void {
  if (currentCloudStatus === nextStatus) return;
  currentCloudStatus = nextStatus;
  if (nextStatus === 'connected') {
    clearCloudDiagnostic();
  }
  statusListeners.forEach((cb) => {
    try {
      cb(nextStatus);
    } catch {
      // Ignore subscriber errors
    }
  });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('ma_azzahrah_connection_status', {
        detail: { status: nextStatus, timestamp: Date.now() },
      })
    );
  }
}

export function subscribeCloudConnectionStatus(
  cb: (status: CloudConnectionStatus) => void
): () => void {
  statusListeners.add(cb);
  cb(currentCloudStatus);
  return () => {
    statusListeners.delete(cb);
  };
}

if (typeof window !== 'undefined') {
  window.addEventListener('offline', () => {
    setCloudDiagnostic({
      reason: 'offline',
      rawError: 'navigator.onLine === false',
      summary: 'Perangkat Anda sedang offline (tidak ada koneksi internet).',
      actionHint: 'Periksa sambungan Wi-Fi atau paket data Anda. Perubahan tetap tersimpan aman di penyimpanan lokal browser.',
    });
    setCloudConnectionStatus('disconnected');
  });
  window.addEventListener('online', () => {
    setCloudConnectionStatus('reconnecting');
    testFirestoreConnection().then((ok) => {
      if (ok) {
        setCloudConnectionStatus('connected');
      }
    });
  });
}

const QUOTA_EXHAUSTED_KEY = 'ma_azzahrah_firestore_quota_exhausted_v1';
const QUOTA_CACHE_DURATION = 60 * 1000; // 60 seconds dynamic backoff

let quotaExhaustedInMemory = false;
let quotaExhaustedUntil = 0;

export function isFirestoreQuotaExhausted(): boolean {
  if (quotaExhaustedInMemory) {
    if (Date.now() < quotaExhaustedUntil) {
      return true;
    }
    quotaExhaustedInMemory = false;
  }
  try {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(QUOTA_EXHAUSTED_KEY);
      if (stored) {
        const timestamp = parseInt(stored, 10);
        if (!isNaN(timestamp) && Date.now() - timestamp < QUOTA_CACHE_DURATION) {
          quotaExhaustedInMemory = true;
          quotaExhaustedUntil = timestamp + QUOTA_CACHE_DURATION;
          return true;
        } else {
          localStorage.removeItem(QUOTA_EXHAUSTED_KEY);
        }
      }
    }
  } catch {}
  return false;
}

export function markFirestoreQuotaExhausted(): void {
  const wasAlreadyExhausted = quotaExhaustedInMemory;
  quotaExhaustedInMemory = true;
  quotaExhaustedUntil = Date.now() + QUOTA_CACHE_DURATION;
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(QUOTA_EXHAUSTED_KEY, Date.now().toString());
      if (!wasAlreadyExhausted) {
        window.dispatchEvent(
          new CustomEvent('ma_azzahrah_quota_status', {
            detail: { isExhausted: true, timestamp: Date.now() },
          })
        );
      }
    }
  } catch {}
}

export function resetQuotaStatus(): void {
  quotaExhaustedInMemory = false;
  quotaExhaustedUntil = 0;
  try {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(QUOTA_EXHAUSTED_KEY);
      window.dispatchEvent(
        new CustomEvent('ma_azzahrah_quota_status', {
          detail: { isExhausted: false, timestamp: Date.now() },
        })
      );
    }
  } catch {}
}

export interface FirestoreWriteResult {
  ok: boolean;
  quotaExhausted?: boolean;
  error?: string;
}

export function isTransientFirebaseError(error: unknown): boolean {
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    msg.includes('unavailable') ||
    msg.includes('deadline-exceeded') ||
    msg.includes('network') ||
    msg.includes('failed to fetch') ||
    msg.includes('client is offline') ||
    msg.includes('timeout')
  );
}

/**
 * Retries idempotent operations ONLY when failure is transient (e.g. momentary offline/timeout).
 * Permanent errors (permission-denied, invalid-argument, quota) fail fast cleanly.
 */
export async function retryTransientOperation<T>(
  op: () => Promise<T>,
  maxRetries = 2
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await op();
      if (currentCloudStatus !== 'connected') {
        setCloudConnectionStatus('connected');
      }
      return result;
    } catch (err) {
      lastError = err;
      if (!isTransientFirebaseError(err) || attempt === maxRetries) {
        throw err;
      }
      setCloudConnectionStatus('reconnecting');
      const delayMs = 450 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

/**
 * Recursively strip properties with `undefined` values so Firestore setDoc never rejects
 * on optional fields (e.g., `attachmentName?: string`, `imageUrl?: string`, `endDate?: string`).
 */
export function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const clean: Record<string, any> = {};
    for (const [k, v] of Object.entries(value as Record<string, any>)) {
      if (v !== undefined) {
        clean[k] = stripUndefinedDeep(v);
      }
    }
    return clean as T;
  }
  return value;
}

/**
 * Detailed wrapper for Firestore write operations (setDoc, deleteDoc, updateDoc).
 * Retries transient failures safely and returns explicit confirmation status.
 */
export async function safeFirestoreWriteDetailed<T>(
  writeFn: () => Promise<T>,
  operationType: OperationType,
  path: string | null,
  options?: { idempotent?: boolean }
): Promise<FirestoreWriteResult> {
  if (isFirestoreQuotaExhausted()) {
    return {
      ok: false,
      quotaExhausted: true,
      error: 'Kuota tulis Firebase sedang dibatasi sementara.',
    };
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    setCloudConnectionStatus('disconnected');
    return {
      ok: false,
      error: 'Koneksi terputus. Periksa jaringan internet Anda.',
    };
  }
  try {
    if (options?.idempotent) {
      await retryTransientOperation(writeFn, 2);
    } else {
      await writeFn();
    }
    if (quotaExhaustedInMemory) {
      resetQuotaStatus();
    }
    setCloudConnectionStatus('connected');
    return { ok: true };
  } catch (error) {
    if (isTransientFirebaseError(error)) {
      setCloudConnectionStatus('disconnected');
    }
    const info = handleFirestoreError(error, operationType, path);
    const errMsg = info?.error || (error instanceof Error ? error.message : String(error));
    return {
      ok: false,
      quotaExhausted: isFirestoreQuotaExhausted(),
      error: errMsg,
    };
  }
}

/**
 * Safe wrapper for Firestore write operations (setDoc, deleteDoc, updateDoc).
 */
export async function safeFirestoreWrite<T>(
  writeFn: () => Promise<T>,
  operationType: OperationType,
  path: string | null
): Promise<T | null> {
  if (isFirestoreQuotaExhausted()) {
    return null;
  }
  try {
    const result = await writeFn();
    if (quotaExhaustedInMemory) {
      resetQuotaStatus();
    }
    setCloudConnectionStatus('connected');
    return result;
  } catch (error) {
    if (isTransientFirebaseError(error)) {
      setCloudConnectionStatus('disconnected');
    }
    handleFirestoreError(error, operationType, path);
    return null;
  }
}

export function classifyFirestoreError(error: unknown): CloudDiagnostic {
  const errMsg = error instanceof Error ? error.message : String(error);
  const lower = errMsg.toLowerCase();

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      reason: 'offline',
      rawError: errMsg,
      summary: 'Perangkat tidak terhubung ke internet.',
      actionHint: 'Pastikan Wi-Fi atau paket data aktif, lalu klik Hubungkan Ulang.',
    };
  }

  if (
    lower.includes('resource-exhausted') ||
    lower.includes('quota') ||
    lower.includes('free daily')
  ) {
    return {
      reason: 'quota',
      rawError: errMsg,
      summary: 'Kuota harian gratis Firebase Firestore sedang tercapai.',
      actionHint: 'Sistem otomatis beralih ke Mode Lokal Aman (semua perubahan tetap tersimpan di perangkat ini). Kuota gratis Firebase akan pulih otomatis setiap hari.',
    };
  }

  if (
    lower.includes('referer') ||
    lower.includes('api-key') ||
    lower.includes('api key') ||
    lower.includes('requests from referer')
  ) {
    return {
      reason: 'api-key',
      rawError: errMsg,
      summary: 'Domain website ini belum diizinkan pada API Key Firebase.',
      actionHint: 'Buka Google Cloud Console → APIs & Services → Credentials → API Key Firebase, lalu tambahkan domain Vercel Anda (contoh: https://*.vercel.app/*) ke daftar HTTP referrers.',
    };
  }

  if (
    lower.includes('permission-denied') ||
    lower.includes('missing or insufficient permissions')
  ) {
    return {
      reason: 'permission',
      rawError: errMsg,
      summary: 'Akses baca/tulis database ditolak oleh Firestore Security Rules.',
      actionHint: 'Pastikan aturan firestore.rules terbaru sudah di-deploy ke project Firebase yang sesuai.',
    };
  }

  if (
    lower.includes('not-found') ||
    lower.includes('database') && lower.includes('does not exist')
  ) {
    return {
      reason: 'database',
      rawError: errMsg,
      summary: 'Database Firestore tujuan tidak ditemukan atau belum aktif.',
      actionHint: 'Periksa konfigurasi firestoreDatabaseId dan pastikan database Firestore aktif di Firebase Console.',
    };
  }

  if (isTransientFirebaseError(error)) {
    return {
      reason: 'network',
      rawError: errMsg,
      summary: 'Koneksi ke server Cloud Firestore terganggu atau terblokir jaringan.',
      actionHint: 'Periksa koneksi internet, matikan VPN atau AdBlock/Brave Shield untuk domain firestore.googleapis.com, lalu klik Hubungkan Ulang.',
    };
  }

  return {
    reason: 'unknown',
    rawError: errMsg,
    summary: 'Terjadi kendala sementara saat menyambungkan ke Cloud Firestore.',
    actionHint: 'Klik Hubungkan Ulang atau muat ulang halaman. Data lokal Anda tetap aman.',
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
) {
  const diag = classifyFirestoreError(error);
  if (diag.reason === 'quota') {
    markFirestoreQuotaExhausted();
    setCloudDiagnostic(diag);
    return {
      error: diag.rawError,
      authInfo: {},
      operationType,
      path,
    };
  }

  if (diag.reason !== 'none') {
    setCloudDiagnostic(diag);
  }

  const errInfo: FirestoreErrorInfo = {
    error: diag.rawError,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.warn('Firestore Error Context:', JSON.stringify(errInfo));
  return errInfo;
}

// Validate connection on boot with quick transient retry
export async function testFirestoreConnection(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    setCloudDiagnostic({
      reason: 'offline',
      rawError: 'navigator.onLine === false',
      summary: 'Perangkat sedang offline.',
      actionHint: 'Periksa koneksi internet Anda lalu coba hubungkan ulang.',
    });
    setCloudConnectionStatus('disconnected');
    return false;
  }

  try {
    await retryTransientOperation(
      () => getDocFromServer(doc(db, 'settings', 'main')),
      1
    );
    clearCloudDiagnostic();
    setCloudConnectionStatus('connected');
    return true;
  } catch (error) {
    const diag = classifyFirestoreError(error);
    setCloudDiagnostic(diag);

    if (diag.reason === 'quota') {
      markFirestoreQuotaExhausted();
      // Keep network status connected so UI shows "Mode Lokal Aman" instead of "Koneksi terputus"
      setCloudConnectionStatus('connected');
      return false;
    }

    setCloudConnectionStatus('disconnected');
    console.warn('Firebase connection check failed:', diag.summary, diag.rawError);
    return false;
  }
}
