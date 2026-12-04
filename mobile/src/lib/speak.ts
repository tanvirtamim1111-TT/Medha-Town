import * as Speech from 'expo-speech';

import type { KidCard } from '@/content';

// ছোটদের অংশে ফোনের নিজের কণ্ঠে পড়ে শোনানো। ইন্টারনেট লাগে না।
// ফোনে বাংলা কণ্ঠ না থাকলে কিছু শোনা না-ও যেতে পারে; অ্যাপ তবু চলবে।

export function speak(text: string, lang: 'bn' | 'en' = 'bn') {
  void Speech.stop();
  Speech.speak(text, { language: lang === 'bn' ? 'bn-BD' : 'en-US', rate: 0.85 });
}

export function stopSpeaking() {
  void Speech.stop();
}

/** কার্ডটা নিয়ে শিক্ষক যা বলবেন: পর্দায় যা লেখা, আর কানে যা শোনানো হবে */
export function kidLine(subjectId: string, card: KidCard, name?: string) {
  const hello = name ? `শোনো ${name}, ` : '';
  if (subjectId === 'en-letters') {
    return {
      text: `${hello}এটা হলো ${card.big}। ${card.big} for ${card.word}।`,
      speech: `${card.big}. ${card.big} for ${card.word}.`,
      lang: 'en' as const,
    };
  }
  if (subjectId === 'numbers') {
    const text = `${hello}এটা হলো ${card.word}। গুনে দেখো।`;
    return { text, speech: text, lang: 'bn' as const };
  }
  const text = `${hello}এটা হলো ${card.big}। ${card.big}-তে ${card.word}।`;
  return { text, speech: text, lang: 'bn' as const };
}
