import { useEffect, useMemo, useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode } from 'react';

import {
  BOARDS,
  bnDigits,
  KINDS,
  looksLikeBijoy,
  newId,
  OPTION_MARKS,
  parseNo,
  parseYear,
  PARTS,
  store,
  yearOk,
  type Board,
  type Chapter,
  type Draft,
  type Kind,
  type Part,
  type Qa,
} from '../data';
import { Button, Field, useAction, useMe, useUi } from './kit';
import { Picture, type Incoming } from './Picture';
import { QaView } from './QaView';

// একটা প্রশ্ন লেখার পাতা। ধরন অনুযায়ী ঘর বদলায়, পাশে অ্যাপে যেমন দেখাবে।
// লেখা সাথে সাথে এই ব্রাউজারে খসড়া হিসেবে থাকে, বিদ্যুৎ গেলে বা পাতা বন্ধ হলেও হারায় না।

type Form = {
  no: string;
  q: string;
  a: string;
  q_image: string | null;
  a_image: string | null;
  parts: Part[];
  options: string[];
  correct: number | null;
  board: Board | '';
  year: string;
  verified: boolean;
};

/** "পরেরটা" খুললে বোর্ড আর সাল আগেরটার মতোই থাকে */
export type Sticky = { board: Board | ''; year: string };

const blankParts = (): Part[] => PARTS.map(() => ({ q: '', a: '' }));

function fromQa(qa: Qa | null, no: number, sticky: Sticky): Form {
  return {
    no: bnDigits(qa?.no ?? no),
    q: qa?.q ?? '',
    a: qa?.a ?? '',
    q_image: qa?.q_image ?? null,
    a_image: qa?.a_image ?? null,
    parts: qa?.parts?.length === 4 ? qa.parts.map((p) => ({ q: p.q ?? '', a: p.a ?? '' })) : blankParts(),
    options: qa?.options?.length === 4 ? [...qa.options] : ['', '', '', ''],
    correct: qa?.correct ?? null,
    board: qa ? (qa.board ?? '') : sticky.board,
    year: qa ? (qa.year ? bnDigits(qa.year) : '') : sticky.year,
    verified: qa?.verified ?? false,
  };
}

const draftKey = (chapter: Chapter, kind: Kind, qa: Qa | null) => `medha-admin/draft/${qa ? qa.id : `${chapter.id}/${kind}/new`}`;

function readDraft(key: string): Form | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Form) : null;
  } catch {
    return null;
  }
}

function writeDraft(key: string, form: Form | null) {
  try {
    if (form) localStorage.setItem(key, JSON.stringify(form));
    else localStorage.removeItem(key);
  } catch {
    // খসড়া রাখা না গেলেও লেখা চলবে
  }
}

/** কী কী এখনো বাকি; ফাঁকা হলে সংরক্ষণ করা যায় */
function missing(kind: Kind, f: Form): string[] {
  const out: string[] = [];
  if (!(parseNo(f.no) > 0)) out.push('নম্বর');
  if (!f.q.trim() && !f.q_image) out.push(kind === 'creative' ? 'উদ্দীপক' : 'প্রশ্ন');
  if (kind === 'creative') {
    const empty = PARTS.filter((_, i) => !f.parts[i].q.trim()).map((p) => p.mark);
    if (empty.length) out.push(`${empty.join(', ')} অংশের প্রশ্ন`);
  } else if (kind === 'mcq') {
    const empty = OPTION_MARKS.filter((_, i) => !f.options[i].trim());
    if (empty.length) out.push(`অপশন ${empty.join(', ')}`);
    if (f.correct === null) out.push('সঠিক উত্তর বাছাই');
  } else if (!f.a.trim() && !f.a_image) out.push('উত্তর');
  if (f.year.trim() && !yearOk(parseYear(f.year))) out.push('সাল ঠিক করা');
  return out;
}

function toRow(kind: Kind, f: Form, verified: boolean): Omit<Draft<'qas'>, 'id' | 'chapter_id'> {
  return {
    no: parseNo(f.no),
    kind,
    q: f.q.trim(),
    a: kind === 'creative' ? '' : f.a.trim(),
    q_image: f.q_image,
    a_image: f.a_image,
    parts: kind === 'creative' ? f.parts.map((p) => ({ q: p.q.trim(), a: p.a.trim() })) : null,
    options: kind === 'mcq' ? f.options.map((o) => o.trim()) : null,
    correct: kind === 'mcq' ? f.correct : null,
    board: f.board || null,
    year: f.year.trim() ? parseYear(f.year) : null,
    verified,
    review_note: null,
  };
}

// গণিত আর বিজ্ঞানের চিহ্ন, যেটা শেষে ছোঁয়া ঘরে কার্সরের জায়গায় বসে
const SYMBOLS: [string, string][] = [
  ['গণিত', '× ÷ ± = ≠ ≈ ≤ ≥ < > √ ∛ π ∞ ° ∠ △ ∥ ⊥ ≅ ∼ ½ ⅓ ¼ ¾ ∴ ∵ ∈ ∉ ∪ ∩ ⊂ ⊆ ∅ Σ ∫ θ α β γ'],
  ['বিজ্ঞান', '→ ← ⇌ ↑ ↓ Δ λ μ Ω ℃ ℉ Å ‰'],
  ['ঘাত', '⁰ ¹ ² ³ ⁴ ⁵ ⁶ ⁷ ⁸ ⁹ ⁺ ⁻ ⁿ ˣ'],
  ['নিচে', '₀ ₁ ₂ ₃ ₄ ₅ ₆ ₇ ₈ ₉ ₊ ₋ ₙ ₓ'],
];

type TextField = HTMLTextAreaElement | HTMLInputElement;

function put(el: TextField | null, sym: string) {
  if (!el) return;
  el.focus();
  // execCommand রাখলে Ctrl+Z দিয়ে ফেরানো যায়; না চললে সরাসরি বসাই
  if (document.execCommand?.('insertText', false, sym)) return;
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? start;
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')?.set;
  setter?.call(el, el.value.slice(0, start) + sym + el.value.slice(end));
  el.setSelectionRange(start + sym.length, start + sym.length);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function Symbols({ target }: { target: React.RefObject<TextField | null> }) {
  // ফোনে জায়গা কম, তাই শুরুতে গুটানো
  const [open, setOpen] = useState(() => typeof window === 'undefined' || window.innerWidth > 720);
  return (
    <div className="symbols">
      <button type="button" className="symbols-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? '▾' : '▸'} চিহ্ন (x², H₂O, √, π …)
      </button>
      {open
        ? SYMBOLS.map(([group, list]) => (
            <div key={group} className="symbols-row" role="toolbar" aria-label={group}>
              <span className="symbols-group">{group}</span>
              {list.split(' ').map((s) => (
                <button key={s} type="button" className="sym" onMouseDown={(e) => e.preventDefault()} onClick={() => put(target.current, s)}>
                  {s}
                </button>
              ))}
            </div>
          ))
        : null}
    </div>
  );
}

/** স্ক্রিনশট লেখার ঘরে পেস্ট করলে লেখা না হয়ে ছবি হয়ে যায় */
function imageFrom(e: ClipboardEvent): Blob | null {
  if (e.clipboardData.getData('text/plain')) return null;
  return [...e.clipboardData.files].find((f) => f.type.startsWith('image/')) ?? null;
}

function Warn({ text }: { text: string }) {
  return looksLikeBijoy(text) ? <span className="field-warn">এটা বিজয়ের পুরোনো (ANSI) লেখা মনে হচ্ছে। ইউনিকোডে লিখুন, নইলে অ্যাপে উল্টাপাল্টা দেখাবে।</span> : null;
}

export function QaEditor({
  chapter,
  kind,
  qa,
  suggestNo,
  sticky,
  onClose,
  onSaved,
  back = 'তালিকায় ফিরুন',
}: {
  chapter: Chapter;
  kind: Kind;
  qa: Qa | null;
  suggestNo: number;
  sticky: Sticky;
  onClose: () => void;
  onSaved: (again: boolean, saved: { no: number } & Sticky) => void;
  back?: string;
}) {
  const me = useMe();
  const owner = me.role === 'owner';
  const key = draftKey(chapter, kind, qa);
  const initial = useMemo(() => fromQa(qa, suggestNo, sticky), [qa, suggestNo, sticky]);
  const [restored] = useState(() => readDraft(key));
  const [f, setF] = useState<Form>(() => (restored ? { ...restored, verified: owner && restored.verified } : initial));
  const [showRestored, setShowRestored] = useState(!!restored);
  const [pasted, setPasted] = useState<{ q: Incoming; a: Incoming }>({ q: null, a: null });
  const last = useRef<TextField | null>(null);
  const { busy, run } = useAction();
  const { confirm } = useUi();
  const dirty = JSON.stringify(f) !== JSON.stringify(initial);
  const lack = missing(kind, f);
  const name = KINDS.find((k) => k.id === kind)!;

  // প্রতিটা বদল খসড়া হিসেবে রাখা
  useEffect(() => {
    const t = setTimeout(() => writeDraft(key, dirty ? f : null), 300);
    return () => clearTimeout(t);
  }, [key, f, dirty]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));
  const setPart = (i: number, k: keyof Part, v: string) => setF((x) => ({ ...x, parts: x.parts.map((p, j) => (j === i ? { ...p, [k]: v } : p)) }));
  const setOption = (i: number, v: string) => setF((x) => ({ ...x, options: x.options.map((o, j) => (j === i ? v : o)) }));

  async function save(again: boolean) {
    if (lack.length || busy) return;
    const row = toRow(kind, f, owner && f.verified);
    const done = await run(
      () => (qa ? store.update('qas', qa.id, row) : store.create('qas', { id: newId(chapter.id, kind, row.no), chapter_id: chapter.id, ...row })),
      owner && f.verified ? 'সংরক্ষণ হয়েছে, অ্যাপে যাবে' : 'সংরক্ষণ হয়েছে, যাচাইয়ের অপেক্ষায়',
    );
    if (done) {
      writeDraft(key, null);
      onSaved(again && !qa, { no: row.no, board: f.board, year: f.year });
    }
  }

  async function leave() {
    if (dirty) {
      const yes = await confirm({
        title: 'সংরক্ষণ না করেই ফিরবেন?',
        body: 'লেখাটা এই ব্রাউজারে খসড়া হিসেবে থেকে যাবে। আবার খুললে ফিরে পাবেন।',
        yes: 'ফিরে যান',
      });
      if (!yes) return;
    }
    onClose();
  }

  async function trash() {
    if (!qa) return;
    const yes = await confirm({ title: 'প্রশ্নটা ট্র্যাশে পাঠাবেন?', body: 'অ্যাপ থেকে সরে যাবে। ট্র্যাশ থেকে পরে ফেরত আনা যাবে।', yes: 'ট্র্যাশে পাঠাও', danger: true });
    if (yes && (await run(() => store.trash('qas', qa.id), 'ট্র্যাশে পাঠানো হয়েছে'))) {
      writeDraft(key, null);
      onClose();
    }
  }

  function keys(e: KeyboardEvent) {
    if (!(e.ctrlKey || e.metaKey)) return;
    if (e.key === 's' || e.key === 'S') {
      e.preventDefault();
      void save(false);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      void save(!qa);
    }
  }

  const text = (label: string, value: string, onChange: (v: string) => void, rows: number, extra?: { hint?: string; image?: 'q' | 'a'; placeholder?: string }): ReactNode => (
    <Field label={label} hint={extra?.hint}>
      <textarea
        className="input"
        rows={rows}
        value={value}
        placeholder={extra?.placeholder}
        onChange={(e) => onChange(e.target.value)}
        onPaste={
          extra?.image
            ? (e) => {
                const file = imageFrom(e);
                if (file) {
                  e.preventDefault();
                  setPasted((p) => ({ ...p, [extra.image!]: { file, n: Date.now() } }));
                }
              }
            : undefined
        }
      />
    </Field>
  );

  return (
    <section
      className="panel editor"
      onKeyDown={keys}
      onFocus={(e) => {
        const t = e.target;
        if (t instanceof HTMLTextAreaElement || (t instanceof HTMLInputElement && t.type === 'text')) last.current = t;
      }}>
      <div className="panel-head">
        <div>
          <button type="button" className="back" onClick={() => void leave()}>
            ‹ {back}
          </button>
          <h2>{qa ? `${name.name} ${bnDigits(qa.no)} বদলান` : `নতুন ${name.one}`}</h2>
          <p className="muted">
            অধ্যায় {bnDigits(chapter.no)}: {chapter.title}
          </p>
        </div>
        {qa ? (
          <Button kind="quiet" busy={busy} onClick={() => void trash()}>
            ট্র্যাশে পাঠান
          </Button>
        ) : null}
      </div>

      {qa?.review_note ? (
        <div className="note note-bad" role="note">
          <strong>মালিক ফেরত পাঠিয়েছেন:</strong> {qa.review_note}
          <span className="muted"> ঠিক করে সংরক্ষণ করলে আবার যাচাইয়ে যাবে।</span>
        </div>
      ) : null}
      {qa?.verified && !owner ? <div className="note">এটা যাচাই করা। বদলালে অ্যাপ থেকে সরে আবার যাচাইয়ের জন্য যাবে।</div> : null}
      {showRestored ? (
        <div className="note note-row">
          <span>আগের সংরক্ষণ না-করা লেখা ফিরিয়ে আনা হয়েছে।</span>
          <Button
            kind="quiet"
            onClick={() => {
              setF(initial);
              writeDraft(key, null);
              setShowRestored(false);
            }}>
            খসড়া ফেলে দিন
          </Button>
        </div>
      ) : null}

      <div className="editor-grid">
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            void save(false);
          }}>
          <div className="row row-end-align">
            <Field label={`${name.name} নং`}>
              <input className="input input-short" inputMode="numeric" value={f.no} onChange={(e) => set('no', e.target.value)} />
            </Field>
            <Field label="বোর্ড (ঐচ্ছিক)">
              <select className="input" value={f.board} onChange={(e) => set('board', e.target.value as Board | '')}>
                <option value="">বোর্ডের প্রশ্ন না</option>
                {BOARDS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="সাল">
              <input className="input input-short" inputMode="numeric" placeholder="২০২৩" value={f.year} onChange={(e) => set('year', e.target.value)} />
            </Field>
          </div>

          <Symbols target={last} />

          {text(kind === 'creative' ? 'উদ্দীপক' : 'প্রশ্ন', f.q, (v) => set('q', v), kind === 'creative' ? 5 : 3, {
            image: 'q',
            hint:
              kind === 'mcq'
                ? 'বহুপদী সমাপ্তিসূচক হলে i, ii, iii আলাদা লাইনে এখানেই লিখুন; অপশনে "i ও ii" এভাবে।'
                : 'চিত্র বা ছক থাকলে নিচে ছবি দিন। স্ক্রিনশট এই ঘরে পেস্ট করলেও ছবি হয়ে যাবে।',
          })}
          <Warn text={f.q} />
          <Picture
            label={kind === 'creative' ? 'উদ্দীপকের ছবি' : 'প্রশ্নের ছবি'}
            path={f.q_image}
            folder={chapter.id}
            incoming={pasted.q}
            onChange={(p) => set('q_image', p)}
          />

          {kind === 'creative'
            ? PARTS.map((p, i) => (
                <fieldset key={p.mark} className="part">
                  <legend>
                    {p.mark}. {p.name} <span className="muted">({bnDigits(p.score)} নম্বর)</span>
                  </legend>
                  {text(`${p.mark} প্রশ্ন`, f.parts[i].q, (v) => setPart(i, 'q', v), 2)}
                  {text(`${p.mark} উত্তর`, f.parts[i].a, (v) => setPart(i, 'a', v), p.score > 1 ? 6 : 3)}
                  <Warn text={f.parts[i].q + f.parts[i].a} />
                </fieldset>
              ))
            : null}

          {kind === 'mcq' ? (
            <fieldset className="part">
              <legend>অপশন আর সঠিক উত্তর</legend>
              <div className="options">
                {OPTION_MARKS.map((m, i) => (
                  <div key={m} className={`option ${f.correct === i ? 'option-on' : ''}`}>
                    <label className="option-pick" title="এটাই সঠিক">
                      <input type="radio" name="correct" checked={f.correct === i} onChange={() => set('correct', i)} />
                      <span>{m}</span>
                    </label>
                    <input className="input" type="text" aria-label={`অপশন ${m}`} value={f.options[i]} onChange={(e) => setOption(i, e.target.value)} />
                  </div>
                ))}
              </div>
              <span className="field-hint">বাম পাশের গোল ঘরে চাপ দিয়ে সঠিক উত্তর বেছে দিন।</span>
            </fieldset>
          ) : null}

          {kind !== 'creative'
            ? text(kind === 'mcq' ? 'ব্যাখ্যা (ঐচ্ছিক)' : 'উত্তর', f.a, (v) => set('a', v), kind === 'mcq' ? 3 : 8, { image: 'a' })
            : null}
          {kind !== 'creative' ? <Warn text={f.a} /> : null}
          <Picture label="উত্তরের ছবি" path={f.a_image} folder={chapter.id} incoming={pasted.a} onChange={(p) => set('a_image', p)} />

          {owner ? (
            <label className="check">
              <input type="checkbox" checked={f.verified} onChange={(e) => set('verified', e.target.checked)} />
              <span>
                <strong>যাচাই করা</strong>
                <span className="muted"> চিহ্ন দিলেই ছাত্রদের অ্যাপে যাবে।</span>
              </span>
            </label>
          ) : (
            <p className="note">সংরক্ষণের পর মালিক যাচাই করলে তবেই ছাত্রদের অ্যাপে যাবে।</p>
          )}

          <div className="editor-bar">
            <span className="editor-lack">
              {lack.length ? (
                <>বাকি: {lack.join(' · ')}</>
              ) : (
                <span className="muted">
                  <kbd>Ctrl</kbd>+<kbd>S</kbd> সংরক্ষণ{qa ? '' : <>, <kbd>Ctrl</kbd>+<kbd>Enter</kbd> সংরক্ষণ করে পরেরটা</>}
                </span>
              )}
            </span>
            <span className="row">
              {!qa ? (
                <Button kind="line" busy={busy} disabled={lack.length > 0} onClick={() => void save(true)}>
                  সংরক্ষণ করে পরেরটা
                </Button>
              ) : null}
              <Button type="submit" busy={busy} disabled={lack.length > 0}>
                সংরক্ষণ
              </Button>
            </span>
          </div>
        </form>

        <aside className="editor-preview" aria-label="অ্যাপে যেমন দেখাবে">
          <p className="preview-label">অ্যাপে যেমন দেখাবে</p>
          <QaView qa={{ ...toRow(kind, f, false), no: parseNo(f.no) || 0, year: yearOk(parseYear(f.year)) ? parseYear(f.year) : null }} />
        </aside>
      </div>
    </section>
  );
}
