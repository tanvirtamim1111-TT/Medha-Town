import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Chips, Field, FieldLabel, Segmented, StepHeader } from '@/components/bits';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { CLASS_IDS, GROUP_IDS, isKidsClass, needsGroup } from '@/lib/classes';
import { useApp, useStrings } from '@/lib/store';
import { space } from '@/theme';
import { useTheme } from '@/theme/useTheme';

import { useSetup } from './_layout';

export default function Student() {
  const { colors } = useTheme();
  const { profile, saveProfile } = useApp();
  const { s } = useStrings();
  const classOptions = CLASS_IDS.map((id) => ({ id, label: s.classShort[id] }));
  const groupOptions = GROUP_IDS.map((id) => ({ id, label: s.groups[id] }));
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
      router.replace('/home');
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
      footer={<Button label={editing ? s.save : kids ? s.start : s.next} disabled={!ok} onPress={next} />}>
      <View style={{ gap: 6, marginTop: editing ? 0 : 18 }}>
        <T variant="h1" style={{ fontSize: 30, lineHeight: 40 }}>
          {editing ? s.student.edit : parent ? s.student.titleParent : s.student.title}
        </T>
        <T variant="sub" color={colors.ink2}>
          {s.student.sub}
        </T>
      </View>

      <View style={{ gap: 20, marginTop: space.xl }}>
        <Field
          label={parent ? s.student.nameParent : s.student.name}
          placeholder={s.student.placeholder}
          value={name}
          onChangeText={(t) => update({ name: t })}
          autoCapitalize="words"
          returnKeyType="done"
          maxLength={40}
        />

        <View style={{ gap: space.sm }}>
          <FieldLabel>{s.student.cls}</FieldLabel>
          <Chips options={classOptions} value={classId} onChange={(c) => update({ classId: c })} />
        </View>

        {classId && needsGroup(classId) ? (
          <View style={{ gap: space.sm }}>
            <FieldLabel>{s.student.group}</FieldLabel>
            <Segmented options={groupOptions} value={group} onChange={(g) => update({ group: g })} />
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
