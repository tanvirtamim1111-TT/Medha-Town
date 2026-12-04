import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { FieldLabel, Segmented, StepHeader } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { SPEED_LABELS, TEACHERS, TERMS_LABELS, type Speed, type TeacherId, type Terms } from '@/lib/prefs';
import { useApp } from '@/lib/store';
import { colors, fonts, radius, space } from '@/theme';

import { useSetup } from './_layout';

const SPEEDS = (Object.keys(SPEED_LABELS) as Speed[]).map((id) => ({ id, label: SPEED_LABELS[id] }));
const TERMS = (Object.keys(TERMS_LABELS) as Terms[]).map((id) => ({ id, label: TERMS_LABELS[id] }));

export default function Teacher() {
  const { profile, savePrefs } = useApp();
  const { setup, updatePrefs, totalSteps, finished } = useSetup();
  const editing = useLocalSearchParams<{ edit?: string }>().edit === '1' && !!profile;
  if (profile && !editing && !finished) return <Redirect href="/" />;
  const p = setup.prefs;

  function next() {
    if (editing) {
      savePrefs(p);
      router.back();
    } else {
      router.push('/start/intro');
    }
  }

  return (
    <Screen
      edges={['top', 'bottom']}
      top={
        editing ? (
          <TopBar />
        ) : (
          <View style={{ paddingHorizontal: space.page }}>
            <StepHeader step={3} total={totalSteps} />
          </View>
        )
      }
      footer={<Button label={editing ? 'সেভ করো' : 'পরের ধাপ'} onPress={next} />}>
      <View style={{ gap: 6, marginTop: editing ? 0 : 22 }}>
        <T variant="h1" style={{ fontSize: 30, lineHeight: 40 }}>
          কে পড়াবে তোমাকে?
        </T>
        <T variant="sub" color={colors.ink2}>
          দুজন একইভাবে পড়ান। পরে বদলানো যাবে।
        </T>
      </View>

      <View style={styles.pair} accessibilityRole="radiogroup">
        {(Object.keys(TEACHERS) as TeacherId[]).map((id) => {
          const t = TEACHERS[id];
          const on = p.teacher === id;
          return (
            <Pressable
              key={id}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={t.name}
              onPress={() => updatePrefs({ teacher: id })}
              style={[styles.card, on ? styles.cardOn : null]}>
              <View style={styles.face}>
                <T color={colors.onDeep} style={styles.faceText}>
                  {t.initial}
                </T>
              </View>
              <T variant="h2" style={{ fontSize: 20 }}>
                {t.name}
              </T>
              <T variant="small" color={colors.ink2}>
                {t.voice}
              </T>
              {on ? (
                <View style={styles.tick}>
                  <Icon name="check" size={15} color={colors.white} strokeWidth={2.6} />
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <View style={{ gap: space.sm, marginTop: 24 }}>
        <FieldLabel>কথা বলার গতি</FieldLabel>
        <Segmented options={SPEEDS} value={p.speed} onChange={(speed) => updatePrefs({ speed })} />
      </View>

      <View style={{ gap: space.sm, marginTop: 20 }}>
        <FieldLabel>পরিভাষা</FieldLabel>
        <Segmented options={TERMS} value={p.terms} onChange={(terms) => updatePrefs({ terms })} />
        <T variant="small" color={colors.ink2}>
          {p.terms === 'both'
            ? 'যেমন: অতিভুজ (hypotenuse), সালোকসংশ্লেষণ (photosynthesis)'
            : 'যেমন: অতিভুজ, সালোকসংশ্লেষণ'}
        </T>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', gap: space.md, marginTop: 22 },
  card: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingTop: 20,
    paddingBottom: 16,
    paddingHorizontal: 12,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  cardOn: { borderWidth: 2, borderColor: colors.primary, backgroundColor: '#F3FAF6' },
  face: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.deep,
    borderBottomWidth: 5,
    borderBottomColor: colors.deepEdge,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  faceText: { fontFamily: fonts.heading, fontSize: 32, lineHeight: 46 },
  tick: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
