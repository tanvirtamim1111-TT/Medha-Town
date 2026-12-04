import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { OptionCard, StepHeader } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { useApp } from '@/lib/store';
import { colors, radius, space } from '@/theme';

import { useSetup } from './_layout';

export default function Role() {
  const { profile } = useApp();
  const { setup, updatePrefs, totalSteps, finished } = useSetup();
  if (profile && !finished) return <Redirect href="/" />;
  const role = setup.prefs.role;

  return (
    <Screen
      edges={['top', 'bottom']}
      top={
        <View style={{ paddingHorizontal: space.page }}>
          <StepHeader step={1} total={totalSteps} />
        </View>
      }
      footer={<Button label="পরের ধাপ" onPress={() => router.push('/start/student')} />}>
      <View style={{ gap: 8, marginTop: 20 }}>
        <T variant="h1" style={{ fontSize: 31, lineHeight: 40 }}>
          কে ব্যবহার করবে?
        </T>
        <T variant="body" color={colors.ink2}>
          এটা দেখে অ্যাপ সাজানো হবে।
        </T>
      </View>

      <View style={{ gap: 14, marginTop: 28 }} accessibilityRole="radiogroup">
        <OptionCard
          icon="book"
          title="আমি শিক্ষার্থী"
          desc="নিজে পড়ব, প্রশ্ন করব, পড়া দেব।"
          on={role === 'student'}
          onPress={() => updatePrefs({ role: 'student' })}
        />
        <OptionCard
          icon="people"
          title="আমি অভিভাবক"
          desc="সন্তানের জন্য খুলব, তার পড়ার খবর দেখব।"
          on={role === 'parent'}
          onPress={() => updatePrefs({ role: 'parent' })}
        />
      </View>

      <View style={styles.note}>
        <Icon name="info" size={22} color={colors.primary} />
        <T variant="sub" color="#24402F" style={{ flex: 1 }}>
          সন্তান নার্সারি থেকে চতুর্থ শ্রেণিতে পড়লে অভিভাবক হিসেবে খুলুন। ছোটদের অংশে কোনো বিজ্ঞাপন নেই।
        </T>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    backgroundColor: colors.mint,
    borderRadius: radius.lg - 2,
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
});
