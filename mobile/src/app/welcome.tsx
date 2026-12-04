import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { colors, fonts, space } from '@/theme';

export default function Welcome() {
  return (
    <Screen
      scroll={false}
      edges={['top', 'bottom']}
      background={colors.primary}
      footer={<Button label="শুরু করো" variant="inverse" onPress={() => router.push('/signup')} />}>
      <StatusBar style="light" />
      <View style={styles.center}>
        <View style={styles.mark}>
          <T style={styles.markText} color={colors.primary}>
            মে
          </T>
        </View>
        <T style={styles.name} color={colors.onPrimary}>
          মেধা টাউন
        </T>
        <T variant="body" color={colors.onPrimaryMuted}>
          নার্সারি থেকে দশম শ্রেণির পড়া
        </T>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xs, paddingBottom: space.xxl },
  mark: {
    width: 76,
    height: 76,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.lg,
  },
  markText: { fontFamily: fonts.headingBold, fontSize: 34, lineHeight: 46 },
  name: { fontFamily: fonts.headingBold, fontSize: 32, lineHeight: 44 },
});
