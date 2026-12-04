import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius } from '@/theme';

import { Icon, type IconName } from './Icon';
import { T } from './Text';

type Variant = 'primary' | 'secondary' | 'ghost' | 'light';

const LOOK: Record<Variant, { bg: string; fg: string; border: string; pressed: string }> = {
  primary: { bg: colors.primary, fg: colors.onPrimary, border: colors.primary, pressed: colors.primaryDark },
  secondary: { bg: colors.white, fg: colors.primary, border: colors.line, pressed: colors.surface },
  ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent', pressed: colors.surfaceAlt },
  light: { bg: colors.white, fg: colors.primaryDark, border: colors.white, pressed: colors.surfaceAlt },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  iconAfter,
  disabled,
  loading,
  compact,
  style,
  accessibilityHint,
}: {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: IconName;
  iconAfter?: IconName;
  disabled?: boolean;
  loading?: boolean;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}) {
  const look = LOOK[variant];
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive }}
      onPress={inactive ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        compact ? styles.compact : null,
        { backgroundColor: pressed && !inactive ? look.pressed : look.bg, borderColor: look.border },
        inactive ? styles.inactive : null,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={look.fg} />
      ) : (
        <View style={styles.row}>
          {icon ? <Icon name={icon} size={19} color={look.fg} /> : null}
          <T variant="label" color={look.fg}>
            {label}
          </T>
          {iconAfter ? <Icon name={iconAfter} size={19} color={look.fg} /> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1.5,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compact: { minHeight: 42, paddingHorizontal: 14, borderRadius: radius.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  inactive: { opacity: 0.5 },
});
