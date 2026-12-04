// দিনে কয়টা AI প্রশ্ন করা যাবে, তার হিসাব। এখানে শুধু হিসাব, জমা রাখা অন্য জায়গায়।

/** ফ্রি ব্যবহারকারী: দিনে ৩টা প্রশ্ন, প্রতিটার আগে একটা বিজ্ঞাপন। */
export const FREE_DAILY_QUESTIONS = 3;
/** ১৯৯ টাকার প্ল্যান: দিনে ২০টা প্রশ্ন, কোনো বিজ্ঞাপন নেই। */
export const PREMIUM_DAILY_QUESTIONS = 20;

export type QuotaState = {
  /** যেদিনের হিসাব, YYYY-MM-DD (ফোনের স্থানীয় সময়ে) */
  day: string;
  used: number;
};

export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function dailyLimit(premium: boolean): number {
  return premium ? PREMIUM_DAILY_QUESTIONS : FREE_DAILY_QUESTIONS;
}

/** নতুন দিন শুরু হলে হিসাব শূন্য থেকে। */
export function currentQuota(state: QuotaState | null, now: Date): QuotaState {
  const today = dayKey(now);
  if (!state || state.day !== today) return { day: today, used: 0 };
  return state;
}

export function remainingQuestions(state: QuotaState | null, now: Date, premium: boolean): number {
  const current = currentQuota(state, now);
  return Math.max(0, dailyLimit(premium) - current.used);
}

export function consumeQuestion(
  state: QuotaState | null,
  now: Date,
  premium: boolean,
): { ok: true; state: QuotaState } | { ok: false; state: QuotaState } {
  const current = currentQuota(state, now);
  if (current.used >= dailyLimit(premium)) return { ok: false, state: current };
  return { ok: true, state: { day: current.day, used: current.used + 1 } };
}

/** যে প্রশ্নের উত্তর আসেনি (নেটওয়ার্ক সমস্যা), সেটা ফেরত দেওয়া হয়। */
export function refundQuestion(state: QuotaState | null, now: Date): QuotaState {
  const current = currentQuota(state, now);
  return { day: current.day, used: Math.max(0, current.used - 1) };
}
