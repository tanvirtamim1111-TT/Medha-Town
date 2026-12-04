import { formatDuration, pruneUsage, shortDuration, thisWeek } from '../week';

describe('week helpers', () => {
  it('starts the week on Saturday', () => {
    // ৪ ডিসেম্বর ২০২৬ শুক্রবার
    const week = thisWeek(new Date(2026, 11, 4, 10));
    expect(week[0]).toMatchObject({ key: '2026-11-28', label: 'শনি' });
    expect(week[6]).toMatchObject({ key: '2026-12-04', label: 'শুক্র', today: true, future: false });
  });

  it('marks days after today as future', () => {
    // ৫ ডিসেম্বর শনিবার: নতুন সপ্তাহের প্রথম দিন
    const week = thisWeek(new Date(2026, 11, 5, 10));
    expect(week[0]).toMatchObject({ key: '2026-12-05', today: true });
    expect(week.slice(1).every((d) => d.future)).toBe(true);
  });

  it('formats durations in Bangla', () => {
    expect(formatDuration(380)).toBe('৬ ঘণ্টা ২০ মিনিট');
    expect(formatDuration(45)).toBe('৪৫ মিনিট');
    expect(formatDuration(120)).toBe('২ ঘণ্টা');
    expect(shortDuration(70)).toBe('১:১০');
  });

  it('keeps only recent days', () => {
    const now = new Date(2026, 11, 20);
    expect(pruneUsage({ '2026-11-01': 5, '2026-12-19': 7 }, now)).toEqual({ '2026-12-19': 7 });
  });
});
