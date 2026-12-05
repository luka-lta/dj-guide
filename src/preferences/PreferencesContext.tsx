import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { DeviceId } from '../data/types';
import { APP_OPEN_COUNT_STORAGE_KEY } from '../reviewPrompt';
import {
  DEFAULT_PREFERENCES,
  PREFERENCES_STORAGE_KEY,
  isExistingInstall,
  parsePreferences,
} from './prefs';
import type { DjLevel, Preferences } from './prefs';

interface PreferencesContextValue {
  preferences: Preferences;
  /** False until the stored preferences have been read. */
  isResolved: boolean;
  isOnboarded: boolean;
  setDevice: (device: DeviceId) => void;
  setLevel: (level: DjLevel | null) => void;
  setReminderHour: (hour: number | null) => void;
  completeOnboarding: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue>({
  preferences: DEFAULT_PREFERENCES,
  isResolved: false,
  isOnboarded: false,
  setDevice: () => {},
  setLevel: () => {},
  setReminderHour: () => {},
  completeOnboarding: () => {},
});

export function usePreferences(): PreferencesContextValue {
  return useContext(PreferencesContext);
}

async function loadPreferences(): Promise<Preferences> {
  const [stored, appOpenCount] = await Promise.all([
    AsyncStorage.getItem(PREFERENCES_STORAGE_KEY),
    AsyncStorage.getItem(APP_OPEN_COUNT_STORAGE_KEY),
  ]);
  const preferences = parsePreferences(stored);
  if (preferences !== null) return preferences;
  if (isExistingInstall(appOpenCount)) return { ...DEFAULT_PREFERENCES, onboardedAt: Date.now() };
  return DEFAULT_PREFERENCES;
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [isResolved, setIsResolved] = useState(false);
  // Changes made before the stored state was read must not be overwritten by it.
  const hasLocalChange = useRef(false);

  useEffect(() => {
    loadPreferences()
      .then(loaded => {
        if (!hasLocalChange.current) setPreferences(loaded);
      })
      .catch(() => {})
      .finally(() => setIsResolved(true));
  }, []);

  const update = useCallback((patch: Partial<Preferences>) => {
    hasLocalChange.current = true;
    setPreferences(previous => {
      const next = { ...previous, ...patch };
      AsyncStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const setDevice = useCallback((device: DeviceId) => update({ device }), [update]);
  const setLevel = useCallback((level: DjLevel | null) => update({ level }), [update]);
  const setReminderHour = useCallback((reminderHour: number | null) => update({ reminderHour }), [update]);
  const completeOnboarding = useCallback(() => update({ onboardedAt: Date.now() }), [update]);

  const value = useMemo(
    () => ({
      preferences,
      isResolved,
      isOnboarded: preferences.onboardedAt !== null,
      setDevice,
      setLevel,
      setReminderHour,
      completeOnboarding,
    }),
    [preferences, isResolved, setDevice, setLevel, setReminderHour, completeOnboarding],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}
