import React, { useEffect, useMemo, useRef, useState } from 'react';
import { WandSparkles, Sparkles, BookOpen, ListChecks, CalendarDays, ChevronLeft, ChevronRight, X, Brain } from 'lucide-react';
import { useStore, n, masteryColor, masteryWord, shuffle, uid, todayKey } from '../lib.js';
import { MAPS, SUBJ, BANK, TOPIC_QUIZ, aiMapFor } from '../data.js';
import { Screen, Ring, PBar, Thinking } from '../ui.jsx';

const avg = a => Math.round(a.reduce((m, v) => m + v, 0) / a.length);
const wrap = (t, max = 11) => {
  if (t.length <= max) return [t];
  const w = t.split(' ');
  if (w.length === 1) return [t];
  let best = [t], diff = 1e9;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(' '), b = w.slice(i).join(' ');
    if (Math.abs(a.length - b.length) < diff) { diff = Math.abs(a.length - b.length); best = [a, b]; }
  }
  return best;
};

function Node({ x, y, r, m, label, inside, onClick, center, sel, i = 0, fresh }) {
  const lines = inside ? [] : wrap(label || "");
  const c = 2 * Math.PI * (r + 5);
  return (
    <g className="node grow" style={{ animationDelay: `${i * 60}ms` }} onClick={onClick} role="button" aria-label={label}>
      <circle className="bgc" cx={x} cy={y} r={r} fill={center ? 'var(--forest)' : fresh ? 'var(--mint2)' : 'var(--surface)'} stroke={sel ? 'var(--forest)' : center ? 'none' : 'var(--line)'} strokeWidth={sel ? 3 : 1.5} />
      {m != null && <circle cx={x} cy={y} r={r + 5} fill="none" stroke={masteryColor(m)} strokeWidth="4.5" strokeLinecap="round" strokeDasharray={`${(c * m) / 100} ${c}`} transform={`rotate(-90 ${x} ${y})`} />}
      {inside ? (
        inside.map((t, k) => <text key={k} x={x} y={y + (k - (inside.length - 1) / 2) * 17 + 5} textAnchor="middle" fontSize={k === 0 && inside.length > 1 && center ? 14 : 13} fontWeight="700" fill={center ? 'var(--on-forest)' : 'var(--ink)'}>{t}</text>)
      ) : (
        <text x={x} y={y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill={fresh ? 'var(--forest)' : 'var(--ink)'}>{m != null ? n(m) + '%' : 'নতুন'}</text>
      )}
      {!inside && lines.map((t, k) => (
        <text key={'l' + k} x={x} y={y + r + 20 + k * 16} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--ink)" className="lbl" style={{ paintOrder: 'stroke', stroke: 'var(--mint)', strokeWidth: 4, strokeLinejoin: 'round' }}>{t}</text>
      ))}
    </g>
  );
}

function MapSVG({ W, H, center, items, onPick, selIdx, centerInside, fresh }) {
  const cx = W / 2, cy = H / 2 - 8;
  const R = Math.min(W / 2 - 58, H / 2 - 62);
  const pts = items.map((_, i) => {
    const a = -Math.PI / 2 + (i / items.length) * Math.PI * 2;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ height: H }}>
      {pts.map(([x, y], i) => <line key={'e' + i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--mint3)" strokeWidth="3" strokeLinecap="round" className="grow" style={{ animationDelay: `${i * 60}ms` }} />)}
      <Node x={cx} y={cy} r={46} center inside={centerInside} m={center.m} />
      {items.map((it, i) => (
        <Node key={i} i={i + 1} x={pts[i][0]} y={pts[i][1]} r={it.r || 27} m={it.m} label={it.l} sel={selIdx === i} fresh={fresh} onClick={() => onPick(i)} />
      ))}
    </svg>
  );
}

export default function BrainMap({ params }) {
  const { s, upd, nav, toast } = useStore();
  const [sub, setSub] = useState(params?.sub || 'math');
  const [br, setBr] = useState(null);
  const [leaf, setLeaf] = useState(null);
  const [ai, setAi] = useState(null);
  const [q, setQ] = useState('');
  const wrapRef = useRef(null);
  const [W, setW] = useState(340);
  useEffect(() => {
    const el = wrapRef.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth || 340)); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = 380;
  const map = MAPS[sub];
  const branches = map.branches.map(b => ({ ...b, m: avg(b.leaves.map(l => l.m)) }));
  const allLeaves = branches.flatMap((b, bi) => b.leaves.map((l, li) => ({ ...l, bi, li, br: b.l })));
  const overall = avg(allLeaves.map(l => l.m));
  const counts = [allLeaves.filter(l => l.m >= 75).length, allLeaves.filter(l => l.m >= 55 && l.m < 75).length, allLeaves.filter(l => l.m < 55).length];
  const weak = [...allLeaves].sort((a, b) => a.m - b.m).slice(0, 3);

  const pickSub = k => { setSub(k); setBr(null); setLeaf(null); setAi(null); };
  const genAI = e => {
    e.preventDefault();
    const t = q.trim(); if (!t) return;
    setAi({ phase: 'gen', topic: t }); setLeaf(null);
    setTimeout(() => setAi({ phase: 'done', topic: t, map: aiMapFor(t) }), 1500);
  };
  const L = leaf != null && br != null && !ai ? branches[br].leaves[leaf] : null;
  const aiLeaf = ai?.phase === 'done' && leaf != null ? ai.map.leaves[leaf] : null;

  const ask = text => { upd({ pendingAsk: { text } }); nav.tab('teacher'); };
  const quiz = l => nav.go('quiz', { title: `রিভিশন: ${l.l}`, qs: (l.topic && TOPIC_QUIZ[l.topic]) || shuffle(BANK[sub]).slice(0, 5), mode: 'practice' });
  const plan = l => { upd(p => ({ tasks: [...p.tasks, { id: uid(), date: todayKey(), time: '21:00', s: sub, title: `রিভিশন: ${l.l}`, dur: 30, done: false, ai: true }] })); toast('আজ রাত ৯টায় রিভিশন যোগ হয়েছে'); };

  return (
    <Screen back title="ব্রেইন ম্যাপ" sub="কোন টপিকে তুমি কতটা দক্ষ">
      <div className="stack">
        <div className="chips">
          {Object.keys(MAPS).map(k => <button key={k} className={'chip' + (sub === k && !ai ? ' on' : '')} onClick={() => pickSub(k)}><i className="d" style={{ background: SUBJ[k].c }} />{SUBJ[k].l}</button>)}
          <button className={'chip' + (ai ? ' on' : '')} onClick={() => { setAi({ phase: 'input' }); setLeaf(null); }}><WandSparkles size={16} />AI ম্যাপ</button>
        </div>

        {!ai && (
          <div className="row" style={{ gap: 14 }}>
            <Ring v={overall / 100} size={70} sw={8} color={masteryColor(overall)}><b style={{ font: '700 1.125rem var(--fd)' }}>{n(overall)}%</b></Ring>
            <div className="sp">
              <div className="h3">{map.l}: সামগ্রিক দক্ষতা</div>
              <div className="legend" style={{ marginTop: 4 }}>
                <span><i style={{ background: 'var(--ok)' }} />শক্তিশালী {n(counts[0])}</span>
                <span><i style={{ background: 'var(--sun)' }} />চলনসই {n(counts[1])}</span>
                <span><i style={{ background: 'var(--coral)' }} />দুর্বল {n(counts[2])}</span>
              </div>
            </div>
          </div>
        )}

        {ai?.phase === 'input' && (
          <form className="card stack" onSubmit={genAI}>
            <div className="row"><span className="av-ai"><Sparkles size={16} /></span><div className="sp"><div className="h3">যেকোনো টপিকের মাইন্ড ম্যাপ</div><div className="sm muted">টপিকের নাম লেখো, মেধা মূল ধারণাগুলো সাজিয়ে দেবে</div></div></div>
            <input id="map-topic" className="inp" value={q} onChange={e => setQ(e.target.value)} placeholder="যেমন: পানিচক্র" />
            <div className="chips">{['পানিচক্র', 'সালোকসংশ্লেষণ', 'মুক্তিযুদ্ধ', 'কোষ', 'বিদ্যুৎ'].map(t => <button type="button" key={t} className="chip" onClick={() => setQ(t)}>{t}</button>)}</div>
            <button className="btn w" disabled={!q.trim()}><WandSparkles size={18} />ম্যাপ তৈরি করো</button>
          </form>
        )}

        <div ref={wrapRef} className="mapw" style={ai && ai.phase !== 'done' ? { display: ai.phase === 'gen' ? 'block' : 'none', padding: ai.phase === 'gen' ? 16 : 0 } : null}>
          {ai?.phase === 'gen' && <Thinking label={`"${ai.topic}" এর ধারণাগুলো সাজাচ্ছি…`} lines={4} />}
          {ai?.phase === 'done' && (
            <MapSVG key={'ai' + ai.topic} W={W} H={H} center={{}} centerInside={wrap(ai.topic, 9)} items={ai.map.leaves.map(l => ({ l: l.l, r: 24 }))} fresh selIdx={leaf} onPick={setLeaf} />
          )}
          {!ai && br == null && (
            <MapSVG key={'o' + sub} W={W} H={H} center={{ m: overall }} centerInside={[sub === 'phy' ? 'পদার্থ' : map.l]} items={branches.map(b => ({ l: b.l, m: b.m, r: 30 }))} onPick={i => { setBr(i); setLeaf(null); }} />
          )}
          {!ai && br != null && (
            <>
              <MapSVG key={'b' + sub + br} W={W} H={H} center={{ m: branches[br].m }} centerInside={wrap(branches[br].l, 9)} items={branches[br].leaves} selIdx={leaf} onPick={setLeaf} />
              <button className="chip" style={{ position: 'absolute', left: 10, top: 10 }} onClick={() => { setBr(null); setLeaf(null); }}><ChevronLeft size={16} />{map.l}</button>
            </>
          )}
        </div>
        {!ai && <div className="xs muted" style={{ textAlign: 'center', marginTop: -6 }}>{br == null ? 'একটি শাখায় চাপ দাও, ভেতরের টপিকগুলো খুলবে' : 'টপিকে চাপ দিলে বিস্তারিত দেখাবে'}</div>}

        {L && (
          <div className="card stack" style={{ animation: 'up .25s' }}>
            <div className="row top">
              <div className="sp"><div className="xs muted">{map.l} · {branches[br].l}</div><div className="h2">{L.l}</div>
                <span className="tag" style={{ '--c': masteryColor(L.m), marginTop: 6 }}>{masteryWord(L.m)}</span></div>
              <Ring v={L.m / 100} size={64} sw={7} color={masteryColor(L.m)}><b className="sm">{n(L.m)}%</b></Ring>
            </div>
            <div className="explain">{L.m >= 75 ? 'তুমি এই টপিকে শক্তিশালী। মাসে একবার রিভিশন দিলেই চলবে।' : L.m >= 55 ? 'মোটামুটি আয়ত্তে আছে। আরও ১০-১৫টি প্রশ্ন অনুশীলন করলে শক্তিশালী হবে।' : 'এই টপিকে তুমি পিছিয়ে আছ। আজই ১৫ মিনিট রিভিশন দিলে পরের পরীক্ষায় কাজে দেবে।'}</div>
            <div className="acts">
              {L.lesson && <button onClick={() => nav.go('lesson', { id: L.lesson })}><BookOpen size={16} />ল্যাবে পড়ো</button>}
              <button onClick={() => ask(`${L.l} বুঝিয়ে দাও`)}><Sparkles size={16} />AI-কে জিজ্ঞেস করো</button>
              <button onClick={() => quiz(L)}><ListChecks size={16} />রিভিশন কুইজ</button>
              <button onClick={() => plan(L)}><CalendarDays size={16} />প্ল্যানারে যোগ</button>
            </div>
          </div>
        )}
        {aiLeaf && (
          <div className="card stack" style={{ animation: 'up .25s' }}>
            <div className="xs muted">AI মাইন্ড ম্যাপ · {ai.topic}</div><div className="h2">{aiLeaf.l}</div>
            <div className="acts"><button onClick={() => ask(`${ai.topic}: ${aiLeaf.l} বুঝিয়ে দাও`)}><Sparkles size={16} />AI শিক্ষকের কাছে ব্যাখ্যা</button></div>
          </div>
        )}
        {ai?.phase === 'done' && (
          <div className="row"><button className="btn line sp" onClick={() => setAi({ phase: 'input' })}><WandSparkles size={17} />নতুন টপিক</button>
            <button className="btn soft sp" onClick={() => { upd(p => ({ notes: [{ id: uid(), s: 'bio', ts: Date.now(), title: `মাইন্ড ম্যাপ: ${ai.topic}`, body: ai.map.leaves.map(l => `${l.l}: `).join('\n') }, ...p.notes] })); toast('নোটে সেভ হয়েছে'); }}>নোটে সেভ</button></div>
        )}

        {!ai && (
          <>
            <div className="sec"><h2>আগে যেগুলো রিভিশন দেবে</h2></div>
            <div className="card" style={{ paddingBlock: 4 }}>
              {weak.map(l => (
                <button key={l.l} className="li" onClick={() => { setBr(l.bi); setLeaf(l.li); }}>
                  <Ring v={l.m / 100} size={44} sw={5} color={masteryColor(l.m)}><b className="xs">{n(l.m)}</b></Ring>
                  <span className="lt"><span className="b">{l.l}</span><small>{l.br}</small></span>
                  <ChevronRight size={20} color="var(--ink2)" />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </Screen>
  );
}
