import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/theme/useTheme';

import { Card } from './bits';
import { T } from './Text';

const STAR = 'M12 2.6l2.85 5.95 6.55.8-4.83 4.5 1.25 6.5L12 17.15l-5.82 3.2 1.25-6.5-4.83-4.5 6.55-.8z';

/** তিনটা তারা, যতটা পেয়েছে ততটা ভরা */
export function Stars({ n, size = 52 }: { n: number; size?: number }) {
  const { colors, look } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }} accessibilityLabel={`${n} / 3`}>
      {[0, 1, 2].map((i) => {
        const on = i < n;
        return (
          <Svg key={i} width={size} height={size} viewBox="0 0 24 24" style={i === 1 ? { marginTop: -10 } : null}>
            <Path
              d={STAR}
              fill={on ? colors.accent : colors.hairline}
              stroke={on ? (look === 'play' ? colors.outline : colors.amber) : colors.line}
              strokeWidth={1.4}
              strokeLinejoin="round"
            />
          </Svg>
        );
      })}
    </View>
  );
}

/** পাঠ বা খেলা শেষে: তারা, "শাবাশ!", আর পরের কাজের বোতাম */
export function Celebrate({ stars, title, line, children }: { stars: number; title: string; line: string; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <Card style={{ marginTop: 18, paddingVertical: 28, paddingHorizontal: 20, gap: 14, alignItems: 'stretch' }}>
      <Stars n={stars} />
      <T variant="h1" align="center" style={{ fontSize: 30, lineHeight: 40, marginTop: 6 }}>
        {title}
      </T>
      <T variant="bodyLarge" color={colors.inkSoft} align="center">
        {line}
      </T>
      <View style={{ gap: 10, marginTop: 8 }}>{children}</View>
    </Card>
  );
}
