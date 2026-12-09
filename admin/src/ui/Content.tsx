import { useMemo, useState } from 'react';

import { KINDS, LEVELS, newId, OPTION_MARKS, parseNo, store, subjectsFor, type Chapter, type Kind, type Level, type Qa, type Subject } from '../data';
import { Badge, bnDigits, Button, Empty, Field, Loading, Modal, useAction, useLoad, useUi } from './kit';
import { Lessons } from './Lessons';
import { PasteChapters, PasteQas } from './PasteImport';
import { QaEditor, type Sticky } from './QaEditor';
import { BoardTag } from './QaView';

// কন্টেন্ট: শ্রেণি → বিষয় → অধ্যায় → ধরন → প্রশ্ন। ছোটদের বইয়ে অধ্যায়ের বদলে পাঠ আর কার্ড।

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
  const [many, setMany] = useState(false);
  const taken = useMemo(() => (list.data ?? []).map((c) => c.no), [list.data]);

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{subject.name}: অধ্যায়</h2>
        <div className="row">
          <Button kind="line" onClick={() => setMany(true)}>
            একসাথে অনেকগুলো
          </Button>
          <Button onClick={() => setAdding(true)}>+ নতুন অধ্যায়</Button>
        </div>
      </div>
      {list.error ? <p className="error">{list.error}</p> : null}
      {!list.data ? (
        <Loading />
      ) : list.data.length === 0 ? (
        <Empty title="এই বইয়ে এখনো কোনো অধ্যায় নেই।">
          <p>প্রথম অধ্যায় যোগ করুন, বা "একসাথে অনেকগুলো" দিয়ে সূচিপত্র থেকে সব অধ্যায় একবারে বসান। যতক্ষণ কিছু না থাকে, অ্যাপে নমুনা প্রশ্ন দেখায়।</p>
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
      {many ? (
        <PasteChapters
          level={level}
          subject={subject.id}
          taken={taken}
          onClose={() => setMany(false)}
          onDone={() => {
            setMany(false);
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

/** তালিকার এক লাইনে প্রশ্নের ছোট রূপ */
function summary(q: Qa): { main: string; sub: string } {
  const main = q.q.split('\n')[0] || (q.q_image ? '(ছবির প্রশ্ন)' : '');
  if (q.kind === 'creative') return { main, sub: (q.parts ?? []).map((p, i) => `${'কখগঘ'[i]}. ${p.q}`).join('  ') };
  if (q.kind === 'mcq') return { main, sub: q.correct !== null && q.options ? `সঠিক: ${OPTION_MARKS[q.correct]}) ${q.options[q.correct]}` : '' };
  return { main, sub: q.a || (q.a_image ? '(ছবির উত্তর)' : '') };
}

export function Status({ verified, note }: { verified: boolean; note?: string | null }) {
  if (verified) return <Badge tone="good">যাচাই করা</Badge>;
  if (note) return <Badge tone="bad">ফেরত এসেছে</Badge>;
  return <Badge tone="warn">যাচাই বাকি</Badge>;
}

const nextOf = (list: { no: number }[]) => (list.length ? Math.max(...list.map((x) => x.no)) + 1 : 1);

function ChapterView({ chapter, onChange, onGone }: { chapter: Chapter; onChange: (c: Chapter) => void; onGone: () => void }) {
  const list = useLoad(() => store.qas(chapter.id), [chapter.id]);
  const [kind, setKindState] = useState<Kind>(() => (sessionStorageGet('kind') as Kind) ?? 'exercise');
  const [editing, setEditing] = useState<Qa | 'new' | null>(null);
  // "সংরক্ষণ করে পরেরটা": প্রতিবার নতুন খালি পাতা, নম্বর এক বেশি, বোর্ড আর সাল আগেরটাই
  const [round, setRound] = useState(0);
  const [after, setAfter] = useState(0);
  const [sticky, setSticky] = useState<Sticky>({ board: '', year: '' });
  const [pasting, setPasting] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const { confirm } = useUi();
  const { busy, run } = useAction();

  const all = list.data ?? [];
  const mine = useMemo(() => all.filter((q) => q.kind === kind).sort((a, b) => a.no - b.no), [all, kind]);
  const taken = useMemo(() => mine.map((q) => q.no), [mine]);
  const waiting = all.filter((q) => !q.verified).length;
  const name = KINDS.find((k) => k.id === kind)!;

  function setKind(k: Kind) {
    setKindState(k);
    sessionStorageSet('kind', k);
  }

  async function trashChapter() {
    const yes = await confirm({
      title: 'অধ্যায়টা ট্র্যাশে পাঠাবেন?',
      body: `"${chapter.title}" আর এর সব প্রশ্ন অ্যাপ থেকে সরে যাবে। ট্র্যাশ থেকে পরে ফেরত আনা যাবে।`,
      yes: 'ট্র্যাশে পাঠাও',
      danger: true,
    });
    if (yes && (await run(() => store.trash('chapters', chapter.id), 'ট্র্যাশে পাঠানো হয়েছে'))) onGone();
  }

  if (editing)
    return (
      <QaEditor
        key={editing === 'new' ? `new-${kind}-${round}` : editing.id}
        chapter={chapter}
        kind={editing === 'new' ? kind : editing.kind}
        qa={editing === 'new' ? null : editing}
        suggestNo={Math.max(nextOf(mine), after + 1)}
        sticky={sticky}
        onClose={() => {
          setEditing(null);
          setAfter(0);
          list.reload();
        }}
        onSaved={(again, saved) => {
          list.reload();
          setAfter(again ? saved.no : 0);
          if (again) setSticky({ board: saved.board, year: saved.year });
          setRound((r) => r + 1);
          setEditing(again ? 'new' : null);
        }}
      />
    );

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>
            অধ্যায় {bnDigits(chapter.no)}: {chapter.title}
          </h2>
          {list.data ? (
            <p className="muted">
              মোট {bnDigits(all.length)}টি প্রশ্ন{waiting ? `, ${bnDigits(waiting)}টি যাচাই বাকি (অ্যাপে যাবে না)` : ''}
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
        </div>
      </div>

      <nav className="kinds" aria-label="প্রশ্নের ধরন">
        {KINDS.map((k) => {
          const n = all.filter((q) => q.kind === k.id).length;
          return (
            <button key={k.id} type="button" className={`kind ${k.id === kind ? 'kind-on' : ''}`} aria-current={k.id === kind ? 'true' : undefined} onClick={() => setKind(k.id)}>
              {k.name} <span className="kind-n">{bnDigits(n)}</span>
            </button>
          );
        })}
      </nav>

      <div className="row">
        <Button onClick={() => setEditing('new')}>+ নতুন {name.name}</Button>
        <Button kind="line" onClick={() => setPasting(true)}>
          Excel থেকে বসান
        </Button>
      </div>

      {list.error ? <p className="error">{list.error}</p> : null}
      {!list.data ? (
        <Loading />
      ) : mine.length === 0 ? (
        <Empty title={`এই অধ্যায়ে এখনো কোনো ${name.one} নেই।`}>
          <p>একটা একটা করে লিখুন, অথবা Excel-এ অনেকগুলো লিখে একবারে বসান।</p>
        </Empty>
      ) : (
        <ul className="list">
          {mine.map((q) => {
            const s = summary(q);
            return (
              <li key={q.id}>
                <button type="button" className="item item-qa" onClick={() => setEditing(q)}>
                  <span className="item-no">{bnDigits(q.no)}</span>
                  <span className="item-main">
                    <span className="qa-q">{s.main}</span>
                    {s.sub ? <span className="qa-a">{s.sub}</span> : null}
                    {q.review_note ? <span className="qa-note">মন্তব্য: {q.review_note}</span> : null}
                  </span>
                  <span className="item-tags">
                    <BoardTag board={q.board} year={q.year} />
                    {q.q_image || q.a_image ? <Badge>ছবি</Badge> : null}
                    <Status verified={q.verified} note={q.review_note} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {pasting ? (
        <PasteQas
          chapter={chapter}
          kind={kind}
          taken={taken}
          onClose={() => setPasting(false)}
          onDone={() => {
            setPasting(false);
            list.reload();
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
