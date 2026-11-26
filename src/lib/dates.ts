import type { DateKey, Weekday } from './types';

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Monday-first order used across the UI */
export const WEEK_ORDER: Weekday[] = [1, 2, 3, 4, 5, 6, 0];

const pad = (n: number) => String(n).padStart(2, '0');

export function dateKey(d: Date): DateKey {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Late nights count toward the previous day until this hour */
export const DAY_ROLLOVER_HOUR = 4;

/** The "working day" a moment belongs to: 1:30 AM still counts as yesterday */
export function logicalDateKey(d = new Date()): DateKey {
  return d.getHours() < DAY_ROLLOVER_HOUR ? dateKey(addDays(d, -1)) : dateKey(d);
}

export function todayKey(): DateKey {
  return logicalDateKey(new Date());
}

/** Minutes since midnight of the logical day (can exceed 1440 after midnight) */
export function logicalMinutes(d = new Date()): number {
  const m = d.getHours() * 60 + d.getMinutes();
  return d.getHours() < DAY_ROLLOVER_HOUR ? m + 1440 : m;
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  r.setDate(r.getDate() + n);
  return r;
}

export function addDaysKey(key: DateKey, n: number): DateKey {
  return dateKey(addDays(fromKey(key), n));
}

/** Monday of the week containing d */
export function startOfWeek(d: Date): Date {
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  return addDays(d, diff);
}

export function weekStartKey(key: DateKey): DateKey {
  return dateKey(startOfWeek(fromKey(key)));
}

export function weekKeys(weekStart: DateKey): DateKey[] {
  return Array.from({ length: 7 }, (_, i) => addDaysKey(weekStart, i));
}

export function weekdayOf(key: DateKey): Weekday {
  return fromKey(key).getDay() as Weekday;
}

export const dayShort = (w: number) => DAY_SHORT[w];
export const dayLong = (w: number) => DAY_LONG[w];

export function formatDay(key: DateKey): string {
  const d = fromKey(key);
  return `${DAY_LONG[d.getDay()]}, ${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`;
}

export function formatShortDate(key: DateKey): string {
  const d = fromKey(key);
  return `${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`;
}

export function formatWeekRange(weekStart: DateKey): string {
  const a = fromKey(weekStart);
  const b = addDays(a, 6);
  if (a.getMonth() === b.getMonth()) return `${a.getDate()}–${b.getDate()} ${MONTH_SHORT[b.getMonth()]}`;
  return `${a.getDate()} ${MONTH_SHORT[a.getMonth()]} – ${b.getDate()} ${MONTH_SHORT[b.getMonth()]}`;
}

export function relativeDayLabel(key: DateKey, today: DateKey = todayKey()): string {
  if (key === today) return 'Today';
  if (key === addDaysKey(today, 1)) return 'Tomorrow';
  if (key === addDaysKey(today, -1)) return 'Yesterday';
  return formatDay(key);
}

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function fromMinutes(mins: number): string {
  const m = ((mins % 1440) + 1440) % 1440;
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
}

export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${pad(m)} ${suffix}`;
}

export function formatRange(start?: string, end?: string): string {
  if (!start) return 'Anytime';
  if (!end) return formatTime(start);
  return `${formatTime(start)} – ${formatTime(end)}`;
}

export function nowMinutes(d = new Date()): number {
  return d.getHours() * 60 + d.getMinutes();
}

export function greeting(d = new Date()): string {
  const h = d.getHours();
  if (h < 5) return 'Still up';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export function describeDays(days: Weekday[]): string {
  const s = [...days].sort();
  if (s.length === 7) return 'Every day';
  if (s.join() === '1,2,3,4,5') return 'Weekdays';
  if (s.join() === '0,6') return 'Weekends';
  return WEEK_ORDER.filter((d) => s.includes(d)).map(dayShort).join(', ');
}
