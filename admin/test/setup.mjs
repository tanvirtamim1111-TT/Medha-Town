// পরীক্ষায় './fields' এর মতো এক্সটেনশন ছাড়া import-কে './fields.ts' ধরে নেওয়া (Vite যেমন করে)
import { register } from 'node:module';

register('./resolve.mjs', import.meta.url);
