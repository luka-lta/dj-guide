import { Redirect } from 'expo-router';
import { View } from 'react-native';
import { toStartRoute } from '../src/onboarding/startRoute';
import { usePreferences } from '../src/preferences/PreferencesContext';
import { COLORS } from '../src/theme/colors';

export default function Index() {
  const { preferences, isResolved, isOnboarded } = usePreferences();
  if (!isResolved) return <View style={{ flex: 1, backgroundColor: COLORS.bg }} />;
  if (!isOnboarded) return <Redirect href="/onboarding" />;
  return <Redirect href={toStartRoute(preferences.level)} />;
}
