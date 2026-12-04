import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Logo } from '@/components/Icon';
import { T } from '@/components/Text';
import { colors, radius, space } from '@/theme';

export default function Welcome() {
  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.page}>
      <StatusBar style="dark" />
      <View style={styles.inner}>
        <T variant="smallMedium" color={colors.ink2} style={{ paddingTop: space.lg }}>
          এনসিটিবি পাঠ্যবইভিত্তিক সহায়ক
        </T>

        <View style={styles.middle}>
          <View style={styles.logo}>
            <Logo />
          </View>

          <View style={{ gap: space.md }}>
            <T variant="display">মেধা টাউন</T>
            <T variant="bodyLarge" color={colors.ink2}>
              নার্সারি থেকে দশম শ্রেণি। পাঠ্যবই ধরে পড়াবে তোমার নিজের শিক্ষক।
            </T>
          </View>

          <View style={styles.note}>
            <T variant="bodyMedium">প্রতিটি প্রশ্নের শিক্ষক-যাচাই করা উত্তর</T>
            <T variant="body" color={colors.ink2}>
              ৫ম–১০ম শ্রেণিতে মেধা স্যার ও মেধা আপা সহজ বাংলায় বুঝিয়ে দেবেন।
            </T>
          </View>
        </View>

        <Button label="শুরু করো" onPress={() => router.push('/start/role')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  inner: {
    flex: 1,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    paddingHorizontal: space.page,
    paddingTop: space.lg,
    paddingBottom: space.xl,
  },
  middle: { flex: 1, justifyContent: 'center', alignItems: 'flex-start', gap: space.xl, paddingVertical: space.xxl },
  logo: {
    width: 80,
    height: 80,
    borderRadius: radius.xl,
    backgroundColor: colors.mint,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: {
    alignSelf: 'stretch',
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.line,
    gap: space.sm,
  },
});
