import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/Icon';
import { isKidsClass } from '@/lib/classes';
import { useApp } from '@/lib/store';
import { colors, fonts } from '@/theme';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'home', title: 'পড়ার টেবিল', icon: 'desk' },
  { name: 'books', title: 'আমার বই', icon: 'book' },
  { name: 'ask', title: 'টিউটর', icon: 'chat' },
  { name: 'me', title: 'প্রোফাইল', icon: 'user' },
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
        tabBarActiveTintColor: colors.deep,
        tabBarInactiveTintColor: colors.ink2,
        tabBarLabelStyle: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, marginTop: 2 },
        tabBarItemStyle: { paddingTop: 6 },
        tabBarStyle: {
          height: 72 + insets.bottom,
          paddingBottom: insets.bottom + 6,
          borderTopColor: colors.line,
          borderTopWidth: 1,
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
            tabBarIcon: ({ focused }) => (
              <View
                style={{
                  width: 56,
                  height: 30,
                  borderRadius: 15,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: focused ? colors.mintStrong : 'transparent',
                }}>
                <Icon name={t.icon} size={22} color={focused ? colors.deep : colors.ink2} />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
