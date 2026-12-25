import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Check,
  Edit3,
  Footprints,
  Minus,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  AppScreen,
  FitnessDatabaseState,
  Workout,
} from '../types/fitness';
import {
  computeActiveStreak,
  formatReadableDate,
  getDaySummary,
  getWindowSummaries,
  toLocalDateKey,
} from '../lib/fitnessStore';
import { ProgressRing } from './ProgressRing';
import { WorkoutIcon } from './WorkoutIcon';

type ChartMetric = 'steps' | 'calories' | 'minutes';

interface DashboardViewProps {
  state: FitnessDatabaseState;
  onNavigate: (screen: AppScreen) => void;
  onAddSteps: (dateKey: string, delta: number) => void;
  onEditWorkout: (workout: Workout) => void;
  onDeleteWorkout: (workoutId: number) => void;
  onInspectWorkout: (workout: Workout) => void;
}

const HERO_IMAGE_URL = '/src/assets/images/hero_runner_banner_1798202045233.jpg';

export function DashboardView({
  state,
  onNavigate,
  onAddSteps,
  onEditWorkout,
  onDeleteWorkout,
  onInspectWorkout,
}: DashboardViewProps) {
  const [chartMetric, setChartMetric] = useState<ChartMetric>('steps');
  const [customSteps, setCustomSteps] = useState('1200');
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [heroError, setHeroError] = useState(false);

  const today = toLocalDateKey();
  const todaySummary = getDaySummary(state, today);
  const weekData = getWindowSummaries(state, today, 7);
  const streak = computeActiveStreak(state);
  const recentWorkouts = [...state.workouts]
    .sort((a, b) => (a.date === b.date ? b.id - a.id : b.date.localeCompare(a.date)))
    .slice(0, 5);

  const metricConfig: Record<
    ChartMetric,
    { label: string; color: string; goal: number; unit: string }
  > = {
    steps: {
      label: 'Steps',
      color: '#0f9d6b',
      goal: state.goals.dailySteps,
      unit: 'steps',
    },
    calories: {
      label: 'Calories',
      color: '#e84e24',
      goal: state.goals.dailyCalories,
      unit: 'kcal',
    },
    minutes: {
      label: 'Active Min',
      color: '#2563eb',
      goal: state.goals.dailyMinutes,
      unit: 'min',
    },
  };

  const activeMetric = metricConfig[chartMetric];
  const remainingSteps = Math.max(0, state.goals.dailySteps - todaySummary.steps);

  const handleCustomStepSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(customSteps, 10);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    onAddSteps(today, parsed);
    setCustomSteps('');
  };

  const firstName = state.goals.userName.split(' ')[0] || 'Athlete';

  return (
    <div className="space-y-6 animate-panel">
      {/* Hero Split Row */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <div className="relative overflow-hidden rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] lg:col-span-8 min-h-[260px] flex flex-col justify-end bg-[#18201c]">
          {!heroError ? (
            <img
              src={HERO_IMAGE_URL}
              alt="Runner training on a sunlit waterfront promenade at morning"
              referrerPolicy="no-referrer"
              onError={() => setHeroError(true)}
              className="absolute inset-0 h-full w-full object-cover object-center lg:object-right"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#1b2420] via-[#121816] to-[#26332c]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0e1310]/90 via-[#0e1310]/65 to-[#0e1310]/20" />
          <div className="relative z-10 p-6 sm:p-8 max-w-xl">
            <p className="text-xs font-medium tracking-wide text-white/80">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="tabular-nums">{streak}-day active streak</span>
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance leading-tight">
              Keep moving forward, {firstName}.
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-white/85 leading-relaxed max-w-md">
              {remainingSteps === 0
                ? 'You crossed your daily step target today. Log a strength or mobility session to finish strong.'
                : `${remainingSteps.toLocaleString()} steps left to hit today's goal of ${state.goals.dailySteps.toLocaleString()}.`}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('add')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#e84e24] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#cf421b] whitespace-nowrap shrink-0"
              >
                <Plus size={16} strokeWidth={2.2} />
                Log Workout
              </button>
              <button
                type="button"
                onClick={() => onNavigate('weekly')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/25 whitespace-nowrap shrink-0"
              >
                Weekly Report
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Step Logger */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] p-6 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-[#121614] dark:text-[#f1f4f2]">
                Quick Step Log
              </h3>
              <Footprints size={18} className="text-[#0f9d6b]" aria-hidden="true" />
            </div>
            <p className="mt-1 text-xs text-[#5d6661] dark:text-[#96a09a]">
              Add walking steps outside logged workouts.
            </p>

            <div className="mt-5 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-semibold text-[#121614] dark:text-[#f1f4f2] tabular-nums">
                {todaySummary.steps.toLocaleString()}
              </span>
              <span className="text-xs text-[#5d6661] dark:text-[#96a09a] tabular-nums">
                / {state.goals.dailySteps.toLocaleString()}
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#e8ebe6] dark:bg-[#232926]">
              <div
                className="h-full rounded-full bg-[#0f9d6b] transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((todaySummary.steps / Math.max(1, state.goals.dailySteps)) * 100)
                  )}%`,
                }}
              />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onAddSteps(today, -500)}
                className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f5f6f4] dark:bg-[#1e2421] px-2.5 text-xs font-medium text-[#121614] dark:text-[#f1f4f2] transition-colors hover:bg-[#e8ebe6] dark:hover:bg-[#262e2a] whitespace-nowrap tabular-nums"
                aria-label="Subtract 500 steps"
              >
                <Minus size={12} /> 500
              </button>
              <button
                type="button"
                onClick={() => onAddSteps(today, 500)}
                className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f5f6f4] dark:bg-[#1e2421] px-2.5 text-xs font-medium text-[#121614] dark:text-[#f1f4f2] transition-colors hover:bg-[#e8ebe6] dark:hover:bg-[#262e2a] whitespace-nowrap tabular-nums"
              >
                <Plus size={12} /> 500
              </button>
              <button
                type="button"
                onClick={() => onAddSteps(today, 1000)}
                className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl bg-[#0f9d6b] px-2.5 text-xs font-medium text-white transition-colors hover:bg-[#0c855a] whitespace-nowrap tabular-nums"
              >
                <Plus size={12} /> 1,000
              </button>
            </div>
          </div>

          <form onSubmit={handleCustomStepSubmit} className="mt-4 flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={100000}
              value={customSteps}
              onChange={(e) => setCustomSteps(e.target.value)}
              placeholder="Custom steps"
              aria-label="Custom steps to add"
              className="min-h-[42px] flex-1 rounded-xl border border-[#e4e7e2] dark:border-[#2a312d] bg-[#f9faf9] dark:bg-[#111513] px-3 text-sm font-mono tabular-nums text-[#121614] dark:text-[#f1f4f2] placeholder:text-[#868f8a]"
            />
            <button
              type="submit"
              className="min-h-[42px] rounded-xl bg-[#121614] dark:bg-[#f1f4f2] px-4 text-xs font-medium text-white dark:text-[#121614] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            >
              Add
            </button>
          </form>
        </div>
      </section>

      {/* Daily Progress Ring Cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            title: 'Daily Steps',
            value: todaySummary.steps,
            goal: state.goals.dailySteps,
            unit: 'steps',
            color: '#0f9d6b',
            sub:
              todaySummary.steps >= state.goals.dailySteps
                ? 'Goal completed'
                : `${(state.goals.dailySteps - todaySummary.steps).toLocaleString()} remaining`,
          },
          {
            title: 'Calories Burned',
            value: todaySummary.calories,
            goal: state.goals.dailyCalories,
            unit: 'kcal',
            color: '#e84e24',
            sub: `${todaySummary.workoutCount} workout${todaySummary.workoutCount === 1 ? '' : 's'} today`,
          },
          {
            title: 'Active Minutes',
            value: todaySummary.minutes,
            goal: state.goals.dailyMinutes,
            unit: 'min',
            color: '#2563eb',
            sub:
              todaySummary.minutes >= state.goals.dailyMinutes
                ? 'Daily target reached'
                : `${Math.max(0, state.goals.dailyMinutes - todaySummary.minutes)} min left`,
          },
        ].map((card) => {
          const pct = Math.min(100, Math.round((card.value / Math.max(1, card.goal)) * 100));
          return (
            <div
              key={card.title}
              className="flex items-center justify-between gap-4 rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] p-5"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-[#5d6661] dark:text-[#96a09a]">
                  {card.title}
                </p>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span className="font-mono text-2xl font-semibold text-[#121614] dark:text-[#f1f4f2] tabular-nums">
                    {card.value.toLocaleString()}
                  </span>
                  <span className="text-xs text-[#5d6661] dark:text-[#96a09a]">{card.unit}</span>
                </div>
                <p className="mt-1 text-xs text-[#5d6661] dark:text-[#96a09a] tabular-nums">
                  Target {card.goal.toLocaleString()} {card.unit}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {card.sub}
                </p>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#e8ebe6] dark:bg-[#232926]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: card.color }}
                  />
                </div>
              </div>
              <ProgressRing value={card.value} max={card.goal} color={card.color} size={76} />
            </div>
          );
        })}
      </section>

      {/* Main Analytics Split */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* 7-Day Activity Graph */}
        <div className="rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] p-6 lg:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#121614] dark:text-[#f1f4f2]">
                Last 7 Days Activity
              </h3>
              <p className="text-xs text-[#5d6661] dark:text-[#96a09a] tabular-nums">
                Daily {activeMetric.label.toLowerCase()} compared against your{' '}
                {activeMetric.goal.toLocaleString()} {activeMetric.unit} target
              </p>
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl bg-[#f1f3ef] dark:bg-[#1e2421] p-1 self-start">
              {(['steps', 'calories', 'minutes'] as ChartMetric[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setChartMetric(m)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    chartMetric === m
                      ? 'bg-white dark:bg-[#2b332f] text-[#121614] dark:text-[#f1f4f2] shadow-sm'
                      : 'text-[#5d6661] dark:text-[#96a09a] hover:text-[#121614] dark:hover:text-white'
                  }`}
                >
                  {metricConfig[m].label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 h-[268px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekData} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="rgba(93, 102, 97, 0.16)"
                />
                <XAxis
                  dataKey="shortLabel"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#5d6661', fontSize: 12 }}
                  dy={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#5d6661', fontSize: 11 }}
                  width={52}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(18, 22, 20, 0.04)' }}
                  contentStyle={{
                    backgroundColor: '#121614',
                    border: 'none',
                    borderRadius: 12,
                    color: '#ffffff',
                    fontSize: 12,
                    padding: '8px 12px',
                  }}
                  formatter={(val: unknown) => [
                    `${Number(val).toLocaleString()} ${activeMetric.unit}`,
                    activeMetric.label,
                  ]}
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.fullLabel || ''
                  }
                />
                <ReferenceLine
                  y={activeMetric.goal}
                  stroke={activeMetric.color}
                  strokeDasharray="4 4"
                  strokeOpacity={0.55}
                />
                <Bar dataKey={chartMetric} radius={[8, 8, 2, 2]} maxBarSize={42}>
                  {weekData.map((entry) => {
                    const isToday = entry.date === today;
                    return (
                      <Cell
                        key={entry.date}
                        fill={activeMetric.color}
                        fillOpacity={isToday ? 1 : 0.72}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#eceee9] dark:border-[#242a27] pt-3.5 text-xs text-[#5d6661] dark:text-[#96a09a]">
            <span className="tabular-nums">
              7-day total:{' '}
              <strong className="font-mono text-[#121614] dark:text-[#f1f4f2]">
                {weekData
                  .reduce((sum, d) => sum + d[chartMetric], 0)
                  .toLocaleString()}{' '}
                {activeMetric.unit}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => onNavigate('weekly')}
              className="inline-flex items-center gap-1 font-medium text-[#121614] dark:text-[#f1f4f2] hover:text-[#e84e24] transition-colors whitespace-nowrap"
            >
              Open full summary
              <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* Recent Workouts */}
        <div className="rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#121614] dark:text-[#f1f4f2]">
                Recent Workouts
              </h3>
              <p className="text-xs text-[#5d6661] dark:text-[#96a09a] tabular-nums">
                {state.workouts.length} total records saved locally
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-medium text-[#121614] dark:text-[#f1f4f2] hover:text-[#e84e24] transition-colors whitespace-nowrap shrink-0"
            >
              View all
            </button>
          </div>

          {recentWorkouts.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-[#d7dcd5] dark:border-[#2f3632] p-6 text-center">
              <p className="text-sm font-medium text-[#121614] dark:text-[#f1f4f2]">
                No workouts logged yet
              </p>
              <p className="mt-1 text-xs text-[#5d6661] dark:text-[#96a09a]">
                Start tracking your activity by adding your first workout.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('add')}
                className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#e84e24] px-4 text-xs font-medium text-white hover:bg-[#cf421b]"
              >
                <Plus size={14} /> Log First Workout
              </button>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#eceee9] dark:divide-[#242a27]">
              {recentWorkouts.map((workout) => (
                <li
                  key={workout.id}
                  className="group flex items-center gap-3 py-3 first:pt-1 last:pb-0"
                >
                  <button
                    type="button"
                    onClick={() => onInspectWorkout(workout)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <WorkoutIcon type={workout.type} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#121614] dark:text-[#f1f4f2] group-hover:text-[#e84e24] transition-colors">
                        {workout.name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#5d6661] dark:text-[#96a09a] tabular-nums">
                        {workout.type}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {workout.durationMinutes} min
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {formatReadableDate(workout.date)}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#e84e24] tabular-nums shrink-0">
                      {workout.calories} kcal
                    </span>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditWorkout(workout)}
                      aria-label={`Edit ${workout.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5d6661] hover:bg-[#f1f3ef] hover:text-[#121614] dark:text-[#96a09a] dark:hover:bg-[#232926] dark:hover:text-white transition-colors"
                    >
                      <Edit3 size={14} />
                    </button>
                    {confirmDeleteId === workout.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteWorkout(workout.id);
                          setConfirmDeleteId(null);
                        }}
                        aria-label={`Confirm delete ${workout.name}`}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#dc2626] px-2 text-xs font-medium text-white"
                      >
                        <Check size={13} />
                        Yes
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(workout.id)}
                        aria-label={`Delete ${workout.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5d6661] hover:bg-[#fee2e2] hover:text-[#dc2626] dark:text-[#96a09a] dark:hover:bg-[#3a1f1f] transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
