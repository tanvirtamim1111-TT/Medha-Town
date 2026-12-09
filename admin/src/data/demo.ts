import imported from '../../../mobile/src/content/data/imported.json';

import type { Card, Chapter, Deck, Draft, Level, Member, Qa, Review, Role, StatRow, Store, Table, TeamStat, TrashItem } from './types';
import { kindName, levelName, subjectName } from './types';

// নমুনা মোড: Supabase-এর চাবি বসানোর আগে প্যানেলটা চালিয়ে দেখার জন্য।
// সব কিছু শুধু এই ব্রাউজারে থাকে; ছাত্রদের অ্যাপে কিছু যায় না।
// নিয়মগুলো আসল database-এর মতোই: একই নম্বর দুবার না, মুছলে ট্র্যাশে, ট্র্যাশ থেকে ফেরত।

const KEY = 'medha-admin-demo/v1';
type Data = { chapters: Chapter[]; qas: Qa[]; decks: Deck[]; team: Member[] };

const now = () => new Date().toISOString();
const ME = 'demo';

/** নতুন ঘরগুলো ছাড়া পুরোনো নমুনা প্রশ্ন */
const blankQa = { q_image: null, a_image: null, parts: null, options: null, correct: null, board: null, year: null, review_note: null } as const;

function seed(): Data {
  const t = now();
  const src = imported as { decks?: { id: string; subjectId: string; level: Level; title: string; titleEn?: string; cards: Card[] }[] };
  const decks: Deck[] = (src.decks ?? []).map((d) => ({
    id: d.id,
    subject_id: d.subjectId,
    level: d.level,
    no: Number(d.id.split('-').pop()) || 1,
    title: d.title,
    title_en: d.titleEn ?? '',
    cards: d.cards,
    verified: true,
    deleted_at: null,
    updated_at: t,
  }));
  const chapters: Chapter[] = [{ id: 'demo-5-bangla-1', subject_id: 'bangla', level: '5', no: 1, title: 'নমুনা অধ্যায়', deleted_at: null, updated_at: t, created_by: ME }];
  const base = { ...blankQa, chapter_id: 'demo-5-bangla-1', deleted_at: null, updated_at: t, created_at: t, created_by: ME };
  const qas: Qa[] = [
    { ...base, id: 'demo-5-bangla-1-s1', no: 1, kind: 'short', q: 'এটা একটা নমুনা প্রশ্ন। বদলে বা মুছে দেখুন।', a: 'এটা নমুনা উত্তর।', verified: true },
    {
      ...base,
      id: 'demo-5-bangla-1-e1',
      no: 1,
      kind: 'exercise',
      q: 'এই প্রশ্নটা এখনো যাচাই হয়নি, তাই অ্যাপে যাবে না।',
      a: 'মালিক "যাচাই" পাতা থেকে ঠিক আছে বললে অ্যাপে যাবে।',
      verified: false,
    },
    {
      ...base,
      id: 'demo-5-bangla-1-c1',
      no: 1,
      kind: 'creative',
      q: 'রফিক প্রতিদিন সকালে বাগানে গাছে পানি দেয়। একদিন সে দেখল, যে গাছগুলো রোদে থাকে সেগুলো বেশি সবুজ।',
      a: '',
      parts: [
        { q: 'সালোকসংশ্লেষণ কী?', a: 'সূর্যের আলোর সাহায্যে সবুজ উদ্ভিদের খাদ্য তৈরির প্রক্রিয়াকে সালোকসংশ্লেষণ বলে।' },
        { q: 'গাছের পাতা সবুজ হয় কেন?', a: 'পাতায় ক্লোরোফিল থাকে, তাই পাতা সবুজ দেখায়।' },
        { q: 'রোদে থাকা গাছ বেশি সবুজ কেন, ব্যাখ্যা করো।', a: 'রোদে বেশি আলো পায়, তাই বেশি ক্লোরোফিল তৈরি হয় ও খাদ্য তৈরি বাড়ে।' },
        { q: 'রফিকের পর্যবেক্ষণ থেকে আমরা কী শিখতে পারি? মতামত দাও।', a: 'গাছের বৃদ্ধির জন্য আলো, পানি দুটোই দরকার; তাই গাছ রোদে লাগানো উচিত।' },
      ],
      verified: true,
    },
    {
      ...base,
      id: 'demo-5-bangla-1-m1',
      no: 1,
      kind: 'mcq',
      q: 'বাংলাদেশের জাতীয় ফুল কোনটি?',
      a: 'শাপলা আমাদের জাতীয় ফুল।',
      options: ['গোলাপ', 'শাপলা', 'জবা', 'বেলি'],
      correct: 1,
      board: 'dhaka',
      year: 2023,
      verified: false,
    },
  ];
  return { chapters, qas, decks, team: [{ user_id: ME, email: 'আপনি (নমুনা)', role: 'owner', created_at: t }] };
}

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw) as Data;
      // আগের সংস্করণে রাখা প্রশ্নে নতুন ঘরগুলো ছিল না
      data.qas = data.qas.map((q) => ({ ...blankQa, ...q }));
      return data;
    }
  } catch {
    // ব্রাউজারে রাখা না গেলে নতুন করে শুরু
  }
  return seed();
}

const pause = () => new Promise((r) => setTimeout(r, 120));
const firstLine = (s: string) => s.split('\n')[0].slice(0, 80);

export function demoStore(): Store {
  let data = load();
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // শুধু এই পাতায় থাকবে
    }
  };
  const rows = <T extends Table>(table: T) => data[table] as unknown as (Draft<T> & { deleted_at: string | null; updated_at: string })[];

  /** একই জায়গায় একই নম্বরের চালু কিছু আছে কিনা (database-এর unique নিয়মের মতো) */
  function clash(table: Table, row: Record<string, unknown>, id: string): boolean {
    const same = (r: Record<string, unknown>) =>
      table === 'qas' ? r.chapter_id === row.chapter_id && r.kind === row.kind : r.level === row.level && r.subject_id === row.subject_id;
    return (data[table] as unknown as Record<string, unknown>[]).some((r) => r.id !== id && r.deleted_at === null && same(r) && r.no === row.no);
  }
  const DUP = 'এই নম্বরে আগেই একটা আছে। অন্য নম্বর দিন।';
  const sameSpot = (table: Table, a: Record<string, unknown>, b: Record<string, unknown>) =>
    a.no === b.no && (table === 'qas' ? a.chapter_id === b.chapter_id && a.kind === b.kind : a.level === b.level && a.subject_id === b.subject_id);

  return {
    demo: true,
    async me() {
      return { id: ME, email: 'নমুনা মোড', role: 'owner' };
    },
    async signIn() {
      return { id: ME, email: 'নমুনা মোড', role: 'owner' };
    },
    async signOut() {
      data = seed();
      save();
    },

    async chapters(level, subject) {
      await pause();
      return data.chapters.filter((c) => c.level === level && c.subject_id === subject && !c.deleted_at).sort((a, b) => a.no - b.no);
    },
    async qas(chapterId) {
      await pause();
      return data.qas.filter((q) => q.chapter_id === chapterId && !q.deleted_at).sort((a, b) => a.no - b.no);
    },
    async decks(level, subject) {
      await pause();
      return data.decks.filter((d) => d.level === level && d.subject_id === subject && !d.deleted_at).sort((a, b) => a.no - b.no);
    },
    async counts(level) {
      const out: Record<string, number> = {};
      for (const r of [...data.chapters, ...data.decks]) if (r.level === level && !r.deleted_at) out[r.subject_id] = (out[r.subject_id] ?? 0) + 1;
      return out;
    },

    async create(table, row) {
      await pause();
      if (clash(table, row as Record<string, unknown>, row.id)) throw new Error(DUP);
      rows(table).push({ ...row, deleted_at: null, updated_at: now(), created_at: now(), created_by: ME });
      save();
    },
    async createMany(table, list) {
      await pause();
      const seen: Record<string, unknown>[] = [];
      for (const row of list) {
        const r = row as unknown as Record<string, unknown>;
        if (clash(table, r, row.id) || seen.some((x) => sameSpot(table, x, r))) throw new Error(DUP);
        seen.push(r);
      }
      const t = now();
      for (const row of list) rows(table).push({ ...row, deleted_at: null, updated_at: t, created_at: t, created_by: ME });
      save();
    },
    async update(table, id, patch) {
      await pause();
      const list = rows(table);
      const i = list.findIndex((r) => r.id === id);
      if (i < 0) throw new Error('খুঁজে পাওয়া যায়নি।');
      const next = { ...list[i], ...patch, updated_at: now() };
      if (!next.deleted_at && clash(table, next as Record<string, unknown>, id)) throw new Error(DUP);
      list[i] = next;
      save();
    },
    async trash(table, id) {
      await pause();
      const r = rows(table).find((x) => x.id === id);
      if (r) r.deleted_at = now();
      save();
    },
    async restore(table, id) {
      const r = rows(table).find((x) => x.id === id);
      if (!r) return;
      if (clash(table, r as Record<string, unknown>, id)) throw new Error(DUP);
      r.deleted_at = null;
      save();
    },
    async purge(table, id) {
      await pause();
      if (table === 'chapters') data.qas = data.qas.filter((q) => q.chapter_id !== id);
      (data[table] as { id: string }[]).splice(
        (data[table] as { id: string }[]).findIndex((r) => r.id === id),
        1,
      );
      save();
    },
    async trashed() {
      await pause();
      const items: TrashItem[] = [];
      for (const c of data.chapters)
        if (c.deleted_at)
          items.push({ table: 'chapters', id: c.id, label: `অধ্যায় ${c.no}: ${c.title}`, where: `${levelName(c.level)} · ${subjectName(c.subject_id)}`, deleted_at: c.deleted_at });
      for (const q of data.qas)
        if (q.deleted_at) {
          const c = data.chapters.find((x) => x.id === q.chapter_id);
          items.push({
            table: 'qas',
            id: q.id,
            label: `${kindName(q.kind)} ${q.no}: ${firstLine(q.q) || '(ছবি)'}`,
            where: c ? `${levelName(c.level)} · ${subjectName(c.subject_id)} · অধ্যায় ${c.no}` : '',
            deleted_at: q.deleted_at,
          });
        }
      for (const d of data.decks)
        if (d.deleted_at)
          items.push({ table: 'decks', id: d.id, label: `পাঠ ${d.no}: ${d.title}`, where: `${levelName(d.level)} · ${subjectName(d.subject_id)}`, deleted_at: d.deleted_at });
      return items.sort((a, b) => b.deleted_at.localeCompare(a.deleted_at));
    },

    async review(state) {
      await pause();
      const wanted = (r: { verified: boolean; deleted_at: string | null; review_note?: string | null }) =>
        !r.verified && !r.deleted_at && (state === 'waiting' ? !r.review_note : !!r.review_note);
      const out: Review = { qas: [], decks: data.decks.filter(wanted) };
      for (const qa of data.qas) {
        const chapter = data.chapters.find((c) => c.id === qa.chapter_id && !c.deleted_at);
        if (chapter && wanted(qa)) out.qas.push({ qa, chapter });
      }
      out.qas.sort((a, b) => a.qa.updated_at.localeCompare(b.qa.updated_at));
      return out;
    },
    async stats() {
      await pause();
      const out = new Map<string, StatRow>();
      const row = (level: Level, subject_id: string) => {
        const k = `${level}/${subject_id}`;
        if (!out.has(k))
          out.set(k, { level, subject_id, chapters: 0, lessons: 0, lessons_verified: 0, questions: 0, verified: 0, returned: 0, exercise: 0, short: 0, creative: 0, mcq: 0 });
        return out.get(k)!;
      };
      for (const c of data.chapters) if (!c.deleted_at) row(c.level, c.subject_id).chapters++;
      for (const d of data.decks)
        if (!d.deleted_at) {
          const r = row(d.level, d.subject_id);
          r.lessons++;
          if (d.verified) r.lessons_verified++;
        }
      for (const q of data.qas) {
        const c = data.chapters.find((x) => x.id === q.chapter_id);
        if (q.deleted_at || !c || c.deleted_at) continue;
        const r = row(c.level, c.subject_id);
        r.questions++;
        r[q.kind]++;
        if (q.verified) r.verified++;
        else if (q.review_note) r.returned++;
      }
      return [...out.values()];
    },
    async teamStats() {
      await pause();
      const today = new Date().toDateString();
      const week = Date.now() - 7 * 864e5;
      return data.team.map((m): TeamStat => {
        const mine = data.qas.filter((q) => !q.deleted_at && (q.created_by ?? ME) === m.user_id);
        return {
          user_id: m.user_id,
          email: m.email,
          role: m.role,
          today: mine.filter((q) => new Date(q.created_at ?? 0).toDateString() === today).length,
          week: mine.filter((q) => Date.parse(q.created_at ?? '') >= week).length,
          total: mine.length,
          verified: mine.filter((q) => q.verified).length,
          returned: mine.filter((q) => !q.verified && q.review_note).length,
        };
      });
    },
    async uploadImage(file) {
      await pause();
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('ছবিটা পড়া যায়নি।'));
        reader.readAsDataURL(file);
      });
    },
    imageUrl(path) {
      // নমুনা মোডে ছবি এই ব্রাউজারেই থাকে
      return path.startsWith('data:') ? path : '';
    },

    async team() {
      return data.team;
    },
    async addMember(email: string, role: Role) {
      await pause();
      const clean = email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(clean)) throw new Error('ইমেইলটা ঠিক নেই।');
      if (data.team.some((m) => m.email === clean)) throw new Error('ইনি আগেই দলে আছেন।');
      data.team.push({ user_id: `demo-${Date.now()}`, email: clean, role, created_at: now() });
      save();
    },
    async removeMember(userId) {
      if (userId === 'demo') throw new Error('নিজেকে সরানো যায় না');
      data.team = data.team.filter((m) => m.user_id !== userId);
      save();
    },
  };
}
