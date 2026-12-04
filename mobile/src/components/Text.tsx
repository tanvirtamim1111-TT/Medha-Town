import { Text as RNText, type TextProps, type TextStyle } from 'react-native';

import { colors, type, type TypeVariant } from '@/theme';

export function T({
  variant = 'body',
  color = colors.ink,
  align,
  style,
  ...rest
}: TextProps & { variant?: TypeVariant; color?: string; align?: TextStyle['textAlign'] }) {
  return <RNText {...rest} style={[type[variant], { color }, align ? { textAlign: align } : null, style]} />;
}
