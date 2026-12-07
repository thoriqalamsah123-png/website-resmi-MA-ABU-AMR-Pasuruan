import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// CRITICAL: The app will break without specifying firestoreDatabaseId
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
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

let currentCloudStatus: CloudConnectionStatus =
  typeof navigator !== 'undefined' && navigator.onLine === false ? 'disconnected' : 'connected';

const statusListeners = new Set<(status: CloudConnectionStatus) => void>();

export function getCloudConnectionStatus(): CloudConnectionStatus {
  return currentCloudStatus;
}

export function setCloudConnectionStatus(nextStatus: CloudConnectionStatus): void {
  if (currentCloudStatus === nextStatus) return;
  currentCloudStatus = nextStatus;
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
    setCloudConnectionStatus('disconnected');
  });
  window.addEventListener('online', () => {
    setCloudConnectionStatus('reconnecting');
    testFirestoreConnection().then((ok) => {
      setCloudConnectionStatus(ok ? 'connected' : 'disconnected');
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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
) {
  const errMsg = error instanceof Error ? error.message : String(error);
  if (
    errMsg.includes('resource-exhausted') ||
    errMsg.includes('Quota') ||
    errMsg.includes('quota') ||
    errMsg.includes('Free daily write units')
  ) {
    markFirestoreQuotaExhausted();
    return {
      error: errMsg,
      authInfo: {},
      operationType,
      path,
    };
  }

  const errInfo: FirestoreErrorInfo = {
    error: errMsg,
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

// Validate connection on boot
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'settings', 'main'));
    setCloudConnectionStatus('connected');
    return true;
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('the client is offline') || isTransientFirebaseError(error))
    ) {
      setCloudConnectionStatus('disconnected');
      console.warn('Firebase client is offline or connecting...');
    }
    return false;
  }
}
