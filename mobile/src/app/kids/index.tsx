import { router } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Button } from '@/components/Button';
import { BookCover, DeepCard, SectionTitle } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { chaptersFor, decksForLevel, getChapter, qasFor, subjectsFor, type Subject } from '@/content';
import { bookLevel, type BookLevel } from '@/lib/classes';
import { deckTitle, levelName, subjectMark, subjectName, type Lang, type Strings } from '@/lib/i18n';
import { kidBig } from '@/lib/speak';
import { useApp, useProfile, useStrings } from '@/lib/store';
import { colors, fonts, space } from '@/theme';

// নার্সারি থেকে চতুর্থ শ্রেণি, সবার একই পাতা: ওপরে যেখানে ছিল সেখান থেকে চালিয়ে যাওয়া, নিচে বইয়ের তাক।
// নার্সারি-কেজির বইয়ে পাঠ (বর্ণ, সংখ্যা), প্রথম থেকে চতুর্থের বইয়ে অধ্যায়। কোনো বিজ্ঞাপন বা AI নেই।
export default function KidsHome() {
  const profile = useProfile();
  const { now: clock, lastChapterId, lastDeckId, kidPos, seen } = useApp();
  const { s, lang } = useStrings();
  const { width } = useWindowDimensions();
  const level = bookLevel(profile.classId);
  const firstName = profile.name.split(' ')[0];
  const subjects = subjectsFor(profile.classId, null);
  const coverWidth = Math.floor((Math.min(width, 560) - space.page * 2 - 14) / 2);
  const now = nowCard(subjects, level, s, lang, lastChapterId, lastDeckId, kidPos);

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="h1" numberOfLines={2}>
            {s.greeting(clock)}, {firstName}
          </T>
          <T variant="sub" color={colors.ink2}>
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

      {now ? (
        <DeepCard style={styles.hero}>
          <T variant="smallMedium" color={colors.onDeepMuted} numberOfLines={1}>
            {now.resume ? s.continue : s.startHere} · {now.where}
          </T>
          <View style={styles.heroRow}>
            <View style={{ flex: 1, gap: 4 }}>
              <T style={styles.heroTitle} color={colors.onDeep} numberOfLines={2}>
                {now.title}
              </T>
              <T variant="sub" color={colors.onDeepSoft}>
                {now.sub}
              </T>
            </View>
            {now.tile ? (
              <View style={styles.tile} accessible={false}>
                <T style={styles.tileBig}>{now.tile.big}</T>
                <T style={styles.tilePicture}>{now.tile.picture}</T>
              </View>
            ) : (
              <BookCover title="" tone={now.subject.tone} width={64} height={84} art={subjectMark(now.subject, lang)} />
            )}
          </View>
          {now.progress !== undefined ? (
            <View style={styles.heroTrack}>
              <View style={[styles.heroFill, { width: `${Math.round(now.progress * 100)}%` }]} />
            </View>
          ) : null}
          <Button
            label={now.resume ? s.continue : s.openLesson}
            variant="light"
            icon="forward"
            onPress={() => router.push(now.href)}
            style={{ marginTop: 4 }}
          />
        </DeepCard>
      ) : null}

      <SectionTitle title={s.myBooks} />
      <View style={styles.grid}>
        {subjects.map((sub) => {
          const name = subjectName(sub, lang);
          let foot: string;
          let done = 0;
          let total = 0;
          if (sub.kidCards) {
            for (const d of decksForLevel(sub.id, level)) {
              total += d.cards.length;
              if (d.id in kidPos) done += Math.min(kidPos[d.id] + 1, d.cards.length);
            }
            foot = total ? s.kids.cards(total, sub.id === 'numbers') : s.comingSoon;
          } else {
            const chapters = chaptersFor(sub.id, level);
            total = chapters.length;
            done = chapters.filter((c) => seen.includes(c.id)).length;
            foot = total ? s.chapters(total) : s.comingSoon;
          }
          return (
            <Pressable
              key={sub.id}
              accessibilityRole="button"
              accessibilityLabel={name}
              onPress={() => router.push(`/subject/${sub.id}`)}
              style={({ pressed }) => [{ width: coverWidth, gap: space.sm }, pressed ? { opacity: 0.8 } : null]}>
              <BookCover
                title={name}
                foot={levelName(s, profile.classId)}
                tone={sub.tone}
                width={coverWidth}
                height={150}
                art={subjectMark(sub, lang)}
              />
              <T variant="small" color={colors.ink2}>
                {foot}
              </T>
              {total ? (
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${Math.round((done / total) * 100)}%` }]} />
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

type Now = {
  where: string;
  title: string;
  sub: string;
  href: string;
  resume: boolean;
  subject: Subject;
  /** নার্সারি-কেজি: যে কার্ডে আছে, তার বর্ণ আর ছবি */
  tile?: { big: string; picture: string };
  /** ০ থেকে ১; শুধু চালু পাঠে */
  progress?: number;
};

/** ওপরের কার্ড: শেষ খোলা পাঠ বা অধ্যায়, না থাকলে প্রথম বইয়ের প্রথমটা */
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
    const pos = Math.min(found ? (kidPos[deck.id] ?? 0) : 0, deck.cards.length - 1);
    const card = deck.cards[pos];
    return {
      where: s.where(subjectName(sub, lang), no),
      title: deckTitle(deck, lang),
      sub: found ? s.kids.progress(pos + 1, deck.cards.length) : s.kids.cards(deck.cards.length, sub.id === 'numbers'),
      href: `/kids/deck/${deck.id}`,
      resume: !!found,
      subject: sub,
      tile: card ? { big: kidBig(sub.id, card, lang), picture: Array.from(card.picture)[0] ?? '' } : undefined,
      progress: found ? (pos + 1) / deck.cards.length : undefined,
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
    subject: sub,
  };
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: 18 },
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
  hero: { marginTop: 20, gap: 12, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 18 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroTitle: { fontFamily: fonts.heading, fontSize: 26, lineHeight: 36 },
  tile: {
    width: 92,
    height: 104,
    borderRadius: 20,
    backgroundColor: colors.onDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileBig: { fontFamily: fonts.headingBold, fontSize: 44, lineHeight: 56, color: colors.deep },
  tilePicture: { fontSize: 26, lineHeight: 32 },
  heroTrack: { height: 6, borderRadius: 3, backgroundColor: colors.deepEdge, overflow: 'hidden' },
  heroFill: { height: '100%', backgroundColor: colors.onDeepSoft, borderRadius: 3 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, rowGap: 20 },
  track: { height: 5, borderRadius: 3, backgroundColor: colors.hairline, overflow: 'hidden', marginTop: -2 },
  fill: { height: '100%', backgroundColor: colors.primary, borderRadius: 3 },
});
