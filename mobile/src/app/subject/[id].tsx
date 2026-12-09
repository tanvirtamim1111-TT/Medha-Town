import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/Button';
import { BookCover, NumberDot } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { chaptersFor, decksForLevel, getSubject, qasFor } from '@/content';
import { bookLevel, hasTutor } from '@/lib/classes';
import { deckTitle, levelName, subjectCover, subjectMark, subjectName } from '@/lib/i18n';
import { useApp, useStrings } from '@/lib/store';
import { space } from '@/theme';
import { themed, useTheme } from '@/theme/useTheme';

export default function SubjectScreen() {
  const { colors } = useTheme();
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile, lastChapterId, lastDeckId, kidPos, seen } = useApp();
  const { s, lang } = useStrings();
  if (!profile) return <Redirect href="/welcome" />;
  const subject = getSubject(String(id));
  if (!subject) return <Redirect href="/" />;

  // নার্সারি-কেজির বইয়ে অধ্যায়ের জায়গায় পাঠ (বর্ণ বা সংখ্যার কার্ড), দেখতে একই রকম
  const level = bookLevel(profile.classId);
  const chapters: Item[] = subject.kidCards
    ? decksForLevel(subject.id, level).map((d, i) => ({
        id: d.id,
        no: i + 1,
        title: deckTitle(d, lang),
        href: `/kids/deck/${d.id}`,
        count: s.kids.cards(d.cards.length, subject.id === 'numbers'),
        seen: d.id in kidPos,
        now: d.id === lastDeckId,
      }))
    : chaptersFor(subject.id, level).map((c) => ({
        id: c.id,
        no: c.no,
        title: c.title,
        href: `/chapter/${c.id}`,
        count: s.questions(qasFor(c.id).length),
        seen: seen.includes(c.id),
        now: c.id === lastChapterId,
      }));
  const opened = chapters.filter((c) => c.seen).length;

  return (
    <Screen top={<TopBar label={s.myBooks} />}>
      <View style={styles.head}>
        <BookCover title={subjectCover(subject, lang)} tone={subject.tone} width={80} height={104} art={subjectMark(subject, lang)} />
        <View style={{ flex: 1, gap: 4 }}>
          <T variant="h1" style={{ fontSize: 28, lineHeight: 36 }}>
            {subjectName(subject, lang)}
          </T>
          <T variant="sub" color={colors.ink2}>
            {s.textbookLine(levelName(s, profile.classId))}
          </T>
          {chapters.length ? (
            <>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${Math.round((opened / chapters.length) * 100)}%` }]} />
              </View>
              <T variant="small" color={colors.ink2}>
                {opened ? s.subject.progress(opened, chapters.length) : s.chapters(chapters.length)}
              </T>
            </>
          ) : null}
        </View>
      </View>

      {chapters.length === 0 ? (
        <View style={styles.empty}>
          <T variant="sub" color={colors.ink2} align="center">
            {s.subject.empty}
          </T>
          {hasTutor(profile.classId) ? (
            <Button label={s.subject.askTutor} variant="outline" small onPress={() => router.navigate('/ask')} />
          ) : null}
        </View>
      ) : (
        <>
          <T variant="h2" style={{ marginTop: 22, marginBottom: 6 }}>
            {s.subject.chapters}
          </T>
          {chapters.map((c) => {
            if (c.now) {
              return (
                <View key={c.id} style={styles.nowCard}>
                  <View style={styles.nowHead}>
                    <NumberDot n={s.num(c.no)} state="now" />
                    <View style={{ flex: 1 }}>
                      <T variant="caption" color={colors.inkSoft}>
                        {s.subject.readingNow}
                      </T>
                      <T variant="h3">{c.title}</T>
                    </View>
                  </View>
                  <Button label={s.continue} onPress={() => router.push(c.href)} style={{ minHeight: 48 }} />
                </View>
              );
            }
            const wasSeen = c.seen;
            return (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityLabel={c.title}
                onPress={() => router.push(c.href)}
                style={({ pressed }) => [styles.row, pressed ? { opacity: 0.6 } : null]}>
                <NumberDot n={s.num(c.no)} state={wasSeen ? 'seen' : 'idle'} />
                <T variant="body" style={{ flex: 1, fontSize: 15.5 }}>
                  {c.title}
                </T>
                {wasSeen ? (
                  <Icon name="check" size={20} color={colors.primary} strokeWidth={2.4} />
                ) : (
                  <T variant="small" color={colors.ink2}>
                    {c.count}
                  </T>
                )}
              </Pressable>
            );
          })}
        </>
      )}
    </Screen>
  );
}

type Item = { id: string; no: number; title: string; href: string; count: string; seen: boolean; now: boolean };

const useStyles = themed(({ colors, card }) => ({
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: space.lg, paddingTop: space.sm },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.hairline, overflow: 'hidden', marginTop: space.sm },
  fill: { height: '100%', backgroundColor: colors.primary, borderRadius: 3 },
  empty: { alignItems: 'center', gap: space.md, paddingVertical: 56 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 52,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF5F1',
  },
  nowCard: { ...card, padding: 14, paddingBottom: 16, marginVertical: 6, gap: 14 },
  nowHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
}));
