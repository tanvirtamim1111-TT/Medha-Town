import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import { colors, space } from '@/theme';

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
      <Modal visible={open} animationType="fade" onRequestClose={() => finish(false)}>
        <SafeAreaView style={styles.ad} accessibilityViewIsModal>
          <View style={styles.top}>
            <Pressable accessibilityRole="button" accessibilityLabel="বাতিল" hitSlop={10} onPress={() => finish(false)}>
              <Icon name="close" size={24} color={colors.white} />
            </Pressable>
            <View style={styles.timer}>
              {left > 0 ? (
                <T variant="footnote" color={colors.white}>
                  {bnDigits(left)}
                </T>
              ) : (
                <Icon name="check" size={16} color={colors.white} strokeWidth={2.4} />
              )}
            </View>
          </View>
          <View style={styles.body}>
            <T variant="caption" color="#9AA59F">
              বিজ্ঞাপন
            </T>
            <T variant="title" color={colors.white}>
              নমুনা বিজ্ঞাপন
            </T>
          </View>
          <View style={styles.bottom}>
            <Button
              label={left > 0 ? `${bnDigits(left)} সেকেন্ড` : 'প্রশ্ন পাঠাও'}
              variant="inverse"
              disabled={left > 0}
              onPress={() => finish(true)}
            />
          </View>
        </SafeAreaView>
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
  ad: { flex: 1, backgroundColor: '#0E1511' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: space.lg },
  timer: {
    minWidth: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xs },
  bottom: { padding: space.lg, width: '100%', maxWidth: 560, alignSelf: 'center' },
});
