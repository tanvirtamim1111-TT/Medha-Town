import React, { useMemo, useState } from 'react';
import { Search, Plus, Pin, PinOff, Trash2, PenLine, WandSparkles, Layers, ListChecks, Check, ChevronLeft, ChevronRight, ImagePlus, Sparkles } from 'lucide-react';
import { useStore, n, ago, uid, shuffle } from '../lib.js';
import { SUBJ, BANK, sl } from '../data.js';
import { Screen, Tag, Thinking, Confirm } from '../ui.jsx';
import { MiniQuiz } from '../quiz.jsx';

const linesOf = body => body.split('\n').map(x => x.trim()).filter(Boolean);
const makeSummary = note => note.summary || linesOf(note.body).slice(0, 3).map(l => (l.length > 90 ? l.slice(0, 88) + '…' : l));
const makeCards = note => {
  const ls = linesOf(note.body);
  const pairs = ls.filter(l => l.includes(':')).map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }).filter(p => p[0] && p[1]);
  if (pairs.length >= 2) return pairs.slice(0, 6);
  return ls.slice(0, 5).map(l => { const w = l.split(' '); const k = Math.max(2, Math.floor(w.length / 2)); return [w.slice(0, k).join(' ') + ' …', l]; });
};

export function Notes() {
  const { s, nav } = useStore();
  const [q, setQ] = useState('');
  const [f, setF] = useState('all');
  const list = useMemo(() => s.notes
    .filter(x => (f === 'all' || x.s === f) && (!q || (x.title + x.body).toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.ts - a.ts), [s.notes, q, f]);
  const subs = ['all', ...Object.keys(SUBJ).filter(k => s.notes.some(x => x.s === k))];
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, position: 'relative' }}>
      <Screen back title="স্মার্ট নোট" sub={`${n(s.notes.length)}টি নোট · AI দিয়ে সারাংশ ও ফ্ল্যাশকার্ড`}
        right={<button className="ib" aria-label="ছবি থেকে নোট" onClick={() => nav.go('note', { scan: true })}><ImagePlus size={22} /></button>}>
        <div className="stack">
          <label className="search"><Search size={19} /><input id="note-q" value={q} onChange={e => setQ(e.target.value)} placeholder="নোট খোঁজো…" /></label>
          <div className="chips">{subs.map(k => <button key={k} className={'chip' + (f === k ? ' on' : '')} onClick={() => setF(k)}>{k === 'all' ? 'সব' : sl(k)}</button>)}</div>
          <div className="ngrid">
            {list.map(x => (
              <button key={x.id} className="note tap" style={{ '--c': SUBJ[x.s].c }} onClick={() => nav.go('note', { id: x.id })}>
                <div className="between"><Tag s={x.s} />{x.pinned && <Pin size={16} color="var(--forest)" />}</div>
                <h3>{x.title}</h3>
                <p>{x.body}</p>
                <span className="xs muted">{ago(x.ts)}</span>
              </button>
            ))}
          </div>
          {!list.length && <div className="mintc" style={{ textAlign: 'center' }}><div className="h3">কোনো নোট পাওয়া যায়নি</div><div className="sm muted">অন্য শব্দে খোঁজো বা নতুন নোট লেখো</div></div>}
          <div style={{ height: 60 }} />
        </div>
      </Screen>
      <button className="fab" aria-label="নতুন নোট" onClick={() => nav.go('note', { new: true })}><Plus size={28} /></button>
    </div>
  );
}

function Flashcards({ cards }) {
  const [i, setI] = useState(0), [flip, setFlip] = useState(false);
  const go = d => { setFlip(false); setTimeout(() => setI((i + d + cards.length) % cards.length), 120); };
  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className={'flash' + (flip ? ' flip' : '')} onClick={() => setFlip(!flip)}>
        <div className="in">
          <div className="fc front"><small style={{ opacity: .75 }}>প্রশ্ন · চাপ দিয়ে উল্টাও</small><b>{cards[i][0]}</b></div>
          <div className="fc back"><small className="muted">উত্তর</small><div>{cards[i][1]}</div></div>
        </div>
      </div>
      <div className="between">
        <button className="ib" aria-label="আগের কার্ড" onClick={() => go(-1)}><ChevronLeft size={22} /></button>
        <span className="sm muted b">{n(i + 1)} / {n(cards.length)}</span>
        <button className="ib" aria-label="পরের কার্ড" onClick={() => go(1)}><ChevronRight size={22} /></button>
      </div>
    </div>
  );
}

export function NoteView({ params }) {
  const { s, upd, nav, toast } = useStore();
  const existing = s.notes.find(x => x.id === params.id);
  const [edit, setEdit] = useState(!existing);
  const [scan, setScan] = useState(params.scan ? 'pick' : null);
  const [draft, setDraft] = useState(existing || { title: '', body: '', s: 'phy' });
  const [tool, setTool] = useState(null);
  const [phase, setPhase] = useState('idle');
  const [del, setDel] = useState(false);
  const note = existing || draft;
  const qs = useMemo(() => shuffle(BANK[note.s] || BANK.phy).slice(0, 3), [note.id, note.s, tool]);

  const save = () => {
    if (!draft.title.trim() && !draft.body.trim()) return nav.back();
    const t = { ...draft, title: draft.title.trim() || 'শিরোনামহীন নোট', ts: Date.now() };
    if (existing) upd(p => ({ notes: p.notes.map(x => (x.id === existing.id ? { ...t, summary: x.body === t.body ? x.summary : undefined } : x)) }));
    else { t.id = uid(); upd(p => ({ notes: [t, ...p.notes] })); nav.replace('note', { id: t.id }); }
    setEdit(false); toast('নোট সংরক্ষিত হয়েছে');
  };
  const run = k => { setTool(k); setPhase('gen'); setTimeout(() => setPhase('done'), 1200); };
  const onScan = e => {
    const f = e.target.files?.[0]; if (!f) return;
    setScan('read');
    setTimeout(() => {
      setDraft({ s: 'chem', title: 'স্ক্যান: অম্ল ও ক্ষারক', body: 'অম্ল: যে পদার্থ পানিতে H⁺ আয়ন দেয়, যেমন HCl।\nক্ষারক: যে পদার্থ পানিতে OH⁻ আয়ন দেয়, যেমন NaOH।\npH স্কেল: ০ থেকে ১৪, ৭ হলো নিরপেক্ষ।\nপ্রশমন: অম্ল + ক্ষারক → লবণ + পানি' });
      setScan(null); setEdit(true); toast('ছবি থেকে লেখা শনাক্ত হয়েছে');
    }, 1600);
  };

  if (scan) return (
    <Screen back title="ছবি থেকে নোট" sub="খাতার পাতা বা বইয়ের ছবি দাও">
      {scan === 'pick' ? (
        <label className="mintc stack" style={{ alignItems: 'center', textAlign: 'center', padding: 32, cursor: 'pointer', border: '2px dashed var(--mint3)' }}>
          <ImagePlus size={40} color="var(--forest)" />
          <div className="h3">একটি ছবি বেছে নাও</div>
          <div className="sm muted">মেধা লেখা পড়ে গুছিয়ে নোট বানিয়ে দেবে</div>
          <span className="btn sm">ছবি বাছাই করো</span>
          <input type="file" accept="image/*" hidden onChange={onScan} />
        </label>
      ) : <div className="card"><Thinking label="ছবি থেকে লেখা পড়ছি…" lines={5} /></div>}
      <button className="btn line w" style={{ marginTop: 12 }} onClick={() => { setScan(null); setEdit(true); }}>ছবি ছাড়া লিখব</button>
    </Screen>
  );

  if (edit) return (
    <Screen back title={existing ? 'নোট সম্পাদনা' : 'নতুন নোট'} right={<button className="btn sm" onClick={save}><Check size={17} />সংরক্ষণ</button>}>
      <div className="stack">
        <input id="note-title" className="inp" style={{ font: '700 1.25rem var(--fd)', height: 54 }} value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} placeholder="শিরোনাম" />
        <div className="chips">{Object.keys(SUBJ).map(k => <button key={k} className={'chip' + (draft.s === k ? ' on' : '')} onClick={() => setDraft({ ...draft, s: k })}><i className="d" style={{ background: SUBJ[k].c }} />{sl(k)}</button>)}</div>
        <textarea id="note-body" className="ta" rows={12} value={draft.body} onChange={e => setDraft({ ...draft, body: e.target.value })} placeholder={'প্রতি লাইনে একটি তথ্য লেখো।\nটিপস: "শব্দ: অর্থ" লিখলে AI সহজেই ফ্ল্যাশকার্ড বানাতে পারবে।'} />
      </div>
    </Screen>
  );

  return (
    <Screen back title={note.title} sub={`${SUBJ[note.s].l} · ${ago(note.ts)}`}
      right={<>
        <button className="ib" aria-label="পিন" onClick={() => upd(p => ({ notes: p.notes.map(x => (x.id === note.id ? { ...x, pinned: !x.pinned } : x)) }))}>{note.pinned ? <PinOff size={21} /> : <Pin size={21} />}</button>
        <button className="ib" aria-label="সম্পাদনা" onClick={() => { setDraft(note); setEdit(true); }}><PenLine size={21} /></button>
        <button className="ib" aria-label="মুছে ফেলো" onClick={() => setDel(true)}><Trash2 size={21} /></button>
      </>}>
      <div className="stack">
        <div className="card notebody">
          {linesOf(note.body).map((l, i) => {
            const k = l.indexOf(':');
            return <div key={i} style={{ marginBottom: 6 }}>{k > 0 && k < 40 ? <><b>{l.slice(0, k)}:</b>{l.slice(k + 1)}</> : l}</div>;
          })}
        </div>
        <div className="row"><span className="ai"><Sparkles size={13} />AI</span><b>এই নোট দিয়ে যা করতে পারো</b></div>
        <div className="seg">
          <button className={tool === 'sum' ? 'on' : ''} onClick={() => run('sum')}><WandSparkles size={16} style={{ verticalAlign: -3 }} /> সারাংশ</button>
          <button className={tool === 'card' ? 'on' : ''} onClick={() => run('card')}><Layers size={16} style={{ verticalAlign: -3 }} /> ফ্ল্যাশকার্ড</button>
          <button className={tool === 'quiz' ? 'on' : ''} onClick={() => run('quiz')}><ListChecks size={16} style={{ verticalAlign: -3 }} /> কুইজ</button>
        </div>
        {tool && (
          <div className="card" key={tool}>
            {phase === 'gen' ? <Thinking label={{ sum: 'সারাংশ লিখছি…', card: 'ফ্ল্যাশকার্ড বানাচ্ছি…', quiz: 'প্রশ্ন তৈরি করছি…' }[tool]} /> : (
              <>
                {tool === 'sum' && (
                  <div className="stack" style={{ gap: 10 }}>
                    <div className="h3">৩ লাইনে সারাংশ</div>
                    <ol className="steps">{makeSummary(note).map((x, i) => <li key={i}><i>{n(i + 1)}</i><span>{x}</span></li>)}</ol>
                  </div>
                )}
                {tool === 'card' && <Flashcards cards={makeCards(note)} />}
                {tool === 'quiz' && <MiniQuiz qs={qs} onDone={sc => upd(p => ({ xp: p.xp + sc * 10 }))} />}
              </>
            )}
          </div>
        )}
      </div>
      <Confirm open={del} title="নোটটি মুছে ফেলবে?" text="মুছে ফেলা নোট আর ফেরত আনা যাবে না।" ok="মুছে ফেলো" danger
        onOk={() => { upd(p => ({ notes: p.notes.filter(x => x.id !== note.id) })); toast('নোট মুছে ফেলা হয়েছে'); nav.back(); }} onClose={() => setDel(false)} />
    </Screen>
  );
}
