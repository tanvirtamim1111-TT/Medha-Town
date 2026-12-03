import React, { useEffect, useRef, useState } from 'react';
import { Calculator, FlaskConical, Atom, Zap, Triangle, Sigma, Activity, Play, RotateCcw, Target, Trophy, Sparkles, WandSparkles, ChevronRight, Lock, Clock, Lightbulb } from 'lucide-react';
import { useStore, n } from '../lib.js';
import { LESSONS, SUBJ, TOPICS, TOPIC_QUIZ, ELEMENTS, shells, lessonById } from '../data.js';
import { Screen, PBar, Slider, Thinking } from '../ui.jsx';
import { Diagram, PythFig, QuadFig, TrigFig, NewtonFig, CircuitFig, AtomFig } from '../diagrams.jsx';
import { MiniQuiz } from '../quiz.jsx';

const ICON = { pyth: Triangle, quad: Sigma, trig: Activity, newton: Zap, ohm: Lightbulb, atom: Atom };
const SOON = {
  math: ['বৃত্তের উপপাদ্য', 'সমান্তর ধারা', 'ঘনবস্তুর আয়তন'],
  sci: ['সরল দোলক', 'আলোর প্রতিসরণ', 'রাসায়নিক বন্ধন', 'কোষ বিভাজন'],
};

export function Learn({ params }) {
  const { s, nav } = useStore();
  const [sub, setSub] = useState(params?.sub || 'math');
  useEffect(() => { if (params?.sub) setSub(params.sub); }, [params]);
  const list = LESSONS.filter(l => (sub === 'math' ? l.s === 'math' : l.s !== 'math'));
  const done = list.filter(l => (s.lessons[l.id] || 0) >= 100).length;
  return (
    <Screen root title="পাঠ ও ল্যাব" sub="হাতে-কলমে গণিত ও বিজ্ঞান">
      <div className="stack">
        <div className="seg">
          <button className={sub === 'math' ? 'on' : ''} onClick={() => setSub('math')}>গণিত</button>
          <button className={sub === 'sci' ? 'on' : ''} onClick={() => setSub('sci')}>বিজ্ঞান</button>
        </div>
        <div className="mintc row">
          <div className="sp"><div className="h3">{sub === 'math' ? 'নবম-দশম শ্রেণির গণিত' : 'পদার্থ ও রসায়ন'}</div>
            <div className="sm muted">{n(list.length)}টি ইন্টারঅ্যাকটিভ ল্যাবের {n(done)}টি সম্পন্ন</div></div>
          <span className="ai"><WandSparkles size={14} />AI কুইজসহ</span>
        </div>
        {list.map(l => {
          const I = ICON[l.id], p = s.lessons[l.id] || 0;
          return (
            <button key={l.id} className="card tap lcard" style={{ textAlign: 'left' }} onClick={() => nav.go('lesson', { id: l.id })}>
              <div className="lthumb" style={{ background: SUBJ[l.s].c }}><I size={30} /></div>
              <div className="sp stack" style={{ gap: 5 }}>
                <div className="xs muted">{l.ch}</div>
                <div className="h3">{l.t}</div>
                <div className="row xs muted"><Clock size={14} />{n(l.min)} মিনিট<span>·</span>{p >= 100 ? <b style={{ color: 'var(--ok)' }}>সম্পন্ন</b> : p ? `${n(p)}% শেষ` : 'নতুন'}</div>
                <PBar v={p} h={6} />
              </div>
              <ChevronRight size={22} color="var(--ink2)" />
            </button>
          );
        })}
        <div className="sec"><h2>শীঘ্রই আসছে</h2></div>
        <div className="card" style={{ paddingBlock: 4 }}>
          {SOON[sub].map(t => (
            <div key={t} className="li"><span className="lic" style={{ background: 'var(--mint)', color: 'var(--ink2)' }}><Lock size={18} /></span><span className="lt muted">{t}</span></div>
          ))}
        </div>
      </div>
    </Screen>
  );
}

/* ---------------- labs ---------------- */
const fx = v => n(Number.isInteger(v) ? v : (+v.toFixed(2)).toString()).replace('-', '−');

function Goal({ id, ok, text }) {
  const { s, upd, toast } = useStore();
  const won = s.labWins[id];
  useEffect(() => {
    if (ok && !won) { upd(p => ({ labWins: { ...p.labWins, [id]: true }, xp: p.xp + 30 })); toast('চ্যালেঞ্জ সম্পন্ন! +৩০ XP'); }
  }, [ok]);
  return (
    <div className={'goal' + (ok ? ' win' : '')}>
      {ok ? <Trophy size={22} color="var(--ok)" style={{ flex: 'none' }} /> : <Target size={22} color="var(--forest)" style={{ flex: 'none' }} />}
      <div className="sm"><b>{ok ? 'চ্যালেঞ্জ সম্পন্ন!' : 'চ্যালেঞ্জ: '}</b>{ok ? ' দারুণ, তুমি ঠিক মানটি খুঁজে পেয়েছ।' : text}</div>
    </div>
  );
}

const Readout = ({ items }) => (
  <div className="readout">{items.map(([k, v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}</div>
);

function PythLab({ L }) {
  const [a, setA] = useState(3), [b, setB] = useState(4);
  const c = Math.hypot(a, b), ci = Number.isInteger(+c.toFixed(6));
  return (
    <div className="stack">
      <div className="lab"><PythFig a={a} b={b} H={270} /></div>
      <Readout items={[['a² + b²', fx(a * a + b * b)], ['c²', fx(+(c * c).toFixed(2))], ['অতিভুজ c', fx(+c.toFixed(2))]]} />
      <Slider label="লম্ব a" value={a} min={1} max={10} onChange={setA} />
      <Slider label="ভূমি b" value={b} min={1} max={10} onChange={setB} />
      <div className="explain">{ci ? <><b>লক্ষ্য করো: </b>{n(a)}, {n(b)}, {n(Math.round(c))} একটি পিথাগোরীয় ত্রয়ী, তিনটিই পূর্ণসংখ্যা!</> : <><b>লক্ষ্য করো: </b>c = √{n(a * a + b * b)} ≈ {fx(c)}, বড় বর্গের ক্ষেত্রফল সবসময় ছোট দুটির যোগফল।</>}</div>
      <Goal id="pyth" ok={Math.abs(c - 10) < 1e-9} text={L.goal} />
    </div>
  );
}

const eq = (a, b, c) => {
  const t = (v, x, first) => { if (!v) return ''; const s = v < 0 ? (first ? '−' : ' − ') : first ? '' : ' + '; const m = Math.abs(v); return s + (m === 1 && x ? '' : (+m.toFixed(2))) + x; };
  return 'y = ' + (t(a, 'x²', true) + t(b, 'x', !a) + t(c, '', !a && !b) || '0');
};
function QuadLab({ L }) {
  const [a, setA] = useState(1), [b, setB] = useState(-4), [c, setC] = useState(3);
  const D = b * b - 4 * a * c;
  const roots = D > 0 ? `${fx((-b - Math.sqrt(D)) / (2 * a))}, ${fx((-b + Math.sqrt(D)) / (2 * a))}` : D === 0 ? fx(-b / (2 * a)) : 'নেই';
  return (
    <div className="stack">
      <div className="formula" style={{ background: 'var(--surface)' }}>{eq(a, b, c)}</div>
      <div className="lab"><QuadFig a={a} b={b} c={c} /></div>
      <Readout items={[['নিশ্চায়ক D', fx(D)], ['মূল', roots], ['শীর্ষ x', fx(-b / (2 * a))]]} />
      <Slider label="a (বক্রতার দিক ও প্রশস্ততা)" value={a} min={-3} max={3} step={0.5} onChange={v => setA(v === 0 ? 0.5 : v)} show={fx(a)} />
      <Slider label="b (শীর্ষকে পাশে সরায়)" value={b} min={-6} max={6} onChange={setB} show={fx(b)} />
      <Slider label="c (গ্রাফকে ওপর-নিচে সরায়)" value={c} min={-8} max={8} onChange={setC} show={fx(c)} />
      <div className="explain"><b>লক্ষ্য করো: </b>{D > 0 ? 'D > ০, তাই গ্রাফ x-অক্ষকে দুটি বিন্দুতে কাটছে।' : D === 0 ? 'D = ০, গ্রাফ x-অক্ষকে শুধু ছুঁয়ে যাচ্ছে।' : 'D < ০, গ্রাফ x-অক্ষকে ছোঁয়নি, কোনো বাস্তব মূল নেই।'} {a < 0 ? 'a ঋণাত্মক বলে বক্ররেখা নিচের দিকে খোলা।' : ''}</div>
      <Goal id="quad" ok={D === 0} text={L.goal} />
    </div>
  );
}

function TrigLab({ L }) {
  const [d, setD] = useState(30);
  const r = (d * Math.PI) / 180, sn = Math.sin(r), cs = Math.cos(r);
  const tn = Math.abs(cs) < 1e-9 ? 'অসংজ্ঞায়িত' : fx(+(sn / cs).toFixed(3));
  return (
    <div className="stack">
      <div className="lab"><TrigFig deg={d} /></div>
      <Readout items={[['sin θ', fx(+sn.toFixed(3))], ['cos θ', fx(+cs.toFixed(3))], ['tan θ', tn]]} />
      <Slider label="কোণ θ" value={d} min={0} max={360} step={5} onChange={setD} show={`${n(d)}°`} />
      <div className="chips">{[0, 30, 45, 60, 90, 180].map(v => <button key={v} className={'chip' + (d === v ? ' on' : '')} onClick={() => setD(v)}>{n(v)}°</button>)}</div>
      <div className="explain"><b>লক্ষ্য করো: </b>sin²θ + cos²θ = {fx(+(sn * sn + cs * cs).toFixed(3))}, যেকোনো কোণেই এটি ১। {d > 90 && d < 270 ? 'দ্বিতীয়/তৃতীয় চতুর্ভাগে cos ঋণাত্মক।' : ''}</div>
      <Goal id="trig" ok={Math.abs(sn - cs) < 1e-6} text={L.goal} />
    </div>
  );
}

function NewtonLab({ L }) {
  const [F, setF] = useState(20), [m, setM] = useState(5), [x, setX] = useState(0), [run, setRun] = useState(false);
  const a = F / m, raf = useRef(0);
  useEffect(() => {
    if (!run) return;
    const t0 = performance.now();
    const tick = now => {
      const t = (now - t0) / 1000, px = 0.5 * a * t * t * 6;
      if (px >= 190 || t > 6) { setX(Math.min(px, 190)); setRun(false); return; }
      setX(px); raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [run]);
  const change = fn => v => { fn(v); setRun(false); setX(0); };
  return (
    <div className="stack">
      <div className="lab"><NewtonFig F={F} m={m} x={x} /></div>
      <Readout items={[['ত্বরণ a', `${fx(+a.toFixed(2))}`], ['৩ সে পরে বেগ', `${fx(+(a * 3).toFixed(1))} মি/সে`], ['৩ সে-এ দূরত্ব', `${fx(+(0.5 * a * 9).toFixed(1))} মি`]]} />
      <div className="row">
        <button className="btn sp" onClick={() => { setX(0); setRun(true); }} disabled={F === 0 || run}><Play size={18} />ধাক্কা দাও</button>
        <button className="btn line" onClick={() => { setRun(false); setX(0); }} aria-label="রিসেট"><RotateCcw size={18} /></button>
      </div>
      <Slider label="বল F (নিউটন)" value={F} min={0} max={100} step={5} onChange={change(setF)} />
      <Slider label="ভর m (কেজি)" value={m} min={1} max={20} onChange={change(setM)} />
      <div className="explain"><b>লক্ষ্য করো: </b>a = F ÷ m = {n(F)} ÷ {n(m)} = {fx(+a.toFixed(2))} মি/সে²। ভর বাড়িয়ে দেখো, একই বলে গাড়ি ধীরে চলে।</div>
      <Goal id="newton" ok={Math.abs(a - 8) < 1e-9} text={L.goal} />
    </div>
  );
}

function OhmLab({ L }) {
  const [V, setV] = useState(12), [R, setR] = useState(4);
  const I = V / R;
  return (
    <div className="stack">
      <div className="lab"><CircuitFig V={V} R={R} /></div>
      <Readout items={[['প্রবাহ I', `${fx(+I.toFixed(2))} A`], ['ক্ষমতা P', `${fx(+(V * I).toFixed(1))} W`], ['বাল্ব', I === 0 ? 'নিভে আছে' : I < 1 ? 'মৃদু' : I < 3 ? 'উজ্জ্বল' : 'খুব উজ্জ্বল']]} />
      <Slider label="বিভব পার্থক্য V (ভোল্ট)" value={V} min={0} max={24} onChange={setV} />
      <Slider label="রোধ R (ওহম)" value={R} min={1} max={20} onChange={setR} />
      <div className="explain"><b>লক্ষ্য করো: </b>I = V ÷ R = {n(V)} ÷ {n(R)} = {fx(+I.toFixed(2))} A। রোধ দ্বিগুণ করলে প্রবাহ অর্ধেক হয়, তারের হলুদ বিন্দুগুলোর গতি দেখো।</div>
      <Goal id="ohm" ok={Math.abs(I - 2) < 1e-9} text={L.goal} />
    </div>
  );
}

function AtomLab({ L }) {
  const [z, setZ] = useState(11);
  const el = ELEMENTS[z - 1], sh = shells(z);
  return (
    <div className="stack">
      <div className="lab"><AtomFig z={z} /></div>
      <div className="between"><div><div className="h2">{el[1]} ({el[0]})</div><div className="sm muted">ইলেকট্রন বিন্যাস: {sh.map(n).join(', ')}</div></div>
        <span className="tag" style={{ '--c': SUBJ.chem.c }}>যোজ্যতা ইলেকট্রন {n(sh[sh.length - 1])}</span></div>
      <Readout items={[['প্রোটন', n(z)], ['নিউট্রন', n(el[2])], ['ইলেকট্রন', n(z)]]} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,minmax(0,1fr))', gap: 6 }}>
        {ELEMENTS.map((e, i) => (
          <button key={e[0]} onClick={() => setZ(i + 1)} className={'chip' + (z === i + 1 ? ' on' : '')} style={{ justifyContent: 'center', height: 44, flexDirection: 'column', gap: 0, lineHeight: 1.1, padding: 0 }}>
            <b>{e[0]}</b><small style={{ fontSize: '.8125rem', opacity: .8 }}>{n(i + 1)}</small>
          </button>
        ))}
      </div>
      <Goal id="atom" ok={sh[sh.length - 1] === 8} text={L.goal} />
    </div>
  );
}
const LABS = { pyth: PythLab, quad: QuadLab, trig: TrigLab, newton: NewtonLab, ohm: OhmLab, atom: AtomLab };

export function Lesson({ params }) {
  const { s, upd, nav } = useStore();
  const L = lessonById(params.id), T = TOPICS[params.id];
  const [step, setStep] = useState(params.step || 0);
  const [quiz, setQuiz] = useState('idle');
  const bodyRef = useRef(null);
  const prog = s.lessons[L.id] || 0;
  const setProg = v => upd(p => ({ lessons: { ...p.lessons, [L.id]: Math.max(p.lessons[L.id] || 0, v) } }));
  useEffect(() => { bodyRef.current?.scrollTo({ top: 0 }); if (step >= 1) setProg(step === 1 ? 50 : 75); else setProg(20); }, [step]);
  const Lab = LABS[L.id];
  const gen = () => { setQuiz('gen'); setTimeout(() => setQuiz('ready'), 1300); };
  return (
    <Screen back title={L.t} sub={`${SUBJ[L.s].l} · ${L.ch}`} bodyRef={bodyRef}>
      <div className="stack">
        <div className="steptabs">
          {['ধারণা', 'ল্যাব', 'যাচাই'].map((t, i) => (
            <button key={t} className={(step === i ? 'on' : '') + (step > i ? ' done' : '')} onClick={() => setStep(i)}><i />{n(i + 1)}. {t}</button>
          ))}
        </div>
        {step === 0 && (
          <>
            <p style={{ fontSize: '1.0625rem' }}>{T.intro}</p>
            <div className="dia"><Diagram k={T.dia} /><div className="cap"><WandSparkles size={14} />{T.cap}</div></div>
            {T.formula && <div className="formula">{T.formula}</div>}
            <ol className="steps">{T.steps.map((x, i) => <li key={i}><i>{n(i + 1)}</i><span>{x}</span></li>)}</ol>
            <div className="explain">{T.simple}</div>
            <button className="btn soft w" onClick={() => { upd({ pendingAsk: { text: T.title + ' আরও সহজ করে বুঝিয়ে দাও' } }); nav.tab('teacher'); }}><Sparkles size={18} />AI শিক্ষককে জিজ্ঞেস করো</button>
            <button className="btn w" onClick={() => setStep(1)}>ল্যাবে চলো<ChevronRight size={18} /></button>
          </>
        )}
        {step === 1 && (
          <>
            <Lab L={L} />
            <button className="btn w" onClick={() => setStep(2)}>নিজেকে যাচাই করো<ChevronRight size={18} /></button>
          </>
        )}
        {step === 2 && (
          <div className="card stack">
            {quiz === 'idle' && (
              <>
                <div className="row"><span className="av-ai"><Sparkles size={16} /></span><div className="sp"><div className="h3">AI দিয়ে কুইজ তৈরি</div><div className="sm muted">এই পাঠ থেকে {n(TOPIC_QUIZ[L.id].length)}টি প্রশ্ন, সাথে ব্যাখ্যা</div></div></div>
                <button className="btn w" onClick={gen}><WandSparkles size={18} />কুইজ তৈরি করো</button>
              </>
            )}
            {quiz === 'gen' && <Thinking label="তোমার পাঠ থেকে প্রশ্ন বানাচ্ছি…" lines={4} />}
            {quiz === 'ready' && (
              <MiniQuiz qs={TOPIC_QUIZ[L.id]} onDone={sc => { setProg(100); upd(p => ({ xp: p.xp + sc * 10 })); }} />
            )}
          </div>
        )}
        {prog >= 100 && step === 2 && quiz !== 'gen' && <button className="btn line w" onClick={nav.back}>পাঠ তালিকায় ফিরে যাও</button>}
      </div>
    </Screen>
  );
}
