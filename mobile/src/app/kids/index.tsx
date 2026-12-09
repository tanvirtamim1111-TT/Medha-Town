import { router } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Button } from '@/components/Button';
import { BookCover, DeepCard, SectionTitle } from '@/components/bits';
import { Icon, Logo } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { chaptersFor, decksForLevel, getChapter, qasFor, subjectsFor, type Subject } from '@/content';
import { bookLevel, type BookLevel } from '@/lib/classes';
import { deckTitle, levelName, subjectName, type Lang, type Strings } from '@/lib/i18n';
import { kidBig } from '@/lib/speak';
import { useApp, useProfile, useStrings } from '@/lib/store';
import { colors, fonts, radius, space } from '@/theme';

// নার্সারি থেকে চতুর্থ শ্রেণি, সবার একই পাতা: শুরুতে কী পড়বে, তারপর বইয়ের তাক।
// নার্সারি-কেজির বইয়ে পাঠ (বর্ণ, সংখ্যা), প্রথম থেকে চতুর্থের বইয়ে অধ্যায়। কোনো বিজ্ঞাপন বা AI নেই।
export default function KidsHome() {
  const profile = useProfile();
  const { lastChapterId, lastDeckId, kidPos } = useApp();
  const { s, lang } = useStrings();
  const { width } = useWindowDimensions();
  const level = bookLevel(profile.classId);
  const firstName = profile.name.split(' ')[0];
  const subjects = subjectsFor(profile.classId, null);
  const coverWidth = Math.floor((Math.min(width, 560) - space.page * 2 - 14) / 2);
  const now = nowCard(subjects, level, s, lang, lastChapterId, lastDeckId, kidPos);

  return (
    <Screen>
      <View style={styles.top}>
        <View style={{ flex: 1 }}>
          <T variant="h2" style={{ fontSize: 22 }} numberOfLines={1}>
            {firstName}
          </T>
          <T variant="small" color={colors.ink2}>
            {s.classes[profile.classId]}
          </T>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={s.parent}
          onPress={() => router.push('/parent')}
          style={({ pressed }) => [styles.parent, pressed ? { backgroundColor: colors.mint } : null]}>
          <Icon name="lock" size={16} color={colors.ink2} />
          <T variant="smallMedium" color={colors.ink2}>
            {s.parent}
          </T>
        </Pressable>
      </View>

      <DeepCard style={styles.hello}>
        <View style={styles.mark}>
          <Logo width={30} color={colors.onDeepSoft} accent={colors.onDeepSoft} />
        </View>
        <T style={styles.helloText} color={colors.onDeep}>
          {s.kids.read(firstName)}
        </T>
      </DeepCard>

      {now ? (
        <>
          <SectionTitle title={now.resume ? s.continue : s.startHere} />
          <View style={styles.now}>
            <View style={{ gap: 4 }}>
              <T variant="smallMedium" color={colors.inkSoft}>
                {now.where}
              </T>
              <T variant="h2">{now.title}</T>
              {now.preview ? (
                <T style={styles.preview} numberOfLines={1}>
                  {now.preview}
                </T>
              ) : null}
              <T variant="sub" color={colors.inkSoft}>
                {now.sub}
              </T>
            </View>
            <Button label={now.resume ? s.continue : s.openLesson} onPress={() => router.push(now.href)} style={{ minHeight: 50 }} />
          </View>
        </>
      ) : null}

      <SectionTitle title={s.myBooks} />
      <View style={styles.grid}>
        {subjects.map((sub) => {
          const name = subjectName(sub, lang);
          let foot: string;
          if (sub.kidCards) {
            const total = decksForLevel(sub.id, level).reduce((n, d) => n + d.cards.length, 0);
            foot = total ? s.kids.cards(total, sub.id === 'numbers') : s.comingSoon;
          } else {
            const count = chaptersFor(sub.id, level).length;
            foot = count ? s.chapters(count) : s.comingSoon;
          }
          return (
            <Pressable
              key={sub.id}
              accessibilityRole="button"
              accessibilityLabel={name}
              onPress={() => router.push(`/subject/${sub.id}`)}
              style={({ pressed }) => [{ width: coverWidth, gap: space.sm }, pressed ? { opacity: 0.8 } : null]}>
              <BookCover title={name} foot={levelName(s, profile.classId)} tone={sub.tone} width={coverWidth} height={136} />
              <T variant="small" color={colors.ink2}>
                {foot}
              </T>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

type Now = { where: string; title: string; sub: string; preview?: string; href: string; resume: boolean };

/** "শুরু করো" কার্ড: শেষ খোলা পাঠ বা অধ্যায়, না থাকলে প্রথম বইয়ের প্রথমটা */
function nowCard(
  subjects: Subject[],
  level: BookLevel,
  s: Strings,
  lang: Lang,
  lastChapterId: string | null,
  lastDeckId: string | null,
  kidPos: Record<string, number>,
): Now | undefined {
  const decks = subjects
    .filter((sub) => sub.kidCards)
    .flatMap((sub) => decksForLevel(sub.id, level).map((deck, i) => ({ deck, sub, no: i + 1 })));
  if (decks.length) {
    const found = decks.find((x) => x.deck.id === lastDeckId);
    const { deck, sub, no } = found ?? decks[0];
    const at = Math.min((kidPos[deck.id] ?? 0) + 1, deck.cards.length);
    return {
      where: s.where(subjectName(sub, lang), no),
      title: deckTitle(deck, lang),
      preview: deck.cards.map((c) => kidBig(sub.id, c, lang)).join('  '),
      sub: found ? s.kids.progress(at, deck.cards.length) : s.kids.cards(deck.cards.length, sub.id === 'numbers'),
      href: `/kids/deck/${deck.id}`,
      resume: !!found,
    };
  }

  const last = lastChapterId ? getChapter(lastChapterId) : undefined;
  let chapter = last && last.level === level ? last : undefined;
  if (!chapter) {
    for (const sub of subjects) {
      chapter = chaptersFor(sub.id, level)[0];
      if (chapter) break;
    }
  }
  const sub = chapter ? subjects.find((x) => x.id === chapter.subjectId) : undefined;
  if (!chapter || !sub) return undefined;
  return {
    where: s.where(subjectName(sub, lang), chapter.no),
    title: chapter.title,
    sub: s.answers(qasFor(chapter.id).length),
    href: `/chapter/${chapter.id}`,
    resume: chapter === last,
  };
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: 18 },
  parent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  hello: { marginTop: space.lg, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16 },
  mark: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.deepEdge, alignItems: 'center', justifyContent: 'center' },
  helloText: { flex: 1, fontFamily: fonts.heading, fontSize: 21, lineHeight: 30 },
  now: { backgroundColor: colors.mint, borderRadius: radius.lg, padding: 18, gap: 14 },
  preview: { fontFamily: fonts.headingBold, fontSize: 26, lineHeight: 38, color: colors.deep, marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, rowGap: 18 },
});
