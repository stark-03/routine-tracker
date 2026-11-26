import type { AppState, Category, DateKey } from './types';
import { toMinutes, weekdayOf } from './dates';

export interface AgendaEntry {
  key: string;
  source: 'routine' | 'plan';
  id: string;
  title: string;
  note?: string;
  category: Category;
  start?: string;
  end?: string;
  done?: boolean;
}

function endMinutes(start: string, end?: string): number {
  const s = toMinutes(start);
  if (!end) return s + 30;
  const e = toMinutes(end);
  return e <= s ? e + 1440 : e;
}

export function agendaFor(state: AppState, key: DateKey, includeRoutine = true): {
  timed: AgendaEntry[];
  anytime: AgendaEntry[];
} {
  const wd = weekdayOf(key);
  const routine: AgendaEntry[] = includeRoutine
    ? state.blocks
        .filter((b) => b.days.includes(wd))
        .map((b) => ({
          key: `r-${b.id}`,
          source: 'routine',
          id: b.id,
          title: b.title,
          note: b.note,
          category: b.category,
          start: b.start,
          end: b.end,
        }))
    : [];
  const plans: AgendaEntry[] = state.items
    .filter((i) => i.date === key)
    .map((i) => ({
      key: `p-${i.id}`,
      source: 'plan',
      id: i.id,
      title: i.title,
      note: i.note,
      category: i.category,
      start: i.start,
      end: i.end,
      done: i.done,
    }));

  const timed = [...routine, ...plans.filter((p) => p.start)].sort((a, b) => {
    const d = toMinutes(a.start!) - toMinutes(b.start!);
    if (d !== 0) return d;
    return a.source === 'plan' ? -1 : 1;
  });
  return { timed, anytime: plans.filter((p) => !p.start) };
}

export function isCurrent(entry: AgendaEntry, now: number): boolean {
  if (!entry.start) return false;
  const s = toMinutes(entry.start);
  const e = endMinutes(entry.start, entry.end);
  return (now >= s && now < e) || (now + 1440 >= s && now + 1440 < e);
}

export function isPast(entry: AgendaEntry, now: number): boolean {
  if (!entry.start) return false;
  return endMinutes(entry.start, entry.end) <= now;
}

export function currentAndNext(entries: AgendaEntry[], now: number) {
  const current = entries.find((e) => isCurrent(e, now));
  const next = entries.find((e) => e.start && toMinutes(e.start) > now && e !== current);
  return { current, next };
}

export function progressThrough(entry: AgendaEntry, now: number): number {
  if (!entry.start) return 0;
  const s = toMinutes(entry.start);
  const e = endMinutes(entry.start, entry.end);
  const n = now < s ? now + 1440 : now;
  return Math.max(0, Math.min(1, (n - s) / (e - s)));
}
