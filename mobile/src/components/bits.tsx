import type { ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import type { Tone } from '@/content';
import { initial } from '@/lib/bn';
import { colors, fonts, radius, space } from '@/theme';

import { Icon, type IconName } from './Icon';
import { T } from './Text';

export const TONES: Record<Tone, { bg: string; ink: string; soft: string }> = {
  green: { bg: '#1E6145', ink: '#FFFFFF', soft: '#E8F5EE' },
  gold: { bg: '#9A5F06', ink: '#FFFFFF', soft: '#FDF3E1' },
  sky: { bg: '#24506B', ink: '#FFFFFF', soft: '#E4EFF5' },
  rose: { bg: '#8A3B3B', ink: '#FFFFFF', soft: '#F8E9E7' },
  slate: { bg: '#344A40', ink: '#FFFFFF', soft: '#EBF0ED' },
};

export function Card({
  children,
  onPress,
  style,
  tone = 'plain',
  accessibilityLabel,
}: {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  tone?: 'plain' | 'soft' | 'dark';
  accessibilityLabel?: string;
}) {
  const base = [styles.card, tone === 'soft' && styles.cardSoft, tone === 'dark' && styles.cardDark, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [base, pressed ? styles.pressed : null]}>
      {children}
    </Pressable>
  );
}

export function Badge({ label, tone = 'green', icon }: { label: string; tone?: 'green' | 'gold' | 'sky' | 'muted'; icon?: IconName }) {
  const look = {
    green: { bg: colors.surfaceAlt, fg: colors.primary },
    gold: { bg: colors.goldSoft, fg: colors.goldInk },
    sky: { bg: colors.sky, fg: colors.skyInk },
    muted: { bg: colors.lineSoft, fg: colors.inkSoft },
  }[tone];
  return (
    <View style={[styles.badge, { backgroundColor: look.bg }]}>
      {icon ? <Icon name={icon} size={13} color={look.fg} strokeWidth={2.2} /> : null}
      <T variant="caption" color={look.fg}>
        {label}
      </T>
    </View>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected ? styles.chipOn : null,
        pressed && !selected ? { backgroundColor: colors.surfaceAlt } : null,
      ]}>
      <T variant="smallMedium" color={selected ? colors.onPrimary : colors.ink}>
        {label}
      </T>
    </Pressable>
  );
}

export function Field({ label, hint, ...input }: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <T variant="label">{label}</T>
      <TextInput
        placeholderTextColor="#7D9186"
        {...input}
        style={[styles.input, input.style]}
      />
      {hint ? (
        <T variant="caption" color={colors.inkMuted}>
          {hint}
        </T>
      ) : null}
    </View>
  );
}

export function Avatar({ name, size = 44, onPress }: { name: string; size?: number; onPress?: () => void }) {
  const body = (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <T variant="heading" color={colors.primary} style={{ fontSize: size * 0.42, lineHeight: size * 0.62 }}>
        {initial(name)}
      </T>
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="আমার পাতা" onPress={onPress} hitSlop={8}>
      {body}
    </Pressable>
  );
}

/** বইয়ের মলাট: রঙিন খোপে বিষয়ের ছোট নাম (ছোট মলাটে শুধু প্রথম অক্ষর) */
export function BookCover({ cover, tone, size = 'md' }: { cover: string; tone: Tone; size?: 'sm' | 'md' | 'lg' }) {
  const t = TONES[tone];
  const dims = { sm: { w: 46, h: 58, f: 19 }, md: { w: 66, h: 84, f: 13 }, lg: { w: 84, h: 106, f: 16 } }[size];
  const small = size === 'sm';
  return (
    <View
      style={[
        styles.cover,
        { width: dims.w, height: dims.h, backgroundColor: t.bg },
        small ? { justifyContent: 'center', alignItems: 'center', paddingLeft: 10 } : null,
      ]}>
      <View style={styles.spine} />
      <T
        variant="label"
        color={t.ink}
        numberOfLines={small ? 1 : 2}
        style={{ fontFamily: fonts.heading, fontSize: dims.f, lineHeight: dims.f * 1.45 }}>
        {small ? initial(cover) : cover}
      </T>
    </View>
  );
}

/** পাতার অংশের শিরোনাম */
export function SectionTitle({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View style={styles.section}>
      <T variant="heading">{title}</T>
      {right}
    </View>
  );
}

/** "আজ আর কয়টা প্রশ্ন" দেখানোর ছোট দাগ */
export function QuotaDots({ used, total, light }: { used: number; total: number; light?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', gap: 5 }} accessibilityLabel={`${total - used}টা প্রশ্ন বাকি`}>
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            light
              ? { backgroundColor: i < total - used ? colors.white : 'rgba(255,255,255,0.25)' }
              : { backgroundColor: i < total - used ? colors.primary : colors.line },
          ]}
        />
      ))}
    </View>
  );
}

export function Notice({ icon = 'info', children, tone = 'soft' }: { icon?: IconName; children: ReactNode; tone?: 'soft' | 'gold' }) {
  const gold = tone === 'gold';
  return (
    <View style={[styles.notice, gold ? { backgroundColor: colors.goldSoft } : null]}>
      <Icon name={icon} size={18} color={gold ? colors.goldInk : colors.primary} />
      <T variant="small" color={gold ? colors.goldInk : colors.inkSoft} style={{ flex: 1 }}>
        {children}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space.lg,
    gap: space.sm,
  },
  cardSoft: { backgroundColor: colors.surface, borderColor: colors.lineSoft },
  cardDark: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  pressed: { opacity: 0.85 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  input: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.line,
    paddingHorizontal: 16,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.white,
  },
  avatar: { backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  cover: { borderRadius: 8, padding: 8, paddingLeft: 12, justifyContent: 'flex-end', overflow: 'hidden' },
  spine: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 5, backgroundColor: 'rgba(255,255,255,0.22)' },
  section: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.sm },
  dot: { width: 22, height: 6, borderRadius: 3 },
  notice: {
    flexDirection: 'row',
    gap: space.sm,
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.md,
  },
});
