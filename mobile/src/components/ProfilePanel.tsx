import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { bnDigits } from '@/lib/bn';
import { CLASS_LABELS, GROUP_LABELS, hasTutor } from '@/lib/classes';
import { TEACHERS } from '@/lib/prefs';
import { FREE_DAILY_QUESTIONS, PREMIUM_DAILY_QUESTIONS } from '@/lib/quota';
import { useApp, useProfile } from '@/lib/store';
import { colors, space } from '@/theme';

import { Avatar, ListRow } from './bits';
import { Button } from './Button';
import { T } from './Text';

/** প্রোফাইল: শিক্ষার্থী আর শিশু (অভিভাবকের পাতা) দুই অংশেই একই */
export function ProfilePanel() {
  const profile = useProfile();
  const { premium, remaining, resetAll, prefs } = useApp();
  const [confirming, setConfirming] = useState(false);
  const tutor = hasTutor(profile.classId);
  const daily = premium ? PREMIUM_DAILY_QUESTIONS : FREE_DAILY_QUESTIONS;

  return (
    <View>
      <View style={styles.head}>
        <Avatar name={profile.name} size={64} dark />
        <View style={{ flex: 1, gap: 1 }}>
          <T variant="h1" style={{ fontSize: 24, lineHeight: 32 }} numberOfLines={1}>
            {profile.name}
          </T>
          <T variant="sub" color={colors.ink2}>
            {CLASS_LABELS[profile.classId]}
            {profile.group ? `, ${GROUP_LABELS[profile.group]}` : ''}
          </T>
          <Pressable
            accessibilityRole="link"
            hitSlop={8}
            onPress={() => router.push({ pathname: '/start/student', params: { edit: '1' } })}>
            <T variant="label" color={colors.primary} style={{ paddingTop: 2 }}>
              তথ্য বদলাও
            </T>
          </Pressable>
        </View>
      </View>

      {tutor ? (
        <>
          <T variant="label" color={colors.inkSoft} style={styles.group}>
            পড়া
          </T>
          <ListRow title="প্ল্যান" value={premium ? 'মেধা প্লাস' : 'ফ্রি'} onPress={premium ? undefined : () => router.push('/plan')} />
          <ListRow title="আজকের প্রশ্ন" value={`${bnDigits(daily)}টির ${bnDigits(remaining)}টি বাকি`} />
          <ListRow
            title="শিক্ষক"
            value={TEACHERS[prefs.teacher].name}
            onPress={() => router.push({ pathname: '/start/teacher', params: { edit: '1' } })}
          />
          <ListRow title="অভিভাবকের পাতা" onPress={() => router.push('/parent')} last />
        </>
      ) : null}

      <T variant="label" color={colors.inkSoft} style={styles.group}>
        অ্যাপ
      </T>
      <ListRow title="সংস্করণ" value="০.১" last />

      <View style={{ marginTop: space.xl }}>
        {confirming ? (
          <View style={styles.confirm}>
            <T variant="sub" align="center">
              এই ফোন থেকে নাম, শ্রেণি আর সব তথ্য মুছে যাবে।
            </T>
            <View style={styles.pair}>
              <Button label="থাক" variant="outline" small style={{ flex: 1 }} onPress={() => setConfirming(false)} />
              <Button
                label="বের হও"
                variant="danger"
                small
                style={{ flex: 1 }}
                onPress={async () => {
                  await resetAll();
                  router.replace('/welcome');
                }}
              />
            </View>
          </View>
        ) : (
          <Button label="বের হও" variant="danger" small onPress={() => setConfirming(true)} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  group: { marginTop: 22, marginBottom: 2, fontSize: 14.5 },
  confirm: { gap: space.md },
  pair: { flexDirection: 'row', gap: space.sm },
});
