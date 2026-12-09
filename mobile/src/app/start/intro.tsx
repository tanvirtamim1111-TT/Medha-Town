import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { DeepCard, FieldLabel, MultiPills, Segmented, SirBadge, StepHeader } from '@/components/bits';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { subjectsFor } from '@/content';
import { subjectName } from '@/lib/i18n';
import { DAILY_MINUTES, type Slot } from '@/lib/prefs';
import { useApp, useStrings } from '@/lib/store';
import { fonts, space } from '@/theme';
import { useTheme } from '@/theme/useTheme';

import { useSetup } from './_layout';

const SLOT_IDS: Slot[] = ['morning', 'afternoon', 'evening', 'night'];

export default function Intro() {
  const { colors } = useTheme();
  const { profile, savePrefs } = useApp();
  const { s, lang } = useStrings();
  const { setup, updatePrefs, totalSteps, finish, finished } = useSetup();
  // প্রোফাইল থেকে "পড়ার লক্ষ্য আর সময়" বদলাতে এলে
  const editing = useLocalSearchParams<{ edit?: string }>().edit === '1' && !!profile;
  if (profile && !finished && !editing) return <Redirect href="/" />;
  if (!setup.classId) return <Redirect href="/start/student" />;

  const p = setup.prefs;
  const teacher = s.teachers[p.teacher];
  const firstName = setup.name.trim().split(' ')[0];
  const subjects = subjectsFor(setup.classId, setup.group).map((sub) => ({ id: sub.id, label: subjectName(sub, lang) }));

  return (
    <Screen
      edges={['top', 'bottom']}
      top={
        editing ? (
          <TopBar />
        ) : (
          <View style={{ paddingHorizontal: space.page }}>
            <StepHeader step={4} total={totalSteps} />
          </View>
        )
      }
      footer={
        editing ? (
          <Button
            label={s.save}
            onPress={() => {
              savePrefs(p);
              router.back();
            }}
          />
        ) : (
          <Button
            label={s.intro.go}
            onPress={() => {
              finish();
              router.replace('/home');
            }}
          />
        )
      }>
      {editing ? (
        <T variant="h1" style={{ fontSize: 28, lineHeight: 38 }}>
          {s.me.goal}
        </T>
      ) : (
        <DeepCard style={{ marginTop: 18, gap: 10, borderRadius: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <SirBadge size={34} light letter={teacher.initial} />
            <T variant="label" color={colors.onDeepMuted}>
              {teacher.name}
            </T>
          </View>
          <T color={colors.onDeep} style={{ fontFamily: fonts.heading, fontSize: 20, lineHeight: 30 }}>
            {s.intro.hello(firstName)}
          </T>
        </DeepCard>
      )}

      <View style={{ gap: space.sm, marginTop: 22 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <FieldLabel>{s.intro.hard}</FieldLabel>
          <T variant="small" color={colors.ink2}>
            {s.intro.pickMany}
          </T>
        </View>
        <MultiPills options={subjects} value={p.hard} onChange={(hard) => updatePrefs({ hard })} />
      </View>

      <View style={{ gap: space.sm, marginTop: 20 }}>
        <FieldLabel>{s.intro.daily}</FieldLabel>
        <Segmented
          options={DAILY_MINUTES.map((m) => ({ id: String(m), label: s.daily[String(m)] }))}
          value={String(p.daily)}
          onChange={(id) => updatePrefs({ daily: Number(id) })}
        />
      </View>

      <View style={{ gap: space.sm, marginTop: 20 }}>
        <FieldLabel>{s.intro.slot}</FieldLabel>
        <Segmented options={SLOT_IDS.map((id) => ({ id, label: s.slots[id] }))} value={p.slot} onChange={(slot) => updatePrefs({ slot })} />
      </View>
    </Screen>
  );
}
