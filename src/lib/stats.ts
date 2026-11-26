import type { AppState, DateKey, Habit } from './types';
import { addDaysKey, todayKey, weekKeys, weekStartKey, weekdayOf } from './dates';

export const STREAK_THRESHOLD = 0.8;

export function habitsFor(habits: Habit[], key: DateKey): Habit[] {
  const wd = weekdayOf(key);
  return habits.filter((h) => !h.archived && h.days.includes(wd) && h.createdAt <= key);
}

export interface DayScore {
  date: DateKey;
  done: number;
  total: number;
  pct: number; // 0..1
  future: boolean;
}

export function dayScore(state: AppState, key: DateKey, today = todayKey()): DayScore {
  const applicable = habitsFor(state.habits, key);
  const logged = new Set(state.logs[key] ?? []);
  const done = applicable.filter((h) => logged.has(h.id)).length;
  const total = applicable.length;
  return { date: key, done, total, pct: total ? done / total : 0, future: key > today };
}

export interface HabitWeekStat {
  habit: Habit;
  done: number;
  possible: number;
  pct: number;
  marks: (boolean | null)[]; // per day Mon..Sun, null = not scheduled / future
}

export interface WeekStats {
  weekStart: DateKey;
  days: DayScore[];
  overall: number;
  done: number;
  possible: number;
  perfectDays: number;
  perHabit: HabitWeekStat[];
  planned: number;
  plannedDone: number;
  elapsedDays: number;
}

export function weekStats(state: AppState, weekStart: DateKey, today = todayKey()): WeekStats {
  const keys = weekKeys(weekStart);
  const days = keys.map((k) => dayScore(state, k, today));
  const counted = days.filter((d) => !d.future);
  const done = counted.reduce((s, d) => s + d.done, 0);
  const possible = counted.reduce((s, d) => s + d.total, 0);

  const perHabit: HabitWeekStat[] = state.habits
    .filter((h) => !h.archived)
    .map((habit) => {
      const marks = keys.map((k) => {
        if (k > today) return null;
        if (!habitsFor([habit], k).length) return null;
        return (state.logs[k] ?? []).includes(habit.id);
      });
      const scheduled = marks.filter((m) => m !== null);
      const hit = scheduled.filter(Boolean).length;
      return { habit, done: hit, possible: scheduled.length, pct: scheduled.length ? hit / scheduled.length : 0, marks };
    });

  const weekItems = state.items.filter((i) => i.date >= keys[0] && i.date <= keys[6]);

  return {
    weekStart,
    days,
    overall: possible ? done / possible : 0,
    done,
    possible,
    perfectDays: counted.filter((d) => d.total > 0 && d.done === d.total).length,
    perHabit,
    planned: weekItems.length,
    plannedDone: weekItems.filter((i) => i.done).length,
    elapsedDays: counted.length,
  };
}

/** Consecutive days (ending today, or yesterday if today isn't there yet) at or above the threshold */
export function currentStreak(state: AppState, today = todayKey()): number {
  let key = today;
  const t = dayScore(state, today, today);
  if (t.pct < STREAK_THRESHOLD) key = addDaysKey(today, -1);
  let streak = 0;
  for (let i = 0; i < 366; i++) {
    const s = dayScore(state, key, today);
    if (s.total === 0) {
      key = addDaysKey(key, -1);
      continue;
    }
    if (s.pct < STREAK_THRESHOLD) break;
    streak++;
    key = addDaysKey(key, -1);
  }
  return streak;
}

/** Completion per week for the last N weeks, skipping weeks before tracking began */
export function trend(state: AppState, weeks = 6, today = todayKey()): { weekStart: DateKey; pct: number }[] {
  const thisWeek = weekStartKey(today);
  return Array.from({ length: weeks }, (_, i) => {
    const ws = addDaysKey(thisWeek, -7 * (weeks - 1 - i));
    const s = weekStats(state, ws, today);
    return { weekStart: ws, pct: s.overall, possible: s.possible };
  })
    .filter((w) => w.possible > 0)
    .map(({ weekStart, pct }) => ({ weekStart, pct }));
}
