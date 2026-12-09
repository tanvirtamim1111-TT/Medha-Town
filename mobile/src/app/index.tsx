import { Redirect } from 'expo-router';

import { useApp } from '@/lib/store';

// অ্যাপ খুললে: নতুন হলে স্বাগতম, নইলে পড়ার টেবিল। সব শ্রেণির একই পাতা।
export default function Entry() {
  const { profile } = useApp();
  if (!profile) return <Redirect href="/welcome" />;
  return <Redirect href="/home" />;
}
