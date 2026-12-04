import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon, type IconName } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { colors, fonts, radius, space } from '@/theme';

const POINTS: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'bookOpen',
    title: 'বইয়ের প্রশ্নের রেডি উত্তর',
    body: 'নার্সারি থেকে দশম, NCTB বইয়ের উত্তর। শিক্ষকের যাচাই করা, সবসময় ফ্রি।',
  },
  {
    icon: 'chat',
    title: 'পঞ্চম থেকে AI শিক্ষক মেধা স্যার',
    body: 'না বুঝলে প্রশ্ন করো, ধাপে ধাপে বুঝিয়ে দেবেন।',
  },
  {
    icon: 'shield',
    title: 'ছোটদের অংশে কোনো বিজ্ঞাপন নেই',
    body: 'নার্সারি থেকে চতুর্থ শ্রেণি পুরো ফ্রি আর নিরাপদ।',
  },
];

export default function Welcome() {
  return (
    <Screen
      edges={['top', 'bottom']}
      footer={<Button label="শুরু করি" iconAfter="forward" onPress={() => router.push('/signup')} />}>
      <View style={styles.hero}>
        <View style={styles.mark}>
          <T style={styles.markText} color={colors.onPrimary}>
            মে
          </T>
        </View>
        <T variant="display">মেধা টাউন</T>
        <T variant="bodyMedium" color={colors.inkMuted}>
          নার্সারি থেকে দশম শ্রেণি, তোমার পড়ার সাথী
        </T>
      </View>

      <View style={styles.points}>
        {POINTS.map((p) => (
          <View key={p.title} style={styles.point}>
            <View style={styles.pointIcon}>
              <Icon name={p.icon} size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <T variant="label">{p.title}</T>
              <T variant="small" color={colors.inkMuted}>
                {p.body}
              </T>
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { paddingTop: 48, gap: space.xs },
  mark: {
    width: 72,
    height: 72,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.lg,
  },
  markText: { fontFamily: fonts.headingBold, fontSize: 32, lineHeight: 44 },
  points: { gap: space.lg, marginTop: space.xxl },
  point: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  pointIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
