import { useEffect, useState } from 'react';
import { Calculator, Check, RotateCcw } from 'lucide-react';
import type {
  FitnessDatabaseState,
  Intensity,
  Workout,
  WorkoutType,
} from '../types/fitness';
import {
  WORKOUT_PRESETS,
  WORKOUT_TYPES,
  estimateCalories,
  estimateSteps,
  getDaySummary,
  toLocalDateKey,
} from '../lib/fitnessStore';
import { ProgressRing } from './ProgressRing';

interface AddWorkoutViewProps {
  state: FitnessDatabaseState;
  editingWorkout: Workout | null;
  onSave: (workout: Omit<Workout, 'id' | 'createdAt'>, existingId?: number) => void;
  onCancelEdit: () => void;
}

const STUDIO_BANNER_URL = '/src/assets/images/workout_banner_studio_1798202046109.jpg';
const INTENSITIES: Intensity[] = ['Light', 'Moderate', 'Vigorous'];

export function AddWorkoutView({
  state,
  editingWorkout,
  onSave,
  onCancelEdit,
}: AddWorkoutViewProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<WorkoutType>('Cardio');
  const [intensity, setIntensity] = useState<Intensity>('Moderate');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [calories, setCalories] = useState(estimateCalories('Cardio', 30, 'Moderate'));
  const [steps, setSteps] = useState(estimateSteps('Cardio', 30, 'Moderate'));
  const [caloriesEdited, setCaloriesEdited] = useState(false);
  const [stepsEdited, setStepsEdited] = useState(false);
  const [date, setDate] = useState(toLocalDateKey());
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [bannerError, setBannerError] = useState(false);

  useEffect(() => {
    if (editingWorkout) {
      setName(editingWorkout.name);
      setType(editingWorkout.type);
      setIntensity(editingWorkout.intensity);
      setDurationMinutes(editingWorkout.durationMinutes);
      setCalories(editingWorkout.calories);
      setSteps(editingWorkout.steps);
      setDate(editingWorkout.date);
      setNotes(editingWorkout.notes || '');
      setCaloriesEdited(true);
      setStepsEdited(true);
      setError('');
    }
  }, [editingWorkout]);

  const recalcIfAuto = (
    nextType: WorkoutType,
    nextDuration: number,
    nextIntensity: Intensity
  ) => {
    if (!caloriesEdited) {
      setCalories(estimateCalories(nextType, nextDuration, nextIntensity));
    }
    if (!stepsEdited) {
      setSteps(estimateSteps(nextType, nextDuration, nextIntensity));
    }
  };

  const applyEstimate = () => {
    setCalories(estimateCalories(type, durationMinutes, intensity));
    setSteps(estimateSteps(type, durationMinutes, intensity));
    setCaloriesEdited(false);
    setStepsEdited(false);
  };

  const applyPreset = (preset: (typeof WORKOUT_PRESETS)[number]) => {
    setName(preset.name);
    setType(preset.type);
    setDurationMinutes(preset.durationMinutes);
    setIntensity(preset.intensity);
    setCalories(estimateCalories(preset.type, preset.durationMinutes, preset.intensity));
    setSteps(estimateSteps(preset.type, preset.durationMinutes, preset.intensity));
    setCaloriesEdited(false);
    setStepsEdited(false);
    setError('');
  };

  const resetForm = () => {
    setName('');
    setType('Cardio');
    setIntensity('Moderate');
    setDurationMinutes(30);
    setCalories(estimateCalories('Cardio', 30, 'Moderate'));
    setSteps(estimateSteps('Cardio', 30, 'Moderate'));
    setCaloriesEdited(false);
    setStepsEdited(false);
    setDate(toLocalDateKey());
    setNotes('');
    setError('');
    if (editingWorkout) {
      onCancelEdit();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Enter an exercise name to save this workout.');
      return;
    }
    if (!durationMinutes || durationMinutes <= 0) {
      setError('Duration must be at least 1 minute.');
      return;
    }
    setError('');
    onSave(
      {
        name: name.trim(),
        type,
        intensity,
        durationMinutes: Math.round(durationMinutes),
        calories: Math.max(0, Math.round(calories)),
        steps: Math.max(0, Math.round(steps)),
        date: date || toLocalDateKey(),
        notes: notes.trim(),
      },
      editingWorkout?.id
    );
  };

  // Compute live goal impact preview for the chosen date
  const baseSummary = getDaySummary(state, date || toLocalDateKey());
  const prevWorkoutCalories =
    editingWorkout && editingWorkout.date === date ? editingWorkout.calories : 0;
  const prevWorkoutSteps =
    editingWorkout && editingWorkout.date === date ? editingWorkout.steps : 0;
  const prevWorkoutMinutes =
    editingWorkout && editingWorkout.date === date ? editingWorkout.durationMinutes : 0;

  const projectedCalories = Math.max(0, baseSummary.calories - prevWorkoutCalories + calories);
  const projectedSteps = Math.max(0, baseSummary.steps - prevWorkoutSteps + steps);
  const projectedMinutes = Math.max(0, baseSummary.minutes - prevWorkoutMinutes + durationMinutes);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start animate-panel">
      {/* Main Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] p-6 sm:p-8 lg:col-span-7 space-y-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#121614] dark:text-[#f1f4f2]">
              {editingWorkout ? 'Edit Workout' : 'Log a Workout'}
            </h2>
            <p className="mt-1 text-sm text-[#5d6661] dark:text-[#96a09a]">
              Record exercise type, duration, calories burned, and date to your local FitTrack log.
            </p>
          </div>
          {editingWorkout && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] px-3.5 py-2 text-xs font-medium text-[#5d6661] hover:text-[#121614] dark:text-[#96a09a] dark:hover:text-white whitespace-nowrap"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {/* Quick presets */}
        {!editingWorkout && (
          <div>
            <p className="text-xs font-medium text-[#5d6661] dark:text-[#96a09a] mb-2">
              Quick Templates
            </p>
            <div className="flex flex-wrap gap-2">
              {WORKOUT_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="rounded-lg border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f7f8f6] dark:bg-[#1d2320] px-3 py-1.5 text-xs font-medium text-[#121614] dark:text-[#f1f4f2] transition-colors hover:border-[#e84e24] hover:text-[#e84e24] whitespace-nowrap"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label
              htmlFor="workout-name"
              className="block text-xs font-medium text-[#121614] dark:text-[#f1f4f2] mb-1.5"
            >
              Exercise Name
            </label>
            <input
              id="workout-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Morning 5K Run, Full Body Strength"
              className="w-full min-h-[44px] rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f9faf9] dark:bg-[#111513] px-3.5 text-sm text-[#121614] dark:text-[#f1f4f2] placeholder:text-[#868f8a]"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#121614] dark:text-[#f1f4f2] mb-1.5">
              Exercise Type
            </span>
            <div className="flex flex-wrap gap-2">
              {WORKOUT_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setType(t);
                    recalcIfAuto(t, durationMinutes, intensity);
                  }}
                  className={`min-h-[40px] rounded-xl px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                    type === t
                      ? 'border-[#121614] bg-[#121614] text-white dark:border-[#f1f4f2] dark:bg-[#f1f4f2] dark:text-[#121614]'
                      : 'border-[#e4e7e2] dark:border-[#2a312d] bg-white dark:bg-[#1c221f] text-[#5d6661] dark:text-[#96a09a] hover:text-[#121614] dark:hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-xs font-medium text-[#121614] dark:text-[#f1f4f2] mb-1.5">
                Intensity
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#f1f3ef] dark:bg-[#1e2421] p-1">
                {INTENSITIES.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => {
                      setIntensity(level);
                      recalcIfAuto(type, durationMinutes, level);
                    }}
                    className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      intensity === level
                        ? 'bg-white dark:bg-[#2b332f] text-[#121614] dark:text-[#f1f4f2] shadow-sm'
                        : 'text-[#5d6661] dark:text-[#96a09a]'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="workout-date"
                className="block text-xs font-medium text-[#121614] dark:text-[#f1f4f2] mb-1.5"
              >
                Workout Date
              </label>
              <input
                id="workout-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[46px] rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f9faf9] dark:bg-[#111513] px-3.5 text-sm font-mono text-[#121614] dark:text-[#f1f4f2]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="workout-duration"
                className="text-xs font-medium text-[#121614] dark:text-[#f1f4f2]"
              >
                Duration (minutes)
              </label>
              <span className="font-mono text-xs font-semibold text-[#2563eb] tabular-nums">
                {durationMinutes} min
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={5}
                max={180}
                step={1}
                value={Math.min(180, Math.max(5, durationMinutes))}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setDurationMinutes(next);
                  recalcIfAuto(type, next, intensity);
                }}
                aria-label="Workout duration slider"
                className="flex-1 accent-[#e84e24]"
              />
              <input
                id="workout-duration"
                type="number"
                min={1}
                max={600}
                value={durationMinutes}
                onChange={(e) => {
                  const next = Math.max(0, Number(e.target.value) || 0);
                  setDurationMinutes(next);
                  recalcIfAuto(type, next, intensity);
                }}
                className="w-20 min-h-[42px] rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f9faf9] dark:bg-[#111513] px-3 text-center font-mono text-sm tabular-nums text-[#121614] dark:text-[#f1f4f2]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="workout-calories"
                  className="text-xs font-medium text-[#121614] dark:text-[#f1f4f2]"
                >
                  Calories Burned (kcal)
                </label>
                <button
                  type="button"
                  onClick={applyEstimate}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#e84e24] hover:underline"
                >
                  <Calculator size={12} /> Auto-estimate
                </button>
              </div>
              <input
                id="workout-calories"
                type="number"
                min={0}
                max={5000}
                value={calories}
                onChange={(e) => {
                  setCalories(Math.max(0, Number(e.target.value) || 0));
                  setCaloriesEdited(true);
                }}
                className="w-full min-h-[44px] rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f9faf9] dark:bg-[#111513] px-3.5 font-mono text-sm tabular-nums text-[#121614] dark:text-[#f1f4f2]"
              />
            </div>

            <div>
              <label
                htmlFor="workout-steps"
                className="block text-xs font-medium text-[#121614] dark:text-[#f1f4f2] mb-1.5"
              >
                Steps Contributed (optional)
              </label>
              <input
                id="workout-steps"
                type="number"
                min={0}
                max={100000}
                value={steps}
                onChange={(e) => {
                  setSteps(Math.max(0, Number(e.target.value) || 0));
                  setStepsEdited(true);
                }}
                className="w-full min-h-[44px] rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f9faf9] dark:bg-[#111513] px-3.5 font-mono text-sm tabular-nums text-[#121614] dark:text-[#f1f4f2]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="workout-notes"
              className="block text-xs font-medium text-[#121614] dark:text-[#f1f4f2] mb-1.5"
            >
              Notes (optional)
            </label>
            <textarea
              id="workout-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Pace, weights used, distance, or how you felt..."
              className="w-full rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f9faf9] dark:bg-[#111513] p-3.5 text-sm text-[#121614] dark:text-[#f1f4f2] placeholder:text-[#868f8a]"
            />
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[#fecaca] bg-[#fef2f2] dark:border-[#5c2222] dark:bg-[#2d1616] px-4 py-2.5 text-xs font-medium text-[#b91c1c] dark:text-[#fca5a5]"
          >
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            className="inline-flex min-h-[46px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-[#e84e24] px-6 text-sm font-medium text-white transition-colors hover:bg-[#cf421b] whitespace-nowrap"
          >
            <Check size={16} strokeWidth={2.2} />
            {editingWorkout ? 'Update Workout' : 'Save Workout'}
          </button>
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-white dark:bg-[#1c221f] px-5 text-sm font-medium text-[#121614] dark:text-[#f1f4f2] hover:bg-[#f5f6f4] dark:hover:bg-[#252c28] whitespace-nowrap"
          >
            <RotateCcw size={15} />
            Reset
          </button>
        </div>
      </form>

      {/* Live Impact Preview */}
      <aside className="space-y-6 lg:col-span-5">
        <div className="overflow-hidden rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18]">
          <div className="relative h-44 w-full bg-[#e8ebe6] dark:bg-[#1f2622]">
            {!bannerError ? (
              <img
                src={STUDIO_BANNER_URL}
                alt="Minimalist fitness dumbbells and kettlebell in natural sunlight"
                referrerPolicy="no-referrer"
                onError={() => setBannerError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-[#e2e7e1] to-[#cbd3c9] dark:from-[#1c2420] dark:to-[#111714]" />
            )}
          </div>
          <div className="p-6">
            <h3 className="font-display text-lg font-semibold text-[#121614] dark:text-[#f1f4f2]">
              Projected Daily Totals
            </h3>
            <p className="mt-1 text-xs text-[#5d6661] dark:text-[#96a09a]">
              Preview of how this workout updates your goals on {date}.
            </p>

            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              <div className="flex flex-col items-center">
                <ProgressRing
                  value={projectedSteps}
                  max={state.goals.dailySteps}
                  color="#0f9d6b"
                  size={74}
                />
                <span className="mt-2 font-mono text-sm font-semibold text-[#121614] dark:text-[#f1f4f2] tabular-nums">
                  {projectedSteps.toLocaleString()}
                </span>
                <span className="text-[11px] text-[#5d6661] dark:text-[#96a09a]">Steps</span>
              </div>
              <div className="flex flex-col items-center">
                <ProgressRing
                  value={projectedCalories}
                  max={state.goals.dailyCalories}
                  color="#e84e24"
                  size={74}
                />
                <span className="mt-2 font-mono text-sm font-semibold text-[#121614] dark:text-[#f1f4f2] tabular-nums">
                  {projectedCalories.toLocaleString()}
                </span>
                <span className="text-[11px] text-[#5d6661] dark:text-[#96a09a]">kcal</span>
              </div>
              <div className="flex flex-col items-center">
                <ProgressRing
                  value={projectedMinutes}
                  max={state.goals.dailyMinutes}
                  color="#2563eb"
                  size={74}
                />
                <span className="mt-2 font-mono text-sm font-semibold text-[#121614] dark:text-[#f1f4f2] tabular-nums">
                  {projectedMinutes}
                </span>
                <span className="text-[11px] text-[#5d6661] dark:text-[#96a09a]">Active min</span>
              </div>
            </div>

            <div className="mt-5 border-t border-[#eceee9] dark:border-[#242a27] pt-4 text-xs text-[#5d6661] dark:text-[#96a09a] leading-relaxed">
              Calorie estimates combine exercise type metabolic rate, duration, and selected
              intensity ({intensity}). You can override the number manually at any time.
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
