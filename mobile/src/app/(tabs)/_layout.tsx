import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/Icon';
import { hasTutor } from '@/lib/classes';
import { useApp, useStrings } from '@/lib/store';
import { fonts } from '@/theme';
import { useTheme } from '@/theme/useTheme';

const TABS: { name: 'home' | 'books' | 'ask' | 'me'; icon: IconName }[] = [
  { name: 'home', icon: 'desk' },
  { name: 'books', icon: 'book' },
  { name: 'ask', icon: 'chat' },
  { name: 'me', icon: 'user' },
];

// নিচের বোতাম: হোম, আমার বই, টিউটর, প্রোফাইল। নার্সারি থেকে চতুর্থে টিউটর নেই, তিনটা বোতাম।
export default function TabsLayout() {
  const { colors, look } = useTheme();
  const play = look === 'play';
  const { profile } = useApp();
  const { s } = useStrings();
  const insets = useSafeAreaInsets();
  if (!profile) return <Redirect href="/welcome" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: play ? colors.ink : colors.deep,
        tabBarInactiveTintColor: colors.ink2,
        tabBarLabelStyle: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, marginTop: 2 },
        tabBarItemStyle: { paddingTop: 6 },
        tabBarStyle: {
          height: 72 + insets.bottom,
          paddingBottom: insets.bottom + 6,
          borderTopColor: play ? colors.outline : colors.line,
          borderTopWidth: play ? 2 : 1,
          backgroundColor: colors.white,
        },
        sceneStyle: { backgroundColor: colors.bg },
      }}>
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: s.tabs[t.name],
            href: t.name === 'ask' && !hasTutor(profile.classId) ? null : undefined,
            tabBarIcon: ({ focused }) => (
              <View
                style={{
                  width: 56,
                  height: 30,
                  borderRadius: 15,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: focused ? (play ? colors.accent : colors.mintStrong) : 'transparent',
                  borderWidth: focused && play ? 1.5 : 0,
                  borderColor: colors.outline,
                }}>
                <Icon name={t.icon} size={22} color={focused ? (play ? colors.ink : colors.deep) : colors.ink2} />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
