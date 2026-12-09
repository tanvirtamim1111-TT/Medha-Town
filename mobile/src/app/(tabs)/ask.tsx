import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Pill } from '@/components/Button';
import { SirBadge } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { T } from '@/components/Text';
import { getSubject, qasForLevel, type QA } from '@/content';
import { useAds } from '@/lib/ads';
import { adsAllowed, bookLevel, hasTutor } from '@/lib/classes';
import { subjectName } from '@/lib/i18n';
import { FREE_DAILY_QUESTIONS } from '@/lib/quota';
import { bestMatch } from '@/lib/search';
import { useApp, useProfile, useStrings } from '@/lib/store';
import { askTutor } from '@/lib/tutor';
import { fonts, space } from '@/theme';
import { themed, useTheme } from '@/theme/useTheme';

type Message =
  | { id: number; kind: 'student'; text: string }
  | { id: number; kind: 'tutor'; text: string }
  | { id: number; kind: 'typing' }
  | { id: number; kind: 'book'; qa: QA; where: string; question: string; escalated: boolean }
  | { id: number; kind: 'notice'; text: string; plan?: boolean };

let nextId = 1;

export default function Ask() {
  const { colors } = useTheme();
  const styles = useStyles();
  const profile = useProfile();
  const { remaining, premium, spendQuestion, refund, draft, setDraft, prefs } = useApp();
  const { s, lang } = useStrings();
  const teacher = s.teachers[prefs.teacher];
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
  // নার্সারি থেকে চতুর্থ: AI নেই, শুধু শিক্ষকের যাচাই করা বইয়ের উত্তর খোঁজা
  const tutor = hasTutor(profile.classId);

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
          text: premium ? s.ask.usedPlus : s.ask.usedFree(FREE_DAILY_QUESTIONS),
        });
        return;
      }
      if (showAds) {
        const watched = await showRewarded();
        if (!watched) {
          push({ id: nextId++, kind: 'notice', text: s.ask.adCut });
          return;
        }
      }
      if (!spendQuestion()) return;

      setBusy(true);
      const typingId = nextId++;
      push({ id: typingId, kind: 'typing' });
      try {
        const reply = await askTutor({
          question,
          classId: profile.classId,
          teacher: prefs.teacher,
          speed: prefs.speed,
          terms: prefs.terms,
          lang,
        });
        replace(typingId, { id: typingId, kind: 'tutor', text: reply.text });
      } catch {
        refund();
        replace(typingId, { id: typingId, kind: 'notice', text: s.ask.failed });
      } finally {
        setBusy(false);
      }
    },
    [lang, premium, prefs, profile.classId, push, refund, remaining, replace, s, showAds, showRewarded, spendQuestion],
  );

  const submit = useCallback(async () => {
    const question = input.trim();
    if (!question || busy) return;
    setInput('');
    push({ id: nextId++, kind: 'student', text: question });

    const skipBook = tutor && draftText.current !== null && draftText.current === question;
    draftText.current = null;
    if (!skipBook) {
      const match = bestMatch(question, levelQAs);
      if (match) {
        const subject = getSubject(match.item.chapter.subjectId);
        push({
          id: nextId++,
          kind: 'book',
          qa: match.item,
          where: s.where(subject ? subjectName(subject, lang) : '', match.item.chapter.no),
          question,
          escalated: false,
        });
        return;
      }
    }
    if (!tutor) {
      push({ id: nextId++, kind: 'notice', text: s.ask.notInBook });
      return;
    }
    await askSir(question);
  }, [askSir, busy, input, lang, levelQAs, push, s, tutor]);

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
            <SirBadge size={40} letter={teacher.initial} />
            <View style={{ flex: 1 }}>
              <T variant="h3" style={{ fontSize: 19 }}>
                {teacher.name}
              </T>
              <T variant="small" color={colors.ink2}>
                {tutor ? s.ask.left(remaining) : s.ask.bookOnly}
              </T>
            </View>
            {messages.length ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={s.ask.restart}
                hitSlop={6}
                onPress={() => setMessages([])}
                style={({ pressed }) => [styles.iconBtn, pressed ? { backgroundColor: colors.mint } : null]}>
                <Icon name="plus" size={24} color={colors.primary} />
              </Pressable>
            ) : null}
          </View>

          <ScrollView
            ref={scroller}
            style={styles.flex}
            contentContainerStyle={styles.thread}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: true })}>
            <View style={styles.tutorWrap}>
              <View style={[styles.bubble, styles.tutor]}>
                <T style={styles.say} color={colors.onDeep}>
                  {(tutor ? s.ask.hello : s.ask.helloBook)(profile.name.split(' ')[0])}
                </T>
              </View>
              {messages.length === 0 ? (
                <>
                  {suggestions.map((s) => (
                    <Pill key={s} label={s} onPress={() => setInput(s)} />
                  ))}
                  <T variant="caption" color={colors.ink2} style={{ marginTop: 2 }}>
                    {tutor ? s.ask.disclaimer(teacher.name) : s.ask.bookNote}
                  </T>
                </>
              ) : null}
            </View>

            {messages.map((m) => {
              switch (m.kind) {
                case 'student':
                  return (
                    <View key={m.id} style={[styles.bubble, styles.student]}>
                      <T style={styles.say}>{m.text}</T>
                    </View>
                  );
                case 'typing':
                  return (
                    <View key={m.id} style={[styles.bubble, styles.tutor, styles.alone]}>
                      <ActivityIndicator color={colors.onDeepMuted} />
                    </View>
                  );
                case 'tutor':
                  return (
                    <View key={m.id} style={[styles.bubble, styles.tutor, styles.alone]}>
                      <T style={styles.say} color={colors.onDeep}>
                        {m.text}
                      </T>
                    </View>
                  );
                case 'book':
                  return (
                    <View key={m.id} style={styles.tutorWrap}>
                      <View style={[styles.bubble, styles.tutor, { gap: 8 }]}>
                        <T variant="caption" color={colors.onDeepMuted}>
                          {s.ask.inBook}
                        </T>
                        <T variant="label" color={colors.onDeep} style={{ fontSize: 16, lineHeight: 24 }}>
                          {m.qa.q}
                        </T>
                        <View style={styles.quote}>
                          <T style={styles.say} color={colors.onDeep}>
                            {m.qa.a}
                          </T>
                        </View>
                      </View>
                      <Pill tone="mint" icon="book" label={m.where} onPress={() => router.push(`/chapter/${m.qa.chapterId}`)} />
                      {tutor && !m.escalated ? (
                        <Pill
                          label={s.chapter.stuck(teacher.short)}
                          icon="bulb"
                          disabled={busy}
                          onPress={() => escalate(m)}
                        />
                      ) : null}
                    </View>
                  );
                case 'notice':
                  return (
                    <View key={m.id} style={styles.notice}>
                      <T variant="small" color={colors.ink2} align="center">
                        {m.text}
                      </T>
                      {m.plan ? <Pill label={s.ask.seePlus} onPress={() => router.push('/plan')} /> : null}
                    </View>
                  );
              }
            })}
          </ScrollView>

          <View style={styles.bar}>
            {tutor ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={s.ask.photo}
                onPress={() => router.push('/plan')}
                style={({ pressed }) => [styles.iconBtn, pressed ? { backgroundColor: colors.mint } : null]}>
                <Icon name="camera" size={24} color={colors.primary} />
              </Pressable>
            ) : null}
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder={s.ask.field}
              placeholderTextColor={colors.placeholder}
              multiline
              maxLength={600}
              {...(Platform.OS === 'web'
                ? {
                    // ব্রাউজারে বাক্স নিজে বাড়ে না: লেখার মাপ দেখে বাড়ানো হয়
                    numberOfLines: 1,
                    onContentSizeChange: (e) => setWebHeight(e.nativeEvent.contentSize.height),
                  }
                : null)}
              style={[styles.input, Platform.OS === 'web' ? { height: input ? Math.min(140, Math.max(48, webHeight)) : 48 } : null]}
              accessibilityLabel={s.ask.field}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={s.ask.send}
              disabled={!canSend}
              onPress={submit}
              style={[styles.send, !canSend ? { backgroundColor: colors.mint } : null]}>
              <Icon name="send" size={22} color={canSend ? colors.onPrimary : colors.placeholder} strokeWidth={2.2} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = themed(({ colors }) => ({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  frame: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: space.page,
    paddingTop: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  iconBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  thread: { flexGrow: 1, justifyContent: 'flex-end', paddingHorizontal: 14, paddingVertical: space.lg, gap: 14 },
  tutorWrap: { alignSelf: 'flex-start', maxWidth: '88%', gap: space.sm },
  bubble: { maxWidth: '86%', paddingHorizontal: 14, paddingVertical: 11 },
  student: {
    alignSelf: 'flex-end',
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: 18,
    borderTopRightRadius: 4,
  },
  alone: { alignSelf: 'flex-start', maxWidth: '88%' },
  tutor: { maxWidth: '100%', backgroundColor: colors.deep, borderRadius: 18, borderTopLeftRadius: 4 },
  say: { fontFamily: fonts.body, fontSize: 16.5, lineHeight: 26 },
  quote: { borderLeftWidth: 2, borderLeftColor: colors.deepLine, paddingLeft: 12 },
  notice: { alignItems: 'center', gap: space.sm, paddingVertical: space.xs, paddingHorizontal: space.xl },
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 140,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingTop: 11,
    paddingBottom: 9,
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
}));
