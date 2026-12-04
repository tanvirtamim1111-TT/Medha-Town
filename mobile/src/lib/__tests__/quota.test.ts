import {
  consumeQuestion,
  currentQuota,
  dayKey,
  FREE_DAILY_QUESTIONS,
  PREMIUM_DAILY_QUESTIONS,
  refundQuestion,
  remainingQuestions,
  type QuotaState,
} from '../quota';

const morning = new Date(2026, 11, 4, 8, 0);
const night = new Date(2026, 11, 4, 23, 59);
const nextDay = new Date(2026, 11, 5, 0, 1);

describe('daily AI question limit', () => {
  it('starts each day with the full free allowance', () => {
    expect(remainingQuestions(null, morning, false)).toBe(FREE_DAILY_QUESTIONS);
    expect(remainingQuestions(null, morning, true)).toBe(PREMIUM_DAILY_QUESTIONS);
  });

  it('allows exactly 3 free questions a day', () => {
    let state: QuotaState | null = null;
    for (let i = 0; i < FREE_DAILY_QUESTIONS; i++) {
      const r = consumeQuestion(state, morning, false);
      expect(r.ok).toBe(true);
      state = r.state;
    }
    const fourth = consumeQuestion(state, night, false);
    expect(fourth.ok).toBe(false);
    expect(fourth.state.used).toBe(FREE_DAILY_QUESTIONS);
    expect(remainingQuestions(state, night, false)).toBe(0);
  });

  it('resets after midnight', () => {
    const used: QuotaState = { day: dayKey(morning), used: FREE_DAILY_QUESTIONS };
    expect(remainingQuestions(used, nextDay, false)).toBe(FREE_DAILY_QUESTIONS);
    expect(currentQuota(used, nextDay)).toEqual({ day: dayKey(nextDay), used: 0 });
  });

  it('gives a question back when the answer never arrived', () => {
    const r = consumeQuestion(null, morning, false);
    const back = refundQuestion(r.state, morning);
    expect(back.used).toBe(0);
    expect(refundQuestion(back, morning).used).toBe(0);
  });

  it('formats the day in local time', () => {
    expect(dayKey(new Date(2026, 0, 9, 23, 0))).toBe('2026-01-09');
  });
});
