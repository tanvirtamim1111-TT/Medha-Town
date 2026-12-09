import { STRINGS } from '../i18n';
import { pruneUsage, shortDuration, thisWeek } from '../week';

describe('week helpers', () => {
  it('starts the week on Saturday', () => {
    // ৪ ডিসেম্বর ২০২৬ শুক্রবার
    const week = thisWeek(new Date(2026, 11, 4, 10));
    expect(week[0]).toMatchObject({ key: '2026-11-28', dow: 6 });
    expect(week[6]).toMatchObject({ key: '2026-12-04', dow: 5, today: true, future: false });
  });

  it('marks days after today as future', () => {
    // ৫ ডিসেম্বর শনিবার: নতুন সপ্তাহের প্রথম দিন
    const week = thisWeek(new Date(2026, 11, 5, 10));
    expect(week[0]).toMatchObject({ key: '2026-12-05', today: true });
    expect(week.slice(1).every((d) => d.future)).toBe(true);
  });

  it('formats durations in Bangla', () => {
    expect(STRINGS.bn.duration(380)).toBe('৬ ঘণ্টা ২০ মিনিট');
    expect(STRINGS.bn.duration(45)).toBe('৪৫ মিনিট');
    expect(STRINGS.bn.duration(120)).toBe('২ ঘণ্টা');
    expect(STRINGS.en.duration(380)).toBe('6 hours 20 minutes');
    expect(STRINGS.en.duration(61)).toBe('1 hour 1 minute');
    expect(shortDuration(70, true)).toBe('১:১০');
    expect(shortDuration(70)).toBe('1:10');
  });

  it('keeps only recent days', () => {
    const now = new Date(2026, 11, 20);
    expect(pruneUsage({ '2026-11-01': 5, '2026-12-19': 7 }, now)).toEqual({ '2026-12-19': 7 });
  });
});
