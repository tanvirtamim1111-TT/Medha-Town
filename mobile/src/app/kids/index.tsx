import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { DeepCard, TONES } from '@/components/bits';
import { Icon, Logo } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { subjectsFor } from '@/content';
import { useProfile } from '@/lib/store';
import { colors, fonts, space } from '@/theme';

// নার্সারি থেকে চতুর্থ শ্রেণি: বড় অক্ষর, বড় বোতাম, কোনো বিজ্ঞাপন বা AI নেই।
export default function KidsHome() {
  const profile = useProfile();
  const subjects = subjectsFor(profile.classId, null);
  const firstName = profile.name.split(' ')[0];

  return (
    <Screen>
      <View style={styles.top}>
        <T variant="h2" style={{ fontSize: 22, flex: 1 }} numberOfLines={1}>
          {firstName}
        </T>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="অভিভাবক"
          onPress={() => router.push('/kids/settings')}
          style={({ pressed }) => [styles.parent, pressed ? { backgroundColor: colors.mint } : null]}>
          <Icon name="lock" size={16} color={colors.ink2} />
          <T variant="smallMedium" color={colors.ink2}>
            অভিভাবক
          </T>
        </Pressable>
      </View>

      <DeepCard style={styles.hello}>
        <View style={styles.mark}>
          <Logo width={30} />
        </View>
        <T style={styles.helloText} color={colors.onDeep}>
          আজ কী শিখবে, {firstName}?
        </T>
      </DeepCard>

      <View style={styles.grid}>
        {subjects.map((s) => (
          <View key={s.id} style={styles.cell}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={s.name}
              onPress={() => router.push(s.kidCards ? `/kids/${s.id}` : `/subject/${s.id}`)}
              style={({ pressed }) => [styles.tile, pressed ? { backgroundColor: colors.mint } : null]}>
              <T style={[styles.glyph, { color: TONES[s.tone].bg }]} numberOfLines={1}>
                {s.cover}
              </T>
              <T style={styles.name} numberOfLines={2} align="center">
                {s.name}
              </T>
            </Pressable>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: 18 },
  parent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  hello: { marginTop: space.lg, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16 },
  mark: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.deepEdge, alignItems: 'center', justifyContent: 'center' },
  helloText: { flex: 1, fontFamily: fonts.heading, fontSize: 21, lineHeight: 30 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -7, marginTop: 15 },
  cell: { width: '50%', padding: 7 },
  tile: {
    height: 150,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: space.sm,
  },
  glyph: { fontFamily: fonts.headingBold, fontSize: 40, lineHeight: 54 },
  name: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 25, color: colors.ink },
});
