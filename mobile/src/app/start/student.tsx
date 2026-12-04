import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Chips, Field, FieldLabel, Segmented, StepHeader } from '@/components/bits';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { CLASS_IDS, CLASS_SHORT, GROUP_IDS, GROUP_LABELS, isKidsClass, needsGroup } from '@/lib/classes';
import { useApp } from '@/lib/store';
import { colors, space } from '@/theme';

import { useSetup } from './_layout';

const CLASS_OPTIONS = CLASS_IDS.map((id) => ({ id, label: CLASS_SHORT[id] }));
const GROUP_OPTIONS = GROUP_IDS.map((id) => ({ id, label: GROUP_LABELS[id] }));

export default function Student() {
  const { profile, saveProfile } = useApp();
  const { setup, update, totalSteps, finish, finished } = useSetup();
  const editing = useLocalSearchParams<{ edit?: string }>().edit === '1' && !!profile;
  if (profile && !editing && !finished) return <Redirect href="/" />;

  const { name, classId, group } = setup;
  const parent = setup.prefs.role === 'parent';
  const groupMissing = classId !== null && needsGroup(classId) && !group;
  const ok = name.trim().length > 0 && classId !== null && !groupMissing;
  const kids = classId !== null && isKidsClass(classId);

  function next() {
    if (!ok || !classId) return;
    if (editing) {
      saveProfile({ name: name.trim(), classId, group: needsGroup(classId) ? group : null });
      router.back();
    } else if (kids) {
      finish();
      router.replace('/kids');
    } else {
      router.push('/start/teacher');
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
            <StepHeader step={2} total={totalSteps} />
          </View>
        )
      }
      footer={<Button label={editing ? 'সেভ করো' : kids ? 'শুরু করো' : 'পরের ধাপ'} disabled={!ok} onPress={next} />}>
      <View style={{ gap: 6, marginTop: editing ? 0 : 18 }}>
        <T variant="h1" style={{ fontSize: 30, lineHeight: 40 }}>
          {editing ? 'তথ্য বদলাও' : parent ? 'সন্তানের পরিচয়' : 'তোমার পরিচয়'}
        </T>
        <T variant="sub" color={colors.ink2}>
          শ্রেণি দেখে পাঠ্যবইগুলো আসবে। পরে বদলানো যাবে।
        </T>
      </View>

      <View style={{ gap: 20, marginTop: space.xl }}>
        <Field
          label={parent ? 'সন্তানের নাম' : 'নাম'}
          placeholder="যেমন: নুসরাত জাহান"
          value={name}
          onChangeText={(t) => update({ name: t })}
          autoCapitalize="words"
          returnKeyType="done"
          maxLength={40}
        />

        <View style={{ gap: space.sm }}>
          <FieldLabel>শ্রেণি</FieldLabel>
          <Chips options={CLASS_OPTIONS} value={classId} onChange={(c) => update({ classId: c })} />
        </View>

        {classId && needsGroup(classId) ? (
          <View style={{ gap: space.sm }}>
            <FieldLabel>বিভাগ</FieldLabel>
            <Segmented options={GROUP_OPTIONS} value={group} onChange={(g) => update({ group: g })} />
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
