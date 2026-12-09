import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Avatar, BookCover, DeepCard, SectionTitle } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { chaptersFor, getChapter, getQA, getSubject, qasFor, subjectsFor, type Chapter } from '@/content';
import { bookLevel } from '@/lib/classes';
import { classLine, levelName, subjectMark, subjectName } from '@/lib/i18n';
import { useApp, useProfile, useStrings } from '@/lib/store';
import { colors, radius, space } from '@/theme';

export default function Home() {
  const profile = useProfile();
  const { lastChapterId, now, prefs, review } = useApp();
  const { s, lang } = useStrings();
  const level = bookLevel(profile.classId);
  // কঠিন লাগা বিষয়গুলো আগে
  const hard = new Set(prefs.hard);
  const all = subjectsFor(profile.classId, profile.group);
  const subjects = [...all.filter((x) => hard.has(x.id)), ...all.filter((x) => !hard.has(x.id))];
  const firstName = profile.name.split(' ')[0];

  // শেষ যেখানে ছিল; নতুন হলে প্রথম বইয়ের প্রথম অধ্যায়
  const last = lastChapterId ? getChapter(lastChapterId) : undefined;
  let current: Chapter | undefined = last;
  if (!current) {
    for (const sub of subjects) {
      current = chaptersFor(sub.id, level)[0];
      if (current) break;
    }
  }
  const currentSubject = current ? getSubject(current.subjectId) : undefined;

  const weak = review
    .map((r) => {
      const qa = getQA(r.qaId);
      const chapter = qa ? getChapter(qa.chapterId) : undefined;
      const subject = chapter ? getSubject(chapter.subjectId) : undefined;
      return qa ? { id: r.qaId, q: qa.q, sub: s.home.reviewMiss(subject ? subjectName(subject, lang) : '', r.misses) } : null;
    })
    .filter((x): x is { id: string; q: string; sub: string } => !!x);

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="h1" numberOfLines={2}>
            {s.greeting(now)}, {firstName}
          </T>
          <T variant="sub" color={colors.ink2}>
            {classLine(s, profile.classId, profile.group)}
          </T>
        </View>
        <Avatar name={profile.name} onPress={() => router.navigate('/me')} />
      </View>

      <DeepCard style={{ marginTop: 20, gap: 14, paddingHorizontal: 16 }}>
        <View style={{ gap: 4, paddingHorizontal: 4 }}>
          <T variant="h2" color={colors.onDeep} style={{ fontSize: 23, lineHeight: 32 }}>
            {s.home.askTitle}
          </T>
          <T variant="sub" color={colors.onDeepMuted}>
            {s.home.askSub}
          </T>
        </View>
        <View style={styles.askRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={s.home.askField}
            onPress={() => router.navigate('/ask')}
            style={({ pressed }) => [styles.askField, pressed ? { backgroundColor: colors.mint } : null]}>
            <T variant="body" color="#5E7568">
              {s.home.askField}
            </T>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={s.home.photo}
            onPress={() => router.push('/plan')}
            style={({ pressed }) => [styles.round, pressed ? { backgroundColor: colors.deepEdge } : null]}>
            <Icon name="camera" color={colors.onDeep} />
          </Pressable>
        </View>
      </DeepCard>

      {current && currentSubject ? (
        <>
          <SectionTitle title={last ? s.continue : s.startHere} />
          <View style={styles.now}>
            <View style={{ gap: 4 }}>
              <T variant="smallMedium" color={colors.inkSoft}>
                {s.where(subjectName(currentSubject, lang), current.no)}
              </T>
              <T variant="h2">{current.title}</T>
              <T variant="sub" color={colors.inkSoft}>
                {s.answers(qasFor(current.id).length)}
              </T>
            </View>
            <Button label={s.openLesson} onPress={() => router.push(`/chapter/${current.id}`)} style={{ minHeight: 50 }} />
          </View>
        </>
      ) : null}

      {weak.length ? (
        <>
          <SectionTitle title={s.home.review} right={s.num(weak.length)} />
          <View style={styles.weak}>
            <T variant="small" color={colors.ink2}>
              {s.home.reviewNote}
            </T>
            {weak.slice(0, 3).map((w) => (
              <View key={w.id} style={styles.weakRow}>
                <View style={styles.dot} />
                <View style={{ flex: 1, gap: 1 }}>
                  <T variant="bodyMedium" numberOfLines={2}>
                    {w.q}
                  </T>
                  <T variant="small" color={colors.ink2}>
                    {w.sub}
                  </T>
                </View>
              </View>
            ))}
            <Button label={s.home.reviewAgain} variant="outline" small onPress={() => router.push('/test/review')} />
          </View>
        </>
      ) : null}

      <SectionTitle title={s.myBooks} right={s.home.allBooks} onRight={() => router.navigate('/books')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.shelf} contentContainerStyle={styles.shelfIn}>
        {subjects.map((sub) => {
          const count = chaptersFor(sub.id, level).length;
          const name = subjectName(sub, lang);
          return (
            <Pressable
              key={sub.id}
              accessibilityRole="button"
              accessibilityLabel={name}
              onPress={() => router.push(`/subject/${sub.id}`)}
              style={({ pressed }) => [styles.book, pressed ? { opacity: 0.8 } : null]}>
              <BookCover title={name} foot={levelName(s, profile.classId)} tone={sub.tone} width={118} height={128} art={subjectMark(sub, lang)} />
              <T variant="small" color={colors.ink2}>
                {count ? s.chapters(count) : s.comingSoon}
              </T>
            </Pressable>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: 22 },
  askRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  askField: {
    flex: 1,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  round: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: colors.deepLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  now: { backgroundColor: colors.mint, borderRadius: radius.lg, padding: 18, gap: 14 },
  weak: { borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.lg, padding: 16, gap: 10 },
  weakRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.amber, marginTop: 9, marginHorizontal: 2 },
  shelf: { marginHorizontal: -space.page },
  shelfIn: { paddingHorizontal: space.page, gap: space.md },
  book: { width: 118, gap: space.sm },
});
