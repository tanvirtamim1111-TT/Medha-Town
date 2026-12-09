import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import { space } from '@/theme';
import { themed, useTheme } from '@/theme/useTheme';

import { useStrings } from './store';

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
  const { colors } = useTheme();
  const styles = useStyles();
  const { s } = useStrings();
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
            <Pressable accessibilityRole="button" accessibilityLabel={s.ads.cancel} hitSlop={10} onPress={() => finish(false)}>
              <Icon name="close" size={24} color={colors.onDeep} />
            </Pressable>
            <View style={styles.timer}>
              {left > 0 ? (
                <T variant="label" color={colors.onDeep}>
                  {s.num(left)}
                </T>
              ) : (
                <Icon name="check" size={18} color={colors.onDeep} strokeWidth={2.4} />
              )}
            </View>
          </View>
          <View style={styles.body}>
            <T variant="small" color={colors.onDeepMuted}>
              {s.ads.ad}
            </T>
            <T variant="h2" color={colors.onDeep}>
              {s.ads.sample}
            </T>
          </View>
          <View style={styles.bottom}>
            <Button
              label={left > 0 ? s.ads.seconds(left) : s.ads.send}
              variant="light"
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

const useStyles = themed(({ colors }) => ({
  ad: { flex: 1, backgroundColor: colors.deep },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: space.lg },
  timer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.deepLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xs },
  bottom: { padding: space.lg, width: '100%', maxWidth: 560, alignSelf: 'center' },
}));
