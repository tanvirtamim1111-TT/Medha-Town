import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';

import { Icon, type IconName } from '@/components/Icon';
import { isKidsClass } from '@/lib/classes';
import { useApp } from '@/lib/store';
import { colors, fonts } from '@/theme';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'home', title: 'হোম', icon: 'home' },
  { name: 'books', title: 'বই', icon: 'book' },
  { name: 'ask', title: 'প্রশ্ন', icon: 'chat' },
  { name: 'me', title: 'আমি', icon: 'user' },
];

// পঞ্চম থেকে দশম শ্রেণির জন্য। শিশুরা এখানে আসে না।
export default function TabsLayout() {
  const { profile } = useApp();
  if (!profile) return <Redirect href="/welcome" />;
  if (isKidsClass(profile.classId)) return <Redirect href="/kids" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.inkMuted,
        tabBarLabelStyle: { fontFamily: fonts.bodySemi, fontSize: 12.5, lineHeight: 18 },
        tabBarStyle: { borderTopColor: colors.lineSoft, backgroundColor: colors.white, minHeight: 62 },
        sceneStyle: { backgroundColor: colors.white },
      }}>
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarIcon: ({ color, focused }) => (
              <Icon name={t.icon} color={typeof color === 'string' ? color : colors.inkMuted} size={23} strokeWidth={focused ? 2.3 : 1.9} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
