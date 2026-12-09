import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button, Pill } from '@/components/Button';
import { NumberDot, Segmented } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { QaAnswer } from '@/components/QaBody';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { getChapter, getSubject, qasFor, type QA } from '@/content';
import { hasTutor } from '@/lib/classes';
import { subjectName } from '@/lib/i18n';
import { useApp, useStrings } from '@/lib/store';
import { space } from '@/theme';
import { themed, useTheme } from '@/theme/useTheme';

const KIND_IDS: QA['kind'][] = ['exercise', 'short', 'creative', 'mcq'];

export default function ChapterScreen() {
  const { colors } = useTheme();
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile, prefs, setLastChapter, setDraft } = useApp();
  const { s, lang } = useStrings();
  const chapter = getChapter(String(id));
  const qas = chapter ? qasFor(chapter.id) : [];
  const kinds = KIND_IDS.filter((k) => qas.some((q) => q.kind === k)).map((id) => ({ id, label: s.chapter.kinds[id] }));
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
    setDraft(s.chapter.draft(qa.q || `${s.chapter.kinds[qa.kind]} ${s.num(qa.no)}`));
    router.navigate('/ask');
  }

  return (
    <Screen
      top={<TopBar label={subject ? subjectName(subject, lang) : undefined} />}
      footer={
        qas.some((q) => q.kind !== 'creative') ? (
          <Button label={s.chapter.test} onPress={() => router.push(`/test/${chapter.id}`)} />
        ) : undefined
      }>
      <View style={{ gap: 2, paddingTop: space.xs }}>
        <T variant="smallMedium" color={colors.ink2}>
          {s.chapterNo(chapter.no)}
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
                accessibilityLabel={qa.q || s.chapter.picture}
                onPress={() => setOpen(isOpen ? null : qa.id)}
                style={styles.q}>
                <NumberDot n={s.num(qa.no)} state={isOpen ? 'seen' : 'idle'} />
                <View style={{ flex: 1, paddingTop: 4, gap: 2 }}>
                  <T variant="bodyMedium" numberOfLines={isOpen ? undefined : 4} color={qa.q ? undefined : colors.ink2}>
                    {qa.q || s.chapter.picture}
                  </T>
                  {qa.board || qa.year ? (
                    <T variant="smallMedium" color={colors.ink2}>
                      {s.chapter.board(qa.board ?? '', qa.year)}
                    </T>
                  ) : null}
                </View>
                <View style={{ paddingTop: 6 }}>
                  <Icon name={isOpen ? 'up' : 'down'} size={18} color={colors.ink2} />
                </View>
              </Pressable>

              {isOpen ? (
                <View style={styles.open}>
                  <QaAnswer qa={qa} />
                  {tutor ? (
                    <Pill label={s.chapter.stuck(s.teachers[prefs.teacher].short)} icon="bulb" onPress={() => askAbout(qa)} />
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

const useStyles = themed(({ colors }) => ({
  item: { borderBottomWidth: 1, borderColor: colors.hairline },
  q: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md, paddingVertical: 12 },
  open: { paddingLeft: 44, paddingBottom: space.lg, gap: space.md },
}));
