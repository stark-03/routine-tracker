import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Page } from '../components/layout';
import { IconButton, Button, CategoryDot } from '../components/ui';
import { Icon } from '../components/Icon';
import { useStore } from '../lib/store';
import { categories, colors, fonts, radius, space } from '../lib/theme';
import { describeDays } from '../lib/dates';

export default function HabitsScreen() {
  const { state, moveHabit } = useStore();
  const habits = state.habits.filter((h) => !h.archived);

  return (
    <Page title="Habits" subtitle="Tap to edit. Use the arrows to reorder." right={<IconButton name="plus" label="Add habit" onPress={() => router.push('/habit')} />}>
      <View style={{ marginTop: space.lg, gap: space.sm }}>
        {habits.map((h, i) => (
          <Pressable key={h.id} onPress={() => router.push({ pathname: '/habit', params: { id: h.id } })} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
            <CategoryDot color={categories[h.category].color} size={10} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{h.name}</Text>
              <Text style={styles.meta}>
                {describeDays(h.days)} · {categories[h.category].label}
              </Text>
            </View>
            <Pressable hitSlop={6} disabled={i === 0} onPress={() => moveHabit(h.id, -1)} style={styles.arrow} accessibilityLabel="Move up">
              <Icon name="chevronUp" size={18} color={i === 0 ? colors.faint : colors.textDim} />
            </Pressable>
            <Pressable hitSlop={6} disabled={i === habits.length - 1} onPress={() => moveHabit(h.id, 1)} style={styles.arrow} accessibilityLabel="Move down">
              <Icon name="chevronDown" size={18} color={i === habits.length - 1 ? colors.faint : colors.textDim} />
            </Pressable>
          </Pressable>
        ))}
      </View>
      <Button label="Add habit" icon="plus" variant="secondary" style={{ marginTop: space.lg }} onPress={() => router.push('/habit')} />
    </Page>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingVertical: space.md,
    paddingLeft: space.lg,
    paddingRight: space.sm,
  },
  name: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  meta: { fontFamily: fonts.medium, fontSize: 12, color: colors.muted, marginTop: 2 },
  arrow: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
});
