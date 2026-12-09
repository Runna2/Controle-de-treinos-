import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createInitialSampleState } from '../data/sampleData';
import {
  ActivityLog,
  AppPreferences,
  BodyMetricEntry,
  FormaPersistedState,
  NavTab,
  WorkoutLog,
  WorkoutTemplate,
} from '../types/forma';
import {
  loadFromIndexedDb,
  loadFromLocalStorageSync,
  normalizePersistedState,
  requestPersistentStorage,
  saveToIndexedDb,
  saveToLocalStorageSync,
} from '../utils/storage';

interface FormaContextValue {
  isHydrated: boolean;
  storageError: string | null;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  state: FormaPersistedState;
  hasAnySampleRecords: boolean;
  // Modal / Flow triggers
  activeWorkoutSession: WorkoutTemplate | null;
  startWorkoutSession: (workout: WorkoutTemplate) => void;
  closeWorkoutSession: () => void;
  editingWorkout: WorkoutTemplate | null;
  isCreatingWorkout: boolean;
  openEditWorkout: (workout: WorkoutTemplate) => void;
  openCreateWorkout: () => void;
  closeWorkoutEditor: () => void;
  isActivityModalOpen: boolean;
  activityModalDefaultDate: string | null;
  openActivityModal: (defaultDate?: string) => void;
  closeActivityModal: () => void;
  // Data actions
  saveWorkoutTemplate: (workout: WorkoutTemplate) => void;
  deleteWorkoutTemplate: (workoutId: string) => void;
  toggleWorkoutScheduledDay: (workoutId: string, dayIndex: number) => void;
  logCompletedWorkout: (log: Omit<WorkoutLog, 'id'>) => void;
  deleteWorkoutLog: (logId: string) => void;
  addActivity: (activity: Omit<ActivityLog, 'id'>) => void;
  deleteActivity: (activityId: string) => void;
  addBodyMetric: (metric: Omit<BodyMetricEntry, 'id'>) => void;
  deleteBodyMetric: (metricId: string) => void;
  updatePreferences: (partial: Partial<AppPreferences>) => void;
  clearSampleRecords: () => void;
  restoreSampleData: () => void;
  importBackupData: (rawJson: string) => { ok: boolean; message: string };
}

const FormaContext = createContext<FormaContextValue | null>(null);

export function FormaProvider({ children }: { children: React.ReactNode }) {
  // Synchronously check localStorage on initial render so user records are immediately available
  const initialSync = useRef<{
    state: FormaPersistedState;
    foundInLocal: boolean;
    error: string | null;
  } | null>(null);

  if (initialSync.current === null) {
    const loaded = loadFromLocalStorageSync();
    initialSync.current = {
      state: loaded.state ?? createInitialSampleState(),
      foundInLocal: loaded.state !== null,
      error: loaded.error,
    };
  }

  const [isHydrated, setIsHydrated] = useState<boolean>(initialSync.current.foundInLocal);
  const [storageError, setStorageError] = useState<string | null>(initialSync.current.error);
  const [activeTab, setActiveTab] = useState<NavTab>('inicio');
  const [state, setState] = useState<FormaPersistedState>(initialSync.current.state);

  const stateRef = useRef<FormaPersistedState>(state);
  stateRef.current = state;

  // Global flow modals
  const [activeWorkoutSession, setActiveWorkoutSession] = useState<WorkoutTemplate | null>(null);
  const [editingWorkout, setEditingWorkout] = useState<WorkoutTemplate | null>(null);
  const [isCreatingWorkout, setIsCreatingWorkout] = useState(false);
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [activityModalDefaultDate, setActivityModalDefaultDate] = useState<string | null>(null);

  const persistNow = useCallback((nextState: FormaPersistedState) => {
    const err = saveToLocalStorageSync(nextState);
    setStorageError(err);
    void saveToIndexedDb(nextState);
  }, []);

  // Helper that updates state AND persists synchronously so mobile tab closes never lose data
  const updateAndPersist = useCallback(
    (updater: (prev: FormaPersistedState) => FormaPersistedState) => {
      setState((prev) => {
        const next = updater(prev);
        stateRef.current = next;
        persistNow(next);
        return next;
      });
    },
    [persistNow]
  );

  // On mount: request persistent storage & recover from IndexedDB if localStorage was empty
  useEffect(() => {
    let active = true;
    void requestPersistentStorage();

    if (initialSync.current?.foundInLocal) {
      // Ensure IndexedDB mirror is up-to-date
      void saveToIndexedDb(stateRef.current);
      setIsHydrated(true);
    } else {
      void loadFromIndexedDb().then((idbState) => {
        if (!active) return;
        if (idbState) {
          stateRef.current = idbState;
          setState(idbState);
          saveToLocalStorageSync(idbState);
        } else {
          // Persist initial sample state so first visit is also stably stored
          persistNow(stateRef.current);
        }
        setIsHydrated(true);
      });
    }

    const flushOnHide = () => {
      saveToLocalStorageSync(stateRef.current);
      void saveToIndexedDb(stateRef.current);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushOnHide();
      }
    };

    window.addEventListener('pagehide', flushOnHide);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      active = false;
      window.removeEventListener('pagehide', flushOnHide);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [persistNow]);

  const hasAnySampleRecords =
    state.workoutLogs.some((l) => l.isSample) ||
    state.activities.some((a) => a.isSample) ||
    state.bodyMetrics.some((m) => m.isSample);

  const saveWorkoutTemplate = (workout: WorkoutTemplate) => {
    updateAndPersist((prev) => {
      const exists = prev.workouts.some((w) => w.id === workout.id);
      const workouts = exists
        ? prev.workouts.map((w) => (w.id === workout.id ? workout : w))
        : [...prev.workouts, workout];
      return { ...prev, workouts };
    });
  };

  const deleteWorkoutTemplate = (workoutId: string) => {
    updateAndPersist((prev) => ({
      ...prev,
      workouts: prev.workouts.filter((w) => w.id !== workoutId),
    }));
  };

  const toggleWorkoutScheduledDay = (workoutId: string, dayIndex: number) => {
    updateAndPersist((prev) => ({
      ...prev,
      workouts: prev.workouts.map((w) => {
        if (w.id !== workoutId) return w;
        const hasDay = w.scheduledDays.includes(dayIndex);
        const scheduledDays = hasDay
          ? w.scheduledDays.filter((d) => d !== dayIndex)
          : [...w.scheduledDays, dayIndex].sort((a, b) => a - b);
        return { ...w, scheduledDays };
      }),
    }));
  };

  const logCompletedWorkout = (log: Omit<WorkoutLog, 'id'>) => {
    const entry: WorkoutLog = {
      ...log,
      id: `wlog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      isSample: false,
    };
    updateAndPersist((prev) => ({
      ...prev,
      workoutLogs: [entry, ...prev.workoutLogs],
    }));
  };

  const deleteWorkoutLog = (logId: string) => {
    updateAndPersist((prev) => ({
      ...prev,
      workoutLogs: prev.workoutLogs.filter((l) => l.id !== logId),
    }));
  };

  const addActivity = (activity: Omit<ActivityLog, 'id'>) => {
    const entry: ActivityLog = {
      ...activity,
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      isSample: false,
    };
    updateAndPersist((prev) => ({
      ...prev,
      activities: [entry, ...prev.activities].sort((a, b) => b.date.localeCompare(a.date)),
    }));
  };

  const deleteActivity = (activityId: string) => {
    updateAndPersist((prev) => ({
      ...prev,
      activities: prev.activities.filter((a) => a.id !== activityId),
    }));
  };

  const addBodyMetric = (metric: Omit<BodyMetricEntry, 'id'>) => {
    const entry: BodyMetricEntry = {
      ...metric,
      id: `met-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      isSample: false,
    };
    updateAndPersist((prev) => ({
      ...prev,
      bodyMetrics: [...prev.bodyMetrics, entry].sort((a, b) => a.date.localeCompare(b.date)),
    }));
  };

  const deleteBodyMetric = (metricId: string) => {
    updateAndPersist((prev) => ({
      ...prev,
      bodyMetrics: prev.bodyMetrics.filter((m) => m.id !== metricId),
    }));
  };

  const updatePreferences = (partial: Partial<AppPreferences>) => {
    updateAndPersist((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...partial },
    }));
  };

  const clearSampleRecords = () => {
    updateAndPersist((prev) => ({
      ...prev,
      workoutLogs: prev.workoutLogs.filter((l) => !l.isSample),
      activities: prev.activities.filter((a) => !a.isSample),
      bodyMetrics: prev.bodyMetrics.filter((m) => !m.isSample),
      preferences: { ...prev.preferences, sampleDataCleared: true },
    }));
  };

  const restoreSampleData = () => {
    const fresh = createInitialSampleState();
    updateAndPersist((prev) => ({
      ...prev,
      workoutLogs: [
        ...prev.workoutLogs.filter((l) => !l.isSample),
        ...fresh.workoutLogs,
      ],
      activities: [
        ...prev.activities.filter((a) => !a.isSample),
        ...fresh.activities,
      ].sort((a, b) => b.date.localeCompare(a.date)),
      bodyMetrics: [
        ...prev.bodyMetrics.filter((m) => !m.isSample),
        ...fresh.bodyMetrics,
      ].sort((a, b) => a.date.localeCompare(b.date)),
      preferences: { ...prev.preferences, sampleDataCleared: false },
    }));
  };

  const importBackupData = (rawJson: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(rawJson);
      const normalized = normalizePersistedState(parsed);
      if (!normalized) {
        return {
          ok: false,
          message: 'O arquivo selecionado não parece ser um backup válido do Forma.',
        };
      }
      updateAndPersist(() => normalized);
      return {
        ok: true,
        message: 'Backup restaurado com sucesso neste dispositivo.',
      };
    } catch {
      return {
        ok: false,
        message: 'Não foi possível ler o arquivo JSON de backup.',
      };
    }
  };

  return (
    <FormaContext.Provider
      value={{
        isHydrated,
        storageError,
        activeTab,
        setActiveTab,
        state,
        hasAnySampleRecords,
        activeWorkoutSession,
        startWorkoutSession: (workout) => setActiveWorkoutSession(workout),
        closeWorkoutSession: () => setActiveWorkoutSession(null),
        editingWorkout,
        isCreatingWorkout,
        openEditWorkout: (workout) => {
          setIsCreatingWorkout(false);
          setEditingWorkout(workout);
        },
        openCreateWorkout: () => {
          setEditingWorkout(null);
          setIsCreatingWorkout(true);
        },
        closeWorkoutEditor: () => {
          setEditingWorkout(null);
          setIsCreatingWorkout(false);
        },
        isActivityModalOpen,
        activityModalDefaultDate,
        openActivityModal: (defaultDate?: string) => {
          setActivityModalDefaultDate(defaultDate ?? null);
          setIsActivityModalOpen(true);
        },
        closeActivityModal: () => {
          setIsActivityModalOpen(false);
          setActivityModalDefaultDate(null);
        },
        saveWorkoutTemplate,
        deleteWorkoutTemplate,
        toggleWorkoutScheduledDay,
        logCompletedWorkout,
        deleteWorkoutLog,
        addActivity,
        deleteActivity,
        addBodyMetric,
        deleteBodyMetric,
        updatePreferences,
        clearSampleRecords,
        restoreSampleData,
        importBackupData,
      }}
    >
      {children}
    </FormaContext.Provider>
  );
}

export function useForma() {
  const ctx = useContext(FormaContext);
  if (!ctx) {
    throw new Error('useForma deve ser usado dentro de FormaProvider');
  }
  return ctx;
}
