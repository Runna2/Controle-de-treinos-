export type NavTab = 'inicio' | 'treinos' | 'atividades' | 'evolucao' | 'alimentacao';

export type WorkoutCategory =
  | 'superiores'
  | 'gluteos_inferiores'
  | 'corpo_inteiro'
  | 'treino_resistido';

export const WORKOUT_CATEGORY_LABELS: Record<WorkoutCategory, string> = {
  superiores: 'Superiores',
  gluteos_inferiores: 'Glúteos e Inferiores',
  corpo_inteiro: 'Corpo Inteiro',
  treino_resistido: 'Treino Resistido',
};

export interface ExerciseItem {
  id: string;
  name: string;
  instructions: string;
  sets: number;
  reps: string;
  restSeconds: number;
  equipment: string;
}

export interface WorkoutTemplate {
  id: string;
  title: string;
  category: WorkoutCategory;
  estimatedMinutes: number;
  equipmentSummary: string;
  /** 0 = Segunda, 1 = Terça, ..., 6 = Domingo */
  scheduledDays: number[];
  exercises: ExerciseItem[];
  isSample?: boolean;
}

export interface WorkoutLog {
  id: string;
  workoutId: string;
  workoutTitle: string;
  category: WorkoutCategory;
  /** YYYY-MM-DD local date */
  date: string;
  durationMinutes: number;
  completedExercises: number;
  totalExercises: number;
  notes?: string;
  isSample?: boolean;
}

export type ActivityType = 'caminhada' | 'ciclismo';

export interface ActivityLog {
  id: string;
  type: ActivityType;
  /** YYYY-MM-DD local date */
  date: string;
  durationMinutes: number;
  distanceKm?: number;
  notes?: string;
  isSample?: boolean;
}

export interface BodyMetricEntry {
  id: string;
  /** YYYY-MM-DD local date */
  date: string;
  weightKg?: number;
  waistCm?: number;
  hipCm?: number;
  thighCm?: number;
  armCm?: number;
  notes?: string;
  isSample?: boolean;
}

export interface AppPreferences {
  userName: string;
  weeklyWorkoutGoal: number;
  sampleDataCleared: boolean;
}

export interface FormaPersistedState {
  version: number;
  workouts: WorkoutTemplate[];
  workoutLogs: WorkoutLog[];
  activities: ActivityLog[];
  bodyMetrics: BodyMetricEntry[];
  preferences: AppPreferences;
}
