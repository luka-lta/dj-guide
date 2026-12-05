import type { Control, LocalizedString } from '../data/types';

/** Days of reminders scheduled ahead; the plan is renewed on every launch, so active users never run out. */
export const REMINDER_DAYS_AHEAD = 14;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface ReminderTip {
  controlId: string;
  title: LocalizedString;
  body: LocalizedString;
}

export interface PlannedReminder {
  date: Date;
  tip: ReminderTip;
}

/** Tips of a device's controls; mirrored right-deck controls repeat the left deck and are left out. */
export function toReminderTips(controls: readonly Control[]): ReminderTip[] {
  return controls.flatMap(control => {
    if (control.zone === 'deckR' || !control.tip) return [];
    return [{ controlId: control.id, title: control.name, body: control.tip }];
  });
}

/** Days since the epoch for the local calendar date, so the tip of a day stays the same across reschedules. */
function toLocalDayNumber(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS);
}

/**
 * One reminder per day at `hour`, starting today if that hour is still ahead. The tip rotates by calendar day.
 */
export function toReminderPlan(
  now: Date,
  hour: number,
  tips: readonly ReminderTip[],
  days: number = REMINDER_DAYS_AHEAD,
): PlannedReminder[] {
  if (tips.length === 0) return [];
  const first = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, 0, 0, 0);
  if (first.getTime() <= now.getTime()) first.setDate(first.getDate() + 1);

  return Array.from({ length: days }, (_, offset) => {
    const date = new Date(first.getFullYear(), first.getMonth(), first.getDate() + offset, hour, 0, 0, 0);
    return { date, tip: tips[toLocalDayNumber(date) % tips.length] };
  });
}
