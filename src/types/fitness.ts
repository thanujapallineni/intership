export type WorkoutType =
  | 'Cardio'
  | 'Strength'
  | 'Cycling'
  | 'Yoga'
  | 'HIIT'
  | 'Walking'
  | 'Swimming';

export type Intensity = 'Light' | 'Moderate' | 'Vigorous';

export type AppScreen =
  | 'dashboard'
  | 'add'
  | 'weekly'
  | 'history'
  | 'code';

export interface Workout {
  id: number;
  name: string;
  type: WorkoutType;
  durationMinutes: number;
  calories: number;
  steps: number;
  intensity: Intensity;
  date: string; // YYYY-MM-DD
  notes?: string;
  createdAt: string;
}

export interface DailyStepEntry {
  date: string; // YYYY-MM-DD
  manualSteps: number; // Extra walking steps logged outside workouts
}

export interface FitnessGoals {
  dailySteps: number;
  dailyCalories: number;
  dailyMinutes: number;
  userName: string;
}

export interface DaySummary {
  date: string;
  shortLabel: string;
  dayNum: string;
  fullLabel: string;
  steps: number;
  calories: number;
  minutes: number;
  workoutCount: number;
  goalMet: boolean;
}

export interface FitnessDatabaseState {
  workouts: Workout[];
  dailySteps: Record<string, number>;
  goals: FitnessGoals;
}
