import { useMemo, useState } from 'react';
import {
  Check,
  Database,
  Download,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  FitnessDatabaseState,
  Workout,
  WorkoutType,
} from '../types/fitness';
import {
  WORKOUT_TYPES,
  exportDatabaseAsSQL,
  exportWorkoutsAsCSV,
  formatReadableDate,
} from '../lib/fitnessStore';
import { WorkoutIcon } from './WorkoutIcon';

type SortMode = 'newest' | 'oldest' | 'calories' | 'duration';

interface WorkoutHistoryViewProps {
  state: FitnessDatabaseState;
  onAddNew: () => void;
  onEditWorkout: (workout: Workout) => void;
  onDeleteWorkout: (workoutId: number) => void;
  onInspectWorkout: (workout: Workout) => void;
  onResetSampleData: () => void;
  onToast: (message: string) => void;
}

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function WorkoutHistoryView({
  state,
  onAddNew,
  onEditWorkout,
  onDeleteWorkout,
  onInspectWorkout,
  onResetSampleData,
  onToast,
}: WorkoutHistoryViewProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | WorkoutType>('All');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = state.workouts.filter((w) => {
      if (typeFilter !== 'All' && w.type !== typeFilter) return false;
      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        w.type.toLowerCase().includes(q) ||
        (w.notes || '').toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortMode) {
        case 'oldest':
          return a.date === b.date ? a.id - b.id : a.date.localeCompare(b.date);
        case 'calories':
          return b.calories - a.calories;
        case 'duration':
          return b.durationMinutes - a.durationMinutes;
        case 'newest':
        default:
          return a.date === b.date ? b.id - a.id : b.date.localeCompare(a.date);
      }
    });
  }, [state.workouts, search, typeFilter, sortMode]);

  const totalCalories = filtered.reduce((s, w) => s + w.calories, 0);
  const totalMinutes = filtered.reduce((s, w) => s + w.durationMinutes, 0);

  return (
    <div className="space-y-6 animate-panel">
      {/* Title + Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#121614] dark:text-[#f1f4f2]">
            Workout History
          </h2>
          <p className="mt-0.5 text-sm text-[#5d6661] dark:text-[#96a09a] tabular-nums">
            {filtered.length} record{filtered.length === 1 ? '' : 's'}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {totalMinutes} min
            <span className="mx-1.5" aria-hidden="true">·</span>
            {totalCalories.toLocaleString()} kcal burned
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              triggerDownload(
                exportWorkoutsAsCSV(filtered),
                'fittrack_workouts.csv',
                'text/csv;charset=utf-8'
              );
              onToast('Exported fittrack_workouts.csv');
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-white dark:bg-[#161b18] px-3.5 text-xs font-medium text-[#121614] dark:text-[#f1f4f2] hover:bg-[#f5f6f4] dark:hover:bg-[#232926] whitespace-nowrap"
          >
            <Download size={14} /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => {
              triggerDownload(
                exportDatabaseAsSQL(state),
                'fittrack_backup.sql',
                'application/sql;charset=utf-8'
              );
              onToast('Exported SQLite script (fittrack_backup.sql)');
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-white dark:bg-[#161b18] px-3.5 text-xs font-medium text-[#121614] dark:text-[#f1f4f2] hover:bg-[#f5f6f4] dark:hover:bg-[#232926] whitespace-nowrap"
          >
            <Database size={14} /> Export SQL
          </button>
          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#e84e24] px-4 text-xs font-medium text-white hover:bg-[#cf421b] whitespace-nowrap"
          >
            <Plus size={14} /> Add Workout
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] p-4 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77807b]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by exercise name, type, or notes..."
              aria-label="Search workout history"
              className="w-full min-h-[42px] rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f9faf9] dark:bg-[#111513] pl-10 pr-3.5 text-sm text-[#121614] dark:text-[#f1f4f2] placeholder:text-[#868f8a]"
            />
          </div>
          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            aria-label="Sort workouts"
            className="min-h-[42px] rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f9faf9] dark:bg-[#111513] px-3.5 text-xs font-medium text-[#121614] dark:text-[#f1f4f2]"
          >
            <option value="newest">Sort: Newest first</option>
            <option value="oldest">Sort: Oldest first</option>
            <option value="calories">Sort: Most calories</option>
            <option value="duration">Sort: Longest duration</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto fit-scroll pb-0.5">
          {(['All', ...WORKOUT_TYPES] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTypeFilter(item)}
              className={`min-h-[34px] rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                typeFilter === item
                  ? 'bg-[#121614] text-white dark:bg-[#f1f4f2] dark:text-[#121614]'
                  : 'bg-[#f4f5f2] dark:bg-[#1f2522] text-[#5d6661] dark:text-[#96a09a] hover:text-[#121614] dark:hover:text-white'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Table / List */}
      <div className="rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-display text-lg font-semibold text-[#121614] dark:text-[#f1f4f2]">
              No matching workouts
            </p>
            <p className="mt-1 text-sm text-[#5d6661] dark:text-[#96a09a]">
              {state.workouts.length === 0
                ? 'Your local database is currently empty. Add a workout or restore demo data.'
                : 'Try clearing your search term or selecting a different workout type.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onAddNew}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#e84e24] px-5 text-xs font-medium text-white hover:bg-[#cf421b]"
              >
                <Plus size={14} /> Log Workout
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setTypeFilter('All');
                  if (state.workouts.length === 0) onResetSampleData();
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] px-4 text-xs font-medium text-[#121614] dark:text-[#f1f4f2]"
              >
                <RotateCcw size={13} />
                {state.workouts.length === 0 ? 'Restore Sample Data' : 'Clear Filters'}
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto fit-scroll">
            <table className="w-full text-left text-sm border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-[#e4e7e2] dark:border-[#242a27] bg-[#f9faf9] dark:bg-[#1a201d] text-xs font-medium text-[#5d6661] dark:text-[#96a09a]">
                  <th className="py-3 pl-5 pr-3">Exercise</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3 text-right">Duration</th>
                  <th className="py-3 px-3 text-right">Steps</th>
                  <th className="py-3 px-3 text-right">Calories</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eceee9] dark:divide-[#242a27]">
                {filtered.map((w) => (
                  <tr
                    key={w.id}
                    className="group hover:bg-[#f7f8f6] dark:hover:bg-[#1c221f] transition-colors"
                  >
                    <td className="py-3 pl-5 pr-3">
                      <button
                        type="button"
                        onClick={() => onInspectWorkout(w)}
                        className="flex items-center gap-3 text-left min-w-0"
                      >
                        <WorkoutIcon type={w.type} size={16} />
                        <div className="min-w-0">
                          <p className="font-medium text-[#121614] dark:text-[#f1f4f2] group-hover:text-[#e84e24] transition-colors truncate max-w-[260px]">
                            {w.name}
                          </p>
                          <p className="text-xs text-[#5d6661] dark:text-[#96a09a]">
                            {w.type}
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            {w.intensity}
                          </p>
                        </div>
                      </button>
                    </td>
                    <td className="py-3 px-3 text-xs text-[#5d6661] dark:text-[#96a09a] tabular-nums whitespace-nowrap">
                      {formatReadableDate(w.date)}
                      <span className="block text-[11px] font-mono opacity-80">{w.date}</span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-[#121614] dark:text-[#f1f4f2] whitespace-nowrap">
                      {w.durationMinutes} min
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-[#5d6661] dark:text-[#96a09a] whitespace-nowrap">
                      {w.steps > 0 ? w.steps.toLocaleString() : '—'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs font-semibold tabular-nums text-[#e84e24] whitespace-nowrap">
                      {w.calories.toLocaleString()} kcal
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditWorkout(w)}
                          aria-label={`Edit ${w.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5d6661] hover:bg-[#e8ebe6] hover:text-[#121614] dark:text-[#96a09a] dark:hover:bg-[#2a312d] dark:hover:text-white transition-colors"
                        >
                          <Edit3 size={14} />
                        </button>
                        {confirmDeleteId === w.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteWorkout(w.id);
                              setConfirmDeleteId(null);
                            }}
                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#dc2626] px-2.5 text-xs font-medium text-white"
                          >
                            <Check size={13} /> Delete
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(w.id)}
                            aria-label={`Delete ${w.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5d6661] hover:bg-[#fee2e2] hover:text-[#dc2626] dark:text-[#96a09a] dark:hover:bg-[#3a1f1f] transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer Utility */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-[#5d6661] dark:text-[#96a09a]">
        <span>
          Stored locally in your browser using the same table schema as Android{' '}
          <span className="font-mono">fittrack.db</span>.
        </span>
        <button
          type="button"
          onClick={onResetSampleData}
          className="inline-flex items-center gap-1.5 font-medium text-[#121614] dark:text-[#f1f4f2] hover:text-[#e84e24] transition-colors"
        >
          <RotateCcw size={12} /> Reset Sample Workouts
        </button>
      </div>
    </div>
  );
}
