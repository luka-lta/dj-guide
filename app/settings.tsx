import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { logNotificationPermission } from '../src/analytics';
import { ChipRow } from '../src/components/shared/ChipRow';
import { devices } from '../src/data/controls';
import { usePreferences } from '../src/preferences/PreferencesContext';
import { DEVICE_IDS, DJ_LEVELS, REMINDER_HOURS } from '../src/preferences/prefs';
import type { ReminderPermission } from '../src/reminders/reminders';
import { loadReminderPermission, requestReminderPermission } from '../src/reminders/reminders';
import { COLORS } from '../src/theme/colors';
import { RADIUS } from '../src/theme/radius';
import { SPACING } from '../src/theme/spacing';
import { TYPE } from '../src/theme/typography';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { preferences, setDevice, setLevel, setReminderHour } = usePreferences();
  const { device, level, reminderHour } = preferences;
  const [permission, setPermission] = useState<ReminderPermission | null>(null);

  useEffect(() => {
    loadReminderPermission().then(setPermission);
  }, []);

  const levelLabels = DJ_LEVELS.map(value => t(`onboarding.level.${value}` as const));
  const reminderOff = t('settings.reminderOff');
  const toHourLabel = (hour: number) => t('onboarding.reminders.at', { hour });
  const isReminderBlocked = reminderHour !== null && permission === 'denied';

  async function handleReminderSelect(label: string | null) {
    const hour = REMINDER_HOURS.find(value => toHourLabel(value) === label);
    if (hour === undefined) {
      setReminderHour(null);
      return;
    }
    const result = await requestReminderPermission(t('reminders.channelName'));
    logNotificationPermission(result);
    setPermission(result);
    setReminderHour(hour);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('settings.title')}</Text>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.done}>{t('settings.done')}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>{t('settings.device')}</Text>
      <ChipRow
        chips={DEVICE_IDS.map(id => devices[id].label)}
        activeChip={devices[device].label}
        onSelect={label => {
          const id = DEVICE_IDS.find(value => devices[value].label === label);
          if (id) setDevice(id);
        }}
      />

      <Text style={styles.label}>{t('settings.level')}</Text>
      <ChipRow
        chips={levelLabels}
        activeChip={level === null ? null : t(`onboarding.level.${level}` as const)}
        onSelect={label => setLevel(DJ_LEVELS[levelLabels.findIndex(value => value === label)] ?? null)}
      />

      <Text style={styles.label}>{t('settings.reminder')}</Text>
      <ChipRow
        chips={[reminderOff, ...REMINDER_HOURS.map(toHourLabel)]}
        activeChip={reminderHour === null ? reminderOff : toHourLabel(reminderHour)}
        onSelect={handleReminderSelect}
      />

      {isReminderBlocked && (
        <View style={styles.notice}>
          <Text style={styles.noticeText}>{t('settings.reminderDenied')}</Text>
          <TouchableOpacity onPress={() => Linking.openSettings()}>
            <Text style={styles.link}>{t('settings.openSystemSettings')}</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: SPACING.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
  },
  title: {
    ...TYPE.screenTitle,
    color: COLORS.text,
  },
  done: {
    ...TYPE.subtitle,
    color: COLORS.amber,
  },
  label: {
    ...TYPE.label,
    color: COLORS.textMuted,
    marginBottom: SPACING.sm,
  },
  notice: {
    gap: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  noticeText: {
    ...TYPE.bodySmall,
    color: COLORS.textMuted,
  },
  link: {
    ...TYPE.bodySmall,
    color: COLORS.amber,
    textDecorationLine: 'underline',
  },
});
