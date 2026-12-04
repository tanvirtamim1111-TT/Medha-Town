import { chaptersFor, decksFor, qasFor, subjectsFor } from '@/content';

import { adsAllowed, bookLevel, CLASS_IDS, hasTutor, isKidsClass, needsGroup } from '../classes';

describe('class rules', () => {
  it('keeps nursery to class 4 free of AI and ads', () => {
    for (const id of ['nursery', 'kg', '1', '2', '3', '4'] as const) {
      expect(isKidsClass(id)).toBe(true);
      expect(hasTutor(id)).toBe(false);
      expect(adsAllowed(id, false)).toBe(false);
    }
  });

  it('gives class 5 to 10 the AI tutor, with ads only on the free plan', () => {
    for (const id of ['5', '6', '7', '8', '9', '10'] as const) {
      expect(hasTutor(id)).toBe(true);
      expect(adsAllowed(id, false)).toBe(true);
      expect(adsAllowed(id, true)).toBe(false);
    }
  });

  it('shares one book set between class 9 and 10', () => {
    expect(bookLevel('9')).toBe('9-10');
    expect(bookLevel('10')).toBe('9-10');
    expect(needsGroup('9')).toBe(true);
    expect(needsGroup('8')).toBe(false);
  });
});

describe('content catalogue', () => {
  it('gives every class at least one subject', () => {
    for (const id of CLASS_IDS) {
      expect(subjectsFor(id, needsGroup(id) ? 'science' : null).length).toBeGreaterThan(0);
    }
  });

  it('shows group subjects only to that group', () => {
    const science = subjectsFor('9', 'science').map((s) => s.id);
    const humanities = subjectsFor('9', 'humanities').map((s) => s.id);
    expect(science).toContain('physics');
    expect(science).not.toContain('history');
    expect(humanities).toContain('history');
    expect(humanities).toContain('math');
  });

  it('has picture cards for nursery subjects and answers for sample chapters', () => {
    expect(subjectsFor('nursery', null).every((s) => s.kidCards)).toBe(true);
    expect(decksFor('bn-letters').length).toBeGreaterThan(0);
    for (const c of chaptersFor('math', '9-10')) expect(qasFor(c.id).length).toBeGreaterThan(0);
  });
});
