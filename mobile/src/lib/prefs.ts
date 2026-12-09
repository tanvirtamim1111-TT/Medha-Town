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

/** দিনে কতক্ষণ পড়বে: বাছাইয়ের ঘর (নাম ভাষার লেখায়) */
export const DAILY_MINUTES = [30, 60, 120, 180] as const;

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
