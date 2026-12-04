import { router } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Avatar, BookCover, Group, Row, SectionHeader } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { getChapter, getSubject, subjectsFor } from '@/content';
import { bnDigits, greeting } from '@/lib/bn';
import { CLASS_LABELS } from '@/lib/classes';
import { useApp, useProfile } from '@/lib/store';
import { colors, radius, space } from '@/theme';

const COLUMNS = 3;
const GAP = 12;

export default function Home() {
  const profile = useProfile();
  const { lastChapterId, now } = useApp();
  const { width } = useWindowDimensions();
  const subjects = subjectsFor(profile.classId, profile.group);
  const last = lastChapterId ? getChapter(lastChapterId) : undefined;
  const lastSubject = last ? getSubject(last.subjectId) : undefined;
  const firstName = profile.name.split(' ')[0];

  const content = Math.min(width, 560) - space.page * 2;
  const cell = Math.floor((content - GAP * (COLUMNS - 1)) / COLUMNS);

  return (
    <Screen>
      <View style={styles.top}>
        <View style={{ flex: 1 }}>
          <T variant="subhead" color={colors.ink2}>
            {greeting(now)}
          </T>
          <T variant="largeTitle" numberOfLines={1}>
            {firstName}
          </T>
        </View>
        <Avatar name={profile.name} onPress={() => router.navigate('/me')} />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="প্রশ্ন লেখো"
        onPress={() => router.navigate('/ask')}
        style={({ pressed }) => [styles.ask, pressed ? { backgroundColor: '#E6EBE8' } : null]}>
        <Icon name="chat" size={20} color={colors.ink3} />
        <T variant="body" color={colors.ink3}>
          প্রশ্ন লেখো
        </T>
      </Pressable>

      {last && lastSubject ? (
        <>
          <SectionHeader title="চালিয়ে যাও" />
          <Group style={styles.filled}>
            <Row
              left={<BookCover cover={lastSubject.cover} tone={lastSubject.tone} width={34} />}
              title={last.title}
              subtitle={`${lastSubject.name}, অধ্যায় ${bnDigits(last.no)}`}
              onPress={() => router.push(`/chapter/${last.id}`)}
            />
          </Group>
        </>
      ) : null}

      <SectionHeader title={`${CLASS_LABELS[profile.classId]}র বই`} />
      <View style={styles.grid}>
        {subjects.map((s) => (
          <Pressable
            key={s.id}
            accessibilityRole="button"
            accessibilityLabel={s.name}
            onPress={() => router.push(`/subject/${s.id}`)}
            style={({ pressed }) => (pressed ? { opacity: 0.75 } : null)}>
            <BookCover cover={s.cover} title={s.name} tone={s.tone} width={cell} />
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: space.lg, paddingBottom: space.lg },
  ask: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    height: 50,
    borderRadius: radius.md,
    backgroundColor: colors.fill,
    paddingHorizontal: space.lg,
  },
  filled: { backgroundColor: colors.bgGrouped },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: GAP, rowGap: space.lg },
});
