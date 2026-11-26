import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppState, DateKey, Habit, PlanItem, Reminder, RoutineBlock, WeeklyReflection } from './types';
import { createDefaultState, uid } from './defaults';
import { syncNotifications, ensurePermission } from './notifications';
import { todayKey } from './dates';

const STORAGE_KEY = 'prime-routine:v1';

type Draft<T extends { id: string }> = Omit<T, 'id'> & { id?: string };

interface Store {
  state: AppState;
  ready: boolean;
  toggleHabit: (date: DateKey, habitId: string) => void;
  saveHabit: (h: Draft<Habit>) => void;
  archiveHabit: (id: string) => void;
  moveHabit: (id: string, dir: -1 | 1) => void;
  saveItem: (i: Draft<PlanItem>) => void;
  toggleItem: (id: string) => void;
  deleteItem: (id: string) => void;
  saveBlock: (b: Draft<RoutineBlock>) => void;
  deleteBlock: (id: string) => void;
  saveReminder: (r: Reminder) => void;
  saveReflection: (weekStart: DateKey, r: WeeklyReflection) => void;
  setNotifications: (on: boolean) => Promise<boolean>;
  setShowRoutineInPlan: (on: boolean) => void;
  resetAll: () => void;
}

const Ctx = createContext<Store | null>(null);

function upsert<T extends { id: string }>(list: T[], draft: Draft<T>, prefix: string): T[] {
  if (draft.id && list.some((x) => x.id === draft.id)) {
    return list.map((x) => (x.id === draft.id ? ({ ...x, ...draft } as T) : x));
  }
  return [...list, { ...draft, id: draft.id ?? uid(prefix) } as T];
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(createDefaultState);
  const [ready, setReady] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notifTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as AppState;
          const base = createDefaultState();
          setState({ ...base, ...parsed, settings: { ...base.settings, ...parsed.settings } });
        }
      } catch {
        // Corrupt storage: start fresh rather than crash
      } finally {
        setReady(true);
      }
    })();
  }, []);

  // Persist (debounced)
  useEffect(() => {
    if (!ready) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
    }, 250);
  }, [state, ready]);

  // Keep OS notifications in step with reminders and plan items
  const notifDeps = useMemo(
    () => JSON.stringify([state.reminders, state.settings.notifications, state.items.map((i) => [i.id, i.date, i.start, i.remind, i.done, i.title])]),
    [state.reminders, state.settings.notifications, state.items],
  );
  const stateRef = useRef(state);
  stateRef.current = state;
  useEffect(() => {
    if (!ready) return;
    if (notifTimer.current) clearTimeout(notifTimer.current);
    notifTimer.current = setTimeout(() => {
      syncNotifications(stateRef.current).catch(() => {});
    }, 800);
  }, [notifDeps, ready]);

  const toggleHabit = useCallback((date: DateKey, habitId: string) => {
    setState((s) => {
      const cur = s.logs[date] ?? [];
      const next = cur.includes(habitId) ? cur.filter((x) => x !== habitId) : [...cur, habitId];
      return { ...s, logs: { ...s.logs, [date]: next } };
    });
  }, []);

  const saveHabit = useCallback((h: Draft<Habit>) => {
    setState((s) => ({ ...s, habits: upsert(s.habits, { ...h, createdAt: h.createdAt || todayKey() }, 'h') }));
  }, []);

  const archiveHabit = useCallback((id: string) => {
    setState((s) => ({ ...s, habits: s.habits.map((h) => (h.id === id ? { ...h, archived: true } : h)) }));
  }, []);

  const moveHabit = useCallback((id: string, dir: -1 | 1) => {
    setState((s) => {
      const list = [...s.habits];
      const visible = list.filter((h) => !h.archived);
      const vi = visible.findIndex((h) => h.id === id);
      const target = visible[vi + dir];
      if (!target) return s;
      const a = list.findIndex((h) => h.id === id);
      const b = list.findIndex((h) => h.id === target.id);
      [list[a], list[b]] = [list[b], list[a]];
      return { ...s, habits: list };
    });
  }, []);

  const saveItem = useCallback((i: Draft<PlanItem>) => {
    setState((s) => ({ ...s, items: upsert(s.items, i, 'p') }));
  }, []);

  const toggleItem = useCallback((id: string) => {
    setState((s) => ({ ...s, items: s.items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)) }));
  }, []);

  const deleteItem = useCallback((id: string) => {
    setState((s) => ({ ...s, items: s.items.filter((i) => i.id !== id) }));
  }, []);

  const saveBlock = useCallback((b: Draft<RoutineBlock>) => {
    setState((s) => ({ ...s, blocks: upsert(s.blocks, b, 'b') }));
  }, []);

  const deleteBlock = useCallback((id: string) => {
    setState((s) => ({ ...s, blocks: s.blocks.filter((b) => b.id !== id) }));
  }, []);

  const saveReminder = useCallback((r: Reminder) => {
    setState((s) => ({ ...s, reminders: upsert(s.reminders, r, 'r') }));
  }, []);

  const saveReflection = useCallback((weekStart: DateKey, r: WeeklyReflection) => {
    setState((s) => ({ ...s, reflections: { ...s.reflections, [weekStart]: r } }));
  }, []);

  const setNotifications = useCallback(async (on: boolean) => {
    if (on) {
      const ok = await ensurePermission();
      if (!ok) return false;
    }
    setState((s) => ({ ...s, settings: { ...s.settings, notifications: on } }));
    return true;
  }, []);

  const setShowRoutineInPlan = useCallback((on: boolean) => {
    setState((s) => ({ ...s, settings: { ...s.settings, showRoutineInPlan: on } }));
  }, []);

  const resetAll = useCallback(() => setState(createDefaultState()), []);

  const value = useMemo<Store>(
    () => ({
      state,
      ready,
      toggleHabit,
      saveHabit,
      archiveHabit,
      moveHabit,
      saveItem,
      toggleItem,
      deleteItem,
      saveBlock,
      deleteBlock,
      saveReminder,
      saveReflection,
      setNotifications,
      setShowRoutineInPlan,
      resetAll,
    }),
    [state, ready, toggleHabit, saveHabit, archiveHabit, moveHabit, saveItem, toggleItem, deleteItem, saveBlock, deleteBlock, saveReminder, saveReflection, setNotifications, setShowRoutineInPlan, resetAll],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}

/** Re-renders every 30s so "now" indicators stay live */
export function useNow(intervalMs = 30000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}
