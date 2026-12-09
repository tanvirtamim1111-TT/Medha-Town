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
        <Logo width={72} />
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
