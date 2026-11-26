import type { AppState, Habit, Reminder, RoutineBlock, Weekday } from './types';
import { todayKey } from './dates';

const ALL: Weekday[] = [0, 1, 2, 3, 4, 5, 6];
const WEEKDAYS: Weekday[] = [1, 2, 3, 4, 5];
const SAT: Weekday[] = [6];
const SUN: Weekday[] = [0];

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function defaultHabits(): Habit[] {
  // Tracking starts today, so earlier days don't count as misses
  const createdAt = todayKey();
  const h = (id: string, name: string, category: Habit['category'], days: Weekday[] = ALL): Habit => ({
    id,
    name,
    category,
    days,
    createdAt,
  });
  return [
    h('h_wake', 'Wake on time', 'health'),
    h('h_sun', 'Sunlight + 10 min meditation', 'health'),
    h('h_learn', 'Learning block (C / SRE prep)', 'learning'),
    h('h_deep', 'Deep-work block', 'work'),
    h('h_outreach', 'Octet outreach', 'octet'),
    h('h_mma', 'MMA / training', 'health', WEEKDAYS),
    h('h_task', 'Octet task decided in advance', 'octet'),
    h('h_phone', 'Phone out of the room while working', 'rest'),
    h('h_stop', 'Laptop shut on time', 'rest'),
    h('h_read', 'Read 15 min', 'learning'),
    h('h_sleep', 'Asleep on time', 'rest'),
    h('h_people', 'Family / friends time', 'personal'),
  ];
}

function defaultBlocks(): RoutineBlock[] {
  let n = 0;
  const b = (
    days: Weekday[],
    start: string,
    end: string,
    title: string,
    category: RoutineBlock['category'],
    note?: string,
  ): RoutineBlock => ({ id: `b_${++n}`, days, start, end, title, category, note });

  return [
    b(WEEKDAYS, '07:30', '07:50', 'Wake, water, sunlight, meditate', 'health', '10 minutes of meditation'),
    b(WEEKDAYS, '07:50', '08:50', 'Learning: C / compression or SRE', 'learning', 'Hardest learning while your brain is fresh'),
    b(WEEKDAYS, '08:50', '09:30', 'Breakfast, get ready, leave', 'personal', "Decide tonight's Octet task on the commute"),
    b(WEEKDAYS, '10:00', '18:00', 'Cubiccode', 'work', '2-hour deep-work block before lunch. Slack and phone away'),
    b(WEEKDAYS, '18:30', '19:15', 'Octet outreach', 'octet', 'Emails, LinkedIn, follow-ups. Short and fixed'),
    b(WEEKDAYS, '19:15', '19:45', 'Light snack, family time', 'personal'),
    b(WEEKDAYS, '20:00', '21:00', 'MMA', 'health'),
    b(WEEKDAYS, '21:15', '21:45', 'Shower, dinner with family', 'personal'),
    b(WEEKDAYS, '21:45', '23:45', 'Octet deep work', 'octet', 'One pre-decided task. Desk only, phone in another room'),
    b(WEEKDAYS, '23:45', '00:15', 'Shut laptop, read, lights out', 'rest', 'Hard stop. Asleep by 12:15'),

    b(SAT, '08:00', '09:00', 'Wake, meditate, sunlight', 'health'),
    b(SAT, '09:00', '13:00', 'Octet deep build block', 'octet'),
    b(SAT, '13:00', '14:00', 'Lunch, real break', 'rest'),
    b(SAT, '14:00', '17:00', 'Client work or product', 'octet'),
    b(SAT, '17:00', '18:00', 'Outreach and content', 'octet', "Octet's public presence"),
    b(SAT, '18:00', '22:00', 'Friends or family', 'personal', 'Protected time'),
    b(SAT, '22:00', '23:30', 'Learning block', 'learning', 'Sleep by 12'),

    b(SUN, '08:00', '09:00', 'Wake, meditate', 'health'),
    b(SUN, '09:00', '13:00', 'Octet deep work', 'octet'),
    b(SUN, '14:00', '16:30', "Octet: finish the week's leftovers", 'octet'),
    b(SUN, '16:30', '17:30', 'Weekly review', 'learning', 'What moved the needle, what drained you, what to cut'),
    b(SUN, '17:30', '23:00', 'Fully off: family and friends', 'personal', 'Recovery time. Keep it'),
    b(SUN, '23:00', '23:30', 'Wind down', 'rest', 'Early night for Monday'),
  ];
}

function defaultReminders(): Reminder[] {
  return [
    { id: 'r_wake', title: 'Rise and set the tone', body: 'Water, sunlight, 10 minutes of meditation.', time: '07:30', days: WEEKDAYS, enabled: true },
    { id: 'r_learn', title: 'Learning block', body: 'One focused hour before the day takes over.', time: '07:50', days: WEEKDAYS, enabled: true },
    { id: 'r_outreach', title: 'Octet outreach', body: 'Emails, LinkedIn, follow-ups. 45 minutes.', time: '18:30', days: WEEKDAYS, enabled: true },
    { id: 'r_deep', title: 'Octet deep work', body: 'Phone in the other room. One task.', time: '21:45', days: WEEKDAYS, enabled: true },
    { id: 'r_stop', title: 'Hard stop', body: 'Shut the laptop. Read for 15 minutes, then lights out.', time: '23:45', days: WEEKDAYS, enabled: true },
    { id: 'r_review', title: 'Weekly review', body: 'Your week in charts is ready. 30 minutes to reset.', time: '16:30', days: SUN, enabled: true },
  ];
}

export function createDefaultState(): AppState {
  return {
    version: 1,
    habits: defaultHabits(),
    logs: {},
    blocks: defaultBlocks(),
    items: [],
    reminders: defaultReminders(),
    reflections: {},
    settings: { notifications: false, showRoutineInPlan: true },
  };
}
