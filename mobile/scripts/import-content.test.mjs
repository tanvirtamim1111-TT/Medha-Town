import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { importRows, parseCsv } from './import-content.mjs';

const HEAD = 'শ্রেণি,বিষয়,অধ্যায় নং,অধ্যায়ের নাম,প্রশ্ন নং,প্রশ্নের ধরন,প্রশ্ন,উত্তর,যাচাই';

test('parses quoted fields with commas and line breaks', () => {
  const rows = parseCsv('﻿a,b\r\n"x, y","line1\nline2"\n');
  assert.deepEqual(rows, [['a', 'b'], ['x, y', 'line1\nline2']]);
});

test('imports only teacher-verified rows from the template', () => {
  const text = readFileSync(new URL('../content-kit/template.csv', import.meta.url), 'utf8');
  const { bundle, problems, skippedUnverified } = importRows([{ name: 'template.csv', text }]);
  assert.equal(problems.length, 0);
  assert.equal(skippedUnverified, 1);
  assert.equal(bundle.qas.length, 2);
  const qa = bundle.qas.find((q) => q.id === '9-10-math-5-1');
  assert.ok(qa, 'class 9-10 maths chapter 5 question 1');
  assert.equal(qa.verified, true);
  assert.match(qa.a, /\n∴ x = 12\n\nউত্তর: x = 12$/);
});

test('rejects unknown subjects, doubtful answers and duplicates', () => {
  const text = [
    HEAD,
    'নবম-দশম,পদার্থ,১,বল,১,সংক্ষিপ্ত,ক?,খ,হ্যাঁ',
    'নবম-দশম,পদার্থবিজ্ঞান,১,বল,১,সংক্ষিপ্ত,ক?,[সন্দেহ] খ,হ্যাঁ',
    'নবম দশম,পদার্থবিজ্ঞান,১,বল,২,সংক্ষিপ্ত,গ?,ঘ,হ্যাঁ',
    'নবম-দশম,পদার্থবিজ্ঞান,১,বল,২,সংক্ষিপ্ত,ঙ?,চ,হ্যাঁ',
  ].join('\n');
  const { bundle, problems } = importRows([{ name: 't.csv', text }]);
  assert.equal(bundle.qas.length, 1);
  assert.equal(problems.length, 3);
});
