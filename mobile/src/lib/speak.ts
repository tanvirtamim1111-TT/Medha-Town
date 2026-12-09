import * as Speech from 'expo-speech';

import type { KidCard } from '@/content';

import { asciiDigits } from './bn';
import type { Lang } from './i18n';

// ছোটদের অংশে ফোনের নিজের কণ্ঠে পড়ে শোনানো। ইন্টারনেট লাগে না।
// ফোনে বাংলা কণ্ঠ না থাকলে কিছু শোনা না-ও যেতে পারে; অ্যাপ তবু চলবে।

export function speak(text: string, lang: 'bn' | 'en' = 'bn') {
  void Speech.stop();
  Speech.speak(text, { language: lang === 'bn' ? 'bn-BD' : 'en-US', rate: 0.85 });
}

export function stopSpeaking() {
  void Speech.stop();
}

/** সংখ্যার কার্ডে ইংরেজিতে 1, 2; বাংলায় ১, ২ */
export function kidBig(subjectId: string, card: KidCard, lang: Lang): string {
  return subjectId === 'numbers' && lang === 'en' ? asciiDigits(card.big) : card.big;
}

/** কার্ডের নিচের শব্দ: সংখ্যার নাম ভাষা মেনে, বর্ণের শব্দ যেমন আছে */
export function kidWord(subjectId: string, card: KidCard, lang: Lang): string {
  return subjectId === 'numbers' && lang === 'en' && card.en ? card.en : card.word;
}

/** কার্ডটা নিয়ে শিক্ষক যা বলবেন: পর্দায় যা লেখা, আর কানে যা শোনানো হবে */
export function kidLine(subjectId: string, card: KidCard, lang: Lang, name?: string) {
  const big = kidBig(subjectId, card, lang);
  if (subjectId === 'en-letters') {
    const hello = name ? (lang === 'en' ? `Listen, ${name}. ` : `শোনো ${name}, `) : '';
    return {
      text: lang === 'en' ? `${hello}This is ${big}. ${big} is for ${card.word}.` : `${hello}এটা হলো ${big}। ${big} for ${card.word}।`,
      speech: `${big}. ${big} for ${card.word}.`,
      lang: 'en' as const,
    };
  }
  if (subjectId === 'numbers') {
    if (lang === 'en') {
      const text = `${name ? `Listen, ${name}. ` : ''}This is ${card.en ?? big}. Count them.`;
      return { text, speech: text, lang: 'en' as const };
    }
    const text = `${name ? `শোনো ${name}, ` : ''}এটা হলো ${card.word}। গুনে দেখো।`;
    return { text, speech: text, lang: 'bn' as const };
  }
  // বাংলা বর্ণ: উচ্চারণ শেখাতে সবসময় বাংলায় শোনানো হয়
  const speech = `এটা হলো ${big}। ${big}-তে ${card.word}।`;
  if (lang === 'en') {
    const meaning = card.en ? ` (${card.en})` : '';
    return { text: `${name ? `Listen, ${name}. ` : ''}This is ${big}. ${big} is for ${card.word}${meaning}.`, speech, lang: 'bn' as const };
  }
  return { text: `${name ? `শোনো ${name}, ` : ''}${speech}`, speech, lang: 'bn' as const };
}

/** খেলায় যা শোনানো হবে: বর্ণ বা সংখ্যার নাম, সাথে চেনা শব্দ। পর্দায় বর্ণটা লেখা থাকে না। */
export function kidQuizLine(subjectId: string, card: KidCard, lang: Lang): { speech: string; lang: 'bn' | 'en' } {
  const big = kidBig(subjectId, card, lang);
  if (subjectId === 'en-letters') return { speech: `${big}. ${big} for ${card.word}.`, lang: 'en' };
  if (subjectId === 'numbers') return lang === 'en' ? { speech: card.en ?? big, lang: 'en' } : { speech: card.word, lang: 'bn' };
  return { speech: `${big}। ${big}-তে ${card.word}।`, lang: 'bn' };
}
