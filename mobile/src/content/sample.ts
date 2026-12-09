import type { ContentBundle, KidDeck } from './types';

// নমুনা: অ্যাপ দেখানোর জন্য অল্প কিছু প্রশ্ন-উত্তর। আসল বইয়ের অধ্যায় না।
// আসল উত্তর এলে (content-kit দেখুন) একই বিষয়-শ্রেণির নমুনা নিজে থেকেই লুকিয়ে যায়।

export const SAMPLE_CONTENT: ContentBundle = {
  chapters: [
    { id: '9-10-math-s1', subjectId: 'math', level: '9-10', no: 1, title: 'এক চলকবিশিষ্ট সমীকরণ', sample: true },
    { id: '9-10-math-s2', subjectId: 'math', level: '9-10', no: 2, title: 'বীজগাণিতিক রাশি', sample: true },
    { id: '9-10-physics-s1', subjectId: 'physics', level: '9-10', no: 1, title: 'বল', sample: true },
    { id: '8-science-s1', subjectId: 'science', level: '8', no: 1, title: 'উদ্ভিদের খাদ্য তৈরি', sample: true },
    { id: '6-math-s1', subjectId: 'math', level: '6', no: 1, title: 'অনুপাত', sample: true },
    { id: '5-math-s1', subjectId: 'math', level: '5', no: 1, title: 'ভগ্নাংশ', sample: true },
    { id: '5-math-s2', subjectId: 'math', level: '5', no: 2, title: 'গ.সা.গু ও ল.সা.গু', sample: true },
    { id: '3-math-s1', subjectId: 'math', level: '3', no: 1, title: 'গুণ', sample: true },
    { id: '1-math-s1', subjectId: 'math', level: '1', no: 1, title: 'যোগ', sample: true },
    { id: '2-math-s1', subjectId: 'math', level: '2', no: 1, title: 'বিয়োগ', sample: true },
    { id: '4-math-s1', subjectId: 'math', level: '4', no: 1, title: 'ভাগ', sample: true },
  ],
  qas: [
    {
      id: '9-10-math-s1-1', chapterId: '9-10-math-s1', no: 1, kind: 'exercise', verified: false, sample: true,
      q: 'সমাধান কর: x² − 5x + 6 = 0',
      a: 'x² − 5x + 6 = 0\nবা, x² − 2x − 3x + 6 = 0\nবা, x(x − 2) − 3(x − 2) = 0\nবা, (x − 2)(x − 3) = 0\nহয় x − 2 = 0, অথবা x − 3 = 0\n∴ x = 2 অথবা x = 3\n\nউত্তর: x = 2, 3',
    },
    {
      id: '9-10-math-s1-2', chapterId: '9-10-math-s1', no: 2, kind: 'exercise', verified: false, sample: true,
      q: 'সমাধান কর: 3x − 7 = 2x + 5',
      a: '3x − 7 = 2x + 5\nবা, 3x − 2x = 5 + 7\n∴ x = 12\n\nউত্তর: x = 12',
    },
    {
      id: '9-10-math-s1-3', chapterId: '9-10-math-s1', no: 3, kind: 'exercise', verified: false, sample: true,
      q: 'সমাধান কর: (x + 1)/2 = (x − 1)/3',
      a: '(x + 1)/2 = (x − 1)/3\nবা, 3(x + 1) = 2(x − 1)   [আড়গুণন করে]\nবা, 3x + 3 = 2x − 2\nবা, 3x − 2x = −2 − 3\n∴ x = −5\n\nউত্তর: x = −5',
    },
    {
      id: '9-10-math-s2-1', chapterId: '9-10-math-s2', no: 1, kind: 'exercise', verified: false, sample: true,
      q: 'সূত্রের সাহায্যে (102)² এর মান নির্ণয় কর।',
      a: '(a + b)² = a² + 2ab + b²\n\n(102)² = (100 + 2)²\n= 100² + 2 × 100 × 2 + 2²\n= 10000 + 400 + 4\n= 10404\n\nউত্তর: 10404',
    },
    {
      id: '9-10-math-s2-2', chapterId: '9-10-math-s2', no: 2, kind: 'exercise', verified: false, sample: true,
      q: 'উৎপাদকে বিশ্লেষণ কর: x² − 9',
      a: 'x² − 9\n= x² − 3²\n= (x + 3)(x − 3)   [a² − b² = (a + b)(a − b)]\n\nউত্তর: (x + 3)(x − 3)',
    },
    {
      id: '9-10-math-s2-3', chapterId: '9-10-math-s2', no: 3, kind: 'short', verified: false, sample: true,
      q: 'a + b = 7 এবং ab = 12 হলে a² + b² এর মান কত?',
      a: 'a² + b² = (a + b)² − 2ab\n= 7² − 2 × 12\n= 49 − 24\n= 25\n\nউত্তর: 25',
    },
    {
      id: '9-10-physics-s1-1', chapterId: '9-10-physics-s1', no: 1, kind: 'short', verified: false, sample: true,
      q: 'নিউটনের গতির প্রথম সূত্র কী?',
      a: 'বাইরে থেকে কোনো বল প্রয়োগ না করলে স্থির বস্তু স্থিরই থাকবে, আর গতিশীল বস্তু সুষম দ্রুতিতে সরল পথে চলতেই থাকবে।\n\nএই সূত্র থেকে জড়তা আর বলের ধারণা পাওয়া যায়।',
    },
    {
      id: '9-10-physics-s1-2', chapterId: '9-10-physics-s1', no: 2, kind: 'exercise', verified: false, sample: true,
      q: '2 kg ভরের একটি বস্তুর ওপর 10 N বল প্রয়োগ করলে ত্বরণ কত হবে?',
      a: 'দেওয়া আছে, ভর m = 2 kg, বল F = 10 N\n\nআমরা জানি, F = ma\n∴ a = F/m = 10/2 = 5 m/s²\n\nউত্তর: 5 m/s²',
    },
    {
      id: '9-10-physics-s1-3', chapterId: '9-10-physics-s1', no: 3, kind: 'short', verified: false, sample: true,
      q: 'জড়তা কাকে বলে? জড়তা কত প্রকার?',
      a: 'বস্তু যে অবস্থায় আছে, সেই অবস্থায় থাকতে চাওয়ার যে প্রবণতা, তাকে জড়তা বলে।\n\nজড়তা দুই প্রকার:\n১. স্থিতি জড়তা: স্থির বস্তু স্থির থাকতে চায়।\n২. গতি জড়তা: চলন্ত বস্তু চলতেই থাকতে চায়।',
    },
    {
      id: '8-science-s1-1', chapterId: '8-science-s1', no: 1, kind: 'short', verified: false, sample: true,
      q: 'সালোকসংশ্লেষণ কাকে বলে?',
      a: 'সবুজ উদ্ভিদ সূর্যের আলোর উপস্থিতিতে পাতার ক্লোরোফিলের সাহায্যে পানি আর কার্বন ডাইঅক্সাইড থেকে শর্করা জাতীয় খাদ্য তৈরি করে এবং অক্সিজেন ছেড়ে দেয়। এই প্রক্রিয়াকে সালোকসংশ্লেষণ বলে।',
    },
    {
      id: '8-science-s1-2', chapterId: '8-science-s1', no: 2, kind: 'short', verified: false, sample: true,
      q: 'সালোকসংশ্লেষণের জন্য কী কী লাগে?',
      a: '১. সূর্যের আলো\n২. ক্লোরোফিল (পাতার সবুজ রং)\n৩. পানি\n৪. কার্বন ডাইঅক্সাইড',
    },
    {
      id: '6-math-s1-1', chapterId: '6-math-s1', no: 1, kind: 'exercise', verified: false, sample: true,
      q: '15 : 25 কে লঘিষ্ঠ আকারে প্রকাশ কর।',
      a: '15 আর 25-এর গ.সা.গু = 5\n\n15 : 25 = (15 ÷ 5) : (25 ÷ 5) = 3 : 5\n\nউত্তর: 3 : 5',
    },
    {
      id: '5-math-s1-1', chapterId: '5-math-s1', no: 1, kind: 'exercise', verified: false, sample: true,
      q: 'যোগ কর: 1/2 + 1/3',
      a: 'হর 2 আর 3-এর ল.সা.গু = 6\n\n1/2 = 3/6, 1/3 = 2/6\n\n1/2 + 1/3 = 3/6 + 2/6 = 5/6\n\nউত্তর: 5/6',
    },
    {
      id: '5-math-s1-2', chapterId: '5-math-s1', no: 2, kind: 'exercise', verified: false, sample: true,
      q: '8 এর 3/4 অংশ কত?',
      a: '8 × 3/4 = 24/4 = 6\n\nউত্তর: 6',
    },
    {
      id: '5-math-s2-1', chapterId: '5-math-s2', no: 1, kind: 'exercise', verified: false, sample: true,
      q: '12 ও 18 এর গ.সা.গু নির্ণয় কর।',
      a: '12 এর গুণনীয়ক: 1, 2, 3, 4, 6, 12\n18 এর গুণনীয়ক: 1, 2, 3, 6, 9, 18\n\nসাধারণ গুণনীয়কের মধ্যে সবচেয়ে বড় 6\n\nউত্তর: গ.সা.গু = 6',
    },
    {
      id: '3-math-s1-1', chapterId: '3-math-s1', no: 1, kind: 'exercise', verified: false, sample: true,
      q: '7 × 8 = কত?',
      a: '7 × 8 = 56\n\nমনে রাখার উপায়: 7 কে 8 বার যোগ করলে 56 হয়।',
    },
    {
      id: '3-math-s1-2', chapterId: '3-math-s1', no: 2, kind: 'exercise', verified: false, sample: true,
      q: 'একটি খাতার দাম 12 টাকা। 5টি খাতার দাম কত?',
      a: '1টি খাতার দাম 12 টাকা\n5টি খাতার দাম = 12 × 5 = 60 টাকা\n\nউত্তর: 60 টাকা',
    },
    {
      id: '1-math-s1-1', chapterId: '1-math-s1', no: 1, kind: 'exercise', verified: false, sample: true,
      q: '3 + 2 = কত?',
      a: '3 + 2 = 5\n\nউত্তর: 5',
    },
    {
      id: '1-math-s1-2', chapterId: '1-math-s1', no: 2, kind: 'exercise', verified: false, sample: true,
      q: 'রানার কাছে 4টি আম আছে। মা আরও 3টি আম দিলেন। এখন রানার কাছে কয়টি আম?',
      a: '4 + 3 = 7\n\nউত্তর: 7টি আম',
    },
    {
      id: '1-math-s1-3', chapterId: '1-math-s1', no: 3, kind: 'exercise', verified: false, sample: true,
      q: '5 + 4 = কত?',
      a: '5 + 4 = 9\n\nউত্তর: 9',
    },
    {
      id: '2-math-s1-1', chapterId: '2-math-s1', no: 1, kind: 'exercise', verified: false, sample: true,
      q: '15 − 7 = কত?',
      a: '15 − 7 = 8\n\nউত্তর: 8',
    },
    {
      id: '2-math-s1-2', chapterId: '2-math-s1', no: 2, kind: 'exercise', verified: false, sample: true,
      q: 'একটি গাছে 20টি পাখি ছিল। 8টি পাখি উড়ে গেল। এখন গাছে কয়টি পাখি আছে?',
      a: '20 − 8 = 12\n\nউত্তর: 12টি পাখি',
    },
    {
      id: '2-math-s1-3', chapterId: '2-math-s1', no: 3, kind: 'exercise', verified: false, sample: true,
      q: '45 থেকে 23 বিয়োগ করো।',
      a: '45 − 23 = 22\n\nউত্তর: 22',
    },
    {
      id: '4-math-s1-1', chapterId: '4-math-s1', no: 1, kind: 'exercise', verified: false, sample: true,
      q: '84 ÷ 4 = কত?',
      a: '84 ÷ 4 = 21\n\nউত্তর: 21',
    },
    {
      id: '4-math-s1-2', chapterId: '4-math-s1', no: 2, kind: 'exercise', verified: false, sample: true,
      q: '96টি কলম 8 জন শিক্ষার্থীর মধ্যে সমান ভাগে দিলে প্রত্যেকে কয়টি কলম পাবে?',
      a: '96 ÷ 8 = 12\n\nউত্তর: প্রত্যেকে 12টি কলম পাবে।',
    },
    {
      id: '4-math-s1-3', chapterId: '4-math-s1', no: 3, kind: 'exercise', verified: false, sample: true,
      q: '125 কে 5 দিয়ে ভাগ করলে ভাগফল কত?',
      a: '125 ÷ 5 = 25\n\nউত্তর: 25',
    },
  ],
};

export const KID_DECKS: KidDeck[] = [
  {
    id: 'bn-vowels', subjectId: 'bn-letters', level: 'nursery', title: 'স্বরবর্ণ', titleEn: 'Vowels',
    cards: [
      { big: 'অ', word: 'অজগর', en: 'python', picture: '🐍' },
      { big: 'আ', word: 'আম', en: 'mango', picture: '🥭' },
      { big: 'ই', word: 'ইঁদুর', en: 'mouse', picture: '🐭' },
      { big: 'ঈ', word: 'ঈগল', en: 'eagle', picture: '🦅' },
      { big: 'উ', word: 'উট', en: 'camel', picture: '🐫' },
    ],
  },
  {
    id: 'bn-consonants', subjectId: 'bn-letters', level: 'kg', title: 'ব্যঞ্জনবর্ণ', titleEn: 'Consonants',
    cards: [
      { big: 'ক', word: 'কলা', en: 'banana', picture: '🍌' },
      { big: 'খ', word: 'খরগোশ', en: 'rabbit', picture: '🐇' },
      { big: 'গ', word: 'গরু', en: 'cow', picture: '🐄' },
      { big: 'ঘ', word: 'ঘড়ি', en: 'clock', picture: '⏰' },
      { big: 'চ', word: 'চশমা', en: 'glasses', picture: '👓' },
    ],
  },
  {
    id: 'en-abc', subjectId: 'en-letters', level: 'nursery', title: 'A থেকে E', titleEn: 'A to E',
    cards: [
      { big: 'A', word: 'Apple', picture: '🍎' },
      { big: 'B', word: 'Ball', picture: '⚽' },
      { big: 'C', word: 'Cat', picture: '🐱' },
      { big: 'D', word: 'Dog', picture: '🐶' },
      { big: 'E', word: 'Egg', picture: '🥚' },
    ],
  },
  {
    id: 'num-1-5', subjectId: 'numbers', level: 'nursery', title: '১ থেকে ৫', titleEn: '1 to 5',
    cards: [
      { big: '১', word: 'এক', en: 'One', picture: '🍎' },
      { big: '২', word: 'দুই', en: 'Two', picture: '🍎🍎' },
      { big: '৩', word: 'তিন', en: 'Three', picture: '🍎🍎🍎' },
      { big: '৪', word: 'চার', en: 'Four', picture: '🍎🍎🍎🍎' },
      { big: '৫', word: 'পাঁচ', en: 'Five', picture: '🍎🍎🍎🍎🍎' },
    ],
  },
];
