import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { AppState } from './types';
import { fromKey, toMinutes, todayKey, addDaysKey } from './dates';

const CHANNEL = 'routine';
const supported = Platform.OS === 'ios' || Platform.OS === 'android';

if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function ensurePermission(): Promise<boolean> {
  if (!supported) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Routine',
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: '#D4F25A',
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/**
 * Rebuilds every scheduled notification from state. Cheap enough to run on any change,
 * and avoids drift between stored ids and what the OS actually holds.
 */
export async function syncNotifications(state: AppState): Promise<void> {
  if (!supported) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!state.settings.notifications) return;

  const channelId = Platform.OS === 'android' ? CHANNEL : undefined;
  const jobs: Promise<string>[] = [];

  for (const r of state.reminders) {
    if (!r.enabled || r.days.length === 0) continue;
    const [hour, minute] = r.time.split(':').map(Number);
    const content = { title: r.title, body: r.body, data: { kind: 'routine', id: r.id } };
    if (r.days.length === 7) {
      jobs.push(
        Notifications.scheduleNotificationAsync({
          content,
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId },
        }),
      );
    } else {
      for (const d of r.days) {
        jobs.push(
          Notifications.scheduleNotificationAsync({
            content,
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
              weekday: d + 1, // expo: 1 = Sunday
              hour,
              minute,
              channelId,
            },
          }),
        );
      }
    }
  }

  // Plan items with a reminder: 10 minutes before start, next 14 days, capped to stay under iOS's 64 limit
  const now = Date.now();
  const horizon = addDaysKey(todayKey(), 14);
  const upcoming = state.items
    .filter((i) => i.remind && i.start && !i.done && i.date <= horizon)
    .map((i) => {
      const at = fromKey(i.date);
      at.setMinutes(toMinutes(i.start!) - 10);
      return { item: i, at };
    })
    .filter((x) => x.at.getTime() > now)
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, 20);

  for (const { item, at } of upcoming) {
    jobs.push(
      Notifications.scheduleNotificationAsync({
        content: { title: item.title, body: 'Starts in 10 minutes.', data: { kind: 'plan', id: item.id } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId },
      }),
    );
  }

  await Promise.allSettled(jobs);
}

export const notificationsSupported = supported;
