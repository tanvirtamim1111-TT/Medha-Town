import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState as RNAppState } from 'react-native';

import { applyServerBundle } from '@/content';
import { loadCachedContent, refreshContent } from '@/content/server';

import { isClassId, type ClassId, type GroupId } from './classes';
import { isLang, STRINGS, type Lang, type Strings } from './i18n';
import { DEFAULT_PREFS, parsePrefs, type Prefs } from './prefs';
import { consumeQuestion, currentQuota, dayKey, refundQuestion, remainingQuestions, type QuotaState } from './quota';
import { applyAnswer, parseReview, type ReviewItem } from './review';
import { pruneUsage } from './week';

// শিক্ষার্থীর তথ্য আপাতত শুধু ফোনেই থাকে। Supabase যুক্ত হলে (ধাপ ৩) সার্ভারে যাবে।

export type Profile = {
  name: string;
  classId: ClassId;
  group: GroupId | null;
};

export type TestRecord = { chapterId: string; right: number; total: number; day: string };

type Saved = {
  /** অ্যাপের ভাষা; বের হলেও থেকে যায় */
  lang: Lang;
  profile: Profile | null;
  prefs: Prefs;
  premium: boolean;
  quota: QuotaState | null;
  lastChapterId: string | null;
  /** কোন অধ্যায় শেষ কবে খোলা হয়েছে (YYYY-MM-DD) */
  seenOn: Record<string, string>;
  review: ReviewItem[];
  tests: TestRecord[];
  /** দিনে কত মিনিট অ্যাপ খোলা ছিল */
  usage: Record<string, number>;
  /** ছোটদের অংশ: কোন পাঠের কত নম্বর কার্ডে আছে */
  kidPos: Record<string, number>;
  /** ছোটদের অংশে শেষ খোলা পাঠ */
  lastDeckId: string | null;
  /** ছোটদের পাঠে পাওয়া তারা (পাঠ শেষ করলে ১, খেলায় ৩ পর্যন্ত); প্রতিটা পাঠের সেরাটা থাকে */
  stars: Record<string, number>;
  /** অভিভাবকের তালার ৪ অঙ্কের পিন; বাচ্চারা যেন ভুলে সব মুছে না ফেলে */
  pin: string | null;
};

const STORAGE_KEY = 'medha-town/v1';
const EMPTY: Saved = {
  lang: 'en',
  profile: null,
  prefs: DEFAULT_PREFS,
  premium: false,
  quota: null,
  lastChapterId: null,
  seenOn: {},
  review: [],
  tests: [],
  usage: {},
  kidPos: {},
  lastDeckId: null,
  stars: {},
  pin: null,
};

type AppState = Saved & {
  ready: boolean;
  /** এখনকার সময়, প্রতি মিনিটে বদলায় */
  now: Date;
  /** আজ আর কয়টা AI প্রশ্ন করা যাবে */
  remaining: number;
  /** যেসব অধ্যায় খোলা হয়েছে */
  seen: string[];
  setLang: (lang: Lang) => void;
  saveProfile: (profile: Profile, prefs?: Prefs) => void;
  savePrefs: (prefs: Prefs) => void;
  /** একটা প্রশ্ন খরচ করে; সীমা শেষ হলে false */
  spendQuestion: () => boolean;
  refund: () => void;
  setLastChapter: (chapterId: string) => void;
  /** পড়া ধরার একটা উত্তর: ভুল হলে "আবার দেখা দরকার" তালিকায় ওঠে */
  recordAnswer: (qaId: string, right: boolean) => void;
  recordTest: (record: Omit<TestRecord, 'day'>) => void;
  /** পাঠের কার্ড বদলায়, আর এটাকে শেষ খোলা পাঠ ধরে */
  setKidPos: (deckId: string, index: number) => void;
  /** পাঠের তারা: আগের চেয়ে বেশি হলে তবেই বদলায় */
  addStars: (deckId: string, stars: number) => void;
  setPin: (pin: string | null) => void;
  resetAll: () => Promise<void>;
  /** অন্য পাতা থেকে প্রশ্ন পাঠানোর জন্য (যেমন "বুঝিনি" বোতাম) */
  draft: string | null;
  setDraft: (text: string | null) => void;
};

const AppContext = createContext<AppState | null>(null);

function parseSaved(raw: string | null): Saved {
  if (!raw) return EMPTY;
  try {
    const data = JSON.parse(raw) as Partial<Saved> & { seen?: unknown };
    const p = data.profile;
    const profile =
      p && typeof p.name === 'string' && isClassId(p.classId) ? { name: p.name, classId: p.classId, group: p.group ?? null } : null;
    const seenOn: Record<string, string> = {};
    if (data.seenOn && typeof data.seenOn === 'object') {
      for (const [k, v] of Object.entries(data.seenOn)) if (typeof v === 'string') seenOn[k] = v;
    }
    // আগের সংস্করণে শুধু তালিকা ছিল, তারিখ ছিল না
    if (Array.isArray(data.seen)) for (const id of data.seen) if (typeof id === 'string' && !seenOn[id]) seenOn[id] = '';
    const usage: Record<string, number> = {};
    if (data.usage && typeof data.usage === 'object') {
      for (const [k, v] of Object.entries(data.usage)) if (typeof v === 'number') usage[k] = v;
    }
    const kidPos: Record<string, number> = {};
    if (data.kidPos && typeof data.kidPos === 'object') {
      for (const [k, v] of Object.entries(data.kidPos)) if (typeof v === 'number' && v >= 0) kidPos[k] = Math.floor(v);
    }
    return {
      lang: isLang(data.lang) ? data.lang : 'en',
      profile,
      prefs: parsePrefs(data.prefs),
      premium: data.premium === true,
      quota: data.quota && typeof data.quota.day === 'string' ? data.quota : null,
      lastChapterId: typeof data.lastChapterId === 'string' ? data.lastChapterId : null,
      seenOn,
      review: parseReview(data.review),
      tests: Array.isArray(data.tests)
        ? data.tests.filter((t): t is TestRecord => !!t && typeof t.chapterId === 'string' && typeof t.day === 'string')
        : [],
      usage,
      kidPos,
      lastDeckId: typeof data.lastDeckId === 'string' ? data.lastDeckId : null,
      stars: parseStars(data.stars),
      pin: typeof data.pin === 'string' && /^\d{4}$/.test(data.pin) ? data.pin : null,
    };
  } catch {
    return EMPTY;
  }
}

function parseStars(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) if (typeof v === 'number' && v > 0) out[k] = Math.min(3, Math.floor(v));
  }
  return out;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved>(EMPTY);
  // সবশেষ অবস্থা, যাতে পরপর দুইবার চাপলেও পুরোনো হিসাব না ধরে
  const savedRef = useRef<Saved>(EMPTY);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  // দিন বদলালে হিসাব নতুন করে দেখাতে প্রতি মিনিটে সময় হালনাগাদ
  const [now, setNow] = useState(() => new Date());

  const commit = useCallback((next: Saved) => {
    savedRef.current = next;
    setSaved(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {
      // জমা না হলেও অ্যাপ চলবে; পরের বার আবার চেষ্টা হবে
    });
  }, []);

  useEffect(() => {
    // নিজের তথ্য আর প্যানেলের কন্টেন্টের শেষ কপি, দুটোই পাতা আঁকার আগে
    Promise.all([AsyncStorage.getItem(STORAGE_KEY), loadCachedContent()])
      .then(([raw, bundle]) => {
        if (bundle) applyServerBundle(bundle);
        const data = parseSaved(raw);
        savedRef.current = data;
        setSaved(data);
      })
      .catch(() => undefined)
      .finally(() => {
        setReady(true);
        // নতুন কপি পেছনে নামে, দেখায় পরের বার খুললে
        void refreshContent();
      });
    const appState = RNAppState.addEventListener('change', (state) => {
      if (state === 'active') void refreshContent();
    });
    const timer = setInterval(() => {
      const t = new Date();
      setNow(t);
      // অ্যাপ সামনে খোলা থাকলে প্রতি মিনিটে পড়ার সময় এক মিনিট বাড়ে
      const cur = savedRef.current;
      if (cur.profile && RNAppState.currentState === 'active') {
        const day = dayKey(t);
        commit({ ...cur, usage: pruneUsage({ ...cur.usage, [day]: (cur.usage[day] ?? 0) + 1 }, t) });
      }
    }, 60_000);
    return () => {
      clearInterval(timer);
      appState.remove();
    };
  }, [commit]);

  const setLang = useCallback((lang: Lang) => commit({ ...savedRef.current, lang }), [commit]);

  const saveProfile = useCallback(
    (profile: Profile, prefs?: Prefs) => commit({ ...savedRef.current, profile, prefs: prefs ?? savedRef.current.prefs }),
    [commit],
  );

  const savePrefs = useCallback((prefs: Prefs) => commit({ ...savedRef.current, prefs }), [commit]);

  const spendQuestion = useCallback(() => {
    const cur = savedRef.current;
    const result = consumeQuestion(cur.quota, new Date(), cur.premium);
    commit({ ...cur, quota: result.state });
    return result.ok;
  }, [commit]);

  const refund = useCallback(() => {
    const cur = savedRef.current;
    commit({ ...cur, quota: refundQuestion(cur.quota, new Date()) });
  }, [commit]);

  const setLastChapter = useCallback(
    (chapterId: string) => {
      const cur = savedRef.current;
      const today = dayKey(new Date());
      if (cur.lastChapterId === chapterId && cur.seenOn[chapterId] === today) return;
      commit({ ...cur, lastChapterId: chapterId, seenOn: { ...cur.seenOn, [chapterId]: today } });
    },
    [commit],
  );

  const recordAnswer = useCallback(
    (qaId: string, right: boolean) => {
      const cur = savedRef.current;
      commit({ ...cur, review: applyAnswer(cur.review, qaId, right, dayKey(new Date())) });
    },
    [commit],
  );

  const recordTest = useCallback(
    (record: Omit<TestRecord, 'day'>) => {
      const cur = savedRef.current;
      commit({ ...cur, tests: [...cur.tests, { ...record, day: dayKey(new Date()) }].slice(-200) });
    },
    [commit],
  );

  const setKidPos = useCallback(
    (deckId: string, index: number) => {
      const cur = savedRef.current;
      if (cur.kidPos[deckId] === index && cur.lastDeckId === deckId) return;
      commit({ ...cur, kidPos: { ...cur.kidPos, [deckId]: index }, lastDeckId: deckId });
    },
    [commit],
  );

  const addStars = useCallback(
    (deckId: string, stars: number) => {
      const cur = savedRef.current;
      const n = Math.max(0, Math.min(3, Math.floor(stars)));
      if ((cur.stars[deckId] ?? 0) >= n) return;
      commit({ ...cur, stars: { ...cur.stars, [deckId]: n } });
    },
    [commit],
  );

  const setPin = useCallback((pin: string | null) => commit({ ...savedRef.current, pin }), [commit]);

  const resetAll = useCallback(async () => {
    // ভাষা ছাড়া সব মুছে যায়
    commit({ ...EMPTY, lang: savedRef.current.lang });
  }, [commit]);

  const value = useMemo<AppState>(
    () => ({
      ...saved,
      quota: currentQuota(saved.quota, now),
      remaining: remainingQuestions(saved.quota, now, saved.premium),
      seen: Object.keys(saved.seenOn),
      ready,
      now,
      setLang,
      saveProfile,
      savePrefs,
      spendQuestion,
      refund,
      setLastChapter,
      recordAnswer,
      recordTest,
      setKidPos,
      addStars,
      setPin,
      resetAll,
      draft,
      setDraft,
    }),
    [
      saved,
      now,
      ready,
      setLang,
      saveProfile,
      savePrefs,
      spendQuestion,
      refund,
      setLastChapter,
      recordAnswer,
      recordTest,
      setKidPos,
      addStars,
      setPin,
      resetAll,
      draft,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

/** প্রোফাইল ছাড়া যে পাতা খোলে না, সেখানে ব্যবহারের জন্য */
export function useProfile(): Profile {
  const { profile } = useApp();
  if (!profile) throw new Error('Profile required');
  return profile;
}

/** এখনকার ভাষার লেখা */
export function useStrings(): { s: Strings; lang: Lang } {
  const { lang } = useApp();
  return { s: STRINGS[lang], lang };
}
