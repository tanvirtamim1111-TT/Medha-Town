// ছোটদের খেলা: শুনে সঠিক বর্ণ বা সংখ্যা খুঁজে বের করা।

export type QuizItem = {
  /** কার্ডের ক্রম (পাঠের cards-এ) */
  answer: number;
  /** পর্দায় যে বোতামগুলো দেখাবে, এলোমেলো ক্রমে; এর একটা answer */
  options: number[];
};

function shuffle<T>(list: T[], rand: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** cardCount-টা কার্ড থেকে size-টা প্রশ্ন, প্রতিটায় বেশি হলে ৪টা বাছাই */
export function makeQuiz(cardCount: number, size = 5, rand: () => number = Math.random): QuizItem[] {
  const all = Array.from({ length: cardCount }, (_, i) => i);
  return shuffle(all, rand)
    .slice(0, Math.min(size, cardCount))
    .map((answer) => {
      const others = shuffle(
        all.filter((i) => i !== answer),
        rand,
      ).slice(0, 3);
      return { answer, options: shuffle([answer, ...others], rand) };
    });
}

/** প্রথমবারেই কয়টা ঠিক হলো, তা দেখে ১ থেকে ৩ তারা */
export function starsFor(right: number, total: number): number {
  if (total <= 0) return 1;
  const share = right / total;
  if (share >= 0.9) return 3;
  if (share >= 0.6) return 2;
  return 1;
}
