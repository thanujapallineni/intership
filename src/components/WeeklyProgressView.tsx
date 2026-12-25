import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { FitnessDatabaseState, WorkoutType } from '../types/fitness';
import {
  WORKOUT_TYPE_META,
  addDays,
  getWindowSummaries,
  parseDateKey,
  toLocalDateKey,
} from '../lib/fitnessStore';

interface WeeklyProgressViewProps {
  state: FitnessDatabaseState;
}

export function WeeklyProgressView({ state }: WeeklyProgressViewProps) {
  const [weekOffset, setWeekOffset] = useState(0); // 0 = ending today, -1 = previous 7 days
  const today = toLocalDateKey();
  const endDateKey = addDays(today, weekOffset * 7);
  const startDateKey = addDays(endDateKey, -6);

  const days = getWindowSummaries(state, endDateKey, 7);
  const totalSteps = days.reduce((s, d) => s + d.steps, 0);
  const totalCalories = days.reduce((s, d) => s + d.calories, 0);
  const totalMinutes = days.reduce((s, d) => s + d.minutes, 0);
  const totalWorkouts = days.reduce((s, d) => s + d.workoutCount, 0);
  const avgSteps = Math.round(totalSteps / 7);
  const daysGoalMet = days.filter((d) => d.goalMet).length;

  // Breakdown by workout type within this 7-day range
  const typeBuckets = new Map<WorkoutType, { minutes: number; calories: number; count: number }>();
  for (const w of state.workouts) {
    if (w.date >= startDateKey && w.date <= endDateKey) {
      const current = typeBuckets.get(w.type) || { minutes: 0, calories: 0, count: 0 };
      typeBuckets.set(w.type, {
        minutes: current.minutes + w.durationMinutes,
        calories: current.calories + w.calories,
        count: current.count + 1,
      });
    }
  }
  const typeBreakdown = Array.from(typeBuckets.entries())
    .map(([type, data]) => ({
      name: type,
      value: data.minutes,
      calories: data.calories,
      count: data.count,
      color: WORKOUT_TYPE_META[type].color,
    }))
    .sort((a, b) => b.value - a.value);

  const rangeLabel = `${parseDateKey(startDateKey).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })} – ${parseDateKey(endDateKey).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })}`;

  return (
    <div className="space-y-6 animate-panel">
      {/* Header + Week Switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#121614] dark:text-[#f1f4f2]">
            Weekly Progress
          </h2>
          <p className="mt-0.5 text-sm text-[#5d6661] dark:text-[#96a09a]">
            7-day activity trends and goal consistency across steps, burn, and workouts.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] p-1 self-start">
          <button
            type="button"
            onClick={() => setWeekOffset((prev) => prev - 1)}
            aria-label="Previous 7 days"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#5d6661] hover:bg-[#f1f3ef] hover:text-[#121614] dark:text-[#96a09a] dark:hover:bg-[#232926] dark:hover:text-white transition-colors"
          >
            <ChevronLeft size={17} />
          </button>
          <span className="px-3 text-xs font-medium text-[#121614] dark:text-[#f1f4f2] tabular-nums whitespace-nowrap">
            {rangeLabel}
          </span>
          <button
            type="button"
            onClick={() => setWeekOffset((prev) => Math.min(0, prev + 1))}
            disabled={weekOffset === 0}
            aria-label="Next 7 days"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#5d6661] hover:bg-[#f1f3ef] hover:text-[#121614] disabled:opacity-35 disabled:cursor-not-allowed dark:text-[#96a09a] dark:hover:bg-[#232926] dark:hover:text-white transition-colors"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: 'Total Steps',
            value: totalSteps.toLocaleString(),
            note: `Avg ${avgSteps.toLocaleString()} / day`,
            accent: '#0f9d6b',
          },
          {
            label: 'Calories Burned',
            value: `${totalCalories.toLocaleString()}`,
            note: 'kcal across 7 days',
            accent: '#e84e24',
          },
          {
            label: 'Workouts Logged',
            value: String(totalWorkouts),
            note: `${totalMinutes} active minutes`,
            accent: '#2563eb',
          },
          {
            label: 'Goal Consistency',
            value: `${daysGoalMet}/7`,
            note: 'days meeting daily target',
            accent: '#121614',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] p-5"
          >
            <p className="text-xs font-medium text-[#5d6661] dark:text-[#96a09a]">{kpi.label}</p>
            <p
              className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-[#121614] dark:text-[#f1f4f2] tabular-nums"
              style={kpi.accent !== '#121614' ? { color: kpi.accent } : undefined}
            >
              {kpi.value}
            </p>
            <p className="mt-1 text-xs text-[#5d6661] dark:text-[#96a09a] tabular-nums">
              {kpi.note}
            </p>
          </div>
        ))}
      </section>

      {/* Two Primary Charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] p-6">
          <h3 className="font-display text-lg font-semibold text-[#121614] dark:text-[#f1f4f2]">
            Daily Steps vs Goal
          </h3>
          <p className="mt-0.5 text-xs text-[#5d6661] dark:text-[#96a09a] tabular-nums">
            Dashed line marks your {state.goals.dailySteps.toLocaleString()} step daily target
          </p>
          <div className="mt-5 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={days} margin={{ top: 10, right: 8, left: -10, bottom: 0 }}>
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
                  }}
                  formatter={(v: unknown) => [`${Number(v).toLocaleString()} steps`, 'Steps']}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.fullLabel || ''}
                />
                <ReferenceLine
                  y={state.goals.dailySteps}
                  stroke="#0f9d6b"
                  strokeDasharray="4 4"
                  strokeOpacity={0.7}
                />
                <Bar dataKey="steps" radius={[8, 8, 2, 2]} maxBarSize={38}>
                  {days.map((d) => (
                    <Cell
                      key={d.date}
                      fill={d.steps >= state.goals.dailySteps ? '#0f9d6b' : '#58b896'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] p-6">
          <h3 className="font-display text-lg font-semibold text-[#121614] dark:text-[#f1f4f2]">
            Calories Burned Trend
          </h3>
          <p className="mt-0.5 text-xs text-[#5d6661] dark:text-[#96a09a] tabular-nums">
            Total daily burn combining logged workouts and manual steps
          </p>
          <div className="mt-5 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={days} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="fitCaloriesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e84e24" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#e84e24" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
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
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#5d6661', fontSize: 11 }}
                  width={50}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121614',
                    border: 'none',
                    borderRadius: 12,
                    color: '#ffffff',
                    fontSize: 12,
                  }}
                  formatter={(v: unknown) => [`${Number(v).toLocaleString()} kcal`, 'Burned']}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.fullLabel || ''}
                />
                <ReferenceLine
                  y={state.goals.dailyCalories}
                  stroke="#e84e24"
                  strokeDasharray="4 4"
                  strokeOpacity={0.6}
                />
                <Area
                  type="monotone"
                  dataKey="calories"
                  stroke="#e84e24"
                  strokeWidth={2.5}
                  fill="url(#fitCaloriesGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Bottom Split: Breakdown + Table */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] p-6 lg:col-span-5">
          <h3 className="font-display text-lg font-semibold text-[#121614] dark:text-[#f1f4f2]">
            Workout Mix
          </h3>
          <p className="mt-0.5 text-xs text-[#5d6661] dark:text-[#96a09a]">
            Share of active minutes by exercise category
          </p>

          {typeBreakdown.length === 0 ? (
            <p className="mt-8 text-sm text-[#5d6661] dark:text-[#96a09a]">
              No workouts recorded in this 7-day window.
            </p>
          ) : (
            <>
              <div className="mt-4 h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={typeBreakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={54}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {typeBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#121614',
                        border: 'none',
                        borderRadius: 12,
                        color: '#ffffff',
                        fontSize: 12,
                      }}
                      formatter={(val: unknown, name: unknown) => [`${val} min`, String(name)]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-3 divide-y divide-[#eceee9] dark:divide-[#242a27]">
                {typeBreakdown.map((item) => (
                  <li key={item.name} className="flex items-center justify-between py-2 text-xs">
                    <span className="flex items-center gap-2 font-medium text-[#121614] dark:text-[#f1f4f2]">
                      <span
                        className="h-2.5 w-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      {item.name}
                    </span>
                    <span className="font-mono text-[#5d6661] dark:text-[#96a09a] tabular-nums">
                      {item.value} min · {item.calories} kcal
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="rounded-2xl border border-[#e4e7e2] dark:border-[#242a27] bg-white dark:bg-[#161b18] p-6 lg:col-span-7 overflow-hidden">
          <h3 className="font-display text-lg font-semibold text-[#121614] dark:text-[#f1f4f2]">
            Daily Breakdown
          </h3>
          <p className="mt-0.5 text-xs text-[#5d6661] dark:text-[#96a09a]">
            Exact figures for each day in the selected 7-day range
          </p>

          <div className="mt-4 overflow-x-auto fit-scroll">
            <table className="w-full text-left text-sm border-collapse min-w-[460px]">
              <thead>
                <tr className="border-b border-[#e4e7e2] dark:border-[#242a27] text-xs font-medium text-[#5d6661] dark:text-[#96a09a]">
                  <th className="py-2.5 pr-3">Day</th>
                  <th className="py-2.5 px-3 text-right">Steps</th>
                  <th className="py-2.5 px-3 text-right">Calories</th>
                  <th className="py-2.5 px-3 text-right">Active</th>
                  <th className="py-2.5 px-3 text-right">Workouts</th>
                  <th className="py-2.5 pl-3 text-right">Goal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eceee9] dark:divide-[#242a27]">
                {days.map((d) => (
                  <tr
                    key={d.date}
                    className="hover:bg-[#f7f8f6] dark:hover:bg-[#1d2320] transition-colors"
                  >
                    <td className="py-3 pr-3 font-medium text-[#121614] dark:text-[#f1f4f2] whitespace-nowrap">
                      {d.fullLabel}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#121614] dark:text-[#f1f4f2]">
                      {d.steps.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#e84e24]">
                      {d.calories.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#5d6661] dark:text-[#96a09a]">
                      {d.minutes}m
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#5d6661] dark:text-[#96a09a]">
                      {d.workoutCount}
                    </td>
                    <td
                      className={`py-3 pl-3 text-right text-xs font-medium whitespace-nowrap ${
                        d.goalMet
                          ? 'text-[#0f9d6b]'
                          : 'text-[#5d6661] dark:text-[#96a09a]'
                      }`}
                    >
                      {d.goalMet ? 'Met' : 'In progress'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
