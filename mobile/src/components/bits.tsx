import { Children, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import type { Tone } from '@/content';
import { initial } from '@/lib/bn';
import { colors, fonts, radius, space } from '@/theme';

import { Icon } from './Icon';
import { T } from './Text';

export const TONES: Record<Tone, { bg: string; ink: string; soft: string }> = {
  green: { bg: '#1E6145', ink: '#FFFFFF', soft: '#E7F2EC' },
  gold: { bg: '#A8670A', ink: '#FFFFFF', soft: '#FBF1E1' },
  sky: { bg: '#245B7A', ink: '#FFFFFF', soft: '#E5F0F6' },
  rose: { bg: '#8F3A3A', ink: '#FFFFFF', soft: '#F7E8E6' },
  slate: { bg: '#3B4B43', ink: '#FFFFFF', soft: '#EBEFED' },
};

/** পাতার বড় শিরোনাম (ট্যাবের মূল পাতায়) */
export function LargeTitle({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <View style={styles.largeTitle}>
      <View style={{ flex: 1 }}>
        <T variant="largeTitle">{title}</T>
        {subtitle ? (
          <T variant="subhead" color={colors.ink2}>
            {subtitle}
          </T>
        ) : null}
      </View>
      {right}
    </View>
  );
}

/** তালিকার অংশের ছোট শিরোনাম */
export function SectionHeader({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View style={styles.section}>
      <T variant="footnote" color={colors.ink2} style={{ fontFamily: fonts.bodySemi }}>
        {title}
      </T>
      {right}
    </View>
  );
}

/** সারির দল। grouped: ধূসর পটভূমির ওপর সাদা খোপ। plain: সাদা পাতায় শুধু দাগ। */
export function Group({ children, plain, style }: { children: ReactNode; plain?: boolean; style?: StyleProp<ViewStyle> }) {
  const items = Children.toArray(children).filter(Boolean);
  return (
    <View style={[plain ? styles.groupPlain : styles.group, style]}>
      {items.map((child, i) => (
        <View key={i}>
          {i > 0 ? <View style={[styles.sep, plain ? { marginLeft: 0 } : null]} /> : null}
          {child}
        </View>
      ))}
    </View>
  );
}

/** তালিকার এক সারি */
export function Row({
  title,
  subtitle,
  value,
  left,
  onPress,
  chevron,
  titleColor = colors.ink,
  plain,
  accessibilityLabel,
}: {
  title: string;
  subtitle?: string;
  value?: string;
  left?: ReactNode;
  onPress?: () => void;
  chevron?: boolean;
  titleColor?: string;
  /** সাদা পাতার তালিকা: দুই পাশে ফাঁকা নেই */
  plain?: boolean;
  accessibilityLabel?: string;
}) {
  const body = (
    <>
      {left}
      <View style={{ flex: 1, gap: 1 }}>
        <T variant="body" color={titleColor} numberOfLines={2}>
          {title}
        </T>
        {subtitle ? (
          <T variant="footnote" color={colors.ink2} numberOfLines={1}>
            {subtitle}
          </T>
        ) : null}
      </View>
      {value ? (
        <T variant="subhead" color={colors.ink3} style={{ flexShrink: 0 }}>
          {value}
        </T>
      ) : null}
      {(chevron ?? !!onPress) ? <Icon name="forward" size={18} color={colors.ink3} /> : null}
    </>
  );
  const style = [styles.row, plain ? styles.rowPlain : null];
  if (!onPress) return <View style={style}>{body}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      onPress={onPress}
      style={({ pressed }) => [...style, pressed ? { backgroundColor: colors.fill } : null]}>
      {body}
    </Pressable>
  );
}

/** সমান মাপের খোপে বাছাই (শ্রেণি, বিভাগ) */
export function ChoiceGrid<K extends string>({
  options,
  value,
  onChange,
  columns,
}: {
  options: { id: K; label: string }[];
  value: K | null;
  onChange: (id: K) => void;
  columns: number;
}) {
  return (
    <View style={styles.grid} accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <View key={o.id} style={{ width: `${100 / columns}%`, padding: 4 }}>
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={o.label}
              onPress={() => onChange(o.id)}
              style={({ pressed }) => [
                styles.choice,
                on ? styles.choiceOn : null,
                pressed && !on ? { backgroundColor: colors.fill } : null,
              ]}>
              <T variant="subhead" numberOfLines={1} color={on ? colors.onPrimary : colors.ink} style={{ fontFamily: fonts.bodyMedium }}>
                {o.label}
              </T>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

export function Field({ label, ...input }: TextInputProps & { label: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <T variant="footnote" color={colors.ink2} style={{ fontFamily: fonts.bodySemi }}>
        {label}
      </T>
      <TextInput
        placeholderTextColor={colors.ink3}
        accessibilityLabel={label}
        {...input}
        onFocus={(e) => {
          setFocused(true);
          input.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          input.onBlur?.(e);
        }}
        style={[styles.input, focused ? styles.inputFocus : null, input.style]}
      />
    </View>
  );
}

export function Avatar({ name, size = 40, onPress }: { name: string; size?: number; onPress?: () => void }) {
  const body = (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <T color={colors.primary} style={{ fontFamily: fonts.heading, fontSize: size * 0.42, lineHeight: size * 0.62 }}>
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

/** বইয়ের মলাট: রঙিন মলাটে বইয়ের নাম। সরু মলাটে ছোট নাম, খুব ছোট মলাটে শুধু প্রথম অক্ষর। */
export function BookCover({ cover, title, tone, width }: { cover: string; title?: string; tone: Tone; width: number }) {
  const t = TONES[tone];
  const tiny = width < 56;
  const full = !!title && width >= 90;
  const f = tiny ? width * 0.4 : full ? Math.max(13, Math.round(width * 0.135)) : Math.max(12, width * 0.17);
  return (
    <View
      style={[
        styles.cover,
        { width, height: Math.round(width * 1.32), backgroundColor: t.bg },
        tiny ? styles.coverTiny : full ? styles.coverFull : null,
      ]}>
      <View style={styles.spine} />
      <View style={styles.shine} />
      <T
        color={t.ink}
        numberOfLines={tiny ? 1 : 3}
        style={{ fontFamily: fonts.heading, fontSize: f, lineHeight: f * 1.4 }}>
        {tiny ? initial(cover) : full ? title : cover}
      </T>
      {full ? <View style={styles.rule} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  largeTitle: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: space.md, paddingBottom: space.sm },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: space.xl,
    marginBottom: space.sm,
  },
  group: { backgroundColor: colors.white, borderRadius: radius.md, overflow: 'hidden' },
  groupPlain: { borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line, marginLeft: space.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 54,
    paddingHorizontal: space.lg,
    paddingVertical: 10,
  },
  rowPlain: { paddingHorizontal: 0 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -4 },
  choice: {
    height: 46,
    borderRadius: radius.sm + 2,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  choiceOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  input: {
    minHeight: 50,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.fill,
    backgroundColor: colors.fill,
    paddingHorizontal: space.lg,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
  },
  inputFocus: { borderColor: colors.primary, backgroundColor: colors.white },
  avatar: { backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
  cover: { borderRadius: 6, padding: 8, paddingLeft: 12, justifyContent: 'flex-end', overflow: 'hidden' },
  coverFull: { justifyContent: 'flex-start', paddingTop: 12, paddingRight: 10 },
  rule: { position: 'absolute', left: 12, right: 12, bottom: 14, height: 2, borderRadius: 1, backgroundColor: 'rgba(255,255,255,0.35)' },
  coverTiny: { justifyContent: 'center', alignItems: 'center', paddingLeft: 8, padding: 0, borderRadius: 4 },
  spine: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, backgroundColor: 'rgba(0,0,0,0.16)' },
  shine: { position: 'absolute', left: 4, top: 0, bottom: 0, width: 2, backgroundColor: 'rgba(255,255,255,0.18)' },
});
