import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../theme/colors';
import { RADIUS } from '../theme/radius';
import { SPACING } from '../theme/spacing';
import { TYPE } from '../theme/typography';

export const ONBOARDING_STEP_COUNT = 3;

/** Height of a progress segment in the top bar. */
const PROGRESS_HEIGHT = 3;

interface OnboardingStepLayoutProps {
  /** 1-based position of this step. */
  step: number;
  title: string;
  subtitle: string;
  onSkip: () => void;
  primaryLabel: string;
  onPrimary: () => void;
  isPrimaryDisabled?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
  children: React.ReactNode;
}

export function OnboardingStepLayout({
  step,
  title,
  subtitle,
  onSkip,
  primaryLabel,
  onPrimary,
  isPrimaryDisabled = false,
  secondaryLabel,
  onSecondary,
  children,
}: OnboardingStepLayoutProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom + SPACING.lg }]}>
      <View style={styles.topBar}>
        <View
          style={styles.progress}
          accessibilityLabel={t('onboarding.stepOf', { step, total: ONBOARDING_STEP_COUNT })}
        >
          {Array.from({ length: ONBOARDING_STEP_COUNT }, (_, index) => (
            <View key={index} style={[styles.segment, index < step && styles.segmentDone]} />
          ))}
        </View>
        <TouchableOpacity onPress={onSkip} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.skip}>{t('onboarding.skip')}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        {children}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.primary, isPrimaryDisabled && styles.primaryDisabled]}
          onPress={onPrimary}
          disabled={isPrimaryDisabled}
        >
          <Text style={styles.primaryLabel}>{primaryLabel}</Text>
        </TouchableOpacity>
        {secondaryLabel && onSecondary ? (
          <TouchableOpacity style={styles.secondary} onPress={onSecondary}>
            <Text style={styles.secondaryLabel}>{secondaryLabel}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
  },
  progress: {
    flex: 1,
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  segment: {
    flex: 1,
    height: PROGRESS_HEIGHT,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.border,
  },
  segmentDone: {
    backgroundColor: COLORS.amber,
  },
  skip: {
    ...TYPE.subtitle,
    color: COLORS.textMuted,
  },
  content: {
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  title: {
    ...TYPE.screenTitle,
    color: COLORS.text,
  },
  subtitle: {
    ...TYPE.body,
    color: COLORS.textMuted,
    marginBottom: SPACING.sm,
  },
  footer: {
    paddingHorizontal: SPACING.xl,
    gap: SPACING.sm,
  },
  primary: {
    backgroundColor: COLORS.amber,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  primaryDisabled: {
    opacity: 0.5,
  },
  primaryLabel: {
    ...TYPE.title,
    color: COLORS.onAmber,
  },
  secondary: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  secondaryLabel: {
    ...TYPE.subtitle,
    color: COLORS.textMuted,
  },
});
