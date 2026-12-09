import { bookLevel, needsGroup, type BookLevel, type ClassId, type GroupId } from '@/lib/classes';

import imported from './data/imported.json';
import { KID_DECKS, SAMPLE_CONTENT } from './sample';
import { SUBJECTS } from './subjects';
import type { Chapter, ContentBundle, KidDeck, QA, Subject } from './types';

export type { Chapter, KidCard, KidDeck, QA, Subject, Tone } from './types';

const IMPORTED = imported as ContentBundle;

// যে বিষয়-স্তরের আসল উত্তর এসেছে, সেখানে নমুনা আর দেখানো হয় না।
const realKeys = new Set(IMPORTED.chapters.map((c) => `${c.level}|${c.subjectId}`));
const sampleChapters = SAMPLE_CONTENT.chapters.filter((c) => !realKeys.has(`${c.level}|${c.subjectId}`));
const sampleChapterIds = new Set(sampleChapters.map((c) => c.id));

const CHAPTERS: Chapter[] = [...IMPORTED.chapters, ...sampleChapters];
const QAS: QA[] = [...IMPORTED.qas, ...SAMPLE_CONTENT.qas.filter((q) => sampleChapterIds.has(q.chapterId))];

// শিশুদের পাঠেও একই নিয়ম: যে বই-স্তরের আসল কার্ড এসেছে, সেখানে নমুনা কার্ড আর না।
const importedDecks = IMPORTED.decks ?? [];
const realDeckKeys = new Set(importedDecks.map((d) => `${d.level}|${d.subjectId}`));
const DECKS: KidDeck[] = [...importedDecks, ...KID_DECKS.filter((d) => !realDeckKeys.has(`${d.level}|${d.subjectId}`))];

const chapterById = new Map(CHAPTERS.map((c) => [c.id, c]));
const qaById = new Map(QAS.map((q) => [q.id, q]));
const subjectById = new Map(SUBJECTS.map((s) => [s.id, s]));

export function subjectsFor(classId: ClassId, group: GroupId | null): Subject[] {
  const level = bookLevel(classId);
  return SUBJECTS.filter((s) => {
    if (!s.levels.includes(level)) return false;
    if (s.groups && needsGroup(classId)) return group ? s.groups.includes(group) : false;
    return true;
  });
}

export function getSubject(id: string): Subject | undefined {
  return subjectById.get(id);
}

export function getChapter(id: string): Chapter | undefined {
  return chapterById.get(id);
}

export function chaptersFor(subjectId: string, level: BookLevel): Chapter[] {
  return CHAPTERS.filter((c) => c.subjectId === subjectId && c.level === level).sort((a, b) => a.no - b.no);
}

export function getQA(id: string): QA | undefined {
  return qaById.get(id);
}

export function qasFor(chapterId: string): QA[] {
  return QAS.filter((q) => q.chapterId === chapterId).sort((a, b) => a.no - b.no);
}

/** এক শ্রেণির সব রেডি উত্তর, খোঁজার জন্য */
export function qasForLevel(level: BookLevel): (QA & { chapter: Chapter })[] {
  const out: (QA & { chapter: Chapter })[] = [];
  for (const qa of QAS) {
    const chapter = chapterById.get(qa.chapterId);
    if (chapter && chapter.level === level) out.push({ ...qa, chapter });
  }
  return out;
}

export function decksFor(subjectId: string): KidDeck[] {
  return DECKS.filter((d) => d.subjectId === subjectId);
}

/** এই স্তরের পাঠ; না থাকলে বিষয়ের সব পাঠ */
export function decksForLevel(subjectId: string, level: BookLevel): KidDeck[] {
  const all = decksFor(subjectId);
  const own = all.filter((d) => d.level === level);
  return own.length ? own : all;
}

export function getDeck(id: string): KidDeck | undefined {
  return DECKS.find((d) => d.id === id);
}

export function hasRealContent(): boolean {
  return IMPORTED.chapters.length > 0;
}
