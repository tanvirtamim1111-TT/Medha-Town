// মেধা টাউনের রং, ফন্ট আর মাপ। নতুন ডিজাইন সিস্টেম (Stitch) থেকে নেওয়া।
// গাঢ় সবুজ কার্ড = শিক্ষকের কথা। হালকা সবুজ = এখন যা পড়ছ। বাকি সব সাদা।

export const colors = {
  primary: '#1E6145',
  primaryPressed: '#174D37',
  onPrimary: '#FFFFFF',

  // শিক্ষকের গাঢ় কার্ড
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

  bg: '#FFFFFF',
  white: '#FFFFFF',
  /** খুব হালকা সবুজাভ সাদা: তথ্যের বাক্স */
  surfaceSubtle: '#F6FAF8',

  amber: '#C27C0E',
  amberSoft: '#FFEEDE',
  onAmberSoft: '#663E00',
  danger: '#A3261C',
  dangerLine: '#F0C9C6',
  dangerSoft: '#FFEDEA',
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
