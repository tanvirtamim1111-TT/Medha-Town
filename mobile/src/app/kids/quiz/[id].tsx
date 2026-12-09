import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/Button';
import { DeepCard } from '@/components/bits';
import { Celebrate } from '@/components/Celebrate';
import { Icon } from '@/components/Icon';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { getDeck, getSubject } from '@/content';
import { deckTitle } from '@/lib/i18n';
import { makeQuiz, starsFor } from '@/lib/quiz';
import { kidBig, kidQuizLine, speak } from '@/lib/speak';
import { useApp, useProfile, useStrings } from '@/lib/store';
import { fonts } from '@/theme';
import { themed, useTheme } from '@/theme/useTheme';

// ছোটদের খেলা: শুনে ঠিক বর্ণ বা সংখ্যাটা খুঁজে বের করা। ভুল হলে আবার চেষ্টা, কোনো শাস্তি নেই।
export default function KidsQuiz() {
  const { colors } = useTheme();
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = useProfile();
  const { addStars } = useApp();
  const { s, lang } = useStrings();
  const deck = getDeck(String(id));
  const subject = deck ? getSubject(deck.subjectId) : undefined;
  const cards = deck?.cards ?? [];

  const [round, setRound] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const quiz = useMemo(() => makeQuiz(cards.length), [cards.length, round]);
  const [at, setAt] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [right, setRight] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [won, setWon] = useState<number | null>(null);
  const voice = lang === 'en' ? 'en' : 'bn';

  const item = quiz[at];
  const say = () => {
    if (!subject || !item) return;
    const line = kidQuizLine(subject.id, cards[item.answer], lang);
    speak(line.speech, line.lang);
  };

  // প্রতিটা নতুন প্রশ্নে নিজে থেকেই শোনায়
  useEffect(() => {
    if (won === null) say();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, round, won]);

  if (!deck || !subject || cards.length < 2 || !item) return <Redirect href="/home" />;

  const firstName = profile.name.split(' ')[0];

  function pick(option: number) {
    if (!deck || !item || right !== null || wrong.includes(option)) return;
    if (option !== item.answer) {
      setWrong((w) => [...w, option]);
      speak(s.kids.sayWrong, voice);
      return;
    }
    setRight(option);
    const total = score + (wrong.length ? 0 : 1);
    setScore(total);
    speak(s.kids.sayRight, voice);
    setTimeout(() => {
      if (at + 1 < quiz.length) {
        setAt(at + 1);
        setWrong([]);
        setRight(null);
        return;
      }
      const n = starsFor(total, quiz.length);
      addStars(deck.id, n);
      setWon(n);
      speak(s.kids.done(firstName), voice);
    }, 900);
  }

  function again() {
    setRound((r) => r + 1);
    setAt(0);
    setWrong([]);
    setRight(null);
    setScore(0);
    setWon(null);
  }

  return (
    <Screen top={<TopBar label={deckTitle(deck, lang)} />}>
      {won !== null ? (
        <Celebrate stars={won} title={s.kids.done(firstName)} line={s.kids.score(score, quiz.length)}>
          <Button label={s.kids.playAgain} icon="star" onPress={again} />
          <Button label={s.kids.backToLesson} variant="outline" onPress={() => router.back()} />
        </Celebrate>
      ) : (
        <>
          <View style={styles.head}>
            <T variant="h1" style={{ fontSize: 28, lineHeight: 36 }}>
              {s.kids.quizTitle}
            </T>
            <T variant="sub" color={colors.ink2}>
              {s.kids.question(at + 1, quiz.length)}
            </T>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${Math.round(((at + 1) / quiz.length) * 100)}%` }]} />
            </View>
          </View>

          <Pressable accessibilityRole="button" accessibilityLabel={s.kids.listen} onPress={say}>
            <DeepCard style={styles.prompt}>
              <View style={styles.speaker}>
                <Icon name="sound" size={34} color={colors.deep} />
              </View>
              <T variant="sub" color={colors.onDeep} style={{ flex: 1 }}>
                {s.kids.quizHint}
              </T>
              {/* সংখ্যার খেলায় সব ছবি গোনা যায়, বর্ণের খেলায় একটা ছবি ইঙ্গিত */}
              <T style={subject.id === 'numbers' ? styles.count : styles.picture} accessible={false}>
                {subject.id === 'numbers' ? cards[item.answer].picture : Array.from(cards[item.answer].picture)[0]}
              </T>
            </DeepCard>
          </Pressable>

          <View style={styles.grid}>
            {item.options.map((o) => {
              const label = kidBig(subject.id, cards[o], lang);
              const isWrong = wrong.includes(o);
              const isRight = right === o;
              return (
                <Pressable
                  key={o}
                  accessibilityRole="button"
                  accessibilityLabel={label}
                  accessibilityState={{ disabled: isWrong }}
                  onPress={() => pick(o)}
                  style={({ pressed }) => [
                    styles.option,
                    isWrong ? styles.optionWrong : null,
                    isRight ? styles.optionRight : null,
                    pressed && !isWrong ? { opacity: 0.85 } : null,
                  ]}>
                  <T style={[styles.optionText, isWrong ? { color: colors.ink2 } : null]}>{label}</T>
                  {isRight ? (
                    <View style={styles.tick}>
                      <Icon name="check" size={20} color={colors.onPrimary} />
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </>
      )}
    </Screen>
  );
}

const useStyles = themed(({ colors, card }) => ({
  head: { gap: 4, paddingTop: 4 },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.hairline, overflow: 'hidden', marginTop: 6 },
  fill: { height: '100%', backgroundColor: colors.primary, borderRadius: 3 },
  prompt: { marginTop: 16, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16 },
  speaker: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.onDeep, alignItems: 'center', justifyContent: 'center' },
  picture: { fontSize: 44, lineHeight: 56 },
  count: { fontSize: 22, lineHeight: 30, maxWidth: '42%', textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14, marginTop: 20 },
  option: { ...card, width: '48%', height: 132, alignItems: 'center', justifyContent: 'center', borderRadius: 26 },
  optionWrong: { backgroundColor: colors.dangerSoft, borderColor: colors.dangerLine, opacity: 0.6 },
  optionRight: { backgroundColor: colors.mint, borderColor: colors.primary },
  optionText: { fontFamily: fonts.headingBold, fontSize: 68, lineHeight: 90, color: colors.deep },
  tick: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
