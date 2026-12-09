import { Redirect, Stack } from 'expo-router';

import { isKidsClass } from '@/lib/classes';
import { useApp } from '@/lib/store';
import { useTheme } from '@/theme/useTheme';

// নার্সারি-কেজির বর্ণ আর সংখ্যার পাঠ। এই অংশে কোনো বিজ্ঞাপন বা AI নেই।
export default function KidsLayout() {
  const { colors } = useTheme();
  const { profile } = useApp();
  if (!profile) return <Redirect href="/welcome" />;
  if (!isKidsClass(profile.classId)) return <Redirect href="/home" />;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.white } }} />;
}
