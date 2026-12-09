jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import { fetchAll, SERVER, toBundle } from '@/content/server';

describe('content from the panel', () => {
  it('maps rows to the app shape and drops broken ones', () => {
    const bundle = toBundle({
      chapters: [
        { id: 'c1', subject_id: 'bangla', level: '5', no: 1, title: 'অধ্যায়' },
        { id: 'bad', subject_id: 'bangla', level: 'class-5', no: 2, title: 'ভুল স্তর' },
      ],
      qas: [
        { id: 'q1', chapter_id: 'c1', no: 1, kind: 'short', q: 'প্রশ্ন', a: 'উত্তর' },
        { id: 'q2', chapter_id: 'bad', no: 1, kind: 'short', q: 'প্রশ্ন', a: 'উত্তর' },
        { id: 'q3', chapter_id: 'c1', no: 2, kind: 'weird', q: 'প্রশ্ন', a: ' ' },
      ],
      decks: [
        {
          id: 'd2',
          subject_id: 'bn-letters',
          level: 'kg',
          no: 2,
          title: 'দুই',
          title_en: '',
          cards: [{ big: 'ক', word: 'কলা', picture: '🍌' }],
        },
        {
          id: 'd1',
          subject_id: 'bn-letters',
          level: 'kg',
          no: 1,
          title: 'এক',
          title_en: 'One',
          cards: [
            { big: 'অ', word: 'অজগর', en: 'python', picture: '🐍' },
            { big: '', word: 'x', picture: 'y' },
          ],
        },
        { id: 'empty', subject_id: 'bn-letters', level: 'kg', no: 3, title: 'খালি', title_en: '', cards: [] },
      ],
    });
    expect(bundle.chapters.map((c) => c.id)).toEqual(['c1']);
    expect(bundle.qas).toEqual([{ id: 'q1', chapterId: 'c1', no: 1, kind: 'short', q: 'প্রশ্ন', a: 'উত্তর', verified: true }]);
    expect(bundle.decks?.map((d) => d.id)).toEqual(['d1', 'd2']);
    expect(bundle.decks?.[0].cards).toEqual([{ big: 'অ', word: 'অজগর', en: 'python', picture: '🐍' }]);
    expect(bundle.decks?.[1].titleEn).toBe('দুই');
  });

  it('reads every page of a big table', async () => {
    SERVER.url = 'https://x.supabase.co/';
    SERVER.key = 'sb_publishable_test';
    const urls: string[] = [];
    const rows = Array.from({ length: 2300 }, (_, i) => ({ id: i }));
    const get = async (url: string, init: { headers: Record<string, string> }) => {
      urls.push(url);
      expect(init.headers.apikey).toBe('sb_publishable_test');
      const offset = Number(new URL(url).searchParams.get('offset'));
      return { ok: true, status: 200, json: async () => rows.slice(offset, offset + 1000) };
    };
    const all = await fetchAll<{ id: number }>('qas', 'id', get);
    expect(all).toHaveLength(2300);
    expect(urls).toHaveLength(3);
    expect(urls[0]).toBe('https://x.supabase.co/rest/v1/qas?select=id&order=id&limit=1000&offset=0');
  });
});
