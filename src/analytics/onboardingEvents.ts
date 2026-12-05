import type { DjLevel } from '../preferences/prefs';

export type OnboardingStep = 'device' | 'level' | 'reminders';
export type OnboardingStepAction = 'next' | 'skip';

/** `declined`: the user chose no reminder, so the system prompt was never shown. */
export type ReminderPermissionResult = 'granted' | 'denied' | 'declined';

/** Device choice as seen in the onboarding; `other` covers controllers the app does not describe yet. */
export type OnboardingDeviceChoice = 'rx3' | 'flx4' | 'other' | 'skipped';

/** Parameters of `onboarding_complete`; GA4 accepts only strings and numbers. */
export interface OnboardingCompletion {
  device: OnboardingDeviceChoice;
  level: DjLevel | 'skipped';
  reminders: ReminderPermissionResult;
  /** Only set when a reminder was scheduled. */
  reminder_hour?: number;
  skipped_steps: number;
  pro_offer_shown: number;
}
