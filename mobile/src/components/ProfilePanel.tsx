import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { hasTutor } from '@/lib/classes';
import { classLine, LANGS } from '@/lib/i18n';
import { FREE_DAILY_QUESTIONS, PREMIUM_DAILY_QUESTIONS } from '@/lib/quota';
import { useApp, useProfile, useStrings } from '@/lib/store';
import { colors, space } from '@/theme';

import { Avatar, ListRow, Segmented } from './bits';
import { Button } from './Button';
import { T } from './Text';

/** প্রোফাইল: শিক্ষার্থী আর শিশু (অভিভাবকের পাতা) দুই অংশেই একই */
export function ProfilePanel() {
  const profile = useProfile();
  const { premium, remaining, resetAll, prefs, setLang } = useApp();
  const { s, lang } = useStrings();
  const [confirming, setConfirming] = useState(false);
  const tutor = hasTutor(profile.classId);
  const daily = premium ? PREMIUM_DAILY_QUESTIONS : FREE_DAILY_QUESTIONS;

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
          <Pressable
            accessibilityRole="link"
            hitSlop={8}
            onPress={() => router.push({ pathname: '/start/student', params: { edit: '1' } })}>
            <T variant="label" color={colors.primary} style={{ paddingTop: 2 }}>
              {s.me.edit}
            </T>
          </Pressable>
        </View>
      </View>

      {tutor ? (
        <>
          <T variant="label" color={colors.inkSoft} style={styles.group}>
            {s.me.study}
          </T>
          <ListRow title={s.me.plan} value={premium ? s.me.plus : s.me.free} onPress={premium ? undefined : () => router.push('/plan')} />
          <ListRow title={s.me.todayQuestions} value={s.me.left(remaining, daily)} />
          <ListRow
            title={s.me.teacher}
            value={s.teachers[prefs.teacher].name}
            onPress={() => router.push({ pathname: '/start/teacher', params: { edit: '1' } })}
          />
          <ListRow title={s.me.parentPage} onPress={() => router.push('/parent')} last />
        </>
      ) : null}

      <T variant="label" color={colors.inkSoft} style={styles.group}>
        {s.me.app}
      </T>
      <View style={styles.lang}>
        <T variant="body">{s.language}</T>
        <View style={{ width: 200 }}>
          <Segmented options={LANGS} value={lang} onChange={setLang} />
        </View>
      </View>
      <ListRow title={s.me.version} value={s.me.versionNo} last />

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

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  group: { marginTop: 22, marginBottom: 2, fontSize: 14.5 },
  lang: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 60,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  confirm: { gap: space.md },
  pair: { flexDirection: 'row', gap: space.sm },
});
