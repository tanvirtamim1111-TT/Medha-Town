import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { LargeTitle, TONES } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { subjectsFor } from '@/content';
import { CLASS_LABELS } from '@/lib/classes';
import { useProfile } from '@/lib/store';
import { colors, fonts, radius, space } from '@/theme';

export default function KidsHome() {
  const profile = useProfile();
  const subjects = subjectsFor(profile.classId, null);
  const firstName = profile.name.split(' ')[0];

  return (
    <Screen>
      <LargeTitle
        title={firstName}
        subtitle={CLASS_LABELS[profile.classId]}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="অভিভাবক"
            onPress={() => router.push('/kids/settings')}
            hitSlop={6}
            style={({ pressed }) => [styles.parent, pressed ? { backgroundColor: colors.fill } : null]}>
            <Icon name="lock" size={20} color={colors.ink2} />
          </Pressable>
        }
      />

      <View style={styles.grid}>
        {subjects.map((s) => {
          const t = TONES[s.tone];
          return (
            <View key={s.id} style={styles.cell}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={s.name}
                onPress={() => router.push(s.kidCards ? `/kids/${s.id}` : `/subject/${s.id}`)}
                style={({ pressed }) => [styles.tile, { backgroundColor: t.soft }, pressed ? { opacity: 0.8 } : null]}>
                <T style={[styles.tileBig, { color: t.bg }]} numberOfLines={1}>
                  {s.cover}
                </T>
                <T variant="bodyStrong">{s.name}</T>
              </Pressable>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  parent: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -6, marginTop: space.md },
  cell: { width: '50%', padding: 6 },
  tile: { aspectRatio: 1, borderRadius: radius.lg, padding: space.lg, justifyContent: 'space-between' },
  tileBig: { fontFamily: fonts.headingBold, fontSize: 40, lineHeight: 58 },
});
