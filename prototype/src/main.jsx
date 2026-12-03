import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { House, Sparkles, BookOpen, Trophy, User, Signal, Wifi, BatteryFull } from 'lucide-react';
import { Store, n, uid } from './lib.js';
import { seedTasks, seedNotes, seedChat, seedExams } from './data.js';
import { Logo } from './ui.jsx';
import Home from './screens/home.jsx';
import Teacher from './screens/teacher.jsx';
import { Learn, Lesson } from './screens/lessons.jsx';
import Planner from './screens/planner.jsx';
import BrainMap from './screens/brainmap.jsx';
import { Notes, NoteView } from './screens/notes.jsx';
import Arena from './screens/arena.jsx';
import { Profile, Settings, Login } from './screens/profile.jsx';
import { QuizScreen } from './quiz.jsx';

const KEY = 'medha-town-v1';
const initial = () => ({
  v: 1,
  theme: 'system', fontScale: 1, dailyGoal: 120, explainStyle: 'simple',
  notif: { study: true, exam: true, challenge: true, weekly: false },
  profile: { name: 'নুসরাত জাহান', cls: 'নবম শ্রেণি', group: 'বিজ্ঞান', school: 'শাপলা আদর্শ উচ্চ বিদ্যালয়, ঢাকা' },
  xp: 3240, streak: 12, focusMin: 0,
  focus: { kind: 'study', total: 1500, remain: 1500, running: false },
  tasks: seedTasks(), notes: seedNotes(), chat: seedChat(), exams: seedExams(),
  lessons: { pyth: 60, quad: 30, newton: 80, ohm: 10 }, labWins: {},
  challenge: null, pendingAsk: null, seenNotif: false, registered: false, offline: false, loggedIn: true,
});
const clean = s => ({
  ...s, pendingAsk: null,
  chat: s.chat.filter(m => !m.pending).map(m => ({ ...m, fresh: false, ...(m.kind === 'img' ? { kind: 'text', src: undefined } : {}) })),
});
const load = hot => {
  if (hot?.s) return clean({ ...initial(), ...hot.s });
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const v = JSON.parse(raw); if (v && v.v === 1) return clean({ ...initial(), ...v }); }
  } catch (e) { /* storage unavailable */ }
  return initial();
};

const TABS = [['home', 'হোম', House], ['teacher', 'AI শিক্ষক', Sparkles], ['learn', 'পাঠ', BookOpen], ['arena', 'অ্যারেনা', Trophy], ['profile', 'প্রোফাইল', User]];
const TAB_NAMES = TABS.map(t => t[0]);
const PUSHABLE = ['planner', 'brainmap', 'notes', 'settings'];
const SCREENS = { home: Home, teacher: Teacher, learn: Learn, arena: Arena, profile: Profile, lesson: Lesson, planner: Planner, brainmap: BrainMap, notes: Notes, note: NoteView, settings: Settings, quiz: QuizScreen };
const fromHash = () => {
  const h = (location.hash || '').replace('#', '');
  if (TAB_NAMES.includes(h)) return [{ name: h, k: uid() }];
  if (PUSHABLE.includes(h)) return [{ name: 'home', k: uid() }, { name: h, k: uid() }];
  const m = h.match(/^lesson-(pyth|quad|trig|newton|ohm|atom)$/);
  if (m) return [{ name: 'learn', k: uid() }, { name: 'lesson', params: { id: m[1] }, k: uid() }];
  return null;
};
const toHash = top => (top.name === 'lesson' ? 'lesson-' + top.params.id : TAB_NAMES.includes(top.name) || PUSHABLE.includes(top.name) ? top.name : null);

function Clock() {
  const [t, setT] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setT(new Date()), 15000); return () => clearInterval(id); }, []);
  return <>{n(t.getHours() % 12 || 12)}:{n(String(t.getMinutes()).padStart(2, '0'))}</>;
}

function App({ hot }) {
  const [s, setS] = useState(() => load(hot));
  const [stack, setStack] = useState(() => hot?.stack || fromHash() || [{ name: 'home', k: uid() }]);
  const [toastMsg, setToastMsg] = useState(null);
  const ref = useRef({ s, stack });
  ref.current = { s, stack };

  const upd = useCallback(fn => setS(p => ({ ...p, ...(typeof fn === 'function' ? fn(p) : fn) })), []);
  const toast = useCallback(msg => setToastMsg({ msg, k: uid() }), []);
  const nav = useMemo(() => ({
    go: (name, params) => setStack(st => [...st, { name, params, k: uid() }]),
    back: () => setStack(st => (st.length > 1 ? st.slice(0, -1) : st)),
    tab: (name, params) => setStack([{ name, params, k: uid() }]),
    replace: (name, params) => setStack(st => [...st.slice(0, -1), { name, params, k: uid() }]),
  }), []);
  const reset = useCallback(() => { setS(initial()); setStack([{ name: 'home', k: uid() }]); }, []);

  useEffect(() => { if (!toastMsg) return; const id = setTimeout(() => setToastMsg(null), 2300); return () => clearTimeout(id); }, [toastMsg]);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(clean(s))); } catch (e) { /* ignore */ } }, [s]);
  useEffect(() => { document.documentElement.style.fontSize = 16 * s.fontScale + 'px'; }, [s.fontScale]);
  useEffect(() => { try { window.claude?.hot?.snapshot?.(() => ({ s: clean(ref.current.s), stack: ref.current.stack })); } catch (e) { /* ignore */ } }, []);

  // hash routing for linkable views
  const top = stack[stack.length - 1];
  useEffect(() => {
    const h = toHash(top);
    try { if (h && location.hash !== '#' + h) history.replaceState(null, '', '#' + h); } catch (e) { /* sandboxed */ }
  }, [top]);
  useEffect(() => {
    const on = () => { const st = fromHash(); if (st && toHash(st[st.length - 1]) !== toHash(ref.current.stack[ref.current.stack.length - 1])) setStack(st); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  // focus timer completion runs app-wide
  useEffect(() => {
    if (!s.focus.running) return;
    const id = setInterval(() => {
      const f = ref.current.s.focus;
      if (f.running && Date.now() >= f.endAt) {
        const study = f.kind !== 'break';
        upd(p => ({ focus: { ...p.focus, running: false, remain: p.focus.total }, focusMin: p.focusMin + (study ? Math.round(f.total / 60) : 0), xp: p.xp + (study ? 15 : 0) }));
        toast(study ? 'ফোকাস সেশন শেষ! +১৫ XP' : 'বিরতি শেষ, আবার পড়া শুরু করো');
      }
    }, 1000);
    return () => clearInterval(id);
  }, [s.focus.running]);

  const ctx = { s, upd, nav, toast, reset };
  const C = SCREENS[top.name] || Home;
  const showNav = s.loggedIn && top.name !== 'quiz';
  const active = stack[0].name;
  const mode = s.theme === 'system' ? undefined : s.theme;

  const JUMP = [
    ['হোম', () => nav.tab('home'), 'home'], ['AI শিক্ষক', () => nav.tab('teacher'), 'teacher'],
    ['পাঠ ও ল্যাব', () => nav.tab('learn'), 'learn'], ['গণিত ল্যাব', () => { nav.tab('learn', { sub: 'math' }); nav.go('lesson', { id: 'quad', step: 1 }); }, 'lesson'],
    ['বিজ্ঞান ল্যাব', () => { nav.tab('learn', { sub: 'sci' }); nav.go('lesson', { id: 'ohm', step: 1 }); }, null], ['স্টাডি প্ল্যানার', () => { nav.tab('home'); nav.go('planner'); }, 'planner'],
    ['ব্রেইন ম্যাপ', () => { nav.tab('home'); nav.go('brainmap'); }, 'brainmap'], ['স্মার্ট নোট', () => { nav.tab('home'); nav.go('notes'); }, 'notes'],
    ['এক্সাম অ্যারেনা', () => nav.tab('arena'), 'arena'], ['প্রোফাইল', () => nav.tab('profile'), 'profile'],
    ['সেটিংস', () => { nav.tab('profile'); nav.go('settings'); }, 'settings'], ['লগইন', () => { upd({ loggedIn: false }); nav.tab('home'); }, 'login'],
  ];
  const cur = !s.loggedIn ? 'login' : top.name;

  return (
    <Store.Provider value={ctx}>
      <div className="stage">
        <aside className="side">
          <span style={{ color: '#d2eedd' }}><Logo size={52} /></span>
          <h1>মেধা টাউন</h1>
          <p>বাংলায় AI শিক্ষক, ইন্টারঅ্যাকটিভ ল্যাব, প্ল্যানার আর এক্সাম অ্যারেনা, এক অ্যাপে। যেকোনো স্ক্রিনে সরাসরি যাও:</p>
          <div className="jump">{JUMP.map(([l, fn, k]) => <button key={l} className={k && cur === k ? 'on' : ''} onClick={fn}>{l}</button>)}</div>
          <small>ক্লিক করে পুরো অ্যাপ ব্যবহার করো। সব তথ্য নমুনা; AI উত্তরগুলো সিমুলেটেড।</small>
        </aside>
        <div className="app" data-mode={mode}>
          <div className="sbar"><span><Clock /></span><span><Signal size={15} /><Wifi size={15} /><BatteryFull size={18} /></span></div>
          {s.loggedIn ? <C key={top.k} params={top.params || {}} /> : <Login />}
          {showNav && (
            <nav className="nav" aria-label="প্রধান মেনু">
              {TABS.map(([k, l, Ic]) => (
                <button key={k} className={active === k ? 'on' : ''} onClick={() => (active === k && stack.length === 1 ? null : nav.tab(k))} aria-current={active === k ? 'page' : undefined}>
                  <span className="pill"><Ic size={22} strokeWidth={active === k ? 2.4 : 2} /></span>{l}
                </button>
              ))}
            </nav>
          )}
          <div id="ovl" />
          {toastMsg && <div className="toast" key={toastMsg.k}>{toastMsg.msg}</div>}
        </div>
      </div>
    </Store.Provider>
  );
}

{
  const el = document.getElementById('root');
  const root = createRoot(el);
  const start = data => root.render(<App hot={data || {}} />);
  const h = window.claude && window.claude.hot;
  if (h && h.ready) h.ready(start); else start((h && h.data) || {});
}
