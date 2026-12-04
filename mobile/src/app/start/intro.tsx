import { Redirect, router } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { DeepCard, FieldLabel, MultiPills, Segmented, SirBadge, StepHeader } from '@/components/bits';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { subjectsFor } from '@/content';
import { DAILY_OPTIONS, SLOT_LABELS, TEACHERS, type Slot } from '@/lib/prefs';
import { useApp } from '@/lib/store';
import { colors, fonts, space } from '@/theme';

import { useSetup } from './_layout';

const SLOTS = (Object.keys(SLOT_LABELS) as Slot[]).map((id) => ({ id, label: SLOT_LABELS[id] }));

export default function Intro() {
  const { profile } = useApp();
  const { setup, updatePrefs, totalSteps, finish, finished } = useSetup();
  if (profile && !finished) return <Redirect href="/" />;
  if (!setup.classId) return <Redirect href="/start/student" />;

  const p = setup.prefs;
  const teacher = TEACHERS[p.teacher];
  const firstName = setup.name.trim().split(' ')[0];
  const subjects = subjectsFor(setup.classId, setup.group).map((s) => ({ id: s.id, label: s.name }));

  return (
    <Screen
      edges={['top', 'bottom']}
      top={
        <View style={{ paddingHorizontal: space.page }}>
          <StepHeader step={4} total={totalSteps} />
        </View>
      }
      footer={
        <Button
          label="পড়া শুরু করি"
          onPress={() => {
            finish();
            router.replace('/home');
          }}
        />
      }>
      <DeepCard style={{ marginTop: 18, gap: 10, borderRadius: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <SirBadge size={34} light letter={teacher.initial} />
          <T variant="label" color={colors.onDeepMuted}>
            {teacher.name}
          </T>
        </View>
        <T color={colors.onDeep} style={{ fontFamily: fonts.heading, fontSize: 20, lineHeight: 30 }}>
          {firstName}, পড়া শুরুর আগে তোমাকে একটু জেনে নিই। তিনটা প্রশ্ন।
        </T>
      </DeepCard>

      <View style={{ gap: space.sm, marginTop: 22 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <FieldLabel>কোন বিষয়গুলো কঠিন লাগে?</FieldLabel>
          <T variant="small" color={colors.ink2}>
            একাধিক বাছো
          </T>
        </View>
        <MultiPills options={subjects} value={p.hard} onChange={(hard) => updatePrefs({ hard })} />
      </View>

      <View style={{ gap: space.sm, marginTop: 20 }}>
        <FieldLabel>প্রতিদিন কতক্ষণ পড়তে পারবে?</FieldLabel>
        <Segmented
          options={DAILY_OPTIONS}
          value={String(p.daily)}
          onChange={(id) => updatePrefs({ daily: Number(id) })}
        />
      </View>

      <View style={{ gap: space.sm, marginTop: 20 }}>
        <FieldLabel>কখন পড়তে সুবিধা?</FieldLabel>
        <Segmented options={SLOTS} value={p.slot} onChange={(slot) => updatePrefs({ slot })} />
      </View>
    </Screen>
  );
}
