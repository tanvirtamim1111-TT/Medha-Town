import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/Button';
import { DeepCard, SirBadge } from '@/components/bits';
import { Celebrate } from '@/components/Celebrate';
import { Icon, type IconName } from '@/components/Icon';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { getDeck, getSubject } from '@/content';
import { deckTitle, subjectName } from '@/lib/i18n';
import { kidBig, kidLine, kidWord, speak } from '@/lib/speak';
import { useApp, useProfile, useStrings } from '@/lib/store';
import { fonts } from '@/theme';
import { themed, useTheme } from '@/theme/useTheme';

// নার্সারি-কেজির একটা পাঠ: একটা করে বর্ণ বা সংখ্যা, ছবি, শুনে শেখা।
export default function KidsDeck() {
  const { colors } = useTheme();
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = useProfile();
  const { prefs, kidPos, setKidPos, stars, addStars } = useApp();
  // শেষ কার্ডের পর "শাবাশ!" পাতা
  const [finished, setFinished] = useState(false);
  const { s, lang } = useStrings();
  const deck = getDeck(String(id));
  const subject = deck ? getSubject(deck.subjectId) : undefined;
  const cards = deck?.cards ?? [];
  const pos = deck ? Math.min(kidPos[deck.id] ?? 0, Math.max(0, cards.length - 1)) : 0;

  // খুললেই এটা "শেষ খোলা পাঠ", তাই বাড়ির পাতায় "চালিয়ে যাও" এখানেই নিয়ে আসে
  useEffect(() => {
    if (deck) setKidPos(deck.id, pos);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck?.id]);

  if (!deck || !subject || !cards.length) return <Redirect href="/home" />;

  const card = cards[pos];
  const line = kidLine(subject.id, card, lang, profile.name.split(' ')[0]);
  const big = kidBig(subject.id, card, lang);
  const word = kidWord(subject.id, card, lang);
  const pictures = Array.from(card.picture);
  const teacher = s.teachers[prefs.teacher];
  const last = pos === cards.length - 1;

  const firstName = profile.name.split(' ')[0];

  function finish() {
    if (!deck) return;
    addStars(deck.id, 1);
    setFinished(true);
    speak(s.kids.done(firstName), lang === 'en' ? 'en' : 'bn');
  }

  function go(index: number) {
    if (!deck || !subject) return;
    setFinished(false);
    setKidPos(deck.id, index);
    const next = kidLine(subject.id, cards[index], lang);
    speak(next.speech, next.lang);
  }

  return (
    <Screen top={<TopBar label={subjectName(subject, lang)} />}>
      <View style={styles.head}>
        <T variant="h1" style={{ fontSize: 28, lineHeight: 36 }}>
          {deckTitle(deck, lang)}
        </T>
        <T variant="sub" color={colors.ink2}>
          {s.kids.progress(pos + 1, cards.length)}
        </T>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${Math.round(((pos + 1) / cards.length) * 100)}%` }]} />
        </View>
      </View>

      {finished ? (
        <Celebrate
          stars={stars[deck.id] ?? 1}
          title={s.kids.done(firstName)}
          line={s.kids.learned(s.kids.cards(cards.length, subject.id === 'numbers'))}>
          <Button label={s.kids.play} icon="star" onPress={() => router.push(`/kids/quiz/${deck.id}`)} />
          <Button label={s.kids.learnAgain} variant="outline" onPress={() => go(0)} />
        </Celebrate>
      ) : (
        <>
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
              label={last ? s.kids.finish : s.kids.next}
              icon={last ? 'check' : 'forward'}
              filled
              onPress={() => (last ? finish() : go(pos + 1))}
            />
          </View>

          <View style={styles.all}>
            <T variant="sub" color={colors.ink2}>
              {s.kids.lesson}
            </T>
            <View style={styles.allRow}>
              {cards.map((c, i) => {
                const on = i === pos;
                const done = i < pos;
                const label = kidBig(subject.id, c, lang);
                return (
                  <Pressable
                    key={i}
                    accessibilityRole="button"
                    accessibilityLabel={label}
                    accessibilityState={{ selected: on }}
                    onPress={() => go(i)}
                    style={[styles.step, done ? styles.stepDone : null, on ? styles.stepOn : null]}>
                    <T style={[styles.stepText, { color: on ? colors.onDeep : done ? colors.primary : colors.inkSoft }]}>{label}</T>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </>
      )}
    </Screen>
  );
}

function KidButton({ label, icon, filled, onPress }: { label: string; icon: IconName; filled?: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  const styles = useStyles();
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

const useStyles = themed(({ colors, card, look }) => ({
  head: { gap: 4, paddingTop: 4 },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.hairline, overflow: 'hidden', marginTop: 6 },
  fill: { height: '100%', backgroundColor: colors.primary, borderRadius: 3 },
  say: { marginTop: 16, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16 },
  sayText: { flex: 1, fontFamily: fonts.heading, fontSize: 20, lineHeight: 29 },
  card: {
    ...card,
    marginTop: 18,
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
    borderColor: look === 'play' ? colors.outline : colors.primary,
    borderBottomWidth: look === 'play' ? 5 : 2,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  kidBtnFilled: { backgroundColor: colors.primary },
  kidBtnText: { fontFamily: fonts.heading, fontSize: 23, lineHeight: 32 },
  all: { alignItems: 'center', gap: 10, marginTop: 26 },
  allRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  step: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDone: { backgroundColor: colors.mint, borderColor: colors.mint },
  stepOn: { backgroundColor: colors.deep, borderColor: colors.deep },
  stepText: { fontFamily: fonts.headingBold, fontSize: 28, lineHeight: 40 },
}));
