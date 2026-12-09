import { useEffect, useState } from 'react';

import { bnDigits, levelName, SUBJECTS, store, subjectName, type Chapter, type Deck, type Qa, type Review as ReviewData, type ReviewState } from '../data';
import { Badge, Button, Empty, Loading, useAction, useLoad, useMe, useUi } from './kit';
import { LessonEditor } from './Lessons';
import { QaEditor } from './QaEditor';
import { QaView } from './QaView';

// যাচাই: সম্পাদকের তোলা প্রশ্ন মালিক পড়ে দেখেন। ঠিক থাকলে অ্যাপে যায়, না থাকলে কারণ লিখে ফেরত।
// সম্পাদক এখানে দেখেন কোনগুলো ফেরত এসেছে আর কেন।

const REASONS = ['বানান ভুল', 'উত্তর ভুল', 'উত্তর অসম্পূর্ণ', 'সঠিক অপশন ভুল', 'ছবি অস্পষ্ট', 'ভুল অধ্যায়ে', 'বোর্ড বা সাল ভুল'];

const where = (c: Chapter) => `${levelName(c.level)} · ${subjectName(c.subject_id)} · অধ্যায় ${bnDigits(c.no)}: ${c.title}`;

function SendBack({ busy, onSend, onCancel }: { busy: boolean; onSend: (note: string) => void; onCancel: () => void }) {
  const [note, setNote] = useState('');
  return (
    <div className="sendback">
      <div className="row">
        {REASONS.map((r) => (
          <button key={r} type="button" className="chip" onClick={() => setNote((n) => (n ? `${n}; ${r}` : r))}>
            {r}
          </button>
        ))}
      </div>
      <textarea className="input" rows={2} autoFocus value={note} onChange={(e) => setNote(e.target.value)} placeholder="কী ঠিক করতে হবে, লিখুন" aria-label="ফেরত পাঠানোর কারণ" />
      <div className="row-end">
        <Button kind="line" onClick={onCancel}>
          থাক
        </Button>
        <Button kind="danger" busy={busy} disabled={!note.trim()} onClick={() => onSend(note.trim())}>
          ফেরত পাঠান
        </Button>
      </div>
    </div>
  );
}

function Actions({
  owner,
  state,
  busy,
  onOk,
  onBack,
  onEdit,
}: {
  owner: boolean;
  state: ReviewState;
  busy: boolean;
  onOk: () => void;
  onBack: (note: string) => void;
  onEdit: () => void;
}) {
  const [sending, setSending] = useState(false);
  if (sending)
    return (
      <SendBack
        busy={busy}
        onCancel={() => setSending(false)}
        onSend={(n) => {
          onBack(n);
          setSending(false);
        }}
      />
    );
  return (
    <div className="row review-actions">
      {owner ? (
        <Button busy={busy} onClick={onOk}>
          ✓ ঠিক আছে
        </Button>
      ) : null}
      {owner && state === 'waiting' ? (
        <Button kind="line" onClick={() => setSending(true)}>
          ফেরত পাঠান
        </Button>
      ) : null}
      <Button kind={owner ? 'quiet' : 'primary'} onClick={onEdit}>
        {owner ? 'নিজে বদলান' : 'ঠিক করুন'}
      </Button>
    </div>
  );
}

export function Review({ onCount }: { onCount: (n: number) => void }) {
  const owner = useMe().role === 'owner';
  const [state, setState] = useState<ReviewState>(owner ? 'waiting' : 'returned');
  const data = useLoad(() => store.review(state), [state]);
  const [list, setList] = useState<ReviewData | null>(null);
  const [editing, setEditing] = useState<{ qa: Qa; chapter: Chapter } | Deck | null>(null);
  const { busy, run } = useAction();
  const { confirm } = useUi();

  useEffect(() => setList(data.data), [data.data]);
  const total = list ? list.qas.length + list.decks.length : 0;
  useEffect(() => {
    if (list && state === (owner ? 'waiting' : 'returned')) onCount(total);
  }, [list, state, owner, total, onCount]);

  const dropQa = (ids: string[]) => setList((l) => (l ? { ...l, qas: l.qas.filter((x) => !ids.includes(x.qa.id)) } : l));
  const dropDeck = (id: string) => setList((l) => (l ? { ...l, decks: l.decks.filter((d) => d.id !== id) } : l));

  async function judge(table: 'qas' | 'decks', id: string, note: string | null) {
    const ok = await run(
      () => store.update(table, id, note === null ? { verified: true, review_note: null } : { verified: false, review_note: note }),
      note === null ? 'যাচাই হলো, অ্যাপে যাবে' : 'ফেরত পাঠানো হলো',
    );
    if (ok) {
      if (table === 'qas') dropQa([id]);
      else dropDeck(id);
    }
  }

  async function approveAll(items: { qa: Qa }[], label: string) {
    const yes = await confirm({
      title: `${bnDigits(items.length)}টি প্রশ্ন একসাথে ঠিক বলবেন?`,
      body: `${label}: সবগুলো পড়ে দেখেছেন তো? ঠিক বললে সবগুলো ছাত্রদের অ্যাপে যাবে।`,
      yes: 'সবগুলো ঠিক আছে',
    });
    if (!yes) return;
    const done: string[] = [];
    await run(async () => {
      for (const { qa } of items) {
        await store.update('qas', qa.id, { verified: true, review_note: null });
        done.push(qa.id);
      }
    }, 'সবগুলো যাচাই হলো');
    dropQa(done);
  }

  if (editing) {
    const close = () => {
      setEditing(null);
      data.reload();
    };
    if ('cards' in editing) {
      const subject = SUBJECTS.find((s) => s.id === editing.subject_id);
      if (subject) return <LessonEditor level={editing.level} subject={subject} deck={editing} suggestNo={editing.no} onDone={close} back="যাচাইয়ের তালিকা" />;
    } else
      return (
        <QaEditor
          chapter={editing.chapter}
          kind={editing.qa.kind}
          qa={editing.qa}
          suggestNo={editing.qa.no}
          sticky={{ board: '', year: '' }}
          back="যাচাইয়ের তালিকা"
          onClose={close}
          onSaved={close}
        />
      );
  }

  // অধ্যায় অনুযায়ী ভাগ, যাতে এক অধ্যায়ের প্রশ্ন একসাথে পড়া যায়
  const groups: { chapter: Chapter; items: { qa: Qa; chapter: Chapter }[] }[] = [];
  for (const item of list?.qas ?? []) {
    const g = groups.find((x) => x.chapter.id === item.chapter.id);
    if (g) g.items.push(item);
    else groups.push({ chapter: item.chapter, items: [item] });
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>{owner ? 'যাচাই' : 'ফেরত এসেছে'}</h2>
          <p className="muted">
            {owner
              ? 'দলের তোলা প্রশ্ন আর পাঠ। "ঠিক আছে" বললে ছাত্রদের অ্যাপে যাবে; ভুল থাকলে কারণ লিখে ফেরত পাঠান।'
              : 'মালিক এগুলো ফেরত পাঠিয়েছেন। মন্তব্য পড়ে ঠিক করুন; সংরক্ষণ করলে আবার যাচাইয়ে যাবে।'}
          </p>
        </div>
        {owner ? (
          <nav className="kinds" aria-label="কোনগুলো">
            <button type="button" className={`kind ${state === 'waiting' ? 'kind-on' : ''}`} onClick={() => setState('waiting')}>
              অপেক্ষায়
            </button>
            <button type="button" className={`kind ${state === 'returned' ? 'kind-on' : ''}`} onClick={() => setState('returned')}>
              ফেরত পাঠানো
            </button>
          </nav>
        ) : null}
      </div>

      {data.error ? <p className="error">{data.error}</p> : null}
      {!list ? (
        <Loading />
      ) : total === 0 ? (
        <Empty title={state === 'waiting' ? 'যাচাইয়ের অপেক্ষায় কিছু নেই।' : owner ? 'ফেরত পাঠানো কিছু নেই।' : 'কিছুই ফেরত আসেনি। দারুণ!'} />
      ) : (
        <div className="stack">
          {groups.map((g) => (
            <div key={g.chapter.id} className="review-group">
              <div className="row-split">
                <h3 className="review-where">{where(g.chapter)}</h3>
                {owner && state === 'waiting' && g.items.length > 1 ? (
                  <Button kind="quiet" busy={busy} onClick={() => void approveAll(g.items, where(g.chapter))}>
                    এই অধ্যায়ের সব ঠিক আছে
                  </Button>
                ) : null}
              </div>
              {g.items.map(({ qa, chapter }) => (
                <div key={qa.id} className="review-item">
                  {qa.review_note ? (
                    <p className="note note-bad">
                      <strong>মন্তব্য:</strong> {qa.review_note}
                    </p>
                  ) : null}
                  <QaView qa={qa} />
                  <Actions
                    owner={owner}
                    state={state}
                    busy={busy}
                    onOk={() => void judge('qas', qa.id, null)}
                    onBack={(n) => void judge('qas', qa.id, n)}
                    onEdit={() => setEditing({ qa, chapter })}
                  />
                </div>
              ))}
            </div>
          ))}

          {list.decks.length ? (
            <div className="review-group">
              <h3 className="review-where">ছোটদের পাঠ</h3>
              {list.decks.map((d) => (
                <div key={d.id} className="review-item">
                  {d.review_note ? (
                    <p className="note note-bad">
                      <strong>মন্তব্য:</strong> {d.review_note}
                    </p>
                  ) : null}
                  <p className="review-deck">
                    <Badge>
                      {levelName(d.level)} · {subjectName(d.subject_id)}
                    </Badge>{' '}
                    <strong>
                      পাঠ {bnDigits(d.no)}: {d.title}
                    </strong>
                  </p>
                  <div className="deck-cards">
                    {d.cards.map((c, i) => (
                      <span key={i} className="deck-card">
                        <b>{c.big}</b> {c.picture} <span>{c.word}</span>
                      </span>
                    ))}
                  </div>
                  <Actions
                    owner={owner}
                    state={state}
                    busy={busy}
                    onOk={() => void judge('decks', d.id, null)}
                    onBack={(n) => void judge('decks', d.id, n)}
                    onEdit={() => setEditing(d)}
                  />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
