import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { logDeviceSelect, logFilterChip, logSearch, logZoneSelect } from '../../src/analytics';
import { useBookmarks } from '../../src/bookmarks/BookmarksContext';
import { toBookmarkKey } from '../../src/bookmarks/bookmarkKey';
import { ControlCard } from '../../src/components/pult/ControlCard';
import { ZoneDiagram } from '../../src/components/pult/ZoneDiagram';
import { ChipRow } from '../../src/components/shared/ChipRow';
import { EmptyState } from '../../src/components/shared/EmptyState';
import { RewardCard } from '../../src/components/shared/RewardCard';
import { SearchInput } from '../../src/components/shared/SearchInput';
import { devices } from '../../src/data/controls';
import { Zone } from '../../src/data/types';
import { usePro } from '../../src/iap/ProContext';
import { useL } from '../../src/i18n/useL';
import { useSearch } from '../../src/hooks/useSearch';
import { usePreferences } from '../../src/preferences/PreferencesContext';
import { DEVICE_IDS, parseDeviceId } from '../../src/preferences/prefs';
import { COLORS } from '../../src/theme/colors';
import { RADIUS } from '../../src/theme/radius';
import { SPACING } from '../../src/theme/spacing';
import { TYPE } from '../../src/theme/typography';
import { matches } from '../../src/utils/search';

export default function PultScreen() {
  const { t } = useTranslation();
  const l = useL();
  const { preferences, setDevice } = usePreferences();
  const currentDevice = preferences.device;
  const [activeZone, setActiveZone] = useState<Zone | null>(null);
  const [isBookmarkFilter, setIsBookmarkFilter] = useState(false);
  const [rawQuery, debouncedQuery, setRawQuery] = useSearch();
  const router = useRouter();
  const { isPro } = usePro();
  const { isBookmarked } = useBookmarks();
  // Set by a tapped reminder: opens the tip's control on its device. `at` makes a repeated tap on the same tip apply.
  const params = useLocalSearchParams<{ device?: string; control?: string; at?: string }>();

  const isFirstMount = useRef(true);
  useEffect(() => {
    if (isFirstMount.current) { isFirstMount.current = false; return; }
    logDeviceSelect(currentDevice);
  }, [currentDevice]);
  useEffect(() => {
    const device = parseDeviceId(params.device);
    if (device === null || !params.control) return;
    const control = devices[device].controls.find(c => c.id === params.control);
    if (!control) return;
    setDevice(device);
    setActiveZone(null);
    setIsBookmarkFilter(false);
    setRawQuery(l(control.name));
    // Only a new reminder tap should apply; the language switch must not reset the search.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.device, params.control, params.at]);
  useEffect(() => {
    if (debouncedQuery) logSearch('pult', debouncedQuery);
  }, [debouncedQuery]);
  useEffect(() => {
    if (activeZone) logZoneSelect(activeZone);
  }, [activeZone]);

  const device = devices[currentDevice];
  let list = device.controls;

  if (activeZone) {
    list = list.filter(c => c.zone === activeZone);
  }
  if (isBookmarkFilter) {
    list = list.filter(c => isBookmarked(toBookmarkKey('pult', c.id, currentDevice)));
  }
  if (debouncedQuery) {
    list = list.filter(c =>
      matches(debouncedQuery, c.name.de, c.name.en, c.label, c.desc.de, c.desc.en, c.tip?.de, c.tip?.en),
    );
  }

  const isEmpty = !debouncedQuery && !activeZone && !isBookmarkFilter;
  const bookmarkChip = t('bookmarks.chip');

  function handleBookmarkChipSelect(chip: string | null) {
    if (chip !== null && !isPro) {
      router.push({ pathname: '/pro', params: { source: 'bookmark' } });
      return;
    }
    setIsBookmarkFilter(chip !== null);
    if (chip !== null) setActiveZone(null);
  }

  function handleZoneSelect(zone: Zone | null) {
    setActiveZone(zone);
    setIsBookmarkFilter(false);
  }

  function handleDeviceSelect(chip: string | null) {
    const id = parseDeviceId(chip);
    if (!id) return;
    setDevice(id);
    setIsBookmarkFilter(false);
    setActiveZone(null);
    setRawQuery('');
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <RewardCard />

        <ChipRow
          chips={DEVICE_IDS.map(id => devices[id].label)}
          activeChip={devices[currentDevice].label}
          onSelect={label => {
            const id = DEVICE_IDS.find(k => devices[k].label === label);
            if (id) handleDeviceSelect(id);
          }}
        />

        {device.note ? (
          <View style={styles.deviceNote}>
            <Text style={styles.deviceNoteText}>
              <Text style={styles.deviceNoteName}>{device.full}</Text>
              {' – '}
              {l(device.note)}
            </Text>
          </View>
        ) : null}

        <SearchInput
          value={rawQuery}
          onChangeText={setRawQuery}
          placeholder={t('pult.searchPlaceholder')}
        />
        <Text style={styles.hint}>{t('pult.hint')}</Text>

        <ChipRow
          chips={[bookmarkChip]}
          activeChip={isBookmarkFilter ? bookmarkChip : null}
          onSelect={handleBookmarkChipSelect}
        />

        <ZoneDiagram
          controls={device.controls}
          activeZone={activeZone}
          onZoneSelect={handleZoneSelect}
        />

        {isEmpty ? (
          <EmptyState message={t('pult.emptyInitial')} />
        ) : list.length === 0 ? (
          <EmptyState message={isBookmarkFilter && !debouncedQuery ? t('bookmarks.empty') : t('pult.emptyNoResults')} />
        ) : (
          list.map(c => (
            <ControlCard
              key={c.id}
              control={c}
              query={debouncedQuery}
              bookmarkKey={toBookmarkKey('pult', c.id, currentDevice)}
              isZoneVisible={activeZone === null}
            />
          ))
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: SPACING.xl - 4,
    paddingBottom: SPACING.xl - 4,
  },
  deviceNote: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  deviceNoteName: {
    fontWeight: '500',
    color: COLORS.text,
  },
  deviceNoteText: {
    ...TYPE.bodySmall,
    color: COLORS.textMuted,
  },
  hint: {
    ...TYPE.caption,
    fontWeight: '400',
    color: COLORS.textFaint,
    marginBottom: SPACING.lg,
  },
});
