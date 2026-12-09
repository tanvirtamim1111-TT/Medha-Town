import { Stack } from 'expo-router';
import { createContext, useContext, useRef, useState, type ReactNode } from 'react';

import { isKidsClass, needsGroup, type ClassId, type GroupId } from '@/lib/classes';
import { type Prefs } from '@/lib/prefs';
import { useApp } from '@/lib/store';
import { useTheme } from '@/theme/useTheme';

// অ্যাকাউন্ট খোলা: কে ব্যবহার করবে → পরিচয় → শিক্ষক → তিনটা প্রশ্ন।
// শেষ ধাপে একবারে সব জমা হয়।

type Setup = {
  name: string;
  classId: ClassId | null;
  group: GroupId | null;
  prefs: Prefs;
};

type SetupApi = {
  setup: Setup;
  update: (patch: Partial<Setup>) => void;
  updatePrefs: (patch: Partial<Prefs>) => void;
  /** শিশু হলে দুই ধাপ, নইলে চার */
  totalSteps: number;
  /** সব জমা করে পড়ার পাতায় যায় */
  finish: () => void;
  /** শেষ হয়ে গেছে, এখন আর আগের ধাপে ফেরানো চলবে না */
  finished: boolean;
};

const SetupContext = createContext<SetupApi | null>(null);

function SetupProvider({ children }: { children: ReactNode }) {
  const { profile, prefs, saveProfile } = useApp();
  const [setup, setSetup] = useState<Setup>(() => ({
    name: profile?.name ?? '',
    classId: profile?.classId ?? null,
    group: profile?.group ?? null,
    prefs,
  }));
  const finishedRef = useRef(false);

  const api: SetupApi = {
    setup,
    update: (patch) => setSetup((s) => ({ ...s, ...patch })),
    updatePrefs: (patch) => setSetup((s) => ({ ...s, prefs: { ...s.prefs, ...patch } })),
    totalSteps: setup.classId && isKidsClass(setup.classId) ? 2 : 4,
    finished: finishedRef.current,
    finish: () => {
      const { name, classId, group } = setup;
      if (!classId || !name.trim()) return;
      finishedRef.current = true;
      saveProfile({ name: name.trim(), classId, group: needsGroup(classId) ? group : null }, setup.prefs);
    },
  };
  return <SetupContext.Provider value={api}>{children}</SetupContext.Provider>;
}

export function useSetup(): SetupApi {
  const ctx = useContext(SetupContext);
  if (!ctx) throw new Error('useSetup must be used inside start/_layout');
  return ctx;
}

export default function StartLayout() {
  const { colors } = useTheme();
  return (
    <SetupProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.white } }} />
    </SetupProvider>
  );
}
