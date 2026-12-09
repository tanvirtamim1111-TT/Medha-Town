// প্রশ্নের ঘরগুলোর তালিকা আর বাংলা অঙ্ক। কোনো JSON বা ব্রাউজার লাগে না, তাই পরীক্ষাতেও সরাসরি চলে।

export type Kind = 'exercise' | 'short' | 'creative' | 'mcq';

export const KINDS: { id: Kind; name: string; one: string }[] = [
  { id: 'exercise', name: 'অনুশীলনী', one: 'অনুশীলনীর প্রশ্ন' },
  { id: 'short', name: 'সংক্ষিপ্ত', one: 'সংক্ষিপ্ত প্রশ্ন' },
  { id: 'creative', name: 'সৃজনশীল', one: 'সৃজনশীল প্রশ্ন' },
  { id: 'mcq', name: 'বহুনির্বাচনি', one: 'বহুনির্বাচনি প্রশ্ন' },
];

export const kindName = (id: string) => KINDS.find((k) => k.id === id)?.name ?? id;

export type Board = 'dhaka' | 'rajshahi' | 'cumilla' | 'jashore' | 'chattogram' | 'barishal' | 'sylhet' | 'dinajpur' | 'mymensingh' | 'all' | 'madrasah' | 'technical';

/** database-এর qas_board নিয়মের সাথে মিল রাখতে হবে */
export const BOARDS: { id: Board; name: string; also: string[] }[] = [
  { id: 'dhaka', name: 'ঢাকা', also: ['ঢা', 'ঢাবো'] },
  { id: 'rajshahi', name: 'রাজশাহী', also: ['রা', 'রাবো', 'রাজশাহি'] },
  { id: 'cumilla', name: 'কুমিল্লা', also: ['কু', 'কুবো', 'comilla'] },
  { id: 'jashore', name: 'যশোর', also: ['য', 'যবো', 'যশোহর', 'jessore'] },
  { id: 'chattogram', name: 'চট্টগ্রাম', also: ['চ', 'চবো', 'চট্রগ্রাম', 'chittagong', 'ctg'] },
  { id: 'barishal', name: 'বরিশাল', also: ['ব', 'ববো', 'barisal'] },
  { id: 'sylhet', name: 'সিলেট', also: ['সি', 'সিবো'] },
  { id: 'dinajpur', name: 'দিনাজপুর', also: ['দি', 'দিবো'] },
  { id: 'mymensingh', name: 'ময়মনসিংহ', also: ['ম', 'মবো', 'ময়মনসিংহ', 'mymenshingh'] },
  { id: 'all', name: 'সকল বোর্ড', also: ['সকল', 'সব', 'সম্মিলিত', 'all boards', 'combined'] },
  { id: 'madrasah', name: 'মাদ্রাসা', also: ['মাদরাসা', 'madrasa', 'madrasha'] },
  { id: 'technical', name: 'কারিগরি', also: ['technical board', 'tec'] },
];

export const boardName = (id: string | null | undefined) => (id ? (BOARDS.find((b) => b.id === id)?.name ?? id) : '');

/** সৃজনশীলের চার অংশ */
export const PARTS = [
  { mark: 'ক', name: 'জ্ঞানমূলক', score: 1 },
  { mark: 'খ', name: 'অনুধাবন', score: 2 },
  { mark: 'গ', name: 'প্রয়োগ', score: 3 },
  { mark: 'ঘ', name: 'উচ্চতর দক্ষতা', score: 4 },
] as const;

/** বহুনির্বাচনির চার অপশন */
export const OPTION_MARKS = ['ক', 'খ', 'গ', 'ঘ'] as const;

const BN = '০১২৩৪৫৬৭৮৯';

/** বাংলা অঙ্ক ইংরেজিতে */
export const toAscii = (s: string) => s.replace(/[০-৯]/g, (d) => String(BN.indexOf(d)));

/** ইংরেজি অঙ্ক বাংলায় */
export const bnDigits = (n: number | string) => String(n).replace(/\d/g, (d) => BN[Number(d)]);

/** বাংলা বা ইংরেজি অঙ্ক, দুটোই চলে; সংখ্যা না হলে NaN */
export function parseNo(raw: string): number {
  const ascii = toAscii(raw.trim());
  return /^\d+$/.test(ascii) ? Number(ascii) : NaN;
}

const clean = (s: string) =>
  s
    .normalize('NFC')
    .toLowerCase()
    .replace(/বোর্ড|board|শিক্ষা/g, '')
    .replace(/[.\s'’,()-]/g, '');

/** "ঢাকা", "ঢা.বো.", "Dhaka Board", "chittagong" ... সব চেনে; না চিনলে undefined */
export function findBoard(raw: string): Board | undefined {
  const key = clean(raw);
  if (!key) return undefined;
  return BOARDS.find((b) => [b.id, b.name, ...b.also].some((n) => clean(n) === key))?.id;
}

/** "২০২৩", "2023", "'২৩", "23" → 2023; না পারলে NaN */
export function parseYear(raw: string): number {
  const digits = toAscii(raw).replace(/[^\d]/g, '');
  if (digits.length === 4) return Number(digits);
  if (digits.length === 2) {
    const n = Number(digits);
    return n <= 50 ? 2000 + n : 1900 + n;
  }
  return NaN;
}

export const yearOk = (y: number) => Number.isInteger(y) && y >= 1990 && y <= 2100;

/** বিজয়ের পুরোনো (ANSI) লেখা: বাংলা অক্ষর নেই, অথচ ‡ † © ¨ এর মতো চিহ্ন আছে। ইউনিকোডে না লিখলে অ্যাপে উল্টাপাল্টা দেখায়। */
export function looksLikeBijoy(s: string): boolean {
  return s.length >= 4 && !/[\u0980-\u09FF]/.test(s) && /[A-Za-z]/.test(s) && /[‡†ˆ©¨Š]/.test(s);
}
