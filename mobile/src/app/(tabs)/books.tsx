import { router } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { BookCover, PageTitle } from '@/components/bits';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { subjectsFor } from '@/content';
import { bookFoot } from '@/lib/books';
import { bookLevel } from '@/lib/classes';
import { levelName, subjectMark, subjectName } from '@/lib/i18n';
import { useProfile, useStrings } from '@/lib/store';
import { space } from '@/theme';
import { useTheme } from '@/theme/useTheme';

const COLUMNS = 3;
const GAP = 12;

export default function Books() {
  const { colors } = useTheme();
  const profile = useProfile();
  const { s, lang } = useStrings();
  const { width } = useWindowDimensions();
  const level = bookLevel(profile.classId);
  const subjects = subjectsFor(profile.classId, profile.group);
  const cell = Math.floor((Math.min(width, 560) - space.page * 2 - GAP * (COLUMNS - 1)) / COLUMNS);

  return (
    <Screen>
      <PageTitle title={s.myBooks} subtitle={s.books.sub(s.classes[profile.classId])} />
      <View style={styles.grid}>
        {subjects.map((sub) => {
          const name = subjectName(sub, lang);
          return (
            <Pressable
              key={sub.id}
              accessibilityRole="button"
              accessibilityLabel={name}
              onPress={() => router.push(`/subject/${sub.id}`)}
              style={({ pressed }) => [{ width: cell, gap: space.sm }, pressed ? { opacity: 0.8 } : null]}>
              <BookCover title={name} foot={levelName(s, profile.classId)} tone={sub.tone} width={cell} height={Math.round(cell * 1.15)} art={subjectMark(sub, lang)} />
              <T variant="small" color={colors.ink2}>
                {bookFoot(s, sub, level)}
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
