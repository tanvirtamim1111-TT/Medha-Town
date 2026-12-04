import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Badge, BookCover, Card } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Header, Screen } from '@/components/Screen';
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
    <Screen>
      <Header />
      <View style={styles.top}>
        <BookCover cover={subject.cover} tone={subject.tone} size="lg" />
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="title">{subject.name}</T>
          <T variant="small" color={colors.inkMuted}>
            {CLASS_LABELS[profile.classId]}, NCTB পাঠ্যবই
          </T>
        </View>
      </View>

      <T variant="heading">অধ্যায়</T>

      {chapters.length === 0 ? (
        <Card tone="soft">
          <T variant="label">এই বইয়ের উত্তর এখনো যোগ হয়নি</T>
          <T variant="small" color={colors.inkMuted}>
            শিক্ষকের যাচাই শেষ হলেই অধ্যায়গুলো এখানে আসবে।
            {hasTutor(profile.classId) ? ' ততক্ষণ মেধা স্যারকে প্রশ্ন করতে পারো।' : ''}
          </T>
          {hasTutor(profile.classId) ? (
            <Button label="স্যারকে প্রশ্ন করি" variant="secondary" compact onPress={() => router.navigate('/ask')} />
          ) : null}
        </Card>
      ) : (
        chapters.map((c) => (
          <Card key={c.id} onPress={() => router.push(`/chapter/${c.id}`)} accessibilityLabel={c.title}>
            <View style={styles.row}>
              <View style={styles.no}>
                <T variant="label" color={colors.primary}>
                  {bnDigits(c.no)}
                </T>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T variant="label">{c.title}</T>
                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                  <T variant="caption" color={colors.inkMuted}>
                    {bnDigits(qasFor(c.id).length)}টা প্রশ্নের উত্তর
                  </T>
                  {c.sample ? <Badge label="নমুনা" tone="gold" /> : null}
                </View>
              </View>
              <Icon name="forward" color={colors.inkMuted} />
            </View>
          </Card>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  no: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
