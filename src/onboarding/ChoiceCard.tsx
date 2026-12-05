import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../theme/colors';
import { RADIUS } from '../theme/radius';
import { SPACING } from '../theme/spacing';
import { TYPE } from '../theme/typography';

/** Size of the selection indicator. */
const INDICATOR_SIZE = 20;

interface ChoiceCardProps {
  title: string;
  hint?: string;
  /** Short model name in mono type, e.g. the printed name on the controller. */
  badge?: string;
  isSelected: boolean;
  onPress: () => void;
}

export function ChoiceCard({ title, hint, badge, isSelected, onPress }: ChoiceCardProps) {
  return (
    <TouchableOpacity
      style={[styles.card, isSelected && styles.cardSelected]}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: isSelected }}
    >
      <View style={styles.text}>
        {badge ? <Text style={styles.badge}>{badge}</Text> : null}
        <Text style={styles.title}>{title}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <Ionicons
        name={isSelected ? 'radio-button-on' : 'radio-button-off'}
        size={INDICATOR_SIZE}
        color={isSelected ? COLORS.amber : COLORS.textFaint}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
  },
  cardSelected: {
    backgroundColor: COLORS.surfaceRaised,
    borderColor: COLORS.amberBorder,
  },
  text: {
    flex: 1,
    gap: SPACING.xs,
  },
  badge: {
    ...TYPE.mono,
    color: COLORS.amber,
  },
  title: {
    ...TYPE.title,
    color: COLORS.text,
  },
  hint: {
    ...TYPE.bodySmall,
    color: COLORS.textMuted,
  },
});
