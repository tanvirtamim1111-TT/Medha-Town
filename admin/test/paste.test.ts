import assert from 'node:assert/strict';
import { test } from 'node:test';

import { findBoard, parseYear } from '../src/data/fields';
import { parseTable, readChapters, readCorrect, readQas, templateCsv } from '../src/data/paste';

test('Excel থেকে কপি: tab, এক ঘরে কয়েক লাইন, উদ্ধৃতি চিহ্ন', () => {
  const text = '১\t"প্রথম লাইন\nদ্বিতীয় লাইন"\tউত্তর\r\n২\t"সে বলল ""হ্যাঁ"""\tঠিক\r\n\r\n';
  assert.deepEqual(parseTable(text), [
    ['১', 'প্রথম লাইন\nদ্বিতীয় লাইন', 'উত্তর'],
    ['২', 'সে বলল "হ্যাঁ"', 'ঠিক'],
  ]);
});

test('CSV ফাইল: কমা, BOM, কমা-ভরা ঘর', () => {
  assert.deepEqual(parseTable('﻿নং,প্রশ্ন\n1,"ক, খ আর গ"\n'), [
    ['নং', 'প্রশ্ন'],
    ['1', 'ক, খ আর গ'],
  ]);
});

test('বোর্ড আর সাল চেনা', () => {
  assert.equal(findBoard('ঢাকা'), 'dhaka');
  assert.equal(findBoard('ঢা. বো.'), 'dhaka');
  assert.equal(findBoard('Chittagong Board'), 'chattogram');
  assert.equal(findBoard('চট্টগ্রাম বোর্ড'), 'chattogram');
  assert.equal(findBoard('সকল বোর্ড'), 'all');
  assert.equal(findBoard('ময়মনসিংহ'), 'mymensingh');
  assert.equal(findBoard('ময়মনসিংহ'.normalize('NFD')), 'mymensingh');
  assert.equal(findBoard('লন্ডন'), undefined);
  assert.equal(parseYear('২০২৩'), 2023);
  assert.equal(parseYear("'২৩"), 2023);
  assert.equal(parseYear('98'), 1998);
});

test('সঠিক উত্তর: ক/খ, a-d, ১-৪, বা লেখাটাই', () => {
  const opts = ['গোলাপ', 'শাপলা', 'জবা', 'বেলি'];
  assert.equal(readCorrect('খ', opts), 1);
  assert.equal(readCorrect('(ঘ)', opts), 3);
  assert.equal(readCorrect('C', opts), 2);
  assert.equal(readCorrect('১', opts), 0);
  assert.equal(readCorrect('শাপলা', opts), 1);
  assert.equal(readCorrect('পদ্ম', opts), undefined);
});

test('অনুশীলনী: শিরোনাম বাদ, ফাঁকা নম্বর নিজে বসে, আগের নম্বরে ধাক্কা ধরা পড়ে', () => {
  const text = ['নং\tপ্রশ্ন\tউত্তর\tবোর্ড\tসাল', '\tপ্রথম?\tএক', '৫\tপঞ্চম?\tপাঁচ\tঢাকা বোর্ড\t২০২৩', '২\tদ্বিতীয়?\tদুই', '\tশেষ?\t'].join('\n');
  const r = readQas('exercise', text, [2]);
  assert.equal(r.header, true);
  assert.equal(r.noNumbers, false);
  assert.deepEqual(
    r.rows.map((x) => [x.line, x.fields.no, x.errors.length]),
    [
      [2, 6, 0],
      [3, 5, 0],
      [4, 2, 1],
      [5, 7, 1],
    ],
  );
  assert.equal(r.rows[1].fields.board, 'dhaka');
  assert.equal(r.rows[1].fields.year, 2023);
  assert.match(r.rows[2].errors[0], /আগেই আছে/);
  assert.match(r.rows[3].errors[0], /উত্তর ফাঁকা/);
});

test('নম্বরের কলাম ছাড়া কপি করলেও চলে', () => {
  const r = readQas('short', 'প্রথম প্রশ্ন\tপ্রথম উত্তর\nদ্বিতীয় প্রশ্ন\tদ্বিতীয় উত্তর\tরাজশাহী ২০১৯', []);
  assert.equal(r.noNumbers, true);
  assert.deepEqual(
    r.rows.map((x) => [x.fields.no, x.fields.q, x.errors]),
    [
      [1, 'প্রথম প্রশ্ন', []],
      [2, 'দ্বিতীয় প্রশ্ন', []],
    ],
  );
  assert.equal(r.rows[1].fields.board, 'rajshahi');
  assert.equal(r.rows[1].fields.year, 2019);
});

test('সৃজনশীল: চার অংশ, অংশের চিহ্ন বাদ, উত্তর না থাকলে শুধু সতর্কতা', () => {
  const row = ['১', 'উদ্দীপক', 'ক. প্রশ্ন ক', 'উত্তর ক', '(খ) প্রশ্ন খ', '', 'প্রশ্ন গ', 'উত্তর গ', 'প্রশ্ন ঘ', 'উত্তর ঘ', 'কুমিল্লা', '2021'];
  const r = readQas('creative', row.join('\t'), []);
  const x = r.rows[0];
  assert.deepEqual(x.errors, []);
  assert.deepEqual(x.warnings, ['খ অংশের উত্তর নেই']);
  assert.equal(x.fields.parts?.[0].q, 'প্রশ্ন ক');
  assert.equal(x.fields.parts?.[1].q, 'প্রশ্ন খ');
  assert.equal(x.fields.a, '');
  assert.equal(x.fields.board, 'cumilla');

  const bad = readQas('creative', ['২', '', 'ক', '', '', '', 'গ', '', 'ঘ', ''].join('\t'), []).rows[0];
  assert.ok(bad.errors.includes('উদ্দীপক ফাঁকা'));
  assert.ok(bad.errors.includes('খ অংশের প্রশ্ন ফাঁকা'));
});

test('বহুনির্বাচনি: অপশন, সঠিক উত্তর, ভুল বোর্ড, বাড়তি ঘর', () => {
  const ok = readQas('mcq', ['১', 'জাতীয় ফুল?', 'ক) গোলাপ', 'খ) শাপলা', 'গ) জবা', 'ঘ) বেলি', 'খ', 'শাপলা', 'ঢাকা', '২০২৩'].join('\t'), []).rows[0];
  assert.deepEqual(ok.errors, []);
  assert.deepEqual(ok.fields.options, ['গোলাপ', 'শাপলা', 'জবা', 'বেলি']);
  assert.equal(ok.fields.correct, 1);
  assert.equal(ok.fields.a, 'শাপলা');

  const bad = readQas('mcq', ['২', 'প্রশ্ন', 'এক', 'দুই', '', 'চার', 'ঙ', '', 'লন্ডন', '১৮০০', 'বাড়তি'].join('\t'), []).rows[0];
  assert.deepEqual(bad.errors, [
    'ঘর বেশি আছে (১০টার বেশি); কলামের ক্রম মিলিয়ে দেখুন',
    'বোর্ড "লন্ডন" চেনা যায়নি',
    'সাল "১৮০০" ঠিক নেই',
    'অপশন গ ফাঁকা',
    'সঠিক উত্তর "ঙ" বোঝা যায়নি (ক, খ, গ বা ঘ লিখুন)',
  ]);
});

test('একই নম্বর তালিকায় দুবার', () => {
  const r = readQas('short', '৩\tক\tখ\n৩\tগ\tঘ', []);
  assert.ok(r.rows.every((x) => x.errors.some((e) => e.includes('একাধিকবার'))));
});

test('অধ্যায়ের তালিকা', () => {
  const list = readChapters('১. আমাদের দেশ\nঅধ্যায় ২: তাপ\n৪র্থ অধ্যায় - আলো\nনাম ছাড়া নম্বর নেই\n২১শে ফেব্রুয়ারি\n\n২ আবার', [1]);
  assert.deepEqual(
    list.map((c) => [c.no, c.title, c.errors.length]),
    [
      [1, 'আমাদের দেশ', 1],
      [2, 'তাপ', 1],
      [4, 'আলো', 0],
      [5, 'নাম ছাড়া নম্বর নেই', 0],
      [6, '২১শে ফেব্রুয়ারি', 0],
      [2, 'আবার', 1],
    ],
  );
});

test('নমুনা CSV আবার পড়লে কোনো ভুল নেই', () => {
  for (const kind of ['exercise', 'short', 'creative', 'mcq'] as const) {
    const r = readQas(kind, templateCsv(kind), []);
    assert.equal(r.header, true, kind);
    assert.equal(r.rows.length, 1, kind);
    assert.deepEqual(r.rows[0].errors, [], kind);
  }
});
