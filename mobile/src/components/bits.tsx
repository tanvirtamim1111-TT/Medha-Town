import { useState, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import type { Tone } from '@/content';
import { initial } from '@/lib/bn';
import { colors, fonts, radius, space } from '@/theme';

import { Icon } from './Icon';
import { T } from './Text';

// বইয়ের মলাটের রং: মাটির মতো নরম, চোখে লাগে না
export const TONES: Record<Tone, { bg: string; soft: string }> = {
  green: { bg: '#1E6145', soft: '#E8F5EE' },
  gold: { bg: '#5A5F2A', soft: '#F1F2E4' },
  sky: { bg: '#1F5866', soft: '#E4F0F2' },
  rose: { bg: '#7A3E36', soft: '#F6EAE7' },
  slate: { bg: '#3B4A5C', soft: '#E9EDF2' },
};

/** পাতার শিরোনাম, নিচে ছোট লেখা */
export function PageTitle({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <View style={styles.pageTitle}>
      <View style={{ flex: 1, gap: 2 }}>
        <T variant="h1">{title}</T>
        {subtitle ? (
          <T variant="sub" color={colors.ink2}>
            {subtitle}
          </T>
        ) : null}
      </View>
      {right}
    </View>
  );
}

/** অংশের শিরোনাম, ডানে লিংক বা ছোট লেখা */
export function SectionTitle({
  title,
  right,
  onRight,
  style,
}: {
  title: string;
  right?: string;
  onRight?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.section, style]}>
      <T variant="h2">{title}</T>
      {right ? (
        onRight ? (
          <Pressable accessibilityRole="link" onPress={onRight} hitSlop={10}>
            <T variant="label" color={colors.primary}>
              {right}
            </T>
          </Pressable>
        ) : (
          <T variant="small" color={colors.ink2}>
            {right}
          </T>
        )
      ) : null}
    </View>
  );
}

/** গাঢ় সবুজ কার্ড, নিচে মোটা দাগ। শিক্ষকের কথা আর মূল কাজের জন্য। */
export function DeepCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.deep, style]}>{children}</View>;
}

/** মেধা স্যারের গোল ছবি */
export function SirBadge({ size = 40, light }: { size?: number; light?: boolean }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: light ? colors.deepEdge : colors.deep,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <T color={colors.onDeep} style={{ fontFamily: fonts.heading, fontSize: size * 0.45, lineHeight: size * 0.66 }}>
        স
      </T>
    </View>
  );
}

/** পাশাপাশি বাছাই, হালকা সবুজ ঘরে সাদা নির্বাচিত অংশ */
export function Segmented<K extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: K; label: string }[];
  value: K | null;
  onChange: (id: K) => void;
}) {
  return (
    <View style={styles.seg} accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={o.label}
            onPress={() => onChange(o.id)}
            style={[styles.segItem, on ? styles.segOn : null]}>
            <T variant="label" numberOfLines={1} color={on ? colors.deep : colors.ink2}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

/** ছোট বাছাই-বোতামের সারি (শ্রেণি) */
export function Chips<K extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: K; label: string }[];
  value: K | null;
  onChange: (id: K) => void;
}) {
  return (
    <View style={styles.chips} accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={o.label}
            onPress={() => onChange(o.id)}
            style={({ pressed }) => [
              styles.chip,
              on ? styles.chipOn : null,
              pressed && !on ? { backgroundColor: colors.mint } : null,
            ]}>
            <T variant="sub" color={on ? colors.onPrimary : colors.ink} style={{ fontFamily: fonts.bodyMedium }}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

export function FieldLabel({ children, note }: { children: string; note?: string }) {
  return (
    <T variant="label">
      {children}
      {note ? (
        <T variant="sub" color={colors.ink2}>
          {` ${note}`}
        </T>
      ) : null}
    </T>
  );
}

export function Field({ label, ...input }: TextInputProps & { label: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <FieldLabel>{label}</FieldLabel>
      <TextInput
        placeholderTextColor={colors.placeholder}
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

/** তালিকার এক সারি: নাম, ডানে মান, শেষে তীর */
export function ListRow({
  title,
  value,
  onPress,
  last,
}: {
  title: string;
  value?: string;
  onPress?: () => void;
  last?: boolean;
}) {
  const body = (
    <>
      <T variant="body" style={{ flex: 1 }}>
        {title}
      </T>
      {value ? (
        <T variant="sub" color={colors.inkSoft}>
          {value}
        </T>
      ) : null}
      {onPress ? <Icon name="forward" size={18} color={colors.ink2} /> : null}
    </>
  );
  const style = [styles.row, last ? { borderBottomWidth: 0 } : null];
  if (!onPress) return <View style={style}>{body}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={({ pressed }) => [...style, pressed ? { opacity: 0.6 } : null]}>
      {body}
    </Pressable>
  );
}

/** নামের প্রথম অক্ষরের গোল ছবি */
export function Avatar({ name, size = 44, dark, onPress }: { name: string; size?: number; dark?: boolean; onPress?: () => void }) {
  const body = (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: dark ? colors.deep : colors.mint,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <T color={dark ? colors.onDeep : colors.deep} style={{ fontFamily: fonts.heading, fontSize: size * 0.43, lineHeight: size * 0.64 }}>
        {initial(name)}
      </T>
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="প্রোফাইল" onPress={onPress} hitSlop={6}>
      {body}
    </Pressable>
  );
}

/** অধ্যায় বা প্রশ্নের নম্বরের গোল ঘর */
export function NumberDot({ n, state = 'idle' }: { n: string; state?: 'idle' | 'seen' | 'now' }) {
  return (
    <View
      style={[
        styles.dot,
        state === 'seen' ? { backgroundColor: colors.mint, borderWidth: 0 } : null,
        state === 'now' ? { backgroundColor: colors.primary, borderWidth: 0 } : null,
      ]}>
      <T
        variant="label"
        color={state === 'now' ? colors.onPrimary : state === 'seen' ? colors.primary : colors.ink2}
        style={{ fontSize: 14.5 }}>
        {n}
      </T>
    </View>
  );
}

/** বইয়ের মলাট: বাঁ পাশে বাঁধাইয়ের ছায়া, ওপরে নাম, নিচে শ্রেণি */
export function BookCover({
  title,
  foot,
  tone,
  width,
  height,
}: {
  title: string;
  foot?: string;
  tone: Tone;
  width: number;
  height?: number;
}) {
  const h = height ?? Math.round(width * 1.08);
  // সবচেয়ে লম্বা শব্দ ("হিসাববিজ্ঞান") ১৮ পিক্সেলে প্রায় ৯৪ পিক্সেল চওড়া; শব্দ যেন মাঝখানে না ভাঙে
  const f = Math.max(13, Math.min(18, Math.floor(((width - 26) / 94) * 18)));
  return (
    <View style={[styles.cover, { width, height: h, backgroundColor: TONES[tone].bg }]}>
      <View style={styles.spine} />
      <T color={colors.white} numberOfLines={3} style={{ fontFamily: fonts.heading, fontSize: f, lineHeight: f * 1.35 }}>
        {title}
      </T>
      {foot ? (
        <T variant="caption" color="rgba(255,255,255,0.88)" numberOfLines={1} style={{ fontFamily: fonts.body }}>
          {foot}
        </T>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pageTitle: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: space.lg },
  section: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 28,
    marginBottom: space.md,
  },
  deep: {
    backgroundColor: colors.deep,
    borderRadius: radius.xl,
    borderBottomWidth: 6,
    borderBottomColor: colors.deepEdge,
    padding: 18,
  },
  seg: { flexDirection: 'row', gap: 4, backgroundColor: colors.mint, padding: 4, borderRadius: radius.md },
  segItem: { flex: 1, height: 40, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  segOn: {
    backgroundColor: colors.white,
    shadowColor: '#163D2C',
    shadowOpacity: 0.08,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    height: 40,
    minWidth: 48,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  input: {
    height: 50,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    fontFamily: fonts.body,
    fontSize: 17,
    color: colors.ink,
  },
  inputFocus: { borderColor: colors.primary },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 50,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  dot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cover: {
    borderTopLeftRadius: 6,
    borderBottomLeftRadius: 6,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    paddingTop: 12,
    paddingBottom: 10,
    paddingLeft: 16,
    paddingRight: 10,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  spine: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, backgroundColor: 'rgba(0,0,0,0.18)' },
});
