import { View } from 'react-native';

import { Logo } from '@/components/Icon';
import { Screen, TopBar } from '@/components/Screen';
import { T } from '@/components/Text';
import { useStrings } from '@/lib/store';
import { space } from '@/theme';
import { useTheme } from '@/theme/useTheme';

export default function About() {
  const { colors } = useTheme();
  const { s } = useStrings();
  return (
    <Screen top={<TopBar />}>
      <View
        style={{
          alignItems: 'flex-start',
          gap: space.md,
          paddingTop: space.sm,
        }}>
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: 18,
            backgroundColor: colors.mint,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Logo width={44} />
        </View>
        <T variant="h1">{s.about.title}</T>
        <T variant="small" color={colors.ink2}>
          {s.me.version} {s.me.versionNo}
        </T>
      </View>
      <View style={{ gap: space.lg, marginTop: space.xl }}>
        {s.about.lines.map((line) => (
          <T key={line} variant="body" style={{ lineHeight: 27 }}>
            {line}
          </T>
        ))}
      </View>
    </Screen>
  );
}
