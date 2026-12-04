import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Notice } from '@/components/bits';
import { Icon } from '@/components/Icon';
import { Header, Screen } from '@/components/Screen';
import { T } from '@/components/Text';
import { colors, radius, space } from '@/theme';

const ROWS: { label: string; free: string; plus: string }[] = [
  { label: 'বইয়ের রেডি উত্তর', free: 'সব', plus: 'সব' },
  { label: 'মেধা স্যারকে প্রশ্ন', free: 'দিনে ৩টা', plus: 'দিনে ২০টা' },
  { label: 'বিজ্ঞাপন', free: 'প্রশ্নের আগে', plus: 'নেই' },
  { label: 'খাতার ছবি যাচাই', free: 'নেই', plus: 'আছে' },
  { label: 'অভিভাবকের সাপ্তাহিক রিপোর্ট', free: 'নেই', plus: 'আছে' },
];

export default function Plan() {
  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        <View style={{ gap: space.sm }}>
          <Button label="শিগগির চালু হবে" disabled />
          <T variant="caption" color={colors.inkMuted} align="center">
            পরীক্ষামূলক সংস্করণে এখনো কেনা যায় না
          </T>
        </View>
      }>
      <Header />
      <View style={styles.hero}>
        <T variant="caption" color={colors.onPrimaryMuted}>
          মেধা প্লাস
        </T>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}>
          <T variant="display" color={colors.onPrimary}>
            ১৯৯ টাকা
          </T>
          <T variant="body" color={colors.onPrimaryMuted} style={{ marginBottom: 4 }}>
            / মাস
          </T>
        </View>
        <T variant="small" color={colors.onPrimaryMuted}>
          একটা প্রাইভেট টিউটরের এক মাসের বেতনের দশ ভাগের এক ভাগেরও কম।
        </T>
      </View>

      <View style={styles.table}>
        <View style={[styles.tr, styles.th]}>
          <T variant="caption" color={colors.inkMuted} style={styles.c1} />
          <T variant="caption" color={colors.inkMuted} style={styles.c2}>
            ফ্রি
          </T>
          <T variant="caption" color={colors.primary} style={styles.c2}>
            প্লাস
          </T>
        </View>
        {ROWS.map((r) => (
          <View key={r.label} style={styles.tr}>
            <T variant="small" style={styles.c1}>
              {r.label}
            </T>
            <T variant="small" color={colors.inkMuted} style={styles.c2}>
              {r.free}
            </T>
            <View style={[styles.c2, { flexDirection: 'row', gap: 4, alignItems: 'center' }]}>
              <Icon name="check" size={15} color={colors.primary} strokeWidth={2.4} />
              <T variant="smallMedium" color={colors.primary}>
                {r.plus}
              </T>
            </View>
          </View>
        ))}
      </View>

      <Notice icon="shield">নার্সারি থেকে চতুর্থ শ্রেণির অংশ সবসময় ফ্রি, সেখানে কোনো বিজ্ঞাপন নেই।</Notice>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.primaryDark, borderRadius: radius.xl, padding: space.xl, gap: space.xs },
  table: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  tr: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.lineSoft,
    gap: space.sm,
  },
  th: { borderTopWidth: 0, backgroundColor: colors.surface },
  c1: { flex: 1.4 },
  c2: { flex: 1 },
});
