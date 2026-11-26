import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen, T, Card, SectionHeader, ToggleRow, Divider } from '../../components/ui';
import { Icon, IconName } from '../../components/Icon';
import { useStore } from '../../lib/store';
import { notificationsSupported } from '../../lib/notifications';
import { colors, fonts, radius, space } from '../../lib/theme';

function LinkRow({ icon, title, detail, onPress, danger }: { icon: IconName; title: string; detail?: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.link, pressed && { opacity: 0.6 }]}>
      <View style={[styles.linkIcon, danger && { backgroundColor: colors.dangerDim }]}>
        <Icon name={icon} size={18} color={danger ? colors.danger : colors.text} />
      </View>
      <Text style={[styles.linkTitle, danger && { color: colors.danger }]}>{title}</Text>
      {detail ? <Text style={styles.linkDetail}>{detail}</Text> : null}
      {!danger ? <Icon name="chevronRight" size={18} color={colors.faint} /> : null}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { state, setNotifications, setShowRoutineInPlan, resetAll } = useStore();
  const activeHabits = state.habits.filter((h) => !h.archived).length;
  const activeReminders = state.reminders.filter((r) => r.enabled).length;

  const toggleNotifications = async (on: boolean) => {
    const ok = await setNotifications(on);
    if (!ok) {
      Alert.alert('Notifications are off', 'Allow notifications for Prime in your phone settings to get reminders.');
    }
  };

  return (
    <Screen>
      <T v="display">Settings</T>

      <SectionHeader title="Routine" />
      <Card padded={false}>
        <LinkRow icon="target" title="Habits" detail={`${activeHabits}`} onPress={() => router.push('/habits')} />
        <Divider style={{ marginLeft: 60 }} />
        <LinkRow icon="repeat" title="Daily schedule" detail={`${state.blocks.length} blocks`} onPress={() => router.push('/routine')} />
      </Card>

      <SectionHeader title="Reminders" />
      <Card style={{ paddingVertical: space.xs }}>
        <ToggleRow
          title="Notifications"
          subtitle={notificationsSupported ? 'Nudges for key blocks and planned items' : 'Available on the phone app'}
          value={state.settings.notifications}
          onChange={toggleNotifications}
        />
      </Card>
      <Card padded={false} style={{ marginTop: space.sm }}>
        <LinkRow icon="bell" title="Reminder times" detail={`${activeReminders} on`} onPress={() => router.push('/reminders')} />
      </Card>

      <SectionHeader title="Plan" />
      <Card style={{ paddingVertical: space.xs }}>
        <ToggleRow
          title="Show routine in Plan"
          subtitle="Mix your daily blocks in with planned items"
          value={state.settings.showRoutineInPlan}
          onChange={setShowRoutineInPlan}
        />
      </Card>

      <SectionHeader title="Data" />
      <Card padded={false}>
        <LinkRow
          icon="trash"
          title="Reset everything"
          danger
          onPress={() =>
            Alert.alert('Reset everything?', 'This clears all check-ins, plans and reflections, and restores the default routine. It cannot be undone.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Reset', style: 'destructive', onPress: resetAll },
            ])
          }
        />
      </Card>

      <T v="small" style={{ textAlign: 'center', marginTop: space.xxl }}>
        Prime · Your data stays on this phone
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  link: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: 14 },
  linkIcon: { width: 32, height: 32, borderRadius: radius.md, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  linkTitle: { flex: 1, fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  linkDetail: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted },
});
