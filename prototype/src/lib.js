import { createContext, useContext } from 'react';

export const Store = createContext(null);
export const useStore = () => useContext(Store);

const BD = '০১২৩৪৫৬৭৮৯';
export const n = v => String(v).replace(/[0-9]/g, d => BD[d]);
export const pct = v => n(Math.round(v)) + '%';
export const uid = () => Math.random().toString(36).slice(2, 9);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const DAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
export const DAYS_S = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
export const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

const pad = v => String(v).padStart(2, '0');
export const dk = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (d, k) => { const x = new Date(d); x.setDate(x.getDate() + k); return x; };
export const todayKey = () => dk(new Date());
export const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const fmtDate = d => `${n(d.getDate())} ${MONTHS[d.getMonth()]}`;
export const weekStart = d => addDays(d, -((d.getDay() + 1) % 7)); // week starts Saturday

export const daypart = h => (h < 5 ? 'রাত' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 17 ? 'বিকাল' : h < 19 ? 'সন্ধ্যা' : 'রাত');
export const fmtTime = t => {
  const [h, m] = t.split(':').map(Number);
  return `${daypart(h)} ${n(h % 12 || 12)}:${n(pad(m))}`;
};
export const fmtDur = min => {
  const h = Math.floor(min / 60), m = Math.round(min % 60);
  if (!h) return `${n(m)} মিনিট`;
  return m ? `${n(h)} ঘণ্টা ${n(m)} মিনিট` : `${n(h)} ঘণ্টা`;
};
export const greet = () => {
  const h = new Date().getHours();
  return h < 5 ? 'শুভ রাত্রি' : h < 12 ? 'শুভ সকাল' : h < 16 ? 'শুভ দুপুর' : h < 18 ? 'শুভ বিকাল' : h < 21 ? 'শুভ সন্ধ্যা' : 'শুভ রাত্রি';
};
export const ago = ts => {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'এইমাত্র';
  if (s < 3600) return `${n(Math.floor(s / 60))} মিনিট আগে`;
  if (s < 86400) return `${n(Math.floor(s / 3600))} ঘণ্টা আগে`;
  return `${n(Math.floor(s / 86400))} দিন আগে`;
};

export const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const shuffle = (arr, r = Math.random) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
export const level = xp => Math.floor(xp / 500) + 1;
export const masteryColor = m => (m == null ? 'var(--ink2)' : m >= 75 ? 'var(--ok)' : m >= 55 ? 'var(--sun)' : 'var(--coral)');
export const masteryWord = m => (m >= 75 ? 'শক্তিশালী' : m >= 55 ? 'চলনসই' : 'দুর্বল');
export const KEYS = ['ক', 'খ', 'গ', 'ঘ'];
