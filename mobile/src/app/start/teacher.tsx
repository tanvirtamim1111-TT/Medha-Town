import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/Button';
import { FieldLabel, Segmented, StepHeader } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import type { Speed, TeacherId, Terms } from '@/lib/prefs';
import { useApp, useStrings } from '@/lib/store';
import { fonts, radius, space } from '@/theme';
import { themed, useTheme } from '@/theme/useTheme';

import { useSetup } from './_layout';

const SPEED_IDS: Speed[] = ['slow', 'normal', 'fast'];
const TERM_IDS: Terms[] = ['bn', 'both'];
const TEACHER_IDS: TeacherId[] = ['sir', 'apa'];

export default function Teacher() {
  const { colors } = useTheme();
  const styles = useStyles();
  const { profile, savePrefs } = useApp();
  const { s } = useStrings();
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
      footer={<Button label={editing ? s.save : s.next} onPress={next} />}>
      <View style={{ gap: 6, marginTop: editing ? 0 : 22 }}>
        <T variant="h1" style={{ fontSize: 30, lineHeight: 40 }}>
          {s.teacher.title}
        </T>
        <T variant="sub" color={colors.ink2}>
          {s.teacher.sub}
        </T>
      </View>

      <View style={styles.pair} accessibilityRole="radiogroup">
        {TEACHER_IDS.map((id) => {
          const t = s.teachers[id];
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
        <FieldLabel>{s.teacher.speed}</FieldLabel>
        <Segmented options={SPEED_IDS.map((id) => ({ id, label: s.speeds[id] }))} value={p.speed} onChange={(speed) => updatePrefs({ speed })} />
      </View>

      <View style={{ gap: space.sm, marginTop: 20 }}>
        <FieldLabel>{s.teacher.terms}</FieldLabel>
        <Segmented options={TERM_IDS.map((id) => ({ id, label: s.terms[id] }))} value={p.terms} onChange={(terms) => updatePrefs({ terms })} />
        <T variant="small" color={colors.ink2}>
          {p.terms === 'both' ? s.teacher.hintBoth : s.teacher.hintBn}
        </T>
      </View>
    </Screen>
  );
}

const useStyles = themed(({ colors }) => ({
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
}));
