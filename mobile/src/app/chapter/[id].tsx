import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Badge, Notice } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Header, Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { getChapter, getSubject, qasFor, type QA } from '@/content';
import { bnDigits } from '@/lib/bn';
import { hasTutor } from '@/lib/classes';
import { useApp } from '@/lib/store';
import { colors, radius, space } from '@/theme';

const KIND_LABEL: Record<QA['kind'], string> = {
  exercise: 'অনুশীলনী',
  short: 'সংক্ষিপ্ত প্রশ্ন',
  creative: 'সৃজনশীল প্রশ্ন',
  mcq: 'বহুনির্বাচনি',
};

export default function ChapterScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile, setLastChapter, setDraft } = useApp();
  const chapter = getChapter(String(id));
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (chapter && profile) setLastChapter(chapter.id);
  }, [chapter, profile, setLastChapter]);

  if (!profile) return <Redirect href="/welcome" />;
  if (!chapter) return <Redirect href="/" />;

  const subject = getSubject(chapter.subjectId);
  const qas = qasFor(chapter.id);
  const tutor = hasTutor(profile.classId);

  function askAbout(qa: QA) {
    setDraft(`“${qa.q}” এর উত্তরটা বুঝিনি। আরেকটু সহজ করে বুঝিয়ে দিন।`);
    router.navigate('/ask');
  }

  return (
    <Screen>
      <Header title={chapter.title} subtitle={`${subject?.name ?? ''}, অধ্যায় ${bnDigits(chapter.no)}`} />

      {chapter.sample ? (
        <Notice icon="info" tone="gold">
          এগুলো নমুনা প্রশ্ন, অ্যাপ দেখানোর জন্য। আসল বইয়ের উত্তর শিক্ষকের যাচাইয়ের পর আসবে।
        </Notice>
      ) : null}

      {qas.map((qa) => {
        const isOpen = open === qa.id;
        return (
          <View key={qa.id} style={[styles.item, isOpen ? styles.itemOpen : null]}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              accessibilityLabel={qa.q}
              onPress={() => setOpen(isOpen ? null : qa.id)}
              style={styles.qRow}>
              <View style={{ flex: 1, gap: 4 }}>
                <T variant="caption" color={colors.inkMuted}>
                  {KIND_LABEL[qa.kind]}, প্রশ্ন {bnDigits(qa.no)}
                </T>
                <T variant="label">{qa.q}</T>
              </View>
              <Icon name={isOpen ? 'up' : 'down'} color={colors.inkMuted} />
            </Pressable>

            {isOpen ? (
              <View style={{ gap: space.md }}>
                <View style={styles.answer}>
                  <T variant="body">{qa.a}</T>
                </View>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {qa.verified ? <Badge label="শিক্ষকের যাচাই করা" icon="check" /> : null}
                  {qa.sample ? <Badge label="নমুনা" tone="gold" /> : null}
                </View>
                {tutor ? (
                  <Button label="বুঝিনি, স্যারকে জিজ্ঞেস করি" icon="chat" variant="secondary" compact onPress={() => askAbout(qa)} />
                ) : null}
              </View>
            ) : null}
          </View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space.lg,
    gap: space.md,
    backgroundColor: colors.white,
  },
  itemOpen: { backgroundColor: colors.surface, borderColor: colors.lineSoft },
  qRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  answer: { backgroundColor: colors.white, borderRadius: radius.md, padding: space.lg },
});
