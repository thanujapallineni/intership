import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Code2,
  History,
  LayoutDashboard,
  Moon,
  Plus,
  PlusCircle,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import type {
  AppScreen,
  FitnessDatabaseState,
  FitnessGoals,
  Workout,
} from './types/fitness';
import {
  createSeedState,
  loadFitnessState,
  saveFitnessState,
} from './lib/fitnessStore';
import { DashboardView } from './components/DashboardView';
import { AddWorkoutView } from './components/AddWorkoutView';
import { WeeklyProgressView } from './components/WeeklyProgressView';
import { WorkoutHistoryView } from './components/WorkoutHistoryView';
import { SourceCodeView } from './components/SourceCodeView';
import { GoalsModal, WorkoutDetailModal } from './components/Modals';

const AVATAR_URL = '/src/assets/images/athlete_avatar_1798202045051.jpg';
const THEME_STORAGE_KEY = 'fittrack_theme_v1';

const NAV_ITEMS: Array<{
  id: AppScreen;
  label: string;
  mobileLabel: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Home', icon: LayoutDashboard },
  { id: 'add', label: 'Add Workout', mobileLabel: 'Add', icon: PlusCircle },
  { id: 'weekly', label: 'Weekly Progress', mobileLabel: 'Weekly', icon: BarChart3 },
  { id: 'history', label: 'Workout History', mobileLabel: 'History', icon: History },
  { id: 'code', label: 'Source Code', mobileLabel: 'Code', icon: Code2 },
];

const SCREEN_TITLES: Record<AppScreen, string> = {
  dashboard: 'Home Dashboard',
  add: 'Add Workout',
  weekly: 'Weekly Progress',
  history: 'Workout History',
  code: 'Android Source Code',
};

export default function App() {
  const [state, setState] = useState<FitnessDatabaseState>(() => loadFitnessState());
  const [screen, setScreen] = useState<AppScreen>('dashboard');
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [inspectingWorkout, setInspectingWorkout] = useState<Workout | null>(null);
  const [goalsModalOpen, setGoalsModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    saveFitnessState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleNavigate = (next: AppScreen) => {
    if (next !== 'add') {
      setEditingWorkout(null);
    }
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddSteps = (dateKey: string, delta: number) => {
    setState((prev) => {
      const current = prev.dailySteps[dateKey] || 0;
      const next = Math.max(0, current + delta);
      return {
        ...prev,
        dailySteps: {
          ...prev.dailySteps,
          [dateKey]: next,
        },
      };
    });
    showToast(
      delta >= 0
        ? `Added ${delta.toLocaleString()} steps`
        : `Adjusted ${delta.toLocaleString()} steps`
    );
  };

  const handleSaveWorkout = (
    payload: Omit<Workout, 'id' | 'createdAt'>,
    existingId?: number
  ) => {
    setState((prev) => {
      if (existingId != null) {
        return {
          ...prev,
          workouts: prev.workouts.map((w) =>
            w.id === existingId ? { ...w, ...payload } : w
          ),
        };
      }
      const nextId =
        prev.workouts.reduce((max, w) => Math.max(max, w.id), 1000) + 1;
      const newWorkout: Workout = {
        ...payload,
        id: nextId,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        workouts: [newWorkout, ...prev.workouts],
      };
    });

    setEditingWorkout(null);
    showToast(existingId != null ? 'Workout updated' : 'Workout saved');
    setScreen('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditWorkout = (workout: Workout) => {
    setEditingWorkout(workout);
    setScreen('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteWorkout = (workoutId: number) => {
    setState((prev) => ({
      ...prev,
      workouts: prev.workouts.filter((w) => w.id !== workoutId),
    }));
    showToast('Workout deleted');
  };

  const handleSaveGoals = (nextGoals: FitnessGoals) => {
    setState((prev) => ({
      ...prev,
      goals: nextGoals,
    }));
    showToast('Daily goals updated');
  };

  const handleResetSampleData = () => {
    const fresh = createSeedState();
    setState(fresh);
    showToast('Restored 14 days of sample fitness records');
  };

  const initials = state.goals.userName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#f5f6f4] dark:bg-[#0e1110] text-[#121614] dark:text-[#f1f4f2] transition-colors">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#131715] lg:flex">
        <div className="flex h-16 items-center px-6 border-b border-[#eceee9] dark:border-[#202623]">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="font-display text-xl font-bold tracking-tight text-[#121614] dark:text-[#f1f4f2] whitespace-nowrap shrink-0"
          >
            FitTrack
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = screen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#121614] text-white dark:bg-[#f1f4f2] dark:text-[#121614]'
                    : 'text-[#5d6661] dark:text-[#96a09a] hover:bg-[#f2f4f0] hover:text-[#121614] dark:hover:bg-[#1d2320] dark:hover:text-white'
                }`}
              >
                <Icon size={18} strokeWidth={active ? 2.2 : 1.9} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#eceee9] dark:border-[#202623] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setGoalsModalOpen(true)}
              className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f7f8f6] dark:bg-[#1b211e] px-3 text-xs font-medium text-[#121614] dark:text-[#f1f4f2] hover:bg-[#eceee9] dark:hover:bg-[#242b27] transition-colors whitespace-nowrap"
            >
              <SlidersHorizontal size={13} /> Goals
            </button>
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f7f8f6] dark:bg-[#1b211e] text-[#121614] dark:text-[#f1f4f2] hover:bg-[#eceee9] dark:hover:bg-[#242b27] transition-colors"
            >
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setGoalsModalOpen(true)}
            className="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left hover:bg-[#f5f6f4] dark:hover:bg-[#1b211e] transition-colors"
          >
            {!avatarError ? (
              <img
                src={AVATAR_URL}
                alt={state.goals.userName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="h-9 w-9 rounded-full object-cover border border-[#e4e7e2] dark:border-[#2a312d] shrink-0"
              />
            ) : (
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#121614] text-xs font-semibold text-white dark:bg-[#f1f4f2] dark:text-[#121614]">
                {initials}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#121614] dark:text-[#f1f4f2]">
                {state.goals.userName}
              </p>
              <p className="truncate text-[11px] text-[#5d6661] dark:text-[#96a09a] tabular-nums">
                {state.goals.dailySteps.toLocaleString()} step goal
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#e4e7e2] dark:border-[#242a27] bg-white/95 dark:bg-[#131715]/95 backdrop-blur-md px-4 lg:hidden">
        <button
          type="button"
          onClick={() => handleNavigate('dashboard')}
          className="font-display text-lg font-bold tracking-tight text-[#121614] dark:text-[#f1f4f2] whitespace-nowrap shrink-0"
        >
          FitTrack
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#e4e7e2] dark:border-[#2a312d] text-[#121614] dark:text-[#f1f4f2]"
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            type="button"
            onClick={() => setGoalsModalOpen(true)}
            aria-label="Edit daily fitness goals"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#e4e7e2] dark:border-[#2a312d] text-[#121614] dark:text-[#f1f4f2]"
          >
            <SlidersHorizontal size={16} />
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('add')}
            className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#e84e24] px-3 text-xs font-medium text-white whitespace-nowrap shrink-0"
          >
            <Plus size={14} /> Log
          </button>
        </div>
      </header>

      {/* Main Content Shell */}
      <div className="lg:pl-[248px]">
        {/* Desktop Header */}
        <header className="sticky top-0 z-20 hidden h-16 items-center justify-between gap-8 border-b border-[#e4e7e2] dark:border-[#242a27] bg-[#f5f6f4]/90 dark:bg-[#0e1110]/90 backdrop-blur-md px-8 lg:flex">
          <div className="min-w-0">
            <h1 className="font-display text-lg font-semibold text-[#121614] dark:text-[#f1f4f2] truncate">
              {SCREEN_TITLES[screen]}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => handleNavigate('add')}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#e84e24] px-4 text-xs font-medium text-white transition-colors hover:bg-[#cf421b] whitespace-nowrap shrink-0"
          >
            <Plus size={15} strokeWidth={2.2} />
            Log Workout
          </button>
        </header>

        {/* Active Screen Viewport */}
        <main className="mx-auto w-full max-w-[1220px] px-4 pt-5 pb-24 sm:px-6 lg:px-8 lg:py-7">
          {screen === 'dashboard' && (
            <DashboardView
              state={state}
              onNavigate={handleNavigate}
              onAddSteps={handleAddSteps}
              onEditWorkout={handleEditWorkout}
              onDeleteWorkout={handleDeleteWorkout}
              onInspectWorkout={setInspectingWorkout}
            />
          )}
          {screen === 'add' && (
            <AddWorkoutView
              state={state}
              editingWorkout={editingWorkout}
              onSave={handleSaveWorkout}
              onCancelEdit={() => {
                setEditingWorkout(null);
                setScreen('history');
              }}
            />
          )}
          {screen === 'weekly' && <WeeklyProgressView state={state} />}
          {screen === 'history' && (
            <WorkoutHistoryView
              state={state}
              onAddNew={() => handleNavigate('add')}
              onEditWorkout={handleEditWorkout}
              onDeleteWorkout={handleDeleteWorkout}
              onInspectWorkout={setInspectingWorkout}
              onResetSampleData={handleResetSampleData}
              onToast={showToast}
            />
          )}
          {screen === 'code' && <SourceCodeView onToast={showToast} />}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-5 h-16 border-t border-[#e4e7e2] dark:border-[#242a27] bg-white/95 dark:bg-[#131715]/95 backdrop-blur-md lg:hidden"
        aria-label="Mobile Navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = screen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                active
                  ? 'text-[#e84e24]'
                  : 'text-[#5d6661] dark:text-[#96a09a]'
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.3 : 1.8} />
              <span className="truncate">{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Detail & Goals Modals */}
      <WorkoutDetailModal
        workout={inspectingWorkout}
        onClose={() => setInspectingWorkout(null)}
        onEdit={handleEditWorkout}
        onDelete={handleDeleteWorkout}
      />

      <GoalsModal
        open={goalsModalOpen}
        goals={state.goals}
        onClose={() => setGoalsModalOpen(false)}
        onSave={handleSaveGoals}
      />

      {/* Toast Confirmation */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 inline-flex items-center gap-2 rounded-xl bg-[#121614] dark:bg-[#f1f4f2] px-4 py-2.5 text-xs font-medium text-white dark:text-[#121614] shadow-lg animate-panel"
        >
          <CheckCircle2 size={15} className="text-[#34d399] dark:text-[#0f9d6b] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
