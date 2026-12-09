import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { hasTutor } from '@/lib/classes';
import { classLine, LANGS } from '@/lib/i18n';
import { FREE_DAILY_QUESTIONS, PREMIUM_DAILY_QUESTIONS } from '@/lib/quota';
import { useApp, useProfile, useStrings } from '@/lib/store';
import { shortDuration, thisWeek } from '@/lib/week';
import { colors, fonts, radius, space } from '@/theme';

import { Avatar, DeepCard, ListRow, Segmented } from './bits';
import { Button } from './Button';
import { Icon } from './Icon';
import { T } from './Text';

// প্রোফাইল: সব শ্রেণির একই পাতা। যে বোতামের কাজ এখনো তৈরি হয়নি, সেখানে "শিগগির" লেখা থাকে।
export function ProfilePanel() {
  const profile = useProfile();
  const { premium, remaining, resetAll, prefs, setLang, usage, seenOn, kidPos, tests, review, now } = useApp();
  const { s, lang } = useStrings();
  const [confirming, setConfirming] = useState(false);
  const tutor = hasTutor(profile.classId);
  const daily = premium ? PREMIUM_DAILY_QUESTIONS : FREE_DAILY_QUESTIONS;

  const weekMinutes = thisWeek(now).reduce((n, d) => n + (usage[d.key] ?? 0), 0);
  const opened = Object.keys(seenOn).length + Object.keys(kidPos).length;
  const stats = [
    { value: shortDuration(weekMinutes, lang === 'bn'), label: s.me.thisWeek },
    { value: s.num(opened), label: s.me.opened },
    { value: s.num(tests.length), label: s.me.testsTaken },
  ];

  return (
    <View>
      <View style={styles.head}>
        <Avatar name={profile.name} size={64} dark />
        <View style={{ flex: 1, gap: 1 }}>
          <T variant="h1" style={{ fontSize: 24, lineHeight: 32 }} numberOfLines={1}>
            {profile.name}
          </T>
          <T variant="sub" color={colors.ink2}>
            {classLine(s, profile.classId, profile.group)}
          </T>
        </View>
        <Button
          label={s.me.edit}
          variant="outline"
          small
          onPress={() => router.push({ pathname: '/start/student', params: { edit: '1' } })}
        />
      </View>

      <View style={styles.stats}>
        {stats.map((x) => (
          <View key={x.label} style={styles.stat}>
            <T variant="h2" style={{ fontSize: 20, lineHeight: 28 }}>
              {x.value}
            </T>
            <T variant="small" color={colors.ink2} align="center">
              {x.label}
            </T>
          </View>
        ))}
      </View>

      {tutor && !premium ? (
        <DeepCard style={styles.plus}>
          <View style={{ flex: 1, gap: 2 }}>
            <T variant="label" color={colors.onDeep} style={{ fontSize: 17 }}>
              {s.me.plus}
            </T>
            <T variant="small" color={colors.onDeepMuted}>
              {s.me.plusLine}
            </T>
          </View>
          <Button label={s.me.seePlan} variant="light" small onPress={() => router.push('/plan')} />
        </DeepCard>
      ) : null}

      <Group title={s.me.study}>
        {tutor ? (
          <>
            <ListRow
              icon="star"
              title={s.me.plan}
              value={premium ? s.me.plus : s.me.free}
              onPress={premium ? undefined : () => router.push('/plan')}
            />
            <ListRow icon="chat" title={s.me.todayQuestions} value={s.me.left(remaining, daily)} />
          </>
        ) : null}
        <ListRow
          icon="user"
          title={s.me.teacher}
          value={s.teachers[prefs.teacher].name}
          onPress={() => router.push({ pathname: '/start/teacher', params: { edit: '1' } })}
        />
        <ListRow
          icon="clock"
          title={s.me.goal}
          value={`${s.daily[String(prefs.daily)] ?? ''} · ${s.slots[prefs.slot]}`}
          onPress={() => router.push({ pathname: '/start/intro', params: { edit: '1' } })}
        />
        <ListRow
          icon="flag"
          title={s.me.review}
          value={s.num(review.length)}
          onPress={review.length ? () => router.push('/test/review') : undefined}
        />
        <ListRow icon="bookmark" title={s.me.saved} soon />
        <ListRow icon="download" title={s.me.offline} soon last />
      </Group>

      <Group title={s.me.parent}>
        <ListRow icon="chart" title={s.me.parentPage} onPress={() => router.push('/parent')} />
        <ListRow icon="lock" title={s.me.parentLock} soon />
        <ListRow icon="mail" title={s.me.smsReport} soon last />
      </Group>

      <Group title={s.me.reminders}>
        <ListRow icon="bell" title={s.me.reminder} soon />
        <ListRow icon="file" title={s.me.examDates} soon last />
      </Group>

      <Group title={s.me.app}>
        <View style={styles.lang}>
          <View style={styles.langIcon}>
            <Icon name="globe" size={18} color={colors.primary} />
          </View>
          <T variant="body" style={{ flex: 1 }}>
            {s.me.language}
          </T>
          <View style={{ width: 176 }}>
            <Segmented options={LANGS} value={lang} onChange={setLang} />
          </View>
        </View>
        <ListRow icon="text" title={s.me.textSize} soon />
        <ListRow icon="sound" title={s.me.sound} soon />
        <ListRow icon="download" title={s.me.dataSaver} soon last />
      </Group>

      <Group title={s.me.help}>
        <ListRow icon="help" title={s.me.faq} soon />
        <ListRow icon="flag" title={s.me.report} soon />
        <ListRow icon="mail" title={s.me.contact} soon />
        <ListRow icon="share" title={s.me.share} soon />
        <ListRow icon="star" title={s.me.rate} soon last />
      </Group>

      <Group title={s.me.about}>
        <ListRow icon="info" title={s.me.aboutApp} onPress={() => router.push('/about')} />
        <ListRow icon="shield" title={s.me.privacy} soon />
        <ListRow icon="file" title={s.me.terms} soon />
        <ListRow icon="phone" title={s.me.version} value={s.me.versionNo} last />
      </Group>

      <Group title={s.me.account}>
        <ListRow icon="phone" title={s.me.phone} soon />
        <ListRow icon="trash" title={s.me.deleteAccount} soon danger last />
      </Group>

      <View style={{ marginTop: space.xl }}>
        {confirming ? (
          <View style={styles.confirm}>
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
          </View>
        ) : (
          <Button label={s.me.logout} variant="danger" small onPress={() => setConfirming(true)} />
        )}
      </View>
    </View>
  );
}

/** একই ধরনের বোতামের দল: ওপরে নাম, নিচে সাদা কার্ডে সারি */
function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View>
      <T variant="label" color={colors.inkSoft} style={styles.group}>
        {title}
      </T>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 18 },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: radius.md,
    backgroundColor: colors.mint,
  },
  plus: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
  },
  group: {
    marginTop: 22,
    marginBottom: 8,
    fontSize: 14.5,
    fontFamily: fonts.bodySemi,
  },
  card: {
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.lg,
    paddingHorizontal: 14,
    backgroundColor: colors.white,
  },
  lang: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  langIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirm: {
    gap: space.md,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: space.lg,
  },
  pair: { flexDirection: 'row', gap: space.sm },
});
