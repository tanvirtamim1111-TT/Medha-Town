import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Chips, Field, FieldLabel, Segmented } from '@/components/bits';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import {
  CLASS_IDS,
  CLASS_SHORT,
  GROUP_IDS,
  GROUP_LABELS,
  isKidsClass,
  needsGroup,
  type ClassId,
  type GroupId,
} from '@/lib/classes';
import { useApp } from '@/lib/store';
import { colors, space } from '@/theme';

const CLASS_OPTIONS = CLASS_IDS.map((id) => ({ id, label: CLASS_SHORT[id] }));
const GROUP_OPTIONS = GROUP_IDS.map((id) => ({ id, label: GROUP_LABELS[id] }));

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
      footer={<Button label={editing ? 'সেভ করো' : 'শুরু করো'} disabled={!canSave} onPress={save} />}>
      <View style={{ gap: 6 }}>
        <T variant="h1" style={{ fontSize: 30, lineHeight: 40 }}>
          {editing ? 'তথ্য বদলাও' : 'তোমার পরিচয়'}
        </T>
        <T variant="sub" color={colors.ink2}>
          শ্রেণি দেখে তোমার পাঠ্যবইগুলো আসবে।
        </T>
      </View>

      <View style={{ gap: 20, marginTop: space.xl }}>
        <Field
          label="নাম"
          placeholder="যেমন: নুসরাত জাহান"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          returnKeyType="done"
          maxLength={40}
        />

        <View style={{ gap: space.sm }}>
          <FieldLabel>শ্রেণি</FieldLabel>
          <Chips options={CLASS_OPTIONS} value={classId} onChange={setClassId} />
        </View>

        {classId && needsGroup(classId) ? (
          <View style={{ gap: space.sm }}>
            <FieldLabel>বিভাগ</FieldLabel>
            <Segmented options={GROUP_OPTIONS} value={group} onChange={setGroup} />
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
