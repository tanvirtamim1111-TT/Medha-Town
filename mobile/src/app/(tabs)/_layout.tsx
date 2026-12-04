import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/Icon';
import { isKidsClass } from '@/lib/classes';
import { useApp } from '@/lib/store';
import { colors, fonts } from '@/theme';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'home', title: 'পড়া', icon: 'book' },
  { name: 'ask', title: 'প্রশ্ন', icon: 'chat' },
  { name: 'me', title: 'আমি', icon: 'user' },
];

// পঞ্চম থেকে দশম শ্রেণির জন্য। শিশুরা এখানে আসে না।
export default function TabsLayout() {
  const { profile } = useApp();
  const insets = useSafeAreaInsets();
  if (!profile) return <Redirect href="/welcome" />;
  if (isKidsClass(profile.classId)) return <Redirect href="/kids" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.ink3,
        tabBarLabelStyle: { fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 17 },
        tabBarStyle: {
          height: 64 + insets.bottom,
          paddingTop: 4,
          paddingBottom: insets.bottom + 2,
          borderTopColor: colors.line,
          borderTopWidth: StyleSheet.hairlineWidth,
          backgroundColor: colors.white,
        },
        sceneStyle: { backgroundColor: colors.bg },
      }}>
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarIcon: ({ color, focused }) => (
              <Icon name={t.icon} color={typeof color === 'string' ? color : colors.ink3} size={23} strokeWidth={focused ? 2.2 : 1.8} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
