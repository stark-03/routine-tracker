import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { categories, colors, fonts, radius, space } from '../lib/theme';
import type { Habit } from '../lib/types';
import type { AgendaEntry } from '../lib/agenda';
import { formatTime } from '../lib/dates';
import { Icon } from './Icon';
import { tap } from './ui';

export function CheckBox({ checked, color = colors.accent }: { checked: boolean; color?: string }) {
  return (
    <View style={[styles.box, checked && { backgroundColor: color, borderColor: color }]}>
      {checked ? <Icon name="check" size={16} color={colors.onAccent} strokeWidth={3} /> : null}
    </View>
  );
}

export function HabitRow({ habit, checked, onToggle }: { habit: Habit; checked: boolean; onToggle: () => void }) {
  const scale = useRef(new Animated.Value(1)).current;
  const cat = categories[habit.category];

  const press = () => {
    tap(checked ? 'light' : 'medium');
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.97, duration: 70, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
    onToggle();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={press}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={habit.name}
        style={({ pressed }) => [styles.habit, checked && styles.habitDone, pressed && { backgroundColor: colors.surface2 }]}
      >
        <View style={[styles.stripe, { backgroundColor: cat.color }]} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.habitName, checked && styles.habitNameDone]} numberOfLines={2}>
            {habit.name}
          </Text>
          <Text style={styles.habitCat}>{cat.label}</Text>
        </View>
        <CheckBox checked={checked} />
      </Pressable>
    </Animated.View>
  );
}

export function AgendaRow({
  entry,
  state,
  progress = 0,
  onPress,
  onToggle,
}: {
  entry: AgendaEntry;
  state: 'past' | 'current' | 'upcoming';
  progress?: number;
  onPress?: () => void;
  onToggle?: () => void;
}) {
  const cat = categories[entry.category];
  const isCurrent = state === 'current';
  const dim = state === 'past' || entry.done;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.agenda, isCurrent && styles.agendaCurrent, pressed && onPress && { opacity: 0.75 }]}>
      <View style={styles.time}>
        <Text style={[styles.timeText, isCurrent && { color: colors.accent }, dim && { color: colors.faint }]}>
          {entry.start ? formatTime(entry.start) : 'Any'}
        </Text>
        {entry.end ? <Text style={[styles.timeEnd, dim && { color: colors.faint }]}>{formatTime(entry.end)}</Text> : null}
      </View>
      <View style={[styles.rail, { backgroundColor: dim ? colors.surface3 : cat.color }]} />
      <View style={{ flex: 1, paddingVertical: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {isCurrent ? <View style={styles.nowTag}><Text style={styles.nowText}>NOW</Text></View> : null}
          {entry.source === 'plan' ? <View style={[styles.tag, { borderColor: cat.color }]}><Text style={[styles.tagText, { color: cat.color }]}>PLANNED</Text></View> : null}
        </View>
        <Text style={[styles.agendaTitle, dim && { color: colors.muted }, entry.done && { textDecorationLine: 'line-through' }]} numberOfLines={2}>
          {entry.title}
        </Text>
        {entry.note && !dim ? (
          <Text style={styles.agendaNote} numberOfLines={isCurrent ? 3 : 1}>
            {entry.note}
          </Text>
        ) : null}
        {isCurrent ? (
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
        ) : null}
      </View>
      {entry.source === 'plan' && onToggle ? (
        <Pressable
          hitSlop={10}
          onPress={() => {
            tap(entry.done ? 'light' : 'medium');
            onToggle();
          }}
          style={{ paddingLeft: space.sm, paddingTop: 2 }}
        >
          <CheckBox checked={!!entry.done} color={cat.color} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 26,
    height: 26,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  habit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: 14,
    paddingRight: space.lg,
    paddingLeft: space.md + 2,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    marginBottom: space.sm,
    overflow: 'hidden',
  },
  habitDone: { backgroundColor: '#13150F', borderColor: '#2B3318' },
  stripe: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  habitName: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text, letterSpacing: -0.1 },
  habitNameDone: { color: colors.muted, textDecorationLine: 'line-through' },
  habitCat: { fontFamily: fonts.medium, fontSize: 12, color: colors.muted, marginTop: 2 },
  agenda: {
    flexDirection: 'row',
    gap: space.md,
    paddingVertical: space.md,
    paddingHorizontal: space.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  agendaCurrent: { backgroundColor: colors.surface, borderColor: colors.borderStrong },
  time: { width: 62, paddingTop: 2 },
  timeText: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  timeEnd: { fontFamily: fonts.medium, fontSize: 11.5, color: colors.muted, marginTop: 2 },
  rail: { width: 3, borderRadius: 1.5 },
  agendaTitle: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text, letterSpacing: -0.1 },
  agendaNote: { fontFamily: fonts.medium, fontSize: 12.5, color: colors.muted, marginTop: 3, lineHeight: 17 },
  nowTag: { backgroundColor: colors.accent, paddingHorizontal: 5, paddingVertical: 1.5, borderRadius: 2, marginBottom: 4 },
  nowText: { fontFamily: fonts.extrabold, fontSize: 9.5, color: colors.onAccent, letterSpacing: 0.8 },
  tag: { borderWidth: 1, paddingHorizontal: 5, paddingVertical: 1, borderRadius: 2, marginBottom: 4 },
  tagText: { fontFamily: fonts.extrabold, fontSize: 9, letterSpacing: 0.8 },
  progressTrack: { height: 3, backgroundColor: colors.surface3, borderRadius: 1.5, marginTop: space.sm, overflow: 'hidden' },
  progressFill: { height: 3, backgroundColor: colors.accent },
});
