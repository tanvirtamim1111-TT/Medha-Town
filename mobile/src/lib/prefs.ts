// অ্যাকাউন্ট খোলার সময় যা জানা হয়: কে ব্যবহার করবে, কে পড়াবে, কীভাবে পড়তে চায়।

export type Role = 'student' | 'parent';
export type TeacherId = 'sir' | 'apa';
export type Speed = 'slow' | 'normal' | 'fast';
export type Terms = 'bn' | 'both';
export type Slot = 'morning' | 'afternoon' | 'evening' | 'night';

export type Prefs = {
  role: Role;
  teacher: TeacherId;
  speed: Speed;
  terms: Terms;
  /** যেসব বিষয় কঠিন লাগে (বিষয়ের id) */
  hard: string[];
  /** দিনে কত মিনিট পড়তে পারবে */
  daily: number;
  slot: Slot;
};

export const DEFAULT_PREFS: Prefs = {
  role: 'student',
  teacher: 'sir',
  speed: 'normal',
  terms: 'both',
  hard: [],
  daily: 60,
  slot: 'evening',
};

export const TEACHERS: Record<TeacherId, { name: string; short: string; initial: string; voice: string }> = {
  sir: { name: 'মেধা স্যার', short: 'স্যার', initial: 'স', voice: 'পুরুষ কণ্ঠ' },
  apa: { name: 'মেধা আপা', short: 'আপা', initial: 'আ', voice: 'নারী কণ্ঠ' },
};

export const SPEED_LABELS: Record<Speed, string> = { slow: 'ধীরে', normal: 'স্বাভাবিক', fast: 'দ্রুত' };
export const TERMS_LABELS: Record<Terms, string> = { bn: 'শুধু বাংলা', both: 'পাশে ইংরেজিও' };
export const SLOT_LABELS: Record<Slot, string> = { morning: 'সকাল', afternoon: 'বিকেল', evening: 'সন্ধ্যা', night: 'রাত' };
export const DAILY_OPTIONS: { id: string; minutes: number; label: string }[] = [
  { id: '30', minutes: 30, label: '৩০ মিনিট' },
  { id: '60', minutes: 60, label: '১ ঘণ্টা' },
  { id: '120', minutes: 120, label: '২ ঘণ্টা' },
  { id: '180', minutes: 180, label: '৩ ঘণ্টা+' },
];

function pick<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

/** জমা থাকা পুরোনো বা ভাঙা তথ্য থেকেও ঠিকঠাক Prefs বানায় */
export function parsePrefs(raw: unknown): Prefs {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const d = DEFAULT_PREFS;
  return {
    role: pick(p.role, ['student', 'parent'], d.role),
    teacher: pick(p.teacher, ['sir', 'apa'], d.teacher),
    speed: pick(p.speed, ['slow', 'normal', 'fast'], d.speed),
    terms: pick(p.terms, ['bn', 'both'], d.terms),
    hard: Array.isArray(p.hard) ? p.hard.filter((x): x is string => typeof x === 'string') : d.hard,
    daily: typeof p.daily === 'number' && p.daily > 0 && p.daily <= 600 ? p.daily : d.daily,
    slot: pick(p.slot, ['morning', 'afternoon', 'evening', 'night'], d.slot),
  };
}
