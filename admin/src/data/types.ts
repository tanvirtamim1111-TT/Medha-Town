import subjectList from '../../../mobile/src/content/data/subjects.json';
import type { Board, Kind } from './fields';

export * from './fields';

// প্যানেলের তথ্যের আকার, database-এর কলামের নাম মেনে।

export type Level = 'nursery' | 'kg' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9-10';

export const LEVELS: { id: Level; name: string }[] = [
  { id: 'nursery', name: 'নার্সারি' },
  { id: 'kg', name: 'কেজি' },
  { id: '1', name: 'প্রথম' },
  { id: '2', name: 'দ্বিতীয়' },
  { id: '3', name: 'তৃতীয়' },
  { id: '4', name: 'চতুর্থ' },
  { id: '5', name: 'পঞ্চম' },
  { id: '6', name: 'ষষ্ঠ' },
  { id: '7', name: 'সপ্তম' },
  { id: '8', name: 'অষ্টম' },
  { id: '9-10', name: 'নবম-দশম' },
];

export const levelName = (id: string) => LEVELS.find((l) => l.id === id)?.name ?? id;

export type Subject = { id: string; name: string; nameEn: string; levels: string[]; kidCards?: boolean };

export const SUBJECTS = subjectList as Subject[];

export const subjectsFor = (level: Level) => SUBJECTS.filter((s) => s.levels.includes(level));
export const subjectName = (id: string) => SUBJECTS.find((s) => s.id === id)?.name ?? id;

/** সময় আর কে বানালেন, এগুলো database নিজে বসায় */
type Stamped = { deleted_at: string | null; updated_at: string; created_at?: string; created_by?: string | null };

export type Chapter = Stamped & { id: string; subject_id: string; level: Level; no: number; title: string };

/** সৃজনশীলের একটা অংশ (ক, খ, গ, ঘ) */
export type Part = { q: string; a: string };

/**
 * একটা প্রশ্ন। ধরন অনুযায়ী আকার:
 * - অনুশীলনী, সংক্ষিপ্ত: q প্রশ্ন, a উত্তর
 * - সৃজনশীল: q উদ্দীপক, parts চারটা অংশ, a ফাঁকা
 * - বহুনির্বাচনি: q প্রশ্ন, options চারটা, correct ০-৩, a ব্যাখ্যা (ঐচ্ছিক)
 * ছবি থাকলে q_image / a_image-এ storage-এর ঠিকানা।
 */
export type Qa = Stamped & {
  id: string;
  chapter_id: string;
  no: number;
  kind: Kind;
  q: string;
  a: string;
  q_image: string | null;
  a_image: string | null;
  parts: Part[] | null;
  options: string[] | null;
  correct: number | null;
  board: Board | null;
  year: number | null;
  verified: boolean;
  /** মালিক ফেরত পাঠালে কেন, সেই কথা */
  review_note: string | null;
};

export type Card = { big: string; word: string; en?: string; picture: string };

export type Deck = Stamped & {
  id: string;
  subject_id: string;
  level: Level;
  no: number;
  title: string;
  title_en: string;
  cards: Card[];
  verified: boolean;
  review_note?: string | null;
};

export type Table = 'chapters' | 'qas' | 'decks';
export type Rows = { chapters: Chapter; qas: Qa; decks: Deck };
/** নতুন বানাতে বা বদলাতে যা পাঠানো হয় (সময়ের ঘরগুলো database নিজে বসায়) */
export type Draft<T extends Table> = Omit<Rows[T], 'deleted_at' | 'updated_at' | 'created_at' | 'created_by'>;

export type Role = 'owner' | 'editor';
export type Me = { id: string; email: string; role: Role | 'none' };
export type Member = { user_id: string; email: string; role: Role; created_at: string };

export type TrashItem = { table: Table; id: string; label: string; where: string; deleted_at: string };

/** যাচাইয়ের সারি: অপেক্ষায় (waiting) বা মালিক ফেরত পাঠিয়েছেন (returned) */
export type ReviewState = 'waiting' | 'returned';
export type Review = { qas: { qa: Qa; chapter: Chapter }[]; decks: Deck[] };

/** শ্রেণি আর বিষয় অনুযায়ী কতটা কাজ হলো */
export type StatRow = {
  level: Level;
  subject_id: string;
  chapters: number;
  lessons: number;
  lessons_verified: number;
  questions: number;
  verified: number;
  returned: number;
  exercise: number;
  short: number;
  creative: number;
  mcq: number;
};

/** কে কতটা প্রশ্ন তুললেন */
export type TeamStat = { user_id: string; email: string; role: Role; today: number; week: number; total: number; verified: number; returned: number };

export interface Store {
  /** নমুনা মোড: সব কিছু শুধু এই ব্রাউজারে */
  demo: boolean;
  me(): Promise<Me | null>;
  signIn(email: string, password: string): Promise<Me>;
  signOut(): Promise<void>;

  chapters(level: Level, subject: string): Promise<Chapter[]>;
  qas(chapterId: string): Promise<Qa[]>;
  decks(level: Level, subject: string): Promise<Deck[]>;
  /** বিষয় অনুযায়ী কয়টা অধ্যায় বা পাঠ আছে */
  counts(level: Level): Promise<Record<string, number>>;

  create<T extends Table>(table: T, row: Draft<T>): Promise<void>;
  update<T extends Table>(table: T, id: string, patch: Partial<Draft<T>>): Promise<void>;
  trash(table: Table, id: string): Promise<void>;
  restore(table: Table, id: string): Promise<void>;
  purge(table: Table, id: string): Promise<void>;
  trashed(): Promise<TrashItem[]>;
  /** একসাথে অনেকগুলো (Excel থেকে বসানো): হয় সবগুলো যায়, নয়তো একটাও না */
  createMany<T extends Table>(table: T, rows: Draft<T>[]): Promise<void>;

  review(state: ReviewState): Promise<Review>;
  stats(): Promise<StatRow[]>;
  teamStats(): Promise<TeamStat[]>;
  /** ছবি তুলে storage-এর ঠিকানা ফেরত দেয় */
  uploadImage(file: Blob, folder: string): Promise<string>;
  imageUrl(path: string): string;

  team(): Promise<Member[]>;
  addMember(email: string, role: Role): Promise<void>;
  removeMember(userId: string): Promise<void>;
}

/** নতুন কিছুর id: পড়ে বোঝা যায়, আবার আগেরটার সাথে মিলে যায় না */
export function newId(...parts: (string | number)[]): string {
  return [...parts, Math.random().toString(36).slice(2, 7)].join('-');
}
