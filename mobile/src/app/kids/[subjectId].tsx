import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Group, Row, TONES } from '@/components/bits';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { decksFor, getSubject } from '@/content';
import { bnDigits } from '@/lib/bn';
import { fonts, space } from '@/theme';

export default function KidsSubject() {
  const { subjectId } = useLocalSearchParams<{ subjectId: string }>();
  const subject = getSubject(String(subjectId));
  if (!subject) return <Redirect href="/kids" />;
  if (!subject.kidCards) return <Redirect href={`/subject/${subject.id}`} />;
  const decks = decksFor(subject.id);
  const tone = TONES[subject.tone];

  return (
    <Screen top={<TopBar />}>
      <T variant="title" style={{ paddingTop: space.xs, paddingBottom: space.lg }}>
        {subject.name}
      </T>
      <Group plain>
        {decks.map((d) => (
          <Row
            key={d.id}
            plain
            left={
              <View style={[styles.preview, { backgroundColor: tone.soft }]}>
                <T style={[styles.big, { color: tone.bg }]}>{d.cards[0]?.big}</T>
              </View>
            }
            title={d.title}
            subtitle={`${bnDigits(d.cards.length)}টি কার্ড`}
            onPress={() => router.push(`/kids/deck/${d.id}`)}
          />
        ))}
      </Group>
    </Screen>
  );
}

const styles = StyleSheet.create({
  preview: { width: 56, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginVertical: 4 },
  big: { fontFamily: fonts.headingBold, fontSize: 26, lineHeight: 38 },
});
