import { demoStore } from './demo';
import { supabaseStore } from './supabase';
import type { Store } from './types';

// Supabase-এর ঠিকানা আর publishable key থাকে admin/.env ফাইলে (দেখুন .env.example)।
// না থাকলে প্যানেল নমুনা মোডে চলে।
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined;

export const store: Store = url && key ? supabaseStore(url, key) : demoStore();

export * from './types';
