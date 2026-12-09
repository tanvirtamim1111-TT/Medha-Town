import { Redirect, router } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { OptionCard, StepHeader } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { useApp, useStrings } from '@/lib/store';
import { radius, space } from '@/theme';
import { themed, useTheme } from '@/theme/useTheme';

import { useSetup } from './_layout';

export default function Role() {
  const { colors } = useTheme();
  const styles = useStyles();
  const { profile } = useApp();
  const { s } = useStrings();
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
      footer={<Button label={s.next} onPress={() => router.push('/start/student')} />}>
      <View style={{ gap: 8, marginTop: 20 }}>
        <T variant="h1" style={{ fontSize: 31, lineHeight: 40 }}>
          {s.role.title}
        </T>
        <T variant="body" color={colors.ink2}>
          {s.role.sub}
        </T>
      </View>

      <View style={{ gap: 14, marginTop: 28 }} accessibilityRole="radiogroup">
        <OptionCard
          icon="book"
          title={s.role.student}
          desc={s.role.studentDesc}
          on={role === 'student'}
          onPress={() => updatePrefs({ role: 'student' })}
        />
        <OptionCard
          icon="people"
          title={s.role.parent}
          desc={s.role.parentDesc}
          on={role === 'parent'}
          onPress={() => updatePrefs({ role: 'parent' })}
        />
      </View>

      <View style={styles.note}>
        <Icon name="info" size={22} color={colors.primary} />
        <T variant="sub" color="#24402F" style={{ flex: 1 }}>
          {s.role.note}
        </T>
      </View>
    </Screen>
  );
}

const useStyles = themed(({ colors }) => ({
  note: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    backgroundColor: colors.mint,
    borderRadius: radius.lg - 2,
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
}));
