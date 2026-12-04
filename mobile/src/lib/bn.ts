const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

/** 12 -> ১২ */
export function bnDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

/** ১২ -> 12 */
export function asciiDigits(value: string): string {
  return value.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/** দিনের সময় অনুযায়ী শুভেচ্ছা */
export function greeting(date: Date): string {
  const h = date.getHours();
  if (h >= 5 && h < 12) return 'শুভ সকাল';
  if (h >= 12 && h < 16) return 'শুভ দুপুর';
  if (h >= 16 && h < 18) return 'শুভ বিকাল';
  return 'শুভ সন্ধ্যা';
}

/** নামের প্রথম অক্ষর (যুক্তবর্ণ আর কার সহ), গোল ছবির জন্য */
export function initial(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return 'ম';
  const chars = Array.from(trimmed);
  let out = chars[0];
  // প্রথম অক্ষরের পরে কার বা চন্দ্রবিন্দু থাকলে সাথে রাখা (হসন্ত না, তাতে অর্ধেক অক্ষর ঝুলে থাকে)
  for (let i = 1; i < chars.length; i++) {
    if (/[া-ৌঁ-ঃৗ]/.test(chars[i])) out += chars[i];
    else break;
  }
  return out;
}
