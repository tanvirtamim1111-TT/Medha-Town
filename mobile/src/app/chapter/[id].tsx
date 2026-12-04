import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, Pill } from '@/components/Button';
import { NumberDot, Segmented } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { getChapter, getSubject, qasFor, type QA } from '@/content';
import { bnDigits } from '@/lib/bn';
import { hasTutor } from '@/lib/classes';
import { TEACHERS } from '@/lib/prefs';
import { useApp } from '@/lib/store';
import { colors, radius, space } from '@/theme';

const KINDS: { id: QA['kind']; label: string }[] = [
  { id: 'exercise', label: 'অনুশীলনী' },
  { id: 'short', label: 'সংক্ষিপ্ত' },
  { id: 'creative', label: 'সৃজনশীল' },
  { id: 'mcq', label: 'বহুনির্বাচনি' },
];

export default function ChapterScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile, prefs, setLastChapter, setDraft } = useApp();
  const chapter = getChapter(String(id));
  const qas = chapter ? qasFor(chapter.id) : [];
  const kinds = KINDS.filter((k) => qas.some((q) => q.kind === k.id));
  const [kind, setKind] = useState<QA['kind'] | null>(kinds[0]?.id ?? null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (chapter && profile) setLastChapter(chapter.id);
  }, [chapter, profile, setLastChapter]);

  if (!profile) return <Redirect href="/welcome" />;
  if (!chapter) return <Redirect href="/" />;

  const subject = getSubject(chapter.subjectId);
  const tutor = hasTutor(profile.classId);
  const items = qas.filter((q) => q.kind === kind);

  function askAbout(qa: QA) {
    setDraft(`“${qa.q}” এর উত্তরটা বুঝিনি। আরেকটু সহজ করে বুঝিয়ে দিন।`);
    router.navigate('/ask');
  }

  return (
    <Screen
      top={<TopBar label={subject?.name} />}
      footer={qas.length ? <Button label="পড়া ধরো" onPress={() => router.push(`/test/${chapter.id}`)} /> : undefined}>
      <View style={{ gap: 2, paddingTop: space.xs }}>
        <T variant="smallMedium" color={colors.ink2}>
          অধ্যায় {bnDigits(chapter.no)}
        </T>
        <T variant="h1">{chapter.title}</T>
      </View>

      {kinds.length > 1 ? (
        <View style={{ marginTop: 18 }}>
          <Segmented
            options={kinds}
            value={kind}
            onChange={(k) => {
              setKind(k);
              setOpen(null);
            }}
          />
        </View>
      ) : null}

      <View style={{ marginTop: space.md }}>
        {items.map((qa) => {
          const isOpen = open === qa.id;
          return (
            <View key={qa.id} style={styles.item}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: isOpen }}
                accessibilityLabel={qa.q}
                onPress={() => setOpen(isOpen ? null : qa.id)}
                style={styles.q}>
                <NumberDot n={bnDigits(qa.no)} state={isOpen ? 'seen' : 'idle'} />
                <T variant="bodyMedium" style={{ flex: 1, paddingTop: 4 }}>
                  {qa.q}
                </T>
                <View style={{ paddingTop: 6 }}>
                  <Icon name={isOpen ? 'up' : 'down'} size={18} color={colors.ink2} />
                </View>
              </Pressable>

              {isOpen ? (
                <View style={styles.open}>
                  <View style={styles.answer}>
                    <T variant="body">{qa.a}</T>
                  </View>
                  {tutor ? <Pill label={`বুঝিনি, ${TEACHERS[prefs.teacher].short}কে জিজ্ঞেস করি`} icon="bulb" onPress={() => askAbout(qa)} /> : null}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: { borderBottomWidth: 1, borderColor: colors.hairline },
  q: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md, paddingVertical: 12 },
  open: { paddingLeft: 44, paddingBottom: space.lg, gap: space.md },
  answer: { backgroundColor: colors.mint, borderRadius: radius.lg, padding: 14 },
});
