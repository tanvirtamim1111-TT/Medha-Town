import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Segmented } from '@/components/bits';
import { Logo } from '@/components/Icon';
import { T } from '@/components/Text';
import { LANGS } from '@/lib/i18n';
import { useApp, useStrings } from '@/lib/store';
import { radius, space } from '@/theme';
import { themed, useTheme } from '@/theme/useTheme';

export default function Welcome() {
  const { colors } = useTheme();
  const styles = useStyles();
  const { setLang } = useApp();
  const { s, lang } = useStrings();
  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.page}>
      <StatusBar style="dark" />
      <View style={styles.inner}>
        <View style={styles.top}>
          <T variant="smallMedium" color={colors.ink2} style={{ flex: 1 }}>
            {s.welcome.top}
          </T>
          <View style={{ width: 170 }}>
            <Segmented options={LANGS} value={lang} onChange={setLang} />
          </View>
        </View>

        <View style={styles.middle}>
          <View style={styles.logo}>
            <Logo />
          </View>

          <View style={{ gap: space.md }}>
            <T variant="display">{s.appName}</T>
            <T variant="bodyLarge" color={colors.ink2}>
              {s.welcome.tagline}
            </T>
          </View>

          <View style={styles.note}>
            <T variant="bodyMedium">{s.welcome.noteTitle}</T>
            <T variant="body" color={colors.ink2}>
              {s.welcome.noteBody}
            </T>
          </View>
        </View>

        <Button label={s.welcome.start} onPress={() => router.push('/start/role')} />
      </View>
    </SafeAreaView>
  );
}

const useStyles = themed(({ colors }) => ({
  page: { flex: 1, backgroundColor: colors.bg },
  inner: {
    flex: 1,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    paddingHorizontal: space.page,
    paddingTop: space.lg,
    paddingBottom: space.xl,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: space.sm },
  middle: { flex: 1, justifyContent: 'center', alignItems: 'flex-start', gap: space.xl, paddingVertical: space.xxl },
  logo: {
    width: 80,
    height: 80,
    borderRadius: radius.xl,
    backgroundColor: colors.mint,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: {
    alignSelf: 'stretch',
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.line,
    gap: space.sm,
  },
}));
