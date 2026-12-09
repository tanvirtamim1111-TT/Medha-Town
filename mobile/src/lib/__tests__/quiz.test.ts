import { makeQuiz, starsFor } from '../quiz';

// একই ক্রমের "এলোমেলো" সংখ্যা, যাতে পরীক্ষা প্রতিবার একই ফল দেয়
function seeded(seed: number) {
  let x = seed;
  return () => {
    x = (x * 16807) % 2147483647;
    return (x - 1) / 2147483646;
  };
}

describe('makeQuiz', () => {
  it('asks each card at most once, with up to 4 different options that include the answer', () => {
    const quiz = makeQuiz(10, 5, seeded(7));
    expect(quiz).toHaveLength(5);
    expect(new Set(quiz.map((q) => q.answer)).size).toBe(5);
    for (const q of quiz) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options).toContain(q.answer);
      for (const o of q.options) expect(o).toBeGreaterThanOrEqual(0);
      for (const o of q.options) expect(o).toBeLessThan(10);
    }
  });

  it('works with small lessons', () => {
    const quiz = makeQuiz(3, 5, seeded(3));
    expect(quiz).toHaveLength(3);
    for (const q of quiz) expect(q.options.sort()).toEqual([0, 1, 2]);
    expect(makeQuiz(0)).toEqual([]);
  });
});

describe('starsFor', () => {
  it('gives 3 stars for all right, fewer for more mistakes', () => {
    expect(starsFor(5, 5)).toBe(3);
    expect(starsFor(4, 5)).toBe(2);
    expect(starsFor(3, 5)).toBe(2);
    expect(starsFor(2, 5)).toBe(1);
    expect(starsFor(0, 5)).toBe(1);
  });
});
