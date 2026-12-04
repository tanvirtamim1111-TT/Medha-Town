// মেধা টাউনের রং, ফন্ট আর মাপ। ডিজাইন ক্যানভাসের সাথে মিলিয়ে রাখা।

export const colors = {
  primary: '#1E6145',
  primaryDark: '#163D2C',
  primaryDeep: '#12261C',
  ink: '#12261C',
  inkSoft: '#3E5A4A',
  inkMuted: '#4F6659',
  line: '#CFE6D9',
  lineSoft: '#E2EEE7',
  surface: '#F3FAF6',
  surfaceAlt: '#E8F5EE',
  white: '#FFFFFF',
  onPrimary: '#FFFFFF',
  onPrimaryMuted: '#CDEBDA',
  gold: '#C27C0E',
  goldInk: '#7A4A00',
  goldSoft: '#FDF3E1',
  danger: '#A3322A',
  dangerSoft: '#FBE7E5',
  sky: '#DCEAF2',
  skyInk: '#24506B',
} as const;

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
  xl: 20,
  xxl: 28,
  page: 20,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

// বাংলা অক্ষরের মাথার রেখা আর নিচের কার ঠিকমতো দেখাতে লাইনের উচ্চতা বেশি রাখা হয়েছে।
export const type = {
  display: { fontFamily: fonts.headingBold, fontSize: 30, lineHeight: 42 },
  title: { fontFamily: fonts.heading, fontSize: 23, lineHeight: 34 },
  heading: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 28 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 26 },
  bodyMedium: { fontFamily: fonts.bodyMedium, fontSize: 16, lineHeight: 26 },
  label: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 23 },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 22 },
  smallMedium: { fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 22 },
  caption: { fontFamily: fonts.bodyMedium, fontSize: 12.5, lineHeight: 19 },
} as const;

export type TypeVariant = keyof typeof type;
