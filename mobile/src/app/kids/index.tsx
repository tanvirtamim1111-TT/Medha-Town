import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar, Badge, TONES } from '@/components/bits';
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
      <View style={styles.top}>
        <View style={{ flex: 1 }}>
          <T variant="title">{firstName}</T>
          <T variant="small" color={colors.inkMuted}>
            {CLASS_LABELS[profile.classId]}
          </T>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="অভিভাবকের পাতা"
          onPress={() => router.push('/kids/settings')}
          style={({ pressed }) => [styles.parent, pressed ? { backgroundColor: colors.surfaceAlt } : null]}>
          <Icon name="lock" size={16} color={colors.inkSoft} />
          <T variant="caption" color={colors.inkSoft}>
            অভিভাবক
          </T>
        </Pressable>
      </View>

      <View style={styles.hello}>
        <Avatar name={profile.name} size={52} />
        <View style={{ flex: 1, gap: 4 }}>
          <T variant="heading" color={colors.onPrimary}>
            আজ কী শিখবে?
          </T>
          <Badge label="সম্পূর্ণ ফ্রি, কোনো বিজ্ঞাপন নেই" icon="shield" />
        </View>
      </View>

      <View style={styles.grid}>
        {subjects.map((s) => {
          const t = TONES[s.tone];
          return (
            <Pressable
              key={s.id}
              accessibilityRole="button"
              accessibilityLabel={s.name}
              onPress={() => router.push(s.kidCards ? `/kids/${s.id}` : `/subject/${s.id}`)}
              style={({ pressed }) => [styles.tile, { backgroundColor: t.soft }, pressed ? { opacity: 0.8 } : null]}>
              <T style={[styles.tileBig, { color: t.bg }]}>{s.cover}</T>
              <T variant="label">{s.name}</T>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: space.lg },
  parent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    minHeight: 38,
  },
  hello: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    backgroundColor: colors.primaryDark,
    borderRadius: radius.xl,
    padding: space.xl,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  tile: {
    flexGrow: 1,
    flexBasis: '45%',
    minHeight: 150,
    borderRadius: radius.xl,
    padding: space.lg,
    justifyContent: 'space-between',
  },
  tileBig: { fontFamily: fonts.headingBold, fontSize: 38, lineHeight: 56 },
});
