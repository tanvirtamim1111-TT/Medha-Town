import { useMemo, useRef, useState } from 'react';

import { BOARDS, bnDigits, KINDS, looksLikeBijoy, newId, parseYear, store, yearOk, type Board, type Chapter, type Kind, type Level } from '../data';
import { COLUMNS, readChapters, readQas, templateCsv } from '../data/paste';
import { Badge, Button, Field, Modal, useAction, useMe } from './kit';

// Excel বা Google Sheets থেকে একসাথে অনেক প্রশ্ন, আর একসাথে অনেক অধ্যায়।

/** নমুনা CSV নামানো */
export function downloadTemplate(kind: Kind) {
  const url = URL.createObjectURL(new Blob([templateCsv(kind)], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `medha-${kind}-template.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const preview = (s: string) => s.replace(/\s+/g, ' ').slice(0, 70) + (s.length > 70 ? '…' : '');

function FilePick({ onText }: { onText: (text: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button kind="quiet" onClick={() => input.current?.click()}>
        CSV ফাইল বেছে নিন
      </Button>
      <input
        ref={input}
        type="file"
        accept=".csv,.tsv,.txt,text/csv,text/plain"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onText(await file.text());
        }}
      />
    </>
  );
}

export function PasteQas({ chapter, kind, taken, onClose, onDone }: { chapter: Chapter; kind: Kind; taken: number[]; onClose: () => void; onDone: (n: number) => void }) {
  const me = useMe();
  const [text, setText] = useState('');
  const [board, setBoard] = useState<Board | ''>('');
  const [year, setYear] = useState('');
  const [verified, setVerified] = useState(false);
  const { busy, run } = useAction();
  const name = KINDS.find((k) => k.id === kind)!;
  const result = useMemo(() => readQas(kind, text, taken), [kind, text, taken]);
  const rows = result.rows;
  const bad = rows.filter((r) => r.errors.length);
  const fillYear = year.trim() ? parseYear(year) : null;
  const yearBad = fillYear !== null && !yearOk(fillYear);
  const bijoy = rows.some((r) => looksLikeBijoy(r.fields.q + r.fields.a));

  async function add() {
    const list = rows.map((r) => ({
      ...r.fields,
      board: r.fields.board ?? (board || null),
      year: r.fields.year ?? fillYear,
      id: newId(chapter.id, kind, r.fields.no),
      chapter_id: chapter.id,
      verified: me.role === 'owner' && verified,
      review_note: null,
    }));
    if (await run(() => store.createMany('qas', list), `${bnDigits(list.length)}টি প্রশ্ন যোগ হয়েছে`)) onDone(list.length);
  }

  return (
    <Modal title={`Excel থেকে ${name.name} প্রশ্ন বসান`} onClose={onClose} wide>
      <div className="form">
        <div className="note">
          <p>
            Excel বা Google Sheets-এ এই ক্রমে কলাম রাখুন, সারিগুলো সিলেক্ট করে কপি (Ctrl+C) করুন, তারপর নিচে পেস্ট (Ctrl+V) করুন। প্রথম সারিতে কলামের নাম থাকলেও চলবে।
          </p>
          <p className="cols">
            {COLUMNS[kind].map((c, i) => (
              <span key={c} className="col">
                <b>{bnDigits(i + 1)}</b> {c}
              </span>
            ))}
          </p>
          <p className="muted">
            নং ফাঁকা রাখলে পরের নম্বর নিজেই বসবে। বোর্ড আর সাল ঐচ্ছিক।{kind === 'mcq' ? ' সঠিক উত্তরের ঘরে ক, খ, গ বা ঘ লিখুন।' : ''} ছবি পরে একটা একটা করে দেওয়া যাবে।
          </p>
          <div className="row">
            <Button kind="line" onClick={() => downloadTemplate(kind)}>
              নমুনা ফাইল নামান
            </Button>
            <FilePick onText={setText} />
          </div>
        </div>

        <Field label="এখানে পেস্ট করুন">
          <textarea className="input mono" rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder="Excel থেকে কপি করা সারিগুলো এখানে Ctrl+V" />
        </Field>

        {rows.length ? (
          <>
            <p className={bad.length ? 'error' : 'ok'}>
              {bnDigits(rows.length)}টি সারি পাওয়া গেছে
              {bad.length ? `, ${bnDigits(bad.length)}টিতে ভুল আছে। লাল লাইনগুলো Excel-এ ঠিক করে আবার পেস্ট করুন।` : ', সব ঠিক আছে।'}
              {result.header ? ' (প্রথম সারিটা কলামের নাম ধরে বাদ দেওয়া হয়েছে)' : ''}
            </p>
            {result.noNumbers ? <p className="note">নম্বরের কলাম পাওয়া যায়নি, তাই প্রথম কলাম প্রশ্ন ধরে নম্বর নিজে বসানো হয়েছে। মিলিয়ে দেখুন।</p> : null}
            {bijoy ? <p className="note note-bad">কিছু লেখা বিজয়ের পুরোনো (ANSI) লেখা মনে হচ্ছে। ইউনিকোডে রূপান্তর করে আবার পেস্ট করুন।</p> : null}
            <div className="paste-table" role="table" aria-label="পেস্ট করা সারি">
              {rows.slice(0, 300).map((r) => (
                <div key={r.line} role="row" className={`paste-row ${r.errors.length ? 'paste-bad' : ''}`}>
                  <span role="cell" className="paste-line">
                    লাইন {bnDigits(r.line)}
                  </span>
                  <span role="cell" className="paste-no">
                    {r.fields.no ? bnDigits(r.fields.no) : '?'}
                  </span>
                  <span role="cell" className="paste-text">
                    {preview(r.fields.q) || '—'}
                    {r.errors.map((e) => (
                      <span key={e} className="paste-err">
                        ✕ {e}
                      </span>
                    ))}
                    {r.warnings.map((w) => (
                      <span key={w} className="paste-warn">
                        ! {w}
                      </span>
                    ))}
                  </span>
                  <span role="cell">{r.errors.length ? <Badge tone="bad">ভুল</Badge> : <Badge tone="good">ঠিক</Badge>}</span>
                </div>
              ))}
            </div>

            <div className="row row-end-align">
              <Field label="যেগুলোর বোর্ড ফাঁকা">
                <select className="input" value={board} onChange={(e) => setBoard(e.target.value as Board | '')}>
                  <option value="">ফাঁকাই থাকুক</option>
                  {BOARDS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="যেগুলোর সাল ফাঁকা">
                <input className="input input-short" inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value)} placeholder="২০২৩" />
              </Field>
            </div>
            {me.role === 'owner' ? (
              <label className="check">
                <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} />
                <span>
                  <strong>সবগুলো যাচাই করা</strong>
                  <span className="muted"> চিহ্ন দিলে সরাসরি অ্যাপে যাবে। নিশ্চিত না হলে খালি রাখুন, পরে যাচাই পাতায় একটা একটা দেখবেন।</span>
                </span>
              </label>
            ) : null}
          </>
        ) : null}

        <div className="row-end">
          <Button kind="line" onClick={onClose}>
            বাতিল
          </Button>
          <Button busy={busy} disabled={!rows.length || bad.length > 0 || yearBad} onClick={() => void add()}>
            {rows.length ? `${bnDigits(rows.length)}টি প্রশ্ন যোগ করুন` : 'যোগ করুন'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function PasteChapters({
  level,
  subject,
  taken,
  onClose,
  onDone,
}: {
  level: Level;
  subject: string;
  taken: number[];
  onClose: () => void;
  onDone: () => void;
}) {
  const [text, setText] = useState('');
  const { busy, run } = useAction();
  const rows = useMemo(() => readChapters(text, taken), [text, taken]);
  const bad = rows.filter((r) => r.errors.length);

  async function add() {
    const list = rows.map((r) => ({ id: newId(level, subject, r.no), level, subject_id: subject, no: r.no, title: r.title }));
    if (await run(() => store.createMany('chapters', list), `${bnDigits(list.length)}টি অধ্যায় যোগ হয়েছে`)) onDone();
  }

  return (
    <Modal title="একসাথে অনেক অধ্যায়" onClose={onClose} wide>
      <div className="form">
        <p className="muted">বইয়ের সূচিপত্র থেকে প্রতি লাইনে একটা অধ্যায় লিখুন বা পেস্ট করুন। "১. আমাদের দেশ" বা শুধু "আমাদের দেশ", দুটোই চলে।</p>
        <Field label="অধ্যায়ের তালিকা">
          <textarea className="input" rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder={'১. আমাদের দেশ\n২. আমাদের পরিবেশ\n৩. …'} />
        </Field>
        {rows.length ? (
          <ul className="list">
            {rows.map((r) => (
              <li key={r.line} className={`item item-static ${r.errors.length ? 'paste-bad' : ''}`}>
                <span className="item-no">{bnDigits(r.no)}</span>
                <span className="item-main">
                  {r.title}
                  {r.errors.map((e) => (
                    <span key={e} className="paste-err">
                      ✕ {e}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="row-end">
          <Button kind="line" onClick={onClose}>
            বাতিল
          </Button>
          <Button busy={busy} disabled={!rows.length || bad.length > 0} onClick={() => void add()}>
            {rows.length ? `${bnDigits(rows.length)}টি অধ্যায় যোগ করুন` : 'যোগ করুন'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
