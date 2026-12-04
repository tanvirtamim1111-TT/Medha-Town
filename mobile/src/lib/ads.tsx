import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import { colors, radius, space } from '@/theme';

import { bnDigits } from './bn';

// "বিজ্ঞাপন দেখে প্রশ্ন করো"।
// এখন নমুনা বিজ্ঞাপন দেখায়, কারণ Google AdMob Expo Go-তে চলে না।
// ধাপ ৫-এ এখানে AdMob-এর rewarded বিজ্ঞাপন বসবে, শিশুদের নিয়ম মেনে
// (Families-অনুমোদিত, ব্যক্তিগত তথ্য ছাড়া)। বাকি অ্যাপ বদলাতে হবে না।

const DEMO_SECONDS = 5;

type AdsApi = {
  /** পুরো বিজ্ঞাপন দেখলে true, মাঝপথে বন্ধ করলে false */
  showRewarded: () => Promise<boolean>;
};

const AdsContext = createContext<AdsApi | null>(null);

export function AdsProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [left, setLeft] = useState(DEMO_SECONDS);
  const resolver = useRef<((watched: boolean) => void) | null>(null);

  const finish = useCallback((watched: boolean) => {
    setOpen(false);
    resolver.current?.(watched);
    resolver.current = null;
  }, []);

  const showRewarded = useCallback(() => {
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
      setLeft(DEMO_SECONDS);
      setOpen(true);
    });
  }, []);

  useEffect(() => {
    if (!open || left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [open, left]);

  return (
    <AdsContext.Provider value={{ showRewarded }}>
      {children}
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => finish(false)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet} accessibilityViewIsModal>
            <View style={styles.top}>
              <T variant="caption" color={colors.inkMuted}>
                বিজ্ঞাপন
              </T>
              <T variant="caption" color={colors.inkMuted}>
                {left > 0 ? `${bnDigits(left)} সেকেন্ড` : 'শেষ'}
              </T>
            </View>
            <View style={styles.adBox}>
              <Icon name="screen" size={34} color={colors.inkMuted} />
              <T variant="label" align="center">
                নমুনা বিজ্ঞাপন
              </T>
              <T variant="small" color={colors.inkMuted} align="center">
                আসল অ্যাপে এখানে Google-এর একটা ছোট বিজ্ঞাপন দেখাবে। শেষ হলে প্রশ্নটা মেধা স্যারের কাছে যাবে।
              </T>
            </View>
            <Button
              label={left > 0 ? 'একটু অপেক্ষা করো' : 'প্রশ্ন পাঠাও'}
              iconAfter={left > 0 ? undefined : 'send'}
              disabled={left > 0}
              onPress={() => finish(true)}
            />
            <Button label="বাদ দাও" variant="ghost" compact onPress={() => finish(false)} />
          </View>
        </View>
      </Modal>
    </AdsContext.Provider>
  );
}

export function useAds(): AdsApi {
  const ctx = useContext(AdsContext);
  if (!ctx) throw new Error('useAds must be used inside AdsProvider');
  return ctx;
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(18,38,28,0.55)', justifyContent: 'center', padding: space.xl },
  sheet: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: space.xl,
    gap: space.md,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  adBox: {
    minHeight: 190,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    padding: space.xl,
  },
});
