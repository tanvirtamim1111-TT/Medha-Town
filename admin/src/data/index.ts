import { demoStore } from './demo';
import { supabaseStore } from './supabase';
import type { Store } from './types';

// মেধা টাউনের Supabase project। publishable key অ্যাপ আর ব্রাউজারে রাখার জন্যই বানানো, গোপন না;
// কে কী পারে, সেই নিয়ম database-এই বসানো। secret key এখানে কখনো বসাবেন না।
const SUPABASE = {
  url: 'https://hkbfpdtbogmrommacqnx.supabase.co',
  key: 'sb_publishable_grA__haJrKQndo_9HgOZMQ_n-Si8RTR',
};

// VITE_DEMO=1 দিয়ে বানালে নমুনা মোড: সব কিছু শুধু সেই ব্রাউজারে থাকে
const demo = import.meta.env.VITE_DEMO === '1';
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || SUPABASE.url;
const key = (import.meta.env.VITE_SUPABASE_KEY as string | undefined) || SUPABASE.key;

export const store: Store = !demo && url && key ? supabaseStore(url, key) : demoStore();

export * from './types';
