import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Check, ChevronLeft, ChevronRight, WandSparkles, Play, Pause, RotateCcw, Trash2, CalendarDays, Sparkles, Timer, GraduationCap } from 'lucide-react';
import { useStore, n, dk, addDays, weekStart, DAYS, DAYS_S, fmtDate, fmtTime, fmtDur, todayKey, parseKey, uid } from '../lib.js';
import { SUBJ, MAPS, sl } from '../data.js';
import { Screen, Ring, PBar, Tag, Sheet, Slider, Thinking, Confirm } from '../ui.jsx';

const FOCUS = [['study', 25, '২৫ মিনিট পড়া'], ['long', 50, '৫০ মিনিট গভীর পড়া'], ['break', 5, '৫ মিনিট বিরতি']];

function FocusCard({ hi }) {
  const { s, upd } = useStore();
  const f = s.focus;
  const [, tick] = useState(0);
  useEffect(() => { if (!f.running) return; const id = setInterval(() => tick(v => v + 1), 500); return () => clearInterval(id); }, [f.running]);
  const remain = f.running ? Math.max(0, Math.round((f.endAt - Date.now()) / 1000)) : f.remain;
  const mm = Math.floor(remain / 60), ss = remain % 60;
  const set = (kind, min) => upd({ focus: { kind, total: min * 60, remain: min * 60, running: false } });
  const start = () => upd(p => ({ focus: { ...p.focus, running: true, endAt: Date.now() + p.focus.remain * 1000 } }));
  const pause = () => upd(p => ({ focus: { ...p.focus, running: false, remain } }));
  const reset = () => upd(p => ({ focus: { ...p.focus, running: false, remain: p.focus.total } }));
  return (
    <div className="card stack" style={hi ? { borderColor: 'var(--forest)', boxShadow: '0 0 0 3px var(--mint2)' } : null} id="focus">
      <div className="between"><div className="h3">ফোকাস টাইমার</div><span className="xs muted">আজ ফোকাস: {fmtDur(s.focusMin)}</span></div>
      <div className="chips">{FOCUS.map(([k, m, l]) => <button key={k} className={'chip' + (f.kind === k ? ' on' : '')} onClick={() => set(k, m)}>{l}</button>)}</div>
      <div className="focus">
        <Ring v={1 - remain / f.total} size={112} sw={10} color={f.kind === 'break' ? 'var(--sun)' : 'var(--forest)'}>
          <span className="tm" style={{ fontSize: '1.625rem' }}>{n(String(mm).padStart(2, '0'))}:{n(String(ss).padStart(2, '0'))}</span>
        </Ring>
        <div className="sp stack" style={{ gap: 8 }}>
          <div className="sm muted">{f.running ? (f.kind === 'break' ? 'একটু বিশ্রাম নাও, পানি খাও।' : 'ফোন দূরে রাখো, মনোযোগ দাও।') : 'শুরু করলে অন্য স্ক্রিনে গেলেও টাইমার চলবে।'}</div>
          <div className="row">
            {f.running ? <button className="btn sm sp" onClick={pause}><Pause size={17} />বিরতি</button> : <button className="btn sm sp" onClick={start}><Play size={17} />শুরু</button>}
            <button className="btn line sm" aria-label="রিসেট" onClick={reset}><RotateCcw size={17} /></button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddSheet({ open, onClose, date }) {
  const { upd, toast } = useStore();
  const [title, setTitle] = useState(''), [s, setS] = useState('math'), [time, setTime] = useState('17:00'), [dur, setDur] = useState(30);
  const save = e => {
    e.preventDefault();
    if (!title.trim()) return;
    upd(p => ({ tasks: [...p.tasks, { id: uid(), date, time, s, title: title.trim(), dur, done: false }] }));
    toast('কাজ যোগ হয়েছে'); setTitle(''); onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title="নতুন কাজ">
      <form className="stack" onSubmit={save}>
        <div className="field"><label htmlFor="t-title">কী পড়বে?</label><input id="t-title" className="inp" value={title} onChange={e => setTitle(e.target.value)} placeholder="যেমন: ত্রিকোণমিতি অনুশীলনী ৯.১" /></div>
        <div className="field"><label>বিষয়</label><div className="chips">{Object.keys(SUBJ).map(k => <button type="button" key={k} className={'chip' + (s === k ? ' on' : '')} onClick={() => setS(k)}><i className="d" style={{ background: SUBJ[k].c }} />{sl(k)}</button>)}</div></div>
        <div className="row">
          <div className="field sp"><label htmlFor="t-time">সময়</label><input id="t-time" type="time" className="inp" value={time} onChange={e => setTime(e.target.value)} /></div>
          <div className="field sp"><label>তারিখ</label><div className="inp row" style={{ color: 'var(--ink2)' }}>{fmtDate(parseKey(date))}</div></div>
        </div>
        <div className="field"><label>সময়কাল</label><div className="chips">{[20, 30, 45, 60, 90].map(d => <button type="button" key={d} className={'chip' + (dur === d ? ' on' : '')} onClick={() => setDur(d)}>{n(d)} মিনিট</button>)}</div></div>
        <button className="btn w" disabled={!title.trim()}><Plus size={18} />যোগ করো</button>
      </form>
    </Sheet>
  );
}

function AISheet({ open, onClose, date }) {
  const { upd, toast } = useStore();
  const [focus, setFocus] = useState(['chem', 'math']);
  const [hours, setHours] = useState(3);
  const [start, setStart] = useState('15:00');
  const [phase, setPhase] = useState('form');
  const [plan, setPlan] = useState([]);
  useEffect(() => { if (open) setPhase('form'); }, [open]);
  const build = () => {
    setPhase('gen');
    setTimeout(() => {
      const subs = [...focus, ...['math', 'phy', 'chem', 'bio'].filter(k => !focus.includes(k))];
      const weak = k => (MAPS[k] ? MAPS[k].branches.flatMap(b => b.leaves).sort((a, b) => a.m - b.m) : [{ l: 'রিভিশন' }]);
      let [h, m] = start.split(':').map(Number), left = hours * 60, i = 0;
      const out = [];
      while (left > 25) {
        const k = subs[i % Math.min(subs.length, focus.length + 1)];
        const d = Math.min(45, left - 5);
        out.push({ id: uid(), date, time: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, s: k, title: `রিভিশন: ${weak(k)[Math.floor(i / 2) % weak(k).length].l}`, dur: d, done: false, ai: true });
        const t = h * 60 + m + d + 10; h = Math.floor(t / 60) % 24; m = t % 60; left -= d + 10; i++;
      }
      out.push({ id: uid(), date, time: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, s: focus[0] || 'math', title: 'এক্সাম অ্যারেনা: দ্রুত কুইজ', dur: 15, done: false, ai: true });
      setPlan(out); setPhase('done');
    }, 1500);
  };
  return (
    <Sheet open={open} onClose={onClose} title="AI রুটিন বানাও">
      {phase === 'form' && (
        <div className="stack">
          <p className="sm muted">তোমার ব্রেইন ম্যাপের দুর্বল টপিক দেখে মেধা {fmtDate(parseKey(date))} তারিখের জন্য রুটিন সাজাবে।</p>
          <div className="field"><label>কোন বিষয়ে বেশি জোর দেবে?</label>
            <div className="chips">{['math', 'phy', 'chem', 'bio'].map(k => <button key={k} className={'chip' + (focus.includes(k) ? ' on' : '')} onClick={() => setFocus(f => (f.includes(k) ? f.filter(x => x !== k) : [...f, k]))}>{sl(k)}</button>)}</div></div>
          <Slider label="কত ঘণ্টা পড়বে?" value={hours} min={1} max={6} onChange={setHours} show={`${n(hours)} ঘণ্টা`} />
          <div className="field"><label>কখন শুরু?</label><div className="chips">{[['07:00', 'সকাল ৭টা'], ['15:00', 'বিকাল ৩টা'], ['18:30', 'সন্ধ্যা ৬:৩০']].map(([v, l]) => <button key={v} className={'chip' + (start === v ? ' on' : '')} onClick={() => setStart(v)}>{l}</button>)}</div></div>
          <button className="btn w" disabled={!focus.length} onClick={build}><WandSparkles size={18} />রুটিন তৈরি করো</button>
        </div>
      )}
      {phase === 'gen' && <Thinking label="দুর্বল টপিক বিশ্লেষণ করে রুটিন সাজাচ্ছি…" lines={4} />}
      {phase === 'done' && (
        <div className="stack">
          <div className="row"><span className="ai">AI</span><span className="sm muted">{n(plan.length)}টি সেশন · মোট {fmtDur(plan.reduce((m, t) => m + t.dur, 0))}, মাঝে ১০ মিনিট বিরতি</span></div>
          <div className="card" style={{ paddingBlock: 4 }}>
            {plan.map(t => (
              <div key={t.id} className="task">
                <span className="bar-l" style={{ background: SUBJ[t.s].c }} />
                <div className="sp"><div className="tl">{t.title}</div><div className="xs muted">{fmtTime(t.time)} · {fmtDur(t.dur)}</div></div><Tag s={t.s} />
              </div>
            ))}
          </div>
          <div className="row"><button className="btn line" onClick={() => setPhase('form')}>বদলাও</button>
            <button className="btn sp" onClick={() => { upd(p => ({ tasks: [...p.tasks, ...plan] })); toast('রুটিন প্ল্যানারে যোগ হয়েছে'); onClose(); }}><Check size={18} />প্ল্যানারে যোগ করো</button></div>
        </div>
      )}
    </Sheet>
  );
}

export default function Planner({ params }) {
  const { s, upd, toast } = useStore();
  const today = new Date();
  const [wk, setWk] = useState(0);
  const [sel, setSel] = useState(todayKey());
  const [add, setAdd] = useState(false), [ai, setAi] = useState(false), [del, setDel] = useState(null);
  const bodyRef = useRef(null);
  useEffect(() => {
    if (params?.focus) setTimeout(() => { const el = bodyRef.current?.querySelector('#focus'); el && bodyRef.current.scrollTo({ top: el.offsetTop - 70, behavior: 'smooth' }); }, 250);
  }, []);
  const ws = addDays(weekStart(today), wk * 7);
  const days = Array.from({ length: 7 }).map((_, i) => addDays(ws, i));
  const list = s.tasks.filter(t => t.date === sel).sort((a, b) => a.time.localeCompare(b.time));
  const done = list.filter(t => t.done);
  const exam = addDays(today, 47);
  const toggle = id => upd(p => ({ tasks: p.tasks.map(t => (t.id === id ? { ...t, done: !t.done } : t)), xp: p.xp + (p.tasks.find(t => t.id === id).done ? -5 : 5) }));
  const sd = parseKey(sel);

  return (
    <Screen back title="স্টাডি প্ল্যানার" sub={`${DAYS[today.getDay()]}, ${fmtDate(today)}`} bodyRef={bodyRef}
      right={<button className="btn soft sm" onClick={() => setAi(true)}><WandSparkles size={17} />AI রুটিন</button>}>
      <div className="stack">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div className="arena-hero" style={{ padding: 14 }}>
            <GraduationCap size={20} color="#f2b33d" />
            <div style={{ font: '700 1.75rem/1.1 var(--fd)', marginTop: 6 }}>{n(47)} দিন</div>
            <div style={{ fontSize: '.8125rem', color: '#bfe6cf' }}>এসএসসি টেস্ট পরীক্ষা · {fmtDate(exam)}</div>
          </div>
          <div className="mintc" style={{ padding: 14 }}>
            <CalendarDays size={20} color="var(--forest)" />
            <div style={{ font: '700 1.75rem/1.1 var(--fd)', marginTop: 6, color: 'var(--forest)' }}>{n(3)} দিন</div>
            <div className="xs muted">সাপ্তাহিক মডেল টেস্ট · {fmtDate(addDays(today, 3))}</div>
          </div>
        </div>

        <div className="card tight">
          <div className="between" style={{ marginBottom: 6 }}>
            <button className="ib" aria-label="আগের সপ্তাহ" onClick={() => setWk(wk - 1)}><ChevronLeft size={22} /></button>
            <b className="sm">{fmtDate(days[0])} – {fmtDate(days[6])}</b>
            <button className="ib" aria-label="পরের সপ্তাহ" onClick={() => setWk(wk + 1)}><ChevronRight size={22} /></button>
          </div>
          <div className="week">
            {days.map(d => {
              const k = dk(d);
              return (
                <button key={k} className={(k === sel ? 'on ' : '') + (k === todayKey() ? 'today ' : '') + (s.tasks.some(t => t.date === k) ? 'has' : '')} onClick={() => setSel(k)}>
                  {DAYS_S[d.getDay()]}<b>{n(d.getDate())}</b><i />
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="between"><div className="h2">{sel === todayKey() ? 'আজকের রুটিন' : `${DAYS[sd.getDay()]}, ${fmtDate(sd)}`}</div>
            <span className="sm muted">{n(done.length)}/{n(list.length)} সম্পন্ন</span></div>
          <div className="row xs muted" style={{ margin: '4px 0 8px' }}>মোট {fmtDur(list.reduce((m, t) => m + t.dur, 0))}</div>
          <PBar v={list.length ? (done.length / list.length) * 100 : 0} h={6} />
        </div>

        <div className="stack" style={{ gap: 10 }}>
          {list.map(t => (
            <div key={t.id} className="row top" style={{ gap: 12, animation: 'up .25s' }}>
              <div style={{ width: 62, flex: 'none', paddingTop: 12, textAlign: 'right' }}>
                <div className="xs muted">{fmtTime(t.time).split(' ')[0]}</div>
                <div style={{ font: '700 1.125rem/1.2 var(--fd)' }}>{fmtTime(t.time).split(' ')[1]}</div>
              </div>
              <div className={'card tight sp row' + (t.done ? ' done' : '')} style={{ gap: 12, opacity: t.done ? 0.7 : 1 }}>
                <span className="bar-l" style={{ background: SUBJ[t.s].c }} />
                <div className="sp stack" style={{ gap: 4 }}>
                  <div className="tl" style={t.done ? { textDecoration: 'line-through' } : null}>{t.title}</div>
                  <div className="row xs muted" style={{ gap: 6, flexWrap: 'wrap' }}><Tag s={t.s} />{fmtDur(t.dur)}{t.ai && <span className="ai">AI</span>}</div>
                </div>
                <div className="stack" style={{ gap: 4, alignItems: 'center' }}>
                  <button className={'cb' + (t.done ? ' on' : '')} aria-label="সম্পন্ন" onClick={() => toggle(t.id)}><Check size={16} strokeWidth={3} /></button>
                  <button className="ib" style={{ width: 34, height: 34 }} aria-label="মুছে ফেলো" onClick={() => setDel(t)}><Trash2 size={16} color="var(--ink2)" /></button>
                </div>
              </div>
            </div>
          ))}
          {!list.length && (
            <div className="mintc" style={{ textAlign: 'center', padding: 24 }}>
              <CalendarDays size={32} color="var(--forest)" />
              <div className="h3" style={{ marginTop: 8 }}>এই দিনে কোনো কাজ নেই</div>
              <div className="sm muted" style={{ marginBottom: 12 }}>নিজে যোগ করো অথবা AI দিয়ে রুটিন বানাও</div>
              <button className="btn sm" onClick={() => setAi(true)}><WandSparkles size={16} />AI রুটিন</button>
            </div>
          )}
          <button className="btn line w" onClick={() => setAdd(true)}><Plus size={18} />নতুন কাজ যোগ করো</button>
        </div>

        <FocusCard hi={params?.focus} />
      </div>
      <AddSheet open={add} onClose={() => setAdd(false)} date={sel} />
      <AISheet open={ai} onClose={() => setAi(false)} date={sel} />
      <Confirm open={!!del} title="কাজটি মুছে ফেলবে?" text={del?.title} ok="মুছে ফেলো" danger
        onOk={() => { upd(p => ({ tasks: p.tasks.filter(t => t.id !== del.id) })); toast('কাজ মুছে ফেলা হয়েছে'); }} onClose={() => setDel(null)} />
    </Screen>
  );
}
