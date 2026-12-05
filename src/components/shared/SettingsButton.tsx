import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../../theme/colors';
import { SPACING } from '../../theme/spacing';

/** Icon size matching the height of the language button next to it. */
const ICON_SIZE = 20;

export function SettingsButton() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <TouchableOpacity
      onPress={() => router.push('/settings')}
      style={styles.btn}
      accessibilityLabel={t('settings.open')}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Ionicons name="settings-outline" size={ICON_SIZE} color={COLORS.textMuted} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    marginRight: SPACING.md,
  },
});
