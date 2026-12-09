import { ActivityIndicator, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { fonts, radius, type Palette } from '@/theme';
import { themed, useTheme } from '@/theme/useTheme';

import { Icon, type IconName } from './Icon';
import { T } from './Text';

type Variant = 'primary' | 'outline' | 'light' | 'danger';

function looks(colors: Palette): Record<Variant, { bg: string; fg: string; pressed: string; border?: string }> {
  return {
    primary: { bg: colors.primary, fg: colors.onPrimary, pressed: colors.primaryPressed },
    outline: { bg: colors.white, fg: colors.ink, pressed: colors.mint, border: colors.line },
    light: { bg: colors.onDeep, fg: colors.deep, pressed: colors.mintStrong },
    danger: { bg: colors.white, fg: colors.danger, pressed: '#FBEDEC', border: colors.dangerLine },
  };
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  loading,
  small,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  const styles = useStyles();
  const look = looks(theme.colors)[variant];
  const play = theme.look === 'play';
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
        look.border ? { borderWidth: 1.5, borderColor: look.border } : null,
        // ছোটদের চেহারায় মোটা কালো দাগ, চাপলে নিচের দাগ ছোট হয়ে যেন বোতাম দেবে যায়
        play ? [theme.ledge, pressed && !inactive ? { borderBottomWidth: 2, marginTop: 2 } : null] : null,
        inactive ? styles.inactive : null,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={look.fg} />
      ) : (
        <View style={styles.row}>
          {icon ? <Icon name={icon} size={small ? 17 : 20} color={look.fg} /> : null}
          <T variant={small ? 'label' : 'button'} color={look.fg} style={small ? styles.smallText : null}>
            {label}
          </T>
        </View>
      )}
    </Pressable>
  );
}

/** গোল ছোট বোতাম-পিল: ইঙ্গিত, পরামর্শ, "স্যারকে জিজ্ঞেস করো" */
export function Pill({
  label,
  onPress,
  icon,
  disabled,
  tone = 'outline',
}: {
  label: string;
  onPress?: () => void;
  icon?: IconName;
  disabled?: boolean;
  tone?: 'outline' | 'mint';
}) {
  const { colors } = useTheme();
  const styles = useStyles();
  const mint = tone === 'mint';
  const fg = mint ? colors.inkSoft : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.pill,
        mint ? styles.pillMint : null,
        pressed && !disabled ? { backgroundColor: mint ? colors.mintStrong : colors.mint } : null,
        disabled ? styles.inactive : null,
      ]}>
      {icon ? <Icon name={icon} size={16} color={fg} /> : null}
      <T variant="smallMedium" color={fg} numberOfLines={1} style={{ flexShrink: 1 }}>
        {label}
      </T>
    </Pressable>
  );
}

const useStyles = themed(({ colors, look }) => ({
  base: {
    minHeight: 52,
    borderRadius: look === 'play' ? 16 : radius.sm,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: { minHeight: 44, paddingHorizontal: 14, borderRadius: look === 'play' ? 14 : radius.sm },
  smallText: { fontFamily: fonts.bodySemi },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  inactive: { opacity: 0.45 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  pillMint: { borderWidth: 0, borderRadius: 8, backgroundColor: colors.mint, paddingHorizontal: 10 },
}));
