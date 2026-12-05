import type { DeviceId } from '../data/types';

export const PREFERENCES_STORAGE_KEY = '@pioneer_guide/preferences_v1';

export type DjLevel = 'beginner' | 'some' | 'performing';
export const DJ_LEVELS: readonly DjLevel[] = ['beginner', 'some', 'performing'];

export const DEVICE_IDS: readonly DeviceId[] = ['rx3', 'flx4'];
export const DEFAULT_DEVICE: DeviceId = 'rx3';

/** Hours offered for the daily reminder; the minute is always zero. */
export const REMINDER_HOURS: readonly number[] = [18, 20, 22];
export const DEFAULT_REMINDER_HOUR = 20;

/** Last valid hour of a day, for range checks of stored reminder hours. */
const MAX_HOUR = 23;

export interface Preferences {
  /** Epoch ms of the finished onboarding, `null` while it is still open. */
  onboardedAt: number | null;
  device: DeviceId;
  /** `null` when the level question was skipped. */
  level: DjLevel | null;
  /** Hour of the daily reminder, `null` without reminders. */
  reminderHour: number | null;
}

export const DEFAULT_PREFERENCES: Preferences = {
  onboardedAt: null,
  device: DEFAULT_DEVICE,
  level: null,
  reminderHour: null,
};

export function parseDeviceId(raw: unknown): DeviceId | null {
  return DEVICE_IDS.find(id => id === raw) ?? null;
}

export function parseDjLevel(raw: unknown): DjLevel | null {
  return DJ_LEVELS.find(level => level === raw) ?? null;
}

export function parseReminderHour(raw: unknown): number | null {
  if (typeof raw !== 'number' || !Number.isInteger(raw)) return null;
  if (raw < 0 || raw > MAX_HOUR) return null;
  return raw;
}

function parseTimestamp(raw: unknown): number | null {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) return null;
  return raw;
}

/** Reads stored preferences; unknown or broken fields fall back to their defaults. */
export function parsePreferences(raw: string | null): Preferences | null {
  if (raw === null) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof data !== 'object' || data === null) return null;
  const record = data as Record<string, unknown>;
  return {
    onboardedAt: parseTimestamp(record.onboardedAt),
    device: parseDeviceId(record.device) ?? DEFAULT_DEVICE,
    level: parseDjLevel(record.level),
    reminderHour: parseReminderHour(record.reminderHour),
  };
}

/**
 * Users who opened the app before onboarding existed skip it; they already know their way around. Detected via the
 * app-open counter of the review prompt, which every earlier version wrote on launch.
 */
export function isExistingInstall(storedAppOpenCount: string | null): boolean {
  if (storedAppOpenCount === null) return false;
  const count = parseInt(storedAppOpenCount, 10);
  return Number.isFinite(count) && count > 0;
}
