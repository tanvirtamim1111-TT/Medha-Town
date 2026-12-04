import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius } from '@/theme';

import { Icon, type IconName } from './Icon';
import { T } from './Text';

type Variant = 'primary' | 'tinted' | 'plain' | 'inverse';

const LOOK: Record<Variant, { bg: string; fg: string; pressed: string }> = {
  primary: { bg: colors.primary, fg: colors.onPrimary, pressed: colors.primaryPressed },
  tinted: { bg: colors.primaryTint, fg: colors.primary, pressed: '#DCEBE3' },
  plain: { bg: 'transparent', fg: colors.primary, pressed: colors.fill },
  inverse: { bg: colors.white, fg: colors.primary, pressed: '#E6EFEA' },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  loading,
  small,
  color,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  small?: boolean;
  /** লেখার রং বদলাতে (যেমন মুছে ফেলার লাল) */
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const look = LOOK[variant];
  const fg = color ?? look.fg;
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!inactive }}
      onPress={inactive ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        small ? styles.small : null,
        { backgroundColor: pressed && !inactive ? look.pressed : look.bg },
        inactive ? styles.inactive : null,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {icon ? <Icon name={icon} size={18} color={fg} strokeWidth={2.1} /> : null}
          <T variant={small ? 'subhead' : 'bodyStrong'} color={fg} style={small ? styles.smallText : null}>
            {label}
          </T>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 50,
    borderRadius: radius.md,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: { minHeight: 38, paddingHorizontal: 12, borderRadius: radius.sm },
  smallText: { fontFamily: 'HindSiliguri_600SemiBold' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  inactive: { opacity: 0.4 },
});
