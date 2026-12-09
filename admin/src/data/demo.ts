import imported from '../../../mobile/src/content/data/imported.json';

import type { Card, Chapter, Deck, Draft, Level, Member, Qa, Role, Store, Table, TrashItem } from './types';
import { levelName, subjectName } from './types';

// নমুনা মোড: Supabase-এর চাবি বসানোর আগে প্যানেলটা চালিয়ে দেখার জন্য।
// সব কিছু শুধু এই ব্রাউজারে থাকে; ছাত্রদের অ্যাপে কিছু যায় না।
// নিয়মগুলো আসল database-এর মতোই: একই নম্বর দুবার না, মুছলে ট্র্যাশে, ট্র্যাশ থেকে ফেরত।

const KEY = 'medha-admin-demo/v1';
type Data = { chapters: Chapter[]; qas: Qa[]; decks: Deck[]; team: Member[] };

const now = () => new Date().toISOString();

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
  const chapters: Chapter[] = [{ id: 'demo-5-bangla-1', subject_id: 'bangla', level: '5', no: 1, title: 'নমুনা অধ্যায়', deleted_at: null, updated_at: t }];
  const qas: Qa[] = [
    {
      id: 'demo-5-bangla-1-1',
      chapter_id: 'demo-5-bangla-1',
      no: 1,
      kind: 'short',
      q: 'এটা একটা নমুনা প্রশ্ন। বদলে বা মুছে দেখুন।',
      a: 'এটা নমুনা উত্তর।',
      verified: true,
      deleted_at: null,
      updated_at: t,
    },
    {
      id: 'demo-5-bangla-1-2',
      chapter_id: 'demo-5-bangla-1',
      no: 2,
      kind: 'exercise',
      q: 'এই প্রশ্নটা এখনো যাচাই হয়নি, তাই অ্যাপে যাবে না।',
      a: 'শিক্ষক যাচাই করলে "যাচাই করা" চিহ্ন দিন।',
      verified: false,
      deleted_at: null,
      updated_at: t,
    },
  ];
  return { chapters, qas, decks, team: [{ user_id: 'demo', email: 'আপনি (নমুনা)', role: 'owner', created_at: t }] };
}

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Data;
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
      table === 'qas' ? r.chapter_id === row.chapter_id : r.level === row.level && r.subject_id === row.subject_id;
    return (data[table] as unknown as Record<string, unknown>[]).some((r) => r.id !== id && r.deleted_at === null && same(r) && r.no === row.no);
  }
  const DUP = 'এই নম্বরে আগেই একটা আছে। অন্য নম্বর দিন।';

  return {
    demo: true,
    async me() {
      return { email: 'নমুনা মোড', role: 'owner' };
    },
    async signIn() {
      return { email: 'নমুনা মোড', role: 'owner' };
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
      rows(table).push({ ...row, deleted_at: null, updated_at: now() });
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
            label: `প্রশ্ন ${q.no}: ${firstLine(q.q)}`,
            where: c ? `${levelName(c.level)} · ${subjectName(c.subject_id)} · অধ্যায় ${c.no}` : '',
            deleted_at: q.deleted_at,
          });
        }
      for (const d of data.decks)
        if (d.deleted_at)
          items.push({ table: 'decks', id: d.id, label: `পাঠ ${d.no}: ${d.title}`, where: `${levelName(d.level)} · ${subjectName(d.subject_id)}`, deleted_at: d.deleted_at });
      return items.sort((a, b) => b.deleted_at.localeCompare(a.deleted_at));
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
