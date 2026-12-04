import data from './data/subjects.json';
import type { Subject } from './types';

// বিষয়ের তালিকা থাকে data/subjects.json-এ, যাতে উত্তর তোলার স্ক্রিপ্টও একই তালিকা পড়তে পারে।
// নতুন বিষয় যোগ করতে সেখানে একটা লাইন বাড়ালেই হবে।
export const SUBJECTS = data as Subject[];
