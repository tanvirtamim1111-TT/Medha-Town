import React, { useMemo, useState } from 'react';
import { Bell, Flame, Sparkles, Calculator, FlaskConical, CalendarDays, Brain, NotebookPen, Trophy, Timer, Check, ChevronRight, Zap, Star } from 'lucide-react';
import { useStore, n, greet, fmtTime, fmtDur, todayKey, addDays, dk, DAYS_S, level, KEYS, masteryColor } from '../lib.js';
import { ALLQ, SUBJ, LESSONS, MAPS } from '../data.js';
import { Screen, Ring, PBar, Tag, Sheet, Logo } from '../ui.jsx';

export function Town({ night }) {
  const r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  const stars = Array.from({ length: 14 }).map(() => [r() * 360, r() * 60]);
  return (
    <svg viewBox="0 0 360 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {night && stars.map((s, i) => <circle key={i} cx={s[0]} cy={s[1]} r={i % 3 ? 1 : 1.6} fill="#d2eedd" opacity=".7" />)}
      <path d="M0 78 Q60 52 130 70 T260 62 T360 70 V120 H0Z" fill="#1d6a48" />
      {/* clock tower */}
      <g fill="#2b8a5f"><rect x="58" y="34" width="22" height="56" /><polygon points="54,36 69,16 84,36" /></g>
      <circle cx="69" cy="48" r="6.5" fill="#f2b33d" /><path d="M69 44v4h3" stroke="#1d6a48" strokeWidth="1.5" fill="none" />
      {/* school with flag */}
      <g fill="#2b8a5f"><rect x="96" y="56" width="62" height="34" /><polygon points="92,58 127,38 162,58" /></g>
      <line x1="127" y1="38" x2="127" y2="20" stroke="#bfe6cf" strokeWidth="1.5" />
      <rect x="127" y="20" width="14" height="9" fill="#1a8a52" /><circle cx="133" cy="24.5" r="2.6" fill="#e2463b" />
      {[104, 118, 132, 146].map(x => <rect key={x} x={x} y="66" width="7" height="9" rx="1" fill={night ? '#f2b33d' : '#a9dfbf'} />)}
      {/* lab dome */}
      <g fill="#2b8a5f"><rect x="206" y="62" width="46" height="28" /><path d="M206 62 a23 23 0 0 1 46 0Z" /></g>
      <rect x="226" y="44" width="6" height="12" fill="#a9dfbf" />
      {/* library */}
      <g fill="#2b8a5f"><rect x="262" y="58" width="58" height="32" /><polygon points="258,60 291,46 324,60" /></g>
      {[268, 280, 292, 304].map(x => <rect key={x} x={x} y="62" width="5" height="28" fill="#1d6a48" />)}
      <path d="M0 96 Q80 80 180 92 T360 88 V120 H0Z" fill="#a9dfbf" />
      <path d="M0 108 Q90 98 190 108 T360 104 V120 H0Z" fill="#d2eedd" />
      {[[20, 92], [176, 88], [340, 86], [196, 90]].map(([x, y], i) => (
        <g key={i}><rect x={x - 1.5} y={y} width="3" height="10" fill="#1d6a48" /><circle cx={x} cy={y - 4} r={i % 2 ? 8 : 10} fill="#2f8a5c" /></g>
      ))}
    </svg>
  );
}

const QA = [
  ['AI শিক্ষক', Sparkles, ['tab', 'teacher']],
  ['গণিত ল্যাব', Calculator, ['tab', 'learn', { sub: 'math' }]],
  ['বিজ্ঞান ল্যাব', FlaskConical, ['tab', 'learn', { sub: 'sci' }]],
  ['প্ল্যানার', CalendarDays, ['go', 'planner']],
  ['ব্রেইন ম্যাপ', Brain, ['go', 'brainmap']],
  ['স্মার্ট নোট', NotebookPen, ['go', 'notes']],
  ['এক্সাম অ্যারেনা', Trophy, ['tab', 'arena']],
  ['ফোকাস', Timer, ['go', 'planner', { focus: true }]],
];

export function useToday() {
  const { s } = useStore();
  const tk = todayKey();
  const tasks = s.tasks.filter(t => t.date === tk).sort((a, b) => a.time.localeCompare(b.time));
  const mins = tasks.filter(t => t.done).reduce((m, t) => m + t.dur, 0) + s.focusMin;
  return { tasks, mins };
}

export default function Home() {
  const { s, upd, nav, toast } = useStore();
  const [notif, setNotif] = useState(false);
  const { tasks, mins } = useToday();
  const goal = s.dailyGoal;
  const hour = new Date().getHours();
  const night = hour >= 18 || hour < 5;
  const first = s.profile.name.split(' ')[0];
  const lv = level(s.xp);

  const week = useMemo(() => {
    const base = [95, 140, 60, 125, 150, 110];
    const t = new Date();
    return Array.from({ length: 7 }).map((_, i) => {
      const d = addDays(t, i - 6);
      return { d: DAYS_S[d.getDay()], v: i === 6 ? mins : base[i], today: i === 6 };
    });
  }, [mins]);
  const max = Math.max(...week.map(w => w.v), goal);
  const total = week.reduce((m, w) => m + w.v, 0);

  const cq = useMemo(() => {
    const d = new Date(); const doy = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
    return ALLQ[doy % ALLQ.length];
  }, []);
  const [cp, setCp] = useState(s.challenge?.date === todayKey() ? s.challenge.pick : null);
  const answer = k => {
    if (cp != null) return;
    setCp(k);
    const ok = k === cq.a;
    upd(p => ({ challenge: { date: todayKey(), pick: k }, xp: p.xp + (ok ? 20 : 5) }));
    toast(ok ? 'সঠিক! +২০ XP' : 'ভুল হয়েছে, তবু চেষ্টার জন্য +৫ XP');
  };

  const cont = LESSONS.filter(l => (s.lessons[l.id] || 0) > 0 && (s.lessons[l.id] || 0) < 100).sort((a, b) => s.lessons[b.id] - s.lessons[a.id])[0] || LESSONS[0];
  const weakest = useMemo(() => {
    const all = Object.entries(MAPS).flatMap(([k, m]) => m.branches.flatMap(b => b.leaves.map(l => ({ ...l, sub: k, br: b.l }))));
    return all.sort((a, b) => a.m - b.m)[0];
  }, []);

  const toggle = id => upd(p => ({ tasks: p.tasks.map(t => (t.id === id ? { ...t, done: !t.done } : t)), xp: p.xp + (p.tasks.find(t => t.id === id).done ? -5 : 5) }));
  const go = ([kind, name, params]) => (kind === 'tab' ? nav.tab(name, params) : nav.go(name, params));

  const NOTIFS = [
    ['আজ সন্ধ্যা ৬:৩০-এ জীববিজ্ঞান মডেল টেস্ট', '৩০ মিনিট আগে', ['tab', 'arena']],
    ['রিয়াদ তোমাকে লাইভ ব্যাটলে চ্যালেঞ্জ করেছে', '১ ঘণ্টা আগে', ['tab', 'arena']],
    ['"উচ্চতা ও দূরত্ব" টপিকে তুমি পিছিয়ে আছ', '৩ ঘণ্টা আগে', ['go', 'brainmap']],
    ['টানা ১২ দিন পড়েছ! স্ট্রিক ধরে রাখো', 'আজ সকাল', ['go', 'planner']],
  ];

  return (
    <Screen root title={<span className="row" style={{ gap: 8, color: 'var(--forest)' }}><Logo size={30} /><span style={{ color: 'var(--ink)' }}>মেধা টাউন</span></span>}
      right={<>
        <button className="ib" aria-label="নোটিফিকেশন" onClick={() => setNotif(true)}><Bell size={23} />{!s.seenNotif && <i className="dot" />}</button>
        <button aria-label="প্রোফাইল" onClick={() => nav.tab('profile')} className="av" style={{ width: 38, height: 38, background: 'var(--forest)', color: 'var(--on-forest)', fontSize: '1rem' }}>{first.slice(0, 1)}</button>
      </>}>
      <div className="stack">
        <section className="hero">
          <div className="top">
            <div className="sp">
              <div className="greet">{greet()}, {first}</div>
              <div className="big">আজ পড়েছ {fmtDur(mins)}</div>
              <div className="pills">
                <span className="pl"><Flame size={15} color="#f2b33d" />{n(s.streak)} দিনের স্ট্রিক</span>
                <span className="pl"><Star size={15} color="#f2b33d" />লেভেল {n(lv)}</span>
              </div>
            </div>
            <Ring v={mins / goal} size={92} sw={9} color="#f2b33d" track="rgb(255 255 255 / .16)">
              <div style={{ lineHeight: 1.1 }}><b style={{ font: '700 1.375rem/1 var(--fd)' }}>{n(Math.min(100, Math.round((mins / goal) * 100)))}%</b><div style={{ fontSize: '.8125rem', color: '#bfe6cf' }}>লক্ষ্য {n(goal)} মি</div></div>
            </Ring>
          </div>
          <div className="town"><Town night={night} /></div>
        </section>

        <div className="qgrid">
          {QA.map(([l, I, to]) => (
            <button key={l} className="qa tap" onClick={() => go(to)}><span className="ic"><I size={25} strokeWidth={2} /></span>{l}</button>
          ))}
        </div>

        <button className="card tap lcard" onClick={() => nav.go('lesson', { id: cont.id })} style={{ textAlign: 'left' }}>
          <div className="lthumb" style={{ background: SUBJ[cont.s].c }}>{cont.s === 'math' ? <Calculator size={28} /> : <FlaskConical size={28} />}</div>
          <div className="sp stack" style={{ gap: 6 }}>
            <div className="xs muted b">পড়া চালিয়ে যাও</div>
            <div className="h3">{cont.t}</div>
            <div className="row"><div className="sp"><PBar v={s.lessons[cont.id] || 0} /></div><span className="xs b" style={{ color: 'var(--forest)' }}>{n(s.lessons[cont.id] || 0)}%</span></div>
          </div>
          <ChevronRight size={22} color="var(--ink2)" />
        </button>

        <div className="sec"><h2>আজকের কাজ</h2><button className="link" onClick={() => nav.go('planner')}>সব দেখো</button></div>
        <div className="card" style={{ paddingBlock: 4 }}>
          {tasks.slice(0, 4).map(t => (
            <div key={t.id} className={'task' + (t.done ? ' done' : '')}>
              <button className={'cb' + (t.done ? ' on' : '')} aria-label="সম্পন্ন" onClick={() => toggle(t.id)}><Check size={16} strokeWidth={3} /></button>
              <div className="sp"><div className="tl">{t.title}</div><div className="xs muted">{fmtTime(t.time)} · {fmtDur(t.dur)}</div></div>
              <Tag s={t.s} />
            </div>
          ))}
          {!tasks.length && <div className="task muted">আজ কোনো কাজ নেই। প্ল্যানারে যোগ করো।</div>}
        </div>

        <div className="sec"><h2>আজকের চ্যালেঞ্জ</h2><span className="ai"><Zap size={13} />+২০ XP</span></div>
        <div className="card stack" style={{ gap: 10 }}>
          <div className="row"><Tag s={cq.s} /><span className="xs muted">প্রতিদিন একটি নতুন প্রশ্ন</span></div>
          <div className="h3">{cq.q}</div>
          {cq.o.map((o, k) => (
            <button key={k} className={'opt' + (cp == null ? '' : k === cq.a ? ' ok' : k === cp ? ' bad' : ' dim')} onClick={() => answer(k)}>
              <span className="k">{KEYS[k]}</span>{o}
            </button>
          ))}
          {cp != null && <div className="explain"><b>{cp === cq.a ? 'দারুণ! ' : 'সঠিক উত্তর: ' + cq.o[cq.a] + '। '}</b>{cq.e}</div>}
        </div>

        <div className="card">
          <div className="between"><div><div className="h3">এই সপ্তাহের পড়া</div><div className="sm muted">মোট {fmtDur(total)}</div></div>
            <span className="tag" style={{ '--c': 'var(--ok)' }}>গত সপ্তাহের চেয়ে ১২% বেশি</span></div>
          <div className="bars">
            {week.map((w, i) => (
              <div key={i} className={'c' + (w.today ? ' today' : '')}>
                <span className="xs" style={{ fontWeight: 600 }}>{n(w.v)}</span>
                <i style={{ height: `${(w.v / max) * 72}%` }} />
                <span>{w.today ? 'আজ' : w.d}</span>
              </div>
            ))}
          </div>
        </div>

        <button className="mintc tap row" style={{ textAlign: 'left' }} onClick={() => nav.go('brainmap', { sub: weakest.sub })}>
          <Ring v={weakest.m / 100} size={58} sw={7} color={masteryColor(weakest.m)} track="var(--mint2)"><b className="sm">{n(weakest.m)}%</b></Ring>
          <div className="sp"><div className="xs muted b">ব্রেইন ম্যাপ বলছে রিভিশন দরকার</div><div className="h3">{weakest.l}</div><div className="xs muted">{SUBJ[weakest.sub].l} · {weakest.br}</div></div>
          <ChevronRight size={22} color="var(--ink2)" />
        </button>
      </div>

      <Sheet open={notif} onClose={() => { setNotif(false); upd({ seenNotif: true }); }} title="নোটিফিকেশন">
        {NOTIFS.map(([t, w, to], i) => (
          <button key={i} className="li" onClick={() => { setNotif(false); upd({ seenNotif: true }); go(to); }}>
            <span className="lic"><Bell size={19} /></span>
            <span className="lt"><span className="b">{t}</span><small>{w}</small></span>
            <ChevronRight size={20} color="var(--ink2)" />
          </button>
        ))}
      </Sheet>
    </Screen>
  );
}
