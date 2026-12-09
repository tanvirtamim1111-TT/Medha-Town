import { Redirect, router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { getChapter, getQA, getSubject } from '@/content';
import { hasTutor } from '@/lib/classes';
import { subjectName } from '@/lib/i18n';
import { useApp, useStrings } from '@/lib/store';
import { shortDuration, thisWeek } from '@/lib/week';
import { colors, fonts, radius, space } from '@/theme';

// অভিভাবকের পাতা: এই সপ্তাহে কতক্ষণ পড়েছে, কী শিখেছে, কোথায় সাহায্য দরকার।
// সব হিসাব এই ফোনেই রাখা; সার্ভার যুক্ত হলে অভিভাবক নিজের ফোন থেকেও দেখতে পারবেন।

const BAR_MAX = 96;

export default function Parent() {
  const { profile, prefs, usage, seenOn, tests, review, now } = useApp();
  const { s, lang } = useStrings();
  if (!profile) return <Redirect href="/welcome" />;

  const firstName = profile.name.split(' ')[0];
  const tutor = hasTutor(profile.classId);
  const week = thisWeek(now);
  const weekKeys = new Set(week.map((d) => d.key));
  const minutes = week.map((d) => usage[d.key] ?? 0);
  const total = minutes.reduce((a, b) => a + b, 0);
  const top = Math.max(prefs.daily, ...minutes, 1);

  // এই সপ্তাহে খোলা অধ্যায়, সাথে পড়া ধরার ফল
  const learned = Object.entries(seenOn)
    .filter(([, day]) => weekKeys.has(day))
    .map(([chapterId]) => {
      const chapter = getChapter(chapterId);
      const subject = chapter ? getSubject(chapter.subjectId) : undefined;
      const done = tests.filter((t) => t.chapterId === chapterId && weekKeys.has(t.day));
      const best = done.reduce<{ right: number; total: number } | null>(
        (acc, t) => (!acc || t.right / t.total > acc.right / acc.total ? t : acc),
        null,
      );
      return chapter && subject
        ? {
            id: chapterId,
            title: `${subjectName(subject, lang)}: ${chapter.title}`,
            sub: best ? s.parentPage.score(best.right, best.total) : s.parentPage.readOnly,
          }
        : null;
    })
    .filter((x): x is { id: string; title: string; sub: string } => !!x);

  const weak = review
    .map((r) => {
      const qa = getQA(r.qaId);
      const chapter = qa ? getChapter(qa.chapterId) : undefined;
      const subject = chapter ? getSubject(chapter.subjectId) : undefined;
      return qa ? { id: r.qaId, title: qa.q, sub: s.home.reviewMiss(subject ? subjectName(subject, lang) : '', r.misses) } : null;
    })
    .filter((x): x is { id: string; title: string; sub: string } => !!x);

  return (
    <Screen
      top={
        <TopBar
          right={
            !tutor ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={s.settings}
                onPress={() => router.push('/kids/settings')}
                style={({ pressed }) => [styles.gear, pressed ? { backgroundColor: colors.mintStrong } : null]}>
                <Icon name="settings" size={22} color={colors.deep} />
              </Pressable>
            ) : undefined
          }
        />
      }>
      <View style={{ gap: 2 }}>
        <T variant="h1">{s.parentPage.title}</T>
        <T variant="sub" color={colors.ink2}>
          {s.parentPage.sub(firstName)}
        </T>
      </View>

      <View style={styles.week}>
        <T variant="smallMedium" color={colors.ink2}>
          {s.parentPage.studied}
        </T>
        <T style={styles.total}>{s.duration(total)}</T>
        <T variant="small" color={colors.ink2}>
          {s.parentPage.goal(s.duration(prefs.daily * 7))}
        </T>
        <View
          style={styles.chart}
          accessibilityRole="image"
          accessibilityLabel={s.parentPage.chart(week.map((d, i) => `${s.days[d.dow]} ${s.num(minutes[i])}`).join(', '))}>
          {week.map((d, i) => {
            const m = minutes[i];
            const empty = d.future || m === 0;
            return (
              <View key={d.key} style={styles.col}>
                <T variant="caption" color={colors.inkSoft} style={{ fontFamily: fonts.body }}>
                  {d.today ? s.today : d.future ? ' ' : shortDuration(m, lang === 'bn')}
                </T>
                <View
                  style={[
                    styles.bar,
                    empty
                      ? styles.barEmpty
                      : { height: Math.max(6, Math.round((m / top) * BAR_MAX)), backgroundColor: colors.primary },
                    d.today && m > 0 ? { height: Math.max(6, Math.round((m / top) * BAR_MAX)), backgroundColor: colors.primary, borderWidth: 0 } : null,
                  ]}
                />
                <T variant="caption" color={colors.ink2} style={{ fontFamily: fonts.body }}>
                  {s.days[d.dow]}
                </T>
              </View>
            );
          })}
        </View>
      </View>

      {tutor ? (
        <>
          <T variant="h2" style={styles.h2}>
            {s.parentPage.learned}
          </T>
          {learned.length ? (
            learned.map((l) => (
              <View key={l.id} style={styles.row}>
                <Icon name="check" size={20} color={colors.primary} strokeWidth={2.4} />
                <View style={{ flex: 1, gap: 1 }}>
                  <T variant="bodyMedium">{l.title}</T>
                  <T variant="small" color={colors.ink2}>
                    {l.sub}
                  </T>
                </View>
              </View>
            ))
          ) : (
            <T variant="sub" color={colors.ink2} style={{ paddingVertical: space.sm }}>
              {s.parentPage.noneLearned}
            </T>
          )}

          <T variant="h2" style={styles.h2}>
            {s.parentPage.help}
          </T>
          {weak.length ? (
            weak.map((w) => (
              <View key={w.id} style={styles.row}>
                <View style={styles.dot} />
                <View style={{ flex: 1, gap: 1 }}>
                  <T variant="bodyMedium" numberOfLines={2}>
                    {w.title}
                  </T>
                  <T variant="small" color={colors.ink2}>
                    {w.sub}
                  </T>
                </View>
              </View>
            ))
          ) : (
            <T variant="sub" color={colors.ink2} style={{ paddingVertical: space.sm }}>
              {s.parentPage.noneHelp}
            </T>
          )}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gear: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  week: {
    marginTop: 20,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.xl,
    padding: 18,
    paddingBottom: 16,
    gap: 4,
  },
  total: { fontFamily: fonts.headingBold, fontSize: 30, lineHeight: 40, color: colors.ink },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: space.lg },
  col: { flex: 1, alignItems: 'center', gap: 6 },
  bar: { width: '100%', maxWidth: 30, borderTopLeftRadius: 6, borderTopRightRadius: 6, borderBottomLeftRadius: 2, borderBottomRightRadius: 2 },
  barEmpty: { height: BAR_MAX, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#B7CCBF' },
  h2: { fontSize: 20, marginTop: 26, marginBottom: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.amber, marginTop: 8, marginHorizontal: 6 },
});
