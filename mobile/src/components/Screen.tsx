import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useStrings } from '@/lib/store';
import { space } from '@/theme';
import { useTheme } from '@/theme/useTheme';

import { Icon } from './Icon';
import { T } from './Text';

/** প্রতিটা পাতার কাঠামো: নিরাপদ এলাকা, পটভূমি, দরকার হলে স্ক্রল, নিচে স্থির বোতাম। */
export function Screen({
  children,
  scroll = true,
  edges = ['top'],
  contentStyle,
  top,
  footer,
  background: backgroundProp,
}: {
  children: ReactNode;
  scroll?: boolean;
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
  /** স্ক্রলের বাইরে, ওপরে স্থির (যেমন TopBar) */
  top?: ReactNode;
  footer?: ReactNode;
  background?: string;
}) {
  const { colors } = useTheme();
  const background = backgroundProp ?? colors.bg;
  return (
    <SafeAreaView
      edges={footer && !edges.includes('bottom') ? [...edges, 'bottom'] : edges}
      style={[styles.safe, { backgroundColor: background }]}>
      <View style={styles.frame}>
        {top}
        {scroll ? (
          <ScrollView
            contentContainerStyle={[styles.content, contentStyle]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.fill, contentStyle]}>{children}</View>
        )}
        {footer ? <View style={[styles.footer, { backgroundColor: background }]}>{footer}</View> : null}
      </View>
    </SafeAreaView>
  );
}

/** ওপরের সারি: ফেরার তীর, পাশে ছোট করে কোথায় আছ, ডানে কিছু */
export function TopBar({ label, right, close }: { label?: string; right?: ReactNode; close?: boolean }) {
  const { colors } = useTheme();
  const { s } = useStrings();
  return (
    <View style={styles.bar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={close ? s.close : s.back}
        hitSlop={8}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        style={({ pressed }) => [styles.barButton, pressed ? { backgroundColor: colors.mint } : null]}>
        <Icon name={close ? 'close' : 'back'} size={close ? 24 : 26} color={colors.ink} />
      </Pressable>
      <T variant="bodyMedium" color={colors.ink2} numberOfLines={1} style={styles.barLabel}>
        {label ?? ''}
      </T>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  // বড় পর্দায় (ট্যাবলেট, ব্রাউজার) লেখা খুব চওড়া না হয়
  frame: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  content: { paddingHorizontal: space.page, paddingBottom: space.xxl },
  fill: { flex: 1, paddingHorizontal: space.page },
  footer: { paddingHorizontal: space.page, paddingTop: space.sm, paddingBottom: space.lg },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 56, paddingHorizontal: 10, paddingTop: 4 },
  barButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  barLabel: { flex: 1 },
});
