import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { TONES } from '@/components/bits';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { decksFor, getSubject } from '@/content';
import { bnDigits } from '@/lib/bn';
import { colors, fonts, space } from '@/theme';

export default function KidsSubject() {
  const { subjectId } = useLocalSearchParams<{ subjectId: string }>();
  const subject = getSubject(String(subjectId));
  if (!subject) return <Redirect href="/kids" />;
  if (!subject.kidCards) return <Redirect href={`/subject/${subject.id}`} />;
  const decks = decksFor(subject.id);
  const tone = TONES[subject.tone];

  return (
    <Screen top={<TopBar />}>
      <T variant="h1">{subject.name}</T>
      <View style={styles.grid}>
        {decks.map((d) => (
          <View key={d.id} style={styles.cell}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={d.title}
              onPress={() => router.push(`/kids/deck/${d.id}`)}
              style={({ pressed }) => [styles.tile, pressed ? { backgroundColor: colors.mint } : null]}>
              <T style={[styles.glyph, { color: tone.bg }]}>{d.cards[0]?.big}</T>
              <T style={styles.name} numberOfLines={2} align="center">
                {d.title}
              </T>
              <T variant="small" color={colors.ink2}>
                {bnDigits(d.cards.length)}টি কার্ড
              </T>
            </Pressable>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -7, marginTop: space.md },
  cell: { width: '50%', padding: 7 },
  tile: {
    minHeight: 170,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    padding: space.md,
  },
  glyph: { fontFamily: fonts.headingBold, fontSize: 48, lineHeight: 64 },
  name: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 25, color: colors.ink },
});
