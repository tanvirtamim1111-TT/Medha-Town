import { Redirect } from 'expo-router';

import { isKidsClass } from '@/lib/classes';
import { useApp } from '@/lib/store';

// অ্যাপ খুললে: নতুন হলে স্বাগতম, শিশু হলে শিশুদের অংশ, নইলে পড়ার টেবিল।
export default function Entry() {
  const { profile } = useApp();
  if (!profile) return <Redirect href="/welcome" />;
  if (isKidsClass(profile.classId)) return <Redirect href="/kids" />;
  return <Redirect href="/home" />;
}
