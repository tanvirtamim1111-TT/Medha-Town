import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { getDeck } from '@/content';
import { bnDigits } from '@/lib/bn';
import { colors, fonts, space } from '@/theme';

// ছবি দেখে বর্ণ আর সংখ্যা চেনা। বড় অক্ষর, বড় বোতাম, কোনো বিজ্ঞাপন নেই।
export default function Deck() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const deck = getDeck(String(id));
  const [index, setIndex] = useState(0);
  if (!deck) return <Redirect href="/kids" />;

  const card = deck.cards[index];
  const last = index === deck.cards.length - 1;

  return (
    <Screen
      edges={['top', 'bottom']}
      top={
        <TopBar
          label={deck.title}
          right={
            <T variant="label" color={colors.ink2} style={{ paddingRight: space.sm }}>
              {bnDigits(index + 1)} / {bnDigits(deck.cards.length)}
            </T>
          }
        />
      }
      footer={
        <View style={styles.nav}>
          <KidButton
            label="আগেরটা"
            icon="back"
            disabled={index === 0}
            onPress={() => setIndex((i) => Math.max(0, i - 1))}
          />
          <KidButton
            label={last ? 'আবার শুরু' : 'পরেরটা'}
            icon={last ? 'check' : 'forward'}
            filled
            onPress={() => setIndex((i) => (last ? 0 : i + 1))}
          />
        </View>
      }>
      <View style={styles.card} accessibilityLabel={`${card.big}, ${card.word}`}>
        <T style={styles.big}>{card.big}</T>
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
            style={[styles.dot, i === index ? styles.dotOn : null]}
          />
        ))}
      </View>
    </Screen>
  );
}

function KidButton({
  label,
  icon,
  filled,
  disabled,
  onPress,
}: {
  label: string;
  icon: IconName;
  filled?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const fg = filled ? colors.onPrimary : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.kidBtn,
        filled ? styles.kidBtnFilled : null,
        pressed && !disabled ? { opacity: 0.85 } : null,
        disabled ? { opacity: 0.4 } : null,
      ]}>
      <Icon name={icon} size={32} color={fg} strokeWidth={2.4} />
      <T style={[styles.kidBtnText, { color: fg }]}>{label}</T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: space.sm,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: colors.line,
    minHeight: 360,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
  },
  big: { fontFamily: fonts.headingBold, fontSize: 130, lineHeight: 168, color: colors.deep },
  picture: { fontSize: 56, lineHeight: 72, textAlign: 'center' },
  word: { fontFamily: fonts.heading, fontSize: 38, lineHeight: 54, color: colors.ink },
  dots: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: space.xl },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: colors.line },
  dotOn: { backgroundColor: colors.deep, borderColor: colors.deep },
  nav: { flexDirection: 'row', gap: 14 },
  kidBtn: {
    flex: 1,
    height: 104,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  kidBtnFilled: { backgroundColor: colors.primary },
  kidBtnText: { fontFamily: fonts.heading, fontSize: 22, lineHeight: 30 },
});
