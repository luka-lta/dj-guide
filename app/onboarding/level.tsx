import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChoiceCard } from '../../src/onboarding/ChoiceCard';
import { useOnboardingFlow } from '../../src/onboarding/OnboardingFlowContext';
import { OnboardingStepLayout } from '../../src/onboarding/OnboardingStepLayout';
import { usePreferences } from '../../src/preferences/PreferencesContext';
import { DJ_LEVELS } from '../../src/preferences/prefs';
import type { DjLevel } from '../../src/preferences/prefs';

export default function OnboardingLevelScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { setLevel } = usePreferences();
  const { leaveStep } = useOnboardingFlow();
  const [choice, setChoice] = useState<DjLevel | null>(null);

  function handleNext() {
    if (choice === null) return;
    setLevel(choice);
    leaveStep('level', 'next');
    router.push('/onboarding/reminders');
  }

  function handleSkip() {
    setLevel(null);
    leaveStep('level', 'skip');
    router.push('/onboarding/reminders');
  }

  return (
    <OnboardingStepLayout
      step={2}
      title={t('onboarding.level.title')}
      subtitle={t('onboarding.level.subtitle')}
      onSkip={handleSkip}
      primaryLabel={t('onboarding.next')}
      onPrimary={handleNext}
      isPrimaryDisabled={choice === null}
    >
      {DJ_LEVELS.map(level => (
        <ChoiceCard
          key={level}
          title={t(`onboarding.level.${level}` as const)}
          hint={t(`onboarding.level.${level}Hint` as const)}
          isSelected={choice === level}
          onPress={() => setChoice(level)}
        />
      ))}
    </OnboardingStepLayout>
  );
}
