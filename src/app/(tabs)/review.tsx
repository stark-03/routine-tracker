import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Screen, T, Row, IconButton, Card, SectionHeader, Field, Button, tap } from '../../components/ui';
import { DayBars, HabitBars, HabitHeatmap, ProgressRing, TrendLine } from '../../components/charts';
import { Icon, IconName } from '../../components/Icon';
import { useStore } from '../../lib/store';
import { colors, fonts, radius, space } from '../../lib/theme';
import { addDaysKey, formatWeekRange, todayKey, weekStartKey } from '../../lib/dates';
import { currentStreak, trend, weekStats } from '../../lib/stats';

function Stat({ icon, value, label, color = colors.text }: { icon: IconName; value: string; label: string; color?: string }) {
  return (
    <View style={styles.stat}>
      <Icon name={icon} size={16} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function ReviewScreen() {
  const { state, saveReflection } = useStore();
  const today = todayKey();
  const thisWeek = weekStartKey(today);
  const [weekStart, setWeekStart] = useState(thisWeek);
  const isCurrentWeek = weekStart === thisWeek;

  const stats = useMemo(() => weekStats(state, weekStart, today), [state, weekStart, today]);
  const streak = useMemo(() => currentStreak(state, today), [state, today]);
  const points = useMemo(() => trend(state, 6, today), [state, today]);
  const prev = useMemo(() => weekStats(state, addDaysKey(weekStart, -7), today), [state, weekStart, today]);

  const ranked = stats.perHabit.filter((h) => h.possible > 0).sort((a, b) => b.pct - a.pct);
  const best = ranked[0];
  const worst = ranked.length > 1 ? ranked[ranked.length - 1] : undefined;
  const delta = prev.possible ? Math.round((stats.overall - prev.overall) * 100) : null;

  const saved = state.reflections[weekStart];
  const [moved, setMoved] = useState(saved?.moved ?? '');
  const [drained, setDrained] = useState(saved?.drained ?? '');
  const [cut, setCut] = useState(saved?.cut ?? '');
  useEffect(() => {
    const r = state.reflections[weekStart];
    setMoved(r?.moved ?? '');
    setDrained(r?.drained ?? '');
    setCut(r?.cut ?? '');
    // reload fields when switching weeks
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart]);
  const dirty = moved !== (saved?.moved ?? '') || drained !== (saved?.drained ?? '') || cut !== (saved?.cut ?? '');

  const verdict =
    stats.possible === 0
      ? 'No tracked days yet.'
      : stats.overall >= 0.85
        ? 'Prime week. Protect what made it work.'
        : stats.overall >= 0.65
          ? 'Solid week. One habit is holding you back.'
          : stats.overall >= 0.4
            ? 'Mixed week. Simplify and go again.'
            : 'Rough week. Reset with the minimum version.';

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <View>
          <T v="display">Review</T>
          <T v="small" style={{ marginTop: 2 }}>
            {isCurrentWeek ? 'This week' : 'Week of'} · {formatWeekRange(weekStart)}
          </T>
        </View>
        <Row style={{ gap: space.sm }}>
          <IconButton name="chevronLeft" label="Previous week" onPress={() => setWeekStart(addDaysKey(weekStart, -7))} />
          <IconButton
            name="chevronRight"
            label="Next week"
            color={isCurrentWeek ? colors.faint : colors.text}
            onPress={() => !isCurrentWeek && setWeekStart(addDaysKey(weekStart, 7))}
          />
        </Row>
      </Row>

      <Card style={{ marginTop: space.xl }}>
        <Row style={{ gap: space.lg }}>
          <ProgressRing pct={stats.overall} size={112} stroke={10} sub="completion" />
          <View style={{ flex: 1 }}>
            <T v="heading">{verdict}</T>
            {delta !== null ? (
              <Row style={{ gap: 4, marginTop: space.sm }}>
                <Icon name={delta >= 0 ? 'chevronUp' : 'chevronDown'} size={16} color={delta >= 0 ? colors.accent : colors.danger} strokeWidth={2.4} />
                <Text style={[styles.delta, { color: delta >= 0 ? colors.accent : colors.danger }]}>
                  {Math.abs(delta)} pts vs last week
                </Text>
              </Row>
            ) : null}
            <T v="small" style={{ marginTop: space.sm }}>
              {stats.done} of {stats.possible} check-ins · {stats.elapsedDays} {stats.elapsedDays === 1 ? 'day' : 'days'} tracked
            </T>
          </View>
        </Row>
        <View style={styles.statRow}>
          <Stat icon="target" value={`${stats.perfectDays}`} label="Perfect days" />
          <View style={styles.statDivider} />
          <Stat icon="flame" value={`${streak}`} label="Day streak" color={streak ? colors.warn : colors.muted} />
          <View style={styles.statDivider} />
          <Stat icon="list" value={`${stats.plannedDone}/${stats.planned}`} label="Plans done" />
        </View>
      </Card>

      <SectionHeader title="Day by day" />
      <Card>
        <DayBars days={stats.days} />
      </Card>

      {best ? (
        <>
          <SectionHeader title="Insights" />
          <View style={{ gap: space.sm }}>
            <View style={[styles.insight, { borderLeftColor: colors.accent }]}>
              <T v="label" style={{ color: colors.accent }}>Strongest</T>
              <T v="heading" style={{ marginTop: 4 }}>{best.habit.name}</T>
              <T v="small" style={{ marginTop: 2 }}>{best.done} of {best.possible} days. Keep it automatic.</T>
            </View>
            {worst && worst.pct < 1 ? (
              <View style={[styles.insight, { borderLeftColor: colors.danger }]}>
                <T v="label" style={{ color: colors.danger }}>Fix this first</T>
                <T v="heading" style={{ marginTop: 4 }}>{worst.habit.name}</T>
                <T v="small" style={{ marginTop: 2 }}>
                  {worst.done} of {worst.possible} days. Make it smaller or move it to an easier time slot.
                </T>
              </View>
            ) : null}
          </View>
        </>
      ) : null}

      <SectionHeader title="Habit grid" />
      <Card>
        <HabitHeatmap stats={stats.perHabit.filter((s) => s.marks.some((m) => m !== null) || s.habit.days.length)} />
        <Row style={{ gap: space.lg, marginTop: space.md }}>
          <Row style={{ gap: 6 }}>
            <View style={[styles.legend, { backgroundColor: colors.accent }]} />
            <T v="small">Done</T>
          </Row>
          <Row style={{ gap: 6 }}>
            <View style={[styles.legend, { backgroundColor: colors.surface3 }]} />
            <T v="small">Missed</T>
          </Row>
          <Row style={{ gap: 6 }}>
            <View style={[styles.legend, { borderWidth: 1, borderColor: colors.surface3 }]} />
            <T v="small">Not due</T>
          </Row>
        </Row>
      </Card>

      <SectionHeader title="Consistency by habit" />
      <Card>
        <HabitBars stats={stats.perHabit} />
      </Card>

      <SectionHeader title="Last 6 weeks" />
      <Card>
        {points.length >= 2 ? (
          <TrendLine points={points} />
        ) : (
          <T v="small">Your trend line appears after your second tracked week. Keep checking in.</T>
        )}
      </Card>

      <SectionHeader title="Weekly reflection" />
      <Card>
        <Field label="What moved the needle?" value={moved} onChangeText={setMoved} placeholder="Wins, shipped work, good calls" multiline />
        <Field label="What drained me?" value={drained} onChangeText={setDrained} placeholder="Time sinks, bad nights, distractions" multiline />
        <Field label="What do I cut next week?" value={cut} onChangeText={setCut} placeholder="One thing to drop or shrink" multiline />
        <Button
          label={dirty ? 'Save reflection' : saved ? 'Saved' : 'Save reflection'}
          icon={dirty || !saved ? undefined : 'check'}
          variant={dirty ? 'primary' : 'secondary'}
          disabled={!dirty}
          onPress={() => {
            tap('success');
            saveReflection(weekStart, { moved, drained, cut });
          }}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  delta: { fontFamily: fonts.bold, fontSize: 13 },
  statRow: { flexDirection: 'row', marginTop: space.lg, paddingTop: space.lg, borderTopWidth: 1, borderTopColor: colors.border },
  stat: { flex: 1, alignItems: 'center', gap: 4 },
  statValue: { fontFamily: fonts.extrabold, fontSize: 20, color: colors.text, letterSpacing: -0.5 },
  statLabel: { fontFamily: fonts.medium, fontSize: 11.5, color: colors.muted },
  statDivider: { width: 1, backgroundColor: colors.border },
  insight: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 3,
    padding: space.lg,
  },
  legend: { width: 12, height: 12, borderRadius: 2 },
});
