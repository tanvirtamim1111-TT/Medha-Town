import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { ChoiceGrid, Field, LargeTitle, SectionHeader } from '@/components/bits';
import { Screen, TopBar } from '@/components/Screen';
import {
  CLASS_IDS,
  CLASS_SHORT,
  GROUP_IDS,
  isKidsClass,
  needsGroup,
  type ClassId,
  type GroupId,
} from '@/lib/classes';
import { useApp } from '@/lib/store';
import { space } from '@/theme';

const CLASS_OPTIONS = CLASS_IDS.map((id) => ({ id, label: CLASS_SHORT[id] }));
const GROUP_OPTIONS: { id: GroupId; label: string }[] = GROUP_IDS.map((id) => ({
  id,
  label: { science: 'বিজ্ঞান', humanities: 'মানবিক', business: 'ব্যবসায়' }[id],
}));

export default function Signup() {
  const { profile, saveProfile } = useApp();
  const editing = useLocalSearchParams<{ edit?: string }>().edit === '1' && !!profile;

  const [name, setName] = useState(editing ? profile!.name : '');
  const [classId, setClassId] = useState<ClassId | null>(editing ? profile!.classId : null);
  const [group, setGroup] = useState<GroupId | null>(editing ? profile!.group : null);

  const groupMissing = classId !== null && needsGroup(classId) && !group;
  const canSave = name.trim().length > 0 && classId !== null && !groupMissing;

  function save() {
    if (!canSave || !classId) return;
    saveProfile({ name: name.trim(), classId, group: needsGroup(classId) ? group : null });
    if (editing) router.back();
    else router.replace(isKidsClass(classId) ? '/kids' : '/home');
  }

  return (
    <Screen
      edges={['top', 'bottom']}
      top={<TopBar />}
      footer={<Button label={editing ? 'সেভ করো' : 'চালিয়ে যাও'} disabled={!canSave} onPress={save} />}>
      <LargeTitle title={editing ? 'নাম ও শ্রেণি' : 'তোমার নাম ও শ্রেণি'} />

      <View style={{ marginTop: space.lg }}>
        <Field
          label="নাম"
          placeholder="পুরো নাম"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          returnKeyType="done"
          maxLength={40}
        />
      </View>

      <SectionHeader title="শ্রেণি" />
      <ChoiceGrid options={CLASS_OPTIONS} value={classId} onChange={setClassId} columns={4} />

      {classId && needsGroup(classId) ? (
        <>
          <SectionHeader title="বিভাগ" />
          <ChoiceGrid options={GROUP_OPTIONS} value={group} onChange={setGroup} columns={3} />
        </>
      ) : null}
    </Screen>
  );
}
