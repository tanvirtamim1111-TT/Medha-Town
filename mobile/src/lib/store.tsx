import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { isClassId, type ClassId, type GroupId } from './classes';
import { consumeQuestion, currentQuota, refundQuestion, remainingQuestions, type QuotaState } from './quota';

// শিক্ষার্থীর তথ্য আপাতত শুধু ফোনেই থাকে। Supabase যুক্ত হলে (ধাপ ৩) সার্ভারে যাবে।

export type Profile = {
  name: string;
  classId: ClassId;
  group: GroupId | null;
};

type Saved = {
  profile: Profile | null;
  premium: boolean;
  quota: QuotaState | null;
  lastChapterId: string | null;
  /** যেসব অধ্যায় খোলা হয়েছে */
  seen: string[];
};

const STORAGE_KEY = 'medha-town/v1';
const EMPTY: Saved = { profile: null, premium: false, quota: null, lastChapterId: null, seen: [] };

type AppState = Saved & {
  ready: boolean;
  /** এখনকার সময়, প্রতি মিনিটে বদলায় */
  now: Date;
  /** আজ আর কয়টা AI প্রশ্ন করা যাবে */
  remaining: number;
  saveProfile: (profile: Profile) => void;
  /** একটা প্রশ্ন খরচ করে; সীমা শেষ হলে false */
  spendQuestion: () => boolean;
  refund: () => void;
  setLastChapter: (chapterId: string) => void;
  resetAll: () => Promise<void>;
  /** অন্য পাতা থেকে প্রশ্ন পাঠানোর জন্য (যেমন "বুঝিনি" বোতাম) */
  draft: string | null;
  setDraft: (text: string | null) => void;
};

const AppContext = createContext<AppState | null>(null);

function parseSaved(raw: string | null): Saved {
  if (!raw) return EMPTY;
  try {
    const data = JSON.parse(raw) as Partial<Saved>;
    const p = data.profile;
    const profile =
      p && typeof p.name === 'string' && isClassId(p.classId)
        ? { name: p.name, classId: p.classId, group: p.group ?? null }
        : null;
    return {
      profile,
      premium: data.premium === true,
      quota: data.quota && typeof data.quota.day === 'string' ? data.quota : null,
      lastChapterId: typeof data.lastChapterId === 'string' ? data.lastChapterId : null,
      seen: Array.isArray(data.seen) ? data.seen.filter((x): x is string => typeof x === 'string') : [],
    };
  } catch {
    return EMPTY;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved>(EMPTY);
  // সবশেষ অবস্থা, যাতে পরপর দুইবার চাপলেও পুরোনো হিসাব না ধরে
  const savedRef = useRef<Saved>(EMPTY);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  // দিন বদলালে হিসাব নতুন করে দেখাতে প্রতি মিনিটে সময় হালনাগাদ
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        const data = parseSaved(raw);
        savedRef.current = data;
        setSaved(data);
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const commit = useCallback((next: Saved) => {
    savedRef.current = next;
    setSaved(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {
      // জমা না হলেও অ্যাপ চলবে; পরের বার আবার চেষ্টা হবে
    });
  }, []);

  const saveProfile = useCallback(
    (profile: Profile) => commit({ ...savedRef.current, profile }),
    [commit],
  );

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
      if (cur.lastChapterId === chapterId) return;
      const seen = cur.seen.includes(chapterId) ? cur.seen : [...cur.seen, chapterId].slice(-1000);
      commit({ ...cur, lastChapterId: chapterId, seen });
    },
    [commit],
  );

  const resetAll = useCallback(async () => {
    savedRef.current = EMPTY;
    setSaved(EMPTY);
    await AsyncStorage.removeItem(STORAGE_KEY).catch(() => undefined);
  }, []);

  const value = useMemo<AppState>(
    () => ({
      ...saved,
      quota: currentQuota(saved.quota, now),
      remaining: remainingQuestions(saved.quota, now, saved.premium),
      ready,
      now,
      saveProfile,
      spendQuestion,
      refund,
      setLastChapter,
      resetAll,
      draft,
      setDraft,
    }),
    [saved, now, ready, saveProfile, spendQuestion, refund, setLastChapter, resetAll, draft],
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
