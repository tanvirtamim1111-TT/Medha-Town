import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { TONES } from '@/components/bits';
import { Header, Screen } from '@/components/Screen';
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
      footer={
        <View style={styles.nav}>
          <Button
            label="আগেরটা"
            icon="back"
            variant="secondary"
            style={{ flex: 1 }}
            disabled={index === 0}
            onPress={() => setIndex((i) => Math.max(0, i - 1))}
          />
          <Button
            label={last ? 'আবার শুরু' : 'পরেরটা'}
            iconAfter={last ? 'refresh' : 'forward'}
            style={{ flex: 1 }}
            onPress={() => setIndex((i) => (last ? 0 : i + 1))}
          />
        </View>
      }>
      <Header title={deck.title} subtitle={subject?.name} />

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
            style={[styles.dot, { backgroundColor: i === index ? tone.bg : colors.line }]}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    minHeight: 380,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
    gap: space.sm,
  },
  big: { fontFamily: fonts.headingBold, fontSize: 120, lineHeight: 160 },
  picture: { fontSize: 54, lineHeight: 70, textAlign: 'center' },
  word: { fontFamily: fonts.headingBold, fontSize: 36, lineHeight: 52, color: colors.ink },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  dot: { width: 14, height: 14, borderRadius: 7 },
  nav: { flexDirection: 'row', gap: space.md },
});
