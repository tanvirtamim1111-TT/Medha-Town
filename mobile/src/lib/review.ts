// "আবার দেখা দরকার": পড়া ধরায় যেটা ভুল হয়, সেটা তালিকায় ওঠে।
// পরপর দুবার ঠিক হলে তালিকা থেকে সরে যায়।

export type ReviewItem = {
  qaId: string;
  /** মোট কতবার ভুল */
  misses: number;
  /** শেষ ভুলের পর পরপর কতবার ঠিক */
  streak: number;
  /** শেষ যেদিন ভুল হয়েছিল, YYYY-MM-DD */
  day: string;
};

export const CLEAR_AFTER = 2;

export function applyAnswer(items: ReviewItem[], qaId: string, right: boolean, day: string): ReviewItem[] {
  const found = items.find((x) => x.qaId === qaId);
  if (!right) {
    if (found) return items.map((x) => (x.qaId === qaId ? { ...x, misses: x.misses + 1, streak: 0, day } : x));
    return [...items, { qaId, misses: 1, streak: 0, day }];
  }
  if (!found) return items;
  if (found.streak + 1 >= CLEAR_AFTER) return items.filter((x) => x.qaId !== qaId);
  return items.map((x) => (x.qaId === qaId ? { ...x, streak: x.streak + 1 } : x));
}

export function parseReview(raw: unknown): ReviewItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (x): x is ReviewItem =>
      !!x &&
      typeof x.qaId === 'string' &&
      typeof x.misses === 'number' &&
      typeof x.streak === 'number' &&
      typeof x.day === 'string',
  );
}
