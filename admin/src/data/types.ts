import subjectList from '../../../mobile/src/content/data/subjects.json';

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

export type Kind = 'exercise' | 'short' | 'creative' | 'mcq';

export const KINDS: { id: Kind; name: string }[] = [
  { id: 'exercise', name: 'অনুশীলনী' },
  { id: 'short', name: 'সংক্ষিপ্ত' },
  { id: 'creative', name: 'সৃজনশীল' },
  { id: 'mcq', name: 'বহুনির্বাচনি' },
];

export type Subject = { id: string; name: string; nameEn: string; levels: string[]; kidCards?: boolean };

export const SUBJECTS = subjectList as Subject[];

export const subjectsFor = (level: Level) => SUBJECTS.filter((s) => s.levels.includes(level));
export const subjectName = (id: string) => SUBJECTS.find((s) => s.id === id)?.name ?? id;

type Stamped = { deleted_at: string | null; updated_at: string };

export type Chapter = Stamped & { id: string; subject_id: string; level: Level; no: number; title: string };

export type Qa = Stamped & { id: string; chapter_id: string; no: number; kind: Kind; q: string; a: string; verified: boolean };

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
};

export type Table = 'chapters' | 'qas' | 'decks';
export type Rows = { chapters: Chapter; qas: Qa; decks: Deck };
/** নতুন বানাতে বা বদলাতে যা পাঠানো হয় (সময়ের ঘরগুলো database নিজে বসায়) */
export type Draft<T extends Table> = Omit<Rows[T], 'deleted_at' | 'updated_at'>;

export type Role = 'owner' | 'editor';
export type Me = { email: string; role: Role | 'none' };
export type Member = { user_id: string; email: string; role: Role; created_at: string };

export type TrashItem = { table: Table; id: string; label: string; where: string; deleted_at: string };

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

  team(): Promise<Member[]>;
  addMember(email: string, role: Role): Promise<void>;
  removeMember(userId: string): Promise<void>;
}

/** নতুন কিছুর id: পড়ে বোঝা যায়, আবার আগেরটার সাথে মিলে যায় না */
export function newId(...parts: (string | number)[]): string {
  return [...parts, Math.random().toString(36).slice(2, 7)].join('-');
}
