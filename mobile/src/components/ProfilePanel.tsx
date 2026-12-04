import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CLASS_LABELS, GROUP_LABELS, hasTutor } from '@/lib/classes';
import { useApp, useProfile } from '@/lib/store';
import { colors, space } from '@/theme';

import { Avatar, Badge, Card, Notice } from './bits';
import { Button } from './Button';
import { Icon } from './Icon';
import { T } from './Text';

/** "আমি" পাতা: শিক্ষার্থী আর শিশু দুই অংশেই একই */
export function ProfilePanel() {
  const profile = useProfile();
  const { premium, resetAll } = useApp();
  const [confirming, setConfirming] = useState(false);
  const tutor = hasTutor(profile.classId);

  return (
    <View style={{ gap: space.lg }}>
      <View style={styles.who}>
        <Avatar name={profile.name} size={64} />
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="title">{profile.name}</T>
          <T variant="small" color={colors.inkMuted}>
            {CLASS_LABELS[profile.classId]}
            {profile.group ? `, ${GROUP_LABELS[profile.group]} বিভাগ` : ''}
          </T>
        </View>
      </View>

      <Button
        label="নাম বা শ্রেণি বদলাও"
        icon="edit"
        variant="secondary"
        onPress={() => router.push({ pathname: '/signup', params: { edit: '1' } })}
      />

      {tutor ? (
        <Card tone="soft" onPress={premium ? undefined : () => router.push('/plan')} accessibilityLabel="প্ল্যান">
          <View style={styles.row}>
            <View style={{ flex: 1, gap: 4 }}>
              <T variant="caption" color={colors.inkMuted}>
                তোমার প্ল্যান
              </T>
              <T variant="heading">{premium ? 'মেধা প্লাস' : 'ফ্রি'}</T>
              <T variant="small" color={colors.inkMuted}>
                {premium
                  ? 'দিনে ২০টা প্রশ্ন, কোনো বিজ্ঞাপন নেই'
                  : 'দিনে ৩টা AI প্রশ্ন, প্রতিটার আগে একটা বিজ্ঞাপন'}
              </T>
            </View>
            {!premium ? <Icon name="forward" color={colors.primary} /> : null}
          </View>
        </Card>
      ) : (
        <Card tone="soft">
          <Badge label="সম্পূর্ণ ফ্রি" icon="shield" />
          <T variant="small" color={colors.inkSoft}>
            ছোটদের অংশে কোনো বিজ্ঞাপন নেই, কোনো টাকাও লাগে না। পঞ্চম শ্রেণিতে উঠলে এখান থেকে শ্রেণি বদলালেই AI শিক্ষক চালু হবে।
          </T>
        </Card>
      )}

      {tutor ? (
        <Notice icon="info">
          মেধা স্যার একজন AI শিক্ষক, মানুষ না। উত্তরে ভুল থাকতে পারে, সন্দেহ হলে স্কুলের শিক্ষককে জিজ্ঞেস করো।
        </Notice>
      ) : null}

      <Notice icon="lock">তোমার তথ্য এখন শুধু এই ফোনেই আছে, কোথাও পাঠানো হয় না।</Notice>

      <View style={{ gap: space.sm, marginTop: space.md }}>
        {confirming ? (
          <>
            <T variant="small" color={colors.danger}>
              সব তথ্য মুছে যাবে, আবার শুরু থেকে নাম-শ্রেণি দিতে হবে। নিশ্চিত?
            </T>
            <View style={styles.row}>
              <Button label="না, থাক" variant="secondary" compact style={{ flex: 1 }} onPress={() => setConfirming(false)} />
              <Button
                label="হ্যাঁ, মুছে দাও"
                compact
                style={{ flex: 1, backgroundColor: colors.danger, borderColor: colors.danger }}
                onPress={async () => {
                  await resetAll();
                  router.replace('/welcome');
                }}
              />
            </View>
          </>
        ) : (
          <Button label="সব মুছে নতুন করে শুরু" icon="refresh" variant="ghost" compact onPress={() => setConfirming(true)} />
        )}
      </View>

      <T variant="caption" color={colors.inkMuted} align="center">
        মেধা টাউন, পরীক্ষামূলক সংস্করণ ০.১
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  who: { flexDirection: 'row', alignItems: 'center', gap: space.lg, paddingTop: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
