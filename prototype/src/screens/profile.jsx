import React, { useMemo, useRef, useState } from 'react';
import { NotebookPen, CalendarDays, Brain, CircleHelp, LogOut, School, PenLine, ChevronRight, Lock, Check, Clock, Bell, Zap, ChartColumn, Languages, Download, Trash2, CircleCheck, Flame, Swords, Sigma, Crown, FlaskConical, Medal, Settings as SettingsIc } from 'lucide-react';
const I = { NotebookPen, CalendarDays, Brain, CircleHelp, LogOut, School, PenLine, ChevronRight, Lock, Check, Clock, Bell, Zap, ChartColumn, Languages, Download, Trash2, CircleCheck, Flame, Swords, Sigma, Crown, FlaskConical, Medal, Settings: SettingsIc };
import { useStore, n, level, seeded, todayKey } from '../lib.js';
import { MAPS, SUBJ, BADGES } from '../data.js';
import { Screen, Sheet, Confirm, Slider, Switch, Logo, PBar } from '../ui.jsx';

const avg = a => Math.round(a.reduce((m, v) => m + v, 0) / a.length);

export function Profile() {
  const { s, upd, nav, toast } = useStore();
  const [edit, setEdit] = useState(false);
  const [help, setHelp] = useState(false);
  const [out, setOut] = useState(false);
  const [d, setD] = useState(s.profile);
  const lv = level(s.xp), into = s.xp % 500;
  const heat = useMemo(() => {
    const r = seeded(42);
    return Array.from({ length: 84 }).map((_, i) => (i === 83 ? 3 : r() < 0.12 ? 0 : Math.ceil(r() * 3)));
  }, []);
  const mastery = [
    ...Object.entries(MAPS).map(([k, m]) => [k, avg(m.branches.flatMap(b => b.leaves.map(l => l.m)))]),
    ['eng', 64], ['ban', 83],
  ];
  const tot = s.exams.reduce((m, e) => [m[0] + e.score, m[1] + e.total], [0, 0]);
  const shade = ['var(--mint2)', 'var(--mint3)', 'color-mix(in srgb,var(--forest) 60%,var(--mint3))', 'var(--forest)'];
  const MENU = [
    [I.NotebookPen, 'আমার নোট', `${n(s.notes.length)}টি নোট`, () => nav.go('notes')],
    [I.CalendarDays, 'স্টাডি প্ল্যানার', 'রুটিন ও ফোকাস টাইমার', () => nav.go('planner')],
    [I.Brain, 'ব্রেইন ম্যাপ', 'টপিকভিত্তিক দক্ষতা', () => nav.go('brainmap')],
    [I.Settings, 'সেটিংস', 'থিম, লক্ষ্য, নোটিফিকেশন', () => nav.go('settings')],
    [I.CircleHelp, 'সাহায্য ও মতামত', 'প্রায়ই জিজ্ঞাসিত প্রশ্ন', () => setHelp(true)],
    [I.LogOut, 'লগ আউট', '', () => setOut(true)],
  ];
  const CLASSES = ['ষষ্ঠ শ্রেণি', 'সপ্তম শ্রেণি', 'অষ্টম শ্রেণি', 'নবম শ্রেণি', 'দশম শ্রেণি', 'একাদশ শ্রেণি', 'দ্বাদশ শ্রেণি'];
  return (
    <Screen root title="প্রোফাইল" right={<button className="ib" aria-label="সেটিংস" onClick={() => nav.go('settings')}><I.Settings size={22} /></button>}>
      <div className="stack">
        <div className="pf-hero">
          <div className="pf-av">{s.profile.name.slice(0, 1)}<span className="lv">লেভেল {n(lv)}</span></div>
          <div className="h1" style={{ marginTop: 10 }}>{s.profile.name}</div>
          <div className="muted">{s.profile.cls} · {s.profile.group} বিভাগ</div>
          <div className="sm muted row" style={{ gap: 6 }}><I.School size={15} />{s.profile.school}</div>
          <button className="btn soft sm" style={{ marginTop: 6 }} onClick={() => { setD(s.profile); setEdit(true); }}><I.PenLine size={16} />প্রোফাইল সম্পাদনা</button>
        </div>
        <div className="card stack" style={{ gap: 8 }}>
          <div className="between sm"><b>লেভেল {n(lv)} → {n(lv + 1)}</b><span className="muted">{n(s.xp.toLocaleString('en-US'))} XP</span></div>
          <PBar v={(into / 500) * 100} color="var(--sun)" h={10} />
          <div className="xs muted">পরের লেভেলে যেতে আর {n(500 - into)} XP দরকার। কুইজ, চ্যালেঞ্জ আর কাজ শেষ করে XP পাও।</div>
        </div>
        <div className="stats4">
          <div><b>{n(s.streak)}</b><small>দিনের স্ট্রিক</small></div>
          <div><b>{n(86)}</b><small>ঘণ্টা পড়া</small></div>
          <div><b>{n(s.exams.length + 31)}</b><small>টেস্ট দিয়েছ</small></div>
          <div><b>{n(Math.round((tot[0] / Math.max(1, tot[1])) * 100))}%</b><small>সঠিকতা</small></div>
        </div>
        <div className="card">
          <div className="between" style={{ marginBottom: 12 }}><div className="h3">গত ১২ সপ্তাহের পড়া</div>
            <div className="row xs muted" style={{ gap: 4 }}>কম{shade.map((c, i) => <i key={i} style={{ width: 11, height: 11, borderRadius: 3, background: c, display: 'inline-block' }} />)}বেশি</div></div>
          <div className="heat">{heat.map((v, i) => <i key={i} style={{ background: shade[v], outline: i === 83 ? '2px solid var(--sun)' : null }} title={i === 83 ? 'আজ' : null} />)}</div>
        </div>
        <div className="card">
          <div className="h3" style={{ marginBottom: 6 }}>বিষয়ভিত্তিক দক্ষতা</div>
          {mastery.map(([k, v]) => (
            <div key={k} className="mrow"><span>{SUBJ[k].l}</span><PBar v={v} color={SUBJ[k].c} /><b>{n(v)}%</b></div>
          ))}
        </div>
        <div className="card">
          <div className="between" style={{ marginBottom: 12 }}><div className="h3">অর্জন</div><span className="sm muted">{n(BADGES.filter(b => b.on).length)}/{n(BADGES.length)}</span></div>
          <div className="badges">
            {BADGES.map(b => { const Ic = I[b.ic]; return <div key={b.t} className={'bdg' + (b.on ? '' : ' off')}><span className="bi">{b.on ? <Ic size={26} /> : <I.Lock size={22} />}</span>{b.t}</div>; })}
          </div>
        </div>
        <div className="card" style={{ paddingBlock: 4 }}>
          {MENU.map(([Ic, t, sub, fn]) => (
            <button key={t} className="li" onClick={fn}>
              <span className="lic" style={t === 'লগ আউট' ? { color: 'var(--coral)', background: 'color-mix(in srgb,var(--coral) 12%,transparent)' } : null}><Ic size={19} /></span>
              <span className="lt"><span className="b">{t}</span>{sub && <small>{sub}</small>}</span>
              <I.ChevronRight size={20} color="var(--ink2)" />
            </button>
          ))}
        </div>
      </div>

      <Sheet open={edit} onClose={() => setEdit(false)} title="প্রোফাইল সম্পাদনা">
        <form className="stack" onSubmit={e => { e.preventDefault(); upd({ profile: { ...d, name: d.name.trim() || s.profile.name } }); setEdit(false); toast('প্রোফাইল হালনাগাদ হয়েছে'); }}>
          <div className="field"><label htmlFor="pf-name">নাম</label><input id="pf-name" className="inp" value={d.name} onChange={e => setD({ ...d, name: e.target.value })} /></div>
          <div className="field"><label>শ্রেণি</label><div className="chips">{CLASSES.map(c => <button type="button" key={c} className={'chip' + (d.cls === c ? ' on' : '')} onClick={() => setD({ ...d, cls: c })}>{c}</button>)}</div></div>
          <div className="field"><label>বিভাগ</label><div className="seg">{['বিজ্ঞান', 'মানবিক', 'ব্যবসায় শিক্ষা'].map(g => <button type="button" key={g} className={d.group === g ? 'on' : ''} onClick={() => setD({ ...d, group: g })}>{g}</button>)}</div></div>
          <div className="field"><label htmlFor="pf-school">শিক্ষাপ্রতিষ্ঠান</label><input id="pf-school" className="inp" value={d.school} onChange={e => setD({ ...d, school: e.target.value })} /></div>
          <button className="btn w"><I.Check size={18} />সংরক্ষণ করো</button>
        </form>
      </Sheet>
      <Sheet open={help} onClose={() => setHelp(false)} title="সাহায্য">
        {[['AI শিক্ষক কি ইন্টারনেট ছাড়া চলে?', 'এই প্রোটোটাইপে সব উত্তর আগে থেকে তৈরি। আসল অ্যাপে উত্তর পেতে ইন্টারনেট লাগবে, তবে ডাউনলোড করা পাঠ অফলাইনে পড়া যাবে।'],
          ['XP কীভাবে পাব?', 'প্রতিটি সঠিক উত্তরে ১০ XP, দৈনিক চ্যালেঞ্জে ২০ XP, ল্যাব চ্যালেঞ্জে ৩০ XP আর প্রতিটি কাজ শেষ করলে ৫ XP।'],
          ['ব্রেইন ম্যাপের শতাংশ কীভাবে হিসাব হয়?', 'প্রতিটি টপিকে তোমার কুইজের সঠিকতা আর শেষ কবে রিভিশন দিয়েছ, দুটো মিলিয়ে দক্ষতার মান ঠিক হয়।']].map(([q, a]) => (
          <details key={q} className="li" style={{ display: 'block' }}><summary className="b" style={{ cursor: 'pointer', padding: '4px 0' }}>{q}</summary><p className="sm muted" style={{ marginTop: 6 }}>{a}</p></details>
        ))}
      </Sheet>
      <Confirm open={out} title="লগ আউট করবে?" text="তোমার অগ্রগতি সংরক্ষিত থাকবে। আবার লগইন করলে এখান থেকেই শুরু হবে।" ok="লগ আউট" danger
        onOk={() => { upd({ loggedIn: false }); nav.tab('home'); }} onClose={() => setOut(false)} />
    </Screen>
  );
}

const Row = ({ ic: Ic, t, sub, children }) => (
  <div className="li"><span className="lic"><Ic size={19} /></span><span className="lt"><span className="b">{t}</span>{sub && <small>{sub}</small>}</span>{children}</div>
);

export function Settings() {
  const { s, upd, toast, reset } = useStore();
  const [dl, setDl] = useState(s.offline ? 100 : 0);
  const [wipe, setWipe] = useState(false);
  const timer = useRef(0);
  const download = () => {
    if (dl > 0) return;
    let v = 0;
    timer.current = setInterval(() => { v += 7; setDl(Math.min(100, v)); if (v >= 100) { clearInterval(timer.current); upd({ offline: true }); toast('অফলাইন কনটেন্ট ডাউনলোড সম্পন্ন'); } }, 120);
  };
  const N = s.notif;
  return (
    <Screen back title="সেটিংস">
      <div className="stack">
        <div className="sec"><h2>দেখতে কেমন</h2></div>
        <div className="card stack" style={{ gap: 14 }}>
          <div className="field"><label>থিম</label>
            <div className="seg">{[['system', 'সিস্টেম'], ['light', 'লাইট'], ['dark', 'ডার্ক']].map(([k, l]) => <button key={k} className={s.theme === k ? 'on' : ''} onClick={() => upd({ theme: k })}>{l}</button>)}</div></div>
          <div className="field"><label>লেখার আকার</label>
            <div className="seg">{[[0.92, 'ছোট'], [1, 'স্বাভাবিক'], [1.1, 'বড়']].map(([k, l]) => <button key={k} className={s.fontScale === k ? 'on' : ''} onClick={() => upd({ fontScale: k })}>{l}</button>)}</div></div>
        </div>

        <div className="sec"><h2>পড়াশোনা</h2></div>
        <div className="card stack" style={{ gap: 14 }}>
          <Slider label="দৈনিক পড়ার লক্ষ্য" value={s.dailyGoal} min={30} max={240} step={15} onChange={v => upd({ dailyGoal: v })} show={`${n(s.dailyGoal)} মিনিট`} />
          <div className="field"><label>AI শিক্ষকের ব্যাখ্যার ধরন</label>
            <div className="seg">{[['simple', 'সহজ'], ['mid', 'মাঝারি'], ['deep', 'বিস্তারিত']].map(([k, l]) => <button key={k} className={s.explainStyle === k ? 'on' : ''} onClick={() => upd({ explainStyle: k })}>{l}</button>)}</div>
            <small className="xs muted">{{ simple: 'উপমা দিয়ে সহজ ভাষায়, তারপর ধাপগুলো', mid: 'শুধু মূল ধাপ ও সূত্র', deep: 'ধাপ, সূত্র ও বাস্তব উদাহরণসহ' }[s.explainStyle]}</small></div>
        </div>

        <div className="sec"><h2>নোটিফিকেশন</h2></div>
        <div className="card" style={{ paddingBlock: 4 }}>
          {[['study', I.Clock, 'পড়ার রিমাইন্ডার', 'রুটিনের ১০ মিনিট আগে'], ['exam', I.Bell, 'পরীক্ষার সতর্কবার্তা', 'মডেল টেস্ট ও লাইভ পরীক্ষা'], ['challenge', I.Zap, 'দৈনিক চ্যালেঞ্জ', 'প্রতিদিন সকাল ৮টায়'], ['weekly', I.ChartColumn, 'সাপ্তাহিক রিপোর্ট', 'অভিভাবকের সাথেও শেয়ার']].map(([k, ic, t, sub]) => (
            <Row key={k} ic={ic} t={t} sub={sub}><Switch on={N[k]} label={t} onChange={v => upd({ notif: { ...N, [k]: v } })} /></Row>
          ))}
        </div>

        <div className="sec"><h2>ভাষা ও ডেটা</h2></div>
        <div className="card" style={{ paddingBlock: 4 }}>
          <Row ic={I.Languages} t="অ্যাপের ভাষা" sub="English শীঘ্রই আসছে"><span className="tag">বাংলা</span></Row>
          <Row ic={I.Download} t="অফলাইন কনটেন্ট" sub={dl >= 100 ? 'ডাউনলোড সম্পন্ন · ১২৪ MB' : dl > 0 ? `ডাউনলোড হচ্ছে… ${n(dl)}%` : 'সব পাঠ ও ল্যাব, প্রায় ১২৪ MB'}>
            {dl >= 100 ? <I.CircleCheck size={24} color="var(--ok)" /> : <button className="btn soft sm" onClick={download} disabled={dl > 0}>{dl > 0 ? n(dl) + '%' : 'ডাউনলোড'}</button>}
          </Row>
          <Row ic={I.Trash2} t="সব ডেটা রিসেট" sub="নোট, কাজ ও অগ্রগতি নমুনা অবস্থায় ফিরবে"><button className="btn line sm" onClick={() => setWipe(true)}>রিসেট</button></Row>
        </div>

        <div className="mintc row">
          <span style={{ color: 'var(--forest)' }}><Logo size={40} /></span>
          <div className="sp"><div className="h3">মেধা টাউন</div><div className="xs muted">সংস্করণ ০.১ · প্রোটোটাইপ। সব তথ্য নমুনা, AI উত্তরগুলো সিমুলেটেড।</div></div>
        </div>
      </div>
      <Confirm open={wipe} title="সব ডেটা রিসেট করবে?" text="তোমার যোগ করা নোট, কাজ ও XP মুছে নমুনা ডেটায় ফিরে যাবে।" ok="রিসেট করো" danger
        onOk={() => { reset(); toast('অ্যাপ নমুনা অবস্থায় ফিরেছে'); }} onClose={() => setWipe(false)} />
    </Screen>
  );
}

export function Login() {
  const { upd, nav } = useStore();
  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '']);
  const refs = [useRef(), useRef(), useRef(), useRef()];
  const valid = /^01[3-9]\d{8}$/.test(phone.replace(/\D/g, ''));
  const enter = () => { upd({ loggedIn: true }); nav.tab('home'); };
  const setDigit = (i, v) => {
    const d = v.replace(/\D/g, '').slice(-1);
    const o = [...otp]; o[i] = d; setOtp(o);
    if (d && i < 3) refs[i + 1].current?.focus();
  };
  return (
    <div className="login">
      <div style={{ color: '#d2eedd' }}><Logo size={64} /></div>
      <h1 style={{ font: '700 2.5rem/1.05 var(--fd)', letterSpacing: '-.02em', marginTop: 18 }}>মেধা টাউন</h1>
      <p style={{ color: '#bfe6cf', fontSize: '1.0625rem', marginTop: 8 }}>তোমার পকেটে AI শিক্ষক: ছবি এঁকে বোঝায়, কুইজ নেয়, রুটিন সাজায়।</p>
      <div style={{ flex: 1, minHeight: 32 }} />
      {step === 'phone' ? (
        <form className="stack" onSubmit={e => { e.preventDefault(); if (valid) setStep('otp'); }}>
          <label className="b" htmlFor="ph">মোবাইল নম্বর</label>
          <div className="row"><span className="inp" style={{ width: 84, display: 'grid', placeItems: 'center', flex: 'none' }}>+৮৮০</span>
            <input id="ph" className="inp" inputMode="numeric" placeholder="01XXXXXXXXX" value={phone} onChange={e => setPhone(e.target.value)} /></div>
          <button className="btn sun w" disabled={!valid}>OTP পাঠাও</button>
          <small style={{ color: '#a9d2bb' }}>নমুনা: 01712345678 লিখে দেখো। কোনো SMS পাঠানো হবে না।</small>
        </form>
      ) : (
        <form className="stack" onSubmit={e => { e.preventDefault(); if (otp.join('').length === 4) enter(); }}>
          <label className="b">৪ অঙ্কের কোড লেখো</label>
          <div className="otp">{otp.map((v, i) => <input key={i} ref={refs[i]} id={'otp' + i} inputMode="numeric" value={v} onChange={e => setDigit(i, e.target.value)} aria-label={`অঙ্ক ${i + 1}`} />)}</div>
          <button className="btn sun w" disabled={otp.join('').length < 4}>প্রবেশ করো</button>
          <small style={{ color: '#a9d2bb' }}>প্রোটোটাইপে যেকোনো ৪টি অঙ্ক চলবে।</small>
        </form>
      )}
      <button style={{ color: '#d2eedd', marginTop: 16, padding: 10, fontWeight: 600 }} onClick={enter}>অতিথি হিসেবে ঘুরে দেখো</button>
    </div>
  );
}
