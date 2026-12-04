import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, space } from '@/theme';

import { Icon } from './Icon';
import { T } from './Text';

/** প্রতিটা পাতার কাঠামো: নিরাপদ এলাকা, সাদা পটভূমি, দরকার হলে স্ক্রল। */
export function Screen({
  children,
  scroll = true,
  edges = ['top'],
  contentStyle,
  footer,
  background = colors.white,
}: {
  children: ReactNode;
  scroll?: boolean;
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
  footer?: ReactNode;
  background?: string;
}) {
  return (
    <SafeAreaView
      edges={footer && !edges.includes('bottom') ? [...edges, 'bottom'] : edges}
      style={[styles.safe, { backgroundColor: background }]}>
      <View style={styles.frame}>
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
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </View>
    </SafeAreaView>
  );
}

/** ফিরে যাওয়ার বোতামসহ মাথার সারি */
export function Header({ title, subtitle, right }: { title?: string; subtitle?: string; right?: ReactNode }) {
  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="ফিরে যাও"
        hitSlop={12}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        style={({ pressed }) => [styles.back, pressed ? { backgroundColor: colors.surfaceAlt } : null]}>
        <Icon name="back" size={24} color={colors.ink} />
      </Pressable>
      <View style={styles.headerText}>
        {title ? (
          <T variant="heading" numberOfLines={1}>
            {title}
          </T>
        ) : null}
        {subtitle ? (
          <T variant="caption" color={colors.inkMuted} numberOfLines={1}>
            {subtitle}
          </T>
        ) : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  // বড় পর্দায় (ট্যাবলেট, ব্রাউজার) লেখা খুব চওড়া না হয়
  frame: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  content: { paddingHorizontal: space.page, paddingBottom: 40, gap: space.lg },
  fill: { flex: 1, paddingHorizontal: space.page },
  footer: { paddingHorizontal: space.page, paddingTop: space.md, paddingBottom: space.lg, backgroundColor: colors.white },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 56, marginHorizontal: -8 },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1 },
});
