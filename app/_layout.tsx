import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AdsProvider } from '../src/ads/AdsContext';
import { logScreenView, setUserPreferences } from '../src/analytics';
import { BookmarksProvider } from '../src/bookmarks/BookmarksContext';
import i18n, { initI18n } from '../src/i18n';
import { ProProvider } from '../src/iap/ProContext';
import { PreferencesProvider, usePreferences } from '../src/preferences/PreferencesContext';
import { useReminderSync } from '../src/reminders/useReminderSync';
import { maybeRequestReview } from '../src/reviewPrompt';
import { COLORS } from '../src/theme/colors';

function ScreenTracker() {
  const pathname = usePathname();
  useEffect(() => {
    logScreenView(pathname);
  }, [pathname]);
  return null;
}

/** Background work that needs the preferences; waits for the onboarding so no prompt covers it. */
function PreferenceEffects() {
  const { preferences, isResolved, isOnboarded } = usePreferences();
  useReminderSync();
  useEffect(() => {
    if (isOnboarded) maybeRequestReview();
  }, [isOnboarded]);
  useEffect(() => {
    if (isResolved) setUserPreferences(preferences.device, preferences.level);
  }, [isResolved, preferences.device, preferences.level]);
  return null;
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initI18n().then(() => setReady(true));
  }, []);

  if (!ready) {
    return <View style={{ flex: 1, backgroundColor: COLORS.bg }} />;
  }

  return (
    <I18nextProvider i18n={i18n}>
      <SafeAreaProvider>
        <PreferencesProvider>
          <ProProvider>
            <AdsProvider>
              <BookmarksProvider>
                <ScreenTracker />
                <PreferenceEffects />
                <StatusBar style="light" />
                <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.bg } }}>
                  <Stack.Screen name="onboarding" options={{ gestureEnabled: false, animation: 'fade' }} />
                  <Stack.Screen name="pro" options={{ presentation: 'modal' }} />
                  <Stack.Screen name="settings" options={{ presentation: 'modal' }} />
                </Stack>
              </BookmarksProvider>
            </AdsProvider>
          </ProProvider>
        </PreferencesProvider>
      </SafeAreaProvider>
    </I18nextProvider>
  );
}
