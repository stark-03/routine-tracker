import React, { useEffect, useRef } from 'react';
import type { ScrollViewInstance } from 'react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { categories, CATEGORY_ORDER, colors, fonts, radius, space } from '../lib/theme';
import type { Category, Weekday } from '../lib/types';
import { dayShort, WEEK_ORDER } from '../lib/dates';
import { Chip, T, tap } from './ui';

export function CategoryPicker({ value, onChange }: { value: Category; onChange: (c: Category) => void }) {
  return (
    <View style={styles.wrap}>
      {CATEGORY_ORDER.map((c) => (
        <Chip key={c} label={categories[c].label} active={value === c} onPress={() => onChange(c)} color={categories[c].color} dim={categories[c].dim} />
      ))}
    </View>
  );
}

export function DayPicker({ value, onChange }: { value: Weekday[]; onChange: (d: Weekday[]) => void }) {
  const presets: { label: string; days: Weekday[] }[] = [
    { label: 'Every day', days: [0, 1, 2, 3, 4, 5, 6] },
    { label: 'Weekdays', days: [1, 2, 3, 4, 5] },
    { label: 'Weekends', days: [0, 6] },
  ];
  const same = (a: Weekday[], b: Weekday[]) => [...a].sort().join() === [...b].sort().join();
  return (
    <View>
      <View style={styles.days}>
        {WEEK_ORDER.map((d) => {
          const on = value.includes(d);
          return (
            <Pressable
              key={d}
              onPress={() => {
                tap();
                onChange(on ? value.filter((x) => x !== d) : [...value, d]);
              }}
              style={[styles.day, on && styles.dayOn]}
            >
              <Text style={[styles.dayLabel, on && { color: colors.onAccent }]}>{dayShort(d).slice(0, 2)}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={[styles.wrap, { marginTop: space.sm }]}>
        {presets.map((p) => (
          <Chip key={p.label} label={p.label} active={same(value, p.days)} onPress={() => onChange(p.days)} />
        ))}
      </View>
    </View>
  );
}

const HOURS = Array.from({ length: 24 }, (_, i) => (i + 5) % 24); // start the strip at 5 AM
const MINUTES = [0, 5, 10, 15, 20, 30, 40, 45, 50];

function h12(h: number) {
  const s = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 === 0 ? 12 : h % 12} ${s}`;
}

/** Thumb-friendly time picker: a scrolling hour strip plus minute chips */
export function TimePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [h, m] = value.split(':').map(Number);
  const scroller = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    const idx = HOURS.indexOf(h);
    const t = setTimeout(() => scroller.current?.scrollTo({ x: Math.max(0, idx * 66 - 100), animated: false }), 50);
    return () => clearTimeout(t);
    // only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (hh: number, mm: number) => {
    tap();
    onChange(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`);
  };

  return (
    <View>
      <ScrollView ref={scroller} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {HOURS.map((hh) => (
          <Pressable key={hh} onPress={() => set(hh, m)} style={[styles.hour, hh === h && styles.dayOn]}>
            <Text style={[styles.hourLabel, hh === h && { color: colors.onAccent }]}>{h12(hh)}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={[styles.wrap, { marginTop: space.sm }]}>
        {MINUTES.map((mm) => (
          <Pressable key={mm} onPress={() => set(h, mm)} style={[styles.minute, mm === m && styles.minuteOn]}>
            <Text style={[styles.minuteLabel, mm === m && { color: colors.accent }]}>:{String(mm).padStart(2, '0')}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={styles.segment}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => {
              tap();
              onChange(o.value);
            }}
            style={[styles.segItem, on && styles.segOn]}
          >
            <Text style={[styles.segLabel, on && { color: colors.text }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function FieldLabel({ children }: { children: string }) {
  return <T v="label" style={{ marginBottom: space.sm }}>{children}</T>;
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  days: { flexDirection: 'row', gap: 6 },
  day: {
    flex: 1,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  dayLabel: { fontFamily: fonts.bold, fontSize: 13, color: colors.textDim },
  hour: {
    width: 60,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hourLabel: { fontFamily: fonts.bold, fontSize: 13, color: colors.textDim },
  minute: {
    paddingHorizontal: 12,
    height: 34,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  minuteOn: { borderColor: colors.accent, backgroundColor: colors.accentDim },
  minuteLabel: { fontFamily: fonts.semibold, fontSize: 13, color: colors.textDim },
  segment: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.md, padding: 3, borderWidth: 1, borderColor: colors.border },
  segItem: { flex: 1, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm },
  segOn: { backgroundColor: colors.surface3 },
  segLabel: { fontFamily: fonts.semibold, fontSize: 13, color: colors.muted },
});
