import { useRouter } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { logReminderOpen } from '../analytics';
import { devices } from '../data/controls';
import { useL } from '../i18n/useL';
import { usePreferences } from '../preferences/PreferencesContext';
import { toReminderPlan, toReminderTips } from './reminderPlan';
import { cancelReminders, loadReminderPermission, scheduleReminders, useReminderTap } from './reminders';
import type { ReminderData } from './reminders';

/**
 * Keeps the scheduled reminders in line with the preferences and renews the plan on every launch, so the tips keep
 * rotating. A tap on a reminder opens its control in the Pult tab.
 */
export function useReminderSync(): void {
  const { t, i18n } = useTranslation();
  const l = useL();
  const router = useRouter();
  const { preferences, isResolved, isOnboarded } = usePreferences();
  const { device, reminderHour } = preferences;

  useEffect(() => {
    if (!isResolved || !isOnboarded) return;
    if (reminderHour === null) {
      cancelReminders();
      return;
    }
    let isCancelled = false;
    loadReminderPermission().then(permission => {
      if (isCancelled) return;
      if (permission !== 'granted') {
        cancelReminders();
        return;
      }
      const plan = toReminderPlan(new Date(), reminderHour, toReminderTips(devices[device].controls));
      const reminders = plan.map(({ date, tip }) => ({
        date,
        controlId: tip.controlId,
        title: t('reminders.notificationTitle', { control: l(tip.title) }),
        body: l(tip.body),
      }));
      scheduleReminders(reminders, device, t('reminders.channelName'));
    });
    return () => {
      isCancelled = true;
    };
    // `t` and `l` change with the language, which is already a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isResolved, isOnboarded, reminderHour, device, i18n.language]);

  const handleTap = useCallback(
    (data: ReminderData) => {
      logReminderOpen(data.controlId);
      router.navigate({
        pathname: '/(tabs)/pult',
        params: { device: data.device, control: data.controlId, at: String(Date.now()) },
      });
    },
    [router],
  );
  useReminderTap(handleTap);
}
