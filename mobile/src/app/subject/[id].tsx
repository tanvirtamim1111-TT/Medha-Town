import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { BookCover, Group, Row, SectionHeader } from '@/components/bits';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { chaptersFor, getSubject, qasFor } from '@/content';
import { bnDigits } from '@/lib/bn';
import { bookLevel, CLASS_LABELS, hasTutor } from '@/lib/classes';
import { useApp } from '@/lib/store';
import { colors, space } from '@/theme';

export default function SubjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useApp();
  if (!profile) return <Redirect href="/welcome" />;
  const subject = getSubject(String(id));
  if (!subject) return <Redirect href="/" />;
  if (subject.kidCards) return <Redirect href={`/kids/${subject.id}`} />;

  const chapters = chaptersFor(subject.id, bookLevel(profile.classId));

  return (
    <Screen top={<TopBar />}>
      <View style={styles.head}>
        <BookCover cover={subject.cover} tone={subject.tone} width={72} />
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="title">{subject.name}</T>
          <T variant="footnote" color={colors.ink2}>
            {CLASS_LABELS[profile.classId]}
            {chapters.length ? `, ${bnDigits(chapters.length)}টি অধ্যায়` : ''}
          </T>
        </View>
      </View>

      {chapters.length === 0 ? (
        <View style={styles.empty}>
          <T variant="subhead" color={colors.ink2} align="center">
            এই বইয়ের উত্তর শিগগির আসছে
          </T>
          {hasTutor(profile.classId) ? (
            <Button label="প্রশ্ন করো" variant="tinted" small onPress={() => router.navigate('/ask')} />
          ) : null}
        </View>
      ) : (
        <>
          <SectionHeader title="অধ্যায়" />
          <Group plain>
            {chapters.map((c) => (
              <Row
                key={c.id}
                plain
                left={
                  <T variant="subhead" color={colors.ink3} style={styles.no}>
                    {bnDigits(c.no)}
                  </T>
                }
                title={c.title}
                value={`${bnDigits(qasFor(c.id).length)}টি প্রশ্ন`}
                onPress={() => router.push(`/chapter/${c.id}`)}
              />
            ))}
          </Group>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space.lg, paddingTop: space.sm },
  no: { width: 24 },
  empty: { alignItems: 'center', gap: space.md, paddingVertical: 56 },
});
