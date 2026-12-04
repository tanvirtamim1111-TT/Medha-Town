import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Badge, QuotaDots } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import { getSubject, qasForLevel, type QA } from '@/content';
import { useAds } from '@/lib/ads';
import { bnDigits } from '@/lib/bn';
import { adsAllowed, bookLevel } from '@/lib/classes';
import { dailyLimit } from '@/lib/quota';
import { bestMatch } from '@/lib/search';
import { useApp, useProfile } from '@/lib/store';
import { askTutor } from '@/lib/tutor';
import { colors, fonts, radius, space } from '@/theme';

type Message =
  | { id: number; kind: 'student'; text: string }
  | { id: number; kind: 'tutor'; text: string; placeholder: boolean }
  | { id: number; kind: 'typing' }
  | { id: number; kind: 'book'; qa: QA; where: string; question: string; escalated: boolean }
  | { id: number; kind: 'notice'; text: string; plan?: boolean };

let nextId = 1;

export default function Ask() {
  const profile = useProfile();
  const { remaining, premium, spendQuestion, refund, draft, setDraft } = useApp();
  const { showRewarded } = useAds();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  // "বুঝিনি" থেকে আসা প্রশ্ন: বইয়ের উত্তর তো দেখাই হয়েছে, তাই সরাসরি স্যারের কাছে
  const draftText = useRef<string | null>(null);
  const scroller = useRef<ScrollViewInstance>(null);

  const level = bookLevel(profile.classId);
  const levelQAs = useMemo(() => qasForLevel(level), [level]);
  const showAds = adsAllowed(profile.classId, premium);
  const limit = dailyLimit(premium);

  // অন্য পাতা থেকে "বুঝিনি" চাপলে প্রশ্নটা এখানে বসে যায়
  useFocusEffect(
    useCallback(() => {
      if (draft) {
        setInput(draft);
        draftText.current = draft.trim();
        setDraft(null);
      }
    }, [draft, setDraft]),
  );

  const push = useCallback((m: Message) => setMessages((prev) => [...prev, m]), []);
  const replace = useCallback((id: number, m: Message) => setMessages((prev) => prev.map((x) => (x.id === id ? m : x))), []);

  const askSir = useCallback(
    async (question: string) => {
      if (remaining <= 0) {
        push({
          id: nextId++,
          kind: 'notice',
          plan: !premium,
          text: premium
            ? 'আজকের সব প্রশ্ন শেষ। কাল আবার করা যাবে।'
            : 'আজকের ৩টা প্রশ্ন শেষ। কাল আবার ৩টা পাবে। বইয়ের রেডি উত্তর এখনো ফ্রি।',
        });
        return;
      }
      if (showAds) {
        const watched = await showRewarded();
        if (!watched) {
          push({ id: nextId++, kind: 'notice', text: 'বিজ্ঞাপন পুরো দেখলে তবেই প্রশ্নটা যাবে। তোমার প্রশ্ন গোনা হয়নি।' });
          return;
        }
      }
      if (!spendQuestion()) return;

      setBusy(true);
      const typingId = nextId++;
      push({ id: typingId, kind: 'typing' });
      try {
        const reply = await askTutor({ question, classId: profile.classId });
        replace(typingId, { id: typingId, kind: 'tutor', text: reply.text, placeholder: reply.placeholder });
      } catch {
        refund();
        replace(typingId, {
          id: typingId,
          kind: 'notice',
          text: 'ইন্টারনেটে সমস্যা হয়েছে। প্রশ্নটা গোনা হয়নি, একটু পরে আবার পাঠাও।',
        });
      } finally {
        setBusy(false);
      }
    },
    [premium, profile.classId, push, refund, remaining, replace, showAds, showRewarded, spendQuestion],
  );

  const submit = useCallback(async () => {
    const question = input.trim();
    if (!question || busy) return;
    setInput('');
    push({ id: nextId++, kind: 'student', text: question });

    const skipBook = draftText.current !== null && draftText.current === question;
    draftText.current = null;
    if (!skipBook) {
      const match = bestMatch(question, levelQAs);
      if (match) {
        const subject = getSubject(match.item.chapter.subjectId);
        push({
          id: nextId++,
          kind: 'book',
          qa: match.item,
          where: `${subject?.name ?? ''}, ${match.item.chapter.title}`,
          question,
          escalated: false,
        });
        return;
      }
    }
    await askSir(question);
  }, [askSir, busy, input, levelQAs, push]);

  const escalate = useCallback(
    async (m: Extract<Message, { kind: 'book' }>) => {
      replace(m.id, { ...m, escalated: true });
      await askSir(m.question);
    },
    [askSir, replace],
  );

  const suggestions = levelQAs.slice(0, 2).map((q) => q.q);

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <View style={styles.frame}>
          <View style={styles.header}>
            <View style={styles.sir}>
              <T variant="heading" color={colors.onPrimary}>
                স
              </T>
            </View>
            <View style={{ flex: 1 }}>
              <T variant="heading">মেধা স্যার</T>
              <T variant="caption" color={colors.inkMuted}>
                AI শিক্ষক, মানুষ না
              </T>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 4 }}>
              {limit <= 5 ? <QuotaDots used={limit - remaining} total={limit} /> : null}
              <T variant="caption" color={colors.inkMuted}>
                আজ বাকি {bnDigits(remaining)}টা
              </T>
            </View>
          </View>

          <ScrollView
            ref={scroller}
            style={styles.flex}
            contentContainerStyle={styles.thread}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: true })}>
            <View style={[styles.bubble, styles.tutor]}>
              <T variant="body" color={colors.onPrimary}>
                আমি মেধা স্যার, একজন AI শিক্ষক। বইয়ের প্রশ্ন বা না বোঝা যেকোনো কিছু লেখো। আগে বইয়ের রেডি উত্তরে খুঁজে দেখব, সেটা সবসময় ফ্রি। না পেলে আমি নিজে বুঝিয়ে দেব।
              </T>
            </View>
            <T variant="caption" color={colors.inkMuted} style={{ marginBottom: space.sm }}>
              AI-এর উত্তরে ভুল থাকতে পারে। সন্দেহ হলে শিক্ষককে জিজ্ঞেস করো।
            </T>

            {messages.length === 0 && suggestions.length > 0 ? (
              <View style={{ gap: space.sm }}>
                <T variant="caption" color={colors.inkMuted}>
                  যেমন:
                </T>
                {suggestions.map((s) => (
                  <Pressable
                    key={s}
                    accessibilityRole="button"
                    onPress={() => setInput(s)}
                    style={({ pressed }) => [styles.suggest, pressed ? { backgroundColor: colors.surfaceAlt } : null]}>
                    <T variant="small" color={colors.primary}>
                      {s}
                    </T>
                  </Pressable>
                ))}
              </View>
            ) : null}

            {messages.map((m) => {
              switch (m.kind) {
                case 'student':
                  return (
                    <View key={m.id} style={[styles.bubble, styles.student]}>
                      <T variant="body">{m.text}</T>
                    </View>
                  );
                case 'typing':
                  return (
                    <View key={m.id} style={[styles.bubble, styles.tutor, styles.typing]}>
                      <ActivityIndicator color={colors.onPrimary} />
                      <T variant="small" color={colors.onPrimaryMuted}>
                        মেধা স্যার লিখছেন…
                      </T>
                    </View>
                  );
                case 'tutor':
                  return (
                    <View key={m.id} style={[styles.bubble, styles.tutor]}>
                      {m.placeholder ? <Badge label="পরীক্ষামূলক" tone="gold" /> : null}
                      <T variant="body" color={colors.onPrimary}>
                        {m.text}
                      </T>
                    </View>
                  );
                case 'book':
                  return (
                    <View key={m.id} style={styles.bookCard}>
                      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                        <Badge label="বইয়ের রেডি উত্তর" icon="bookOpen" />
                        {m.qa.sample ? <Badge label="নমুনা" tone="gold" /> : null}
                        {m.qa.verified ? <Badge label="শিক্ষকের যাচাই করা" icon="check" /> : null}
                      </View>
                      <T variant="caption" color={colors.inkMuted}>
                        {m.where}
                      </T>
                      <T variant="label">{m.qa.q}</T>
                      <T variant="body" style={styles.answer}>
                        {m.qa.a}
                      </T>
                      {!m.escalated ? (
                        <Button
                          label="এতে হয়নি, স্যারকে জিজ্ঞেস করি"
                          variant="secondary"
                          compact
                          disabled={busy}
                          onPress={() => escalate(m)}
                        />
                      ) : null}
                    </View>
                  );
                case 'notice':
                  return (
                    <View key={m.id} style={styles.notice}>
                      <T variant="small" color={colors.goldInk}>
                        {m.text}
                      </T>
                      {m.plan ? (
                        <Button label="প্ল্যান দেখো" variant="secondary" compact onPress={() => router.push('/plan')} />
                      ) : null}
                    </View>
                  );
              }
            })}
          </ScrollView>

          <View style={styles.bar}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="প্রশ্ন লেখো"
              placeholderTextColor="#7D9186"
              multiline
              maxLength={600}
              style={styles.input}
              accessibilityLabel="প্রশ্ন লেখো"
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="পাঠাও"
              disabled={!input.trim() || busy}
              onPress={submit}
              style={[styles.send, !input.trim() || busy ? { opacity: 0.4 } : null]}>
              <Icon name="send" size={20} color={colors.onPrimary} />
            </Pressable>
          </View>
          {showAds ? (
            <T variant="caption" color={colors.inkMuted} align="center" style={{ paddingBottom: 6 }}>
              বইয়ে না পেলে, একটা ছোট বিজ্ঞাপন দেখে স্যারকে প্রশ্ন
            </T>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1 },
  frame: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.page,
    paddingVertical: space.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineSoft,
  },
  sir: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thread: { padding: space.page, gap: space.md, paddingBottom: space.xl },
  bubble: { maxWidth: '88%', borderRadius: radius.lg, paddingHorizontal: 16, paddingVertical: 12, gap: 6 },
  tutor: { backgroundColor: colors.primaryDark, alignSelf: 'flex-start', borderTopLeftRadius: 6 },
  student: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignSelf: 'flex-end',
    borderTopRightRadius: 6,
  },
  typing: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  bookCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    padding: space.lg,
    gap: space.sm,
  },
  answer: { backgroundColor: colors.white, borderRadius: radius.md, padding: space.md },
  notice: { backgroundColor: colors.goldSoft, borderRadius: radius.md, padding: space.md, gap: space.sm },
  suggest: {
    alignSelf: 'flex-start',
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space.sm,
    paddingHorizontal: space.page,
    paddingTop: space.sm,
    paddingBottom: space.sm,
    borderTopWidth: 1,
    borderTopColor: colors.lineSoft,
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 140,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.line,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 10,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: colors.ink,
  },
  send: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
