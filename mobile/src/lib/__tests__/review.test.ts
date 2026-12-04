import { applyAnswer, parseReview, type ReviewItem } from '../review';

describe('review list', () => {
  it('adds a question when it is answered wrong', () => {
    expect(applyAnswer([], 'q1', false, '2026-12-04')).toEqual([{ qaId: 'q1', misses: 1, streak: 0, day: '2026-12-04' }]);
  });

  it('ignores right answers for questions not on the list', () => {
    expect(applyAnswer([], 'q1', true, '2026-12-04')).toEqual([]);
  });

  it('removes a question after two right answers in a row', () => {
    let items: ReviewItem[] = applyAnswer([], 'q1', false, 'd1');
    items = applyAnswer(items, 'q1', true, 'd2');
    expect(items).toHaveLength(1);
    expect(items[0].streak).toBe(1);
    items = applyAnswer(items, 'q1', true, 'd3');
    expect(items).toEqual([]);
  });

  it('resets the streak on another mistake', () => {
    let items = applyAnswer([], 'q1', false, 'd1');
    items = applyAnswer(items, 'q1', true, 'd2');
    items = applyAnswer(items, 'q1', false, 'd3');
    expect(items[0]).toEqual({ qaId: 'q1', misses: 2, streak: 0, day: 'd3' });
  });

  it('drops broken saved entries', () => {
    expect(parseReview([{ qaId: 'q1', misses: 1, streak: 0, day: 'd' }, { qaId: 2 }, null])).toHaveLength(1);
    expect(parseReview('x')).toEqual([]);
  });
});
