import { chaptersFor, decksForLevel, getChapter, qasFor, type Subject } from '@/content';

import type { BookLevel } from './classes';
import { deckTitle, subjectName, type Lang, type Strings } from './i18n';
import { kidBig } from './speak';

// বইয়ের তাক আর "চালিয়ে যাও" কার্ড সব শ্রেণিতে একই। নার্সারি-কেজির বইয়ে অধ্যায়ের জায়গায় পাঠ (বর্ণ, সংখ্যা)।

/** বইয়ের নিচের লেখা: কয়টা অধ্যায়, বা কয়টা বর্ণ বা সংখ্যা */
export function bookFoot(s: Strings, subject: Subject, level: BookLevel): string {
  if (subject.kidCards) {
    const total = decksForLevel(subject.id, level).reduce((n, d) => n + d.cards.length, 0);
    return total ? s.kids.cards(total, subject.id === 'numbers') : s.comingSoon;
  }
  const count = chaptersFor(subject.id, level).length;
  return count ? s.chapters(count) : s.comingSoon;
}

export type Current = {
  where: string;
  title: string;
  sub: string;
  href: string;
  /** শেষবার এখানেই ছিল */
  resume: boolean;
  /** নার্সারি-কেজি: যে কার্ডে আছে, তার বর্ণ আর ছবি */
  tile?: { big: string; picture: string };
  /** ০ থেকে ১, শুধু চালু পাঠে */
  progress?: number;
};

/** শেষ খোলা পাঠ বা অধ্যায়; নতুন হলে প্রথম বইয়ের প্রথমটা */
export function currentLesson(
  subjects: Subject[],
  level: BookLevel,
  s: Strings,
  lang: Lang,
  saved: { lastChapterId: string | null; lastDeckId: string | null; kidPos: Record<string, number> },
): Current | undefined {
  const decks = subjects
    .filter((sub) => sub.kidCards)
    .flatMap((sub) => decksForLevel(sub.id, level).map((deck, i) => ({ deck, sub, no: i + 1 })));
  if (decks.length) {
    const found = decks.find((x) => x.deck.id === saved.lastDeckId);
    const { deck, sub, no } = found ?? decks[0];
    const pos = Math.min(found ? (saved.kidPos[deck.id] ?? 0) : 0, deck.cards.length - 1);
    const card = deck.cards[pos];
    return {
      where: s.where(subjectName(sub, lang), no),
      title: deckTitle(deck, lang),
      sub: found ? s.kids.progress(pos + 1, deck.cards.length) : s.kids.cards(deck.cards.length, sub.id === 'numbers'),
      href: `/kids/deck/${deck.id}`,
      resume: !!found,
      tile: card ? { big: kidBig(sub.id, card, lang), picture: Array.from(card.picture)[0] ?? '' } : undefined,
      progress: found ? (pos + 1) / deck.cards.length : undefined,
    };
  }

  const last = saved.lastChapterId ? getChapter(saved.lastChapterId) : undefined;
  let chapter = last && last.level === level ? last : undefined;
  if (!chapter) {
    for (const sub of subjects) {
      chapter = chaptersFor(sub.id, level)[0];
      if (chapter) break;
    }
  }
  const sub = chapter ? subjects.find((x) => x.id === chapter.subjectId) : undefined;
  if (!chapter || !sub) return undefined;
  return {
    where: s.where(subjectName(sub, lang), chapter.no),
    title: chapter.title,
    sub: s.answers(qasFor(chapter.id).length),
    href: `/chapter/${chapter.id}`,
    resume: chapter === last,
  };
}
