import { FormaPersistedState } from '../types/forma';

export const STORAGE_KEY = 'forma_wellness_state_v1';
const IDB_NAME = 'forma_wellness_db';
const IDB_STORE = 'app_state';
const IDB_RECORD_KEY = 'current';

export function normalizePersistedState(raw: unknown): FormaPersistedState | null {
  if (!raw || typeof raw !== 'object') return null;
  const parsed = raw as Partial<FormaPersistedState>;
  if (!Array.isArray(parsed.workouts) || !parsed.preferences) {
    return null;
  }

  return {
    version: 1,
    workouts: parsed.workouts,
    workoutLogs: Array.isArray(parsed.workoutLogs) ? parsed.workoutLogs : [],
    activities: Array.isArray(parsed.activities) ? parsed.activities : [],
    bodyMetrics: Array.isArray(parsed.bodyMetrics) ? parsed.bodyMetrics : [],
    preferences: {
      userName: typeof parsed.preferences.userName === 'string' ? parsed.preferences.userName : '',
      weeklyWorkoutGoal:
        typeof parsed.preferences.weeklyWorkoutGoal === 'number' &&
        parsed.preferences.weeklyWorkoutGoal >= 1
          ? parsed.preferences.weeklyWorkoutGoal
          : 2,
      sampleDataCleared: Boolean(parsed.preferences.sampleDataCleared),
    },
  };
}

export function loadFromLocalStorageSync(): {
  state: FormaPersistedState | null;
  error: string | null;
} {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { state: null, error: null };
    }
    const normalized = normalizePersistedState(JSON.parse(raw));
    if (!normalized) {
      return { state: null, error: null };
    }
    return { state: normalized, error: null };
  } catch {
    return {
      state: null,
      error:
        'Não foi possível ler os dados salvos no armazenamento local deste navegador.',
    };
  }
}

export function saveToLocalStorageSync(state: FormaPersistedState): string | null {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return null;
  } catch {
    return 'Não foi possível salvar no armazenamento local do navegador. Verifique o espaço disponível ou se você está em modo privado.';
  }
}

function openFormaDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof window === 'undefined' || !('indexedDB' in window)) {
        resolve(null);
        return;
      }
      const request = window.indexedDB.open(IDB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveToIndexedDb(state: FormaPersistedState): Promise<void> {
  try {
    const db = await openFormaDb();
    if (!db) return;
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(state, IDB_RECORD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Ignore IndexedDB errors in restricted contexts
  }
}

export async function loadFromIndexedDb(): Promise<FormaPersistedState | null> {
  try {
    const db = await openFormaDb();
    if (!db) return null;
    return await new Promise<FormaPersistedState | null>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_RECORD_KEY);
      req.onsuccess = () => {
        db.close();
        resolve(normalizePersistedState(req.result));
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

export async function requestPersistentStorage(): Promise<void> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.storage &&
      typeof navigator.storage.persist === 'function'
    ) {
      await navigator.storage.persist();
    }
  } catch {
    // Optional browser API; ignore silently if unsupported
  }
}
