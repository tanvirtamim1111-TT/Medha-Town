import type { ViewStyle } from 'react-native';

import type { Tone } from '@/content/types';

// মেধা টাউনের দুই চেহারা, কাঠামো আর বোতাম একই।
// calm (পঞ্চম থেকে দশম): শান্ত সবুজ। গাঢ় সবুজ কার্ড যেন ক্লাসের চকবোর্ড।
// play (নার্সারি থেকে চতুর্থ): রিকশা-আর্টের মতো উজ্জ্বল রং, মোটা কালো দাগের স্টিকার-কার্ড।

const calm = {
  primary: '#1E6145',
  primaryPressed: '#174D37',
  onPrimary: '#FFFFFF',

  // শিক্ষকের গাঢ় কার্ড (চকবোর্ড)
  deep: '#163D2C',
  deepEdge: '#2A5B43',
  deepLine: '#6E9C83',
  onDeep: '#F3FAF6',
  onDeepMuted: '#B9D6C6',
  onDeepSoft: '#CDEBDA',

  // হালকা সবুজ
  mint: '#E8F5EE',
  mintStrong: '#D5EEDF',

  ink: '#12261C',
  ink2: '#4F6659',
  inkSoft: '#3E5A4A',
  placeholder: '#7A8F82',

  line: '#CFE6D9',
  hairline: '#E2EEE7',
  /** কার্ডের চারপাশের দাগ */
  outline: '#DAE8DF',

  /** পাতার পটভূমি: হালকা সবুজাভ, ওপরে সাদা কার্ড */
  bg: '#F1F6F3',
  white: '#FFFFFF',
  /** খুব হালকা সবুজাভ সাদা: তথ্যের বাক্স */
  surfaceSubtle: '#F6FAF8',

  /** হলুদ-সোনালি: অল্প জায়গায় নজর টানতে */
  accent: '#D3961F',
  accentSoft: '#FBF0D9',

  amber: '#C27C0E',
  amberSoft: '#FFEEDE',
  onAmberSoft: '#663E00',
  danger: '#A3261C',
  dangerLine: '#F0C9C6',
  dangerSoft: '#FFEDEA',
};

export type Palette = { [K in keyof typeof calm]: string };

const play: Palette = {
  primary: '#C92A63',
  primaryPressed: '#A8204F',
  onPrimary: '#FFFFFF',

  // শিক্ষকের কার্ড: গাঢ় বেগুনি
  deep: '#4C2DB5',
  deepEdge: '#2B2350',
  deepLine: '#A797EE',
  onDeep: '#FFFFFF',
  onDeepMuted: '#DCD3FF',
  onDeepSoft: '#ECE7FF',

  // হালকা ফিরোজা
  mint: '#E2F5F0',
  mintStrong: '#C6ECE2',

  ink: '#2B2350',
  ink2: '#5F5884',
  inkSoft: '#4A4370',
  placeholder: '#8C85A8',

  line: '#E6D8B8',
  hairline: '#F1E8D2',
  outline: '#2B2350',

  bg: '#FFF6E0',
  white: '#FFFFFF',
  surfaceSubtle: '#FFFBF0',

  accent: '#FFC83A',
  accentSoft: '#FFF0C2',

  amber: '#E07A00',
  amberSoft: '#FFEBD2',
  onAmberSoft: '#6B3A00',
  danger: '#B3261E',
  dangerLine: '#F0C9C6',
  dangerSoft: '#FFEDEA',
};

/** ছোট গোল আইকনের রং: প্রতিটা অংশের আলাদা */
export type Tint = { bg: string; fg: string };

export type Theme = {
  look: 'calm' | 'play';
  colors: Palette;
  /** সাধারণ সাদা কার্ড */
  card: ViewStyle;
  /** বোতাম আর কার্ডের নিচের মোটা দাগ (শুধু play-তে) */
  ledge: ViewStyle;
  /** বইয়ের মলাটের রং */
  covers: Record<Tone, string>;
  tints: Tint[];
};

export const THEMES: Record<Theme['look'], Theme> = {
  calm: {
    look: 'calm',
    colors: calm,
    card: { backgroundColor: calm.white, borderRadius: 18, borderWidth: 1, borderColor: calm.outline },
    ledge: {},
    // মাটির মতো নরম, চোখে লাগে না
    covers: { green: '#1E6145', gold: '#4A5D36', sky: '#1D5B63', rose: '#7D3B32', slate: '#3D4E5E' },
    tints: [
      { bg: '#E3F1E8', fg: '#1E6145' },
      { bg: '#E0EEF0', fg: '#1D5B63' },
      { bg: '#F7EDD7', fg: '#875A00' },
      { bg: '#F5E5E2', fg: '#7D3B32' },
      { bg: '#E6EBF0', fg: '#3D4E5E' },
      { bg: '#ECEFE3', fg: '#4A5D36' },
    ],
  },
  play: {
    look: 'play',
    colors: play,
    card: { backgroundColor: play.white, borderRadius: 22, borderWidth: 2, borderBottomWidth: 5, borderColor: play.outline },
    ledge: { borderWidth: 2, borderBottomWidth: 4, borderColor: play.outline },
    // রিকশা-আর্টের রং
    covers: { green: '#23884A', gold: '#D9621B', sky: '#2470C9', rose: '#D02F6A', slate: '#5B3CC4' },
    tints: [
      { bg: '#D9F3EC', fg: '#0E7F73' },
      { bg: '#FFE0EC', fg: '#C92A63' },
      { bg: '#FFEFC7', fg: '#A15C00' },
      { bg: '#DCEBFF', fg: '#2160B0' },
      { bg: '#E9E2FF', fg: '#4C2DB5' },
      { bg: '#DFF3DA', fg: '#2B7A3A' },
    ],
  },
};

// প্রতিটা ওজনের জন্য আলাদা ফন্ট নাম লাগে (Android-এ fontWeight কাজ করে না)।
export const fonts = {
  heading: 'AnekBangla_600SemiBold',
  headingBold: 'AnekBangla_700Bold',
  body: 'HindSiliguri_400Regular',
  bodyMedium: 'HindSiliguri_500Medium',
  bodySemi: 'HindSiliguri_600SemiBold',
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  page: 20,
} as const;

export const radius = {
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  pill: 999,
} as const;

// বাংলা অক্ষরের মাথার রেখা আর নিচের কার ঠিকমতো দেখাতে লাইনের উচ্চতা একটু বেশি।
export const type = {
  hero: { fontFamily: fonts.headingBold, fontSize: 44, lineHeight: 54 },
  display: { fontFamily: fonts.headingBold, fontSize: 32, lineHeight: 40 },
  h1: { fontFamily: fonts.headingBold, fontSize: 26, lineHeight: 34 },
  h2: { fontFamily: fonts.heading, fontSize: 22, lineHeight: 30 },
  h3: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 26 },
  button: { fontFamily: fonts.bodySemi, fontSize: 16, lineHeight: 24 },
  bodyLarge: { fontFamily: fonts.body, fontSize: 18, lineHeight: 28 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 25 },
  bodyMedium: { fontFamily: fonts.bodyMedium, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 22 },
  sub: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  smallMedium: { fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 18 },
} as const;

export type TypeVariant = keyof typeof type;
