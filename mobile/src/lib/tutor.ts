import type { ClassId } from './classes';

// AI শিক্ষক "মেধা স্যার"।
// ধাপ ৪-এ এখানে Supabase-এর সার্ভার-কোড ডাকা হবে, সেটা Claude Haiku-কে প্রশ্ন পাঠাবে।
// Claude-এর গোপন চাবি কখনো ফোনের অ্যাপে রাখা যাবে না, শুধু সার্ভারে।

export type TutorRequest = {
  question: string;
  classId: ClassId;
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
    text:
      'এটা পরীক্ষামূলক সংস্করণ, তাই AI শিক্ষক এখনো যুক্ত হয়নি। পরের ধাপে Claude যুক্ত হলে এখানে তোমার প্রশ্নের আসল উত্তর আসবে, ধাপে ধাপে বুঝিয়ে।\n\n' +
      `তোমার প্রশ্ন ছিল: “${req.question.trim()}”`,
  };
}
