import { bnDigits } from './bn';
import { dayKey } from './quota';

// বাংলাদেশে সপ্তাহ শুরু শনিবার।

/** dow: ০ = রবিবার, দিনের নাম ভাষার লেখা থেকে আসে */
export type WeekDay = { key: string; dow: number; future: boolean; today: boolean };

/** এই সপ্তাহের সাতটা দিন, শনিবার থেকে শুক্রবার */
export function thisWeek(now: Date): WeekDay[] {
  const today = dayKey(now);
  const back = (now.getDay() + 1) % 7; // শনিবার থেকে কত দিন গেছে
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const key = dayKey(d);
    return { key, dow: d.getDay(), future: key > today, today: key === today };
  });
}

/** ৭০ -> "1:10" (বাংলায় "১:১০") */
export function shortDuration(minutes: number, bangla = false): string {
  const text = `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
  return bangla ? bnDigits(text) : text;
}

/** পুরোনো দিনের হিসাব ফেলে শুধু শেষ কয়েক দিনেরটা রাখে */
export function pruneUsage(usage: Record<string, number>, now: Date, keepDays = 14): Record<string, number> {
  const oldest = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - keepDays));
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(usage)) if (k > oldest && typeof v === 'number') out[k] = v;
  return out;
}
