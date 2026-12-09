import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { hasTutor } from '@/lib/classes';
import { classLine, LANGS } from '@/lib/i18n';
import { FREE_DAILY_QUESTIONS, PREMIUM_DAILY_QUESTIONS } from '@/lib/quota';
import { useApp, useProfile, useStrings } from '@/lib/store';
import { shortDuration, thisWeek } from '@/lib/week';
import { fonts, space } from '@/theme';
import { themed, useTheme } from '@/theme/useTheme';

import { Avatar, Card, DeepCard, IconDot, ListRow, Segmented } from './bits';
import { usePinGate } from './PinGate';
import { Button } from './Button';
import { T } from './Text';

// প্রোফাইল: সব শ্রেণির একই পাতা। যে বোতামের কাজ এখনো তৈরি হয়নি, সেখানে "শিগগির" লেখা থাকে।
// নার্সারি থেকে চতুর্থে টিউটর নেই, তাই টিউটর আর পরীক্ষার সঙ্গে যুক্ত বোতামগুলোও নেই।
export function ProfilePanel() {
  const { colors, tints } = useTheme();
  const styles = useStyles();
  const profile = useProfile();
  const { premium, remaining, resetAll, prefs, setLang, usage, seenOn, kidPos, tests, review, now, stars } = useApp();
  const { s, lang } = useStrings();
  const [confirming, setConfirming] = useState(false);
  const tutor = hasTutor(profile.classId);
  // বের হওয়া, তথ্য বদলানো আর অভিভাবকের পাতা: পিন থাকলে আগে পিন
  const lock = usePinGate();
  const daily = premium ? PREMIUM_DAILY_QUESTIONS : FREE_DAILY_QUESTIONS;
  const bn = lang === 'bn';

  const weekMinutes = thisWeek(now).reduce((n, d) => n + (usage[d.key] ?? 0), 0);
  const weekGoal = prefs.daily * 7;
  const opened = Object.keys(seenOn).length + Object.keys(kidPos).length;
  const stats = [
    { value: shortDuration(weekMinutes, bn), label: s.me.thisWeek },
    { value: s.num(opened), label: s.me.opened },
    // ছোটদের পড়া ধরা প্রায় নেই, তাই তাদের জন্য পাঠে পাওয়া তারা
    tutor
      ? { value: s.num(tests.length), label: s.me.testsTaken }
      : { value: s.num(Object.values(stars).reduce((n, x) => n + x, 0)), label: s.me.stars },
  ];
  const tiles = [
    {
      icon: 'user' as const,
      title: s.me.teacherShort,
      sub: s.teachers[prefs.teacher].name,
      tint: tints[0],
      go: () => router.push({ pathname: '/start/teacher', params: { edit: '1' } }),
    },
    {
      icon: 'clock' as const,
      title: s.me.goalShort,
      sub: s.daily[String(prefs.daily)] ?? '',
      tint: tints[2],
      go: () => router.push({ pathname: '/start/intro', params: { edit: '1' } }),
    },
    {
      icon: 'chart' as const,
      title: s.me.parentShort,
      sub: s.me.parentSub,
      tint: tints[1],
      go: () => lock.gate(() => router.push('/parent')),
    },
  ];

  return (
    <View>
      <DeepCard style={styles.head}>
        <View style={styles.who}>
          <Avatar name={profile.name} size={56} />
          <View style={{ flex: 1, gap: 1 }}>
            <T variant="h2" color={colors.onDeep} numberOfLines={1}>
              {profile.name}
            </T>
            <T variant="small" color={colors.onDeepMuted}>
              {classLine(s, profile.classId, profile.group)}
            </T>
          </View>
          <Button
            label={s.me.edit}
            variant="light"
            small
            onPress={() => lock.gate(() => router.push({ pathname: '/start/student', params: { edit: '1' } }))}
          />
        </View>

        <View style={styles.stats}>
          {stats.map((x, i) => (
            <View key={x.label} style={[styles.stat, i ? styles.statLine : null]}>
              <T variant="h2" color={colors.onDeep} style={{ fontSize: 21, lineHeight: 29 }}>
                {x.value}
              </T>
              <T variant="caption" color={colors.onDeepMuted} align="center">
                {x.label}
              </T>
            </View>
          ))}
        </View>

        <View style={{ gap: 6 }}>
          <View style={styles.goalRow}>
            <T variant="caption" color={colors.onDeepMuted}>
              {s.me.weekGoal}
            </T>
            <T variant="caption" color={colors.onDeep}>
              {shortDuration(Math.min(weekMinutes, weekGoal), bn)} / {shortDuration(weekGoal, bn)}
            </T>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.round(Math.min(1, weekMinutes / weekGoal) * 100)}%` }]} />
          </View>
        </View>
      </DeepCard>

      <View style={styles.tiles}>
        {tiles.map((x) => (
          <Pressable
            key={x.title}
            accessibilityRole="button"
            accessibilityLabel={x.title}
            onPress={x.go}
            style={({ pressed }) => [{ flex: 1 }, pressed ? { opacity: 0.75 } : null]}>
            <Card style={styles.tile}>
              <IconDot name={x.icon} tint={x.tint} size={40} />
              <View style={{ gap: 1 }}>
                <T variant="label" numberOfLines={1}>
                  {x.title}
                </T>
                <T variant="caption" color={colors.ink2} numberOfLines={1}>
                  {x.sub}
                </T>
              </View>
            </Card>
          </Pressable>
        ))}
      </View>

      {tutor && !premium ? (
        <Card style={styles.plus}>
          <IconDot name="star" tint={{ bg: colors.white, fg: colors.accent }} size={40} />
          <View style={{ flex: 1, gap: 2 }}>
            <T variant="label" style={{ fontSize: 17 }}>
              {s.me.plus}
            </T>
            <T variant="small" color={colors.ink2}>
              {s.me.plusLine}
            </T>
          </View>
          <Button label={s.me.seePlan} small onPress={() => router.push('/plan')} />
        </Card>
      ) : null}

      {tutor ? (
        <Group title={s.me.study}>
          <ListRow
            icon="star"
            tint={tints[0]}
            title={s.me.plan}
            value={premium ? s.me.plus : s.me.free}
            onPress={premium ? undefined : () => router.push('/plan')}
          />
          <ListRow icon="chat" tint={tints[0]} title={s.me.todayQuestions} value={s.me.left(remaining, daily)} />
          <ListRow
            icon="flag"
            tint={tints[0]}
            title={s.me.review}
            value={s.num(review.length)}
            onPress={review.length ? () => router.push('/test/review') : undefined}
          />
          <ListRow icon="bookmark" tint={tints[0]} title={s.me.saved} soon last />
        </Group>
      ) : null}

      <Group title={s.me.parent}>
        <ListRow
          icon="lock"
          tint={tints[1]}
          title={s.me.parentLock}
          value={lock.locked ? s.pin.on : s.pin.offShort}
          onPress={lock.locked ? lock.unlock : lock.setUp}
        />
        <ListRow icon="mail" tint={tints[1]} title={s.me.smsReport} soon last />
      </Group>

      <Group title={s.me.reminders}>
        <ListRow icon="bell" tint={tints[2]} title={s.me.reminder} soon last={!tutor} />
        {tutor ? <ListRow icon="file" tint={tints[2]} title={s.me.examDates} soon last /> : null}
      </Group>

      <Group title={s.me.app}>
        <View style={styles.lang}>
          <IconDot name="globe" tint={tints[3]} />
          <T variant="body" style={{ flex: 1 }}>
            {s.me.language}
          </T>
          <View style={{ width: 176 }}>
            <Segmented options={LANGS} value={lang} onChange={setLang} />
          </View>
        </View>
        {tutor ? <ListRow icon="text" tint={tints[3]} title={s.me.textSize} soon /> : null}
        <ListRow icon="sound" tint={tints[3]} title={s.me.sound} soon last={!tutor} />
        {tutor ? <ListRow icon="download" tint={tints[3]} title={s.me.dataSaver} soon last /> : null}
      </Group>

      <Group title={s.me.help}>
        <ListRow icon="help" tint={tints[4]} title={s.me.faq} soon />
        {tutor ? <ListRow icon="flag" tint={tints[4]} title={s.me.report} soon /> : null}
        <ListRow icon="mail" tint={tints[4]} title={s.me.contact} soon />
        <ListRow icon="share" tint={tints[4]} title={s.me.share} soon />
        <ListRow icon="star" tint={tints[4]} title={s.me.rate} soon last />
      </Group>

      <Group title={s.me.about}>
        <ListRow icon="info" tint={tints[5]} title={s.me.aboutApp} onPress={() => router.push('/about')} />
        <ListRow icon="shield" tint={tints[5]} title={s.me.privacy} onPress={() => router.push('/legal/privacy')} />
        <ListRow icon="file" tint={tints[5]} title={s.me.terms} onPress={() => router.push('/legal/terms')} />
        <ListRow icon="phone" tint={tints[5]} title={s.me.version} value={s.me.versionNo} last />
      </Group>

      <Group title={s.me.account}>
        <ListRow icon="phone" title={s.me.phone} soon />
        <ListRow icon="trash" title={s.me.deleteAccount} soon danger last />
      </Group>

      <View style={{ marginTop: space.xl }}>
        {confirming ? (
          <Card style={styles.confirm}>
            <T variant="sub" align="center">
              {s.me.confirm}
            </T>
            <View style={styles.pair}>
              <Button label={s.me.keep} variant="outline" small style={{ flex: 1 }} onPress={() => setConfirming(false)} />
              <Button
                label={s.me.logout}
                variant="danger"
                small
                style={{ flex: 1 }}
                onPress={async () => {
                  await resetAll();
                  router.replace('/welcome');
                }}
              />
            </View>
          </Card>
        ) : (
          <Button label={s.me.logout} variant="danger" small onPress={() => lock.gate(() => setConfirming(true))} />
        )}
      </View>
      {lock.element}
    </View>
  );
}

/** একই ধরনের বোতামের দল: ওপরে নাম, নিচে সাদা কার্ডে সারি */
function Group({ title, children }: { title: string; children: ReactNode }) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View>
      <T variant="label" color={colors.inkSoft} style={styles.group}>
        {title}
      </T>
      <Card style={styles.card}>{children}</Card>
    </View>
  );
}

const useStyles = themed(({ colors, look }) => ({
  head: { gap: 16, paddingHorizontal: 16 },
  who: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stats: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  stat: { flex: 1, alignItems: 'center', gap: 1, paddingHorizontal: 4 },
  statLine: { borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.14)' },
  goalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  track: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.16)', overflow: 'hidden' },
  fill: { height: '100%', minWidth: 8, borderRadius: 4, backgroundColor: colors.accent },
  tiles: { flexDirection: 'row', gap: 10, marginTop: 14 },
  tile: { padding: 12, gap: 10, minHeight: 118, justifyContent: 'space-between' },
  plus: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: colors.accentSoft,
    borderColor: look === 'play' ? colors.outline : colors.accentSoft,
  },
  group: {
    marginTop: 22,
    marginBottom: 8,
    fontSize: 14.5,
    fontFamily: fonts.bodySemi,
  },
  card: { paddingHorizontal: 14 },
  lang: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  confirm: { gap: space.md, padding: space.lg },
  pair: { flexDirection: 'row', gap: space.sm },
}));
