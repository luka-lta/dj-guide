import { Redirect } from 'expo-router';
import { View } from 'react-native';
import { usePreferences } from '../src/preferences/PreferencesContext';
import { COLORS } from '../src/theme/colors';

export default function Index() {
  const { isResolved, isOnboarded } = usePreferences();
  if (!isResolved) return <View style={{ flex: 1, backgroundColor: COLORS.bg }} />;
  if (!isOnboarded) return <Redirect href="/onboarding" />;
  return <Redirect href="/(tabs)/pult" />;
}
