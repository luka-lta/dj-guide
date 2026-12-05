import { useRouter } from 'expo-router';
import React, { createContext, useCallback, useContext, useMemo, useRef } from 'react';
import { logOnboardingComplete, logOnboardingStep } from '../analytics';
import type {
  OnboardingDeviceChoice,
  OnboardingStep,
  OnboardingStepAction,
  ReminderPermissionResult,
} from '../analytics/onboardingEvents';
import { usePreferences } from '../preferences/PreferencesContext';
import { toStartRoute } from './startRoute';

interface FinishInput {
  reminders: ReminderPermissionResult;
  reminderHour: number | null;
  isProOfferShown: boolean;
}

interface OnboardingFlowValue {
  setDeviceChoice: (choice: OnboardingDeviceChoice) => void;
  /** Logs the step and remembers skips for `onboarding_complete`. */
  leaveStep: (step: OnboardingStep, action: OnboardingStepAction) => void;
  /** Stores the result, logs `onboarding_complete` and opens the start tab of the chosen level. */
  finish: (input: FinishInput) => void;
}

const OnboardingFlowContext = createContext<OnboardingFlowValue>({
  setDeviceChoice: () => {},
  leaveStep: () => {},
  finish: () => {},
});

export function useOnboardingFlow(): OnboardingFlowValue {
  return useContext(OnboardingFlowContext);
}

/** State that only matters for the analytics of one onboarding run, so it lives outside the preferences. */
export function OnboardingFlowProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { preferences, setReminderHour, completeOnboarding } = usePreferences();
  const deviceChoice = useRef<OnboardingDeviceChoice>('skipped');
  const skippedSteps = useRef(new Set<OnboardingStep>());

  const setDeviceChoice = useCallback((choice: OnboardingDeviceChoice) => {
    deviceChoice.current = choice;
  }, []);

  const leaveStep = useCallback((step: OnboardingStep, action: OnboardingStepAction) => {
    logOnboardingStep(step, action);
    if (action === 'skip') skippedSteps.current.add(step);
    if (action === 'next') skippedSteps.current.delete(step);
  }, []);

  const finish = useCallback(
    ({ reminders, reminderHour, isProOfferShown }: FinishInput) => {
      setReminderHour(reminderHour);
      completeOnboarding();
      logOnboardingComplete({
        device: deviceChoice.current,
        level: preferences.level ?? 'skipped',
        reminders,
        ...(reminderHour !== null ? { reminder_hour: reminderHour } : {}),
        skipped_steps: skippedSteps.current.size,
        pro_offer_shown: isProOfferShown ? 1 : 0,
      });
      router.replace(toStartRoute(preferences.level));
    },
    [preferences.level, setReminderHour, completeOnboarding, router],
  );

  const value = useMemo(() => ({ setDeviceChoice, leaveStep, finish }), [setDeviceChoice, leaveStep, finish]);

  return <OnboardingFlowContext.Provider value={value}>{children}</OnboardingFlowContext.Provider>;
}
