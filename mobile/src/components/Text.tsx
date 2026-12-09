import { Text as RNText, type TextProps, type TextStyle } from 'react-native';

import { type, type TypeVariant } from '@/theme';
import { useTheme } from '@/theme/useTheme';

export function T({
  variant = 'body',
  color,
  align,
  style,
  ...rest
}: TextProps & { variant?: TypeVariant; color?: string; align?: TextStyle['textAlign'] }) {
  const { colors } = useTheme();
  return <RNText {...rest} style={[type[variant], { color: color ?? colors.ink }, align ? { textAlign: align } : null, style]} />;
}
