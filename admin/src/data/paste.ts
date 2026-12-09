import { bnDigits, findBoard, kindName, OPTION_MARKS, parseNo, parseYear, PARTS, toAscii, yearOk, type Board, type Kind } from './fields';
import type { Draft, Part } from './types';

// Excel বা Google Sheets থেকে কপি করা সারি পড়ে প্রশ্ন বানানো, প্রতিটা ভুল লাইন ধরে।
// কপি করলে ঘরগুলো tab দিয়ে আলাদা থাকে; CSV ফাইলে কমা দিয়ে। এক ঘরে কয়েক লাইন থাকলে উদ্ধৃতি চিহ্নে ঘেরা থাকে।

/** প্রতিটা ধরনের কলাম, এই ক্রমেই */
export const COLUMNS: Record<Kind, string[]> = {
  exercise: ['নং', 'প্রশ্ন', 'উত্তর', 'বোর্ড', 'সাল'],
  short: ['নং', 'প্রশ্ন', 'উত্তর', 'বোর্ড', 'সাল'],
  creative: ['নং', 'উদ্দীপক', 'ক', 'ক-এর উত্তর', 'খ', 'খ-এর উত্তর', 'গ', 'গ-এর উত্তর', 'ঘ', 'ঘ-এর উত্তর', 'বোর্ড', 'সাল'],
  mcq: ['নং', 'প্রশ্ন', 'ক', 'খ', 'গ', 'ঘ', 'সঠিক উত্তর', 'ব্যাখ্যা', 'বোর্ড', 'সাল'],
};

/** লেখা থেকে সারি আর ঘর। tab থাকলে tab, নইলে কমা। */
export function parseTable(text: string): string[][] {
  const src = text.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const sep = src.includes('\t') ? '\t' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  let fresh = true; // ঘরের একদম শুরুতে আছি কিনা
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && fresh) {
      quoted = true;
      fresh = false;
    } else if (ch === sep || ch === '\n') {
      row.push(cell);
      cell = '';
      fresh = true;
      if (ch === '\n') {
        rows.push(row);
        row = [];
      }
    } else {
      cell += ch;
      fresh = false;
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.map((r) => r.map((c) => c.trim())).filter((r) => r.some((c) => c !== ''));
}

const norm = (s: string) => s.normalize('NFC').replace(/[\s.:()-]/g, '').toLowerCase();
const HEAD = /^(নং|নম্বর|ক্রম|ক্রমিক|ক্রমিকনং|প্রশ্ননং|no|#|sl|serial|number)$/;

/** প্রথম সারিটা কলামের নাম কিনা */
function isHeader(row: string[], columns: string[]): boolean {
  const first = row[0] ?? '';
  if (first && !Number.isNaN(parseNo(first))) return false;
  if (HEAD.test(norm(first))) return true;
  const names = new Set(columns.map(norm));
  return row.filter((c) => names.has(norm(c))).length >= 2;
}

/** ঘরের শুরুতে নিজের চিহ্ন থাকলে ("ক.", "(খ)", "গ)", "d.") সেটা বাদ */
function dropMark(text: string, index: number): string {
  const bn = OPTION_MARKS[index];
  const en = 'abcd'[index];
  const re = new RegExp(`^\\(?(?:${bn}|${en})\\s*[).:।]\\s*`, 'i');
  return text.replace(re, '');
}

/** সঠিক উত্তর: ক/খ/গ/ঘ, a-d, ১-৪, বা অপশনের লেখাটাই */
export function readCorrect(raw: string, options: string[]): number | undefined {
  const t = raw.replace(/[()[\].\s:।]/g, '').toLowerCase();
  if (!t) return undefined;
  const bn = (OPTION_MARKS as readonly string[]).indexOf(t);
  if (bn >= 0) return bn;
  if (/^[a-d]$/.test(t)) return t.charCodeAt(0) - 97;
  const n = toAscii(t);
  if (/^[1-4]$/.test(n)) return Number(n) - 1;
  const byText = options.findIndex((o) => o && norm(o) === norm(raw));
  return byText >= 0 ? byText : undefined;
}

/** বোর্ডের ঘরে সালও থাকতে পারে: "ঢাকা ২০২৩", "ঢা. বো. '২৩" */
function splitBoard(raw: string): { board: string; year: string } {
  const m = raw.match(/^(.*?)[\s,'’-]*([০-৯\d]{4}|['’][০-৯\d]{2})\s*$/);
  return m ? { board: m[1], year: m[2] } : { board: raw, year: '' };
}

export type QaFields = Omit<Draft<'qas'>, 'id' | 'chapter_id' | 'verified' | 'review_note'>;
export type PastedQa = { line: number; fields: QaFields; errors: string[]; warnings: string[] };
/** header: প্রথম সারি কলামের নাম ছিল; noNumbers: নম্বরের কলামই ছিল না, সব নম্বর নিজে বসানো */
export type PasteResult = { rows: PastedQa[]; header: boolean; noNumbers: boolean };

/**
 * বসানো লেখা পড়ে প্রশ্নের তালিকা। নম্বর ফাঁকা থাকলে নিজেই পরের খালি নম্বর বসায়।
 * taken: এই অধ্যায়ে এই ধরনের যে নম্বরগুলো আগেই আছে।
 */
export function readQas(kind: Kind, text: string, taken: number[]): PasteResult {
  const columns = COLUMNS[kind];
  let table = parseTable(text);
  const header = table.length > 0 && isHeader(table[0], columns);
  if (header) table = table.slice(1);
  const firstLine = header ? 2 : 1;
  // কেউ নম্বরের কলাম ছাড়াই কপি করলে প্রথম ঘরে প্রশ্ন থাকে: তখন সামনে একটা ফাঁকা নম্বর-ঘর ধরে নিই
  const noNumbers = table.length > 0 && table.every((r) => r[0] && Number.isNaN(parseNo(r[0])));
  if (noNumbers) table = table.map((r) => ['', ...r]);

  // আগে লেখা নম্বরগুলো, তারপর ফাঁকাগুলোতে পরের খালি নম্বর
  const used = new Set(taken);
  const asked = table.map((r) => (r[0] ? parseNo(r[0]) : undefined));
  const seen = new Map<number, number>();
  for (const n of asked) if (n !== undefined && n > 0) seen.set(n, (seen.get(n) ?? 0) + 1);
  let next = Math.max(0, ...taken, ...[...seen.keys()]) + 1;

  const rows = table.map((cells, i): PastedQa => {
    const errors: string[] = [];
    const warnings: string[] = [];
    const cell = (k: number) => (cells[k] ?? '').trim();

    let no = asked[i];
    if (no === undefined) {
      while (used.has(next) || seen.has(next)) next++;
      no = next++;
    } else if (!(no > 0)) {
      errors.push(`নম্বর "${cells[0]}" বোঝা যায়নি`);
      no = 0;
    } else if (used.has(no)) errors.push(`এই অধ্যায়ে ${kindName(kind)} ${bnDigits(no)} নম্বর আগেই আছে`);
    else if ((seen.get(no) ?? 0) > 1) errors.push(`${bnDigits(no)} নম্বর এই তালিকায় একাধিকবার`);

    if (cells.slice(columns.length).some((c) => c.trim())) errors.push(`ঘর বেশি আছে (${bnDigits(columns.length)}টার বেশি); কলামের ক্রম মিলিয়ে দেখুন`);

    // বোর্ড আর সাল সবসময় শেষের দুই কলাম
    const b = splitBoard(cell(columns.length - 2));
    const yearRaw = cell(columns.length - 1) || b.year;
    let board: Board | null = null;
    if (b.board.trim()) {
      const found = findBoard(b.board);
      if (found) board = found;
      else errors.push(`বোর্ড "${b.board.trim()}" চেনা যায়নি`);
    }
    let year: number | null = null;
    if (yearRaw) {
      const y = parseYear(yearRaw);
      if (yearOk(y)) year = y;
      else errors.push(`সাল "${yearRaw}" ঠিক নেই`);
    }

    const base = { no, kind, q_image: null, a_image: null, parts: null, options: null, correct: null, board, year };
    let fields: QaFields;

    if (kind === 'creative') {
      const stem = cell(1);
      if (!stem) errors.push('উদ্দীপক ফাঁকা');
      const parts: Part[] = PARTS.map((_, k) => ({ q: dropMark(cell(2 + k * 2), k), a: cell(3 + k * 2) }));
      const noQ = PARTS.filter((_, k) => !parts[k].q).map((p) => p.mark);
      if (noQ.length) errors.push(`${noQ.join(', ')} অংশের প্রশ্ন ফাঁকা`);
      const noA = PARTS.filter((_, k) => parts[k].q && !parts[k].a).map((p) => p.mark);
      if (noA.length) warnings.push(`${noA.join(', ')} অংশের উত্তর নেই`);
      fields = { ...base, q: stem, a: '', parts };
    } else if (kind === 'mcq') {
      const q = cell(1);
      if (!q) errors.push('প্রশ্ন ফাঁকা');
      const options = OPTION_MARKS.map((_, k) => dropMark(cell(2 + k), k));
      const empty = OPTION_MARKS.filter((_, k) => !options[k]);
      if (empty.length) errors.push(`অপশন ${empty.join(', ')} ফাঁকা`);
      else if (new Set(options.map(norm)).size < 4) warnings.push('দুটো অপশন একই রকম');
      const rawCorrect = cell(6);
      const correct = readCorrect(rawCorrect, options);
      if (!rawCorrect) errors.push('সঠিক উত্তর দেওয়া নেই');
      else if (correct === undefined) errors.push(`সঠিক উত্তর "${rawCorrect}" বোঝা যায়নি (ক, খ, গ বা ঘ লিখুন)`);
      fields = { ...base, q, a: cell(7), options, correct: correct ?? null };
    } else {
      const q = cell(1);
      const a = cell(2);
      if (!q) errors.push('প্রশ্ন ফাঁকা');
      if (!a) errors.push('উত্তর ফাঁকা');
      fields = { ...base, q, a };
    }

    return { line: i + firstLine, fields, errors, warnings };
  });

  return { rows, header, noNumbers };
}

export type PastedChapter = { line: number; no: number; title: string; errors: string[] };

const CHAPTER = new RegExp(
  `^(?:অধ্যায়\\s*)?([০-৯\\d]+)\\s*(?:ম|য়|র্থ|ষ্ঠ|তম)?\\s*(?:অধ্যায়)?(?:\\s*[.):।\\-–—]+\\s*|\\s+)(.+)$`.normalize('NFC'),
);

/** প্রতি লাইনে একটা অধ্যায়: "১. আমাদের দেশ", "অধ্যায় ২: তাপ", বা শুধু নাম (নম্বর নিজে বসে) */
export function readChapters(text: string, taken: number[]): PastedChapter[] {
  const lines = text
    .replace(/^﻿/, '')
    .split(/\r?\n/)
    .map((l, i) => ({ text: l.normalize('NFC').trim(), line: i + 1 }))
    .filter((l) => l.text);
  const parsed = lines.map((l) => {
    const m = l.text.match(CHAPTER);
    return m ? { line: l.line, no: parseNo(m[1]), title: m[2].trim() } : { line: l.line, no: undefined, title: l.text };
  });
  const used = new Set(taken);
  const seen = new Map<number, number>();
  for (const p of parsed) if (p.no !== undefined) seen.set(p.no, (seen.get(p.no) ?? 0) + 1);
  let next = Math.max(0, ...taken, ...seen.keys()) + 1;
  return parsed.map((p) => {
    const errors: string[] = [];
    let no = p.no;
    if (no === undefined) {
      while (used.has(next) || seen.has(next)) next++;
      no = next++;
    } else if (!(no > 0)) errors.push('নম্বর ঠিক নেই');
    else if (used.has(no)) errors.push(`অধ্যায় ${bnDigits(no)} আগেই আছে`);
    else if ((seen.get(no) ?? 0) > 1) errors.push(`${bnDigits(no)} নম্বর একাধিকবার`);
    if (!p.title) errors.push('নাম ফাঁকা');
    return { line: p.line, no, title: p.title, errors };
  });
}

const EXAMPLES: Record<Kind, string[]> = {
  exercise: ['১', 'বাংলাদেশের রাজধানীর নাম কী?', 'বাংলাদেশের রাজধানী ঢাকা।', '', ''],
  short: ['১', 'পানির রাসায়নিক সংকেত কী?', 'H₂O', 'ঢাকা', '২০২৩'],
  creative: [
    '১',
    'রফিক প্রতিদিন সকালে বাগানে গাছে পানি দেয়। সে দেখল, রোদে থাকা গাছগুলো বেশি সবুজ।',
    'সালোকসংশ্লেষণ কী?',
    'সূর্যের আলোর সাহায্যে সবুজ উদ্ভিদের খাদ্য তৈরির প্রক্রিয়া।',
    'পাতা সবুজ হয় কেন?',
    'পাতায় ক্লোরোফিল থাকে।',
    'রোদে থাকা গাছ বেশি সবুজ কেন, ব্যাখ্যা করো।',
    'বেশি আলোয় বেশি ক্লোরোফিল তৈরি হয়।',
    'রফিকের পর্যবেক্ষণ থেকে কী শেখা যায়? মতামত দাও।',
    'গাছের বৃদ্ধিতে আলো আর পানি দুটোই দরকার।',
    'রাজশাহী',
    '২০২২',
  ],
  mcq: ['১', 'বাংলাদেশের জাতীয় ফুল কোনটি?', 'গোলাপ', 'শাপলা', 'জবা', 'বেলি', 'খ', 'শাপলা আমাদের জাতীয় ফুল।', 'ঢাকা', '২০২৩'],
};

const csvCell = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

/** Excel-এ খোলার মতো নমুনা ফাইল (UTF-8, যাতে বাংলা ঠিক দেখায়) */
export function templateCsv(kind: Kind): string {
  return '﻿' + [COLUMNS[kind], EXAMPLES[kind]].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
