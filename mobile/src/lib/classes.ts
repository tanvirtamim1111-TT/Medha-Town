// শ্রেণির তালিকা আর কোন শ্রেণিতে কী থাকবে, তার নিয়ম এক জায়গায়।

export const CLASS_IDS = ['nursery', 'kg', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'] as const;
export type ClassId = (typeof CLASS_IDS)[number];

export const GROUP_IDS = ['science', 'humanities', 'business'] as const;
export type GroupId = (typeof GROUP_IDS)[number];

// একই বই যেসব শ্রেণি পড়ে, তাদের এক "বইয়ের স্তর"। নবম-দশমের বই একই।
export type BookLevel = Exclude<ClassId, '9' | '10'> | '9-10';

const KIDS: ReadonlySet<ClassId> = new Set(['nursery', 'kg', '1', '2', '3', '4']);

export function isClassId(value: unknown): value is ClassId {
  return typeof value === 'string' && (CLASS_IDS as readonly string[]).includes(value);
}

/** নার্সারি থেকে চতুর্থ: শিশু অংশ। পুরো ফ্রি, বিজ্ঞাপন নেই, AI নেই। */
export function isKidsClass(classId: ClassId): boolean {
  return KIDS.has(classId);
}

/** পঞ্চম থেকে দশম: AI শিক্ষক আছে। */
export function hasTutor(classId: ClassId): boolean {
  return !KIDS.has(classId);
}

/** শুধু AI-যুক্ত অংশে বিজ্ঞাপন। শিশুদের অংশে কখনো না। */
export function adsAllowed(classId: ClassId, premium: boolean): boolean {
  return hasTutor(classId) && !premium;
}

/** নবম-দশমে বিভাগ বাছাই করতে হয়। */
export function needsGroup(classId: ClassId): boolean {
  return classId === '9' || classId === '10';
}

export function bookLevel(classId: ClassId): BookLevel {
  return classId === '9' || classId === '10' ? '9-10' : classId;
}
