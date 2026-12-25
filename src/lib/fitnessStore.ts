import type {
  DaySummary,
  FitnessDatabaseState,
  FitnessGoals,
  Intensity,
  Workout,
  WorkoutType,
} from '../types/fitness';

export const STORAGE_KEY = 'fittrack_sqlite_store_v1';

export const WORKOUT_TYPES: WorkoutType[] = [
  'Cardio',
  'Strength',
  'Cycling',
  'Yoga',
  'HIIT',
  'Walking',
  'Swimming',
];

export const WORKOUT_TYPE_META: Record<
  WorkoutType,
  {
    color: string;
    softBg: string;
    darkSoftBg: string;
    calPerMin: number;
    stepsPerMin: number;
  }
> = {
  Cardio: {
    color: '#e84e24',
    softBg: '#fdf0ec',
    darkSoftBg: '#2e1b16',
    calPerMin: 10.2,
    stepsPerMin: 135,
  },
  Strength: {
    color: '#2563eb',
    softBg: '#eff4fe',
    darkSoftBg: '#162135',
    calPerMin: 6.8,
    stepsPerMin: 18,
  },
  Cycling: {
    color: '#0891b2',
    softBg: '#ecfafd',
    darkSoftBg: '#12282e',
    calPerMin: 8.6,
    stepsPerMin: 0,
  },
  Yoga: {
    color: '#0f9d6b',
    softBg: '#ecf8f3',
    darkSoftBg: '#132920',
    calPerMin: 3.6,
    stepsPerMin: 6,
  },
  HIIT: {
    color: '#d97706',
    softBg: '#fef6e8',
    darkSoftBg: '#2d2211',
    calPerMin: 11.4,
    stepsPerMin: 95,
  },
  Walking: {
    color: '#0d9488',
    softBg: '#edf9f7',
    darkSoftBg: '#122926',
    calPerMin: 4.5,
    stepsPerMin: 105,
  },
  Swimming: {
    color: '#4f46e5',
    softBg: '#f0f0fe',
    darkSoftBg: '#1c1b36',
    calPerMin: 9.2,
    stepsPerMin: 0,
  },
};

export const INTENSITY_MULTIPLIER: Record<Intensity, number> = {
  Light: 0.8,
  Moderate: 1.0,
  Vigorous: 1.25,
};

export const WORKOUT_PRESETS: Array<{
  name: string;
  type: WorkoutType;
  durationMinutes: number;
  intensity: Intensity;
}> = [
  { name: 'Morning 5K Run', type: 'Cardio', durationMinutes: 28, intensity: 'Vigorous' },
  { name: 'Upper Body Push', type: 'Strength', durationMinutes: 45, intensity: 'Moderate' },
  { name: 'Evening Park Walk', type: 'Walking', durationMinutes: 35, intensity: 'Light' },
  { name: 'HIIT Core Circuit', type: 'HIIT', durationMinutes: 20, intensity: 'Vigorous' },
  { name: 'Mobility Flow Yoga', type: 'Yoga', durationMinutes: 30, intensity: 'Light' },
  { name: 'Hill Climb Cycling', type: 'Cycling', durationMinutes: 40, intensity: 'Moderate' },
];

export const DEFAULT_GOALS: FitnessGoals = {
  dailySteps: 10000,
  dailyCalories: 600,
  dailyMinutes: 60,
  userName: 'Maya Patel',
};

export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(dateKey: string, delta: number): string {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + delta);
  return toLocalDateKey(date);
}

export function formatReadableDate(dateKey: string): string {
  const today = toLocalDateKey();
  if (dateKey === today) return 'Today';
  if (dateKey === addDays(today, -1)) return 'Yesterday';
  const date = parseDateKey(dateKey);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function estimateCalories(
  type: WorkoutType,
  durationMinutes: number,
  intensity: Intensity
): number {
  const safeDuration = Math.max(0, Number.isFinite(durationMinutes) ? durationMinutes : 0);
  const raw =
    safeDuration * WORKOUT_TYPE_META[type].calPerMin * INTENSITY_MULTIPLIER[intensity];
  return Math.round(raw);
}

export function estimateSteps(
  type: WorkoutType,
  durationMinutes: number,
  intensity: Intensity
): number {
  const safeDuration = Math.max(0, Number.isFinite(durationMinutes) ? durationMinutes : 0);
  const factor = intensity === 'Vigorous' ? 1.15 : intensity === 'Light' ? 0.88 : 1.0;
  return Math.round(safeDuration * WORKOUT_TYPE_META[type].stepsPerMin * factor);
}

export function createSeedState(): FitnessDatabaseState {
  const today = toLocalDateKey();
  const seedWorkouts: Array<{
    offset: number;
    name: string;
    type: WorkoutType;
    durationMinutes: number;
    intensity: Intensity;
    notes: string;
  }> = [
    {
      offset: 0,
      name: 'Morning Waterfront Run',
      type: 'Cardio',
      durationMinutes: 32,
      intensity: 'Vigorous',
      notes: 'Steady negative split along the river path.',
    },
    {
      offset: 0,
      name: 'Core & Shoulder Mobility',
      type: 'Yoga',
      durationMinutes: 18,
      intensity: 'Light',
      notes: 'Post-run hip opener and shoulder stretch.',
    },
    {
      offset: -1,
      name: 'Full Body Kettlebell Circuit',
      type: 'Strength',
      durationMinutes: 46,
      intensity: 'Moderate',
      notes: '4 rounds of goblet squats, swings, and presses.',
    },
    {
      offset: -1,
      name: 'Brisk Lunchtime Walk',
      type: 'Walking',
      durationMinutes: 25,
      intensity: 'Moderate',
      notes: 'Outdoor loop around campus park.',
    },
    {
      offset: -2,
      name: 'Interval Sprint HIIT',
      type: 'HIIT',
      durationMinutes: 24,
      intensity: 'Vigorous',
      notes: '30s work / 30s rest metabolic finisher.',
    },
    {
      offset: -3,
      name: 'Endurance Road Ride',
      type: 'Cycling',
      durationMinutes: 52,
      intensity: 'Moderate',
      notes: 'Smooth cadence on rolling hills.',
    },
    {
      offset: -4,
      name: 'Upper Body Strength',
      type: 'Strength',
      durationMinutes: 48,
      intensity: 'Vigorous',
      notes: 'Progressive overload on dumbbell rows and bench.',
    },
    {
      offset: -5,
      name: 'Recovery Swim Laps',
      type: 'Swimming',
      durationMinutes: 35,
      intensity: 'Moderate',
      notes: '1,200m freestyle with easy breathing drills.',
    },
    {
      offset: -6,
      name: 'Sunday Trail Walk',
      type: 'Walking',
      durationMinutes: 55,
      intensity: 'Light',
      notes: 'Long scenic walk with friends.',
    },
    {
      offset: -7,
      name: 'Tempo Park Run',
      type: 'Cardio',
      durationMinutes: 36,
      intensity: 'Vigorous',
      notes: 'Strong pace through the middle 3 km.',
    },
    {
      offset: -8,
      name: 'Lower Body Hypertrophy',
      type: 'Strength',
      durationMinutes: 50,
      intensity: 'Moderate',
      notes: 'Romanian deadlifts, lunges, and calf raises.',
    },
    {
      offset: -9,
      name: 'Evening Vinyasa Flow',
      type: 'Yoga',
      durationMinutes: 35,
      intensity: 'Light',
      notes: 'Wind-down breathing and balance work.',
    },
    {
      offset: -10,
      name: 'Cycling Cadence Intervals',
      type: 'Cycling',
      durationMinutes: 42,
      intensity: 'Vigorous',
      notes: 'High RPM spin intervals on indoor trainer.',
    },
    {
      offset: -11,
      name: 'Tabata Conditioning',
      type: 'HIIT',
      durationMinutes: 22,
      intensity: 'Vigorous',
      notes: 'Burpees, mountain climbers, and jump rope.',
    },
    {
      offset: -12,
      name: 'Morning Neighborhood Walk',
      type: 'Walking',
      durationMinutes: 38,
      intensity: 'Light',
      notes: 'Relaxed morning sunlight stroll.',
    },
    {
      offset: -13,
      name: '5K Progression Run',
      type: 'Cardio',
      durationMinutes: 30,
      intensity: 'Moderate',
      notes: 'Consistent pacing across all five kilometers.',
    },
  ];

  const workouts: Workout[] = seedWorkouts.map((entry, index) => {
    const date = addDays(today, entry.offset);
    return {
      id: 1000 + index + 1,
      name: entry.name,
      type: entry.type,
      durationMinutes: entry.durationMinutes,
      calories: estimateCalories(entry.type, entry.durationMinutes, entry.intensity),
      steps: estimateSteps(entry.type, entry.durationMinutes, entry.intensity),
      intensity: entry.intensity,
      date,
      notes: entry.notes,
      createdAt: `${date}T07:30:00.000Z`,
    };
  });

  const dailySteps: Record<string, number> = {
    [today]: 3240,
    [addDays(today, -1)]: 7450,
    [addDays(today, -2)]: 6320,
    [addDays(today, -3)]: 10180,
    [addDays(today, -4)]: 8140,
    [addDays(today, -5)]: 7620,
    [addDays(today, -6)]: 5410,
    [addDays(today, -7)]: 4920,
    [addDays(today, -8)]: 7950,
    [addDays(today, -9)]: 6200,
    [addDays(today, -10)]: 8940,
    [addDays(today, -11)]: 5800,
    [addDays(today, -12)]: 4720,
    [addDays(today, -13)]: 4680,
  };

  return {
    workouts,
    dailySteps,
    goals: DEFAULT_GOALS,
  };
}

export function loadFitnessState(): FitnessDatabaseState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      saveFitnessState(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<FitnessDatabaseState>;
    if (!parsed || !Array.isArray(parsed.workouts)) {
      const seed = createSeedState();
      saveFitnessState(seed);
      return seed;
    }
    return {
      workouts: parsed.workouts,
      dailySteps: parsed.dailySteps && typeof parsed.dailySteps === 'object' ? parsed.dailySteps : {},
      goals: {
        dailySteps: Number(parsed.goals?.dailySteps) || DEFAULT_GOALS.dailySteps,
        dailyCalories: Number(parsed.goals?.dailyCalories) || DEFAULT_GOALS.dailyCalories,
        dailyMinutes: Number(parsed.goals?.dailyMinutes) || DEFAULT_GOALS.dailyMinutes,
        userName: parsed.goals?.userName?.trim() || DEFAULT_GOALS.userName,
      },
    };
  } catch {
    return createSeedState();
  }
}

export function saveFitnessState(state: FitnessDatabaseState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function getDaySummary(
  state: FitnessDatabaseState,
  dateKey: string
): DaySummary {
  const dateObj = parseDateKey(dateKey);
  const matching = state.workouts.filter((w) => w.date === dateKey);
  const workoutSteps = matching.reduce((sum, w) => sum + (w.steps || 0), 0);
  const manualSteps = state.dailySteps[dateKey] || 0;
  const steps = workoutSteps + manualSteps;
  const workoutCalories = matching.reduce((sum, w) => sum + (w.calories || 0), 0);
  // Subtle baseline walking calorie burn for manually logged steps (~0.035 kcal per step)
  const stepCalories = Math.round(manualSteps * 0.035);
  const calories = workoutCalories + stepCalories;
  const minutes = matching.reduce((sum, w) => sum + (w.durationMinutes || 0), 0);

  return {
    date: dateKey,
    shortLabel: dateObj.toLocaleDateString('en-US', { weekday: 'short' }),
    dayNum: String(dateObj.getDate()),
    fullLabel: dateObj.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }),
    steps,
    calories,
    minutes,
    workoutCount: matching.length,
    goalMet: steps >= state.goals.dailySteps || calories >= state.goals.dailyCalories,
  };
}

export function getWindowSummaries(
  state: FitnessDatabaseState,
  endDateKey: string,
  days = 7
): DaySummary[] {
  const list: DaySummary[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    list.push(getDaySummary(state, addDays(endDateKey, -i)));
  }
  return list;
}

export function computeActiveStreak(state: FitnessDatabaseState): number {
  const today = toLocalDateKey();
  let streak = 0;
  for (let i = 0; i < 60; i += 1) {
    const key = addDays(today, -i);
    const summary = getDaySummary(state, key);
    if (summary.workoutCount > 0 || summary.steps >= state.goals.dailySteps * 0.6) {
      streak += 1;
    } else if (i === 0) {
      // Allow today to still be in progress without breaking yesterday's streak
      continue;
    } else {
      break;
    }
  }
  return streak;
}

export function exportWorkoutsAsCSV(workouts: Workout[]): string {
  const headers = [
    'id',
    'name',
    'type',
    'duration_minutes',
    'calories',
    'steps',
    'intensity',
    'date',
    'notes',
  ];
  const escapeCell = (value: string | number) => {
    const str = String(value ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const rows = [...workouts]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map((w) =>
      [
        w.id,
        w.name,
        w.type,
        w.durationMinutes,
        w.calories,
        w.steps,
        w.intensity,
        w.date,
        w.notes || '',
      ]
        .map(escapeCell)
        .join(',')
    );
  return [headers.join(','), ...rows].join('\n');
}

export function exportDatabaseAsSQL(state: FitnessDatabaseState): string {
  const escapeSql = (val: string) => val.replace(/'/g, "''");
  const lines: string[] = [
    '-- FitTrack SQLite Export',
    '-- Compatible with DatabaseHelper.java (fittrack.db)',
    '',
    'CREATE TABLE IF NOT EXISTS workouts (',
    '    id INTEGER PRIMARY KEY AUTOINCREMENT,',
    '    exercise_name TEXT NOT NULL,',
    '    exercise_type TEXT NOT NULL,',
    '    duration_minutes INTEGER NOT NULL,',
    '    calories INTEGER NOT NULL,',
    '    steps INTEGER DEFAULT 0,',
    '    intensity TEXT DEFAULT \'Moderate\',',
    '    workout_date TEXT NOT NULL,',
    '    notes TEXT',
    ');',
    '',
    'CREATE TABLE IF NOT EXISTS daily_steps (',
    '    step_date TEXT PRIMARY KEY,',
    '    steps_count INTEGER NOT NULL DEFAULT 0',
    ');',
    '',
    '-- Workout Records',
  ];

  for (const w of [...state.workouts].sort((a, b) => a.date.localeCompare(b.date))) {
    lines.push(
      `INSERT INTO workouts (exercise_name, exercise_type, duration_minutes, calories, steps, intensity, workout_date, notes) VALUES ('${escapeSql(w.name)}', '${escapeSql(w.type)}', ${w.durationMinutes}, ${w.calories}, ${w.steps}, '${escapeSql(w.intensity)}', '${escapeSql(w.date)}', '${escapeSql(w.notes || '')}');`
    );
  }

  lines.push('', '-- Daily Manual Step Logs');
  for (const [dateKey, count] of Object.entries(state.dailySteps).sort(([a], [b]) =>
    a.localeCompare(b)
  )) {
    lines.push(
      `INSERT OR REPLACE INTO daily_steps (step_date, steps_count) VALUES ('${escapeSql(dateKey)}', ${Math.max(0, Math.round(count))});`
    );
  }

  return lines.join('\n');
}
