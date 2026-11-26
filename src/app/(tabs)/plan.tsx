import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen, T, Row, IconButton, SectionHeader, Card, Empty, tap, CategoryDot } from '../../components/ui';
import { Segmented } from '../../components/pickers';
import { AgendaRow } from '../../components/rows';
import { Icon } from '../../components/Icon';
import { useNow, useStore } from '../../lib/store';
import { categories, colors, fonts, radius, space } from '../../lib/theme';
import {
  addDaysKey,
  logicalDateKey,
  dayShort,
  formatRange,
  formatWeekRange,
  fromKey,
  logicalMinutes,
  relativeDayLabel,
  weekKeys,
  weekStartKey,
} from '../../lib/dates';
import { agendaFor, isCurrent, isPast, progressThrough } from '../../lib/agenda';

type Mode = 'day' | 'week';

export default function PlanScreen() {
  const { state, toggleItem } = useStore();
  const now = useNow();
  const today = logicalDateKey(now);
  const mins = logicalMinutes(now);
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState(today);
  const [mode, setMode] = useState<Mode>('day');

  const weekStart = weekStartKey(selected);
  const days = weekKeys(weekStart);
  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const i of state.items) m[i.date] = (m[i.date] ?? 0) + 1;
    return m;
  }, [state.items]);

  const { timed, anytime } = useMemo(() => agendaFor(state, selected, state.settings.showRoutineInPlan), [state, selected]);

  const upcoming = useMemo(() => {
    const keys = Array.from({ length: 7 }, (_, i) => addDaysKey(today, i));
    return keys.map((k) => ({
      key: k,
      items: state.items
        .filter((i) => i.date === k)
        .sort((a, b) => (a.start ?? '99').localeCompare(b.start ?? '99')),
    }));
  }, [state.items, today]);
  const upcomingTotal = upcoming.reduce((s, d) => s + d.items.length, 0);

  const add = (date: string) => {
    tap('medium');
    router.push({ pathname: '/item', params: { date } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Screen>
        <Row style={{ justifyContent: 'space-between' }}>
          <View>
            <T v="display">Plan</T>
            <T v="small" style={{ marginTop: 2 }}>{mode === 'day' ? formatWeekRange(weekStart) : 'Next 7 days'}</T>
          </View>
          {mode === 'day' ? (
            <Row style={{ gap: space.sm }}>
              <IconButton name="chevronLeft" label="Previous week" onPress={() => setSelected(addDaysKey(selected, -7))} />
              <IconButton name="chevronRight" label="Next week" onPress={() => setSelected(addDaysKey(selected, 7))} />
            </Row>
          ) : null}
        </Row>

        <View style={{ marginTop: space.xl }}>
          <Segmented<Mode>
            value={mode}
            onChange={setMode}
            options={[
              { value: 'day', label: 'Day' },
              { value: 'week', label: 'Coming week' },
            ]}
          />
        </View>

        {mode === 'day' ? (
          <>
            <View style={styles.strip}>
              {days.map((k) => {
                const d = fromKey(k);
                const on = k === selected;
                const isToday = k === today;
                const n = counts[k] ?? 0;
                return (
                  <Pressable
                    key={k}
                    onPress={() => {
                      tap();
                      setSelected(k);
                    }}
                    style={[styles.dayCell, on && styles.dayCellOn]}
                  >
                    <Text style={[styles.dayName, on && { color: colors.onAccent }, !on && isToday && { color: colors.accent }]}>
                      {dayShort(d.getDay()).slice(0, 2)}
                    </Text>
                    <Text style={[styles.dayNum, on && { color: colors.onAccent }]}>{d.getDate()}</Text>
                    <View style={styles.dots}>
                      {Array.from({ length: Math.min(n, 3) }).map((_, i) => (
                        <View key={i} style={[styles.dot, { backgroundColor: on ? colors.onAccent : colors.accent }]} />
                      ))}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <Row style={{ justifyContent: 'space-between', marginTop: space.xl, marginBottom: space.sm }}>
              <T v="title">{relativeDayLabel(selected, today)}</T>
              {selected !== today ? (
                <Pressable onPress={() => setSelected(today)} hitSlop={8}>
                  <T v="small" style={{ color: colors.accent, fontFamily: fonts.semibold }}>Jump to today</T>
                </Pressable>
              ) : null}
            </Row>

            {anytime.length ? (
              <>
                <SectionHeader title="Anytime" />
                <View style={{ marginHorizontal: -space.md }}>
                  {anytime.map((e) => (
                    <AgendaRow key={e.key} entry={e} state="upcoming" onPress={() => router.push({ pathname: '/item', params: { id: e.id } })} onToggle={() => toggleItem(e.id)} />
                  ))}
                </View>
              </>
            ) : null}

            {timed.length ? (
              <>
                {anytime.length ? <SectionHeader title="Scheduled" /> : null}
                <View style={{ marginHorizontal: -space.md }}>
                  {timed.map((e) => {
                    const st = selected < today ? 'past' : selected > today ? 'upcoming' : isCurrent(e, mins) ? 'current' : isPast(e, mins) ? 'past' : 'upcoming';
                    return (
                      <AgendaRow
                        key={e.key}
                        entry={e}
                        state={st}
                        progress={progressThrough(e, mins)}
                        onPress={() =>
                          e.source === 'plan'
                            ? router.push({ pathname: '/item', params: { id: e.id } })
                            : router.push({ pathname: '/block', params: { id: e.id } })
                        }
                        onToggle={e.source === 'plan' ? () => toggleItem(e.id) : undefined}
                      />
                    );
                  })}
                </View>
              </>
            ) : null}

            {!timed.length && !anytime.length ? (
              <Card style={{ marginTop: space.md }}>
                <Empty icon="calendar" title="A blank day" body="Plan what matters before the day plans you." action="Plan something" onAction={() => add(selected)} />
              </Card>
            ) : null}
          </>
        ) : (
          <View style={{ marginTop: space.lg }}>
            {upcomingTotal === 0 ? (
              <Card>
                <Empty icon="list" title="Nothing lined up yet" body="Add client calls, deadlines and tasks for the week ahead. Your routine runs on its own." action="Plan something" onAction={() => add(today)} />
              </Card>
            ) : null}
            {upcoming.map(({ key, items }) => (
              <View key={key} style={styles.weekDay}>
                <Row style={{ justifyContent: 'space-between', marginBottom: space.sm }}>
                  <Row style={{ gap: space.sm }}>
                    <Text style={[styles.weekDayTitle, key === today && { color: colors.accent }]}>{relativeDayLabel(key, today)}</Text>
                    {items.length ? <Text style={styles.count}>{items.length}</Text> : null}
                  </Row>
                  <Pressable hitSlop={10} onPress={() => add(key)} accessibilityLabel={`Add to ${relativeDayLabel(key, today)}`}>
                    <Icon name="plus" size={18} color={colors.muted} />
                  </Pressable>
                </Row>
                {items.length === 0 ? (
                  <Text style={styles.nothing}>Routine only</Text>
                ) : (
                  items.map((i) => (
                    <Pressable key={i.id} onPress={() => router.push({ pathname: '/item', params: { id: i.id } })} style={({ pressed }) => [styles.weekItem, pressed && { opacity: 0.7 }]}>
                      <CategoryDot color={categories[i.category].color} />
                      <Text style={[styles.weekItemTitle, i.done && { color: colors.muted, textDecorationLine: 'line-through' }]} numberOfLines={1}>
                        {i.title}
                      </Text>
                      <Text style={styles.weekItemTime}>{formatRange(i.start, i.end)}</Text>
                    </Pressable>
                  ))
                )}
              </View>
            ))}
          </View>
        )}
      </Screen>

      <Pressable
        accessibilityLabel="Add plan item"
        onPress={() => add(mode === 'day' ? selected : today)}
        style={({ pressed }) => [styles.fab, { bottom: 20 + (insets.bottom > 0 ? 0 : 0) }, pressed && { transform: [{ scale: 0.95 }] }]}
      >
        <Icon name="plus" size={26} color={colors.onAccent} strokeWidth={2.6} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', gap: 6, marginTop: space.lg },
  dayCell: {
    flex: 1,
    height: 74,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dayCellOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  dayName: { fontFamily: fonts.semibold, fontSize: 11.5, color: colors.muted },
  dayNum: { fontFamily: fonts.extrabold, fontSize: 18, color: colors.text, letterSpacing: -0.5 },
  dots: { flexDirection: 'row', gap: 3, height: 5, marginTop: 2 },
  dot: { width: 4, height: 4, borderRadius: 1 },
  weekDay: { paddingVertical: space.lg, borderBottomWidth: 1, borderBottomColor: colors.border },
  weekDayTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  count: {
    fontFamily: fonts.bold,
    fontSize: 11,
    color: colors.textDim,
    backgroundColor: colors.surface2,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 2,
    overflow: 'hidden',
  },
  nothing: { fontFamily: fonts.medium, fontSize: 13, color: colors.faint },
  weekItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: 10,
    paddingHorizontal: space.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 6,
  },
  weekItemTitle: { flex: 1, fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  weekItemTime: { fontFamily: fonts.medium, fontSize: 12, color: colors.muted },
  fab: {
    position: 'absolute',
    right: space.lg,
    width: 58,
    height: 58,
    borderRadius: radius.lg,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
});
