import { router } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { BookCover, PageTitle } from '@/components/bits';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { chaptersFor, subjectsFor } from '@/content';
import { bnDigits } from '@/lib/bn';
import { bookLevel, CLASS_LABELS, levelLabel } from '@/lib/classes';
import { useProfile } from '@/lib/store';
import { colors, space } from '@/theme';

const COLUMNS = 3;
const GAP = 12;

export default function Books() {
  const profile = useProfile();
  const { width } = useWindowDimensions();
  const level = bookLevel(profile.classId);
  const subjects = subjectsFor(profile.classId, profile.group);
  const cell = Math.floor((Math.min(width, 560) - space.page * 2 - GAP * (COLUMNS - 1)) / COLUMNS);

  return (
    <Screen>
      <PageTitle title="আমার বই" subtitle={`${CLASS_LABELS[profile.classId]}, এনসিটিবি পাঠ্যবই`} />
      <View style={styles.grid}>
        {subjects.map((s) => {
          const count = chaptersFor(s.id, level).length;
          return (
            <Pressable
              key={s.id}
              accessibilityRole="button"
              accessibilityLabel={s.name}
              onPress={() => router.push(`/subject/${s.id}`)}
              style={({ pressed }) => [{ width: cell, gap: space.sm }, pressed ? { opacity: 0.8 } : null]}>
              <BookCover title={s.name} foot={levelLabel(profile.classId)} tone={s.tone} width={cell} height={Math.round(cell * 1.15)} />
              <T variant="small" color={colors.ink2}>
                {count ? `${bnDigits(count)}টি অধ্যায়` : 'শিগগির আসছে'}
              </T>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: GAP, rowGap: 20, marginTop: space.xl },
});
