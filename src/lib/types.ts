export type Category = 'octet' | 'work' | 'learning' | 'health' | 'personal' | 'rest';

/** YYYY-MM-DD in local time */
export type DateKey = string;

/** 0 = Sunday ... 6 = Saturday (matches Date#getDay) */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface Habit {
  id: string;
  name: string;
  category: Category;
  days: Weekday[];
  createdAt: DateKey;
  archived?: boolean;
}

/** A recurring block of the routine template, e.g. "MMA 20:00-21:00 Mon-Fri" */
export interface RoutineBlock {
  id: string;
  title: string;
  note?: string;
  category: Category;
  days: Weekday[];
  start: string; // HH:MM
  end?: string; // HH:MM, may be earlier than start when it crosses midnight
}

/** A one-off thing planned on a specific date */
export interface PlanItem {
  id: string;
  date: DateKey;
  title: string;
  note?: string;
  category: Category;
  start?: string;
  end?: string;
  done: boolean;
  remind: boolean;
}

export interface Reminder {
  id: string;
  title: string;
  body: string;
  time: string; // HH:MM
  days: Weekday[];
  enabled: boolean;
}

export interface WeeklyReflection {
  moved: string;
  drained: string;
  cut: string;
}

export interface AppState {
  version: 1;
  habits: Habit[];
  /** dateKey -> ids of habits completed that day */
  logs: Record<DateKey, string[]>;
  blocks: RoutineBlock[];
  items: PlanItem[];
  reminders: Reminder[];
  /** weekStart dateKey (Monday) -> reflection */
  reflections: Record<DateKey, WeeklyReflection>;
  settings: {
    notifications: boolean;
    showRoutineInPlan: boolean;
  };
}
