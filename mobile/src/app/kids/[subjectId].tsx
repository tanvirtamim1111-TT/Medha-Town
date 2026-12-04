import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Card, TONES } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Header, Screen } from '@/components/Screen';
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
    <Screen>
      <Header title={subject.name} />
      {decks.map((d) => (
        <Card key={d.id} onPress={() => router.push(`/kids/deck/${d.id}`)} accessibilityLabel={d.title}>
          <View style={styles.row}>
            <View style={[styles.preview, { backgroundColor: tone.soft }]}>
              <T style={[styles.big, { color: tone.bg }]}>{d.cards[0]?.big}</T>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <T variant="heading">{d.title}</T>
              <T variant="caption" color={colors.inkMuted}>
                {bnDigits(d.cards.length)}টা ছবি-কার্ড
              </T>
            </View>
            <Icon name="play" color={colors.primary} filled />
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  preview: { width: 64, height: 64, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  big: { fontFamily: fonts.headingBold, fontSize: 30, lineHeight: 44 },
});
