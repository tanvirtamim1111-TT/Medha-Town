import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { BookCover, NumberDot } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { chaptersFor, getSubject, qasFor } from '@/content';
import { bnDigits } from '@/lib/bn';
import { bookLevel, CLASS_LABELS, hasTutor, levelLabel } from '@/lib/classes';
import { useApp } from '@/lib/store';
import { colors, radius, space } from '@/theme';

export default function SubjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile, lastChapterId, seen } = useApp();
  if (!profile) return <Redirect href="/welcome" />;
  const subject = getSubject(String(id));
  if (!subject) return <Redirect href="/" />;
  if (subject.kidCards) return <Redirect href={`/kids/${subject.id}`} />;

  const chapters = chaptersFor(subject.id, bookLevel(profile.classId));
  const opened = chapters.filter((c) => seen.includes(c.id)).length;

  return (
    <Screen top={<TopBar label="আমার বই" />}>
      <View style={styles.head}>
        <BookCover title={subject.cover} tone={subject.tone} width={80} height={104} />
        <View style={{ flex: 1, gap: 4 }}>
          <T variant="h1" style={{ fontSize: 28, lineHeight: 36 }}>
            {subject.name}
          </T>
          <T variant="sub" color={colors.ink2}>
            {levelLabel(profile.classId)}
            {levelLabel(profile.classId) === CLASS_LABELS[profile.classId] ? '' : ' শ্রেণি'}, এনসিটিবি পাঠ্যবই
          </T>
          {chapters.length ? (
            <>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${Math.round((opened / chapters.length) * 100)}%` }]} />
              </View>
              <T variant="small" color={colors.ink2}>
                {opened
                  ? `${bnDigits(chapters.length)}টি অধ্যায়ের ${bnDigits(opened)}টি পড়া হয়েছে`
                  : `${bnDigits(chapters.length)}টি অধ্যায়`}
              </T>
            </>
          ) : null}
        </View>
      </View>

      {chapters.length === 0 ? (
        <View style={styles.empty}>
          <T variant="sub" color={colors.ink2} align="center">
            এই বইয়ের উত্তর শিগগির আসছে
          </T>
          {hasTutor(profile.classId) ? (
            <Button label="টিউটরকে প্রশ্ন করো" variant="outline" small onPress={() => router.navigate('/ask')} />
          ) : null}
        </View>
      ) : (
        <>
          <T variant="h2" style={{ marginTop: 22, marginBottom: 6 }}>
            অধ্যায়
          </T>
          {chapters.map((c) => {
            const now = c.id === lastChapterId;
            const count = qasFor(c.id).length;
            if (now) {
              return (
                <View key={c.id} style={styles.nowCard}>
                  <View style={styles.nowHead}>
                    <NumberDot n={bnDigits(c.no)} state="now" />
                    <View style={{ flex: 1 }}>
                      <T variant="caption" color={colors.inkSoft}>
                        এখন পড়ছ
                      </T>
                      <T variant="h3">{c.title}</T>
                    </View>
                  </View>
                  <Button label="চালিয়ে যাও" onPress={() => router.push(`/chapter/${c.id}`)} style={{ minHeight: 48 }} />
                </View>
              );
            }
            const wasSeen = seen.includes(c.id);
            return (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityLabel={c.title}
                onPress={() => router.push(`/chapter/${c.id}`)}
                style={({ pressed }) => [styles.row, pressed ? { opacity: 0.6 } : null]}>
                <NumberDot n={bnDigits(c.no)} state={wasSeen ? 'seen' : 'idle'} />
                <T variant="body" style={{ flex: 1, fontSize: 15.5 }}>
                  {c.title}
                </T>
                {wasSeen ? (
                  <Icon name="check" size={20} color={colors.primary} strokeWidth={2.4} />
                ) : (
                  <T variant="small" color={colors.ink2}>
                    {bnDigits(count)}টি প্রশ্ন
                  </T>
                )}
              </Pressable>
            );
          })}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: space.lg, paddingTop: space.sm },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.hairline, overflow: 'hidden', marginTop: space.sm },
  fill: { height: '100%', backgroundColor: colors.primary, borderRadius: 3 },
  empty: { alignItems: 'center', gap: space.md, paddingVertical: 56 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 52,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF5F1',
  },
  nowCard: { backgroundColor: colors.mint, borderRadius: radius.lg, padding: 14, paddingBottom: 16, marginVertical: 6, gap: 14 },
  nowHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
