#!/usr/bin/env node
// setup.sql বানায়: schema.sql-এর টেবিল আর নিয়ম, সাথে অ্যাপে এখন যে আসল কন্টেন্ট আছে।
// Supabase-এ শুধু setup.sql চালালেই হয়। আবার চালালে আগের কিছু বদলায় না, নতুনগুলো যোগ হয়।
//
// ব্যবহার: node supabase/make-setup.mjs

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const schema = readFileSync(join(HERE, 'schema.sql'), 'utf8');
const content = JSON.parse(readFileSync(join(HERE, '../mobile/src/content/data/imported.json'), 'utf8'));

const text = (s) => `'${String(s).replace(/'/g, "''")}'`;
const lastNo = (id) => Number(id.split('-').pop()) || 1;

const lines = [];
for (const c of content.chapters) {
  lines.push(
    `insert into public.chapters (id, subject_id, level, no, title) values (${[c.id, c.subjectId, c.level].map(text).join(', ')}, ${c.no}, ${text(c.title)}) on conflict (id) do nothing;`,
  );
}
for (const q of content.qas) {
  lines.push(
    `insert into public.qas (id, chapter_id, no, kind, q, a, verified) values (${text(q.id)}, ${text(q.chapterId)}, ${q.no}, ${text(q.kind)}, ${text(q.q)}, ${text(q.a)}, true) on conflict (id) do nothing;`,
  );
}
for (const d of content.decks ?? []) {
  lines.push(
    `insert into public.decks (id, subject_id, level, no, title, title_en, cards, verified) values (${[d.id, d.subjectId, d.level].map(text).join(', ')}, ${lastNo(d.id)}, ${text(d.title)}, ${text(d.titleEn ?? '')}, ${text(JSON.stringify(d.cards))}::jsonb, true) on conflict (id) do nothing;`,
  );
}

const out = `-- এই ফাইলটা বানানো হয় supabase/make-setup.mjs দিয়ে। হাতে বদলাবেন না; schema.sql বদলে আবার বানান।
-- Supabase → SQL Editor → New query → পুরোটা paste → Run

${schema}
-- ৬. অ্যাপে এখন যে আসল কন্টেন্ট আছে -----------------------------------------------

${lines.join('\n')}
`;
writeFileSync(join(HERE, 'setup.sql'), out);
console.log(`setup.sql: ${content.chapters.length} অধ্যায়, ${content.qas.length} উত্তর, ${(content.decks ?? []).length} পাঠ`);
