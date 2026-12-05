import { Stack } from 'expo-router';
import { OnboardingFlowProvider } from '../../src/onboarding/OnboardingFlowContext';
import { COLORS } from '../../src/theme/colors';

export default function OnboardingLayout() {
  return (
    <OnboardingFlowProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.bg } }} />
    </OnboardingFlowProvider>
  );
}
