import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// বিষয়ের তালিকা আর আসল কন্টেন্ট অ্যাপের ফোল্ডার থেকেই পড়া হয়, তাই এক ধাপ ওপরের ফোল্ডারও খোলা।
export default defineConfig({
  plugins: [react()],
  server: { fs: { allow: ['..'] } },
});
