import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar, BookCover, Card, QuotaDots, SectionTitle } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { getChapter, getSubject, subjectsFor } from '@/content';
import { bnDigits, greeting } from '@/lib/bn';
import { CLASS_LABELS, GROUP_LABELS } from '@/lib/classes';
import { dailyLimit, PREMIUM_DAILY_QUESTIONS } from '@/lib/quota';
import { useApp, useProfile } from '@/lib/store';
import { colors, radius, space } from '@/theme';

export default function Home() {
  const profile = useProfile();
  const { remaining, premium, lastChapterId } = useApp();
  const subjects = subjectsFor(profile.classId, profile.group);
  const limit = dailyLimit(premium);
  const last = lastChapterId ? getChapter(lastChapterId) : undefined;
  const lastSubject = last ? getSubject(last.subjectId) : undefined;
  const firstName = profile.name.split(' ')[0];

  return (
    <Screen>
      <View style={styles.top}>
        <View style={{ flex: 1 }}>
          <T variant="title">
            {greeting(new Date())}, {firstName}
          </T>
          <T variant="small" color={colors.inkMuted}>
            {CLASS_LABELS[profile.classId]}
            {profile.group ? `, ${GROUP_LABELS[profile.group]} বিভাগ` : ''}
          </T>
        </View>
        <Avatar name={profile.name} onPress={() => router.navigate('/me')} />
      </View>

      <View style={styles.hero}>
        <T variant="title" color={colors.onPrimary}>
          কী জানতে চাও?
        </T>
        <T variant="small" color={colors.onPrimaryMuted}>
          বইয়ের প্রশ্ন, বাড়ির কাজ, না বোঝা যেকোনো কিছু।
        </T>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="মেধা স্যারকে প্রশ্ন লেখো"
          onPress={() => router.navigate('/ask')}
          style={styles.fakeInput}>
          <T variant="body" color="#7D9186" style={{ flex: 1 }}>
            এখানে প্রশ্ন লেখো
          </T>
          <View style={styles.sendDot}>
            <Icon name="send" size={18} color={colors.onPrimary} />
          </View>
        </Pressable>
        <View style={styles.quotaRow}>
          {premium ? (
            <T variant="caption" color={colors.onPrimaryMuted}>
              আজ আরও {bnDigits(remaining)}টা প্রশ্ন করা যাবে (দিনে {bnDigits(PREMIUM_DAILY_QUESTIONS)}টা)
            </T>
          ) : (
            <>
              <QuotaDots used={limit - remaining} total={limit} light />
              <T variant="caption" color={colors.onPrimaryMuted}>
                আজ AI-কে আরও {bnDigits(remaining)}টা প্রশ্ন
              </T>
            </>
          )}
        </View>
      </View>

      {last && lastSubject ? (
        <Card tone="soft" onPress={() => router.push(`/chapter/${last.id}`)} accessibilityLabel="পড়া চালিয়ে যাও">
          <T variant="caption" color={colors.inkMuted}>
            পড়া চালিয়ে যাও · {lastSubject.name}
          </T>
          <View style={styles.rowBetween}>
            <T variant="heading" style={{ flex: 1 }}>
              {last.title}
            </T>
            <Icon name="forward" color={colors.primary} />
          </View>
        </Card>
      ) : null}

      <SectionTitle
        title="তোমার বই"
        right={
          <T variant="caption" color={colors.inkMuted}>
            {bnDigits(subjects.length)}টা বই
          </T>
        }
      />
      <View style={styles.grid}>
        {subjects.map((s) => (
          <Pressable
            key={s.id}
            accessibilityRole="button"
            accessibilityLabel={s.name}
            onPress={() => router.push(`/subject/${s.id}`)}
            style={({ pressed }) => [styles.book, pressed ? { opacity: 0.8 } : null]}>
            <BookCover cover={s.cover} tone={s.tone} size="md" />
            <T variant="caption" align="center" numberOfLines={2}>
              {s.name}
            </T>
          </Pressable>
        ))}
      </View>

      {!premium ? (
        <Card onPress={() => router.push('/plan')} accessibilityLabel="প্ল্যান দেখো">
          <View style={styles.rowBetween}>
            <View style={{ flex: 1, gap: 2 }}>
              <T variant="label">বিজ্ঞাপন ছাড়া, দিনে ২০টা প্রশ্ন</T>
              <T variant="small" color={colors.inkMuted}>
                খাতার ছবি যাচাই আর অভিভাবকের রিপোর্টসহ, মাসে ১৯৯ টাকা
              </T>
            </View>
            <Icon name="forward" color={colors.primary} />
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: space.lg },
  hero: { backgroundColor: colors.primaryDark, borderRadius: radius.xl, padding: space.xl, gap: space.sm },
  fakeInput: {
    marginTop: space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    paddingLeft: 16,
    paddingRight: 6,
    minHeight: 54,
  },
  sendDot: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quotaRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.xs },
  rowBetween: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, rowGap: space.lg },
  book: { width: 76, alignItems: 'center', gap: 6 },
});
