import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { logNotificationPermission } from '../../src/analytics';
import { ChipRow } from '../../src/components/shared/ChipRow';
import { usePro } from '../../src/iap/ProContext';
import { useOnboardingFlow } from '../../src/onboarding/OnboardingFlowContext';
import { OnboardingStepLayout } from '../../src/onboarding/OnboardingStepLayout';
import { DEFAULT_REMINDER_HOUR, REMINDER_HOURS } from '../../src/preferences/prefs';
import { requestReminderPermission } from '../../src/reminders/reminders';
import { COLORS } from '../../src/theme/colors';
import { RADIUS } from '../../src/theme/radius';
import { SPACING } from '../../src/theme/spacing';
import { TYPE } from '../../src/theme/typography';

export default function OnboardingRemindersScreen() {
  const { t } = useTranslation();
  const { leaveStep, finish } = useOnboardingFlow();
  const { isPro, isPending, price, buy } = usePro();
  const [hour, setHour] = useState(DEFAULT_REMINDER_HOUR);
  const [isRequesting, setIsRequesting] = useState(false);
  // Captured once: a purchase on this screen must not turn the offer into "not shown".
  const [isProOfferShown] = useState(!isPro);

  const toHourLabel = (value: number) => t('onboarding.reminders.at', { hour: value });

  async function handleEnable() {
    setIsRequesting(true);
    const permission = await requestReminderPermission(t('reminders.channelName'));
    logNotificationPermission(permission);
    leaveStep('reminders', 'next');
    finish({
      reminders: permission,
      reminderHour: permission === 'granted' ? hour : null,
      isProOfferShown,
    });
  }

  function handleDecline() {
    logNotificationPermission('declined');
    leaveStep('reminders', 'next');
    finish({ reminders: 'declined', reminderHour: null, isProOfferShown });
  }

  function handleSkip() {
    leaveStep('reminders', 'skip');
    finish({ reminders: 'declined', reminderHour: null, isProOfferShown });
  }

  return (
    <OnboardingStepLayout
      step={3}
      title={t('onboarding.reminders.title')}
      subtitle={t('onboarding.reminders.subtitle')}
      onSkip={handleSkip}
      primaryLabel={t('onboarding.reminders.enable', { hour })}
      onPrimary={handleEnable}
      isPrimaryDisabled={isRequesting}
      secondaryLabel={t('onboarding.reminders.decline')}
      onSecondary={handleDecline}
    >
      <ChipRow
        chips={REMINDER_HOURS.map(toHourLabel)}
        activeChip={toHourLabel(hour)}
        onSelect={label => {
          const selected = REMINDER_HOURS.find(value => toHourLabel(value) === label);
          if (selected !== undefined) setHour(selected);
        }}
      />

      {isProOfferShown && (
        <View style={styles.proCard}>
          <Text style={styles.proTitle}>{t('onboarding.pro.title')}</Text>
          <Text style={styles.proSubtitle}>{t('onboarding.pro.subtitle')}</Text>
          <View style={styles.benefits}>
            <Benefit label={t('pro.benefitNoAds')} />
            <Benefit label={t('pro.benefitBookmarks')} />
            <Benefit label={t('pro.benefitTools')} />
          </View>
          {isPro ? (
            <Text style={styles.owned}>{t('pro.owned')}</Text>
          ) : (
            <TouchableOpacity
              style={styles.proButton}
              onPress={() => buy('onboarding')}
              disabled={isPending}
            >
              {isPending ? (
                <ActivityIndicator size="small" color={COLORS.amber} />
              ) : (
                <Text style={styles.proButtonLabel}>{t('onboarding.pro.cta', { price: price ?? '…' })}</Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      )}
    </OnboardingStepLayout>
  );
}

function Benefit({ label }: { label: string }) {
  return (
    <View style={styles.benefit}>
      <Ionicons name="checkmark" size={16} color={COLORS.amber} />
      <Text style={styles.benefitText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  proCard: {
    marginTop: SPACING.xl,
    gap: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
  },
  proTitle: {
    ...TYPE.title,
    color: COLORS.text,
  },
  proSubtitle: {
    ...TYPE.bodySmall,
    color: COLORS.textMuted,
  },
  benefits: {
    gap: SPACING.xs,
    marginVertical: SPACING.sm,
  },
  benefit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  benefitText: {
    ...TYPE.bodySmall,
    color: COLORS.text,
  },
  proButton: {
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  proButtonLabel: {
    ...TYPE.subtitle,
    color: COLORS.amber,
  },
  owned: {
    ...TYPE.subtitle,
    color: COLORS.amber,
  },
});
