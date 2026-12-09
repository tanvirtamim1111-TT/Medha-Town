import type { KidDeck, Subject } from '@/content/types';

import { bnDigits } from './bn';
import type { ClassId, GroupId } from './classes';
import type { Slot, Speed, TeacherId, Terms } from './prefs';

// অ্যাপের সব লেখা এখানে, দুই ভাষায়। ডিফল্ট সহজ ইংরেজি; প্রোফাইল বা শুরুর পাতা থেকে বাংলা বাছা যায়।
// বইয়ের অধ্যায় আর প্রশ্ন-উত্তর পাঠ্যবইয়ের ভাষাতেই থাকে, এখানে না।

export type Lang = 'en' | 'bn';
export const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'bn', label: 'বাংলা' },
];

type Teacher = { name: string; short: string; initial: string; voice: string };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const en = {
  appName: 'Medha Town',
  num: (n: number | string) => String(n),
  back: 'Go back',
  close: 'Close',
  profile: 'Profile',
  step: (n: number, total: number) => `Step ${n} / ${total}`,
  save: 'Save',
  next: 'Next',
  start: 'Start',
  comingSoon: 'Coming soon',
  soon: 'Soon',
  parent: 'Parent',
  settings: 'Settings',
  language: 'Language',
  chapters: (n: number) => plural(n, 'chapter', 'chapters'),
  answers: (n: number) => plural(n, 'question with answer', 'questions with answers'),
  questions: (n: number) => plural(n, 'question', 'questions'),
  chapterNo: (n: number) => `Chapter ${n}`,
  where: (subject: string, n: number) => `${subject}, Chapter ${n}`,
  continue: 'Continue',
  startHere: 'Start here',
  openLesson: 'Open lesson',
  myBooks: 'My books',

  classes: {
    nursery: 'Nursery',
    kg: 'KG',
    '1': 'Class 1',
    '2': 'Class 2',
    '3': 'Class 3',
    '4': 'Class 4',
    '5': 'Class 5',
    '6': 'Class 6',
    '7': 'Class 7',
    '8': 'Class 8',
    '9': 'Class 9',
    '10': 'Class 10',
  } as Record<ClassId, string>,
  classShort: {
    nursery: 'Nursery',
    kg: 'KG',
    '1': '1',
    '2': '2',
    '3': '3',
    '4': '4',
    '5': '5',
    '6': '6',
    '7': '7',
    '8': '8',
    '9': '9',
    '10': '10',
  } as Record<ClassId, string>,
  groups: { science: 'Science', humanities: 'Humanities', business: 'Business Studies' } as Record<GroupId, string>,
  /** নবম-দশমের বই একই */
  nineTen: 'Class 9–10',
  classWithGroup: (cls: string, group: string) => `${cls}, ${group}`,
  textbookLine: (level: string) => `${level}, NCTB textbook`,

  teachers: {
    sir: { name: 'Medha Sir', short: 'Sir', initial: 'S', voice: 'Male voice' },
    apa: { name: 'Medha Apa', short: 'Apa', initial: 'A', voice: 'Female voice' },
  } as Record<TeacherId, Teacher>,
  speeds: { slow: 'Slow', normal: 'Normal', fast: 'Fast' } as Record<Speed, string>,
  terms: { bn: 'Bangla only', both: 'With English' } as Record<Terms, string>,
  slots: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', night: 'Night' } as Record<Slot, string>,
  daily: { '30': '30 min', '60': '1 hour', '120': '2 hours', '180': '3 hours+' } as Record<string, string>,

  greeting: (date: Date): string => {
    const h = date.getHours();
    if (h >= 5 && h < 12) return 'Good morning';
    if (h >= 12 && h < 17) return 'Good afternoon';
    return 'Good evening';
  },
  days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  today: 'Today',
  duration: (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (!h) return plural(m, 'minute', 'minutes');
    if (!m) return plural(h, 'hour', 'hours');
    return `${plural(h, 'hour', 'hours')} ${plural(m, 'minute', 'minutes')}`;
  },

  tabs: { home: 'Home', books: 'My books', ask: 'Tutor', me: 'Profile' },

  welcome: {
    top: 'Study help for NCTB textbooks',
    tagline: 'Nursery to Class 10. Your own teacher, right from your textbook.',
    noteTitle: 'Teacher-checked answers for every question',
    noteBody: 'From Class 5 to 10, Medha Sir and Medha Apa explain everything in simple words.',
    start: 'Get started',
  },

  role: {
    title: 'Who will use the app?',
    sub: 'We will set up the app for you.',
    student: 'I am a student',
    studentDesc: 'I will study, ask questions and take tests.',
    parent: 'I am a parent',
    parentDesc: 'I will set it up for my child and follow their progress.',
    note: 'If your child is in Nursery to Class 4, choose parent. The kids section has no ads.',
  },

  student: {
    edit: 'Edit details',
    titleParent: 'About your child',
    title: 'About you',
    sub: 'Your class decides your textbooks. You can change it later.',
    nameParent: 'Child’s name',
    name: 'Name',
    placeholder: 'e.g. Nusrat Jahan',
    cls: 'Class',
    group: 'Group',
  },

  teacher: {
    title: 'Who will teach you?',
    sub: 'Both teach the same way. You can change this later.',
    speed: 'Speaking speed',
    terms: 'Science words',
    hintBoth: 'Example: অতিভুজ (hypotenuse), সালোকসংশ্লেষণ (photosynthesis)',
    hintBn: 'Example: অতিভুজ, সালোকসংশ্লেষণ',
  },

  intro: {
    hello: (first: string) => `${first}, before we start, let me get to know you. Just three questions.`,
    hard: 'Which subjects feel hard?',
    pickMany: 'Pick any',
    daily: 'How long can you study each day?',
    slot: 'When do you like to study?',
    go: 'Let’s start',
  },

  home: {
    askTitle: 'What do you want to know?',
    askSub: 'Textbook questions, homework, anything you don’t understand.',
    askField: 'Type your question here',
    photo: 'Take a photo of your notebook',
    review: 'Needs another look',
    reviewNote: 'A question leaves this list after you get it right twice in a row.',
    reviewMiss: (subject: string, n: number) => `${subject}, wrong ${n === 1 ? 'once' : `${n} times`} in tests`,
    reviewAgain: 'Practise again',
    allBooks: 'All books',
  },

  books: { sub: (cls: string) => `${cls}, NCTB textbooks` },

  subject: {
    progress: (read: number, total: number) => `${read} of ${total} chapters read`,
    empty: 'Answers for this book are coming soon',
    askTutor: 'Ask the tutor',
    chapters: 'Chapters',
    readingNow: 'Reading now',
  },

  chapter: {
    kinds: { exercise: 'Exercise', short: 'Short', creative: 'Creative', mcq: 'MCQ' },
    marks: ['a', 'b', 'c', 'd'],
    correct: 'Correct answer',
    explain: 'Why',
    picture: 'Look at the picture',
    pictureOf: 'Picture for the question',
    answerPicture: 'Picture for the answer',
    board: (board: string, year?: number) => {
      const names: Record<string, string> = {
        dhaka: 'Dhaka Board',
        rajshahi: 'Rajshahi Board',
        cumilla: 'Cumilla Board',
        jashore: 'Jashore Board',
        chattogram: 'Chattogram Board',
        barishal: 'Barishal Board',
        sylhet: 'Sylhet Board',
        dinajpur: 'Dinajpur Board',
        mymensingh: 'Mymensingh Board',
        all: 'All boards',
        madrasah: 'Madrasah Board',
        technical: 'Technical Board',
      };
      return [names[board] ?? '', year ?? ''].filter(Boolean).join(' ');
    },
    stuck: (short: string) => `I don’t get it, ask ${short}`,
    draft: (q: string) => `I didn’t understand the answer to “${q}”. Please explain it more simply.`,
    test: 'Test me',
  },

  test: {
    title: 'Quick test',
    review: 'Needs another look',
    counter: (i: number, n: number) => `Question ${i} / ${n}`,
    retryLater: (nos: string) => `You got number ${nos} wrong. It will come again at the end.`,
    retryNow: 'You got this wrong before. Try once more.',
    asks: (teacher: string) => `${teacher} asks`,
    yourAnswer: 'Your answer',
    writeHere: 'Write here',
    show: 'Show answer',
    check: 'Check my answer',
    bookAnswer: 'Textbook answer',
    matched: 'Does your answer match?',
    no: 'No',
    yes: 'Yes, it matches',
    finish: 'Done',
    over: 'Test finished',
    score: (right: number, total: number) => `${right} of ${total} right`,
    empty: 'There are no questions here yet.',
    savedWrong: 'Wrong answers go to the “Needs another look” list. They leave after two right answers in a row.',
  },

  parentPage: {
    title: 'Parent page',
    sub: (first: string) => `${first}’s study report`,
    studied: 'Studied this week',
    goal: (x: string) => `Goal: ${x}`,
    chart: (parts: string) => `Minutes each day: ${parts}`,
    learned: 'Learned this week',
    score: (right: number, total: number) => `Quick test: ${right} of ${total} right`,
    readOnly: 'Read the chapter',
    noneLearned: 'No chapters read yet this week.',
    help: 'Needs help with',
    noneHelp: 'No mistakes saved right now.',
  },

  plan: {
    name: 'Medha Plus',
    price: '199 Tk',
    perMonth: '/ month',
    features: ['20 questions a day', 'No ads', 'Homework check from a photo', 'Weekly report for parents'],
  },

  me: {
    edit: 'Edit details',
    thisWeek: 'This week',
    opened: 'Lessons opened',
    testsTaken: 'Tests taken',
    weekGoal: "This week's goal",
    teacherShort: 'Teacher',
    goalShort: 'Study goal',
    parentShort: 'For parents',
    parentSub: 'See progress',
    stars: 'Stars',
    plusLine: '20 questions a day, no ads. 199 Tk a month.',
    seePlan: 'See plan',
    study: 'Study',
    plan: 'Plan',
    plus: 'Medha Plus',
    free: 'Free',
    todayQuestions: 'Today’s questions',
    left: (remaining: number, daily: number) => `${remaining} of ${daily} left`,
    teacher: 'Teacher and voice',
    goal: 'Study goal and time',
    review: 'Needs another look',
    saved: 'Saved answers',
    parent: 'Parent',
    parentPage: 'Parent page',
    parentLock: 'Parent lock (PIN)',
    smsReport: 'Weekly report by SMS',
    reminders: 'Reminders',
    reminder: 'Daily study reminder',
    examDates: 'Exam dates',
    app: 'App',
    language: 'Language',
    textSize: 'Text size',
    sound: 'Sound and voice',
    dataSaver: 'Data saver',
    help: 'Help',
    faq: 'Help and common questions',
    report: 'Report a wrong answer',
    contact: 'Contact us',
    share: 'Share the app',
    rate: 'Rate the app',
    about: 'About',
    aboutApp: 'About Medha Town',
    privacy: 'Privacy policy',
    terms: 'Terms of use',
    version: 'Version',
    versionNo: '0.1',
    account: 'Account',
    phone: 'Sign in with phone number',
    deleteAccount: 'Delete account',
    confirm: 'Your name, class and all your data will be removed from this phone.',
    keep: 'Cancel',
    logout: 'Log out',
  },

  about: {
    title: 'About Medha Town',
    lines: [
      'Medha Town is a study app for students in Bangladesh, from Nursery to Class 10. It follows the NCTB textbooks.',
      'A teacher checks every textbook answer before it goes into the app.',
      'From Class 5 to 10, Medha Sir and Medha Apa are AI teachers. They explain in simple words, but they can make mistakes.',
      'Nursery to Class 4 is free. There are no ads and no AI there.',
    ],
  },

  ask: {
    left: (n: number) => `${plural(n, 'question', 'questions')} left today`,
    restart: 'Start again',
    hello: (first: string) => `${first}, what do you want to know? Ask a textbook question or anything you don’t understand.`,
    disclaimer: (teacher: string) => `${teacher} is an AI teacher. Answers can have mistakes.`,
    inBook: 'This is in your textbook',
    usedPlus: 'No questions left today. You can ask again tomorrow.',
    usedFree: (n: number) => `You have used today’s ${n} questions. You get more tomorrow.`,
    adCut: 'The ad did not finish, so your question was not sent.',
    failed: 'Could not send. Try again.',
    seePlus: 'See Medha Plus',
    photo: 'Take a photo of your notebook',
    field: 'Type a question',
    send: 'Send',
    notReady: 'The AI teacher is not on yet. It will start soon.',
    // নার্সারি থেকে চতুর্থ: AI নেই, শুধু শিক্ষকের যাচাই করা বইয়ের উত্তর
  },

  ads: { cancel: 'Cancel', ad: 'Ad', sample: 'Sample ad', seconds: (n: number) => `${n} sec`, send: 'Send question' },

  kids: {
    listen: 'Listen again',
    /** বড় বর্ণের কার্ডে চাপ দিলে শোনা যায় */
    tapToHear: (big: string) => `Tap ${big} to hear it`,
    noVoice: 'This phone has no Bangla voice, so the sound may not play. Add Bangla in the phone’s text-to-speech settings.',
    next: 'Next',
    again: 'Start again',
    lesson: 'In this lesson',
    /** পাঠে কয়টা কার্ড: সংখ্যার বইয়ে সংখ্যা, বাকিগুলোতে বর্ণ */
    cards: (n: number, numbers: boolean) => (numbers ? plural(n, 'number', 'numbers') : plural(n, 'letter', 'letters')),
    progress: (n: number, total: number) => `${n} of ${total}`,
    finish: 'Finish',
    done: (name: string) => `Well done, ${name}!`,
    learned: (cards: string) => `You learned ${cards}.`,
    play: 'Play a game',
    learnAgain: 'Learn again',
    quizTitle: 'Listen and find it',
    quizHint: 'Tap the speaker to hear it again.',
    question: (n: number, total: number) => `${n} of ${total}`,
    sayRight: 'Very good!',
    sayWrong: 'Try again.',
    score: (right: number, total: number) => `You got ${right} of ${total} right the first time.`,
    playAgain: 'Play again',
    backToLesson: 'Back to the lesson',
  },

  pin: {
    enter: 'Enter the parent PIN',
    choose: 'Choose a 4-digit PIN',
    again: 'Enter the same PIN again',
    note: 'A parent needs this PIN to log out, change details or open the parent page.',
    wrong: 'Wrong PIN. Try again.',
    mismatch: "The PINs didn't match. Choose again.",
    forgot: 'Forgot PIN?',
    question: (a: number, b: number) => `For parents: what is ${a} × ${b}?`,
    wrongAnswer: 'Not right. Try this one.',
    off: 'The parent lock is now off.',
    ok: 'OK',
    cancel: 'Cancel',
    delete: 'Delete',
    on: 'On',
    offShort: 'Off',
  },

  legal: {
    updated: 'Last updated: 9 December 2026',
    privacyTitle: 'Privacy policy',
    privacy: [
      {
        h: 'In short',
        p: [
          'Medha Town is a study app for students in Bangladesh, from Nursery to Class 10. We keep as little as we can. This page says what the app keeps and where it goes.',
        ],
      },
      {
        h: 'What stays on the phone',
        p: [
          'The student’s name, class and group, the study settings, the parent PIN, and study progress: lessons opened, test results, study time and stars.',
          'All of this stays on the phone. There are no online accounts yet.',
        ],
      },
      {
        h: 'Nursery to Class 4',
        p: ['Nothing leaves the phone. There are no ads and no AI in these classes.'],
      },
      {
        h: 'Questions to Medha Sir and Medha Apa (Class 5 to 10)',
        p: [
          'When you ask the AI teacher, the question, the class and the study settings are sent to our server to make the answer. An AI service (Claude, made by Anthropic) writes the answer. The student’s name is not sent.',
          'Please do not type personal details, like a phone number or home address, in a question.',
        ],
      },
      {
        h: 'Ads (Class 5 to 10, free plan)',
        p: [
          'On the free plan, a short ad plays before each AI question. Ads come from Google AdMob, set up for children and families, and are not based on personal information. Medha Plus has no ads.',
        ],
      },
      {
        h: 'Reading aloud',
        p: ['Lessons are read aloud with the phone’s own voice.'],
      },
      {
        h: 'Removing your data',
        p: ['Log out removes the name, class and all progress from this phone.'],
      },
      {
        h: 'For parents',
        p: [
          'Young children should use the app with a parent. A parent can set a PIN in Profile, so only they can log out, change details or open the parent page.',
        ],
      },
      {
        h: 'Changes',
        p: ['If this policy changes, we will update this page and the date at the top.'],
      },
    ],
    termsTitle: 'Terms of use',
    terms: [
      {
        h: 'What the app is',
        p: ['Medha Town helps students study their NCTB textbooks. It does not replace school or a teacher.'],
      },
      {
        h: 'Answers',
        p: [
          'A teacher checks the textbook answers in the app.',
          'Medha Sir and Medha Apa are AI teachers. They explain in simple words, but they can make mistakes. Check important answers with your textbook or teacher.',
        ],
      },
      {
        h: 'Free and Medha Plus',
        p: [
          'Nursery to Class 4 is free, with no ads.',
          'From Class 5 to 10, the free plan gives 3 AI questions a day, each after a short ad. Medha Plus costs 199 Tk a month and gives 20 questions a day with no ads.',
        ],
      },
      {
        h: 'Using the app well',
        p: ['Ask about your studies. Do not use the app to bully anyone, to cheat in an exam, or to ask for harmful things.'],
      },
      {
        h: 'Textbooks',
        p: ['The textbooks belong to the National Curriculum and Textbook Board (NCTB). Medha Town uses them to help students learn.'],
      },
      {
        h: 'Parents',
        p: ['Parents are responsible for how young children use the app.'],
      },
      {
        h: 'Changes',
        p: ['We may change these terms as the app grows. The date at the top shows the last change.'],
      },
    ],
  },
};

export type Strings = typeof en;

const d = bnDigits;

const bn: Strings = {
  appName: 'মেধা টাউন',
  num: (n) => d(n),
  back: 'ফিরে যাও',
  close: 'বন্ধ করো',
  profile: 'প্রোফাইল',
  step: (n, total) => `ধাপ ${d(n)} / ${d(total)}`,
  save: 'সেভ করো',
  next: 'পরের ধাপ',
  start: 'শুরু করো',
  comingSoon: 'শিগগির আসছে',
  soon: 'শিগগির',
  parent: 'অভিভাবক',
  settings: 'সেটিংস',
  language: 'ভাষা',
  chapters: (n) => `${d(n)}টি অধ্যায়`,
  answers: (n) => `${d(n)}টি প্রশ্নের উত্তর`,
  questions: (n) => `${d(n)}টি প্রশ্ন`,
  chapterNo: (n) => `অধ্যায় ${d(n)}`,
  where: (subject, n) => `${subject}, অধ্যায় ${d(n)}`,
  continue: 'চালিয়ে যাও',
  startHere: 'আজ থেকে শুরু',
  openLesson: 'পড়া খোলো',
  myBooks: 'আমার বই',

  classes: {
    nursery: 'নার্সারি',
    kg: 'কেজি',
    '1': 'প্রথম শ্রেণি',
    '2': 'দ্বিতীয় শ্রেণি',
    '3': 'তৃতীয় শ্রেণি',
    '4': 'চতুর্থ শ্রেণি',
    '5': 'পঞ্চম শ্রেণি',
    '6': 'ষষ্ঠ শ্রেণি',
    '7': 'সপ্তম শ্রেণি',
    '8': 'অষ্টম শ্রেণি',
    '9': 'নবম শ্রেণি',
    '10': 'দশম শ্রেণি',
  },
  classShort: {
    nursery: 'নার্সারি',
    kg: 'কেজি',
    '1': '১ম',
    '2': '২য়',
    '3': '৩য়',
    '4': '৪র্থ',
    '5': '৫ম',
    '6': '৬ষ্ঠ',
    '7': '৭ম',
    '8': '৮ম',
    '9': '৯ম',
    '10': '১০ম',
  },
  groups: { science: 'বিজ্ঞান', humanities: 'মানবিক', business: 'ব্যবসায় শিক্ষা' },
  nineTen: 'নবম-দশম শ্রেণি',
  classWithGroup: (cls, group) => `${cls}, ${group} বিভাগ`,
  textbookLine: (level) => `${level}, এনসিটিবি পাঠ্যবই`,

  teachers: {
    sir: { name: 'মেধা স্যার', short: 'স্যার', initial: 'স', voice: 'পুরুষ কণ্ঠ' },
    apa: { name: 'মেধা আপা', short: 'আপা', initial: 'আ', voice: 'নারী কণ্ঠ' },
  },
  speeds: { slow: 'ধীরে', normal: 'স্বাভাবিক', fast: 'দ্রুত' },
  terms: { bn: 'শুধু বাংলা', both: 'পাশে ইংরেজিও' },
  slots: { morning: 'সকাল', afternoon: 'বিকেল', evening: 'সন্ধ্যা', night: 'রাত' },
  daily: { '30': '৩০ মিনিট', '60': '১ ঘণ্টা', '120': '২ ঘণ্টা', '180': '৩ ঘণ্টা+' },

  greeting: (date) => {
    const h = date.getHours();
    if (h >= 5 && h < 12) return 'শুভ সকাল';
    if (h >= 12 && h < 16) return 'শুভ দুপুর';
    if (h >= 16 && h < 18) return 'শুভ বিকাল';
    return 'শুভ সন্ধ্যা';
  },
  days: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'],
  today: 'আজ',
  duration: (minutes) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (!h) return `${d(m)} মিনিট`;
    if (!m) return `${d(h)} ঘণ্টা`;
    return `${d(h)} ঘণ্টা ${d(m)} মিনিট`;
  },

  tabs: { home: 'পড়ার টেবিল', books: 'আমার বই', ask: 'টিউটর', me: 'প্রোফাইল' },

  welcome: {
    top: 'এনসিটিবি পাঠ্যবইভিত্তিক সহায়ক',
    tagline: 'নার্সারি থেকে দশম শ্রেণি। পাঠ্যবই ধরে পড়াবে তোমার নিজের শিক্ষক।',
    noteTitle: 'প্রতিটি প্রশ্নের শিক্ষক-যাচাই করা উত্তর',
    noteBody: '৫ম–১০ম শ্রেণিতে মেধা স্যার ও মেধা আপা সহজ বাংলায় বুঝিয়ে দেবেন।',
    start: 'শুরু করো',
  },

  role: {
    title: 'কে ব্যবহার করবে?',
    sub: 'এটা দেখে অ্যাপ সাজানো হবে।',
    student: 'আমি শিক্ষার্থী',
    studentDesc: 'নিজে পড়ব, প্রশ্ন করব, পড়া দেব।',
    parent: 'আমি অভিভাবক',
    parentDesc: 'সন্তানের জন্য খুলব, তার পড়ার খবর দেখব।',
    note: 'সন্তান নার্সারি থেকে চতুর্থ শ্রেণিতে পড়লে অভিভাবক হিসেবে খুলুন। ছোটদের অংশে কোনো বিজ্ঞাপন নেই।',
  },

  student: {
    edit: 'তথ্য বদলাও',
    titleParent: 'সন্তানের পরিচয়',
    title: 'তোমার পরিচয়',
    sub: 'শ্রেণি দেখে পাঠ্যবইগুলো আসবে। পরে বদলানো যাবে।',
    nameParent: 'সন্তানের নাম',
    name: 'নাম',
    placeholder: 'যেমন: নুসরাত জাহান',
    cls: 'শ্রেণি',
    group: 'বিভাগ',
  },

  teacher: {
    title: 'কে পড়াবে তোমাকে?',
    sub: 'দুজন একইভাবে পড়ান। পরে বদলানো যাবে।',
    speed: 'কথা বলার গতি',
    terms: 'পরিভাষা',
    hintBoth: 'যেমন: অতিভুজ (hypotenuse), সালোকসংশ্লেষণ (photosynthesis)',
    hintBn: 'যেমন: অতিভুজ, সালোকসংশ্লেষণ',
  },

  intro: {
    hello: (first) => `${first}, পড়া শুরুর আগে তোমাকে একটু জেনে নিই। তিনটা প্রশ্ন।`,
    hard: 'কোন বিষয়গুলো কঠিন লাগে?',
    pickMany: 'একাধিক বাছো',
    daily: 'প্রতিদিন কতক্ষণ পড়তে পারবে?',
    slot: 'কখন পড়তে সুবিধা?',
    go: 'পড়া শুরু করি',
  },

  home: {
    askTitle: 'কী জানতে চাও?',
    askSub: 'বইয়ের প্রশ্ন, বাড়ির কাজ, না বোঝা যেকোনো কিছু।',
    askField: 'এখানে প্রশ্ন লেখো',
    photo: 'খাতার ছবি তুলে দেখাও',
    review: 'আবার দেখা দরকার',
    reviewNote: 'পরপর দুবার ঠিক হলে তালিকা থেকে সরে যাবে।',
    reviewMiss: (subject, n) => `${subject}, পড়া ধরায় ${d(n)} বার ভুল`,
    reviewAgain: 'আবার দেখো',
    allBooks: 'সব বই',
  },

  books: { sub: (cls) => `${cls}, এনসিটিবি পাঠ্যবই` },

  subject: {
    progress: (read, total) => `${d(total)}টি অধ্যায়ের ${d(read)}টি পড়া হয়েছে`,
    empty: 'এই বইয়ের উত্তর শিগগির আসছে',
    askTutor: 'টিউটরকে প্রশ্ন করো',
    chapters: 'অধ্যায়',
    readingNow: 'এখন পড়ছ',
  },

  chapter: {
    kinds: { exercise: 'অনুশীলনী', short: 'সংক্ষিপ্ত', creative: 'সৃজনশীল', mcq: 'বহুনির্বাচনি' },
    marks: ['ক', 'খ', 'গ', 'ঘ'],
    correct: 'সঠিক উত্তর',
    explain: 'ব্যাখ্যা',
    picture: 'ছবিটা দেখো',
    pictureOf: 'প্রশ্নের ছবি',
    answerPicture: 'উত্তরের ছবি',
    board: (board, year) => {
      const names: Record<string, string> = {
        dhaka: 'ঢাকা বোর্ড',
        rajshahi: 'রাজশাহী বোর্ড',
        cumilla: 'কুমিল্লা বোর্ড',
        jashore: 'যশোর বোর্ড',
        chattogram: 'চট্টগ্রাম বোর্ড',
        barishal: 'বরিশাল বোর্ড',
        sylhet: 'সিলেট বোর্ড',
        dinajpur: 'দিনাজপুর বোর্ড',
        mymensingh: 'ময়মনসিংহ বোর্ড',
        all: 'সকল বোর্ড',
        madrasah: 'মাদ্রাসা বোর্ড',
        technical: 'কারিগরি বোর্ড',
      };
      return [names[board] ?? '', year ? d(year) : ''].filter(Boolean).join(' ');
    },
    stuck: (short) => `বুঝিনি, ${short}কে জিজ্ঞেস করি`,
    draft: (q) => `“${q}” এর উত্তরটা বুঝিনি। আরেকটু সহজ করে বুঝিয়ে দিন।`,
    test: 'পড়া ধরো',
  },

  test: {
    title: 'পড়া ধরা',
    review: 'আবার দেখা দরকার',
    counter: (i, n) => `প্রশ্ন ${d(i)} / ${d(n)}`,
    retryLater: (nos) => `${nos} নম্বর ভুল হয়েছিল। শেষে আবার আসবে।`,
    retryNow: 'এটা আগে ভুল হয়েছিল। আরেকবার চেষ্টা করো।',
    asks: (teacher) => `${teacher} জিজ্ঞেস করছেন`,
    yourAnswer: 'তোমার উত্তর',
    writeHere: 'এখানে লেখো',
    show: 'উত্তর দেখাও',
    check: 'উত্তর মেলাও',
    bookAnswer: 'বইয়ের উত্তর',
    matched: 'তোমার উত্তর মিলেছে?',
    no: 'মেলেনি',
    yes: 'মিলেছে',
    finish: 'শেষ',
    over: 'পড়া ধরা শেষ',
    score: (right, total) => `${d(total)}টায় ${d(right)}টা ঠিক`,
    empty: 'এখানে এখনো কোনো প্রশ্ন নেই।',
    savedWrong: 'ভুলগুলো “আবার দেখা দরকার” তালিকায় রাখা হলো। পরপর দুবার ঠিক হলে সরে যাবে।',
  },

  parentPage: {
    title: 'অভিভাবকের পাতা',
    sub: (first) => `${first}-এর পড়ার খবর`,
    studied: 'এই সপ্তাহে পড়েছে',
    goal: (x) => `লক্ষ্য ${x}`,
    chart: (parts) => `দিনে কত মিনিট: ${parts}`,
    learned: 'এই সপ্তাহে যা শিখেছে',
    score: (right, total) => `পড়া ধরায় ${d(total)}টায় ${d(right)}টা ঠিক`,
    readOnly: 'অধ্যায় পড়েছে',
    noneLearned: 'এই সপ্তাহে এখনো কোনো অধ্যায় পড়া হয়নি।',
    help: 'যেখানে সাহায্য দরকার',
    noneHelp: 'এখন কোনো ভুল জমে নেই।',
  },

  plan: {
    name: 'মেধা প্লাস',
    price: '১৯৯ টাকা',
    perMonth: '/ মাস',
    features: ['দিনে ২০টি প্রশ্ন', 'কোনো বিজ্ঞাপন নেই', 'খাতার ছবি তুলে যাচাই', 'অভিভাবকের জন্য সাপ্তাহিক রিপোর্ট'],
  },

  me: {
    edit: 'তথ্য বদলাও',
    thisWeek: 'এই সপ্তাহে',
    opened: 'পাঠ খোলা হয়েছে',
    testsTaken: 'পড়া ধরা হয়েছে',
    weekGoal: 'এই সপ্তাহের লক্ষ্য',
    teacherShort: 'শিক্ষক',
    goalShort: 'পড়ার লক্ষ্য',
    parentShort: 'অভিভাবক',
    parentSub: 'অগ্রগতি দেখো',
    stars: 'তারা',
    plusLine: 'দিনে ২০টি প্রশ্ন, কোনো বিজ্ঞাপন নেই। মাসে ১৯৯ টাকা।',
    seePlan: 'প্ল্যান দেখো',
    study: 'পড়া',
    plan: 'প্ল্যান',
    plus: 'মেধা প্লাস',
    free: 'ফ্রি',
    todayQuestions: 'আজকের প্রশ্ন',
    left: (remaining, daily) => `${d(daily)}টির ${d(remaining)}টি বাকি`,
    teacher: 'শিক্ষক আর কণ্ঠ',
    goal: 'পড়ার লক্ষ্য আর সময়',
    review: 'আবার দেখা দরকার',
    saved: 'সেভ করা উত্তর',
    parent: 'অভিভাবক',
    parentPage: 'অভিভাবকের পাতা',
    parentLock: 'অভিভাবকের তালা (পিন)',
    smsReport: 'সপ্তাহের রিপোর্ট SMS-এ',
    reminders: 'মনে করিয়ে দেওয়া',
    reminder: 'রোজ পড়ার কথা মনে করানো',
    examDates: 'পরীক্ষার তারিখ',
    app: 'অ্যাপ',
    language: 'ভাষা',
    textSize: 'লেখার আকার',
    sound: 'শব্দ আর কণ্ঠ',
    dataSaver: 'ডেটা বাঁচাও',
    help: 'সাহায্য',
    faq: 'সাহায্য আর সাধারণ প্রশ্ন',
    report: 'ভুল উত্তর জানাও',
    contact: 'যোগাযোগ করো',
    share: 'অ্যাপটা শেয়ার করো',
    rate: 'অ্যাপকে রেটিং দাও',
    about: 'আমাদের কথা',
    aboutApp: 'মেধা টাউন সম্পর্কে',
    privacy: 'গোপনীয়তা নীতি',
    terms: 'ব্যবহারের শর্ত',
    version: 'সংস্করণ',
    versionNo: '০.১',
    account: 'অ্যাকাউন্ট',
    phone: 'ফোন নম্বর দিয়ে লগইন',
    deleteAccount: 'অ্যাকাউন্ট মুছে ফেলো',
    confirm: 'এই ফোন থেকে নাম, শ্রেণি আর সব তথ্য মুছে যাবে।',
    keep: 'থাক',
    logout: 'বের হও',
  },

  about: {
    title: 'মেধা টাউন সম্পর্কে',
    lines: [
      'মেধা টাউন বাংলাদেশের নার্সারি থেকে দশম শ্রেণির শিক্ষার্থীদের পড়ার অ্যাপ। এটা এনসিটিবি পাঠ্যবই মেনে চলে।',
      'অ্যাপে যাওয়ার আগে বইয়ের প্রতিটা উত্তর একজন শিক্ষক যাচাই করেন।',
      'পঞ্চম থেকে দশমে মেধা স্যার আর মেধা আপা AI শিক্ষক। সহজ কথায় বুঝিয়ে দেন, তবে ভুলও হতে পারে।',
      'নার্সারি থেকে চতুর্থ শ্রেণি ফ্রি। সেখানে কোনো বিজ্ঞাপন বা AI নেই।',
    ],
  },

  ask: {
    left: (n) => `আজ ${d(n)}টি প্রশ্ন বাকি`,
    restart: 'নতুন করে শুরু করো',
    hello: (first) => `${first}, কী জানতে চাও? বইয়ের প্রশ্ন বা না বোঝা যেকোনো কিছু লেখো।`,
    disclaimer: (teacher) => `${teacher} AI শিক্ষক, উত্তরে ভুল থাকতে পারে।`,
    inBook: 'পাঠ্যবইয়ে এর উত্তর আছে',
    usedPlus: 'আজকের প্রশ্ন শেষ। কাল আবার করা যাবে।',
    usedFree: (n) => `আজকের ${d(n)}টি প্রশ্ন শেষ। কাল আবার পাবে।`,
    adCut: 'বিজ্ঞাপন শেষ হয়নি, প্রশ্ন পাঠানো হয়নি।',
    failed: 'পাঠানো যায়নি। আবার চেষ্টা করো।',
    seePlus: 'মেধা প্লাস দেখো',
    photo: 'খাতার ছবি তুলে পাঠাও',
    field: 'প্রশ্ন লেখো',
    send: 'পাঠাও',
    notReady: 'AI শিক্ষক এখনো চালু হয়নি। শিগগির চালু হবে।',
  },

  ads: { cancel: 'বাতিল', ad: 'বিজ্ঞাপন', sample: 'নমুনা বিজ্ঞাপন', seconds: (n) => `${d(n)} সেকেন্ড`, send: 'প্রশ্ন পাঠাও' },

  kids: {
    listen: 'আবার শুনি',
    tapToHear: (big) => `${big}-তে চাপ দিলে শোনা যাবে`,
    noVoice: 'এই ফোনে বাংলা কণ্ঠ নেই, তাই শব্দ না-ও বাজতে পারে। ফোনের টেক্সট-টু-স্পিচ সেটিংসে বাংলা যোগ করুন।',
    next: 'পরেরটা',
    again: 'আবার শুরু',
    lesson: 'এই পাঠে আছে',
    cards: (n, numbers) => `${d(n)}টি ${numbers ? 'সংখ্যা' : 'বর্ণ'}`,
    progress: (n, total) => `${d(total)}টির মধ্যে ${d(n)}`,
    finish: 'শেষ',
    done: (name) => `শাবাশ, ${name}!`,
    learned: (cards) => `তুমি ${cards} শিখেছ।`,
    play: 'খেলা খেলি',
    learnAgain: 'আবার শিখি',
    quizTitle: 'শুনে খুঁজে বের করো',
    quizHint: 'আবার শুনতে স্পিকারে চাপ দাও।',
    question: (n, total) => `${d(total)}টির মধ্যে ${d(n)}`,
    sayRight: 'খুব ভালো!',
    sayWrong: 'আবার চেষ্টা করো।',
    score: (right, total) => `প্রথমবারেই ${d(total)}টির মধ্যে ${d(right)}টি ঠিক।`,
    playAgain: 'আবার খেলি',
    backToLesson: 'পাঠে ফিরে যাই',
  },

  pin: {
    enter: 'অভিভাবকের পিন দিন',
    choose: '৪ অঙ্কের একটা পিন বেছে নিন',
    again: 'একই পিন আবার দিন',
    note: 'বের হতে, তথ্য বদলাতে বা অভিভাবকের পাতা খুলতে এই পিন লাগবে।',
    wrong: 'পিন ভুল। আবার চেষ্টা করুন।',
    mismatch: 'দুই পিন মেলেনি। আবার বেছে নিন।',
    forgot: 'পিন ভুলে গেছেন?',
    question: (a, b) => `অভিভাবকের জন্য: ${d(a)} × ${d(b)} = কত?`,
    wrongAnswer: 'ঠিক হয়নি। এটা চেষ্টা করুন।',
    off: 'অভিভাবকের তালা এখন বন্ধ।',
    ok: 'ঠিক আছে',
    cancel: 'বাদ দাও',
    delete: 'মুছুন',
    on: 'চালু',
    offShort: 'বন্ধ',
  },

  legal: {
    updated: 'সর্বশেষ হালনাগাদ: ৯ ডিসেম্বর ২০২৬',
    privacyTitle: 'গোপনীয়তা নীতি',
    privacy: [
      {
        h: 'সংক্ষেপে',
        p: [
          'মেধা টাউন বাংলাদেশের নার্সারি থেকে দশম শ্রেণির শিক্ষার্থীদের পড়ার অ্যাপ। আমরা যত কম সম্ভব তথ্য রাখি। অ্যাপ কী রাখে আর তা কোথায় যায়, এই পাতায় লেখা আছে।',
        ],
      },
      {
        h: 'ফোনে যা থাকে',
        p: [
          'শিক্ষার্থীর নাম, শ্রেণি আর বিভাগ, পড়ার পছন্দ, অভিভাবকের পিন, আর পড়ার হিসাব: কোন পাঠ খোলা হয়েছে, পড়া ধরার ফল, পড়ার সময় আর তারা।',
          'এসব শুধু ফোনেই থাকে। এখনো কোনো অনলাইন অ্যাকাউন্ট নেই।',
        ],
      },
      {
        h: 'নার্সারি থেকে চতুর্থ শ্রেণি',
        p: ['কোনো তথ্য ফোনের বাইরে যায় না। এই শ্রেণিগুলোতে কোনো বিজ্ঞাপন বা AI নেই।'],
      },
      {
        h: 'মেধা স্যার আর মেধা আপাকে প্রশ্ন (পঞ্চম থেকে দশম)',
        p: [
          'AI শিক্ষককে প্রশ্ন করলে প্রশ্নটা, শ্রেণি আর পড়ার পছন্দ উত্তর বানাতে আমাদের সার্ভারে যায়। উত্তর লেখে একটা AI সেবা (Anthropic-এর তৈরি Claude)। শিক্ষার্থীর নাম পাঠানো হয় না।',
          'প্রশ্নে ফোন নম্বর বা বাসার ঠিকানার মতো ব্যক্তিগত তথ্য লিখবেন না।',
        ],
      },
      {
        h: 'বিজ্ঞাপন (পঞ্চম থেকে দশম, ফ্রি প্ল্যান)',
        p: [
          'ফ্রি প্ল্যানে প্রতিটা AI প্রশ্নের আগে একটা ছোট বিজ্ঞাপন চলে। বিজ্ঞাপন আসে Google AdMob থেকে, শিশু আর পরিবারের জন্য ঠিক করা, ব্যক্তিগত তথ্যের ভিত্তিতে নয়। মেধা প্লাসে কোনো বিজ্ঞাপন নেই।',
        ],
      },
      {
        h: 'পড়ে শোনানো',
        p: ['পাঠ পড়ে শোনানো হয় ফোনের নিজের কণ্ঠে।'],
      },
      {
        h: 'তথ্য মুছে ফেলা',
        p: ['"বের হও" চাপলে এই ফোন থেকে নাম, শ্রেণি আর পড়ার সব হিসাব মুছে যায়।'],
      },
      {
        h: 'অভিভাবকদের জন্য',
        p: [
          'ছোট শিশুরা অভিভাবকের সাথে অ্যাপ ব্যবহার করবে। প্রোফাইলে অভিভাবক একটা পিন দিতে পারেন, তখন শুধু তিনিই বের হতে, তথ্য বদলাতে বা অভিভাবকের পাতা খুলতে পারবেন।',
        ],
      },
      {
        h: 'বদল',
        p: ['এই নীতি বদলালে এই পাতা আর ওপরের তারিখ হালনাগাদ করা হবে।'],
      },
    ],
    termsTitle: 'ব্যবহারের শর্ত',
    terms: [
      {
        h: 'অ্যাপটা কী',
        p: ['মেধা টাউন শিক্ষার্থীদের এনসিটিবি পাঠ্যবই পড়তে সাহায্য করে। এটা স্কুল বা শিক্ষকের বদলে নয়।'],
      },
      {
        h: 'উত্তর',
        p: [
          'অ্যাপের পাঠ্যবইয়ের উত্তর একজন শিক্ষক যাচাই করেন।',
          'মেধা স্যার আর মেধা আপা AI শিক্ষক। সহজ কথায় বুঝিয়ে দেন, তবে ভুলও হতে পারে। জরুরি উত্তর পাঠ্যবই বা শিক্ষকের সাথে মিলিয়ে নিও।',
        ],
      },
      {
        h: 'ফ্রি আর মেধা প্লাস',
        p: [
          'নার্সারি থেকে চতুর্থ শ্রেণি ফ্রি, কোনো বিজ্ঞাপন নেই।',
          'পঞ্চম থেকে দশমে ফ্রি প্ল্যানে দিনে ৩টি AI প্রশ্ন, প্রতিটার আগে একটা ছোট বিজ্ঞাপন। মেধা প্লাস মাসে ১৯৯ টাকা: দিনে ২০টি প্রশ্ন, কোনো বিজ্ঞাপন নেই।',
        ],
      },
      {
        h: 'ভালোভাবে ব্যবহার',
        p: ['পড়ার বিষয়ে প্রশ্ন করো। কাউকে হয়রানি করতে, পরীক্ষায় নকল করতে বা ক্ষতিকর কিছু জানতে অ্যাপ ব্যবহার করা যাবে না।'],
      },
      {
        h: 'পাঠ্যবই',
        p: ['পাঠ্যবইয়ের মালিক জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (এনসিটিবি)। শিক্ষার্থীদের শেখাতে মেধা টাউন এগুলো ব্যবহার করে।'],
      },
      {
        h: 'অভিভাবক',
        p: ['ছোট শিশুরা অ্যাপ কীভাবে ব্যবহার করবে, তার দায়িত্ব অভিভাবকের।'],
      },
      {
        h: 'বদল',
        p: ['অ্যাপ বড় হলে এই শর্ত বদলাতে পারে। ওপরের তারিখে শেষ বদলের দিন লেখা থাকে।'],
      },
    ],
  },
};

export const STRINGS: Record<Lang, Strings> = { en, bn };

export function isLang(value: unknown): value is Lang {
  return value === 'en' || value === 'bn';
}

/** বইয়ের স্তর: নবম-দশমের বই একই, তাই মলাটে "নবম-দশম" */
export function levelName(s: Strings, classId: ClassId): string {
  return classId === '9' || classId === '10' ? s.nineTen : s.classes[classId];
}

/** "Class 9, Science" / "নবম শ্রেণি, বিজ্ঞান বিভাগ" */
export function classLine(s: Strings, classId: ClassId, group: GroupId | null): string {
  return group ? s.classWithGroup(s.classes[classId], s.groups[group]) : s.classes[classId];
}

export function subjectName(subject: Subject, lang: Lang): string {
  return lang === 'en' ? subject.nameEn : subject.name;
}

export function subjectCover(subject: Subject, lang: Lang): string {
  return lang === 'en' ? subject.coverEn : subject.cover;
}

/** মলাটের কোণের বড় অক্ষর: মলাটের লেখার প্রথম বর্ণ, কার-চিহ্নসহ ("বা", "অ", "M") */
export function subjectMark(subject: Subject, lang: Lang): string {
  const cover = subjectCover(subject, lang).trim();
  return cover.match(/^.[\u0981-\u0983\u09BC\u09BE-\u09CD\u09D7]*/u)?.[0] ?? '';
}

export function deckTitle(deck: KidDeck, lang: Lang): string {
  return lang === 'en' ? deck.titleEn : deck.title;
}
