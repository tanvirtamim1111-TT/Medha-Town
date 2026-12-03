import React, { useState } from 'react';
import { Zap, FileText, Swords, Target, Trophy, ChevronRight, Crown, Users, CalendarDays, Check } from 'lucide-react';
import { useStore, n, ago, shuffle } from '../lib.js';
import { BANK, ALLQ, SUBJ, LEADERS, AV_COLORS, sl } from '../data.js';
import { Screen, Sheet, Av, Thinking, Tag } from '../ui.jsx';

export default function Arena() {
  const { s, upd, nav, toast } = useStore();
  const [model, setModel] = useState(false);
  const [match, setMatch] = useState(null);
  const [all, setAll] = useState(false);
  const me = 2640 + (s.xp - 3240);
  const board = [...LEADERS.map(([name, pts], i) => ({ name, pts, c: AV_COLORS[i % AV_COLORS.length] })), { name: s.profile.name, pts: me, me: true, c: 'var(--forest)' }].sort((a, b) => b.pts - a.pts);
  const rank = board.findIndex(x => x.me) + 1;
  const tot = s.exams.reduce((m, e) => [m[0] + e.score, m[1] + e.total], [0, 0]);
  const acc = tot[1] ? Math.round((tot[0] / tot[1]) * 100) : 0;

  const quick = () => nav.go('quiz', { title: 'দ্রুত কুইজ', qs: shuffle(ALLQ).slice(0, 10), mode: 'practice', time: 300 });
  const weak = () => nav.go('quiz', { title: 'দুর্বল টপিক অনুশীলন: রসায়ন', qs: shuffle(BANK.chem).slice(0, 6), mode: 'practice' });
  const battle = () => {
    setMatch('search');
    setTimeout(() => setMatch('found'), 1600);
  };
  const startBattle = () => { setMatch(null); nav.go('quiz', { title: 'লাইভ ব্যাটল', qs: shuffle(ALLQ).slice(0, 7), mode: 'battle', per: 15 }); };

  const MODES = [
    ['দ্রুত কুইজ', 'মিশ্র ১০টি প্রশ্ন, সাথে সাথে ব্যাখ্যা', Zap, '#f2b33d', quick],
    ['মডেল টেস্ট', 'বিষয়ভিত্তিক, সময় ধরে, শেষে ফলাফল', FileText, '#2f6fb0', () => setModel(true)],
    ['লাইভ ব্যাটল', 'বন্ধুর সাথে ১৫ সেকেন্ডের লড়াই', Swords, '#d4513f', battle],
    ['দুর্বল টপিক', 'AI বেছে দেবে কোথায় অনুশীলন দরকার', Target, '#1a8a52', weak],
  ];

  return (
    <Screen root title="এক্সাম অ্যারেনা" sub="প্রতিযোগিতা করো, র‍্যাঙ্ক বাড়াও">
      <div className="stack">
        <div className="arena-hero">
          <svg viewBox="0 0 120 120" width="120" height="120" style={{ position: 'absolute', right: -14, top: -10, opacity: .9 }} aria-hidden="true">
            <path d="M38 22h44v26a22 22 0 0 1-44 0Z" fill="#f2b33d" />
            <path d="M38 28H24a14 14 0 0 0 14 16M82 28h14a14 14 0 0 1-14 16" fill="none" stroke="#f2b33d" strokeWidth="5" />
            <rect x="54" y="68" width="12" height="14" fill="#d99a26" /><rect x="42" y="82" width="36" height="10" rx="3" fill="#f2b33d" />
            <path d="M52 30l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z" fill="#fff6dc" transform="translate(5 0)" />
          </svg>
          <div style={{ fontSize: '.9375rem', color: '#bfe6cf' }}>এই সপ্তাহের র‍্যাঙ্ক</div>
          <div style={{ font: '700 2.75rem/1.05 var(--fd)', margin: '2px 0' }}>#{n(rank)}</div>
          <div style={{ fontSize: '.9375rem', color: '#e4f3ea' }}>শীর্ষ দশে যেতে আর {n(Math.max(0, board[9].pts - me + 1))} পয়েন্ট</div>
          <div className="stat3">
            <div><small>পয়েন্ট</small><b>{n(me.toLocaleString('en-US'))}</b></div>
            <div><small>সঠিকতা</small><b>{n(acc)}%</b></div>
            <div><small>টেস্ট</small><b>{n(s.exams.length + 31)}</b></div>
          </div>
        </div>

        <div className="modes">
          {MODES.map(([t, d, I, c, fn]) => (
            <button key={t} className="mode tap" onClick={fn}>
              <span className="mi" style={{ background: `color-mix(in srgb, ${c} 16%, transparent)`, color: c }}><I size={24} /></span>
              <b>{t}</b><small>{d}</small>
            </button>
          ))}
        </div>

        <div className="mintc row">
          <div className="lic" style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--forest)', color: 'var(--on-forest)', display: 'grid', placeItems: 'center', flex: 'none' }}><CalendarDays size={22} /></div>
          <div className="sp"><div className="h3">জাতীয় মডেল টেস্ট</div><div className="xs muted">শুক্রবার রাত ৮টা · ৫০ নম্বর · ১২,৪৫০ জন নিবন্ধিত</div></div>
          <button className={'btn sm' + (s.registered ? ' soft' : '')} onClick={() => { upd({ registered: !s.registered }); toast(s.registered ? 'নিবন্ধন বাতিল হয়েছে' : 'নিবন্ধন সম্পন্ন! পরীক্ষার আগে মনে করিয়ে দেব'); }}>
            {s.registered ? <><Check size={16} />নিবন্ধিত</> : 'নিবন্ধন'}
          </button>
        </div>

        <div className="sec"><h2>সাপ্তাহিক লিডারবোর্ড</h2><button className="link" onClick={() => setAll(!all)}>{all ? 'কম দেখাও' : 'সব দেখো'}</button></div>
        <div className="card" style={{ paddingBlock: 4 }}>
          {board.filter((x, i) => all || i < 5 || x.me).map(x => {
            const r = board.indexOf(x) + 1;
            return (
              <div key={x.name} className={'lb-row' + (x.me ? ' me' : '')}>
                <span className="rank" style={r <= 3 ? { color: ['#d99a26', '#8d9aa0', '#b8733a'][r - 1] } : null}>{r <= 3 ? <Crown size={20} /> : n(r)}</span>
                <Av name={x.name} color={x.c} size={38} />
                <div className="sp"><div className="b">{x.me ? `${x.name} (তুমি)` : x.name}</div><div className="xs muted">{r <= 3 ? ['প্রথম', 'দ্বিতীয়', 'তৃতীয়'][r - 1] + ' স্থান' : 'নবম শ্রেণি'}</div></div>
                <b style={{ font: '700 1.0625rem var(--fd)', color: 'var(--forest)' }}>{n(x.pts.toLocaleString('en-US'))}</b>
              </div>
            );
          })}
        </div>

        <div className="sec"><h2>সাম্প্রতিক ফলাফল</h2></div>
        <div className="card" style={{ paddingBlock: 4 }}>
          {s.exams.slice(0, 5).map(e => (
            <div key={e.id} className="li">
              <span className="lic" style={e.win ? { background: 'color-mix(in srgb,var(--sun) 22%,transparent)', color: 'var(--sun-ink)' } : null}>{e.win != null ? <Swords size={19} /> : <Trophy size={19} />}</span>
              <span className="lt"><span className="b">{e.title}</span><small>{ago(e.ts)}{e.win != null ? (e.win ? ' · জয়' : ' · পরাজয়') : ''}</small></span>
              <b style={{ font: '700 1.125rem var(--fd)', color: e.score / e.total >= 0.7 ? 'var(--ok)' : 'var(--coral)' }}>{n(e.score)}/{n(e.total)}</b>
            </div>
          ))}
        </div>
      </div>

      <Sheet open={model} onClose={() => setModel(false)} title="মডেল টেস্ট">
        <p className="sm muted" style={{ marginBottom: 12 }}>৭টি প্রশ্ন · ৬ মিনিট · শেষে ব্যাখ্যাসহ ফলাফল</p>
        {['math', 'phy', 'chem', 'bio'].map(k => (
          <button key={k} className="li" onClick={() => { setModel(false); nav.go('quiz', { title: `${SUBJ[k].l} মডেল টেস্ট`, qs: shuffle(BANK[k]).slice(0, 7), mode: 'exam', time: 360 }); }}>
            <span className="lic" style={{ background: `color-mix(in srgb, ${SUBJ[k].c} 16%, transparent)`, color: SUBJ[k].c }}><FileText size={19} /></span>
            <span className="lt"><span className="b">{SUBJ[k].l}</span><small>{n(BANK[k].length)}টি প্রশ্নের ব্যাংক থেকে</small></span>
            <ChevronRight size={20} color="var(--ink2)" />
          </button>
        ))}
      </Sheet>

      <Sheet open={!!match} onClose={() => setMatch(null)} title="লাইভ ব্যাটল">
        {match === 'search' ? (
          <div className="stack" style={{ alignItems: 'center', textAlign: 'center', padding: '12px 0 8px' }}>
            <div className="row" style={{ gap: 18 }}><Av name={s.profile.name} size={64} /><Swords size={28} color="var(--forest)" /><div className="av shim" style={{ width: 64, height: 64 }} /></div>
            <div className="h3">প্রতিপক্ষ খোঁজা হচ্ছে…</div><div className="sm muted">তোমার লেভেলের কাউকে খুঁজছি</div>
          </div>
        ) : (
          <div className="stack" style={{ alignItems: 'center', textAlign: 'center', padding: '12px 0 8px' }}>
            <div className="row" style={{ gap: 18 }}><Av name={s.profile.name} size={64} /><Swords size={28} color="var(--forest)" /><Av name="রিয়াদ" color="#2f6fb0" size={64} /></div>
            <div className="h3">প্রতিপক্ষ: রিয়াদ চৌধুরী</div>
            <div className="sm muted">লেভেল ৭ · ৭টি প্রশ্ন · প্রতিটিতে ১৫ সেকেন্ড · জিতলে +২০ বোনাস XP</div>
            <button className="btn w" onClick={startBattle}><Swords size={18} />শুরু করো</button>
          </div>
        )}
      </Sheet>
    </Screen>
  );
}
