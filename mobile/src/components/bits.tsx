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

import { router } from 'expo-router';

import type { Tone } from '@/content';
import { initial } from '@/lib/bn';
import { useStrings } from '@/lib/store';
import { colors, fonts, radius, space } from '@/theme';

import { Icon, type IconName } from './Icon';
import { T } from './Text';

// বইয়ের মলাটের রং: মাটির মতো নরম, চোখে লাগে না
export const TONES: Record<Tone, { bg: string; soft: string }> = {
  green: { bg: '#1E6145', soft: '#E8F5EE' },
  gold: { bg: '#4A5D36', soft: '#EEF2E8' },
  sky: { bg: '#1D5B63', soft: '#E4F0F2' },
  rose: { bg: '#7D3B32', soft: '#F6EAE7' },
  slate: { bg: '#3D4E5E', soft: '#E9EDF2' },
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

/** শিক্ষকের গোল ছবি (মেধা স্যার "স", মেধা আপা "আ") */
export function SirBadge({ size = 40, light, letter = 'স' }: { size?: number; light?: boolean; letter?: string }) {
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
        {letter}
      </T>
    </View>
  );
}

/** অ্যাকাউন্ট খোলার ধাপ: ফেরার তীর, ধাপের দাগ, "ধাপ ২ / ৪" */
export function StepHeader({ step, total }: { step: number; total: number }) {
  const { s } = useStrings();
  return (
    <View style={styles.steps}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={s.back}
        hitSlop={8}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        style={({ pressed }) => [styles.stepBack, pressed ? { backgroundColor: colors.mint } : null]}>
        <Icon name="back" size={26} color={colors.ink} />
      </Pressable>
      <View style={styles.stepBars}>
        {Array.from({ length: total }, (_, i) => (
          <View key={i} style={[styles.stepBar, { backgroundColor: i < step ? colors.primary : colors.line }]} />
        ))}
      </View>
      <T variant="smallMedium" color={colors.ink2}>
        {s.step(step, total)}
      </T>
    </View>
  );
}

/** বড় বাছাই-কার্ড: বাঁয়ে গোল আইকন, নাম আর এক লাইন, ডানে গোল চিহ্ন */
export function OptionCard({
  title,
  desc,
  icon,
  on,
  onPress,
}: {
  title: string;
  desc: string;
  icon: IconName;
  on: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: on }}
      accessibilityLabel={title}
      onPress={onPress}
      style={[styles.option, on ? styles.optionOn : null]}>
      <View style={styles.optionIcon}>
        <Icon name={icon} size={24} color={colors.mint} />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <T variant="h2">{title}</T>
        <T variant="sub" color={colors.ink2}>
          {desc}
        </T>
      </View>
      <View style={[styles.radio, on ? styles.radioOn : null]} />
    </Pressable>
  );
}

/** একাধিক বাছাই করা যায় এমন গোল পিল */
export function MultiPills({
  options,
  value,
  onChange,
}: {
  options: { id: string; label: string }[];
  value: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <View style={styles.chips}>
      {options.map((o) => {
        const on = value.includes(o.id);
        return (
          <Pressable
            key={o.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            accessibilityLabel={o.label}
            onPress={() => onChange(on ? value.filter((x) => x !== o.id) : [...value, o.id])}
            style={[styles.multi, on ? styles.chipOn : null]}>
            <T variant="sub" color={on ? colors.onPrimary : colors.ink} style={{ fontFamily: fonts.bodyMedium }}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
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
  icon,
  soon,
  danger,
}: {
  title: string;
  value?: string;
  onPress?: () => void;
  last?: boolean;
  /** বাঁ পাশের ছোট গোল আইকন */
  icon?: IconName;
  /** এখনো তৈরি হয়নি: "শিগগির" দেখায়, চাপা যায় না */
  soon?: boolean;
  danger?: boolean;
}) {
  const { s } = useStrings();
  const active = onPress && !soon;
  const body = (
    <>
      {icon ? (
        <View style={[styles.rowIcon, danger ? { backgroundColor: '#FBEDEC' } : null]}>
          <Icon name={icon} size={18} color={danger ? colors.danger : colors.primary} />
        </View>
      ) : null}
      <T variant="body" style={{ flex: 1 }} color={danger ? colors.danger : soon ? colors.ink2 : undefined}>
        {title}
      </T>
      {soon ? (
        <View style={styles.soon}>
          <T variant="caption" color={colors.primary}>
            {s.soon}
          </T>
        </View>
      ) : value ? (
        <T variant="sub" color={colors.inkSoft} numberOfLines={1} style={{ flexShrink: 1, textAlign: 'right' }}>
          {value}
        </T>
      ) : null}
      {active ? <Icon name="forward" size={18} color={colors.ink2} /> : null}
    </>
  );
  const style = [styles.row, icon ? { gap: 12, minHeight: 56 } : null, last ? { borderBottomWidth: 0 } : null];
  if (!active) return <View style={style}>{body}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={({ pressed }) => [...style, pressed ? { opacity: 0.6 } : null]}>
      {body}
    </Pressable>
  );
}

/** নামের প্রথম অক্ষরের গোল ছবি */
export function Avatar({ name, size = 44, dark, onPress }: { name: string; size?: number; dark?: boolean; onPress?: () => void }) {
  const { s } = useStrings();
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
    <Pressable accessibilityRole="button" accessibilityLabel={s.profile} onPress={onPress} hitSlop={6}>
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
  art,
}: {
  title: string;
  foot?: string;
  tone: Tone;
  width: number;
  height?: number;
  /** মলাটের কোণে বড় হালকা অক্ষর, যেমন "অ" বা "M" */
  art?: string;
}) {
  const h = height ?? Math.round(width * 1.08);
  const artSize = Math.round(Math.min(h * 0.78, width * 0.72));
  // সবচেয়ে লম্বা শব্দ ("হিসাববিজ্ঞান") ১৮ পিক্সেলে প্রায় ৯৪ পিক্সেল চওড়া; শব্দ যেন মাঝখানে না ভাঙে
  const f = Math.max(13, Math.min(18, Math.floor(((width - 26) / 94) * 18)));
  return (
    <View style={[styles.cover, { width, height: h, backgroundColor: TONES[tone].bg }]}>
      {art ? (
        <T
          accessible={false}
          style={[styles.art, { fontSize: artSize, lineHeight: Math.round(artSize * 1.3), right: -artSize * 0.08, bottom: -artSize * 0.36 }]}>
          {art}
        </T>
      ) : null}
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
  rowIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  soon: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.mint },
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
  steps: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 56, paddingTop: 4 },
  stepBack: { width: 44, height: 44, borderRadius: 22, marginLeft: -10, alignItems: 'center', justifyContent: 'center' },
  stepBars: { flex: 1, flexDirection: 'row', gap: 6 },
  stepBar: { flex: 1, height: 5, borderRadius: 3 },
  option: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    paddingVertical: 20,
    paddingHorizontal: 18,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  optionOn: { borderWidth: 2, borderColor: colors.primary, backgroundColor: '#F3FAF6' },
  optionIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.deep, alignItems: 'center', justifyContent: 'center' },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#9DBBA9', marginTop: 2 },
  radioOn: { borderWidth: 7, borderColor: colors.primary },
  multi: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spine: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, backgroundColor: 'rgba(0,0,0,0.18)' },
  art: { position: 'absolute', fontFamily: fonts.headingBold, color: 'rgba(255,255,255,0.14)' },
});
