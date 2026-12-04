import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Logo } from '@/components/Icon';
import { T } from '@/components/Text';
import { colors, space } from '@/theme';

export default function Welcome() {
  return (
    <View style={styles.page}>
      <StatusBar style="light" />
      <SafeAreaView edges={['top']} style={styles.hero}>
        <View style={styles.inner}>
          <Logo />
          <T variant="hero" color={colors.onDeep}>
            মেধা টাউন
          </T>
          <T style={styles.tagline} color="#D7EBDF">
            নার্সারি থেকে দশম শ্রেণি। পাঠ্যবই ধরে পড়াবে তোমার নিজের শিক্ষক।
          </T>
        </View>
      </SafeAreaView>

      <SafeAreaView edges={['bottom']} style={styles.bottom}>
        <View style={styles.inner}>
          <Button label="শুরু করো" onPress={() => router.push('/start/role')} />
          <T variant="small" color={colors.ink2} align="center">
            অভিভাবক হলেও এখান থেকেই শুরু করুন।
          </T>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  hero: {
    flex: 1,
    backgroundColor: colors.deep,
    borderBottomWidth: 8,
    borderBottomColor: colors.deepEdge,
    justifyContent: 'flex-end',
  },
  inner: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 28, gap: 18 },
  tagline: { fontSize: 19, lineHeight: 30, maxWidth: 320, paddingBottom: 40 },
  bottom: { paddingTop: 32, paddingBottom: space.xl },
});
