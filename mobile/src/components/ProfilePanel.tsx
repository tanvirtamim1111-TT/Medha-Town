import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CLASS_LABELS, GROUP_LABELS, hasTutor } from '@/lib/classes';
import { useApp, useProfile } from '@/lib/store';
import { colors, radius, space } from '@/theme';

import { Avatar, Group, Row } from './bits';
import { Button } from './Button';
import { T } from './Text';

/** "আমি" পাতা: শিক্ষার্থী আর শিশু দুই অংশেই একই */
export function ProfilePanel() {
  const profile = useProfile();
  const { premium, resetAll } = useApp();
  const [confirming, setConfirming] = useState(false);
  const tutor = hasTutor(profile.classId);

  return (
    <View style={styles.wrap}>
      <Group>
        <Row
          left={<Avatar name={profile.name} size={44} />}
          title={profile.name}
          subtitle={`${CLASS_LABELS[profile.classId]}${profile.group ? `, ${GROUP_LABELS[profile.group]}` : ''}`}
          onPress={() => router.push({ pathname: '/signup', params: { edit: '1' } })}
          accessibilityLabel="নাম ও শ্রেণি বদলাও"
        />
      </Group>

      <Group>
        <Row
          title="প্ল্যান"
          value={premium ? 'মেধা প্লাস' : 'ফ্রি'}
          onPress={tutor && !premium ? () => router.push('/plan') : undefined}
        />
      </Group>

      {confirming ? (
        <View style={styles.confirm}>
          <T variant="subhead" align="center">
            নাম, শ্রেণি আর সব তথ্য মুছে যাবে।
          </T>
          <View style={styles.pair}>
            <Button label="বাতিল" variant="tinted" small style={{ flex: 1 }} onPress={() => setConfirming(false)} />
            <Button
              label="মুছে ফেলো"
              small
              style={{ flex: 1, backgroundColor: colors.danger }}
              onPress={async () => {
                await resetAll();
                router.replace('/welcome');
              }}
            />
          </View>
        </View>
      ) : (
        <Group>
          <Row title="সব তথ্য মুছে ফেলো" titleColor={colors.danger} chevron={false} onPress={() => setConfirming(true)} />
        </Group>
      )}

      <T variant="caption" color={colors.ink3} align="center">
        মেধা টাউন ০.১
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xl, paddingTop: space.sm },
  confirm: { backgroundColor: colors.white, borderRadius: radius.md, padding: space.lg, gap: space.md },
  pair: { flexDirection: 'row', gap: space.sm },
});
