// মেধা টাউনের রং, ফন্ট আর মাপ।
// নিয়ম: সবুজ শুধু মূল কাজ আর বাছাই করা জিনিসে। বাকি সব সাদা, ধূসর আর কালি।

export const colors = {
  primary: '#1E6145',
  primaryPressed: '#174D37',
  primaryTint: '#EAF3EE',
  onPrimary: '#FFFFFF',
  onPrimaryMuted: '#BFDCCB',

  ink: '#111A15',
  ink2: '#56635C',
  ink3: '#8B968F',

  bg: '#FFFFFF',
  bgGrouped: '#F3F5F4',
  fill: '#EFF2F0',
  line: '#E3E8E5',
  border: '#D3DAD6',
  white: '#FFFFFF',

  danger: '#B42318',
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
  xl: 24,
  xxl: 32,
  page: 16,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

// বাংলা অক্ষরের মাথার রেখা আর নিচের কার ঠিকমতো দেখাতে লাইনের উচ্চতা বেশি রাখা হয়েছে।
export const type = {
  largeTitle: { fontFamily: fonts.heading, fontSize: 28, lineHeight: 40 },
  title: { fontFamily: fonts.heading, fontSize: 22, lineHeight: 33 },
  headline: { fontFamily: fonts.bodySemi, fontSize: 17, lineHeight: 26 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 26 },
  bodyStrong: { fontFamily: fonts.bodySemi, fontSize: 16, lineHeight: 25 },
  subhead: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23 },
  footnote: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 20 },
  caption: { fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 17 },
} as const;

export type TypeVariant = keyof typeof type;
