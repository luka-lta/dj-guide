import type { DeviceId } from '../data/types';

export type ReminderPermission = 'granted' | 'denied';

export interface LocalizedReminder {
  date: Date;
  controlId: string;
  title: string;
  body: string;
}

export interface ReminderData {
  device: DeviceId;
  controlId: string;
}

export async function loadReminderPermission(): Promise<ReminderPermission> {
  return 'denied';
}

export async function requestReminderPermission(_channelName: string): Promise<ReminderPermission> {
  return 'denied';
}

export async function cancelReminders(): Promise<void> {}

export async function scheduleReminders(
  _reminders: readonly LocalizedReminder[],
  _device: DeviceId,
  _channelName: string,
): Promise<void> {}

export function useReminderTap(_onTap: (data: ReminderData) => void): void {}
