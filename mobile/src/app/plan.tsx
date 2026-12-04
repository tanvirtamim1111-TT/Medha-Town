import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Group, Row } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { colors, fonts, space } from '@/theme';

const FEATURES = ['দিনে ২০টি প্রশ্ন', 'কোনো বিজ্ঞাপন নেই', 'খাতার ছবি তুলে যাচাই', 'অভিভাবকের জন্য সাপ্তাহিক রিপোর্ট'];

export default function Plan() {
  return (
    <Screen
      edges={['top', 'bottom']}
      top={<TopBar close />}
      footer={<Button label="শিগগির আসছে" disabled />}>
      <View style={styles.head}>
        <T variant="largeTitle">মেধা প্লাস</T>
        <View style={styles.price}>
          <T style={styles.amount}>১৯৯ টাকা</T>
          <T variant="body" color={colors.ink2}>
            / মাস
          </T>
        </View>
      </View>

      <Group plain>
        {FEATURES.map((f) => (
          <Row key={f} plain title={f} left={<Icon name="check" size={20} color={colors.primary} strokeWidth={2.3} />} />
        ))}
      </Group>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { paddingTop: space.sm, paddingBottom: space.xl, gap: space.xs },
  price: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  amount: { fontFamily: fonts.headingBold, fontSize: 36, lineHeight: 50, color: colors.ink },
});
