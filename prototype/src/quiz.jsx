import React, { useEffect, useRef, useState } from 'react';
import { X, Timer, Check, Sparkles, RotateCcw, Trophy, Swords, ChevronDown } from 'lucide-react';
import { useStore, n, KEYS, uid } from './lib.js';
import { Ring, PBar, Confirm, Av } from './ui.jsx';

/* ---------- inline practice quiz (lessons, chat, notes) ---------- */
export function MiniQuiz({ qs, onDone }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const q = qs[i];
  const choose = k => { if (pick != null) return; setPick(k); if (k === q.a) setScore(v => v + 1); };
  const next = () => {
    if (i + 1 < qs.length) { setI(i + 1); setPick(null); }
    else { setDone(true); onDone && onDone(score); }
  };
  if (done) {
    return (
      <div className="row" style={{ gap: 14, animation: 'up .25s' }}>
        <Ring v={score / qs.length} size={72} sw={8}><b style={{ font: '700 1.125rem var(--fd)' }}>{n(score)}/{n(qs.length)}</b></Ring>
        <div className="sp">
          <div className="h3">{score === qs.length ? 'অসাধারণ! সব সঠিক' : score >= qs.length / 2 ? 'ভালো হয়েছে!' : 'আরেকবার চেষ্টা করো'}</div>
          <div className="sm muted">+{n(score * 10)} XP যোগ হয়েছে</div>
          <button className="link" onClick={() => { setI(0); setPick(null); setScore(0); setDone(false); }}>আবার চেষ্টা করো</button>
        </div>
      </div>
    );
  }
  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="between xs muted b"><span>প্রশ্ন {n(i + 1)}/{n(qs.length)}</span><span>সঠিক {n(score)}</span></div>
      <PBar v={((i + (pick != null ? 1 : 0)) / qs.length) * 100} h={6} />
      <div className="h3" style={{ marginTop: 4 }}>{q.q}</div>
      {q.o.map((o, k) => (
        <button key={k} className={'opt' + (pick == null ? '' : k === q.a ? ' ok' : k === pick ? ' bad' : ' dim')} onClick={() => choose(k)}>
          <span className="k">{KEYS[k]}</span><span>{o}</span>
        </button>
      ))}
      {pick != null && (
        <>
          <div className="explain"><b>{pick === q.a ? 'সঠিক! ' : 'সঠিক উত্তর: ' + q.o[q.a] + '। '}</b>{q.e}</div>
          <button className="btn w" onClick={next}>{i + 1 < qs.length ? 'পরের প্রশ্ন' : 'ফলাফল দেখো'}</button>
        </>
      )}
    </div>
  );
}

/* ---------- full-screen exam / practice / battle ---------- */
export function QuizScreen({ params }) {
  const { nav, upd, toast } = useStore();
  const { title, qs, mode = 'practice', time = 300, per = 15 } = params;
  const battle = mode === 'battle';
  const [i, setI] = useState(0);
  const [ans, setAns] = useState(() => qs.map(() => null));
  const [shown, setShown] = useState(false);
  const [left, setLeft] = useState(battle ? per : time);
  const [done, setDone] = useState(false);
  const [quit, setQuit] = useState(false);
  const [bot, setBot] = useState({ score: 0, ans: null });
  const t0 = useRef(Date.now());
  const q = qs[i];
  const instant = mode !== 'exam';

  // timers
  useEffect(() => {
    if (done) return;
    const id = setInterval(() => setLeft(v => v - 1), 1000);
    return () => clearInterval(id);
  }, [done, i]);
  useEffect(() => {
    if (done || left > 0) return;
    if (battle) { if (!shown) reveal(); }
    else finish(ans);
  }, [left]);

  // battle bot
  useEffect(() => {
    if (!battle || done) return;
    setBot(b => ({ ...b, ans: null }));
    const delay = 2500 + Math.random() * 7000;
    const id = setTimeout(() => {
      const right = Math.random() < 0.68;
      const k = right ? q.a : [0, 1, 2, 3].filter(x => x !== q.a)[Math.floor(Math.random() * 3)];
      setBot(b => ({ score: b.score + (right ? 1 : 0), ans: k }));
    }, delay);
    return () => clearTimeout(id);
  }, [i, done]);

  useEffect(() => {
    if (battle && shown && !done) {
      const id = setTimeout(next, 1700);
      return () => clearTimeout(id);
    }
  }, [shown]);

  const reveal = () => setShown(true);
  const pick = k => {
    if (instant && shown) return;
    const a = [...ans]; a[i] = k; setAns(a);
    if (instant) reveal();
  };
  function next() {
    if (i + 1 < qs.length) {
      setI(i + 1); setShown(false);
      if (battle) setLeft(per);
    } else finish(ans);
  }
  function finish(final) {
    if (done) return;
    const score = final.reduce((m, v, k) => m + (v === qs[k].a ? 1 : 0), 0);
    const win = battle ? score > bot.score : undefined;
    const xp = score * 10 + (win ? 20 : 0);
    upd(p => ({
      xp: p.xp + xp,
      exams: [{ id: uid(), title: battle ? 'লাইভ ব্যাটল বনাম রিয়াদ' : title, score, total: qs.length, ts: Date.now(), win }, ...p.exams].slice(0, 12),
    }));
    setDone({ score, xp, win, secs: Math.round((Date.now() - t0.current) / 1000) });
    toast(`+${n(xp)} XP অর্জিত হয়েছে`);
  }

  if (done) return <Result {...{ title, qs, ans, done, battle, bot, nav, upd, params }} />;

  const mm = Math.max(0, left);
  const clock = battle ? `${n(mm)} সে` : `${n(Math.floor(mm / 60))}:${n(String(mm % 60).padStart(2, '0'))}`;
  const low = battle ? mm <= 5 : mm <= 30;
  const myScore = ans.reduce((m, v, k) => m + (k <= i && v === qs[k].a && (k < i || shown) ? 1 : 0), 0);

  return (
    <div className="scr">
      <header className="hdr back">
        <button className="ib" aria-label="বন্ধ করো" onClick={() => setQuit(true)}><X size={24} /></button>
        <div className="tt"><b style={{ fontSize: '1.125rem' }}>{title}</b><small>{mode === 'exam' ? 'পরীক্ষা মোড: শেষে ফলাফল' : battle ? 'লাইভ ব্যাটল' : 'অনুশীলন মোড: সাথে সাথে ব্যাখ্যা'}</small></div>
        <span className={'timer' + (low ? ' low' : '')}><Timer size={17} />{clock}</span>
      </header>
      <div className="body stack" style={{ gap: 12 }}>
        {battle && (
          <div className="vs">
            <div className="p"><Av name="নুসরাত" size={38} /><div><div className="xs muted">তুমি</div><b>{n(myScore)}</b></div></div>
            <Swords size={22} color="var(--forest)" />
            <div className="p r"><Av name="রিয়াদ" color="#2f6fb0" size={38} /><div><div className="xs muted">{bot.ans != null ? 'উত্তর দিয়েছে' : 'ভাবছে…'}</div><b>{n(bot.score)}</b></div></div>
          </div>
        )}
        <div className="between xs muted b"><span>প্রশ্ন {n(i + 1)} / {n(qs.length)}</span><span>{q.s ? '' : ''}</span></div>
        <PBar v={((i + 1) / qs.length) * 100} h={6} />
        <div className="qtext" key={i} style={{ animation: 'up .25s' }}>{q.q}</div>
        <div className="stack" style={{ gap: 10 }}>
          {q.o.map((o, k) => {
            let cls = 'opt';
            if (instant && shown) cls += k === q.a ? ' ok' : k === ans[i] ? ' bad' : ' dim';
            else if (ans[i] === k) cls += ' sel';
            return (
              <button key={k} className={cls} onClick={() => pick(k)} disabled={battle && shown}>
                <span className="k">{KEYS[k]}</span><span className="sp">{o}</span>
                {battle && shown && bot.ans === k && <Av name="রিয়াদ" color="#2f6fb0" size={26} />}
              </button>
            );
          })}
        </div>
        {instant && shown && !battle && <div className="explain"><b>{ans[i] === q.a ? 'সঠিক! ' : ans[i] == null ? 'সময় শেষ। ' : 'ভুল হয়েছে। '}</b>{q.e}</div>}
        {battle && shown && <div className="explain" style={{ textAlign: 'center' }}><b>{ans[i] === q.a ? 'সঠিক! +১' : ans[i] == null ? 'সময় শেষ!' : 'ভুল!'}</b> পরের প্রশ্ন আসছে…</div>}
        <div style={{ flex: 1 }} />
        {!battle && (
          <div className="row">
            {mode === 'exam' && <span className="xs muted sp">{n(ans.filter(v => v != null).length)}টি উত্তর দেওয়া হয়েছে</span>}
            <button className={'btn' + (mode === 'exam' ? '' : ' w')} disabled={instant ? !shown : false}
              onClick={next}>{i + 1 < qs.length ? 'পরের প্রশ্ন' : 'জমা দাও'}</button>
          </div>
        )}
      </div>
      <Confirm open={quit} title="পরীক্ষা ছেড়ে যাবে?" text="এখন বের হলে এই চেষ্টার ফলাফল সংরক্ষণ হবে না।" ok="বের হও" danger onOk={nav.back} onClose={() => setQuit(false)} />
    </div>
  );
}

function Result({ title, qs, ans, done, battle, bot, nav, upd, params }) {
  const [open, setOpen] = useState(null);
  const total = qs.length, { score } = done;
  const wrong = ans.filter((v, k) => v != null && v !== qs[k].a).length;
  const skip = ans.filter(v => v == null).length;
  const ratio = score / total;
  const msg = battle ? (done.win ? 'তুমি জিতেছ!' : score === bot.score ? 'ড্র হয়েছে!' : 'এবার রিয়াদ জিতেছে') : ratio >= 0.8 ? 'অসাধারণ!' : ratio >= 0.5 ? 'ভালো হয়েছে!' : 'আরও অনুশীলন দরকার';
  const ask = q => { upd({ pendingAsk: { text: 'এই প্রশ্নটা বুঝিয়ে দাও: ' + q.q, explain: q.e, ans: q.o[q.a] } }); nav.tab('teacher'); };
  return (
    <div className="scr">
      <header className="hdr back">
        <button className="ib" aria-label="বন্ধ করো" onClick={nav.back}><X size={24} /></button>
        <div className="tt"><b>ফলাফল</b><small>{title}</small></div>
      </header>
      <div className="body stack">
        <div className="arena-hero" style={{ textAlign: 'center' }}>
          <div style={{ display: 'grid', placeItems: 'center', gap: 10 }}>
            <Ring v={ratio} size={128} sw={12} color="var(--sun)" track="rgb(255 255 255 / .15)">
              <div><b style={{ font: '700 2.125rem/1 var(--fd)' }}>{n(score)}</b><div style={{ color: '#bfe6cf', fontSize: '.875rem' }}>{n(total)}টির মধ্যে</div></div>
            </Ring>
            <div style={{ font: '700 1.5rem/1.2 var(--fd)' }}>{msg}</div>
            <div className="row" style={{ justifyContent: 'center', gap: 6 }}>
              <span className="ai" style={{ background: 'var(--sun)', color: '#3a2600' }}>+{n(done.xp)} XP</span>
              {battle && <span className="ai" style={{ background: 'rgb(255 255 255 / .14)', color: '#fff' }}>রিয়াদ: {n(bot.score)}</span>}
            </div>
          </div>
          <div className="stat3">
            <div><small>সঠিক</small><b>{n(score)}</b></div>
            <div><small>ভুল</small><b>{n(wrong)}</b></div>
            <div><small>সময়</small><b>{n(Math.floor(done.secs / 60))}:{n(String(done.secs % 60).padStart(2, '0'))}</b></div>
          </div>
        </div>
        {skip > 0 && <div className="xs muted">{n(skip)}টি প্রশ্নের উত্তর দেওয়া হয়নি।</div>}
        <div className="sec"><h2>উত্তর পর্যালোচনা</h2></div>
        {qs.map((q, k) => {
          const ok = ans[k] === q.a;
          return (
            <div key={k} className="rv">
              <button className="row top w" style={{ width: '100%', textAlign: 'left' }} onClick={() => setOpen(open === k ? null : k)}>
                <span style={{ width: 26, height: 26, borderRadius: 8, flex: 'none', display: 'grid', placeItems: 'center', background: ok ? 'var(--ok)' : 'var(--coral)', color: '#fff', marginTop: 2 }}>{ok ? <Check size={16} /> : <X size={16} />}</span>
                <span className="sp b" style={{ lineHeight: 1.45 }}>{q.q}</span>
                <ChevronDown size={20} style={{ transform: open === k ? 'rotate(180deg)' : 'none', transition: '.2s', flex: 'none' }} />
              </button>
              {open === k && (
                <div className="stack" style={{ gap: 8, marginTop: 10 }}>
                  <div className="sm">তোমার উত্তর: <b style={{ color: ok ? 'var(--ok)' : 'var(--coral)' }}>{ans[k] == null ? 'দেওয়া হয়নি' : q.o[ans[k]]}</b></div>
                  {!ok && <div className="sm">সঠিক উত্তর: <b style={{ color: 'var(--ok)' }}>{q.o[q.a]}</b></div>}
                  <div className="explain">{q.e}</div>
                  <button className="btn soft sm" style={{ alignSelf: 'flex-start' }} onClick={() => ask(q)}><Sparkles size={17} />AI শিক্ষকের কাছে ব্যাখ্যা চাও</button>
                </div>
              )}
            </div>
          );
        })}
        <div className="row" style={{ marginTop: 6 }}>
          <button className="btn line sp" onClick={() => nav.replace('quiz', { ...params, qs: [...qs].sort(() => Math.random() - 0.5) })}><RotateCcw size={18} />আবার</button>
          <button className="btn sp" onClick={() => nav.tab('arena')}><Trophy size={18} />অ্যারেনা</button>
        </div>
      </div>
    </div>
  );
}
