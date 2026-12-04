import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import { getSubject, qasForLevel, type QA } from '@/content';
import { useAds } from '@/lib/ads';
import { bnDigits } from '@/lib/bn';
import { adsAllowed, bookLevel } from '@/lib/classes';
import { FREE_DAILY_QUESTIONS } from '@/lib/quota';
import { bestMatch } from '@/lib/search';
import { useApp, useProfile } from '@/lib/store';
import { askTutor } from '@/lib/tutor';
import { colors, fonts, radius, space } from '@/theme';

type Message =
  | { id: number; kind: 'student'; text: string }
  | { id: number; kind: 'tutor'; text: string }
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
  const [webHeight, setWebHeight] = useState(44);
  // "বুঝিনি" থেকে আসা প্রশ্ন: বইয়ের উত্তর তো দেখাই হয়েছে, তাই সরাসরি স্যারের কাছে
  const draftText = useRef<string | null>(null);
  const scroller = useRef<ScrollViewInstance>(null);

  const level = bookLevel(profile.classId);
  const levelQAs = useMemo(() => qasForLevel(level), [level]);
  const showAds = adsAllowed(profile.classId, premium);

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
            ? 'আজকের প্রশ্ন শেষ। কাল আবার করা যাবে।'
            : `আজকের ${bnDigits(FREE_DAILY_QUESTIONS)}টি প্রশ্ন শেষ। কাল আবার পাবে।`,
        });
        return;
      }
      if (showAds) {
        const watched = await showRewarded();
        if (!watched) {
          push({ id: nextId++, kind: 'notice', text: 'বিজ্ঞাপন শেষ হয়নি, প্রশ্ন পাঠানো হয়নি।' });
          return;
        }
      }
      if (!spendQuestion()) return;

      setBusy(true);
      const typingId = nextId++;
      push({ id: typingId, kind: 'typing' });
      try {
        const reply = await askTutor({ question, classId: profile.classId });
        replace(typingId, { id: typingId, kind: 'tutor', text: reply.text });
      } catch {
        refund();
        replace(typingId, { id: typingId, kind: 'notice', text: 'পাঠানো যায়নি। আবার চেষ্টা করো।' });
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
  const canSend = !!input.trim() && !busy;

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <View style={styles.frame}>
          <View style={styles.header}>
            <View style={styles.sir}>
              <T style={styles.sirText} color={colors.onPrimary}>
                ম
              </T>
            </View>
            <T variant="headline">মেধা স্যার</T>
            <View style={styles.aiTag}>
              <T variant="caption" color={colors.ink2}>
                AI
              </T>
            </View>
            <View style={{ flex: 1 }} />
            <T variant="footnote" color={colors.ink2}>
              আজ {bnDigits(remaining)}টি বাকি
            </T>
          </View>

          <ScrollView
            ref={scroller}
            style={styles.flex}
            contentContainerStyle={[styles.thread, messages.length === 0 ? styles.threadEmpty : null]}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: true })}>
            {messages.length === 0 ? (
              <View style={styles.empty}>
                <View style={[styles.sir, styles.sirBig]}>
                  <T style={[styles.sirText, { fontSize: 26, lineHeight: 38 }]} color={colors.onPrimary}>
                    ম
                  </T>
                </View>
                <T variant="title">কী জানতে চাও?</T>
                <T variant="subhead" color={colors.ink2} align="center">
                  বইয়ের প্রশ্ন বা না বোঝা যেকোনো কিছু
                </T>
                <View style={styles.suggestions}>
                  {suggestions.map((s) => (
                    <Pressable
                      key={s}
                      accessibilityRole="button"
                      onPress={() => setInput(s)}
                      style={({ pressed }) => [styles.suggest, pressed ? { backgroundColor: colors.fill } : null]}>
                      <T variant="subhead" numberOfLines={1}>
                        {s}
                      </T>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            {messages.map((m) => {
              switch (m.kind) {
                case 'student':
                  return (
                    <View key={m.id} style={[styles.bubble, styles.student]}>
                      <T variant="body" color={colors.onPrimary}>
                        {m.text}
                      </T>
                    </View>
                  );
                case 'typing':
                  return (
                    <View key={m.id} style={[styles.bubble, styles.tutor]}>
                      <ActivityIndicator color={colors.ink3} />
                    </View>
                  );
                case 'tutor':
                  return (
                    <View key={m.id} style={[styles.bubble, styles.tutor]}>
                      <T variant="body">{m.text}</T>
                    </View>
                  );
                case 'book':
                  return (
                    <View key={m.id} style={styles.book}>
                      <View style={styles.bookTop}>
                        <Icon name="bookOpen" size={15} color={colors.primary} strokeWidth={2.1} />
                        <T variant="caption" color={colors.primary}>
                          বই থেকে
                        </T>
                        <T variant="caption" color={colors.ink3} numberOfLines={1} style={{ flex: 1 }}>
                          {m.where}
                        </T>
                      </View>
                      <T variant="bodyStrong">{m.qa.q}</T>
                      <T variant="body">{m.qa.a}</T>
                      {!m.escalated ? (
                        <View style={styles.bookFoot}>
                          <Button
                            label="স্যারকে জিজ্ঞেস করো"
                            variant="plain"
                            small
                            disabled={busy}
                            style={{ alignSelf: 'flex-start', marginLeft: -12 }}
                            onPress={() => escalate(m)}
                          />
                        </View>
                      ) : null}
                    </View>
                  );
                case 'notice':
                  return (
                    <View key={m.id} style={styles.notice}>
                      <T variant="footnote" color={colors.ink2} align="center">
                        {m.text}
                      </T>
                      {m.plan ? <Button label="মেধা প্লাস" variant="tinted" small onPress={() => router.push('/plan')} /> : null}
                    </View>
                  );
              }
            })}
          </ScrollView>

          <View style={styles.bar}>
            <View style={styles.inputRow}>
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder="প্রশ্ন লেখো"
                placeholderTextColor={colors.ink3}
                multiline
                maxLength={600}
                {...(Platform.OS === 'web'
                  ? {
                      // ব্রাউজারে বাক্স নিজে বাড়ে না: লেখার মাপ দেখে বাড়ানো হয়
                      numberOfLines: 1,
                      onContentSizeChange: (e) => setWebHeight(e.nativeEvent.contentSize.height),
                    }
                  : null)}
                style={[styles.input, Platform.OS === 'web' ? { height: input ? Math.min(140, Math.max(44, webHeight)) : 44 } : null]}
                accessibilityLabel="প্রশ্ন লেখো"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="পাঠাও"
                disabled={!canSend}
                onPress={submit}
                style={[styles.send, !canSend ? { backgroundColor: colors.fill } : null]}>
                <Icon name="send" size={20} color={canSend ? colors.onPrimary : colors.ink3} strokeWidth={2.2} />
              </Pressable>
            </View>
            <T variant="caption" color={colors.ink3} align="center">
              AI-এর উত্তরে ভুল থাকতে পারে
            </T>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  frame: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    height: 56,
    paddingHorizontal: space.page,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  sir: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sirBig: { width: 56, height: 56, borderRadius: 28, marginBottom: space.sm },
  sirText: { fontFamily: fonts.headingBold, fontSize: 16, lineHeight: 24 },
  aiTag: { borderWidth: 1, borderColor: colors.border, borderRadius: 4, paddingHorizontal: 5 },
  thread: { padding: space.page, gap: space.sm, paddingBottom: space.lg },
  threadEmpty: { flexGrow: 1, justifyContent: 'center' },
  empty: { alignItems: 'center', gap: 2, paddingBottom: space.xl },
  suggestions: { alignSelf: 'stretch', gap: space.sm, marginTop: space.xl },
  suggest: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  bubble: { maxWidth: '84%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 9 },
  student: { backgroundColor: colors.primary, alignSelf: 'flex-end', borderBottomRightRadius: 6 },
  tutor: { backgroundColor: colors.fill, alignSelf: 'flex-start', borderBottomLeftRadius: 6 },
  book: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: 14,
    paddingBottom: 6,
    gap: 6,
    maxWidth: '94%',
    alignSelf: 'flex-start',
  },
  bookTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bookFoot: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, marginTop: 4, paddingTop: 2 },
  notice: { alignItems: 'center', gap: space.sm, paddingVertical: space.sm, paddingHorizontal: space.xl },
  bar: { paddingHorizontal: space.page, paddingTop: space.sm, paddingBottom: 6, gap: 6 },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space.sm },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 140,
    borderRadius: 22,
    backgroundColor: colors.fill,
    paddingHorizontal: space.lg,
    paddingTop: 10,
    paddingBottom: 8,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: colors.ink,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
