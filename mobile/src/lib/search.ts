// প্রশ্ন AI-এর কাছে যাওয়ার আগে বইয়ের রেডি উত্তরে খোঁজা হয়।
// মিলে গেলে AI খরচ নেই, বিজ্ঞাপন নেই, দিনের প্রশ্নও কমে না।

import { asciiDigits } from './bn';

const STOPWORDS = new Set([
  // বাংলা
  'কী', 'কি', 'কে', 'কাকে', 'কেন', 'কোন', 'কোনো', 'কত', 'কীভাবে', 'কিভাবে', 'কর', 'করো', 'করে', 'করা',
  'লেখ', 'লেখো', 'বল', 'বলো', 'বলে', 'হয়', 'হলে', 'হল', 'হলো', 'এর', 'ও', 'এবং', 'আর', 'একটি', 'একটা',
  'দাও', 'দেখাও', 'বুঝিয়ে', 'বুঝাও', 'আমাকে', 'প্লিজ', 'স্যার', 'নির্ণয়', 'মান', 'থেকে', 'জন্য', 'তা',
  // English
  'what', 'is', 'the', 'a', 'an', 'of', 'to', 'how', 'why', 'please', 'explain', 'find', 'and', 'in',
]);

/** তুলনার জন্য লেখা সমান করা: ছোট হাতের, বাংলা সংখ্যা -> ইংরেজি, যতিচিহ্ন বাদ। */
export function normalizeText(text: string): string {
  return asciiDigits(text.normalize('NFC'))
    .toLowerCase()
    .replace(/[−–—]/g, '-')
    .replace(/[।॥,;:!?'"“”‘’()[\]{}…]/g, ' ')
    // অঙ্কে ফাঁকা জায়গা বাদ: "a + b = 7" আর "a+b=7" একই
    .replace(/\s*([+\-=×÷*/^<>])\s*/g, '$1')
    // সংখ্যা আর এককের মাঝের ফাঁকা বাদ: "2 kg" আর "2kg" একই
    .replace(/(\d)\s+([a-z])/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokens(text: string): string[] {
  return normalizeText(text)
    .split(' ')
    .filter((t) => t.length > 0 && !STOPWORDS.has(t));
}

function trigrams(text: string): Set<string> {
  const compact = normalizeText(text).replace(/\s/g, '');
  const out = new Set<string>();
  const chars = Array.from(compact);
  for (let i = 0; i + 2 < chars.length; i++) out.add(chars[i] + chars[i + 1] + chars[i + 2]);
  if (chars.length > 0 && chars.length < 3) out.add(chars.join(''));
  return out;
}

const ORDINALS = ['প্রথম', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ', 'পঞ্চম', 'first', 'second', 'third', 'fourth', 'fifth'];

function numbersIn(text: string): string[] {
  return normalizeText(text).match(/\d+(?:\.\d+)?/g) ?? [];
}

function ordinalsIn(text: string): string[] {
  const t = new Set(tokens(text));
  return ORDINALS.filter((o) => t.has(o));
}

/**
 * প্রায় একই রকম দেখতে কিন্তু আসলে আলাদা প্রশ্ন ধরার নিয়ম।
 * যেমন x² − 5x + 7 = 0 আর x² − 5x + 6 = 0, বা "দ্বিতীয় সূত্র" আর "প্রথম সূত্র"।
 * ভুল উত্তর দেখানোর চেয়ে AI-এর কাছে পাঠানো ভালো।
 */
function conflicts(query: string, candidate: string): boolean {
  const qNums = numbersIn(query);
  if (qNums.length > 0) {
    const cNums = new Set(numbersIn(candidate));
    if (qNums.some((n) => !cNums.has(n))) return true;
  }
  const qOrd = ordinalsIn(query);
  if (qOrd.length > 0) {
    const cOrd = ordinalsIn(candidate);
    if (cOrd.length > 0 && !qOrd.some((o) => cOrd.includes(o))) return true;
  }
  return false;
}

/** ০ থেকে ১: প্রশ্ন দুটো কতটা মেলে। শব্দের মিল আর অক্ষরের টুকরোর মিল দুটোই দেখা হয়। */
export function similarity(query: string, candidate: string): number {
  const q = tokens(query);
  if (q.length === 0) return 0;
  if (conflicts(query, candidate)) return 0;
  const c = new Set(tokens(candidate));
  const shared = q.filter((t) => c.has(t)).length;
  const tokenScore = shared / q.length;

  const qa = trigrams(query);
  const ca = trigrams(candidate);
  let overlap = 0;
  qa.forEach((g) => {
    if (ca.has(g)) overlap++;
  });
  const gramScore = qa.size + ca.size === 0 ? 0 : (2 * overlap) / (qa.size + ca.size);

  return 0.55 * tokenScore + 0.45 * gramScore;
}

/** এর চেয়ে কম মিল হলে রেডি উত্তর দেখানো হয় না, সরাসরি AI-এর কাছে যায়। */
export const MATCH_THRESHOLD = 0.55;

export function bestMatch<T extends { q: string }>(
  query: string,
  items: readonly T[],
  threshold = MATCH_THRESHOLD,
): { item: T; score: number } | null {
  let best: { item: T; score: number } | null = null;
  for (const item of items) {
    const score = similarity(query, item.q);
    if (!best || score > best.score) best = { item, score };
  }
  return best && best.score >= threshold ? best : null;
}
