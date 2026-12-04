import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { DeepCard } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { getChapter, getQA, qasFor, type QA } from '@/content';
import { bnDigits } from '@/lib/bn';
import { TEACHERS } from '@/lib/prefs';
import { useApp } from '@/lib/store';
import { colors, fonts, radius, space } from '@/theme';

// পড়া ধরা: শিক্ষক প্রশ্ন করেন, খাতায় লেখার মতো করে উত্তর লেখো, তারপর বইয়ের উত্তরের সাথে মেলাও।
// ভুলটা শেষে আবার আসে, আর "আবার দেখা দরকার" তালিকায় ওঠে।

const MAX_QUESTIONS = 5;
const LINE = 34;

type Phase = 'answer' | 'check' | 'done';

export default function Test() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile, prefs, review, recordAnswer, recordTest } = useApp();
  const reviewMode = id === 'review';
  const chapter = reviewMode ? undefined : getChapter(String(id));

  // শুরুতে একবার প্রশ্ন বাছাই; উত্তর দিতে দিতে তালিকা বদলালেও এই সেট একই থাকে
  const [pool] = useState<QA[]>(() =>
    reviewMode
      ? review.map((r) => getQA(r.qaId)).filter((q): q is QA => !!q).slice(0, MAX_QUESTIONS)
      : chapter
        ? qasFor(chapter.id).slice(0, MAX_QUESTIONS)
        : [],
  );
  const [queue, setQueue] = useState<string[]>(() => pool.map((q) => q.id));
  const [pos, setPos] = useState(0);
  const [phase, setPhase] = useState<Phase>(pool.length ? 'answer' : 'done');
  const [text, setText] = useState('');
  const [height, setHeight] = useState(LINE * 3);
  const [first, setFirst] = useState<Record<string, boolean>>({});
  const [retried, setRetried] = useState<string[]>([]);

  if (!profile) return <Redirect href="/welcome" />;
  if (!reviewMode && !chapter) return <Redirect href="/" />;

  const teacher = TEACHERS[prefs.teacher];
  const qa = pool.find((q) => q.id === queue[pos]);
  const index = qa ? pool.indexOf(qa) : -1;
  const isRetry = !!qa && first[qa.id] !== undefined;
  const rightCount = pool.filter((q) => first[q.id] === true).length;
  const pendingRetry = pool
    .map((q, i) => (first[q.id] === false && queue.indexOf(q.id, pos + 1) > pos ? i + 1 : 0))
    .filter(Boolean);

  function judge(right: boolean) {
    if (!qa) return;
    recordAnswer(qa.id, right);
    const nextFirst = first[qa.id] === undefined ? { ...first, [qa.id]: right } : first;
    setFirst(nextFirst);
    let nextQueue = queue;
    if (!right && !retried.includes(qa.id)) {
      nextQueue = [...queue, qa.id];
      setQueue(nextQueue);
      setRetried([...retried, qa.id]);
    }
    setText('');
    setHeight(LINE * 3);
    if (pos + 1 >= nextQueue.length) {
      setPhase('done');
      if (chapter) {
        recordTest({ chapterId: chapter.id, right: pool.filter((q) => nextFirst[q.id] === true).length, total: pool.length });
      }
    } else {
      setPos(pos + 1);
      setPhase('answer');
    }
  }

  const footer =
    phase === 'answer' ? (
      <Button label={text.trim() ? 'উত্তর মেলাও' : 'উত্তর দেখাও'} onPress={() => setPhase('check')} />
    ) : phase === 'check' ? (
      <View style={styles.pair}>
        <Button label="মেলেনি" variant="outline" style={{ flex: 1 }} onPress={() => judge(false)} />
        <Button label="মিলেছে" style={{ flex: 1.3 }} onPress={() => judge(true)} />
      </View>
    ) : (
      <Button label="শেষ" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
    );

  return (
    <Screen edges={['top', 'bottom']} footer={footer}>
      <View style={styles.head}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="ফিরে যাও"
          hitSlop={8}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={({ pressed }) => [styles.back, pressed ? { backgroundColor: colors.mint } : null]}>
          <Icon name="back" size={26} color={colors.ink} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <T variant="h2" style={{ lineHeight: 28 }}>
            পড়া ধরা
          </T>
          <T variant="small" color={colors.ink2} numberOfLines={1}>
            {chapter ? chapter.title : 'আবার দেখা দরকার'}
          </T>
        </View>
        {phase !== 'done' && qa ? (
          <T variant="label" color={colors.deep}>
            প্রশ্ন {bnDigits(index + 1)} / {bnDigits(pool.length)}
          </T>
        ) : null}
      </View>

      {pool.length ? (
        <View style={{ gap: space.sm, marginTop: space.md }}>
          <View style={styles.segs}>
            {pool.map((q) => (
              <View
                key={q.id}
                style={[
                  styles.seg,
                  first[q.id] === true ? { backgroundColor: colors.primary } : null,
                  first[q.id] === false ? { backgroundColor: colors.amber } : null,
                ]}
              />
            ))}
          </View>
          {phase !== 'done' && pendingRetry.length ? (
            <T variant="small" color={colors.ink2}>
              {pendingRetry.map((n) => bnDigits(n)).join(', ')} নম্বর ভুল হয়েছিল। শেষে আবার আসবে।
            </T>
          ) : phase !== 'done' && isRetry ? (
            <T variant="small" color={colors.ink2}>
              এটা আগে ভুল হয়েছিল। আরেকবার চেষ্টা করো।
            </T>
          ) : null}
        </View>
      ) : null}

      {phase === 'done' ? (
        <>
          <DeepCard style={{ marginTop: space.lg, gap: 4 }}>
            <T variant="smallMedium" color={colors.onDeepMuted}>
              পড়া ধরা শেষ
            </T>
            {pool.length ? (
              <T color={colors.onDeep} style={styles.score}>
                {bnDigits(pool.length)}টায় {bnDigits(rightCount)}টা ঠিক
              </T>
            ) : (
              <T variant="body" color={colors.onDeep}>
                এখানে এখনো কোনো প্রশ্ন নেই।
              </T>
            )}
          </DeepCard>
          {pool.some((q) => first[q.id] === false) ? (
            <View style={styles.note}>
              <View style={styles.dot} />
              <T variant="sub" color={colors.inkSoft} style={{ flex: 1 }}>
                ভুলগুলো “আবার দেখা দরকার” তালিকায় রাখা হলো। পরপর দুবার ঠিক হলে সরে যাবে।
              </T>
            </View>
          ) : null}
        </>
      ) : qa ? (
        <>
          <DeepCard style={{ marginTop: space.lg, gap: 8 }}>
            <T variant="smallMedium" color={colors.onDeepMuted}>
              {teacher.name} জিজ্ঞেস করছেন
            </T>
            <T color={colors.onDeep} style={styles.question}>
              {qa.q}
            </T>
          </DeepCard>

          <T variant="label" style={{ marginTop: space.lg, marginBottom: 6, paddingLeft: 4 }}>
            তোমার উত্তর
          </T>
          <View style={[styles.paper, { height: height + 16 }]}>
            {Array.from({ length: Math.ceil(height / LINE) }, (_, i) => (
              <View key={i} style={[styles.rule, { top: 6 + LINE * (i + 1) - 1 }]} />
            ))}
            <View style={styles.margin} />
            <TextInput
              value={text}
              onChangeText={setText}
              editable={phase === 'answer'}
              multiline
              placeholder="এখানে লেখো"
              placeholderTextColor={colors.placeholder}
              accessibilityLabel="তোমার উত্তর"
              {...(Platform.OS === 'web' ? { numberOfLines: 1 } : null)}
              onContentSizeChange={(e) => setHeight(Math.max(LINE * 3, Math.ceil(e.nativeEvent.contentSize.height / LINE) * LINE))}
              style={[styles.write, { height }]}
            />
          </View>

          {phase === 'check' ? (
            <View style={styles.answer}>
              <View style={styles.answerHead}>
                <View style={styles.bookMark}>
                  <Icon name="book" size={15} color={colors.white} />
                </View>
                <T variant="label" color={colors.deep}>
                  বইয়ের উত্তর
                </T>
              </View>
              <T variant="body" color={colors.deep}>
                {qa.a}
              </T>
              <T variant="label" color={colors.deep} style={{ marginTop: 4 }}>
                তোমার উত্তর মিলেছে?
              </T>
            </View>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: space.md },
  back: { width: 44, height: 44, borderRadius: 22, marginLeft: -10, alignItems: 'center', justifyContent: 'center' },
  segs: { flexDirection: 'row', gap: 5 },
  seg: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.hairline },
  question: { fontFamily: fonts.heading, fontSize: 20, lineHeight: 31 },
  score: { fontFamily: fonts.headingBold, fontSize: 30, lineHeight: 40 },
  paper: {
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: 14,
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
  rule: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: '#DCEAF2' },
  margin: { position: 'absolute', top: 0, bottom: 0, left: 20, width: 1.5, backgroundColor: '#F1B8B8' },
  write: {
    marginTop: 6,
    marginLeft: 30,
    marginRight: 14,
    padding: 0,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: LINE,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  answer: { marginTop: 14, backgroundColor: colors.mint, borderRadius: radius.lg - 2, padding: 14, gap: 8 },
  answerHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bookMark: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  pair: { flexDirection: 'row', gap: space.sm },
  note: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: space.lg },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.amber, marginTop: 8 },
});
