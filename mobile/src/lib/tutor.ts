import type { ClassId } from './classes';
import { STRINGS, type Lang } from './i18n';
import type { Speed, TeacherId, Terms } from './prefs';

// AI শিক্ষক "মেধা স্যার"।
// ধাপ ৪-এ এখানে Supabase-এর সার্ভার-কোড ডাকা হবে, সেটা Claude Haiku-কে প্রশ্ন পাঠাবে।
// Claude-এর গোপন চাবি কখনো ফোনের অ্যাপে রাখা যাবে না, শুধু সার্ভারে।

export type TutorRequest = {
  question: string;
  classId: ClassId;
  teacher?: TeacherId;
  speed?: Speed;
  /** পরিভাষার পাশে ইংরেজি দেবে কি না */
  terms?: Terms;
  /** অ্যাপের ভাষা: উত্তর এই ভাষায় */
  lang?: Lang;
};

export type TutorReply = {
  text: string;
  /** এখনো আসল AI যুক্ত হয়নি */
  placeholder: boolean;
};

export const TUTOR_CONNECTED = false;

export async function askTutor(req: TutorRequest): Promise<TutorReply> {
  await new Promise((resolve) => setTimeout(resolve, 900));
  return {
    placeholder: true,
    text: STRINGS[req.lang ?? 'en'].ask.notReady,
  };
}
