import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { OnboardingDeviceChoice } from '../../src/analytics/onboardingEvents';
import { devices } from '../../src/data/controls';
import { ChoiceCard } from '../../src/onboarding/ChoiceCard';
import { useOnboardingFlow } from '../../src/onboarding/OnboardingFlowContext';
import { OnboardingStepLayout } from '../../src/onboarding/OnboardingStepLayout';
import { usePreferences } from '../../src/preferences/PreferencesContext';
import { DEVICE_IDS } from '../../src/preferences/prefs';

export default function OnboardingDeviceScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { setDevice } = usePreferences();
  const { setDeviceChoice, leaveStep } = useOnboardingFlow();
  const [choice, setChoice] = useState<OnboardingDeviceChoice | null>(null);

  function goNext() {
    router.push('/onboarding/level');
  }

  function handleNext() {
    if (choice === null) return;
    if (choice === 'rx3' || choice === 'flx4') setDevice(choice);
    setDeviceChoice(choice);
    leaveStep('device', 'next');
    goNext();
  }

  function handleSkip() {
    setDeviceChoice('skipped');
    leaveStep('device', 'skip');
    goNext();
  }

  return (
    <OnboardingStepLayout
      step={1}
      title={t('onboarding.device.title')}
      subtitle={t('onboarding.device.subtitle')}
      onSkip={handleSkip}
      primaryLabel={t('onboarding.next')}
      onPrimary={handleNext}
      isPrimaryDisabled={choice === null}
    >
      {DEVICE_IDS.map(id => (
        <ChoiceCard
          key={id}
          badge={devices[id].label}
          title={devices[id].full}
          hint={t(`onboarding.device.${id}Hint` as const)}
          isSelected={choice === id}
          onPress={() => setChoice(id)}
        />
      ))}
      <ChoiceCard
        title={t('onboarding.device.other')}
        hint={t('onboarding.device.otherHint')}
        isSelected={choice === 'other'}
        onPress={() => setChoice('other')}
      />
    </OnboardingStepLayout>
  );
}
