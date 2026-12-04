import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip, Field, Notice } from '@/components/bits';
import { Header, Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import {
  CLASS_IDS,
  CLASS_LABELS,
  GROUP_IDS,
  GROUP_LABELS,
  isKidsClass,
  needsGroup,
  type ClassId,
  type GroupId,
} from '@/lib/classes';
import { useApp } from '@/lib/store';
import { colors, space } from '@/theme';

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
    router.replace(isKidsClass(classId) ? '/kids' : '/home');
  }

  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        <Button
          label={editing ? 'বদল জমা দাও' : 'পড়া শুরু করি'}
          disabled={!canSave}
          onPress={save}
          accessibilityHint={canSave ? undefined : 'নাম আর শ্রেণি দিলে চালু হবে'}
        />
      }>
      <Header />
      <View style={{ gap: space.xs }}>
        <T variant="title">{editing ? 'তথ্য বদলাও' : 'তোমার পরিচয়'}</T>
        <T variant="small" color={colors.inkMuted}>
          শ্রেণি দেখে তোমার পাঠ্যবইগুলো আসবে। পরে বদলানো যাবে।
        </T>
      </View>

      <Field
        label="নাম"
        placeholder="যেমন: নুসরাত জাহান"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        returnKeyType="done"
        maxLength={40}
      />

      <View style={styles.block}>
        <T variant="label">শ্রেণি</T>
        <View style={styles.wrap} accessibilityRole="radiogroup">
          {CLASS_IDS.map((id) => (
            <Chip key={id} label={CLASS_LABELS[id]} selected={classId === id} onPress={() => setClassId(id)} />
          ))}
        </View>
      </View>

      {classId && needsGroup(classId) ? (
        <View style={styles.block}>
          <T variant="label">বিভাগ</T>
          <View style={styles.wrap} accessibilityRole="radiogroup">
            {GROUP_IDS.map((id) => (
              <Chip key={id} label={GROUP_LABELS[id]} selected={group === id} onPress={() => setGroup(id)} />
            ))}
          </View>
        </View>
      ) : null}

      {classId && isKidsClass(classId) ? (
        <Notice icon="shield">
          ছোটদের অংশ পুরো ফ্রি। এখানে কোনো বিজ্ঞাপন নেই, AI-এর সাথে কথা বলারও কিছু নেই। অভিভাবক পাশে থেকে তথ্য দিন।
        </Notice>
      ) : null}

      {classId && !isKidsClass(classId) ? (
        <Notice icon="info">
          বইয়ের রেডি উত্তর সবসময় ফ্রি। AI শিক্ষককে দিনে ৩টা প্রশ্ন ফ্রি, প্রতিটার আগে একটা ছোট বিজ্ঞাপন।
        </Notice>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: { gap: space.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
