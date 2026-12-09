import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Button } from '@/components/Button';
import { BookCover, DeepCard, SectionTitle, Segmented, SirBadge } from '@/components/bits';
import { Icon, Logo, type IconName } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { chaptersFor, decksFor, getChapter, getSubject, qasFor, subjectsFor, type Chapter, type Subject } from '@/content';
import { bookLevel } from '@/lib/classes';
import { levelName, subjectName } from '@/lib/i18n';
import { kidBig, kidLine, kidWord, speak } from '@/lib/speak';
import { useApp, useProfile, useStrings } from '@/lib/store';
import { colors, fonts, radius, space } from '@/theme';

// নার্সারি থেকে চতুর্থ শ্রেণি: বড় অক্ষর, বড় বোতাম, কোনো বিজ্ঞাপন বা AI নেই।
// নার্সারি-কেজি ছবি দেখে বর্ণ শেখে; প্রথম থেকে চতুর্থ বই খুলে পড়ে।
export default function KidsHome() {
  const profile = useProfile();
  const subjects = subjectsFor(profile.classId, null);
  const cardSubjects = subjects.filter((x) => x.kidCards);
  return cardSubjects.length ? <Letters subjects={cardSubjects} /> : <Books subjects={subjects} />;
}

function Header({ sub }: { sub?: string }) {
  const profile = useProfile();
  const { s } = useStrings();
  return (
    <View style={styles.top}>
      <View style={{ flex: 1 }}>
        <T variant="h2" style={{ fontSize: 22 }} numberOfLines={1}>
          {profile.name.split(' ')[0]}
        </T>
        {sub ? (
          <T variant="small" color={colors.ink2}>
            {sub}
          </T>
        ) : null}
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
  );
}

/** নার্সারি-কেজি: একটা করে বর্ণ, ছবি, শুনে শেখা */
function Letters({ subjects }: { subjects: Subject[] }) {
  const profile = useProfile();
  const { prefs, kidPos, setKidPos } = useApp();
  const { s, lang } = useStrings();
  const [subjectId, setSubjectId] = useState(subjects[0].id);
  const level = bookLevel(profile.classId);
  const firstName = profile.name.split(' ')[0];
  const teacher = s.teachers[prefs.teacher];

  const subject = subjects.find((x) => x.id === subjectId) ?? subjects[0];
  const decks = decksFor(subject.id);
  const own = decks.filter((d) => d.level === level);
  const cards = (own.length ? own : decks).flatMap((d) => d.cards);
  const pos = Math.min(kidPos[subject.id] ?? 0, Math.max(0, cards.length - 1));
  const card = cards[pos];

  if (!card) return <Screen>{<Header />}</Screen>;

  const line = kidLine(subject.id, card, lang, firstName);
  const big = kidBig(subject.id, card, lang);
  const word = kidWord(subject.id, card, lang);
  const pictures = Array.from(card.picture);
  const today = [0, 1, 2].map((k) => (pos + k) % cards.length).filter((v, i, a) => a.indexOf(v) === i);

  function go(index: number) {
    setKidPos(subject.id, index);
    const next = kidLine(subject.id, cards[index], lang);
    speak(next.speech, next.lang);
  }

  return (
    <Screen>
      <Header />

      {subjects.length > 1 ? (
        <View style={{ marginTop: 14 }}>
          <Segmented
            options={subjects.map((x) => ({ id: x.id, label: subjectName(x, lang) }))}
            value={subject.id}
            onChange={setSubjectId}
          />
        </View>
      ) : null}

      <Pressable accessibilityRole="button" accessibilityLabel={line.text} onPress={() => speak(line.speech, line.lang)}>
        <DeepCard style={styles.say}>
          <SirBadge size={52} light letter={teacher.initial} />
          <T style={styles.sayText} color={colors.onDeep}>
            {line.text}
          </T>
          <Icon name="sound" size={26} color={colors.onDeepSoft} />
        </DeepCard>
      </Pressable>

      <View style={styles.card} accessibilityLabel={`${big}, ${word}`}>
        <View style={[styles.cardRow, pictures.length > 1 ? { flexDirection: 'column', gap: 0 } : null]}>
          <T style={styles.big}>{big}</T>
          <T style={pictures.length > 1 ? styles.pictures : styles.picture}>{card.picture}</T>
        </View>
        <T style={styles.word}>{word}</T>
      </View>

      <View style={styles.pair}>
        <KidButton label={s.kids.listen} icon="speaker" onPress={() => speak(line.speech, line.lang)} />
        <KidButton
          label={pos === cards.length - 1 ? s.kids.again : s.kids.next}
          icon={pos === cards.length - 1 ? 'check' : 'forward'}
          filled
          onPress={() => go((pos + 1) % cards.length)}
        />
      </View>

      <View style={styles.today}>
        <T variant="sub" color={colors.ink2}>
          {s.kids.today}
        </T>
        <View style={styles.todayRow} accessibilityLabel={s.kids.today}>
          {today.map((i) => {
            const on = i === pos;
            return (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={kidBig(subject.id, cards[i], lang)}
                accessibilityState={{ selected: on }}
                onPress={() => go(i)}
                style={[styles.step, on ? styles.stepOn : null]}>
                <T style={[styles.stepText, { color: on ? colors.onDeep : colors.inkSoft }]}>{kidBig(subject.id, cards[i], lang)}</T>
              </Pressable>
            );
          })}
        </View>
      </View>
    </Screen>
  );
}

/** প্রথম থেকে চতুর্থ: বইয়ের তাক, শেষ যেখানে ছিল */
function Books({ subjects }: { subjects: Subject[] }) {
  const profile = useProfile();
  const { lastChapterId } = useApp();
  const { s, lang } = useStrings();
  const { width } = useWindowDimensions();
  const level = bookLevel(profile.classId);
  const firstName = profile.name.split(' ')[0];
  const coverWidth = Math.floor((Math.min(width, 560) - space.page * 2 - 14) / 2);

  const last = lastChapterId ? getChapter(lastChapterId) : undefined;
  let current: Chapter | undefined = last && last.level === level ? last : undefined;
  if (!current) {
    for (const sub of subjects) {
      current = chaptersFor(sub.id, level)[0];
      if (current) break;
    }
  }
  const currentSubject = current ? getSubject(current.subjectId) : undefined;

  return (
    <Screen>
      <Header sub={s.classes[profile.classId]} />

      <DeepCard style={styles.hello}>
        <View style={styles.mark}>
          <Logo width={30} color={colors.onDeepSoft} accent={colors.onDeepSoft} />
        </View>
        <T style={styles.helloText} color={colors.onDeep}>
          {s.kids.read(firstName)}
        </T>
      </DeepCard>

      {current && currentSubject ? (
        <>
          <SectionTitle title={current === last ? s.continue : s.startHere} />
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

      <SectionTitle title={s.myBooks} />
      <View style={styles.grid}>
        {subjects.map((sub) => {
          const count = chaptersFor(sub.id, level).length;
          const name = subjectName(sub, lang);
          return (
            <Pressable
              key={sub.id}
              accessibilityRole="button"
              accessibilityLabel={name}
              onPress={() => router.push(`/subject/${sub.id}`)}
              style={({ pressed }) => [{ width: coverWidth, gap: space.sm }, pressed ? { opacity: 0.8 } : null]}>
              <BookCover title={name} foot={levelName(s, profile.classId)} tone={sub.tone} width={coverWidth} height={136} />
              <T variant="small" color={colors.ink2}>
                {count ? s.chapters(count) : s.comingSoon}
              </T>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

function KidButton({ label, icon, filled, onPress }: { label: string; icon: IconName; filled?: boolean; onPress: () => void }) {
  const fg = filled ? colors.onPrimary : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.kidBtn, filled ? styles.kidBtnFilled : null, pressed ? { opacity: 0.85 } : null]}>
      <Icon name={icon} size={40} color={fg} strokeWidth={2} />
      <T style={[styles.kidBtnText, { color: fg }]}>{label}</T>
    </Pressable>
  );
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
  say: { marginTop: 16, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16 },
  sayText: { flex: 1, fontFamily: fonts.heading, fontSize: 20, lineHeight: 29 },
  card: {
    marginTop: 18,
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: 28,
    paddingTop: 14,
    paddingBottom: 18,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18 },
  big: { fontFamily: fonts.headingBold, fontSize: 132, lineHeight: 172, color: colors.deep },
  picture: { fontSize: 96, lineHeight: 120 },
  pictures: { fontSize: 40, lineHeight: 52, textAlign: 'center' },
  word: { fontFamily: fonts.heading, fontSize: 38, lineHeight: 50, color: colors.ink },
  pair: { flexDirection: 'row', gap: 14, marginTop: 20 },
  kidBtn: {
    flex: 1,
    height: 120,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  kidBtnFilled: { backgroundColor: colors.primary },
  kidBtnText: { fontFamily: fonts.heading, fontSize: 23, lineHeight: 32 },
  today: { alignItems: 'center', gap: 10, marginTop: 26 },
  todayRow: { flexDirection: 'row', gap: 14 },
  step: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepOn: { backgroundColor: colors.deep, borderColor: colors.deep },
  stepText: { fontFamily: fonts.headingBold, fontSize: 30, lineHeight: 42 },
  hello: { marginTop: space.lg, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16 },
  mark: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.deepEdge, alignItems: 'center', justifyContent: 'center' },
  helloText: { flex: 1, fontFamily: fonts.heading, fontSize: 21, lineHeight: 30 },
  now: { backgroundColor: colors.mint, borderRadius: radius.lg, padding: 18, gap: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, rowGap: 18 },
});
