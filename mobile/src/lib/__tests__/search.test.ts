import { SAMPLE_CONTENT } from '@/content/sample';

import { bestMatch, normalizeText, similarity } from '../search';

describe('ready-answer search', () => {
  // নমুনা প্রশ্নের ওপর চলে, যাতে আসল পড়া তোলার পরেও টেস্ট না বদলায়
  const chapterLevel = new Map(SAMPLE_CONTENT.chapters.map((c) => [c.id, c.level]));
  const nineTen = SAMPLE_CONTENT.qas.filter((q) => chapterLevel.get(q.chapterId) === '9-10');

  it('normalises Bengali digits and punctuation', () => {
    expect(normalizeText('২ kg ভর।  কত?')).toBe('2kg ভর কত');
    expect(normalizeText('a + b = 7')).toBe('a+b=7');
  });

  it('finds the book answer for a reworded question', () => {
    const hit = bestMatch('নিউটনের প্রথম সূত্র কি', nineTen);
    expect(hit?.item.id).toBe('9-10-physics-s1-1');
  });

  it('finds a maths exercise typed with Bengali digits and spacing', () => {
    const hit = bestMatch('x²−5x+৬=০ সমাধান', nineTen);
    expect(hit?.item.id).toBe('9-10-math-s1-1');
  });

  it('matches maths written without spaces', () => {
    expect(bestMatch('a+b=7, ab=12 হলে a²+b² কত', nineTen)?.item.id).toBe('9-10-math-s2-3');
    expect(bestMatch('ত্বরণ কত হবে 2kg ভর 10N বল', nineTen)?.item.id).toBe('9-10-physics-s1-2');
  });

  it('never shows the answer to a look-alike question', () => {
    // অন্য সংখ্যার সমীকরণ
    expect(bestMatch('সমাধান কর: x² − 5x + 7 = 0', nineTen)).toBeNull();
    // প্রথম সূত্রের উত্তর দ্বিতীয় সূত্রের প্রশ্নে না
    expect(bestMatch('নিউটনের দ্বিতীয় সূত্র কী', nineTen)).toBeNull();
  });

  it('does not force a match for an unrelated question', () => {
    expect(bestMatch('মুক্তিযুদ্ধ কত সালে হয়েছিল?', nineTen)).toBeNull();
    expect(bestMatch('', nineTen)).toBeNull();
  });

  it('scores identical questions as a full match', () => {
    const q = 'সালোকসংশ্লেষণ কাকে বলে?';
    expect(similarity(q, q)).toBeCloseTo(1, 5);
  });
});
