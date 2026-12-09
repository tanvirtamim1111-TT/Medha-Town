import { View } from 'react-native';

import { Button } from '@/components/Button';
import { DeepCard } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { useStrings } from '@/lib/store';
import { space } from '@/theme';
import { themed, useTheme } from '@/theme/useTheme';

export default function Plan() {
  const { colors } = useTheme();
  const styles = useStyles();
  const { s } = useStrings();
  const features = s.plan.features;
  return (
    <Screen edges={['top', 'bottom']} top={<TopBar close />} footer={<Button label={s.comingSoon} disabled />}>
      <DeepCard style={{ gap: 6, paddingVertical: 22 }}>
        <T variant="sub" color={colors.onDeepMuted}>
          {s.plan.name}
        </T>
        <View style={styles.price}>
          <T variant="hero" color={colors.onDeep} style={{ fontSize: 40, lineHeight: 50 }}>
            {s.plan.price}
          </T>
          <T variant="body" color={colors.onDeepMuted}>
            {s.plan.perMonth}
          </T>
        </View>
      </DeepCard>

      <View style={{ marginTop: space.lg }}>
        {features.map((f, i) => (
          <View key={f} style={[styles.row, i === features.length - 1 ? { borderBottomWidth: 0 } : null]}>
            <View style={styles.tick}>
              <Icon name="check" size={16} color={colors.primary} strokeWidth={2.6} />
            </View>
            <T variant="body">{f}</T>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const useStyles = themed(({ colors }) => ({
  price: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 54,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  tick: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
}));
