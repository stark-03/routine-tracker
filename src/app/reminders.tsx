import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Page } from '../components/layout';
import { IconButton, Button, T, Card, tap } from '../components/ui';
import { useStore } from '../lib/store';
import { colors, fonts, radius, space } from '../lib/theme';
import { describeDays, formatTime, toMinutes } from '../lib/dates';

export default function RemindersScreen() {
  const { state, saveReminder } = useStore();
  const list = [...state.reminders].sort((a, b) => toMinutes(a.time) - toMinutes(b.time));

  return (
    <Page title="Reminders" subtitle="Nudges at the moments that make or break the day." right={<IconButton name="plus" label="Add reminder" onPress={() => router.push('/reminder')} />}>
      {!state.settings.notifications ? (
        <Card style={{ marginTop: space.lg, borderColor: colors.warn }}>
          <T v="small" style={{ color: colors.warn }}>Notifications are off. Turn them on in Settings for these to fire.</T>
        </Card>
      ) : null}
      <View style={{ marginTop: space.lg, gap: space.sm }}>
        {list.map((r) => (
          <Pressable key={r.id} onPress={() => router.push({ pathname: '/reminder', params: { id: r.id } })} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
            <View style={{ width: 74 }}>
              <Text style={[styles.time, !r.enabled && { color: colors.faint }]}>{formatTime(r.time)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, !r.enabled && { color: colors.muted }]}>{r.title}</Text>
              <Text style={styles.meta} numberOfLines={1}>{describeDays(r.days)}</Text>
            </View>
            <Switch
              value={r.enabled}
              onValueChange={(v) => {
                tap();
                saveReminder({ ...r, enabled: v });
              }}
              trackColor={{ false: colors.surface3, true: colors.accent }}
              thumbColor={r.enabled ? colors.onAccent : colors.textDim}
              ios_backgroundColor={colors.surface3}
            />
          </Pressable>
        ))}
      </View>
      <Button label="Add reminder" icon="plus" variant="secondary" style={{ marginTop: space.lg }} onPress={() => router.push('/reminder')} />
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
    padding: space.lg,
  },
  time: { fontFamily: fonts.extrabold, fontSize: 15, color: colors.text, letterSpacing: -0.3 },
  title: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  meta: { fontFamily: fonts.medium, fontSize: 12, color: colors.muted, marginTop: 2 },
});
