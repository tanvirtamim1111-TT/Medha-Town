import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { DeepCard } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { colors, space } from '@/theme';

const FEATURES = ['দিনে ২০টি প্রশ্ন', 'কোনো বিজ্ঞাপন নেই', 'খাতার ছবি তুলে যাচাই', 'অভিভাবকের জন্য সাপ্তাহিক রিপোর্ট'];

export default function Plan() {
  return (
    <Screen edges={['top', 'bottom']} top={<TopBar close />} footer={<Button label="শিগগির আসছে" disabled />}>
      <DeepCard style={{ gap: 6, paddingVertical: 22 }}>
        <T variant="sub" color={colors.onDeepMuted}>
          মেধা প্লাস
        </T>
        <View style={styles.price}>
          <T variant="hero" color={colors.onDeep} style={{ fontSize: 40, lineHeight: 50 }}>
            ১৯৯ টাকা
          </T>
          <T variant="body" color={colors.onDeepMuted}>
            / মাস
          </T>
        </View>
      </DeepCard>

      <View style={{ marginTop: space.lg }}>
        {FEATURES.map((f, i) => (
          <View key={f} style={[styles.row, i === FEATURES.length - 1 ? { borderBottomWidth: 0 } : null]}>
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

const styles = StyleSheet.create({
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
});
