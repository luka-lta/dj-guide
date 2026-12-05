import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import type { DeviceId } from '../data/types';
import { parseDeviceId } from '../preferences/prefs';

const CHANNEL_ID = 'daily-tip';

export type ReminderPermission = 'granted' | 'denied';

/** A planned reminder with its texts already in the active language. */
export interface LocalizedReminder {
  date: Date;
  controlId: string;
  title: string;
  body: string;
}

/** Payload of a reminder; a tap opens this control in the Pult tab. */
export interface ReminderData {
  device: DeviceId;
  controlId: string;
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** Android 13+ shows its permission prompt only once a channel exists. */
async function ensureChannel(channelName: string): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: channelName,
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

function isGranted(status: Notifications.NotificationPermissionsStatus): boolean {
  return status.granted || status.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
}

export async function loadReminderPermission(): Promise<ReminderPermission> {
  try {
    return isGranted(await Notifications.getPermissionsAsync()) ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

/** Shows the system prompt if the user has not answered it yet; otherwise returns the earlier answer. */
export async function requestReminderPermission(channelName: string): Promise<ReminderPermission> {
  try {
    await ensureChannel(channelName);
    const current = await Notifications.getPermissionsAsync();
    if (isGranted(current)) return 'granted';
    if (!current.canAskAgain) return 'denied';
    const requested = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowBadge: false, allowSound: true },
    });
    return isGranted(requested) ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

export async function cancelReminders(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {}
}

/** Replaces all scheduled reminders with the given ones. */
export async function scheduleReminders(
  reminders: readonly LocalizedReminder[],
  device: DeviceId,
  channelName: string,
): Promise<void> {
  try {
    await ensureChannel(channelName);
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const { date, controlId, title, body } of reminders) {
      const data: ReminderData = { device, controlId };
      await Notifications.scheduleNotificationAsync({
        content: { title, body, data: { ...data } },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date,
          channelId: CHANNEL_ID,
        },
      });
    }
  } catch {}
}

function parseReminderData(raw: Record<string, unknown> | undefined): ReminderData | null {
  if (!raw) return null;
  const device = parseDeviceId(raw.device);
  if (device === null || typeof raw.controlId !== 'string') return null;
  return { device, controlId: raw.controlId };
}

/** Calls `onTap` once per tapped reminder, also when the tap launched the app. */
export function useReminderTap(onTap: (data: ReminderData) => void): void {
  const response = Notifications.useLastNotificationResponse();
  useEffect(() => {
    if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const data = parseReminderData(response.notification.request.content.data);
    // Cleared so the same tap is not handled again after a remount.
    Notifications.clearLastNotificationResponse();
    if (data !== null) onTap(data);
  }, [response, onTap]);
}
