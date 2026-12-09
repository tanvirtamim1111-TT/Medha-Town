import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';

import type { KidCard } from '@/content';

import { asciiDigits } from './bn';
import type { Lang } from './i18n';

// ছোটদের অংশে ফোনের নিজের কণ্ঠে পড়ে শোনানো। ইন্টারনেট লাগে না।
// ফোনে বাংলা কণ্ঠ না থাকলে কিছু শোনা না-ও যেতে পারে; অ্যাপ তবু চলবে।

type Voice = Awaited<ReturnType<typeof Speech.getAvailableVoicesAsync>>[number];

// ফোনে কোন কোন কণ্ঠ আছে। ব্রাউজারে তালিকা আসতে দেরি হয়, কখনো আসেই না; তাই ২ সেকেন্ড পর হাল ছাড়ি।
let voices: Voice[] | null = null;
let loading: Promise<Voice[]> | null = null;

function loadVoices(): Promise<Voice[]> {
  loading ??= Promise.race([Speech.getAvailableVoicesAsync(), new Promise<Voice[]>((resolve) => setTimeout(() => resolve([]), 2000))]).then(
    (found) => (voices = found),
    () => (voices = []),
  );
  return loading;
}

/** বাংলাদেশের বাংলা আগে, না থাকলে যেকোনো বাংলা; ইংরেজিতে আমেরিকান আগে */
function voiceFor(lang: 'bn' | 'en'): Voice | undefined {
  const tag = (v: Voice) => v.language.toLowerCase().replace('_', '-');
  const best = lang === 'bn' ? 'bn-bd' : 'en-us';
  return voices?.find((v) => tag(v) === best) ?? voices?.find((v) => tag(v).startsWith(lang));
}

export function speak(text: string, lang: 'bn' | 'en' = 'bn') {
  void Speech.stop();
  // কণ্ঠটা নাম ধরে দিই: কিছু ব্রাউজার শুধু ভাষা দেখে বাংলা কণ্ঠ বাছে না
  const say = () => Speech.speak(text, { language: lang === 'bn' ? 'bn-BD' : 'en-US', voice: voiceFor(lang)?.identifier, rate: 0.85 });
  // প্রথমবার তালিকা আসা পর্যন্ত একটু অপেক্ষা, তারপর থেকে সাথে সাথে
  if (voices) say();
  else void loadVoices().then(say);
}

/** ফোনে এই ভাষার কণ্ঠ নেই, এটা নিশ্চিত জানলে true। তালিকা না পেলে false, যাতে অকারণে ভয় না দেখাই। */
export function useVoiceMissing(lang: 'bn' | 'en'): boolean {
  const check = () => !!voices?.length && !voiceFor(lang);
  const [missing, setMissing] = useState(check);
  useEffect(() => {
    let live = true;
    void loadVoices().then(() => live && setMissing(check()));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  return missing;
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

/** ছোট করে বর্ণ বা সংখ্যার নাম, সাথে চেনা শব্দ। বড় কার্ডে চাপ দিলে, আর খেলায় (যেখানে পর্দায় বর্ণটা লেখা থাকে না) এটাই শোনানো হয়। */
export function kidQuizLine(subjectId: string, card: KidCard, lang: Lang): { speech: string; lang: 'bn' | 'en' } {
  const big = kidBig(subjectId, card, lang);
  if (subjectId === 'en-letters') return { speech: `${big}. ${big} for ${card.word}.`, lang: 'en' };
  if (subjectId === 'numbers') return lang === 'en' ? { speech: card.en ?? big, lang: 'en' } : { speech: card.word, lang: 'bn' };
  return { speech: `${big}। ${big}-তে ${card.word}।`, lang: 'bn' };
}
