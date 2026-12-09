import { useCallback, useState, type ReactNode } from 'react';
import { Modal, Pressable, View } from 'react-native';

import { useApp, useStrings } from '@/lib/store';
import { fonts } from '@/theme';
import { themed, useTheme } from '@/theme/useTheme';

import { Button } from './Button';
import { Icon } from './Icon';
import { T } from './Text';

// অভিভাবকের তালা: ৪ অঙ্কের পিন। পিন ভুলে গেলে গুণের একটা প্রশ্নের উত্তর দিয়ে তালা খোলা যায়
// (বড়রা পারে, ছোটরা সাধারণত পারে না)।

type Mode =
  | { kind: 'check'; then: () => void }
  | { kind: 'set'; mismatch?: boolean }
  | { kind: 'confirm'; first: string }
  | { kind: 'forgot'; a: number; b: number; then: () => void };

function question(then: () => void): Mode {
  return { kind: 'forgot', a: 12 + Math.floor(Math.random() * 13), b: 3 + Math.floor(Math.random() * 6), then };
}

/**
 * gate(কাজ): পিন থাকলে আগে পিন চায়, না থাকলে সাথে সাথে কাজটা করে।
 * setUp(): নতুন পিন বসায়। unlock(): পিন চেয়ে তালা বন্ধ করে।
 * element-টা পাতার কোথাও বসাতে হবে।
 */
export function usePinGate() {
  const { pin, setPin } = useApp();
  const [mode, setMode] = useState<Mode | null>(null);
  const gate = useCallback((then: () => void) => (pin ? setMode({ kind: 'check', then }) : then()), [pin]);
  const setUp = useCallback(() => setMode({ kind: 'set' }), []);
  const unlock = useCallback(() => gate(() => setPin(null)), [gate, setPin]);
  const element = mode ? <PinModal key={mode.kind} mode={mode} setMode={setMode} /> : null;
  return { locked: !!pin, gate, setUp, unlock, element };
}

function PinModal({ mode, setMode }: { mode: Mode; setMode: (m: Mode | null) => void }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { pin, setPin } = useApp();
  const { s } = useStrings();
  const [digits, setDigits] = useState('');
  const [error, setError] = useState<string | null>(null);
  const forgot = mode.kind === 'forgot';
  const max = forgot ? 3 : 4;

  const close = () => setMode(null);

  function done(value: string) {
    if (mode.kind === 'check') {
      if (value === pin) {
        close();
        mode.then();
      } else {
        setDigits('');
        setError(s.pin.wrong);
      }
    } else if (mode.kind === 'set') {
      setMode({ kind: 'confirm', first: value });
    } else if (mode.kind === 'confirm') {
      if (value === mode.first) {
        setPin(value);
        close();
      } else {
        setMode({ kind: 'set', mismatch: true });
      }
    }
  }

  function press(key: string) {
    setError(null);
    if (key === 'del') return setDigits((x) => x.slice(0, -1));
    if (digits.length >= max) return;
    const next = digits + key;
    setDigits(next);
    if (!forgot && next.length === 4) setTimeout(() => done(next), 120);
  }

  function answer() {
    if (mode.kind !== 'forgot') return;
    if (Number(digits) === mode.a * mode.b) {
      setPin(null);
      close();
      mode.then();
    } else {
      setDigits('');
      setError(s.pin.wrongAnswer);
      setMode(question(mode.then));
    }
  }

  const title =
    mode.kind === 'check'
      ? s.pin.enter
      : mode.kind === 'set'
        ? s.pin.choose
        : mode.kind === 'confirm'
          ? s.pin.again
          : s.pin.question(mode.a, mode.b);
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', forgot || mode.kind !== 'check' ? '' : 'forgot', '0', 'del'];

  return (
    <Modal transparent animationType="fade" visible onRequestClose={close}>
      <View style={styles.dim}>
        <View style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.lock}>
            <Icon name="lock" size={26} color={colors.primary} />
          </View>
          <T variant="h3" align="center">
            {title}
          </T>
          {mode.kind === 'set' ? (
            <T variant="small" color={colors.ink2} align="center">
              {s.pin.note}
            </T>
          ) : null}

          {forgot ? (
            <View style={styles.answer}>
              <T style={styles.answerText}>{digits || ' '}</T>
            </View>
          ) : (
            <View style={styles.dots} accessibilityLabel={`${digits.length} / 4`}>
              {[0, 1, 2, 3].map((i) => (
                <View key={i} style={[styles.dot, i < digits.length ? styles.dotOn : null]} />
              ))}
            </View>
          )}
          <T variant="small" color={colors.danger} align="center" style={{ minHeight: 20 }}>
            {error ?? (mode.kind === 'set' && mode.mismatch ? s.pin.mismatch : '')}
          </T>

          <View style={styles.pad}>
            {keys.map((k, i) => (
              <Key key={i} k={k} onPress={() => (k === 'forgot' && mode.kind === 'check' ? setMode(question(mode.then)) : press(k))}>
                {k === 'del' ? (
                  <Icon name="back" size={24} color={colors.ink} />
                ) : k === 'forgot' ? (
                  <T variant="caption" color={colors.primary} align="center">
                    {s.pin.forgot}
                  </T>
                ) : (
                  <T style={styles.keyText}>{s.num(Number(k))}</T>
                )}
              </Key>
            ))}
          </View>

          <View style={styles.actions}>
            <Button label={s.pin.cancel} variant="outline" small style={{ flex: 1 }} onPress={close} />
            {forgot ? <Button label={s.pin.ok} small style={{ flex: 1 }} disabled={!digits} onPress={answer} /> : null}
          </View>
        </View>
      </View>
    </Modal>
  );
}

function Key({ k, onPress, children }: { k: string; onPress: () => void; children: ReactNode }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { s } = useStrings();
  if (!k) return <View style={styles.key} />;
  const label = k === 'del' ? s.pin.delete : k === 'forgot' ? s.pin.forgot : k;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.key,
        k.length === 1 ? styles.keyDigit : null,
        pressed ? { backgroundColor: colors.mintStrong } : null,
      ]}>
      {children}
    </Pressable>
  );
}

const useStyles = themed(({ colors, card, look }) => ({
  dim: { flex: 1, backgroundColor: 'rgba(10,20,15,0.55)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  sheet: { ...card, width: '100%', maxWidth: 360, padding: 20, gap: 10, alignItems: 'stretch' },
  lock: {
    alignSelf: 'center',
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 8 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: look === 'play' ? colors.outline : colors.primary },
  dotOn: { backgroundColor: look === 'play' ? colors.outline : colors.primary },
  answer: {
    alignSelf: 'center',
    minWidth: 120,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  answerText: { fontFamily: fonts.headingBold, fontSize: 26, lineHeight: 34, color: colors.ink },
  pad: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  key: { width: '31%', height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  keyDigit: { backgroundColor: colors.mint },
  keyText: { fontFamily: fonts.heading, fontSize: 24, lineHeight: 32, color: colors.ink },
  actions: { flexDirection: 'row', gap: 10, marginTop: 6 },
}));
