import React from 'react';
import { n } from './lib.js';
import { ELEMENTS, shells } from './data.js';

const INK = 'var(--ink)';
const T = ({ x, y, children, a = 'start', s = 13, w = 600, c = INK, ...r }) => (
  <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} className="lbl" {...r}>{children}</text>
);

export function Arrow({ x1, y1, x2, y2, c = 'var(--forest)', w = 3, flow, head = 10 }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = x2 - head * Math.cos(a), hy = y2 - head * Math.sin(a);
  const k = head * 0.55;
  const pts = [[x2, y2], [hx - k * Math.sin(a), hy + k * Math.cos(a)], [hx + k * Math.sin(a), hy - k * Math.cos(a)]];
  return (
    <g>
      <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={c} strokeWidth={w} strokeLinecap="round" className={flow ? 'flowl' : null} strokeDasharray={flow ? '7 6' : null} />
      <polygon points={pts.map(p => p.join(',')).join(' ')} fill={c} />
    </g>
  );
}

function Sun({ x, y, r = 18 }) {
  return (
    <g>
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return <line key={i} x1={x + Math.cos(a) * (r + 5)} y1={y + Math.sin(a) * (r + 5)} x2={x + Math.cos(a) * (r + 12)} y2={y + Math.sin(a) * (r + 12)} stroke="#f2b33d" strokeWidth="3" strokeLinecap="round" />;
      })}
      <circle cx={x} cy={y} r={r} fill="#f2b33d" />
      <circle cx={x - 5} cy={y - 5} r={r * 0.45} fill="#f8d27a" />
    </g>
  );
}

export function PhotoFig() {
  return (
    <svg viewBox="0 0 320 210" role="img" aria-label="সালোকসংশ্লেষণের ডায়াগ্রাম">
      <Sun x={44} y={40} />
      <T x={14} y={86} s={12.5}>সূর্যালোক</T>
      <Arrow x1={66} y1={54} x2={142} y2={84} c="#e0a020" flow />
      <path d="M100 130 Q80 165 66 208" stroke="#2e7d4a" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M100 130 C140 70 230 60 275 95 C235 135 150 160 100 130Z" fill="#46a35a" />
      <path d="M100 130 Q190 108 275 95 C235 135 150 160 100 130Z" fill="#358a49" />
      <path d="M100 130 Q190 108 275 95" stroke="#226b38" strokeWidth="2.5" fill="none" />
      {[[140, 120, 150, 96], [170, 115, 185, 88], [200, 110, 218, 84], [230, 104, 246, 86], [150, 121, 168, 138], [185, 115, 205, 134], [220, 108, 240, 120]].map((v, i) => (
        <line key={i} x1={v[0]} y1={v[1]} x2={v[2]} y2={v[3]} stroke="#226b38" strokeWidth="1.5" strokeLinecap="round" />
      ))}
      {[[160, 104], [196, 98], [232, 95], [175, 128], [210, 122]].map((p, i) => <ellipse key={i} cx={p[0]} cy={p[1]} rx="5" ry="3" fill="#a8e0a0" opacity=".8" />)}
      <text x="188" y="102" textAnchor="middle" fontSize="13" fontWeight="700" fill="#ffffff">গ্লুকোজ</text>
      <Arrow x1={14} y1={124} x2={94} y2={127} c="#6b7f74" flow />
      <T x={14} y={114} s={13}>CO₂</T>
      <Arrow x1={92} y1={204} x2={104} y2={150} c="#2f8fd0" flow />
      <T x={112} y={196} s={12.5}>পানি (H₂O)</T>
      <Arrow x1={238} y1={76} x2={292} y2={26} c="#1a8a52" flow />
      <T x={312} y={52} a="end" s={13}>O₂</T>
    </svg>
  );
}

export function WaterFig() {
  return (
    <svg viewBox="0 0 320 200" role="img" aria-label="পানিচক্রের ডায়াগ্রাম">
      <Sun x={40} y={36} r={16} />
      <polygon points="190,200 262,92 340,200" fill="#6fae86" />
      <polygon points="262,92 280,118 268,114 258,122 250,112" fill="#e9f7ef" />
      <rect x="0" y="168" width="320" height="32" fill="#7bb98f" />
      <path d="M0 160 Q20 154 40 160 T80 160 T120 160 T160 160 T200 162 L200 200 L0 200Z" fill="#4f9fd4" />
      <path d="M258 140 Q238 172 196 170" stroke="#4f9fd4" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Arrow x1={70} y1={150} x2={70} y2={84} c="#2f8fd0" flow />
      <Arrow x1={118} y1={150} x2={118} y2={92} c="#2f8fd0" flow />
      <T x={80} y={130} s={12.5}>বাষ্পীভবন</T>
      <Arrow x1={98} y1={68} x2={180} y2={48} c="#7a8f84" flow />
      <g fill="#ffffff" stroke="#c9dcd2" strokeWidth="1.5">
        <circle cx="205" cy="48" r="18" /><circle cx="228" cy="38" r="22" /><circle cx="252" cy="50" r="17" /><rect x="200" y="48" width="56" height="18" rx="9" stroke="none" />
      </g>
      <T x={228} y={14} a="middle" s={12.5}>ঘনীভবন</T>
      {[[208, 74], [222, 80], [236, 74], [250, 80], [215, 92], [229, 98], [243, 92]].map((p, i) => (
        <line key={i} x1={p[0]} y1={p[1]} x2={p[0] - 4} y2={p[1] + 10} stroke="#2f8fd0" strokeWidth="2.5" strokeLinecap="round" className="rain" style={{ animationDelay: `${i * 0.12}s` }} />
      ))}
      <T x={198} y={100} a="end" s={12.5}>বৃষ্টিপাত</T>
      <T x={300} y={192} a="end" s={12.5}>পানিপ্রবাহ</T>
    </svg>
  );
}

export function PythFig({ a = 3, b = 4, W = 320, H = 250 }) {
  const p = 20, c = Math.hypot(a, b);
  const s = Math.min((W - 2 * p) / (2 * a + b), (H - 2 * p) / (a + 2 * b));
  // math frame: C=(0,0), B=(b,0), A=(0,-a) with y down; bounds x:[-a, a+b], y:[-a-b, b]
  const ox = p + a * s + ((W - 2 * p) - (2 * a + b) * s) / 2;
  const oy = p + (a + b) * s + ((H - 2 * p) - (a + 2 * b) * s) / 2;
  const P = (x, y) => [ox + x * s, oy + y * s];
  const pts = arr => arr.map(q => P(...q).join(',')).join(' ');
  const C = [0, 0], B = [b, 0], A = [0, -a];
  const sqA = [[0, 0], [0, -a], [-a, -a], [-a, 0]];
  const sqB = [[0, 0], [b, 0], [b, b], [0, b]];
  const sqC = [A, B, [b + a, -b], [a, -a - b]];
  const ctr = q => P(q.reduce((m, v) => m + v[0], 0) / 4, q.reduce((m, v) => m + v[1], 0) / 4);
  const fs = side => Math.max(10, Math.min(14, side * s * 0.22));
  const cc = ctr(sqC), ca = ctr(sqA), cb = ctr(sqB);
  const fmt = v => n(Number.isInteger(v) ? v : v.toFixed(1));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="পিথাগোরাসের উপপাদ্যের ডায়াগ্রাম">
      <polygon points={pts(sqA)} fill="var(--mint3)" stroke="var(--forest)" strokeWidth="2" />
      <polygon points={pts(sqB)} fill="#f6d58a" stroke="#c08a1a" strokeWidth="2" />
      <polygon points={pts(sqC)} fill="color-mix(in srgb,var(--forest) 22%,transparent)" stroke="var(--forest)" strokeWidth="2" />
      <polygon points={pts([C, B, A])} fill="var(--surface)" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <polyline points={pts([[0.0, -Math.min(a, b) * 0.18], [Math.min(a, b) * 0.18, -Math.min(a, b) * 0.18], [Math.min(a, b) * 0.18, 0]])} fill="none" stroke={INK} strokeWidth="1.5" />
      <T x={ca[0]} y={ca[1] + 5} a="middle" s={fs(a)}>a² = {fmt(a * a)}</T>
      <T x={cb[0]} y={cb[1] + 5} a="middle" s={fs(b)}>b² = {fmt(b * b)}</T>
      <T x={cc[0]} y={cc[1] + 5} a="middle" s={fs(c)} c="var(--forest)" w={700}>c² = {fmt(+(c * c).toFixed(1))}</T>
    </svg>
  );
}

export function QuadFig({ a = 1, b = -5, c = 6, W = 320, H = 240 }) {
  const xr = [-6, 6], yr = [-8, 10], pl = 18, pr = 10, pt = 10, pb = 18;
  const X = x => pl + ((x - xr[0]) / (xr[1] - xr[0])) * (W - pl - pr);
  const Y = y => pt + ((yr[1] - y) / (yr[1] - yr[0])) * (H - pt - pb);
  const f = x => a * x * x + b * x + c;
  let d = '', pen = false;
  for (let x = xr[0]; x <= xr[1] + 1e-9; x += 0.05) {
    const y = f(x);
    if (y < yr[0] - 2 || y > yr[1] + 2) { pen = false; continue; }
    d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(Math.max(yr[0] - 1, Math.min(yr[1] + 1, y))).toFixed(1);
    pen = true;
  }
  const D = b * b - 4 * a * c;
  const roots = a !== 0 && D >= 0 ? [...new Set([(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)].map(r => +r.toFixed(2)))] : [];
  const vx = -b / (2 * a), vy = f(vx);
  const fmt = v => n(Number.isInteger(v) ? v : v.toFixed(1)).replace('-', '−');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="দ্বিঘাত ফাংশনের গ্রাফ">
      {Array.from({ length: 13 }).map((_, i) => <line key={'x' + i} x1={X(i - 6)} x2={X(i - 6)} y1={Y(yr[1])} y2={Y(yr[0])} stroke="var(--mint2)" strokeWidth="1" />)}
      {Array.from({ length: 10 }).map((_, i) => <line key={'y' + i} y1={Y(-8 + i * 2)} y2={Y(-8 + i * 2)} x1={X(-6)} x2={X(6)} stroke="var(--mint2)" strokeWidth="1" />)}
      <line x1={X(-6)} x2={X(6)} y1={Y(0)} y2={Y(0)} stroke={INK} strokeWidth="1.5" />
      <line x1={X(0)} x2={X(0)} y1={Y(10)} y2={Y(-8)} stroke={INK} strokeWidth="1.5" />
      {[-4, -2, 2, 4].map(v => <T key={v} x={X(v)} y={Y(0) + 15} a="middle" s={11} w={500} c="var(--ink2)">{fmt(v)}</T>)}
      {[-6, -4, 4, 8].map(v => <T key={v} x={X(0) - 5} y={Y(v) + 4} a="end" s={11} w={500} c="var(--ink2)">{fmt(v)}</T>)}
      <path d={d} fill="none" stroke="var(--forest)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      {a !== 0 && vy >= yr[0] && vy <= yr[1] && Math.abs(vx) <= 6 && (
        <g><circle cx={X(vx)} cy={Y(vy)} r="5" fill="var(--sun)" stroke="var(--surface)" strokeWidth="2" />
          <T x={X(vx) + 8} y={Y(vy) + (a > 0 ? 16 : -8)} s={12}>শীর্ষ ({fmt(+vx.toFixed(1))}, {fmt(+vy.toFixed(1))})</T></g>
      )}
      {roots.filter(r => Math.abs(r) <= 6).map((r, i) => (
        <g key={i}><circle cx={X(r)} cy={Y(0)} r="6" fill="var(--coral)" stroke="var(--surface)" strokeWidth="2" />
          <T x={X(r)} y={Y(0) - 11} a="middle" s={12} c="var(--coral)" w={700}>{fmt(r)}</T></g>
      ))}
    </svg>
  );
}

export function TrigFig({ deg = 30, W = 320, H = 240 }) {
  const cx = 150, cy = 120, r = 92, t = (deg * Math.PI) / 180;
  const px = cx + r * Math.cos(t), py = cy - r * Math.sin(t);
  const ar = 26, large = deg % 360 > 180 ? 1 : 0;
  const ax = cx + ar * Math.cos(t), ay = cy - ar * Math.sin(t);
  const mid = t / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="একক বৃত্তে ত্রিকোণমিতিক অনুপাত">
      <line x1={cx - r - 16} x2={cx + r + 16} y1={cy} y2={cy} stroke="var(--ink2)" strokeWidth="1.2" />
      <line x1={cx} x2={cx} y1={cy - r - 14} y2={cy + r + 14} stroke="var(--ink2)" strokeWidth="1.2" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--mint3)" strokeWidth="2.5" />
      {deg % 360 !== 0 && <path d={`M${cx + ar} ${cy} A${ar} ${ar} 0 ${large} 0 ${ax} ${ay}`} fill="none" stroke="var(--sun)" strokeWidth="3" />}
      <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#2f6fb0" strokeWidth="4" strokeLinecap="round" />
      <line x1={px} y1={cy} x2={px} y2={py} stroke="var(--ok)" strokeWidth="4" strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={px} y2={py} stroke={INK} strokeWidth="2.5" />
      <circle cx={px} cy={py} r="7" fill="var(--forest)" stroke="var(--surface)" strokeWidth="2.5" />
      <T x={cx + (ar + 14) * Math.cos(mid)} y={cy - (ar + 14) * Math.sin(mid) + 4} a="middle" s={12} c="var(--sun-ink)">θ</T>
      <T x={(cx + px) / 2} y={cy + (py <= cy ? 17 : -8)} a="middle" s={12} c="#2f6fb0">cos</T>
      <T x={px + (px >= cx ? 8 : -8)} y={(cy + py) / 2 + 4} a={px >= cx ? 'start' : 'end'} s={12} c="var(--ok)">sin</T>
      <T x={cx + r + 6} y={cy + 16} s={11} w={500} c="var(--ink2)">০°</T>
      <T x={cx + 6} y={cy - r - 4} s={11} w={500} c="var(--ink2)">৯০°</T>
      <T x={cx - r - 6} y={cy + 16} a="end" s={11} w={500} c="var(--ink2)">১৮০°</T>
      <T x={cx + 6} y={cy + r + 14} s={11} w={500} c="var(--ink2)">২৭০°</T>
    </svg>
  );
}

export function NewtonFig({ F = 20, m = 5, x = 0, W = 320, H = 160 }) {
  const gy = 118, cw = Math.min(96, 46 + m * 2.6), ch = Math.min(52, 28 + m * 1.2);
  const left = 64 + Math.min(x, W - 64 - cw - 10);
  const fl = Math.min(54, 8 + F * 0.5);
  const acc = F / m;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="বল, ভর ও ত্বরণের ডায়াগ্রাম">
      <line x1="0" x2={W} y1={gy + 10} y2={gy + 10} stroke="var(--ink2)" strokeWidth="2" />
      {Array.from({ length: 17 }).map((_, i) => <line key={i} x1={i * 20} y1={gy + 10} x2={i * 20 - 8} y2={gy + 18} stroke="var(--ink2)" strokeWidth="1.2" />)}
      {F > 0 && <Arrow x1={left - fl - 6} y1={gy - ch / 2} x2={left - 4} y2={gy - ch / 2} c="#e0a020" w={5} head={12} />}
      <rect x={left} y={gy - ch} width={cw} height={ch} rx="8" fill="var(--forest)" />
      <rect x={left + 6} y={gy - ch + 6} width={cw - 12} height={8} rx="4" fill="rgb(255 255 255 / .2)" />
      <circle cx={left + 16} cy={gy + 1} r="9" fill={INK} /><circle cx={left + 16} cy={gy + 1} r="3" fill="var(--mint)" />
      <circle cx={left + cw - 16} cy={gy + 1} r="9" fill={INK} /><circle cx={left + cw - 16} cy={gy + 1} r="3" fill="var(--mint)" />
      <text x={left + cw / 2} y={gy - ch / 2 + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--on-forest)">{n(m)} kg</text>
      {F > 0 && <T x={Math.max(34, left - fl / 2 - 5)} y={gy + 36} a="middle" s={12.5} c="var(--sun-ink)">F = {n(F)} N</T>}
      <T x={left + cw / 2} y={gy - ch - 12} a="middle" s={12.5} c="var(--forest)">a = {n(+acc.toFixed(2))} মি/সে²</T>
    </svg>
  );
}

export function CircuitFig({ V = 12, R = 4, W = 320, H = 200 }) {
  const I = R > 0 ? V / R : 0;
  const dur = I > 0 ? Math.max(0.25, Math.min(6, 2.4 / I)) : 0;
  const loop = 'M40 40 H280 V170 H40 Z';
  const zig = Array.from({ length: 8 }).map((_, i) => `L${124 + i * 9 + 4.5} ${40 + (i % 2 ? 9 : -9)}`).join(' ');
  const glow = Math.min(1, I / 4);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="ওহমের সূত্রের বর্তনী">
      <path d={loop} fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {I > 0 && <path d={loop} fill="none" stroke="#f2b33d" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 16" className="flowc" style={{ animationDuration: dur + 's' }} />}
      <rect x="114" y="26" width="92" height="28" fill="var(--mint)" />
      <path d={`M114 40 H124 ${zig} L200 40 H206`} fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <T x={160} y={18} a="middle" s={13}>R = {n(R)} Ω</T>
      <rect x="24" y="88" width="34" height="30" fill="var(--mint)" />
      <line x1="22" x2="58" y1="95" y2="95" stroke={INK} strokeWidth="3" />
      <line x1="31" x2="49" y1="107" y2="107" stroke={INK} strokeWidth="6" />
      <T x={64} y={106} s={13}>V = {n(V)} V</T>
      <circle cx="280" cy="105" r={18 + glow * 14} fill="#f2b33d" opacity={0.15 + glow * 0.45} />
      <circle cx="280" cy="105" r="16" fill={glow > 0.05 ? '#fde7a6' : 'var(--surface)'} stroke={INK} strokeWidth="2.5" />
      <path d="M272 110 q4 -12 8 0 q4 -12 8 0" fill="none" stroke={glow > 0.05 ? '#c07a12' : 'var(--ink2)'} strokeWidth="2" />
      <circle cx="160" cy="170" r="15" fill="var(--surface)" stroke={INK} strokeWidth="2.5" />
      <text x="160" y="175" textAnchor="middle" fontSize="14" fontWeight="700" fill={INK}>A</text>
      <T x={160} y={150} a="middle" s={13} c="var(--forest)">I = {n(+I.toFixed(2))} A</T>
    </svg>
  );
}

export function AtomFig({ z = 11, W = 300, H = 270, spin = true }) {
  const el = ELEMENTS[z - 1];
  const sh = shells(z);
  const cx = W / 2, cy = H / 2;
  const step = sh.length > 1 ? Math.min(30, (H / 2 - 16 - 46) / (sh.length - 1)) : 0;
  const radii = sh.map((_, i) => 46 + i * step);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${el[1]} পরমাণুর বোর মডেল`}>
      {radii.map((r, i) => <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke="var(--mint3)" strokeWidth="1.8" strokeDasharray="4 4" />)}
      {sh.map((cnt, i) => (
        <g key={i + '-' + z} className={spin ? 'orb' : null} style={{ transformOrigin: `${cx}px ${cy}px`, animationDuration: `${8 + i * 5}s`, animationDirection: i % 2 ? 'reverse' : 'normal' }}>
          {Array.from({ length: cnt }).map((_, j) => {
            const a = (j / cnt) * Math.PI * 2 + i * 0.6;
            return <circle key={j} cx={cx + radii[i] * Math.cos(a)} cy={cy + radii[i] * Math.sin(a)} r="6.5" fill="#2f6fb0" stroke="var(--surface)" strokeWidth="2" />;
          })}
        </g>
      ))}
      <circle cx={cx} cy={cy} r="30" fill="#d4613f" />
      <circle cx={cx - 8} cy={cy - 9} r="10" fill="#e88a6c" />
      <text x={cx} y={cy - 2} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">p {n(z)}</text>
      <text x={cx} y={cy + 14} textAnchor="middle" fontSize="12" fontWeight="600" fill="#fff">n {n(el[2])}</text>
      {radii.map((r, i) => <T key={'k' + i} x={cx + r * 0.71 + 5} y={cy - r * 0.71 - 3} s={12} c="var(--ink2)">{'KLMN'[i]}</T>)}
    </svg>
  );
}

export function Diagram({ k }) {
  if (k === 'photo') return <PhotoFig />;
  if (k === 'water') return <WaterFig />;
  if (k === 'pyth') return <PythFig a={3} b={4} />;
  if (k === 'quad') return <QuadFig a={1} b={-5} c={6} />;
  if (k === 'trig') return <TrigFig deg={30} />;
  if (k === 'newton') return <NewtonFig F={20} m={5} x={70} />;
  if (k === 'circuit') return <CircuitFig V={12} R={4} />;
  if (k === 'atom') return <AtomFig z={11} />;
  return null;
}
