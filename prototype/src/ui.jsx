import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
const portal = el => { const t = document.getElementById('ovl'); return t ? createPortal(el, t) : el; };
import { ChevronLeft, X } from 'lucide-react';
import { useStore, n } from './lib.js';
import { SUBJ } from './data.js';

export function Logo({ size = 32, color = 'currentColor' }) {
  return (
    <svg width={size} height={size * 0.84} viewBox="0 0 48 40" fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 6v24c7 0 13 2 18 7" />
      <path d="M42 6v24c-7 0-13 2-18 7" />
      <path d="M6 6c4 0 7 .8 9.5 2.4M42 6c-4 0-7 .8-9.5 2.4" strokeWidth="2" />
      <path d="M24 19c-3-4.6-10-4.6-10 0s7 4.6 10 0 10-4.6 10 0-7 4.6-10 0Z" />
    </svg>
  );
}

export function Screen({ title, sub, back = false, right, children, root = false, noScroll = false, bodyRef, hdr = true }) {
  const { nav } = useStore();
  return (
    <div className={'scr' + (root ? ' root' : '')}>
      {hdr && (
        <header className={'hdr' + (back ? ' back' : '')}>
          {back && <button className="ib" aria-label="ফিরে যাও" onClick={nav.back}><ChevronLeft size={26} /></button>}
          <div className="tt"><b>{title}</b>{sub && <small>{sub}</small>}</div>
          {right}
        </header>
      )}
      {noScroll ? children : <div className="body" ref={bodyRef}>{children}</div>}
    </div>
  );
}

export function Ring({ v = 0, size = 96, sw = 10, color = 'var(--forest)', track = 'var(--mint2)', children, style }) {
  const r = (size - sw) / 2, c = 2 * Math.PI * r;
  return (
    <div style={{ position: 'relative', width: size, height: size, flex: 'none', ...style }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', display: 'block' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={sw} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, Math.max(0, v)))} style={{ transition: 'stroke-dashoffset .6s ease' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>{children}</div>
    </div>
  );
}

export const PBar = ({ v, color, h }) => (
  <div className="pbar" style={h ? { height: h } : null}><i style={{ width: `${Math.max(0, Math.min(100, v))}%`, background: color }} /></div>
);

export const Tag = ({ s, children }) => (
  <span className="tag" style={{ '--c': SUBJ[s]?.c }}>{children || SUBJ[s]?.s || SUBJ[s]?.l}</span>
);

export function Sheet({ open, onClose, title, children }) {
  if (!open) return null;
  return portal(
    <div className="scrim" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label={title} onClick={e => e.stopPropagation()}>
        <div className="grab" />
        {title && <div className="between" style={{ marginBottom: 12 }}><h2 className="h2">{title}</h2><button className="ib" aria-label="বন্ধ করো" onClick={onClose}><X size={22} /></button></div>}
        {children}
      </div>
    </div>
  );
}

export function Confirm({ open, title, text, ok = 'হ্যাঁ', danger, onOk, onClose }) {
  if (!open) return null;
  return portal(
    <div className="dialog-w" onClick={onClose}>
      <div className="dialog" onClick={e => e.stopPropagation()}>
        <h2 className="h2" style={{ marginBottom: 8 }}>{title}</h2>
        <p className="muted" style={{ marginBottom: 20 }}>{text}</p>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button className="btn line sm" onClick={onClose}>বাতিল</button>
          <button className={'btn sm' + (danger ? ' danger' : '')} onClick={() => { onOk(); onClose(); }}>{ok}</button>
        </div>
      </div>
    </div>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, show }) {
  const p = ((value - min) / (max - min)) * 100;
  return (
    <label className="rng">
      <span className="lb"><span>{label}</span><b>{show ?? n(value)}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} style={{ '--p': p + '%' }}
        onChange={e => onChange(Number(e.target.value))} />
    </label>
  );
}

export const Switch = ({ on, onChange, label }) => (
  <button role="switch" aria-checked={on} aria-label={label} className={'sw' + (on ? ' on' : '')} onClick={() => onChange(!on)} />
);

export const Av = ({ name, color = 'var(--forest)', size = 40 }) => (
  <div className="av" style={{ background: color, width: size, height: size, fontSize: size * 0.42 }}>{name.slice(0, 1)}</div>
);

export function Thinking({ label = 'AI তৈরি করছে…', lines = 3 }) {
  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="row xs muted b"><span className="ai">AI</span>{label}</div>
      {Array.from({ length: lines }).map((_, i) => <div key={i} className="shim" style={{ height: i === 0 ? 120 : 18, width: i === 0 ? '100%' : `${88 - i * 14}%` }} />)}
    </div>
  );
}

/* Typewriter: reveals text progressively, then calls onDone */
export function Typed({ text, run, onDone, speed = 14 }) {
  const [k, setK] = useState(run ? 0 : text.length);
  useEffect(() => {
    if (!run) return;
    let i = 0;
    const id = setInterval(() => {
      i += 3;
      setK(i);
      if (i >= text.length) { clearInterval(id); onDone && onDone(); }
    }, speed);
    return () => clearInterval(id);
  }, [run]);
  return <>{text.slice(0, k)}</>;
}
