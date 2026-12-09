import type { BookLevel, GroupId } from '@/lib/classes';

export type Tone = 'green' | 'gold' | 'sky' | 'rose' | 'slate';

export type Subject = {
  id: string;
  name: string;
  nameEn: string;
  /** বইয়ের মলাটে ছোট করে লেখা */
  cover: string;
  coverEn: string;
  levels: BookLevel[];
  /** নবম-দশমে শুধু এই বিভাগগুলোর জন্য; না থাকলে সবার জন্য */
  groups?: GroupId[];
  tone: Tone;
  /** নার্সারি-কেজির ছবি-কার্ডের বিষয় */
  kidCards?: boolean;
};

export type Chapter = {
  id: string;
  subjectId: string;
  level: BookLevel;
  no: number;
  title: string;
  sample?: boolean;
};

export type QAKind = 'exercise' | 'short' | 'creative' | 'mcq';

export type QA = {
  id: string;
  chapterId: string;
  no: number;
  kind: QAKind;
  q: string;
  /** লাইন ভাঙতে \n */
  a: string;
  /** শিক্ষক যাচাই করেছেন */
  verified: boolean;
  /** উদাহরণ হিসেবে বানানো, আসল বই থেকে না */
  sample?: boolean;
  /** প্রশ্ন বা উদ্দীপকের ছবি, উত্তরের ছবি (পুরো ঠিকানা) */
  qImage?: string;
  aImage?: string;
  /** সৃজনশীলের চার অংশ (ক খ গ ঘ); a-তে তখন চারটা মিলিয়ে লেখা থাকে, খোঁজার জন্য */
  parts?: { q: string; a: string }[];
  /** বহুনির্বাচনির চার অপশন, সঠিকটার ক্রম (০-৩), আর ব্যাখ্যা; a-তে সঠিক উত্তর লেখা থাকে */
  options?: string[];
  correct?: number;
  explain?: string;
  /** বোর্ড পরীক্ষার প্রশ্ন হলে কোন বোর্ড, কোন সাল */
  board?: string;
  year?: number;
};

export type KidCard = {
  big: string;
  word: string;
  /** ইংরেজিতে: বাংলা শব্দের মানে, বা সংখ্যার নাম */
  en?: string;
  picture: string;
};

export type KidDeck = {
  id: string;
  subjectId: string;
  level: BookLevel;
  title: string;
  titleEn: string;
  cards: KidCard[];
};

export type ContentBundle = {
  chapters: Chapter[];
  qas: QA[];
  /** নার্সারি-কেজির পাঠ */
  decks?: KidDeck[];
};
