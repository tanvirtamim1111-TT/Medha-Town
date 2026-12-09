import { createClient, type PostgrestError } from '@supabase/supabase-js';

import type { Chapter, Deck, Draft, Level, Me, Member, Qa, Review, Role, StatRow, Store, Table, TeamStat, TrashItem } from './types';
import { kindName, levelName, subjectName } from './types';

// আসল Supabase-এর সাথে কাজ। নিয়ম (কে কী পারে) database-এই বসানো, এখানে শুধু ডাকা হয়।

export function bnError(e: { message: string; code?: string }): string {
  const m = e.message ?? '';
  if (e.code === '42501' || /row-level security|permission denied/i.test(m)) return 'এই কাজের অনুমতি আপনার নেই।';
  if (e.code === '23505') return 'এই নম্বরে আগেই একটা আছে। অন্য নম্বর দিন।';
  if (e.code === '23514') return 'কিছু ঘর খালি বা ভুল আছে।';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'ইন্টারনেট সংযোগ পাওয়া যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।';
  if (/Invalid login credentials/i.test(m)) return 'ইমেইল বা পাসওয়ার্ড ভুল।';
  if (/Email not confirmed/i.test(m)) return 'ইমেইলটা এখনো নিশ্চিত করা হয়নি।';
  if (/exceeded the maximum allowed size|Payload too large/i.test(m)) return 'ছবিটা অনেক বড়। একটু ছোট করে দিন।';
  if (/mime type .* is not supported/i.test(m)) return 'শুধু jpg, png বা webp ছবি দেওয়া যায়।';
  if (/শুধু দলের সদস্যরা/.test(m)) return 'শুধু দলের সদস্যরা দেখতে পারেন।';
  return m || 'কিছু একটা ভুল হয়েছে।';
}

function check(error: PostgrestError | { message: string; code?: string } | null) {
  if (error) throw new Error(bnError(error));
}

const firstLine = (s: string) => s.split('\n')[0].slice(0, 80);
const BUCKET = 'content';

export function supabaseStore(url: string, key: string): Store {
  const sb = createClient(url, key);

  async function role(): Promise<Me['role']> {
    const { data, error } = await sb.rpc('my_role');
    check(error);
    return data as Me['role'];
  }

  return {
    demo: false,

    async me() {
      const { data } = await sb.auth.getSession();
      if (!data.session) return null;
      return { id: data.session.user.id, email: data.session.user.email ?? '', role: await role() };
    },

    async signIn(email, password) {
      const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
      check(error);
      return { id: data.user?.id ?? '', email: data.user?.email ?? email, role: await role() };
    },

    async signOut() {
      await sb.auth.signOut();
    },

    async chapters(level, subject) {
      const { data, error } = await sb.from('chapters').select('*').eq('level', level).eq('subject_id', subject).is('deleted_at', null).order('no');
      check(error);
      return data as Chapter[];
    },

    async qas(chapterId) {
      const { data, error } = await sb.from('qas').select('*').eq('chapter_id', chapterId).is('deleted_at', null).order('kind').order('no');
      check(error);
      return data as Qa[];
    },

    async decks(level, subject) {
      const { data, error } = await sb.from('decks').select('*').eq('level', level).eq('subject_id', subject).is('deleted_at', null).order('no');
      check(error);
      return data as Deck[];
    },

    async counts(level: Level) {
      const out: Record<string, number> = {};
      for (const table of ['chapters', 'decks'] as const) {
        const { data, error } = await sb.from(table).select('subject_id').eq('level', level).is('deleted_at', null);
        check(error);
        for (const r of data as { subject_id: string }[]) out[r.subject_id] = (out[r.subject_id] ?? 0) + 1;
      }
      return out;
    },

    async create<T extends Table>(table: T, row: Draft<T>) {
      const { error } = await sb.from(table).insert(row as never);
      check(error);
    },

    async update<T extends Table>(table: T, id: string, patch: Partial<Draft<T>>) {
      const { error } = await sb.from(table).update(patch as never).eq('id', id);
      check(error);
    },

    async createMany<T extends Table>(table: T, rows: Draft<T>[]) {
      if (!rows.length) return;
      // একটা অনুরোধেই সব যায়, তাই একটাও ভুল হলে কোনোটাই বসে না
      const { error } = await sb.from(table).insert(rows as never);
      check(error);
    },

    async trash(table, id) {
      const { error } = await sb.from(table).update({ deleted_at: new Date().toISOString() }).eq('id', id);
      check(error);
    },

    async restore(table, id) {
      const { error } = await sb.from(table).update({ deleted_at: null }).eq('id', id);
      check(error);
    },

    async purge(table, id) {
      const { data, error } = await sb.from(table).delete().eq('id', id).select('id');
      check(error);
      if (!data?.length) throw new Error('চিরতরে মোছার অনুমতি শুধু মালিকের।');
    },

    async trashed() {
      const items: TrashItem[] = [];
      const ch = await sb.from('chapters').select('id, level, subject_id, no, title, deleted_at').not('deleted_at', 'is', null);
      check(ch.error);
      for (const c of ch.data ?? [])
        items.push({ table: 'chapters', id: c.id, label: `অধ্যায় ${c.no}: ${c.title}`, where: `${levelName(c.level)} · ${subjectName(c.subject_id)}`, deleted_at: c.deleted_at });
      const qa = await sb.from('qas').select('id, no, kind, q, deleted_at, chapter:chapters(level, subject_id, no, title)').not('deleted_at', 'is', null);
      check(qa.error);
      for (const q of (qa.data ?? []) as unknown as { id: string; no: number; kind: string; q: string; deleted_at: string; chapter: { level: string; subject_id: string; no: number } | null }[])
        items.push({
          table: 'qas',
          id: q.id,
          label: `${kindName(q.kind)} ${q.no}: ${firstLine(q.q) || '(ছবি)'}`,
          where: q.chapter ? `${levelName(q.chapter.level)} · ${subjectName(q.chapter.subject_id)} · অধ্যায় ${q.chapter.no}` : '',
          deleted_at: q.deleted_at,
        });
      const dk = await sb.from('decks').select('id, level, subject_id, no, title, deleted_at').not('deleted_at', 'is', null);
      check(dk.error);
      for (const d of dk.data ?? [])
        items.push({ table: 'decks', id: d.id, label: `পাঠ ${d.no}: ${d.title}`, where: `${levelName(d.level)} · ${subjectName(d.subject_id)}`, deleted_at: d.deleted_at });
      return items.sort((a, b) => b.deleted_at.localeCompare(a.deleted_at));
    },

    async review(state) {
      let qs = sb.from('qas').select('*, chapter:chapters!inner(*)').eq('verified', false).is('deleted_at', null).is('chapter.deleted_at', null);
      qs = state === 'waiting' ? qs.is('review_note', null) : qs.not('review_note', 'is', null);
      const qa = await qs.order('updated_at').limit(300);
      check(qa.error);
      let ds = sb.from('decks').select('*').eq('verified', false).is('deleted_at', null);
      ds = state === 'waiting' ? ds.is('review_note', null) : ds.not('review_note', 'is', null);
      const dk = await ds.order('updated_at').limit(100);
      check(dk.error);
      const out: Review = { qas: [], decks: (dk.data ?? []) as Deck[] };
      for (const row of (qa.data ?? []) as (Qa & { chapter: Chapter })[]) {
        const { chapter, ...q } = row;
        out.qas.push({ qa: q, chapter });
      }
      return out;
    },

    async stats() {
      const { data, error } = await sb.rpc('content_stats');
      check(error);
      return (data ?? []) as StatRow[];
    },

    async teamStats() {
      const { data, error } = await sb.rpc('team_stats');
      check(error);
      return (data ?? []) as TeamStat[];
    },

    async uploadImage(file, folder) {
      const ext = file.type === 'image/webp' ? 'webp' : file.type === 'image/png' ? 'png' : 'jpg';
      const path = `${folder.replace(/[^a-z0-9-]/gi, '-')}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const { error } = await sb.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false, cacheControl: '31536000' });
      check(error);
      return path;
    },

    imageUrl(path) {
      return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    },

    async team() {
      const { data, error } = await sb.from('admins').select('user_id, email, role, created_at').order('created_at');
      check(error);
      return data as Member[];
    },

    async addMember(email: string, memberRole: Role) {
      const { error } = await sb.rpc('add_team_member', { member_email: email, member_role: memberRole });
      check(error);
    },

    async removeMember(userId) {
      const { error } = await sb.rpc('remove_team_member', { member: userId });
      check(error);
    },
  };
}
