import { StyleSheet } from 'react-native';

import { isKidsClass } from '@/lib/classes';
import { useApp } from '@/lib/store';

import { THEMES, type Theme } from './index';

/** শ্রেণি দেখে চেহারা: নার্সারি থেকে চতুর্থ উজ্জ্বল, বাকিরা শান্ত সবুজ। প্রোফাইল না থাকলে শান্ত। */
export function useTheme(): Theme {
  const { profile } = useApp();
  return profile && isKidsClass(profile.classId) ? THEMES.play : THEMES.calm;
}

type Styles = Parameters<typeof StyleSheet.create>[0];

/** দুই চেহারার জন্য আলাদা StyleSheet, একবার বানিয়ে রাখা হয় */
export function themed<S extends Styles>(make: (t: Theme) => S & Styles): () => Readonly<S> {
  const cache: Partial<Record<Theme['look'], Readonly<S>>> = {};
  return function useStyles() {
    const t = useTheme();
    return (cache[t.look] ??= StyleSheet.create(make(t)));
  };
}
