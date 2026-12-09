import { useState } from 'react';

import { newId, parseNo, store, type Card, type Deck, type Level, type Subject } from '../data';
import { Status } from './Content';
import { Badge, bnDigits, Button, Empty, Field, Loading, useAction, useLoad, useMe, useUi } from './kit';

// ছোটদের বই: পাঠ, আর প্রতিটা পাঠে কয়েকটা কার্ড (বর্ণ বা সংখ্যা, শব্দ, ছবি)।

const graphemes = (s: string) => [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(s)].length;

/** সংখ্যার কার্ডে একটা ছবি দিলে সংখ্যা অনুযায়ী (১০ পর্যন্ত) বারবার দেখানো হয়, CSV তোলার নিয়মের মতোই */
function fillPicture(subjectId: string, card: Card): Card {
  const picture = card.picture.replace(/\s/g, '');
  const value = parseNo(card.big);
  if (subjectId === 'numbers' && graphemes(picture) === 1 && value >= 2 && value <= 10) return { ...card, picture: picture.repeat(value) };
  return { ...card, picture };
}

export function Lessons({ level, subject }: { level: Level; subject: Subject }) {
  const list = useLoad(() => store.decks(level, subject.id), [level, subject.id]);
  const [open, setOpen] = useState<Deck | 'new' | null>(null);

  if (open) {
    const no = list.data?.length ? Math.max(...list.data.map((d) => d.no)) + 1 : 1;
    return (
      <LessonEditor
        level={level}
        subject={subject}
        deck={open === 'new' ? null : open}
        suggestNo={no}
        onDone={() => {
          setOpen(null);
          list.reload();
        }}
      />
    );
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{subject.name}: পাঠ</h2>
        <Button onClick={() => setOpen('new')}>+ নতুন পাঠ</Button>
      </div>
      {list.error ? <p className="error">{list.error}</p> : null}
      {!list.data ? (
        <Loading />
      ) : list.data.length === 0 ? (
        <Empty title="এই বইয়ে এখনো কোনো পাঠ নেই।">
          <p>প্রথম পাঠ যোগ করুন। যতক্ষণ কিছু না থাকে, অ্যাপে নমুনা পাঠ দেখায়।</p>
        </Empty>
      ) : (
        <ul className="list">
          {list.data.map((d) => (
            <li key={d.id}>
              <button type="button" className="item" onClick={() => setOpen(d)}>
                <span className="item-no">{bnDigits(d.no)}</span>
                <span className="item-main">
                  {d.title}
                  <span className="deck-peek" aria-hidden>
                    {d.cards.map((c) => c.big).join(' ')}
                  </span>
                </span>
                <span className="item-tags">
                  <Badge>{bnDigits(d.cards.length)}টি কার্ড</Badge>
                  <Status verified={d.verified} note={d.review_note} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const blank: Card = { big: '', word: '', en: '', picture: '' };

export function LessonEditor({
  level,
  subject,
  deck,
  suggestNo,
  onDone,
  back = 'পাঠের তালিকা',
}: {
  level: Level;
  subject: Subject;
  deck: Deck | null;
  suggestNo: number;
  onDone: () => void;
  back?: string;
}) {
  const owner = useMe().role === 'owner';
  const [no, setNo] = useState(bnDigits(deck?.no ?? suggestNo));
  const [title, setTitle] = useState(deck?.title ?? '');
  const [titleEn, setTitleEn] = useState(deck?.title_en ?? '');
  const [verified, setVerified] = useState(deck?.verified ?? false);
  const [cards, setCards] = useState<Card[]>(deck?.cards.length ? deck.cards.map((c) => ({ ...blank, ...c })) : [{ ...blank }]);
  const [at, setAt] = useState(0);
  const { busy, run } = useAction();
  const { confirm } = useUi();
  const numbers = subject.id === 'numbers';

  const n = parseNo(no);
  const filled = cards.filter((c) => c.big.trim() || c.word.trim() || c.picture.trim());
  const broken = filled.findIndex((c) => !c.big.trim() || !c.word.trim() || !c.picture.trim());
  const ok = n > 0 && title.trim() && filled.length > 0 && broken === -1;
  const shown = cards[Math.min(at, cards.length - 1)];

  const setCard = (i: number, patch: Partial<Card>) => setCards((list) => list.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const move = (i: number, by: number) =>
    setCards((list) => {
      const next = [...list];
      const [c] = next.splice(i, 1);
      next.splice(i + by, 0, c);
      setAt(i + by);
      return next;
    });

  async function save() {
    if (!ok) return;
    const clean = filled.map((c) => {
      const card = fillPicture(subject.id, { big: c.big.trim(), word: c.word.trim(), picture: c.picture, ...(c.en?.trim() ? { en: c.en.trim() } : {}) });
      return card;
    });
    const row = { no: n, title: title.trim(), title_en: titleEn.trim(), cards: clean, verified: owner && verified, review_note: null };
    const done = await run(
      () => (deck ? store.update('decks', deck.id, row) : store.create('decks', { id: newId(level, subject.id, n), level, subject_id: subject.id, ...row })),
      'পাঠ সংরক্ষণ হয়েছে',
    );
    if (done) onDone();
  }

  async function trash() {
    if (!deck) return;
    const yes = await confirm({ title: 'পাঠটা ট্র্যাশে পাঠাবেন?', body: `"${deck.title}" অ্যাপ থেকে সরে যাবে। ট্র্যাশ থেকে পরে ফেরত আনা যাবে।`, yes: 'ট্র্যাশে পাঠাও', danger: true });
    if (yes && (await run(() => store.trash('decks', deck.id), 'ট্র্যাশে পাঠানো হয়েছে'))) onDone();
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{deck ? `পাঠ ${bnDigits(deck.no)}: ${deck.title}` : 'নতুন পাঠ'}</h2>
        <Button kind="line" onClick={onDone}>
          ← {back}
        </Button>
      </div>
      {deck?.review_note ? (
        <div className="note note-bad" role="note">
          <strong>মালিক ফেরত পাঠিয়েছেন:</strong> {deck.review_note}
          <span className="muted"> ঠিক করে সংরক্ষণ করলে আবার যাচাইয়ে যাবে।</span>
        </div>
      ) : null}

      <div className="lesson-grid">
        <div className="form">
          <div className="row">
            <Field label="পাঠ নং">
              <input className="input input-short" inputMode="numeric" value={no} onChange={(e) => setNo(e.target.value)} />
            </Field>
            <Field label="পাঠের নাম">
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="যেমন: স্বরবর্ণ" />
            </Field>
            <Field label="ইংরেজিতে নাম">
              <input className="input" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} placeholder="Vowels" />
            </Field>
          </div>

          <div className="cards-head">
            <h3>কার্ড ({bnDigits(filled.length)}টি)</h3>
            <span className="muted">{numbers ? 'একটা ছবি দিলে সংখ্যা অনুযায়ী বারবার দেখাবে।' : 'ছবির ঘরে একটা ইমোজি দিন, যেমন 🐍'}</span>
          </div>
          <div className="cards">
            <div className="card-row card-row-head" aria-hidden>
              <span>{numbers ? 'সংখ্যা' : 'বর্ণ'}</span>
              <span>শব্দ</span>
              <span>ইংরেজি</span>
              <span>ছবি</span>
              <span />
            </div>
            {cards.map((c, i) => (
              <div key={i} className={`card-row ${i === at ? 'card-row-on' : ''} ${i === broken ? 'card-row-bad' : ''}`} onFocus={() => setAt(i)}>
                <input className="input input-big" aria-label={`কার্ড ${i + 1}: বর্ণ`} value={c.big} onChange={(e) => setCard(i, { big: e.target.value })} />
                <input className="input" aria-label={`কার্ড ${i + 1}: শব্দ`} value={c.word} onChange={(e) => setCard(i, { word: e.target.value })} />
                <input className="input" aria-label={`কার্ড ${i + 1}: ইংরেজি`} value={c.en ?? ''} onChange={(e) => setCard(i, { en: e.target.value })} />
                <input className="input input-pic" aria-label={`কার্ড ${i + 1}: ছবি`} value={c.picture} onChange={(e) => setCard(i, { picture: e.target.value })} />
                <span className="card-tools">
                  <button type="button" className="tool" aria-label="ওপরে" disabled={i === 0} onClick={() => move(i, -1)}>
                    ↑
                  </button>
                  <button type="button" className="tool" aria-label="নিচে" disabled={i === cards.length - 1} onClick={() => move(i, 1)}>
                    ↓
                  </button>
                  <button
                    type="button"
                    className="tool tool-bad"
                    aria-label="কার্ড সরান"
                    disabled={cards.length === 1}
                    onClick={() => {
                      setCards((list) => list.filter((_, j) => j !== i));
                      setAt(Math.max(0, i - 1));
                    }}>
                    ✕
                  </button>
                </span>
              </div>
            ))}
          </div>
          <Button
            kind="line"
            onClick={() => {
              setCards((list) => [...list, { ...blank }]);
              setAt(cards.length);
            }}>
            + কার্ড যোগ করুন
          </Button>
          {broken !== -1 ? <p className="error">কার্ড {bnDigits(broken + 1)}-এ বর্ণ, শব্দ বা ছবি খালি।</p> : null}

          {owner ? (
            <label className="check">
              <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} />
              <span>
                <strong>যাচাই করা</strong>
                <span className="muted"> চিহ্ন দিলেই পাঠটা ছোটদের অ্যাপে যাবে।</span>
              </span>
            </label>
          ) : (
            <p className="note">সংরক্ষণের পর মালিক যাচাই করলে তবেই ছোটদের অ্যাপে যাবে।</p>
          )}

          <div className="row-split">
            {deck ? (
              <Button kind="quiet" busy={busy} onClick={() => void trash()}>
                ট্র্যাশে পাঠান
              </Button>
            ) : (
              <span />
            )}
            <div className="row">
              <Button kind="line" onClick={onDone}>
                বাতিল
              </Button>
              <Button busy={busy} disabled={!ok} onClick={() => void save()}>
                পাঠ সংরক্ষণ
              </Button>
            </div>
          </div>
        </div>

        <aside className="preview" aria-label="অ্যাপে যেমন দেখাবে">
          <p className="muted">অ্যাপে যেমন দেখাবে</p>
          <div className="kid-card">
            <div className="kid-row">
              <span className="kid-big">{shown?.big || '?'}</span>
              <span className="kid-pic">{shown ? fillPicture(subject.id, shown).picture || '🖼️' : ''}</span>
            </div>
            <span className="kid-word">{shown?.word || 'শব্দ'}</span>
          </div>
          <p className="muted">
            কার্ড {bnDigits(Math.min(at, cards.length - 1) + 1)} / {bnDigits(cards.length)}
          </p>
        </aside>
      </div>
    </section>
  );
}
