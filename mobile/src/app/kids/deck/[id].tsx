import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { TONES } from '@/components/bits';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { getDeck, getSubject } from '@/content';
import { bnDigits } from '@/lib/bn';
import { colors, fonts, radius, space } from '@/theme';

// ছবি দেখে বর্ণ আর সংখ্যা চেনা। বড় অক্ষর, বড় বোতাম, কোনো বিজ্ঞাপন নেই।
export default function Deck() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const deck = getDeck(String(id));
  const [index, setIndex] = useState(0);
  if (!deck) return <Redirect href="/kids" />;

  const subject = getSubject(deck.subjectId);
  const tone = TONES[subject?.tone ?? 'green'];
  const card = deck.cards[index];
  const last = index === deck.cards.length - 1;

  return (
    <Screen
      edges={['top', 'bottom']}
      top={<TopBar title={deck.title} />}
      footer={
        <View style={styles.nav}>
          <Button
            label="আগেরটা"
            variant="tinted"
            style={{ flex: 1 }}
            disabled={index === 0}
            onPress={() => setIndex((i) => Math.max(0, i - 1))}
          />
          <Button
            label={last ? 'আবার শুরু' : 'পরেরটা'}
            style={{ flex: 1 }}
            onPress={() => setIndex((i) => (last ? 0 : i + 1))}
          />
        </View>
      }>
      <View style={[styles.card, { backgroundColor: tone.soft }]} accessibilityLabel={`${card.big}, ${card.word}`}>
        <T style={[styles.big, { color: tone.bg }]}>{card.big}</T>
        <T style={styles.picture}>{card.picture}</T>
        <T style={styles.word}>{card.word}</T>
      </View>

      <View style={styles.dots}>
        {deck.cards.map((c, i) => (
          <Pressable
            key={c.big}
            accessibilityRole="button"
            accessibilityLabel={`${bnDigits(i + 1)} নম্বর কার্ড`}
            onPress={() => setIndex(i)}
            hitSlop={6}
            style={[styles.dot, { backgroundColor: i === index ? tone.bg : colors.border }]}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: space.sm,
    borderRadius: radius.lg,
    minHeight: 380,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
    gap: space.sm,
  },
  big: { fontFamily: fonts.headingBold, fontSize: 120, lineHeight: 160 },
  picture: { fontSize: 54, lineHeight: 70, textAlign: 'center' },
  word: { fontFamily: fonts.headingBold, fontSize: 36, lineHeight: 52, color: colors.ink },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: space.xl },
  dot: { width: 10, height: 10, borderRadius: 5 },
  nav: { flexDirection: 'row', gap: space.md },
});
