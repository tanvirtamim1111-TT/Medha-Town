import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { SectionHeader } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { getChapter, getSubject, qasFor, type QA } from '@/content';
import { bnDigits } from '@/lib/bn';
import { hasTutor } from '@/lib/classes';
import { useApp } from '@/lib/store';
import { colors, radius, space } from '@/theme';

const KINDS: { kind: QA['kind']; label: string }[] = [
  { kind: 'exercise', label: 'অনুশীলনী' },
  { kind: 'short', label: 'সংক্ষিপ্ত প্রশ্ন' },
  { kind: 'creative', label: 'সৃজনশীল প্রশ্ন' },
  { kind: 'mcq', label: 'বহুনির্বাচনি' },
];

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
    <Screen top={<TopBar />}>
      <View style={{ gap: 2, paddingTop: space.xs }}>
        <T variant="footnote" color={colors.ink2}>
          {subject?.name}, অধ্যায় {bnDigits(chapter.no)}
        </T>
        <T variant="title">{chapter.title}</T>
      </View>

      {KINDS.map(({ kind, label }) => {
        const items = qas.filter((q) => q.kind === kind);
        if (!items.length) return null;
        return (
          <View key={kind}>
            <SectionHeader title={label} />
            {items.map((qa, i) => {
              const isOpen = open === qa.id;
              return (
                <View key={qa.id} style={[styles.item, i === 0 ? styles.first : null]}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: isOpen }}
                    accessibilityLabel={qa.q}
                    onPress={() => setOpen(isOpen ? null : qa.id)}
                    style={styles.q}>
                    <T variant="body" color={colors.ink3} style={styles.no}>
                      {bnDigits(qa.no)}.
                    </T>
                    <T variant="body" style={{ flex: 1 }}>
                      {qa.q}
                    </T>
                    <Icon name={isOpen ? 'up' : 'down'} size={18} color={colors.ink3} />
                  </Pressable>

                  {isOpen ? (
                    <View style={styles.open}>
                      <View style={styles.answer}>
                        <T variant="body">{qa.a}</T>
                      </View>
                      {tutor ? (
                        <Button label="বুঝিনি" icon="chat" variant="plain" small style={styles.ask} onPress={() => askAbout(qa)} />
                      ) : null}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  first: { borderTopWidth: StyleSheet.hairlineWidth },
  q: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm, paddingVertical: 14 },
  no: { width: 26 },
  open: { paddingLeft: 34, paddingBottom: space.md, gap: space.xs },
  answer: { backgroundColor: colors.bgGrouped, borderRadius: radius.md, padding: 14 },
  ask: { alignSelf: 'flex-start', marginLeft: -12 },
});
