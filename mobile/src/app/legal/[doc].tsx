import { Redirect, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { useStrings } from '@/lib/store';
import { space } from '@/theme';
import { useTheme } from '@/theme/useTheme';

// গোপনীয়তা নীতি আর ব্যবহারের শর্ত। লেখা i18n-এ, যাতে দুই ভাষাতেই একই কথা থাকে।
export default function Legal() {
  const { colors } = useTheme();
  const { s } = useStrings();
  const { doc } = useLocalSearchParams<{ doc: string }>();
  if (doc !== 'privacy' && doc !== 'terms') return <Redirect href="/me" />;
  const title = doc === 'privacy' ? s.legal.privacyTitle : s.legal.termsTitle;
  const sections = doc === 'privacy' ? s.legal.privacy : s.legal.terms;
  return (
    <Screen top={<TopBar />}>
      <T variant="h1">{title}</T>
      <T variant="small" color={colors.ink2} style={{ marginTop: 4 }}>
        {s.legal.updated}
      </T>
      <View style={{ gap: space.xl, marginTop: space.xl }}>
        {sections.map((x) => (
          <View key={x.h} style={{ gap: space.sm }}>
            <T variant="h3">{x.h}</T>
            {x.p.map((line) => (
              <T key={line} variant="body" style={{ lineHeight: 27 }}>
                {line}
              </T>
            ))}
          </View>
        ))}
      </View>
    </Screen>
  );
}
