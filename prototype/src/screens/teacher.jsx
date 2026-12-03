import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Send, Mic, Camera, RotateCcw, WandSparkles, Lightbulb, ListChecks, BookmarkPlus, BookOpen, Smile } from 'lucide-react';
import { useStore, uid, n } from '../lib.js';
import { TOPICS, TOPIC_QUIZ, SUGGEST, SUBJ, matchTopic } from '../data.js';
import { Screen, Typed, Confirm } from '../ui.jsx';
import { Diagram } from '../diagrams.jsx';
import { MiniQuiz } from '../quiz.jsx';

const Who = ({ s }) => (
  <div className="who"><span className="av-ai"><Sparkles size={16} /></span>মেধা{s ? ` · ${SUBJ[s].l}` : ''}</div>
);

function TopicAnswer({ m, onSeen, act, style, scroll }) {
  const t = TOPICS[m.topic];
  const [done, setDone] = useState(!m.fresh);
  useEffect(() => { if (done) scroll(); }, [done]);
  return (
    <div className="ans">
      <Who s={t.s} />
      <h3 className="h2">{t.title}</h3>
      <p><Typed text={t.intro} run={m.fresh} onDone={() => { setDone(true); onSeen(m.id); }} /></p>
      {done && (
        <div className="stack" style={{ gap: 12, animation: 'up .3s' }}>
          <div className="dia">
            <Diagram k={t.dia} />
            <div className="cap"><WandSparkles size={14} />AI-তৈরি ডায়াগ্রাম · {t.cap}</div>
          </div>
          {style === 'simple' && <div className="explain">{t.simple}</div>}
          <ol className="steps">{t.steps.map((x, i) => <li key={i}><i>{n(i + 1)}</i><span>{x}</span></li>)}</ol>
          {t.formula && <div className="formula">{t.formula}</div>}
          {style === 'deep' && <div className="explain">{t.example}</div>}
          <div className="acts">
            <button onClick={() => act('simple', m.topic)}><Smile size={16} />আরও সহজ করো</button>
            <button onClick={() => act('example', m.topic)}><Lightbulb size={16} />উদাহরণ দাও</button>
            <button onClick={() => act('quiz', m.topic)}><ListChecks size={16} />কুইজ বানাও</button>
            <button onClick={() => act('save', m.topic)}><BookmarkPlus size={16} />নোটে সেভ</button>
            {t.lesson && <button onClick={() => act('lesson', t.lesson)}><BookOpen size={16} />ল্যাবে খোলো</button>}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Teacher() {
  const { s, upd, toast, nav } = useStore();
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [reset, setReset] = useState(false);
  const bodyRef = useRef(null);
  const fileRef = useRef(null);
  const msgs = s.chat;
  const busy = msgs.some(m => m.pending);

  const scroll = () => requestAnimationFrame(() => {
    const el = bodyRef.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  });
  useEffect(() => { scroll(); }, [msgs.length, busy]);

  const push = (...ms) => upd(p => ({ chat: [...p.chat, ...ms] }));
  const aiReply = (build, delay = 900) => {
    const id = uid();
    push({ id, role: 'ai', pending: true });
    setTimeout(() => upd(p => ({ chat: p.chat.map(m => (m.id === id ? { id, role: 'ai', fresh: true, ...build() } : m)) })), delay);
  };
  const send = (q, ctx) => {
    q = (q || '').trim();
    if (!q || busy) return;
    setText('');
    push({ id: uid(), role: 'me', kind: 'text', text: q });
    const topic = matchTopic(q);
    aiReply(() => (topic ? { kind: 'topic', topic } : ctx?.explain ? { kind: 'explain', ...ctx } : { kind: 'fallback', q }));
  };
  useEffect(() => {
    if (s.pendingAsk) { const a = s.pendingAsk; upd({ pendingAsk: null }); setTimeout(() => send(a.text, a), 250); }
  }, [s.pendingAsk]);

  const seen = id => upd(p => ({ chat: p.chat.map(m => (m.id === id ? { ...m, fresh: false } : m)) }));
  const act = (kind, topic) => {
    const t = TOPICS[topic];
    if (kind === 'lesson') return nav.go('lesson', { id: topic });
    if (kind === 'save') {
      upd(p => ({ notes: [{ id: uid(), s: t.s, ts: Date.now(), title: t.title, body: `${t.intro}\n${t.steps.join('\n')}${t.formula ? '\nসূত্র: ' + t.formula : ''}` }, ...p.notes] }));
      return toast('স্মার্ট নোটে সেভ হয়েছে');
    }
    const label = { simple: 'আরও সহজ করে বলো', example: 'একটা বাস্তব উদাহরণ দাও', quiz: 'এটার ওপর একটা কুইজ বানাও' }[kind];
    push({ id: uid(), role: 'me', kind: 'text', text: label });
    aiReply(() => (kind === 'quiz' ? { kind: 'quiz', topic } : { kind: 'text', text: t[kind] }), 800);
  };
  const onImage = e => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    const src = URL.createObjectURL(f);
    push({ id: uid(), role: 'me', kind: 'img', src, text: 'ছবির অঙ্কটা সমাধান করে দাও' });
    aiReply(() => ({ kind: 'topic', topic: 'quad', note: 'ছবি থেকে শনাক্ত করা প্রশ্ন: x² − 5x + 6 = 0' }), 1600);
  };
  const mic = () => {
    if (listening) return;
    setListening(true);
    setTimeout(() => { setListening(false); setText('পানিচক্র কীভাবে কাজ করে?'); }, 1600);
  };

  return (
    <Screen root title="AI শিক্ষক" sub={busy ? 'মেধা লিখছে…' : 'অনলাইন · বাংলায় ছবি এঁকে বোঝায়'} noScroll
      right={<button className="ib" aria-label="নতুন চ্যাট" onClick={() => setReset(true)}><RotateCcw size={21} /></button>}>
      <div className="body" ref={bodyRef}>
        <div className="msgs">
          {msgs.map(m => {
            if (m.pending) return <div key={m.id} className="typing"><i /><i /><i /></div>;
            if (m.role === 'me') {
              return m.kind === 'img'
                ? <div key={m.id} className="bub me" style={{ padding: 6 }}><img src={m.src} alt="প্রশ্নের ছবি" style={{ borderRadius: 14, maxHeight: 180, display: 'block' }} /><div style={{ padding: '6px 8px 2px' }}>{m.text}</div></div>
                : <div key={m.id} className="bub me">{m.text}</div>;
            }
            if (m.kind === 'topic') return (
              <React.Fragment key={m.id}>
                {m.note && <div className="bub bot"><b>{m.note}</b></div>}
                <TopicAnswer m={m} onSeen={seen} act={act} style={s.explainStyle} scroll={scroll} />
              </React.Fragment>
            );
            if (m.kind === 'quiz') return (
              <div key={m.id} className="ans"><Who s={TOPICS[m.topic].s} /><h3 className="h2">কুইজ: {TOPICS[m.topic].title}</h3>
                <MiniQuiz qs={TOPIC_QUIZ[m.topic]} onDone={sc => upd(p => ({ xp: p.xp + sc * 10 }))} /></div>
            );
            if (m.kind === 'explain') return (
              <div key={m.id} className="ans"><Who />
                <h3 className="h2">চলো ধাপে ধাপে দেখি</h3>
                <div className="formula">সঠিক উত্তর: {m.ans}</div>
                <p>{m.explain}</p>
                <div className="explain"><b>মনে রাখার কৌশল: </b>প্রশ্নের মূল শব্দটি আগে চিহ্নিত করো, তারপর সংশ্লিষ্ট সূত্র বা সংজ্ঞা মিলিয়ে নাও। এই টপিকটি তোমার ব্রেইন ম্যাপে রিভিশনের তালিকায় যোগ করা হলো।</div>
              </div>
            );
            if (m.kind === 'fallback') return (
              <div key={m.id} className="ans"><Who />
                <p>দারুণ প্রশ্ন! এই প্রোটোটাইপে মেধার উত্তরগুলো আগে থেকে তৈরি নমুনা, তাই "{m.q}" প্রশ্নের পূর্ণ উত্তর এখনো যোগ হয়নি। নিচের যেকোনো একটি বিষয় বেছে নিলে ছবি ও ধাপসহ ব্যাখ্যা দেখতে পাবে।</p>
                <div className="acts">{SUGGEST.slice(0, 4).map(x => <button key={x} onClick={() => send(x)}>{x}</button>)}</div>
              </div>
            );
            return <div key={m.id} className="bub bot">{m.text}</div>;
          })}
        </div>
        {!busy && (
          <div style={{ marginTop: 18 }}>
            <div className="xs muted b" style={{ marginBottom: 8 }}>জিজ্ঞেস করে দেখো</div>
            <div className="chips">{SUGGEST.map(x => <button key={x} className="chip" onClick={() => send(x)}>{x}</button>)}</div>
          </div>
        )}
      </div>
      <form className="composer" onSubmit={e => { e.preventDefault(); send(text); }}>
        <button type="button" className="ib" aria-label="ছবি থেকে প্রশ্ন" onClick={() => fileRef.current?.click()}><Camera size={22} /></button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={onImage} />
        <div className="box">
          <input id="ask" value={listening ? '' : text} placeholder={listening ? 'শুনছি… বলো' : 'যেকোনো প্রশ্ন লেখো…'} onChange={e => setText(e.target.value)} />
          <button type="button" className="ib" aria-label="ভয়েস" onClick={mic} style={listening ? { background: 'var(--forest)', color: 'var(--on-forest)' } : null}><Mic size={20} /></button>
        </div>
        <button className="send" aria-label="পাঠাও" disabled={!text.trim() || busy}><Send size={20} /></button>
      </form>
      <Confirm open={reset} title="নতুন চ্যাট শুরু করবে?" text="এই কথোপকথন মুছে যাবে। সেভ করা নোট থাকবে।" ok="নতুন চ্যাট"
        onOk={() => upd({ chat: [{ id: uid(), role: 'ai', kind: 'text', text: 'নতুন করে শুরু করি! আজ কোন বিষয়টা কঠিন লাগছে?' }] })} onClose={() => setReset(false)} />
    </Screen>
  );
}
