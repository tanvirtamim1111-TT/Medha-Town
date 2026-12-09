import AsyncStorage from '@react-native-async-storage/async-storage';

import type { BookLevel } from '@/lib/classes';

import type { Chapter, ContentBundle, KidCard, KidDeck, QA } from './types';

// প্যানেল থেকে বসানো কন্টেন্ট আসে Supabase থেকে। অ্যাপ শুধু পড়ে, আর পড়তে পায় শুধু যাচাই করা ও ট্র্যাশের বাইরের জিনিস
// (নিয়মটা database-এই বসানো, দেখুন supabase/schema.sql)।
//
// কখন কী দেখায়:
//   অ্যাপ খোলার সময়   ফোনে রাখা শেষ কপি; কপি না থাকলে অ্যাপের ভেতরের কন্টেন্ট
//   খোলার পর          পেছনে নতুন কপি নামিয়ে ফোনে রাখে; সেটা দেখায় পরের বার অ্যাপ খুললে
// এতে পড়ার মাঝখানে হঠাৎ পাতা বদলে যায় না, আর ইন্টারনেট ছাড়াও সব খোলে।

/** Supabase → Connect থেকে Project URL আর publishable key। ফাঁকা থাকলে সার্ভারে যাওয়াই হয় না। */
export const SERVER = {
  url: 'https://hkbfpdtbogmrommacqnx.supabase.co',
  key: 'sb_publishable_grA__haJrKQndo_9HgOZMQ_n-Si8RTR',
};

// v2: প্রশ্নে সৃজনশীলের অংশ, বহুনির্বাচনির অপশন আর ছবি এলো
const CACHE_KEY = 'medha-town/content-v2';
const PAGE = 1000;
/** অ্যাপ সামনে ফিরলে এর বেশি পুরোনো কপি হলে আবার আনে */
const STALE_MS = 60 * 60 * 1000;

const LEVELS: readonly string[] = ['nursery', 'kg', '1', '2', '3', '4', '5', '6', '7', '8', '9-10'];
const KINDS: readonly string[] = ['exercise', 'short', 'creative', 'mcq'];
const BOARDS: readonly string[] = [
  'dhaka',
  'rajshahi',
  'cumilla',
  'jashore',
  'chattogram',
  'barishal',
  'sylhet',
  'dinajpur',
  'mymensingh',
  'all',
  'madrasah',
  'technical',
];
const MARKS = ['ক', 'খ', 'গ', 'ঘ'];
const QA_COLUMNS = 'id,chapter_id,no,kind,q,a,q_image,a_image,parts,options,correct,board,year';

export type ServerRows = {
  chapters: { id: string; subject_id: string; level: string; no: number; title: string }[];
  qas: {
    id: string;
    chapter_id: string;
    no: number;
    kind: string;
    q: string;
    a: string;
    q_image?: unknown;
    a_image?: unknown;
    parts?: unknown;
    options?: unknown;
    correct?: unknown;
    board?: unknown;
    year?: unknown;
  }[];
  decks: { id: string; subject_id: string; level: string; no: number; title: string; title_en: string; cards: unknown }[];
};

const str = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const num = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v > 0;
const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

/** storage-এ রাখা ছবির পুরো ঠিকানা */
export function imageUrl(path: string): string {
  return `${SERVER.url.replace(/\/$/, '')}/storage/v1/object/public/content/${path.split('/').map(encodeURIComponent).join('/')}`;
}

/**
 * একটা প্রশ্নের সারি থেকে অ্যাপের আকার। ধরন অনুযায়ী যা লাগে তা না থাকলে বাদ।
 * সৃজনশীল আর বহুনির্বাচনিতেও a-তে পুরো উত্তরটা লেখা হয়, যাতে খোঁজা আর পড়া ধরায় কাজে লাগে।
 */
function toQa(q: ServerRows['qas'][number], known: Set<string>): QA | null {
  if (!str(q.id) || !known.has(q.chapter_id) || !num(q.no)) return null;
  const kind = (KINDS.includes(q.kind) ? q.kind : 'exercise') as QA['kind'];
  const qImage = str(q.q_image) ? imageUrl(q.q_image) : undefined;
  const aImage = str(q.a_image) ? imageUrl(q.a_image) : undefined;
  const stem = text(q.q);
  if (!stem && !qImage) return null;
  const year = typeof q.year === 'number' && Number.isInteger(q.year) && q.year >= 1990 && q.year <= 2100 ? q.year : undefined;
  const base = {
    id: q.id,
    chapterId: q.chapter_id,
    no: q.no,
    kind,
    q: stem,
    verified: true,
    ...(qImage ? { qImage } : {}),
    ...(aImage ? { aImage } : {}),
    ...(typeof q.board === 'string' && BOARDS.includes(q.board) ? { board: q.board } : {}),
    ...(year ? { year } : {}),
  };

  if (kind === 'creative') {
    if (!Array.isArray(q.parts) || q.parts.length !== 4) return null;
    const parts = (q.parts as unknown[]).map((p) => {
      const part = (p && typeof p === 'object' ? p : {}) as Record<string, unknown>;
      return { q: text(part.q), a: text(part.a) };
    });
    if (parts.some((p) => !p.q)) return null;
    return { ...base, parts, a: parts.map((p, i) => `${MARKS[i]}. ${p.q}${p.a ? `\n${p.a}` : ''}`).join('\n\n') };
  }

  if (kind === 'mcq') {
    if (!Array.isArray(q.options) || q.options.length !== 4 || !q.options.every(str)) return null;
    const options = (q.options as string[]).map((o) => o.trim());
    const correct = typeof q.correct === 'number' && [0, 1, 2, 3].includes(q.correct) ? q.correct : null;
    if (correct === null) return null;
    const explain = text(q.a);
    return {
      ...base,
      options,
      correct,
      ...(explain ? { explain } : {}),
      a: `${MARKS[correct]}) ${options[correct]}${explain ? `\n\n${explain}` : ''}`,
    };
  }

  const a = text(q.a);
  if (!a && !aImage) return null;
  return { ...base, a };
}

function toCard(raw: unknown): KidCard | null {
  if (!raw || typeof raw !== 'object') return null;
  const c = raw as Record<string, unknown>;
  if (!str(c.big) || !str(c.word) || !str(c.picture)) return null;
  return { big: c.big, word: c.word, picture: c.picture, ...(str(c.en) ? { en: c.en } : {}) };
}

/** database-এর সারি থেকে অ্যাপের আকার। ভাঙা সারি বাদ পড়ে, যাতে একটা ভুলে পুরো অ্যাপ না আটকায়। */
export function toBundle(rows: ServerRows): ContentBundle {
  const chapters: Chapter[] = rows.chapters
    .filter((c) => str(c.id) && str(c.subject_id) && LEVELS.includes(c.level) && num(c.no) && str(c.title))
    .map((c) => ({ id: c.id, subjectId: c.subject_id, level: c.level as BookLevel, no: c.no, title: c.title }));
  const known = new Set(chapters.map((c) => c.id));
  const qas: QA[] = rows.qas.map((q) => toQa(q, known)).filter((q): q is QA => q !== null);
  const decks: KidDeck[] = rows.decks
    .filter((d) => str(d.id) && str(d.subject_id) && LEVELS.includes(d.level) && num(d.no) && str(d.title) && Array.isArray(d.cards))
    .sort((a, b) => a.no - b.no)
    .map((d) => ({
      id: d.id,
      subjectId: d.subject_id,
      level: d.level as BookLevel,
      title: d.title,
      titleEn: str(d.title_en) ? d.title_en : d.title,
      cards: (d.cards as unknown[]).map(toCard).filter((c): c is KidCard => c !== null),
    }))
    .filter((d) => d.cards.length > 0);
  return { chapters, qas, decks };
}

type Fetch = (url: string, init: { headers: Record<string, string> }) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

/** একটা টেবিলের সব সারি, ১০০০টা করে পাতায় পাতায় */
export async function fetchAll<T>(table: string, select: string, get: Fetch = fetch): Promise<T[]> {
  const out: T[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const res = await get(`${SERVER.url.replace(/\/$/, '')}/rest/v1/${table}?select=${select}&order=id&limit=${PAGE}&offset=${offset}`, {
      headers: { apikey: SERVER.key, Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`${table}: ${res.status}`);
    const page = (await res.json()) as T[];
    out.push(...page);
    if (page.length < PAGE) return out;
  }
}

/** ফোনে রাখা শেষ কপি; সার্ভার বসানো না থাকলে বা কপি না থাকলে null */
export async function loadCachedContent(): Promise<ContentBundle | null> {
  if (!SERVER.url || !SERVER.key) return null;
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as { bundle?: ContentBundle };
    return saved.bundle && Array.isArray(saved.bundle.chapters) ? saved.bundle : null;
  } catch {
    return null;
  }
}

let lastTry = 0;

/** সার্ভার থেকে নতুন কপি এনে ফোনে রাখে। কিছু না হলে চুপচাপ ফিরে যায়; পরের বার আবার চেষ্টা। */
export async function refreshContent(get: Fetch = fetch): Promise<boolean> {
  if (!SERVER.url || !SERVER.key) return false;
  if (Date.now() - lastTry < STALE_MS && lastTry > 0) return false;
  lastTry = Date.now();
  try {
    const [chapters, qas, decks] = await Promise.all([
      fetchAll<ServerRows['chapters'][number]>('chapters', 'id,subject_id,level,no,title', get),
      fetchAll<ServerRows['qas'][number]>('qas', QA_COLUMNS, get),
      fetchAll<ServerRows['decks'][number]>('decks', 'id,subject_id,level,no,title,title_en,cards', get),
    ]);
    const bundle = toBundle({ chapters, qas, decks });
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ at: new Date().toISOString(), bundle }));
    return true;
  } catch {
    return false;
  }
}
