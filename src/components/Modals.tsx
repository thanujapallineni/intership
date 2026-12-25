import { useState, useEffect } from 'react';
import { Edit3, Trash2, X } from 'lucide-react';
import type { FitnessGoals, Workout } from '../types/fitness';
import { formatReadableDate } from '../lib/fitnessStore';
import { WorkoutIcon } from './WorkoutIcon';

interface WorkoutDetailModalProps {
  workout: Workout | null;
  onClose: () => void;
  onEdit: (workout: Workout) => void;
  onDelete: (workoutId: number) => void;
}

export function WorkoutDetailModal({
  workout,
  onClose,
  onEdit,
  onDelete,
}: WorkoutDetailModalProps) {
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setConfirming(false);
  }, [workout]);

  if (!workout) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workout-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] p-6 animate-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#d7dcd5] dark:bg-[#333c37] sm:hidden" />
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <WorkoutIcon type={workout.type} size={20} />
            <div className="min-w-0">
              <h3
                id="workout-detail-title"
                className="font-display text-lg font-semibold text-[#121614] dark:text-[#f1f4f2] truncate"
              >
                {workout.name}
              </h3>
              <p className="text-xs text-[#5d6661] dark:text-[#96a09a]">
                {workout.type}
                <span className="mx-1.5" aria-hidden="true">·</span>
                {workout.intensity}
                <span className="mx-1.5" aria-hidden="true">·</span>
                {formatReadableDate(workout.date)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close workout details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#5d6661] hover:bg-[#f1f3ef] dark:text-[#96a09a] dark:hover:bg-[#232926]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 border-y border-[#eceee9] dark:border-[#242a27] py-4 text-center">
          <div>
            <p className="text-[11px] text-[#5d6661] dark:text-[#96a09a]">Duration</p>
            <p className="mt-0.5 font-mono text-lg font-semibold text-[#121614] dark:text-[#f1f4f2] tabular-nums">
              {workout.durationMinutes}m
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#5d6661] dark:text-[#96a09a]">Calories</p>
            <p className="mt-0.5 font-mono text-lg font-semibold text-[#e84e24] tabular-nums">
              {workout.calories}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#5d6661] dark:text-[#96a09a]">Steps</p>
            <p className="mt-0.5 font-mono text-lg font-semibold text-[#0f9d6b] tabular-nums">
              {workout.steps > 0 ? workout.steps.toLocaleString() : '0'}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-xs font-medium text-[#5d6661] dark:text-[#96a09a]">Notes</p>
          <p className="mt-1 text-sm text-[#121614] dark:text-[#dce2de] leading-relaxed">
            {workout.notes?.trim() || 'No notes recorded for this workout.'}
          </p>
          <p className="mt-2 text-[11px] font-mono text-[#77807b]">
            Date: {workout.date} · Record #{workout.id}
          </p>
        </div>

        <div className="mt-6 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onEdit(workout);
              onClose();
            }}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#121614] dark:bg-[#f1f4f2] text-xs font-medium text-white dark:text-[#121614] hover:opacity-90"
          >
            <Edit3 size={14} /> Edit Workout
          </button>
          {confirming ? (
            <button
              type="button"
              onClick={() => {
                onDelete(workout.id);
                onClose();
              }}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#dc2626] px-4 text-xs font-medium text-white"
            >
              Confirm Delete
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#fecaca] dark:border-[#5c2222] bg-[#fef2f2] dark:bg-[#2d1616] px-4 text-xs font-medium text-[#dc2626] dark:text-[#fca5a5]"
            >
              <Trash2 size={14} /> Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface GoalsModalProps {
  open: boolean;
  goals: FitnessGoals;
  onClose: () => void;
  onSave: (nextGoals: FitnessGoals) => void;
}

export function GoalsModal({ open, goals, onClose, onSave }: GoalsModalProps) {
  const [userName, setUserName] = useState(goals.userName);
  const [dailySteps, setDailySteps] = useState(goals.dailySteps);
  const [dailyCalories, setDailyCalories] = useState(goals.dailyCalories);
  const [dailyMinutes, setDailyMinutes] = useState(goals.dailyMinutes);

  useEffect(() => {
    if (open) {
      setUserName(goals.userName);
      setDailySteps(goals.dailySteps);
      setDailyCalories(goals.dailyCalories);
      setDailyMinutes(goals.dailyMinutes);
    }
  }, [open, goals]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      userName: userName.trim() || 'Athlete',
      dailySteps: Math.max(1000, Number(dailySteps) || 10000),
      dailyCalories: Math.max(100, Number(dailyCalories) || 600),
      dailyMinutes: Math.max(10, Number(dailyMinutes) || 60),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="goals-modal-title"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] p-6 animate-panel space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-[#d7dcd5] dark:bg-[#333c37] sm:hidden" />
        <div className="flex items-center justify-between">
          <h3
            id="goals-modal-title"
            className="font-display text-lg font-semibold text-[#121614] dark:text-[#f1f4f2]"
          >
            Daily Fitness Goals
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close daily goals dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#5d6661] hover:bg-[#f1f3ef] dark:text-[#96a09a] dark:hover:bg-[#232926]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3.5">
          <div>
            <label
              htmlFor="goal-name"
              className="block text-xs font-medium text-[#121614] dark:text-[#f1f4f2] mb-1"
            >
              Display Name
            </label>
            <input
              id="goal-name"
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f9faf9] dark:bg-[#111513] px-3.5 text-sm text-[#121614] dark:text-[#f1f4f2]"
            />
          </div>
          <div>
            <label
              htmlFor="goal-steps"
              className="block text-xs font-medium text-[#121614] dark:text-[#f1f4f2] mb-1"
            >
              Daily Step Goal
            </label>
            <input
              id="goal-steps"
              type="number"
              min={1000}
              max={100000}
              step={500}
              value={dailySteps}
              onChange={(e) => setDailySteps(Number(e.target.value))}
              className="w-full min-h-[42px] rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f9faf9] dark:bg-[#111513] px-3.5 font-mono text-sm tabular-nums text-[#121614] dark:text-[#f1f4f2]"
            />
          </div>
          <div>
            <label
              htmlFor="goal-calories"
              className="block text-xs font-medium text-[#121614] dark:text-[#f1f4f2] mb-1"
            >
              Daily Calorie Burn Goal (kcal)
            </label>
            <input
              id="goal-calories"
              type="number"
              min={100}
              max={5000}
              step={50}
              value={dailyCalories}
              onChange={(e) => setDailyCalories(Number(e.target.value))}
              className="w-full min-h-[42px] rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f9faf9] dark:bg-[#111513] px-3.5 font-mono text-sm tabular-nums text-[#121614] dark:text-[#f1f4f2]"
            />
          </div>
          <div>
            <label
              htmlFor="goal-minutes"
              className="block text-xs font-medium text-[#121614] dark:text-[#f1f4f2] mb-1"
            >
              Daily Active Minutes Goal
            </label>
            <input
              id="goal-minutes"
              type="number"
              min={10}
              max={300}
              step={5}
              value={dailyMinutes}
              onChange={(e) => setDailyMinutes(Number(e.target.value))}
              className="w-full min-h-[42px] rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f9faf9] dark:bg-[#111513] px-3.5 font-mono text-sm tabular-nums text-[#121614] dark:text-[#f1f4f2]"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] flex-1 rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] text-xs font-medium text-[#121614] dark:text-[#f1f4f2]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[42px] flex-1 rounded-xl bg-[#e84e24] text-xs font-medium text-white hover:bg-[#cf421b]"
          >
            Save Goals
          </button>
        </div>
      </form>
    </div>
  );
}
