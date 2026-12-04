#!/usr/bin/env node
// শিক্ষকের যাচাই করা উত্তরের টেবিল (CSV) থেকে অ্যাপের উত্তর বানায়।
//
// ব্যবহার:
//   npm run import-content                 content-kit/csv/ ফোল্ডারের সব .csv পড়ে
//   node scripts/import-content.mjs a.csv  নির্দিষ্ট ফাইল
//   --check                                শুধু যাচাই করে, কিছু লেখে না
//
// শুধু যেসব সারির "যাচাই" কলামে "হ্যাঁ" লেখা, সেগুলোই অ্যাপে যায়।

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SUBJECTS = JSON.parse(readFileSync(join(ROOT, 'src/content/data/subjects.json'), 'utf8'));
const OUT = join(ROOT, 'src/content/data/imported.json');
const CSV_DIR = join(ROOT, 'content-kit/csv');

const COLUMNS = {
  level: 'শ্রেণি',
  subject: 'বিষয়',
  chapterNo: 'অধ্যায় নং',
  chapterTitle: 'অধ্যায়ের নাম',
  qNo: 'প্রশ্ন নং',
  kind: 'প্রশ্নের ধরন',
  q: 'প্রশ্ন',
  a: 'উত্তর',
  verified: 'যাচাই',
};

const BN = '০১২৩৪৫৬৭৮৯';
const ascii = (s) => s.replace(/[০-৯]/g, (d) => String(BN.indexOf(d)));
const clean = (s) => s.normalize('NFC').replace(/\s+/g, ' ').trim();

const LEVELS = {
  'নার্সারি': 'nursery', nursery: 'nursery',
  'কেজি': 'kg', kg: 'kg',
  'প্রথম': '1', '১ম': '1', '1': '1',
  'দ্বিতীয়': '2', '২য়': '2', '2': '2',
  'তৃতীয়': '3', '৩য়': '3', '3': '3',
  'চতুর্থ': '4', '৪র্থ': '4', '4': '4',
  'পঞ্চম': '5', '৫ম': '5', '5': '5',
  'ষষ্ঠ': '6', '৬ষ্ঠ': '6', '6': '6',
  'সপ্তম': '7', '৭ম': '7', '7': '7',
  'অষ্টম': '8', '৮ম': '8', '8': '8',
  'নবম-দশম': '9-10', '৯-১০': '9-10', '৯ম-১০ম': '9-10', '9-10': '9-10', 'নবম': '9-10', 'দশম': '9-10', '9': '9-10', '10': '9-10',
};

function parseLevel(raw) {
  const v = clean(raw)
    .replace(/\s*শ্রেণি$/, '')
    .replace(/\s*-\s*/g, '-')
    .replace(/^নবম\s+(ও\s+)?দশম$/, 'নবম-দশম');
  return LEVELS[v] ?? LEVELS[ascii(v)] ?? LEVELS[v.toLowerCase()] ?? null;
}

const KINDS = {
  'অনুশীলনী': 'exercise', 'সংক্ষিপ্ত': 'short', 'সংক্ষিপ্ত প্রশ্ন': 'short',
  'সৃজনশীল': 'creative', 'সৃজনশীল প্রশ্ন': 'creative', 'বহুনির্বাচনি': 'mcq', 'mcq': 'mcq',
};

/** RFC 4180 CSV: উদ্ধৃতিচিহ্নের ভেতরে কমা আর নতুন লাইন চলে */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const s = text.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c === '"' && s[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((f) => f.trim() !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f.trim() !== '')) rows.push(row);
  return rows;
}

function findSubject(raw) {
  const v = clean(raw);
  return SUBJECTS.find((s) => s.name === v || s.id === v.toLowerCase()) ?? null;
}

function toAnswer(raw) {
  return raw
    .replace(/<br\s*\/?>/gi, '\n')
    .split('\n')
    .map((l) => l.trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function importRows(files) {
  const chapters = new Map();
  const qas = new Map();
  const problems = [];
  let skippedUnverified = 0;

  for (const { name, text } of files) {
    const rows = parseCsv(text);
    if (rows.length === 0) { problems.push(`${name}: ফাইল খালি`); continue; }
    const header = rows[0].map(clean);
    const idx = {};
    for (const [key, col] of Object.entries(COLUMNS)) {
      idx[key] = header.indexOf(col);
      if (idx[key] === -1) problems.push(`${name}: "${col}" কলাম পাওয়া যায়নি`);
    }
    if (Object.values(idx).some((i) => i === -1)) continue;

    rows.slice(1).forEach((r, n) => {
      const at = `${name}, সারি ${n + 2}`;
      const get = (k) => (r[idx[k]] ?? '').trim();
      if (clean(get('verified')) !== 'হ্যাঁ') { skippedUnverified++; return; }

      const level = parseLevel(get('level'));
      const subject = findSubject(get('subject'));
      const chapterNo = Number(ascii(clean(get('chapterNo'))));
      const qNo = Number(ascii(clean(get('qNo'))));
      const kind = KINDS[clean(get('kind'))] ?? 'exercise';
      const q = clean(get('q'));
      const a = toAnswer(get('a'));

      if (!level) return problems.push(`${at}: শ্রেণি "${get('level')}" চেনা যায়নি`);
      if (!subject) return problems.push(`${at}: বিষয় "${get('subject')}" তালিকায় নেই`);
      if (!subject.levels.includes(level)) return problems.push(`${at}: ${subject.name} এই শ্রেণিতে নেই`);
      if (!Number.isInteger(chapterNo) || chapterNo < 1) return problems.push(`${at}: অধ্যায় নং ঠিক নেই`);
      if (!Number.isInteger(qNo) || qNo < 1) return problems.push(`${at}: প্রশ্ন নং ঠিক নেই`);
      if (!q || !a) return problems.push(`${at}: প্রশ্ন বা উত্তর খালি`);
      if (/\[সন্দেহ\]/.test(a)) return problems.push(`${at}: উত্তরে [সন্দেহ] লেখা আছে, শিক্ষককে আবার দেখতে বলুন`);

      const chapterId = `${level}-${subject.id}-${chapterNo}`;
      const title = clean(get('chapterTitle')) || `অধ্যায় ${chapterNo}`;
      const existing = chapters.get(chapterId);
      if (existing && existing.title !== title) return problems.push(`${at}: একই অধ্যায়ের দুই রকম নাম ("${existing.title}" আর "${title}")`);
      if (!existing) chapters.set(chapterId, { id: chapterId, subjectId: subject.id, level, no: chapterNo, title });

      const id = `${chapterId}-${qNo}`;
      if (qas.has(id)) return problems.push(`${at}: প্রশ্ন নং ${qNo} একই অধ্যায়ে দুইবার`);
      qas.set(id, { id, chapterId, no: qNo, kind, q, a, verified: true });
    });
  }

  return { bundle: { chapters: [...chapters.values()], qas: [...qas.values()] }, problems, skippedUnverified };
}

function main() {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  let paths = args.filter((a) => !a.startsWith('--'));
  if (paths.length === 0) {
    if (!existsSync(CSV_DIR)) {
      console.error(`content-kit/csv ফোল্ডার নেই। CSV ফাইলগুলো সেখানে রাখুন।`);
      process.exit(1);
    }
    paths = readdirSync(CSV_DIR).filter((f) => f.toLowerCase().endsWith('.csv')).map((f) => join(CSV_DIR, f));
  }
  if (paths.length === 0) {
    console.error('কোনো CSV ফাইল পাওয়া যায়নি।');
    process.exit(1);
  }

  const files = paths.map((p) => ({ name: p.split(/[\\/]/).pop(), text: readFileSync(p, 'utf8') }));
  const { bundle, problems, skippedUnverified } = importRows(files);

  console.log(`অধ্যায়: ${bundle.chapters.length}, যাচাই করা উত্তর: ${bundle.qas.length}, যাচাই বাকি তাই বাদ: ${skippedUnverified}`);
  if (problems.length) {
    console.log(`\nসমস্যা (${problems.length}টা), এই সারিগুলো বাদ গেছে:`);
    for (const p of problems) console.log(`  - ${p}`);
  }
  if (check) return;
  writeFileSync(OUT, JSON.stringify(bundle, null, 2) + '\n');
  console.log(`\nলেখা হয়েছে: src/content/data/imported.json`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
