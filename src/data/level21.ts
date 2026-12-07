import { LevelCurriculum } from '../types/qaidah';

export const LEVEL_21_MASTERY: LevelCurriculum = {
  id: 'level-21',
  levelNumber: 21,
  title: 'Grand Qaidah Mastery (200 ⭐)',
  takhtiNumber: 5,
  topic: 'Takhti 1–5 Mega Revision',
  objectives: [
    '200 Stars poora karne par khulne wala Khaas Mastery Level.',
    'Huruf-e-Tahajji, Murakkabat, Harakaat, Tanween, Maddah, Leen, Sukoon aur Tashdeed ka aasan mega revision.',
  ],
  ruleText:
    'MashaAllah! Aapne 200 Stars haasil kar liye hain. Is Level 21 mein Takhti 1 se Takhti 5 tak ke sabhi aham qawaid ka mazedaar mega revision hai.',
  examples: [
    {
      id: 'l21_ex1',
      arabic: 'بَ بِ بُ',
      romanLabel: 'Harakaat (Zabar, Zer, Pesh)',
      explanation: 'Teeno short vowels ko bina khinche jaldi padhein.',
      spokenArabic: 'بَ بِ بُ',
    },
    {
      id: 'l21_ex2',
      arabic: 'بًا بٍ بٌ',
      romanLabel: 'Tanween (Do Zabar, Do Zer, Do Pesh)',
      explanation: 'Tanween mein aakhir mein Noon Saakin ki aawaz aati hai.',
      spokenArabic: 'بًا بٍ بٌ',
    },
    {
      id: 'l21_ex3',
      arabic: 'بَا بِيْ بُوْ',
      romanLabel: 'Huroof-e-Maddah',
      explanation: 'Alif, Yaa aur Waaw Maddah ko 1 Alif ke barabar khinch kar padhein.',
      spokenArabic: 'بَا بِيْ بُوْ',
    },
    {
      id: 'l21_ex4',
      arabic: 'رَبِّ',
      romanLabel: 'Tashdeed (Mushaddad)',
      explanation: 'Tashdeed wale harf ko 2 baar sakhti se mila kar padhein.',
      spokenArabic: 'رَبِّ',
    },
  ],
  activities: [
    {
      id: 'l21_mega_mcq',
      title: 'Mega Qawaid Quiz',
      subtitle: 'Takhti 1–5 Mix Challenge',
      instructions: 'Har sawal ka sahi jawab chunein.',
      mode: 'mcq',
      questions: [
        {
          id: 'l21_q1',
          prompt: 'Zabar ( َ ) harf ke kahan lagta hai?',
          options: [
            { label: 'Harf ke upar', value: 'up' },
            { label: 'Harf ke niche', value: 'down' },
            { label: 'Harf ke aage', value: 'side' },
          ],
          correctValue: 'up',
          explanation: 'Zabar harf ke upar lagta hai.',
          difficulty: 'easy',
        },
        {
          id: 'l21_q2',
          prompt: 'Zer ( ِ ) wala harf chunein:',
          options: [
            { label: 'بَ', value: 'zabar', isArabic: true },
            { label: 'بِ', value: 'zer', isArabic: true },
            { label: 'بُ', value: 'pesh', isArabic: true },
          ],
          correctValue: 'zer',
          explanation: 'بِ ke niche Zer hai.',
          difficulty: 'easy',
        },
        {
          id: 'l21_q3',
          prompt: 'Inmein se Tashdeed ( ّ ) wala lafz kaunsa hai?',
          options: [
            { label: 'أَبْ', value: 'sukoon', isArabic: true },
            { label: 'رَبِّ', value: 'tashdeed', isArabic: true },
            { label: 'بَا', value: 'madd', isArabic: true },
          ],
          correctValue: 'tashdeed',
          explanation: 'رَبِّ mein ب par Tashdeed hai.',
          difficulty: 'easy',
        },
        {
          id: 'l21_q4',
          prompt: 'Tanween kitni hoti hain?',
          options: [
            { label: '3 (Do Zabar, Do Zer, Do Pesh)', value: '3' },
            { label: '2', value: '2' },
            { label: '5', value: '5' },
          ],
          correctValue: '3',
          explanation: 'Tanween 3 hain: Do Zabar, Do Zer, Do Pesh.',
          difficulty: 'easy',
        },
      ],
    },
    {
      id: 'l21_mega_match',
      title: 'Qawaid Matching',
      subtitle: 'Alamat ko Naam se Milayein',
      instructions: 'Sahi alamat ko uske naam se jodein.',
      mode: 'matching',
      questions: [],
      matchingPairs: [
        { id: 'm1', arabic: 'بَ', roman: 'Zabar' },
        { id: 'm2', arabic: 'بِ', roman: 'Zer' },
        { id: 'm3', arabic: 'بُ', roman: 'Pesh' },
        { id: 'm4', arabic: 'أَبْ', roman: 'Jazm / Sukoon' },
        { id: 'm5', arabic: 'رَبِّ', roman: 'Tashdeed' },
      ],
    },
  ],
  finalTestQuestions: [
    {
      id: 'l21_ft1',
      prompt: 'بَا mein kaunsa qaaida hai?',
      arabicDisplay: 'بَا',
      options: [
        { label: 'Alif Maddah', value: 'alif_maddah' },
        { label: 'Huroof-e-Leen', value: 'leen' },
        { label: 'Tashdeed', value: 'tashdeed' },
      ],
      correctValue: 'alif_maddah',
      explanation: 'Zabar ke baad khali Alif ho toh Alif Maddah hota hai.',
      difficulty: 'easy',
    },
    {
      id: 'l21_ft2',
      prompt: 'بُ ko kaise padhenge?',
      arabicDisplay: 'بُ',
      options: [
        { label: 'Bu', value: 'bu' },
        { label: 'Ba', value: 'ba' },
        { label: 'Bi', value: 'bi' },
      ],
      correctValue: 'bu',
      explanation: 'Pesh se U ki aawaz aati hai: بُ = Bu.',
      difficulty: 'easy',
    },
    {
      id: 'l21_ft3',
      prompt: 'Jazm ( ْ ) wale harf ko kaise padhte hain?',
      options: [
        { label: 'Pichhle harf se mila kar', value: 'join' },
        { label: 'Alag se khinch kar', value: 'stretch' },
      ],
      correctValue: 'join',
      explanation: 'Saakin/Jazm wala harf apne se pehle wale mutaharrik harf se mil kar padha jata hai.',
      difficulty: 'easy',
    },
    {
      id: 'l21_ft4',
      prompt: 'Khadi Zabar kitni harakat ke barabar khinchte hain?',
      options: [
        { label: '1 Alif (2 Harakat)', value: '1alif' },
        { label: 'Bina khinche', value: 'none' },
      ],
      correctValue: '1alif',
      explanation: 'Khadi Zabar = Alif Maddah = 1 Alif.',
      difficulty: 'easy',
    },
  ],
};
