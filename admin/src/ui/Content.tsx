import { useState } from 'react';

import { KINDS, LEVELS, newId, store, subjectsFor, type Chapter, type Kind, type Level, type Qa, type Subject } from '../data';
import { Badge, bnDigits, Button, Empty, Field, Loading, Modal, useAction, useLoad, useUi } from './kit';
import { Lessons } from './Lessons';

// কন্টেন্ট: শ্রেণি → বিষয় → অধ্যায় → প্রশ্ন-উত্তর। ছোটদের বইয়ে অধ্যায়ের বদলে পাঠ আর কার্ড।

/** বাংলা বা ইংরেজি অঙ্ক, দুটোই চলে */
export function parseNo(raw: string): number {
  const ascii = raw.trim().replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  return /^\d+$/.test(ascii) ? Number(ascii) : NaN;
}

const nextNo = (list: { no: number }[] | null) => (list?.length ? Math.max(...list.map((x) => x.no)) + 1 : 1);

export function Content() {
  const [level, setLevel] = useState<Level>(() => (sessionStorageGet('level') as Level) ?? 'nursery');
  const [subject, setSubject] = useState<Subject | null>(null);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const counts = useLoad(() => store.counts(level), [level, subject]);

  function pickLevel(l: Level) {
    setLevel(l);
    sessionStorageSet('level', l);
    setSubject(null);
    setChapter(null);
  }

  return (
    <div className="stack">
      <nav className="levels" aria-label="শ্রেণি">
        {LEVELS.map((l) => (
          <button key={l.id} type="button" className={`chip ${l.id === level ? 'chip-on' : ''}`} onClick={() => pickLevel(l.id)}>
            {l.name}
          </button>
        ))}
      </nav>

      {subject ? (
        <div className="crumbs">
          <button
            type="button"
            className="crumb"
            onClick={() => {
              setSubject(null);
              setChapter(null);
            }}>
            {LEVELS.find((l) => l.id === level)?.name} শ্রেণি
          </button>
          <span aria-hidden>›</span>
          {chapter ? (
            <>
              <button type="button" className="crumb" onClick={() => setChapter(null)}>
                {subject.name}
              </button>
              <span aria-hidden>›</span>
              <span className="crumb-here">অধ্যায় {bnDigits(chapter.no)}</span>
            </>
          ) : (
            <span className="crumb-here">{subject.name}</span>
          )}
        </div>
      ) : null}

      {!subject ? (
        <div className="subjects">
          {subjectsFor(level).map((s) => {
            const n = counts.data?.[s.id] ?? 0;
            return (
              <button key={s.id} type="button" className="subject" onClick={() => setSubject(s)}>
                <span className="subject-name">{s.name}</span>
                <span className="subject-sub">{s.nameEn}</span>
                <span className={`subject-count ${n ? '' : 'subject-count-zero'}`}>
                  {n ? `${bnDigits(n)}টি ${s.kidCards ? 'পাঠ' : 'অধ্যায়'}` : 'এখনো কিছু নেই'}
                </span>
              </button>
            );
          })}
        </div>
      ) : subject.kidCards ? (
        <Lessons level={level} subject={subject} />
      ) : chapter ? (
        <ChapterView chapter={chapter} onChange={setChapter} onGone={() => setChapter(null)} />
      ) : (
        <Chapters level={level} subject={subject} onOpen={setChapter} />
      )}
    </div>
  );
}

function Chapters({ level, subject, onOpen }: { level: Level; subject: Subject; onOpen: (c: Chapter) => void }) {
  const list = useLoad(() => store.chapters(level, subject.id), [level, subject.id]);
  const [adding, setAdding] = useState(false);

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{subject.name}: অধ্যায়</h2>
        <Button onClick={() => setAdding(true)}>+ নতুন অধ্যায়</Button>
      </div>
      {list.error ? <p className="error">{list.error}</p> : null}
      {!list.data ? (
        <Loading />
      ) : list.data.length === 0 ? (
        <Empty title="এই বইয়ে এখনো কোনো অধ্যায় নেই।">
          <p>প্রথম অধ্যায় যোগ করুন। যতক্ষণ কিছু না থাকে, অ্যাপে নমুনা প্রশ্ন দেখায়।</p>
        </Empty>
      ) : (
        <ul className="list">
          {list.data.map((c) => (
            <li key={c.id}>
              <button type="button" className="item" onClick={() => onOpen(c)}>
                <span className="item-no">{bnDigits(c.no)}</span>
                <span className="item-main">{c.title}</span>
                <span className="item-go" aria-hidden>
                  ›
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {adding ? (
        <ChapterForm
          title="নতুন অধ্যায়"
          initial={{ no: nextNo(list.data), title: '' }}
          onClose={() => setAdding(false)}
          onSave={async (no, title) => {
            await store.create('chapters', { id: newId(level, subject.id, no), level, subject_id: subject.id, no, title });
            setAdding(false);
            list.reload();
          }}
        />
      ) : null}
    </section>
  );
}

function ChapterForm({
  title,
  initial,
  onClose,
  onSave,
}: {
  title: string;
  initial: { no: number; title: string };
  onClose: () => void;
  onSave: (no: number, title: string) => Promise<void>;
}) {
  const [no, setNo] = useState(bnDigits(initial.no));
  const [name, setName] = useState(initial.title);
  const { busy, run } = useAction();
  const n = parseNo(no);
  const ok = n > 0 && name.trim().length > 0;
  return (
    <Modal title={title} onClose={onClose}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          if (ok) void run(() => onSave(n, name.trim()), 'সংরক্ষণ হয়েছে');
        }}>
        <Field label="অধ্যায় নং">
          <input className="input input-short" inputMode="numeric" value={no} onChange={(e) => setNo(e.target.value)} />
        </Field>
        <Field label="অধ্যায়ের নাম">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="যেমন: আমাদের দেশ" />
        </Field>
        <div className="row-end">
          <Button kind="line" onClick={onClose}>
            বাতিল
          </Button>
          <Button type="submit" busy={busy} disabled={!ok}>
            সংরক্ষণ
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function ChapterView({ chapter, onChange, onGone }: { chapter: Chapter; onChange: (c: Chapter) => void; onGone: () => void }) {
  const list = useLoad(() => store.qas(chapter.id), [chapter.id]);
  const [editing, setEditing] = useState<Qa | 'new' | null>(null);
  // "সংরক্ষণ করে পরেরটা": প্রতিবার নতুন খালি ফর্ম, নম্বর এক বেশি
  const [round, setRound] = useState(0);
  const [after, setAfter] = useState(0);
  const [renaming, setRenaming] = useState(false);
  const { confirm } = useUi();
  const { busy, run } = useAction();
  const pending = list.data?.filter((q) => !q.verified).length ?? 0;

  async function trashChapter() {
    const yes = await confirm({
      title: 'অধ্যায়টা ট্র্যাশে পাঠাবেন?',
      body: `"${chapter.title}" আর এর সব প্রশ্ন অ্যাপ থেকে সরে যাবে। ট্র্যাশ থেকে পরে ফেরত আনা যাবে।`,
      yes: 'ট্র্যাশে পাঠাও',
      danger: true,
    });
    if (yes && (await run(() => store.trash('chapters', chapter.id), 'ট্র্যাশে পাঠানো হয়েছে'))) onGone();
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>
            অধ্যায় {bnDigits(chapter.no)}: {chapter.title}
          </h2>
          {list.data ? (
            <p className="muted">
              {bnDigits(list.data.length)}টি প্রশ্ন{pending ? `, ${bnDigits(pending)}টি যাচাই বাকি (অ্যাপে যাবে না)` : ''}
            </p>
          ) : null}
        </div>
        <div className="row">
          <Button kind="line" onClick={() => setRenaming(true)}>
            নাম বদলান
          </Button>
          <Button kind="quiet" busy={busy} onClick={() => void trashChapter()}>
            ট্র্যাশে পাঠান
          </Button>
          <Button onClick={() => setEditing('new')}>+ নতুন প্রশ্ন</Button>
        </div>
      </div>

      {list.error ? <p className="error">{list.error}</p> : null}
      {!list.data ? (
        <Loading />
      ) : list.data.length === 0 ? (
        <Empty title="এই অধ্যায়ে এখনো কোনো প্রশ্ন নেই।" />
      ) : (
        <ul className="list">
          {list.data.map((q) => (
            <li key={q.id}>
              <button type="button" className="item item-qa" onClick={() => setEditing(q)}>
                <span className="item-no">{bnDigits(q.no)}</span>
                <span className="item-main">
                  <span className="qa-q">{q.q}</span>
                  <span className="qa-a">{q.a}</span>
                </span>
                <span className="item-tags">
                  <Badge>{KINDS.find((k) => k.id === q.kind)?.name}</Badge>
                  {q.verified ? <Badge tone="good">যাচাই করা</Badge> : <Badge tone="warn">যাচাই বাকি</Badge>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {editing ? (
        <QaForm
          key={editing === 'new' ? `new-${round}` : editing.id}
          chapter={chapter}
          qa={editing === 'new' ? null : editing}
          suggestNo={Math.max(nextNo(list.data), after + 1)}
          onClose={() => setEditing(null)}
          onSaved={(again, savedNo) => {
            list.reload();
            setAfter(again ? savedNo : 0);
            setRound((r) => r + 1);
            setEditing(again ? 'new' : null);
          }}
        />
      ) : null}
      {renaming ? (
        <ChapterForm
          title="অধ্যায় বদলান"
          initial={chapter}
          onClose={() => setRenaming(false)}
          onSave={async (no, title) => {
            await store.update('chapters', chapter.id, { no, title });
            onChange({ ...chapter, no, title });
            setRenaming(false);
          }}
        />
      ) : null}
    </section>
  );
}

function QaForm({
  chapter,
  qa,
  suggestNo,
  onClose,
  onSaved,
}: {
  chapter: Chapter;
  qa: Qa | null;
  suggestNo: number;
  onClose: () => void;
  onSaved: (again: boolean, savedNo: number) => void;
}) {
  const [no, setNo] = useState(bnDigits(qa?.no ?? suggestNo));
  const [kind, setKind] = useState<Kind>(qa?.kind ?? 'exercise');
  const [q, setQ] = useState(qa?.q ?? '');
  const [a, setA] = useState(qa?.a ?? '');
  const [verified, setVerified] = useState(qa?.verified ?? false);
  const { busy, run } = useAction();
  const { confirm } = useUi();
  const n = parseNo(no);
  const ok = n > 0 && q.trim() && a.trim();

  async function save(again: boolean) {
    if (!ok) return;
    const row = { no: n, kind, q: q.trim(), a: a.trim(), verified };
    const done = await run(
      () => (qa ? store.update('qas', qa.id, row) : store.create('qas', { id: newId(chapter.id, n), chapter_id: chapter.id, ...row })),
      'সংরক্ষণ হয়েছে',
    );
    if (done) onSaved(again, n);
  }

  async function trash() {
    if (!qa) return;
    const yes = await confirm({ title: 'প্রশ্নটা ট্র্যাশে পাঠাবেন?', body: 'অ্যাপ থেকে সরে যাবে। ট্র্যাশ থেকে পরে ফেরত আনা যাবে।', yes: 'ট্র্যাশে পাঠাও', danger: true });
    if (yes && (await run(() => store.trash('qas', qa.id), 'ট্র্যাশে পাঠানো হয়েছে'))) onSaved(false, qa.no);
  }

  return (
    <Modal title={qa ? `প্রশ্ন ${bnDigits(qa.no)} বদলান` : 'নতুন প্রশ্ন'} onClose={onClose} wide>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          void save(false);
        }}>
        <div className="row">
          <Field label="প্রশ্ন নং">
            <input className="input input-short" inputMode="numeric" value={no} onChange={(e) => setNo(e.target.value)} />
          </Field>
          <Field label="প্রশ্নের ধরন">
            <select className="input" value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
              {KINDS.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="প্রশ্ন" hint="বহুনির্বাচনির অপশন আলাদা লাইনে লিখুন।">
          <textarea className="input" rows={3} value={q} onChange={(e) => setQ(e.target.value)} />
        </Field>
        <Field label="উত্তর">
          <textarea className="input" rows={8} value={a} onChange={(e) => setA(e.target.value)} />
        </Field>
        <label className="check">
          <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} />
          <span>
            <strong>শিক্ষক যাচাই করেছেন</strong>
            <span className="muted"> চিহ্ন দিলেই উত্তরটা ছাত্রদের অ্যাপে যাবে।</span>
          </span>
        </label>
        <div className="row-split">
          {qa ? (
            <Button kind="quiet" onClick={() => void trash()}>
              ট্র্যাশে পাঠান
            </Button>
          ) : (
            <span />
          )}
          <div className="row">
            {!qa ? (
              <Button kind="line" busy={busy} disabled={!ok} onClick={() => void save(true)}>
                সংরক্ষণ করে পরেরটা
              </Button>
            ) : null}
            <Button type="submit" busy={busy} disabled={!ok}>
              সংরক্ষণ
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

function sessionStorageGet(key: string): string | null {
  try {
    return sessionStorage.getItem(`medha-admin/${key}`);
  } catch {
    return null;
  }
}

function sessionStorageSet(key: string, value: string) {
  try {
    sessionStorage.setItem(`medha-admin/${key}`, value);
  } catch {
    // মনে না রাখলেও চলে
  }
}
