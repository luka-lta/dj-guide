import type { BookmarkTab } from '../bookmarks/bookmarkKey';
import type { PurchaseSource } from '../iap/ProContext';
import type {
  OnboardingCompletion,
  OnboardingStep,
  OnboardingStepAction,
  ReminderPermissionResult,
} from './onboardingEvents';
import type { DjLevel } from '../preferences/prefs';
import {
  getAnalytics,
  logEvent,
  logScreenView as fbLogScreenView,
  setUserProperty,
} from '@react-native-firebase/analytics';

function a() {
  return getAnalytics();
}

export async function logScreenView(routeName: string): Promise<void> {
  try {
    await fbLogScreenView(a(), { screen_name: routeName, screen_class: routeName });
  } catch {}
}

export async function logSearch(screen: string, query: string): Promise<void> {
  try {
    await logEvent(a(), 'search_query', { screen, query });
  } catch {}
}

export async function logFilterChip(screen: string, chip: string): Promise<void> {
  try {
    await logEvent(a(), 'filter_chip', { screen, chip });
  } catch {}
}

export async function logZoneSelect(zone: string): Promise<void> {
  try {
    await logEvent(a(), 'zone_select', { zone });
  } catch {}
}

export async function logDeviceSelect(device: string): Promise<void> {
  try {
    await logEvent(a(), 'device_select', { device });
  } catch {}
}

/** Purchase price as reported by the store; lets GA4 attribute revenue to `iap_purchase`. */
export interface IapRevenue {
  value: number;
  currency: string;
}

export async function logIap(
  event: 'purchase' | 'restore',
  source?: PurchaseSource,
  revenue?: IapRevenue,
): Promise<void> {
  try {
    await logEvent(a(), `iap_${event}`, {
      ...(source ? { source } : {}),
      ...(revenue ? { value: revenue.value, currency: revenue.currency } : {}),
    });
  } catch {}
}

export async function logIapFailed(code: string, source?: PurchaseSource): Promise<void> {
  try {
    await logEvent(a(), 'iap_failed', { code, ...(source ? { source } : {}) });
  } catch {}
}

/** The store product could not be loaded, independent of any purchase attempt. */
export async function logIapProductsFailed(code: string): Promise<void> {
  try {
    await logEvent(a(), 'iap_products_failed', { code });
  } catch {}
}

export async function logAdFreePrompt(): Promise<void> {
  try {
    await logEvent(a(), 'ad_free_prompt_shown');
  } catch {}
}

export async function logReviewPromptTriggered(): Promise<void> {
  try {
    await logEvent(a(), 'review_prompt_triggered');
  } catch {}
}

export async function logBookmark(action: 'add' | 'remove', tab: BookmarkTab): Promise<void> {
  try {
    await logEvent(a(), `bookmark_${action}`, { tab });
  } catch {}
}

export async function logRewarded(
  event: 'offer_shown' | 'started' | 'earned' | 'dismissed' | 'expired',
): Promise<void> {
  try {
    await logEvent(a(), `rewarded_${event}`);
  } catch {}
}

export async function logToolOpen(tool: string): Promise<void> {
  try {
    await logEvent(a(), 'tool_open', { tool });
  } catch {}
}

export async function logProScreenOpen(source: PurchaseSource): Promise<void> {
  try {
    await logEvent(a(), 'pro_screen_open', { source });
  } catch {}
}

export async function logOnboardingStep(step: OnboardingStep, action: OnboardingStepAction): Promise<void> {
  try {
    await logEvent(a(), 'onboarding_step', { step, action });
  } catch {}
}

export async function logOnboardingComplete(completion: OnboardingCompletion): Promise<void> {
  try {
    await logEvent(a(), 'onboarding_complete', { ...completion });
  } catch {}
}

export async function logNotificationPermission(result: ReminderPermissionResult): Promise<void> {
  try {
    await logEvent(a(), 'notification_permission', { result });
  } catch {}
}

export async function logReminderOpen(control: string): Promise<void> {
  try {
    await logEvent(a(), 'reminder_open', { control });
  } catch {}
}

/** User properties let every other event be segmented by device and level in GA4. */
export async function setUserPreferences(device: string, level: DjLevel | null): Promise<void> {
  try {
    await setUserProperty(a(), 'device', device);
    await setUserProperty(a(), 'dj_level', level ?? 'unknown');
  } catch {}
}
