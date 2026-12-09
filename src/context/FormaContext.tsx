import React, { createContext, useContext, useEffect, useState } from 'react';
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

const STORAGE_KEY = 'forma_wellness_state_v1';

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
}

const FormaContext = createContext<FormaContextValue | null>(null);

function loadStateFromStorage(): { state: FormaPersistedState; error: string | null } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { state: createInitialSampleState(), error: null };
    }
    const parsed = JSON.parse(raw) as Partial<FormaPersistedState>;
    if (!parsed || !Array.isArray(parsed.workouts) || !parsed.preferences) {
      return { state: createInitialSampleState(), error: null };
    }
    return {
      state: {
        version: 1,
        workouts: parsed.workouts,
        workoutLogs: Array.isArray(parsed.workoutLogs) ? parsed.workoutLogs : [],
        activities: Array.isArray(parsed.activities) ? parsed.activities : [],
        bodyMetrics: Array.isArray(parsed.bodyMetrics) ? parsed.bodyMetrics : [],
        preferences: {
          userName: parsed.preferences.userName ?? '',
          weeklyWorkoutGoal: parsed.preferences.weeklyWorkoutGoal ?? 2,
          sampleDataCleared: Boolean(parsed.preferences.sampleDataCleared),
        },
      },
      error: null,
    };
  } catch {
    return {
      state: createInitialSampleState(),
      error: 'Não foi possível ler os dados salvos neste navegador. Iniciamos com os planos padrão.',
    };
  }
}

export function FormaProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('inicio');
  const [state, setState] = useState<FormaPersistedState>(() => createInitialSampleState());

  // Global flow modals
  const [activeWorkoutSession, setActiveWorkoutSession] = useState<WorkoutTemplate | null>(null);
  const [editingWorkout, setEditingWorkout] = useState<WorkoutTemplate | null>(null);
  const [isCreatingWorkout, setIsCreatingWorkout] = useState(false);
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [activityModalDefaultDate, setActivityModalDefaultDate] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadStateFromStorage();
    setState(loaded.state);
    setStorageError(loaded.error);
    const timer = window.setTimeout(() => setIsHydrated(true), 120);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (storageError) setStorageError(null);
    } catch {
      setStorageError(
        'Não foi possível salvar no armazenamento local do navegador. Verifique o espaço disponível.'
      );
    }
  }, [state, isHydrated, storageError]);

  const hasAnySampleRecords =
    state.workoutLogs.some((l) => l.isSample) ||
    state.activities.some((a) => a.isSample) ||
    state.bodyMetrics.some((m) => m.isSample);

  const saveWorkoutTemplate = (workout: WorkoutTemplate) => {
    setState((prev) => {
      const exists = prev.workouts.some((w) => w.id === workout.id);
      const workouts = exists
        ? prev.workouts.map((w) => (w.id === workout.id ? workout : w))
        : [...prev.workouts, workout];
      return { ...prev, workouts };
    });
  };

  const deleteWorkoutTemplate = (workoutId: string) => {
    setState((prev) => ({
      ...prev,
      workouts: prev.workouts.filter((w) => w.id !== workoutId),
    }));
  };

  const toggleWorkoutScheduledDay = (workoutId: string, dayIndex: number) => {
    setState((prev) => ({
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
    setState((prev) => ({
      ...prev,
      workoutLogs: [entry, ...prev.workoutLogs],
    }));
  };

  const deleteWorkoutLog = (logId: string) => {
    setState((prev) => ({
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
    setState((prev) => ({
      ...prev,
      activities: [entry, ...prev.activities].sort((a, b) => b.date.localeCompare(a.date)),
    }));
  };

  const deleteActivity = (activityId: string) => {
    setState((prev) => ({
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
    setState((prev) => ({
      ...prev,
      bodyMetrics: [...prev.bodyMetrics, entry].sort((a, b) => a.date.localeCompare(b.date)),
    }));
  };

  const deleteBodyMetric = (metricId: string) => {
    setState((prev) => ({
      ...prev,
      bodyMetrics: prev.bodyMetrics.filter((m) => m.id !== metricId),
    }));
  };

  const updatePreferences = (partial: Partial<AppPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...partial },
    }));
  };

  const clearSampleRecords = () => {
    setState((prev) => ({
      ...prev,
      workoutLogs: prev.workoutLogs.filter((l) => !l.isSample),
      activities: prev.activities.filter((a) => !a.isSample),
      bodyMetrics: prev.bodyMetrics.filter((m) => !m.isSample),
      preferences: { ...prev.preferences, sampleDataCleared: true },
    }));
  };

  const restoreSampleData = () => {
    const fresh = createInitialSampleState();
    setState((prev) => ({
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
