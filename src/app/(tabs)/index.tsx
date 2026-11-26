import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen, T, Card, SectionHeader, Row, Empty, tap } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { ProgressRing } from '../../components/charts';
import { AgendaRow, HabitRow } from '../../components/rows';
import { useNow, useStore } from '../../lib/store';
import { colors, fonts, radius, space } from '../../lib/theme';
import { fromKey, logicalDateKey, formatDay, formatRange, greeting, logicalMinutes } from '../../lib/dates';
import { dayScore, currentStreak, habitsFor } from '../../lib/stats';
import { agendaFor, currentAndNext, isCurrent, isPast, progressThrough } from '../../lib/agenda';

export default function TodayScreen() {
  const { state, toggleHabit, toggleItem } = useStore();
  const now = useNow();
  const today = logicalDateKey(now);
  const mins = logicalMinutes(now);
  const [showEarlier, setShowEarlier] = useState(false);

  const habits = useMemo(() => habitsFor(state.habits, today), [state.habits, today]);
  const logged = new Set(state.logs[today] ?? []);
  const score = dayScore(state, today, today);
  const streak = useMemo(() => currentStreak(state, today), [state, today]);
  const { timed, anytime } = useMemo(() => agendaFor(state, today), [state, today]);
  const { current, next } = currentAndNext(timed, mins);
  const wd = fromKey(today).getDay();
  const isWeekend = wd === 0 || wd === 6;

  const pastCount = timed.filter((e) => isPast(e, mins) && !isCurrent(e, mins)).length;
  const visible = showEarlier ? timed : timed.filter((e) => !isPast(e, mins) || isCurrent(e, mins));

  const remaining = score.total - score.done;
  const pending = habits.filter((h) => !logged.has(h.id));
  const done = habits.filter((h) => logged.has(h.id));

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <T v="small">{formatDay(today)}</T>
          <T v="display" style={{ marginTop: 2 }}>{greeting(now)}, Stark</T>
        </View>
        <View style={styles.streak}>
          <Icon name="flame" size={16} color={streak > 0 ? colors.warn : colors.muted} />
          <Text style={[styles.streakText, streak > 0 && { color: colors.text }]}>{streak}</Text>
        </View>
      </Row>

      {isWeekend ? (
        <Pressable
          onPress={() => {
            tap();
            router.navigate('/review');
          }}
          style={({ pressed }) => [styles.banner, pressed && { opacity: 0.85 }]}
        >
          <Icon name="chart" size={20} color={colors.onAccent} strokeWidth={2.2} />
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTitle}>Your week in review is ready</Text>
            <Text style={styles.bannerSub}>See what moved the needle and plan next week</Text>
          </View>
          <Icon name="arrowUpRight" size={18} color={colors.onAccent} strokeWidth={2.4} />
        </Pressable>
      ) : null}

      <Card style={{ marginTop: space.xl }}>
        <Row style={{ gap: space.lg }}>
          <ProgressRing pct={score.pct} size={104} stroke={9} sub={`${score.done} of ${score.total}`} />
          <View style={{ flex: 1 }}>
            {current ? (
              <>
                <T v="label" style={{ color: colors.accent }}>Now</T>
                <T v="heading" style={{ marginTop: 4 }} numberOfLines={2}>{current.title}</T>
                <T v="small" style={{ marginTop: 2 }}>{formatRange(current.start, current.end)}</T>
              </>
            ) : (
              <>
                <T v="label">Free time</T>
                <T v="heading" style={{ marginTop: 4 }}>Nothing scheduled</T>
              </>
            )}
            {next ? (
              <View style={styles.next}>
                <T v="small" numberOfLines={1}>
                  <Text style={{ color: colors.textDim, fontFamily: fonts.semibold }}>Next </Text>
                  {next.title}
                </T>
              </View>
            ) : null}
          </View>
        </Row>
        {score.total > 0 ? (
          <Text style={styles.motivator}>
            {remaining === 0
              ? 'Every habit done today. That is how a prime week is built.'
              : remaining === 1
                ? 'One habit left. Close it out.'
                : `${remaining} habits to go. Pick the easiest one and start.`}
          </Text>
        ) : null}
      </Card>

      <SectionHeader title={`Habits · ${score.done}/${score.total}`} action="Edit" onAction={() => router.push('/habits')} />
      {habits.length === 0 ? (
        <Card>
          <Empty icon="target" title="No habits for today" body="Add the daily habits you want to track." action="Add habit" onAction={() => router.push('/habit')} />
        </Card>
      ) : (
        <>
          {pending.map((h) => (
            <HabitRow key={h.id} habit={h} checked={false} onToggle={() => toggleHabit(today, h.id)} />
          ))}
          {done.map((h) => (
            <HabitRow key={h.id} habit={h} checked onToggle={() => toggleHabit(today, h.id)} />
          ))}
        </>
      )}

      <SectionHeader title="Today's schedule" action="Plan" onAction={() => router.navigate('/plan')} />
      {pastCount > 0 ? (
        <Pressable onPress={() => setShowEarlier((v) => !v)} style={styles.earlier}>
          <Icon name={showEarlier ? 'chevronUp' : 'chevronDown'} size={16} color={colors.muted} />
          <T v="small">{showEarlier ? 'Hide earlier' : `Show ${pastCount} earlier`}</T>
        </Pressable>
      ) : null}
      <View style={{ marginHorizontal: -space.md }}>
        {visible.map((e) => (
          <AgendaRow
            key={e.key}
            entry={e}
            state={isCurrent(e, mins) ? 'current' : isPast(e, mins) ? 'past' : 'upcoming'}
            progress={progressThrough(e, mins)}
            onPress={() => (e.source === 'plan' ? router.push({ pathname: '/item', params: { id: e.id } }) : router.push({ pathname: '/block', params: { id: e.id } }))}
            onToggle={e.source === 'plan' ? () => toggleItem(e.id) : undefined}
          />
        ))}
      </View>
      {visible.length === 0 && pastCount === 0 ? <T v="small">Nothing on the schedule today.</T> : null}

      {anytime.length ? (
        <>
          <SectionHeader title="Anytime today" />
          <View style={{ marginHorizontal: -space.md }}>
            {anytime.map((e) => (
              <AgendaRow
                key={e.key}
                entry={e}
                state="upcoming"
                onPress={() => router.push({ pathname: '/item', params: { id: e.id } })}
                onToggle={() => toggleItem(e.id)}
              />
            ))}
          </View>
        </>
      ) : null}

      <Pressable
        onPress={() => {
          tap();
          router.push({ pathname: '/item', params: { date: today } });
        }}
        style={({ pressed }) => [styles.addRow, pressed && { opacity: 0.7 }]}
      >
        <Icon name="plus" size={18} color={colors.accent} strokeWidth={2.4} />
        <Text style={styles.addText}>Add something to today</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 4,
  },
  streakText: { fontFamily: fonts.extrabold, fontSize: 15, color: colors.muted },
  banner: {
    marginTop: space.xl,
    backgroundColor: colors.accent,
    borderRadius: radius.lg,
    padding: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  bannerTitle: { fontFamily: fonts.extrabold, fontSize: 15, color: colors.onAccent, letterSpacing: -0.2 },
  bannerSub: { fontFamily: fonts.medium, fontSize: 12.5, color: '#3A4416', marginTop: 2 },
  next: { marginTop: space.md, paddingTop: space.md, borderTopWidth: 1, borderTopColor: colors.border },
  motivator: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textDim,
    marginTop: space.lg,
    paddingTop: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  earlier: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, marginBottom: 4 },
  addRow: {
    marginTop: space.lg,
    height: 50,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  addText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textDim },
});
