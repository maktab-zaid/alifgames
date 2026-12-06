import { LevelActivity, LevelCurriculum, LevelQuestionItem } from '../types/qaidah';

function makeActivities(
  levelNum: number,
  defs: Array<{
    key: string;
    title: string;
    subtitle: string;
    instructions: string;
    mode: 'mcq' | 'audio_mcq' | 'matching';
    questions: LevelQuestionItem[];
    matchingPairs?: Array<{ id: string; arabic: string; roman: string; spokenArabic?: string }>;
  }>
): LevelActivity[] {
  return defs.map((d) => ({
    id: `l${String(levelNum).padStart(2, '0')}_${d.key}`,
    title: d.title,
    subtitle: d.subtitle,
    instructions: d.instructions,
    mode: d.mode,
    questions: d.questions,
    matchingPairs: d.matchingPairs,
  }));
}

export const LEVELS_11_TO_20: LevelCurriculum[] = [
  // ============================================================================
  // LEVEL 11 – PESH CHAMPION (Takhti 3)
  // ============================================================================
  {
    id: 'level-11',
    levelNumber: 11,
    title: 'Pesh Champion',
    takhtiNumber: 3,
    topic: 'Pesh / Damma',
    objectives: [
      'Pesh ki pehchan aur position (harf ke upar).',
      'Sahi short vowel aawaz (U) bina khinche padhna.',
    ],
    ruleText:
      'Hamza Pesh U. Hamza ke upar Pesh hai. Pesh ko jaldi padhe, thoda bhi na khinche.',
    examples: [
      { id: 'l11_ex1', arabic: 'أُ', romanLabel: 'Hamza Pesh U', explanation: 'Harf ke upar chhote Waaw jaisi alamat Pesh hai.', spokenArabic: 'أُ' },
      { id: 'l11_ex2', arabic: 'بُ', romanLabel: 'Baa Pesh Bu', explanation: 'بُ = Bu (jaldi padhein).', spokenArabic: 'بُ' },
      { id: 'l11_ex3', arabic: 'تُ', romanLabel: 'Taa Pesh Tu', explanation: 'تُ = Tu.', spokenArabic: 'تُ' },
      { id: 'l11_ex4', arabic: 'ثُ', romanLabel: 'Saa Pesh Su', explanation: 'ثُ = Su.', spokenArabic: 'ثُ' },
    ],
    activities: makeActivities(11, [
      {
        key: 'pesh_finder',
        title: 'Pesh Finder',
        subtitle: 'Pesh Wala Harf Dhoondhein',
        instructions: 'Jis harf ke upar Pesh hai use chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l11_p1', prompt: 'Pesh wala harf chunein:', options: [{ label: 'بَ', value: 'z', isArabic: true }, { label: 'بِ', value: 'zr', isArabic: true }, { label: 'بُ', value: 'p', isArabic: true }], correctValue: 'p', explanation: 'بُ ke upar Pesh hai.', difficulty: 'easy' },
          { id: 'l11_p2', prompt: 'Pesh kahan lagta hai?', options: [{ label: 'Harf ke upar', value: 'up' }, { label: 'Harf ke niche', value: 'down' }], correctValue: 'up', explanation: 'Pesh harf ke upar lagta hai.', difficulty: 'easy' },
          { id: 'l11_p3', prompt: 'بُ ko kaise padhte hain?', arabicDisplay: 'بُ', options: [{ label: 'Bu', value: 'bu' }, { label: 'Ba', value: 'ba' }, { label: 'Bi', value: 'bi' }], correctValue: 'bu', explanation: 'بُ = Bu.', difficulty: 'easy' },
        ],
      },
      {
        key: 'pesh_audio',
        title: 'Pesh Audio Quiz',
        subtitle: 'Aawaz se Pesh Chunein',
        instructions: 'Arabic aawaz sunein aur sahi harf chunein.',
        mode: 'audio_mcq',
        questions: [
          { id: 'l11_au1', prompt: 'Sunein aur chunein:', spokenArabic: 'بُ', options: [{ label: 'بَ', value: 'ba', isArabic: true }, { label: 'بِ', value: 'bi', isArabic: true }, { label: 'بُ', value: 'bu', isArabic: true }, { label: 'تُ', value: 'tu', isArabic: true }], correctValue: 'bu', explanation: 'بُ = Bu.', difficulty: 'easy' },
          { id: 'l11_au2', prompt: 'Sunein aur chunein:', spokenArabic: 'مُ', options: [{ label: 'مَ', value: 'ma', isArabic: true }, { label: 'مِ', value: 'mi', isArabic: true }, { label: 'مُ', value: 'mu', isArabic: true }, { label: 'نُ', value: 'nu', isArabic: true }], correctValue: 'mu', explanation: 'مُ = Mu.', difficulty: 'easy' },
        ],
      },
      {
        key: 'pesh_match',
        title: 'Harkat Matching',
        subtitle: 'Pesh aur Aawaz Milayein',
        instructions: 'Harf ko uski Pesh ki aawaz se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'ps1', arabic: 'أُ', roman: 'U', spokenArabic: 'أُ' },
          { id: 'ps2', arabic: 'بُ', roman: 'Bu', spokenArabic: 'بُ' },
          { id: 'ps3', arabic: 'رُ', roman: 'Ru', spokenArabic: 'رُ' },
          { id: 'ps4', arabic: 'كُ', roman: 'Ku', spokenArabic: 'كُ' },
        ],
      },
      {
        key: 'pesh_speed',
        title: 'Correct Pronunciation Rule',
        subtitle: 'Pesh Padhne Ka Qaidah',
        instructions: 'Pesh padhne ka sahi tariqa chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l11_r1', prompt: 'Pesh ko kaise padhna chahiye?', options: [{ label: 'Jaldi padhe, thoda bhi na khinche', value: 'fast' }, { label: 'Lamba khinch kar', value: 'long' }], correctValue: 'fast', explanation: 'Pesh ko jaldi padhe, thoda bhi na khinche.', difficulty: 'easy' },
          { id: 'l11_r2', prompt: 'دُ kya padha jayega?', arabicDisplay: 'دُ', options: [{ label: 'Du', value: 'du' }, { label: 'Da', value: 'da' }, { label: 'Di', value: 'di' }], correctValue: 'du', explanation: 'دُ = Du.', difficulty: 'easy' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l11_ft1', prompt: 'Pesh harf ke kahan lagta hai?', options: [{ label: 'Upar', value: 'up' }, { label: 'Niche', value: 'down' }], correctValue: 'up', explanation: 'Pesh harf ke upar hota hai.', difficulty: 'easy' },
      { id: 'l11_ft2', prompt: 'بُ = ?', arabicDisplay: 'بُ', options: [{ label: 'Bu', value: 'bu' }, { label: 'Ba', value: 'ba' }, { label: 'Bi', value: 'bi' }], correctValue: 'bu', explanation: 'بُ = Bu.', difficulty: 'easy' },
      { id: 'l11_ft3', prompt: 'Pesh wala harf chunein:', options: [{ label: 'جُ', value: 'ju', isArabic: true }, { label: 'جَ', value: 'ja', isArabic: true }, { label: 'جِ', value: 'ji', isArabic: true }], correctValue: 'ju', explanation: 'جُ par Pesh hai.', difficulty: 'easy' },
      { id: 'l11_ft4', prompt: 'Pesh ko kaise padhein?', options: [{ label: 'Jaldi, bina khinche', value: 'f' }, { label: 'Khinch kar', value: 'l' }], correctValue: 'f', explanation: 'Pesh ko jaldi padhein.', difficulty: 'easy' },
      { id: 'l11_ft5', prompt: 'سُ = ?', arabicDisplay: 'سُ', options: [{ label: 'Su', value: 'su' }, { label: 'Sa', value: 'sa' }, { label: 'Si', value: 'si' }], correctValue: 'su', explanation: 'سُ = Su.', difficulty: 'easy' },
    ],
  },

  // ============================================================================
  // LEVEL 12 – HARKAT MASTER (Takhti 3)
  // ============================================================================
  {
    id: 'level-12',
    levelNumber: 12,
    title: 'Harkat Master',
    takhtiNumber: 3,
    topic: 'Zabar, Zer aur Pesh Teeno Ki Mashq',
    objectives: [
      'Zabar, Zer aur Pesh ko ek saath pehchanna.',
      'Teeno harkaat ki alag aawaz aur jagah samajhna.',
    ],
    ruleText:
      'Zabar, Zer aur Pesh teeno ko Harkaat kahte hain. Teeno ko jaldi padhein, thoda bhi na khinchein.',
    examples: [
      { id: 'l12_ex1', arabic: 'بَ', romanLabel: 'Ba (Zabar - Upar)', explanation: 'Zabar upar hota hai.', spokenArabic: 'بَ' },
      { id: 'l12_ex2', arabic: 'بِ', romanLabel: 'Bi (Zer - Niche)', explanation: 'Zer niche hota hai.', spokenArabic: 'بِ' },
      { id: 'l12_ex3', arabic: 'بُ', romanLabel: 'Bu (Pesh - Upar)', explanation: 'Pesh upar hota hai.', spokenArabic: 'بُ' },
    ],
    activities: makeActivities(12, [
      {
        key: 'harkat_sorting',
        title: 'Harkat Sorting',
        subtitle: 'Zabar, Zer ya Pesh?',
        instructions: 'Dikhaye gaye harf par kaunsi harkat hai?',
        mode: 'mcq',
        questions: [
          { id: 'l12_s1', prompt: 'تَ par kaunsi harkat hai?', arabicDisplay: 'تَ', options: [{ label: 'Zabar', value: 'z' }, { label: 'Zer', value: 'zr' }, { label: 'Pesh', value: 'p' }], correctValue: 'z', explanation: 'تَ par Zabar hai.', difficulty: 'easy' },
          { id: 'l12_s2', prompt: 'تِ par kaunsi harkat hai?', arabicDisplay: 'تِ', options: [{ label: 'Zabar', value: 'z' }, { label: 'Zer', value: 'zr' }, { label: 'Pesh', value: 'p' }], correctValue: 'zr', explanation: 'تِ par Zer hai.', difficulty: 'easy' },
          { id: 'l12_s3', prompt: 'تُ par kaunsi harkat hai?', arabicDisplay: 'تُ', options: [{ label: 'Zabar', value: 'z' }, { label: 'Zer', value: 'zr' }, { label: 'Pesh', value: 'p' }], correctValue: 'p', explanation: 'تُ par Pesh hai.', difficulty: 'easy' },
        ],
      },
      {
        key: 'sound_select',
        title: 'Correct Sound Selection',
        subtitle: 'Sahi Aawaz Chunein',
        instructions: 'Harf ki sahi aawaz chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l12_c1', prompt: 'نَ = ?', arabicDisplay: 'نَ', options: [{ label: 'Na', value: 'na' }, { label: 'Ni', value: 'ni' }, { label: 'Nu', value: 'nu' }], correctValue: 'na', explanation: 'نَ = Na.', difficulty: 'easy' },
          { id: 'l12_c2', prompt: 'نِ = ?', arabicDisplay: 'نِ', options: [{ label: 'Na', value: 'na' }, { label: 'Ni', value: 'ni' }, { label: 'Nu', value: 'nu' }], correctValue: 'ni', explanation: 'نِ = Ni.', difficulty: 'easy' },
          { id: 'l12_c3', prompt: 'نُ = ?', arabicDisplay: 'نُ', options: [{ label: 'Na', value: 'na' }, { label: 'Ni', value: 'ni' }, { label: 'Nu', value: 'nu' }], correctValue: 'nu', explanation: 'نُ = Nu.', difficulty: 'easy' },
        ],
      },
      {
        key: 'three_harkat_match',
        title: 'Three Harkat Memory Match',
        subtitle: 'Harkaat Milayein',
        instructions: 'Har shakl ko uski sahi aawaz se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'hm1', arabic: 'قَ', roman: 'Qa', spokenArabic: 'قَ' },
          { id: 'hm2', arabic: 'قِ', roman: 'Qi', spokenArabic: 'قِ' },
          { id: 'hm3', arabic: 'قُ', roman: 'Qu', spokenArabic: 'قُ' },
        ],
      },
      {
        key: 'audio_diff',
        title: 'Audio Difference',
        subtitle: 'Teeno Aawazon Mein Farq',
        instructions: 'Aawaz sunein aur sahi harf chunein.',
        mode: 'audio_mcq',
        questions: [
          { id: 'l12_au1', prompt: 'Sunein aur chunein:', spokenArabic: 'كَ', options: [{ label: 'كَ', value: 'ka', isArabic: true }, { label: 'كِ', value: 'ki', isArabic: true }, { label: 'كُ', value: 'ku', isArabic: true }], correctValue: 'ka', explanation: 'كَ = Ka.', difficulty: 'easy' },
          { id: 'l12_au2', prompt: 'Sunein aur chunein:', spokenArabic: 'كِ', options: [{ label: 'كَ', value: 'ka', isArabic: true }, { label: 'كِ', value: 'ki', isArabic: true }, { label: 'كُ', value: 'ku', isArabic: true }], correctValue: 'ki', explanation: 'كِ = Ki.', difficulty: 'easy' },
          { id: 'l12_au3', prompt: 'Sunein aur chunein:', spokenArabic: 'كُ', options: [{ label: 'كَ', value: 'ka', isArabic: true }, { label: 'كِ', value: 'ki', isArabic: true }, { label: 'كُ', value: 'ku', isArabic: true }], correctValue: 'ku', explanation: 'كُ = Ku.', difficulty: 'easy' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l12_ft1', prompt: 'Zabar, Zer aur Pesh ko kya kahte hain?', options: [{ label: 'Harkaat', value: 'h' }, { label: 'Maddah', value: 'm' }], correctValue: 'h', explanation: 'In teeno ko Harkaat kahte hain.', difficulty: 'easy' },
      { id: 'l12_ft2', prompt: 'حَ = ?', arabicDisplay: 'حَ', options: [{ label: 'Ha', value: 'ha' }, { label: 'Hi', value: 'hi' }, { label: 'Hu', value: 'hu' }], correctValue: 'ha', explanation: 'حَ = Ha.', difficulty: 'easy' },
      { id: 'l12_ft3', prompt: 'حِ = ?', arabicDisplay: 'حِ', options: [{ label: 'Ha', value: 'ha' }, { label: 'Hi', value: 'hi' }, { label: 'Hu', value: 'hu' }], correctValue: 'hi', explanation: 'حِ = Hi.', difficulty: 'easy' },
      { id: 'l12_ft4', prompt: 'حُ = ?', arabicDisplay: 'حُ', options: [{ label: 'Ha', value: 'ha' }, { label: 'Hi', value: 'hi' }, { label: 'Hu', value: 'hu' }], correctValue: 'hu', explanation: 'حُ = Hu.', difficulty: 'easy' },
      { id: 'l12_ft5', prompt: 'Kaunsi harkat harf ke niche lagti hai?', options: [{ label: 'Zer', value: 'zer' }, { label: 'Zabar', value: 'zabar' }, { label: 'Pesh', value: 'pesh' }], correctValue: 'zer', explanation: 'Sirf Zer harf ke niche hota hai.', difficulty: 'easy' },
    ],
  },

  // ============================================================================
  // LEVEL 13 – READ AND COMBINE (Takhti 3)
  // ============================================================================
  {
    id: 'level-13',
    levelNumber: 13,
    title: 'Read and Combine',
    takhtiNumber: 3,
    topic: 'Harkaat Reading Practice',
    objectives: [
      'Teeno short vowels ke saath Arabic huruf ki rawani se padhai.',
      'RTL tarteeb mein huruf ko jald padhna.',
    ],
    ruleText:
      'Harf par Zabar, Zer ya Pesh dekh kar bina ruke aur bina khinche saaf aawaz mein padhein.',
    examples: [
      { id: 'l13_ex1', arabic: 'بَ تَ ثَ', romanLabel: 'Ba Ta Sa', explanation: 'Teeno par Zabar hai.', spokenArabic: 'بَ تَ ثَ' },
      { id: 'l13_ex2', arabic: 'بِ تِ ثِ', romanLabel: 'Bi Ti Si', explanation: 'Teeno par Zer hai.', spokenArabic: 'بِ تِ ثِ' },
      { id: 'l13_ex3', arabic: 'بُ تُ ثُ', romanLabel: 'Bu Tu Su', explanation: 'Teeno par Pesh hai.', spokenArabic: 'بُ تُ ثُ' },
    ],
    activities: makeActivities(13, [
      {
        key: 'read_card',
        title: 'Read the Card',
        subtitle: 'Card Padh Kar Chunein',
        instructions: 'Arabic card padhein aur sahi Roman Urdu padhai chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l13_r1', prompt: 'Yeh card kaise padhenge?', arabicDisplay: 'بَ تَ ثَ', options: [{ label: 'Ba Ta Sa', value: 'bts' }, { label: 'Bi Ti Si', value: 'bits' }, { label: 'Bu Tu Su', value: 'buts' }], correctValue: 'bts', explanation: 'Teeno par Zabar hai: Ba Ta Sa.', difficulty: 'easy' },
          { id: 'l13_r2', prompt: 'Yeh card kaise padhenge?', arabicDisplay: 'بِ تِ ثِ', options: [{ label: 'Ba Ta Sa', value: 'bts' }, { label: 'Bi Ti Si', value: 'bits' }, { label: 'Bu Tu Su', value: 'buts' }], correctValue: 'bits', explanation: 'Teeno par Zer hai: Bi Ti Si.', difficulty: 'easy' },
          { id: 'l13_r3', prompt: 'Yeh card kaise padhenge?', arabicDisplay: 'بُ تُ ثُ', options: [{ label: 'Ba Ta Sa', value: 'bts' }, { label: 'Bi Ti Si', value: 'bits' }, { label: 'Bu Tu Su', value: 'buts' }], correctValue: 'buts', explanation: 'Teeno par Pesh hai: Bu Tu Su.', difficulty: 'easy' },
        ],
      },
      {
        key: 'sequence_reading',
        title: 'Letter Sequence Reading',
        subtitle: 'Mili Hui Harkaat Padhein',
        instructions: 'Alag-alag harkaat ke saath lafz padhein.',
        mode: 'mcq',
        questions: [
          { id: 'l13_q1', prompt: 'كَتَبَ kaise padhenge?', arabicDisplay: 'كَتَبَ', options: [{ label: 'Ka-ta-ba', value: 'ktb' }, { label: 'Ki-ti-bi', value: 'ktbi' }, { label: 'Ku-tu-bu', value: 'ktbu' }], correctValue: 'ktb', explanation: 'كَ تَ بَ = Ka-ta-ba.', difficulty: 'medium' },
          { id: 'l13_q2', prompt: 'عَلِمَ kaise padhenge?', arabicDisplay: 'عَلِمَ', options: [{ label: 'A-li-ma', value: 'alm' }, { label: 'A-la-ma', value: 'alam' }, { label: 'U-li-ma', value: 'ulm' }], correctValue: 'alm', explanation: 'عَ لِ مَ = A-li-ma.', difficulty: 'medium' },
        ],
      },
      {
        key: 'combine_match',
        title: 'Read & Match',
        subtitle: 'Card aur Padhai Milayein',
        instructions: 'Arabic card ko sahi padhai se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'cb1', arabic: 'بَ تَ ثَ', roman: 'Ba Ta Sa', spokenArabic: 'بَ تَ ثَ' },
          { id: 'cb2', arabic: 'بِ تِ ثِ', roman: 'Bi Ti Si', spokenArabic: 'بِ تِ ثِ' },
          { id: 'cb3', arabic: 'بُ تُ ثُ', roman: 'Bu Tu Su', spokenArabic: 'بُ تُ ثُ' },
        ],
      },
      {
        key: 'audio_to_letter',
        title: 'Audio to Letter',
        subtitle: 'Sunein aur Card Chunein',
        instructions: 'Aawaz sunein aur sahi Arabic card chunein.',
        mode: 'audio_mcq',
        questions: [
          { id: 'l13_au1', prompt: 'Sunein aur chunein:', spokenArabic: 'بَ تَ ثَ', options: [{ label: 'بَ تَ ثَ', value: 'z', isArabic: true }, { label: 'بِ تِ ثِ', value: 'zr', isArabic: true }, { label: 'بُ تُ ثُ', value: 'p', isArabic: true }], correctValue: 'z', explanation: 'بَ تَ ثَ', difficulty: 'easy' },
          { id: 'l13_au2', prompt: 'Sunein aur chunein:', spokenArabic: 'بُ تُ ثُ', options: [{ label: 'بَ تَ ثَ', value: 'z', isArabic: true }, { label: 'بِ تِ ثِ', value: 'zr', isArabic: true }, { label: 'بُ تُ ثُ', value: 'p', isArabic: true }], correctValue: 'p', explanation: 'بُ تُ ثُ', difficulty: 'easy' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l13_ft1', prompt: 'بَ تَ ثَ = ?', arabicDisplay: 'بَ تَ ثَ', options: [{ label: 'Ba Ta Sa', value: '1' }, { label: 'Bi Ti Si', value: '2' }, { label: 'Bu Tu Su', value: '3' }], correctValue: '1', explanation: 'Ba Ta Sa.', difficulty: 'easy' },
      { id: 'l13_ft2', prompt: 'بِ تِ ثِ = ?', arabicDisplay: 'بِ تِ ثِ', options: [{ label: 'Ba Ta Sa', value: '1' }, { label: 'Bi Ti Si', value: '2' }, { label: 'Bu Tu Su', value: '3' }], correctValue: '2', explanation: 'Bi Ti Si.', difficulty: 'easy' },
      { id: 'l13_ft3', prompt: 'بُ تُ ثُ = ?', arabicDisplay: 'بُ تُ ثُ', options: [{ label: 'Ba Ta Sa', value: '1' }, { label: 'Bi Ti Si', value: '2' }, { label: 'Bu Tu Su', value: '3' }], correctValue: '3', explanation: 'Bu Tu Su.', difficulty: 'easy' },
      { id: 'l13_ft4', prompt: 'كَتَبَ = ?', arabicDisplay: 'كَتَبَ', options: [{ label: 'Ka-ta-ba', value: 'a' }, { label: 'Ku-ti-ba', value: 'b' }], correctValue: 'a', explanation: 'كَتَبَ = Ka-ta-ba.', difficulty: 'medium' },
      { id: 'l13_ft5', prompt: 'عَلِمَ = ?', arabicDisplay: 'عَلِمَ', options: [{ label: 'A-li-ma', value: 'a' }, { label: 'A-lu-ma', value: 'b' }], correctValue: 'a', explanation: 'عَلِمَ = A-li-ma.', difficulty: 'medium' },
    ],
  },

  // ============================================================================
  // LEVEL 14 – ALIF MADDAH (Takhti 4)
  // ============================================================================
  {
    id: 'level-14',
    levelNumber: 14,
    title: 'Alif Maddah',
    takhtiNumber: 4,
    topic: 'Alif Maddah',
    objectives: [
      'Alif Maddah ki pehchan.',
      'Alif se pehle Zabar ka qaidah.',
      'Short vs Long vowel farq (ek Alif ke barabar khinch kar padhna).',
    ],
    ruleText:
      'Hamza Alif Jabar AA. Alif se pehle Jabar hai. Alif Maddah hoga. Alif Maddah ko ek Alif ke barabar khinch kar padhe.',
    teacherVerificationNote:
      'Maddah duration (2 Harakaat / ek Alif ke barabar) ki amli mashq Qaidah teacher ke saamne zaroori hai.',
    examples: [
      { id: 'l14_ex1', arabic: 'بَا', romanLabel: 'Baa (Alif Maddah - Long)', explanation: 'Alif se pehle Zabar hai: Baa.', spokenArabic: 'بَا' },
      { id: 'l14_ex2', arabic: 'تَا', romanLabel: 'Taa (Alif Maddah - Long)', explanation: 'Alif se pehle Zabar hai: Taa.', spokenArabic: 'تَا' },
      { id: 'l14_ex3', arabic: 'بَ', romanLabel: 'Ba (Short - Bina Khinche)', explanation: 'Sirf Zabar hai, khinchna nahi hai.', spokenArabic: 'بَ' },
    ],
    activities: makeActivities(14, [
      {
        key: 'madd_finder',
        title: 'Madd Finder',
        subtitle: 'Alif Maddah Dhoondhein',
        instructions: 'Jismein Alif Maddah ho use chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l14_m1', prompt: 'Alif Maddah kaunsa hai?', options: [{ label: 'بَا', value: 'am', isArabic: true }, { label: 'بِي', value: 'ym', isArabic: true }, { label: 'بُو', value: 'wm', isArabic: true }], correctValue: 'am', explanation: 'Alif se pehle Zabar hai (بَا).', difficulty: 'easy' },
          { id: 'l14_m2', prompt: 'Alif Maddah kab hota hai?', options: [{ label: 'Jab Alif se pehle Zabar ho', value: 'z' }, { label: 'Jab Yaa se pehle Zer ho', value: 'zr' }], correctValue: 'z', explanation: 'Alif se pehle Zabar ho to Alif Maddah hota hai.', difficulty: 'easy' },
        ],
      },
      {
        key: 'short_or_long',
        title: 'Short or Long',
        subtitle: 'Jaldi ya Khinch Kar?',
        instructions: 'Batayein kaunsa Short (jaldi) aur kaunsa Long (Alif Maddah) hai.',
        mode: 'mcq',
        questions: [
          { id: 'l14_sl1', prompt: 'بَا ko kaise padhenge?', arabicDisplay: 'بَا', options: [{ label: 'Ek Alif ke barabar khinch kar (Long)', value: 'long' }, { label: 'Bina khinche jaldi (Short)', value: 'short' }], correctValue: 'long', explanation: 'Alif Maddah ko ek Alif ke barabar khinch kar padhte hain.', difficulty: 'easy' },
          { id: 'l14_sl2', prompt: 'بَ ko kaise padhenge?', arabicDisplay: 'بَ', options: [{ label: 'Ek Alif ke barabar khinch kar (Long)', value: 'long' }, { label: 'Bina khinche jaldi (Short)', value: 'short' }], correctValue: 'short', explanation: 'Sirf Zabar ko jaldi padhte hain.', difficulty: 'easy' },
        ],
      },
      {
        key: 'match_alif_maddah',
        title: 'Alif Maddah Matching',
        subtitle: 'Short vs Long Milayein',
        instructions: 'Arabic shakl ko uske naam se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'am1', arabic: 'بَا', roman: 'Alif Maddah (Long)', spokenArabic: 'بَا' },
          { id: 'am2', arabic: 'بَ', roman: 'Zabar (Short)', spokenArabic: 'بَ' },
          { id: 'am3', arabic: 'تَا', roman: 'Alif Maddah (Taa)', spokenArabic: 'تَا' },
          { id: 'am4', arabic: 'تَ', roman: 'Zabar (Ta)', spokenArabic: 'تَ' },
        ],
      },
      {
        key: 'audio_alif_maddah',
        title: 'Listen and Select',
        subtitle: 'Alif Maddah Audio',
        instructions: 'Aawaz sunein aur sahi shakl chunein.',
        mode: 'audio_mcq',
        questions: [
          { id: 'l14_au1', prompt: 'Sunein aur chunein:', spokenArabic: 'بَا', options: [{ label: 'بَ', value: 'b', isArabic: true }, { label: 'بَا', value: 'ba', isArabic: true }, { label: 'بِي', value: 'bi', isArabic: true }], correctValue: 'ba', explanation: 'بَا = Alif Maddah.', difficulty: 'easy' },
          { id: 'l14_au2', prompt: 'Sunein aur chunein:', spokenArabic: 'مَا', options: [{ label: 'مَ', value: 'm', isArabic: true }, { label: 'مَا', value: 'ma', isArabic: true }, { label: 'مُو', value: 'mu', isArabic: true }], correctValue: 'ma', explanation: 'مَا = Alif Maddah.', difficulty: 'easy' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l14_ft1', prompt: 'Alif se pehle Jabar ho to kya hota hai?', options: [{ label: 'Alif Maddah', value: 'am' }, { label: 'Yaa Maddah', value: 'ym' }], correctValue: 'am', explanation: 'Alif se pehle Jabar ho to Alif Maddah hota hai.', difficulty: 'easy' },
      { id: 'l14_ft2', prompt: 'Alif Maddah ko kitna khinch kar padhte hain?', options: [{ label: 'Ek Alif ke barabar', value: '1' }, { label: 'Bilkul na khinchein', value: '0' }], correctValue: '1', explanation: 'Ek Alif ke barabar khinch kar padhe.', difficulty: 'easy' },
      { id: 'l14_ft3', prompt: 'Alif Maddah ki misal chunein:', options: [{ label: 'جَا', value: 'ja', isArabic: true }, { label: 'جِي', value: 'ji', isArabic: true }, { label: 'جُو', value: 'ju', isArabic: true }], correctValue: 'ja', explanation: 'جَا mein Alif se pehle Zabar hai.', difficulty: 'easy' },
      { id: 'l14_ft4', prompt: 'بَ aur بَا mein kaunsa lamba padha jata hai?', options: [{ label: 'بَا', value: 'long', isArabic: true }, { label: 'بَ', value: 'short', isArabic: true }], correctValue: 'long', explanation: 'بَا Alif Maddah hai.', difficulty: 'easy' },
      { id: 'l14_ft5', prompt: 'قَا mein kaunsa Maddah hai?', arabicDisplay: 'قَا', options: [{ label: 'Alif Maddah', value: 'am' }, { label: 'Waaw Maddah', value: 'wm' }], correctValue: 'am', explanation: 'Alif se pehle Zabar hai.', difficulty: 'easy' },
    ],
  },

  // ============================================================================
  // LEVEL 15 – YAA MADDAH (Takhti 4)
  // ============================================================================
  {
    id: 'level-15',
    levelNumber: 15,
    title: 'Yaa Maddah',
    takhtiNumber: 4,
    topic: 'Yaa Maddah',
    objectives: [
      'Yaa Maddah ki pehchan.',
      'Yaa Sakin se pehle Zer ka qaidah.',
      'Short Zer aur Long Yaa Maddah mein farq.',
    ],
    ruleText:
      'Hamza Yaa Zer EE. Yaa Sakin se pehle Zer hai. Yaa Maddah hoga. Yaa Maddah ko ek Alif ke barabar khinch kar padhe.',
    examples: [
      { id: 'l15_ex1', arabic: 'بِي', romanLabel: 'Bii (Yaa Maddah - Long)', explanation: 'Yaa Sakin se pehle Zer hai.', spokenArabic: 'بِي' },
      { id: 'l15_ex2', arabic: 'تِي', romanLabel: 'Tii (Yaa Maddah - Long)', explanation: 'Yaa Sakin se pehle Zer hai.', spokenArabic: 'تِي' },
      { id: 'l15_ex3', arabic: 'بِ', romanLabel: 'Bi (Short Zer)', explanation: 'Sirf Zer hai, jaldi padhein.', spokenArabic: 'بِ' },
    ],
    activities: makeActivities(15, [
      {
        key: 'yaa_madd_finder',
        title: 'Yaa Madd Finder',
        subtitle: 'Yaa Maddah Chunein',
        instructions: 'Jismein Yaa Sakin se pehle Zer ho use chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l15_y1', prompt: 'Yaa Maddah kaunsa hai?', options: [{ label: 'بِي', value: 'ym', isArabic: true }, { label: 'بَا', value: 'am', isArabic: true }, { label: 'بُو', value: 'wm', isArabic: true }], correctValue: 'ym', explanation: 'بِي mein Yaa Sakin se pehle Zer hai.', difficulty: 'easy' },
          { id: 'l15_y2', prompt: 'Yaa Maddah kab hota hai?', options: [{ label: 'Yaa Sakin se pehle Zer ho', value: 'zr' }, { label: 'Yaa Sakin se pehle Zabar ho', value: 'zb' }], correctValue: 'zr', explanation: 'Yaa Sakin se pehle Zer ho to Yaa Maddah hota hai.', difficulty: 'easy' },
        ],
      },
      {
        key: 'short_vs_long_yaa',
        title: 'Short vs Long',
        subtitle: 'بِ vs بِي',
        instructions: 'Short aur Long mein farq batayein.',
        mode: 'mcq',
        questions: [
          { id: 'l15_s1', prompt: 'سِي ko kaise padhenge?', arabicDisplay: 'سِي', options: [{ label: 'Khinch kar (Yaa Maddah)', value: 'long' }, { label: 'Jaldi (Short Zer)', value: 'short' }], correctValue: 'long', explanation: 'سِي Yaa Maddah hai.', difficulty: 'easy' },
          { id: 'l15_s2', prompt: 'سِ ko kaise padhenge?', arabicDisplay: 'سِ', options: [{ label: 'Khinch kar', value: 'long' }, { label: 'Jaldi (Short Zer)', value: 'short' }], correctValue: 'short', explanation: 'سِ par sirf Zer hai.', difficulty: 'easy' },
        ],
      },
      {
        key: 'yaa_matching',
        title: 'Maddah Matching',
        subtitle: 'Yaa Maddah Milayein',
        instructions: 'Yaa Maddah ko sahi shanakht se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'ym1', arabic: 'بِي', roman: 'Yaa Maddah (Long)', spokenArabic: 'بِي' },
          { id: 'ym2', arabic: 'بِ', roman: 'Short Zer', spokenArabic: 'بِ' },
          { id: 'ym3', arabic: 'دِي', roman: 'Yaa Maddah (Dii)', spokenArabic: 'دِي' },
          { id: 'ym4', arabic: 'فِي', roman: 'Yaa Maddah (Fii)', spokenArabic: 'فِي' },
        ],
      },
      {
        key: 'audio_yaa',
        title: 'Listen to Long Sound',
        subtitle: 'Yaa Maddah Audio',
        instructions: 'Aawaz sunein aur sahi harf chunein.',
        mode: 'audio_mcq',
        questions: [
          { id: 'l15_au1', prompt: 'Sunein aur chunein:', spokenArabic: 'فِي', options: [{ label: 'فِ', value: 'fi', isArabic: true }, { label: 'فِي', value: 'fii', isArabic: true }, { label: 'فَا', value: 'faa', isArabic: true }], correctValue: 'fii', explanation: 'فِي = Yaa Maddah.', difficulty: 'easy' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l15_ft1', prompt: 'Yaa Sakin se pehle Zer ho to kya hota hai?', options: [{ label: 'Yaa Maddah', value: 'ym' }, { label: 'Yaa-e-Leen', value: 'yl' }], correctValue: 'ym', explanation: 'Zer ho to Yaa Maddah hota hai.', difficulty: 'easy' },
      { id: 'l15_ft2', prompt: 'Yaa Maddah ki misal chunein:', options: [{ label: 'تِي', value: 't', isArabic: true }, { label: 'تَا', value: 'a', isArabic: true }, { label: 'تُو', value: 'w', isArabic: true }], correctValue: 't', explanation: 'تِي mein Yaa Sakin se pehle Zer hai.', difficulty: 'easy' },
      { id: 'l15_ft3', prompt: 'لِي mein kaunsi harkat Yaa Sakin se pehle hai?', arabicDisplay: 'لِي', options: [{ label: 'Zer', value: 'zr' }, { label: 'Zabar', value: 'zb' }, { label: 'Pesh', value: 'p' }], correctValue: 'zr', explanation: 'Laam ke niche Zer hai.', difficulty: 'easy' },
      { id: 'l15_ft4', prompt: 'رِ aur رِي mein lamba kaunsa hai?', options: [{ label: 'رِي', value: 'l', isArabic: true }, { label: 'رِ', value: 's', isArabic: true }], correctValue: 'l', explanation: 'رِي Yaa Maddah hai.', difficulty: 'easy' },
      { id: 'l15_ft5', prompt: 'Yaa Maddah ko kitna khinch kar padhte hain?', options: [{ label: 'Ek Alif ke barabar', value: '1' }, { label: 'Bilkul nahi', value: '0' }], correctValue: '1', explanation: 'Ek Alif ke barabar.', difficulty: 'easy' },
    ],
  },

  // ============================================================================
  // LEVEL 16 – WAAW MADDAH (Takhti 4)
  // ============================================================================
  {
    id: 'level-16',
    levelNumber: 16,
    title: 'Waaw Maddah',
    takhtiNumber: 4,
    topic: 'Waaw Maddah',
    objectives: [
      'Waaw Maddah ki pehchan.',
      'Waaw Sakin se pehle Pesh ka qaidah.',
      'Long vowel sound (UOO) ki mashq.',
    ],
    ruleText:
      'Hamza Waaw Pesh UOO. Waaw Sakin se pehle Pesh hai. Waaw Maddah hoga. Waaw Maddah ko ek Alif ke barabar khinch kar padhe.',
    examples: [
      { id: 'l16_ex1', arabic: 'بُو', romanLabel: 'Buu (Waaw Maddah - Long)', explanation: 'Waaw Sakin se pehle Pesh hai.', spokenArabic: 'بُو' },
      { id: 'l16_ex2', arabic: 'تُو', romanLabel: 'Tuu (Waaw Maddah - Long)', explanation: 'Waaw Sakin se pehle Pesh hai.', spokenArabic: 'تُو' },
      { id: 'l16_ex3', arabic: 'بُ', romanLabel: 'Bu (Short Pesh)', explanation: 'Sirf Pesh hai, jaldi padhein.', spokenArabic: 'بُ' },
    ],
    activities: makeActivities(16, [
      {
        key: 'waaw_finder',
        title: 'Waaw Finder',
        subtitle: 'Waaw Maddah Chunein',
        instructions: 'Jismein Waaw Sakin se pehle Pesh ho use chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l16_w1', prompt: 'Waaw Maddah kaunsa hai?', options: [{ label: 'بُو', value: 'wm', isArabic: true }, { label: 'بَا', value: 'am', isArabic: true }, { label: 'بِي', value: 'ym', isArabic: true }], correctValue: 'wm', explanation: 'بُو mein Waaw Sakin se pehle Pesh hai.', difficulty: 'easy' },
          { id: 'l16_w2', prompt: 'Waaw Maddah kab hota hai?', options: [{ label: 'Waaw Sakin se pehle Pesh ho', value: 'p' }, { label: 'Waaw Sakin se pehle Zabar ho', value: 'z' }], correctValue: 'p', explanation: 'Waaw Sakin se pehle Pesh ho to Waaw Maddah hota hai.', difficulty: 'easy' },
        ],
      },
      {
        key: 'waaw_matching',
        title: 'Maddah Matching',
        subtitle: 'Waaw Maddah Milayein',
        instructions: 'Short Pesh aur Waaw Maddah ko milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'wm1', arabic: 'بُو', roman: 'Waaw Maddah (Long)', spokenArabic: 'بُو' },
          { id: 'wm2', arabic: 'بُ', roman: 'Short Pesh', spokenArabic: 'بُ' },
          { id: 'wm3', arabic: 'نُو', roman: 'Waaw Maddah (Nuu)', spokenArabic: 'نُو' },
          { id: 'wm4', arabic: 'قُو', roman: 'Waaw Maddah (Quu)', spokenArabic: 'قُو' },
        ],
      },
      {
        key: 'audio_waaw',
        title: 'Audio Recognition',
        subtitle: 'Waaw Maddah Audio',
        instructions: 'Aawaz sunein aur sahi shakl chunein.',
        mode: 'audio_mcq',
        questions: [
          { id: 'l16_au1', prompt: 'Sunein aur chunein:', spokenArabic: 'نُو', options: [{ label: 'نُ', value: 'n', isArabic: true }, { label: 'نُو', value: 'nuu', isArabic: true }, { label: 'نَا', value: 'naa', isArabic: true }], correctValue: 'nuu', explanation: 'نُو = Waaw Maddah.', difficulty: 'easy' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l16_ft1', prompt: 'Waaw Sakin se pehle Pesh ho to kya hota hai?', options: [{ label: 'Waaw Maddah', value: 'wm' }, { label: 'Waaw-e-Leen', value: 'wl' }], correctValue: 'wm', explanation: 'Pesh ho to Waaw Maddah hota hai.', difficulty: 'easy' },
      { id: 'l16_ft2', prompt: 'Waaw Maddah ki misal chunein:', options: [{ label: 'رُو', value: 'r', isArabic: true }, { label: 'رَا', value: 'a', isArabic: true }, { label: 'رِي', value: 'y', isArabic: true }], correctValue: 'r', explanation: 'رُو Waaw Maddah hai.', difficulty: 'easy' },
      { id: 'l16_ft3', prompt: 'كُو mein Waaw Sakin se pehle kya hai?', arabicDisplay: 'كُو', options: [{ label: 'Pesh', value: 'p' }, { label: 'Zer', value: 'zr' }, { label: 'Zabar', value: 'zb' }], correctValue: 'p', explanation: 'Kaaf ke upar Pesh hai.', difficulty: 'easy' },
      { id: 'l16_ft4', prompt: 'مُ aur مُو mein lamba kaunsa hai?', options: [{ label: 'مُو', value: 'l', isArabic: true }, { label: 'مُ', value: 's', isArabic: true }], correctValue: 'l', explanation: 'مُو Waaw Maddah hai.', difficulty: 'easy' },
      { id: 'l16_ft5', prompt: 'Waaw Maddah ko kitna khinchein?', options: [{ label: 'Ek Alif ke barabar', value: '1' }, { label: 'Bilkul nahi', value: '0' }], correctValue: '1', explanation: 'Ek Alif ke barabar.', difficulty: 'easy' },
    ],
  },

  // ============================================================================
  // LEVEL 17 – MADDAH MASTER (Takhti 4)
  // ============================================================================
  {
    id: 'level-17',
    levelNumber: 17,
    title: 'Maddah Master',
    takhtiNumber: 4,
    topic: 'Teeno Huruf-e-Maddah',
    objectives: [
      'Alif Maddah, Yaa Maddah aur Waaw Maddah ka farq.',
      'Teeno Maddah ko pehchanna aur sort karna.',
    ],
    ruleText:
      'Huruf-e-Maddah teen hain: Alif (se pehle Zabar), Yaa Sakin (se pehle Zer), Waaw Sakin (se pehle Pesh). Teeno ko ek Alif ke barabar khinch kar padhte hain.',
    examples: [
      { id: 'l17_ex1', arabic: 'بَا', romanLabel: 'Alif Maddah', explanation: 'Alif se pehle Zabar.', spokenArabic: 'بَا' },
      { id: 'l17_ex2', arabic: 'بِي', romanLabel: 'Yaa Maddah', explanation: 'Yaa Sakin se pehle Zer.', spokenArabic: 'بِي' },
      { id: 'l17_ex3', arabic: 'بُو', romanLabel: 'Waaw Maddah', explanation: 'Waaw Sakin se pehle Pesh.', spokenArabic: 'بُو' },
    ],
    activities: makeActivities(17, [
      {
        key: 'identify_maddah',
        title: 'Identify the Maddah',
        subtitle: 'Kaunsa Maddah Hai?',
        instructions: 'Harf dekhein aur sahi Maddah ka naam chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l17_i1', prompt: 'تَا kaunsa Maddah hai?', arabicDisplay: 'تَا', options: [{ label: 'Alif Maddah', value: 'am' }, { label: 'Yaa Maddah', value: 'ym' }, { label: 'Waaw Maddah', value: 'wm' }], correctValue: 'am', explanation: 'Alif se pehle Zabar = Alif Maddah.', difficulty: 'easy' },
          { id: 'l17_i2', prompt: 'تِي kaunsa Maddah hai?', arabicDisplay: 'تِي', options: [{ label: 'Alif Maddah', value: 'am' }, { label: 'Yaa Maddah', value: 'ym' }, { label: 'Waaw Maddah', value: 'wm' }], correctValue: 'ym', explanation: 'Yaa Sakin se pehle Zer = Yaa Maddah.', difficulty: 'easy' },
          { id: 'l17_i3', prompt: 'تُو kaunsa Maddah hai?', arabicDisplay: 'تُو', options: [{ label: 'Alif Maddah', value: 'am' }, { label: 'Yaa Maddah', value: 'ym' }, { label: 'Waaw Maddah', value: 'wm' }], correctValue: 'wm', explanation: 'Waaw Sakin se pehle Pesh = Waaw Maddah.', difficulty: 'easy' },
        ],
      },
      {
        key: 'three_maddah_match',
        title: 'Three Maddah Matching',
        subtitle: 'Teeno Maddah Milayein',
        instructions: 'Teeno Maddah ko unki sahi qism se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'tm1', arabic: 'جَا', roman: 'Alif Maddah', spokenArabic: 'جَا' },
          { id: 'tm2', arabic: 'جِي', roman: 'Yaa Maddah', spokenArabic: 'جِي' },
          { id: 'tm3', arabic: 'جُو', roman: 'Waaw Maddah', spokenArabic: 'جُو' },
        ],
      },
      {
        key: 'audio_maddah',
        title: 'Audio Recognition',
        subtitle: 'Maddah Audio Quiz',
        instructions: 'Aawaz sunein aur sahi Maddah chunein.',
        mode: 'audio_mcq',
        questions: [
          { id: 'l17_au1', prompt: 'Sunein aur chunein:', spokenArabic: 'بَا', options: [{ label: 'بَا', value: 'ba', isArabic: true }, { label: 'بِي', value: 'bi', isArabic: true }, { label: 'بُو', value: 'bu', isArabic: true }], correctValue: 'ba', explanation: 'بَا = Alif Maddah.', difficulty: 'easy' },
          { id: 'l17_au2', prompt: 'Sunein aur chunein:', spokenArabic: 'بِي', options: [{ label: 'بَا', value: 'ba', isArabic: true }, { label: 'بِي', value: 'bi', isArabic: true }, { label: 'بُو', value: 'bu', isArabic: true }], correctValue: 'bi', explanation: 'بِي = Yaa Maddah.', difficulty: 'easy' },
          { id: 'l17_au3', prompt: 'Sunein aur chunein:', spokenArabic: 'بُو', options: [{ label: 'بَا', value: 'ba', isArabic: true }, { label: 'بِي', value: 'bi', isArabic: true }, { label: 'بُو', value: 'bu', isArabic: true }], correctValue: 'bu', explanation: 'بُو = Waaw Maddah.', difficulty: 'easy' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l17_ft1', prompt: 'Huruf-e-Maddah kitne hain?', options: [{ label: '3 (Alif, Yaa, Waaw)', value: '3' }, { label: '2', value: '2' }], correctValue: '3', explanation: 'Huruf-e-Maddah 3 hain.', difficulty: 'easy' },
      { id: 'l17_ft2', prompt: 'نَا kaunsa Maddah hai?', arabicDisplay: 'نَا', options: [{ label: 'Alif Maddah', value: 'am' }, { label: 'Yaa Maddah', value: 'ym' }, { label: 'Waaw Maddah', value: 'wm' }], correctValue: 'am', explanation: 'Alif Maddah.', difficulty: 'easy' },
      { id: 'l17_ft3', prompt: 'نِي kaunsa Maddah hai?', arabicDisplay: 'نِي', options: [{ label: 'Alif Maddah', value: 'am' }, { label: 'Yaa Maddah', value: 'ym' }, { label: 'Waaw Maddah', value: 'wm' }], correctValue: 'ym', explanation: 'Yaa Maddah.', difficulty: 'easy' },
      { id: 'l17_ft4', prompt: 'نُو kaunsa Maddah hai?', arabicDisplay: 'نُو', options: [{ label: 'Alif Maddah', value: 'am' }, { label: 'Yaa Maddah', value: 'ym' }, { label: 'Waaw Maddah', value: 'wm' }], correctValue: 'wm', explanation: 'Waaw Maddah.', difficulty: 'easy' },
      { id: 'l17_ft5', prompt: 'Huruf-e-Maddah ko kitna khinchein?', options: [{ label: 'Ek Alif ke barabar', value: '1' }, { label: 'Bilkul nahi', value: '0' }], correctValue: '1', explanation: 'Ek Alif ke barabar.', difficulty: 'easy' },
    ],
  },

  // ============================================================================
  // LEVEL 18 – KHADI HARKAAT MASTER (Takhti 4)
  // ============================================================================
  {
    id: 'level-18',
    levelNumber: 18,
    title: 'Khadi Harkaat Master',
    takhtiNumber: 4,
    topic: 'Khada Zabar, Khadi Zer aur Ulta Pesh',
    objectives: [
      'Khada Zabar, Khadi Zer aur Ulta Pesh ki pehchan.',
      'Inki lambi aawaz (Huruf-e-Maddah ke barabar) aur farq samajhna.',
    ],
    ruleText:
      'Khada Zabar Alif Maddah ke qaim maqam, Khadi Zer Yaa Maddah ke qaim maqam, aur Ulta Pesh Waaw Maddah ke qaim maqam hota hai. Teeno ko ek Alif ke barabar khinch kar padhe.',
    examples: [
      { id: 'l18_ex1', arabic: 'بٰ', romanLabel: 'Baa (Khada Zabar)', explanation: 'Khada Zabar = بَا ki tarah lamba.', spokenArabic: 'بَا' },
      { id: 'l18_ex2', arabic: 'بٖ', romanLabel: 'Bii (Khadi Zer)', explanation: 'Khadi Zer = بِي ki tarah lamba.', spokenArabic: 'بِي' },
      { id: 'l18_ex3', arabic: 'بٗ', romanLabel: 'Buu (Ulta Pesh)', explanation: 'Ulta Pesh = بُو ki tarah lamba.', spokenArabic: 'بُو' },
    ],
    activities: makeActivities(18, [
      {
        key: 'symbol_rec',
        title: 'Symbol Recognition',
        subtitle: 'Khadi Harkaat Pehchanein',
        instructions: 'Dikhayi gayi khadi harkat ka sahi naam chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l18_s1', prompt: 'بٰ par kaunsi alamat hai?', arabicDisplay: 'بٰ', options: [{ label: 'Khada Zabar', value: 'kz' }, { label: 'Khadi Zer', value: 'kzr' }, { label: 'Ulta Pesh', value: 'up' }], correctValue: 'kz', explanation: 'Upar khadi lakeer Khada Zabar hai.', difficulty: 'easy' },
          { id: 'l18_s2', prompt: 'بٖ par kaunsi alamat hai?', arabicDisplay: 'بٖ', options: [{ label: 'Khada Zabar', value: 'kz' }, { label: 'Khadi Zer', value: 'kzr' }, { label: 'Ulta Pesh', value: 'up' }], correctValue: 'kzr', explanation: 'Niche khadi lakeer Khadi Zer hai.', difficulty: 'easy' },
          { id: 'l18_s3', prompt: 'بٗ par kaunsi alamat hai?', arabicDisplay: 'بٗ', options: [{ label: 'Khada Zabar', value: 'kz' }, { label: 'Khadi Zer', value: 'kzr' }, { label: 'Ulta Pesh', value: 'up' }], correctValue: 'up', explanation: 'Upar ulta Pesh hai.', difficulty: 'easy' },
        ],
      },
      {
        key: 'khadi_matching',
        title: 'Maddah Matching',
        subtitle: 'Khadi Harkaat aur Maddah Milayein',
        instructions: 'Har Khadi Harkat ko uske barabar Maddah se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'kh1', arabic: 'بٰ', roman: 'Alif Maddah (بَا)', spokenArabic: 'بَا' },
          { id: 'kh2', arabic: 'بٖ', roman: 'Yaa Maddah (بِي)', spokenArabic: 'بِي' },
          { id: 'kh3', arabic: 'بٗ', roman: 'Waaw Maddah (بُو)', spokenArabic: 'بُو' },
        ],
      },
      {
        key: 'finders_khadi',
        title: 'Khada Zabar / Zer / Ulta Pesh Finder',
        subtitle: 'Sahi Shakl Chunein',
        instructions: 'Pooche gaye symbol wala harf chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l18_f1', prompt: 'Khada Zabar wala harf chunein:', options: [{ label: 'مٰ', value: 'kz', isArabic: true }, { label: 'مٖ', value: 'kzr', isArabic: true }, { label: 'مٗ', value: 'up', isArabic: true }], correctValue: 'kz', explanation: 'مٰ par Khada Zabar hai.', difficulty: 'easy' },
          { id: 'l18_f2', prompt: 'Ulta Pesh wala harf chunein:', options: [{ label: 'هٰ', value: 'kz', isArabic: true }, { label: 'هٖ', value: 'kzr', isArabic: true }, { label: 'هٗ', value: 'up', isArabic: true }], correctValue: 'up', explanation: 'هٗ par Ulta Pesh hai.', difficulty: 'easy' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l18_ft1', prompt: 'Khada Zabar kis Maddah ke barabar hota hai?', options: [{ label: 'Alif Maddah', value: 'am' }, { label: 'Yaa Maddah', value: 'ym' }], correctValue: 'am', explanation: 'Alif Maddah ke barabar.', difficulty: 'easy' },
      { id: 'l18_ft2', prompt: 'Khadi Zer kis Maddah ke barabar hoti hai?', options: [{ label: 'Yaa Maddah', value: 'ym' }, { label: 'Waaw Maddah', value: 'wm' }], correctValue: 'ym', explanation: 'Yaa Maddah ke barabar.', difficulty: 'easy' },
      { id: 'l18_ft3', prompt: 'Ulta Pesh kis Maddah ke barabar hota hai?', options: [{ label: 'Waaw Maddah', value: 'wm' }, { label: 'Alif Maddah', value: 'am' }], correctValue: 'wm', explanation: 'Waaw Maddah ke barabar.', difficulty: 'easy' },
      { id: 'l18_ft4', prompt: 'إِبْرٰهِيم mein رٰ par kya hai?', arabicDisplay: 'رٰ', options: [{ label: 'Khada Zabar', value: 'kz' }, { label: 'Khadi Zer', value: 'kzr' }], correctValue: 'kz', explanation: 'رٰ par Khada Zabar hai.', difficulty: 'medium' },
      { id: 'l18_ft5', prompt: 'لَهٗ mein هٗ par kya hai?', arabicDisplay: 'لَهٗ', options: [{ label: 'Ulta Pesh', value: 'up' }, { label: 'Khadi Zer', value: 'kzr' }], correctValue: 'up', explanation: 'هٗ par Ulta Pesh hai.', difficulty: 'medium' },
    ],
  },

  // ============================================================================
  // LEVEL 19 – HURUF-E-LEEN MASTER (Takhti 5)
  // ============================================================================
  {
    id: 'level-19',
    levelNumber: 19,
    title: 'Huruf-e-Leen Master',
    takhtiNumber: 5,
    topic: 'Yaa-e-Leen aur Waaw-e-Leen',
    objectives: [
      'Yaa-e-Leen ki pehchan.',
      'Waaw-e-Leen ki pehchan.',
      'Narmi se padhna (bina khinche) aur Maddah vs Leen ka farq.',
    ],
    ruleText:
      'Yaa Sakin se pehle Zabar ho to Yaa-e-Leen hoga. Waaw Sakin se pehle Zabar ho to Waaw-e-Leen hoga. Huruf-e-Leen ko narm aawaz ke saath jaldi ada karein.',
    examples: [
      { id: 'l19_ex1', arabic: 'بَيْ', romanLabel: 'Bai (Yaa-e-Leen)', explanation: 'Yaa Sakin se pehle Zabar hai.', spokenArabic: 'بَيْ' },
      { id: 'l19_ex2', arabic: 'بَوْ', romanLabel: 'Bau (Waaw-e-Leen)', explanation: 'Waaw Sakin se pehle Zabar hai.', spokenArabic: 'بَوْ' },
      { id: 'l19_ex3', arabic: 'تَيْ', romanLabel: 'Tai (Yaa-e-Leen)', explanation: 'Yaa Sakin se pehle Zabar hai.', spokenArabic: 'تَيْ' },
      { id: 'l19_ex4', arabic: 'تَوْ', romanLabel: 'Tau (Waaw-e-Leen)', explanation: 'Waaw Sakin se pehle Zabar hai.', spokenArabic: 'تَوْ' },
    ],
    activities: makeActivities(19, [
      {
        key: 'yaa_leen_finder',
        title: 'Yaa-e-Leen Finder',
        subtitle: 'Yaa-e-Leen Chunein',
        instructions: 'Jismein Yaa Sakin se pehle Zabar ho use chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l19_y1', prompt: 'Yaa-e-Leen kaunsa hai?', options: [{ label: 'بَيْ', value: 'yl', isArabic: true }, { label: 'بِي', value: 'ym', isArabic: true }, { label: 'بَوْ', value: 'wl', isArabic: true }], correctValue: 'yl', explanation: 'بَيْ mein Yaa Sakin se pehle Zabar hai.', difficulty: 'easy' },
          { id: 'l19_y2', prompt: 'Yaa-e-Leen kab hota hai?', options: [{ label: 'Yaa Sakin se pehle Zabar ho', value: 'zb' }, { label: 'Yaa Sakin se pehle Zer ho', value: 'zr' }], correctValue: 'zb', explanation: 'Yaa Sakin se pehle Zabar ho to Yaa-e-Leen hota hai.', difficulty: 'easy' },
        ],
      },
      {
        key: 'waaw_leen_finder',
        title: 'Waaw-e-Leen Finder',
        subtitle: 'Waaw-e-Leen Chunein',
        instructions: 'Jismein Waaw Sakin se pehle Zabar ho use chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l19_w1', prompt: 'Waaw-e-Leen kaunsa hai?', options: [{ label: 'بَوْ', value: 'wl', isArabic: true }, { label: 'بُو', value: 'wm', isArabic: true }, { label: 'بَيْ', value: 'yl', isArabic: true }], correctValue: 'wl', explanation: 'بَوْ mein Waaw Sakin se pehle Zabar hai.', difficulty: 'easy' },
          { id: 'l19_w2', prompt: 'Waaw-e-Leen kab hota hai?', options: [{ label: 'Waaw Sakin se pehle Zabar ho', value: 'zb' }, { label: 'Waaw Sakin se pehle Pesh ho', value: 'p' }], correctValue: 'zb', explanation: 'Waaw Sakin se pehle Zabar ho to Waaw-e-Leen hota hai.', difficulty: 'easy' },
        ],
      },
      {
        key: 'maddah_or_leen',
        title: 'Maddah or Leen',
        subtitle: 'Maddah vs Leen Farq',
        instructions: 'Batayein yeh Maddah hai ya Leen.',
        mode: 'mcq',
        questions: [
          { id: 'l19_ml1', prompt: 'بِي kya hai?', arabicDisplay: 'بِي', options: [{ label: 'Maddah (Yaa Maddah)', value: 'm' }, { label: 'Leen (Yaa-e-Leen)', value: 'l' }], correctValue: 'm', explanation: 'Zer ke saath Yaa Maddah hai.', difficulty: 'medium' },
          { id: 'l19_ml2', prompt: 'بَيْ kya hai?', arabicDisplay: 'بَيْ', options: [{ label: 'Maddah (Yaa Maddah)', value: 'm' }, { label: 'Leen (Yaa-e-Leen)', value: 'l' }], correctValue: 'l', explanation: 'Zabar ke saath Yaa-e-Leen hai.', difficulty: 'medium' },
          { id: 'l19_ml3', prompt: 'بُو kya hai?', arabicDisplay: 'بُو', options: [{ label: 'Maddah (Waaw Maddah)', value: 'm' }, { label: 'Leen (Waaw-e-Leen)', value: 'l' }], correctValue: 'm', explanation: 'Pesh ke saath Waaw Maddah hai.', difficulty: 'medium' },
          { id: 'l19_ml4', prompt: 'بَوْ kya hai?', arabicDisplay: 'بَوْ', options: [{ label: 'Maddah (Waaw Maddah)', value: 'm' }, { label: 'Leen (Waaw-e-Leen)', value: 'l' }], correctValue: 'l', explanation: 'Zabar ke saath Waaw-e-Leen hai.', difficulty: 'medium' },
        ],
      },
      {
        key: 'leen_matching',
        title: 'Leen Matching',
        subtitle: 'Leen Milayein',
        instructions: 'Har shakl ko uski sahi pehchan se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'ln1', arabic: 'بَيْ', roman: 'Yaa-e-Leen', spokenArabic: 'بَيْ' },
          { id: 'ln2', arabic: 'بَوْ', roman: 'Waaw-e-Leen', spokenArabic: 'بَوْ' },
          { id: 'ln3', arabic: 'بِي', roman: 'Yaa Maddah', spokenArabic: 'بِي' },
          { id: 'ln4', arabic: 'بُو', roman: 'Waaw Maddah', spokenArabic: 'بُو' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l19_ft1', prompt: 'Yaa Sakin se pehle Zabar ho to kya hoga?', options: [{ label: 'Yaa-e-Leen', value: 'yl' }, { label: 'Yaa Maddah', value: 'ym' }], correctValue: 'yl', explanation: 'Yaa-e-Leen hoga.', difficulty: 'easy' },
      { id: 'l19_ft2', prompt: 'Waaw Sakin se pehle Zabar ho to kya hoga?', options: [{ label: 'Waaw-e-Leen', value: 'wl' }, { label: 'Waaw Maddah', value: 'wm' }], correctValue: 'wl', explanation: 'Waaw-e-Leen hoga.', difficulty: 'easy' },
      { id: 'l19_ft3', prompt: 'خَيْ kya hai?', arabicDisplay: 'خَيْ', options: [{ label: 'Yaa-e-Leen', value: 'yl' }, { label: 'Yaa Maddah', value: 'ym' }], correctValue: 'yl', explanation: 'Khaa ke upar Zabar + Yaa Sakin = Yaa-e-Leen.', difficulty: 'medium' },
      { id: 'l19_ft4', prompt: 'خَوْ kya hai?', arabicDisplay: 'خَوْ', options: [{ label: 'Waaw-e-Leen', value: 'wl' }, { label: 'Waaw Maddah', value: 'wm' }], correctValue: 'wl', explanation: 'Khaa ke upar Zabar + Waaw Sakin = Waaw-e-Leen.', difficulty: 'medium' },
      { id: 'l19_ft5', prompt: 'Huruf-e-Leen kaise padhte hain?', options: [{ label: 'Narm aawaz se jaldi', value: 'soft' }, { label: 'Lamba khinch kar', value: 'long' }], correctValue: 'soft', explanation: 'Huruf-e-Leen ko narm aawaz ke saath jaldi padhein.', difficulty: 'easy' },
    ],
  },

  // ============================================================================
  // LEVEL 20 – GRAND FOUNDATION CHALLENGE (Takhti 1–5)
  // ============================================================================
  {
    id: 'level-20',
    levelNumber: 20,
    title: 'Grand Foundation Challenge',
    takhtiNumber: 5,
    topic: 'Takhti 1–5 Comprehensive Assessment (Levels 01–19)',
    objectives: [
      'Levels 01–19 ke tamaam 19 topics ka mukammal imtihan.',
      'Minimum 80% score ke saath Foundation Course mukammal karna.',
    ],
    ruleText:
      'Yeh Takhti 1–5 ka Grand Foundation Challenge hai. Kamiyabi ke liye kam az kam 80% score zaroori hai. Yaad rakhein: Qaidah ke is digital test ko pass karne ke baad bhi kisi qabil Ustad ki nigrani mein padhai ki mashq zaroori hai.',
    teacherVerificationNote:
      'Passing Level 20 completes Foundation Levels 01–20 digitally, lekin sahih Tajweed aur Qirat ke liye qualified teacher ke saamne padhna lazmi hai.',
    examples: [
      { id: 'l20_ex1', arabic: 'ا ب ت', romanLabel: 'Takhti 1: Hurufe Tahajji', explanation: 'Huruf, Nuqte, Hamza, Saakin, Mushaddad.', spokenArabic: 'أَلِفْ بَاء تَاء' },
      { id: 'l20_ex2', arabic: 'لا', romanLabel: 'Takhti 2: Murakkabat', explanation: 'Mufrad aur Murakkabat ki pehchan.', spokenArabic: 'لَام أَلِفْ' },
      { id: 'l20_ex3', arabic: 'بَ بِ بُ', romanLabel: 'Takhti 3: Harkaat', explanation: 'Zabar, Zer, Pesh (short vowels).', spokenArabic: 'بَ بِ بُ' },
      { id: 'l20_ex4', arabic: 'بَا بِي بُو', romanLabel: 'Takhti 4: Maddah & Khadi Harkaat', explanation: 'Long vowels aur Khadi Harkaat.', spokenArabic: 'بَا بِي بُو' },
      { id: 'l20_ex5', arabic: 'بَيْ بَوْ', romanLabel: 'Takhti 5: Huruf-e-Leen', explanation: 'Yaa-e-Leen aur Waaw-e-Leen.', spokenArabic: 'بَيْ بَوْ' },
    ],
    activities: makeActivities(20, [
      {
        key: 'takhti1_2_revision',
        title: 'Takhti 1 & 2 Revision',
        subtitle: 'Huruf, Nuqte, Mufrad & Murakkabat',
        instructions: 'Takhti 1 aur 2 ke buniyadi sawalat hal karein.',
        mode: 'mcq',
        questions: [
          { id: 'l20_a1', prompt: 'Harf aur Huruf mein kya farq hai?', options: [{ label: 'Harf = 1, Huruf = 1 se zyada', value: 'ok' }, { label: 'Dono ek hi hain', value: 'no' }], correctValue: 'ok', explanation: 'Harf ek hota hai, Huruf ek se jaaid.', difficulty: 'easy' },
          { id: 'l20_a2', prompt: 'بْ par kaunsi alamat hai?', arabicDisplay: 'بْ', options: [{ label: 'Jazm (Saakin)', value: 's' }, { label: 'Tashdeed (Mushaddad)', value: 't' }], correctValue: 's', explanation: 'بْ Saakin hai.', difficulty: 'easy' },
          { id: 'l20_a3', prompt: 'Ek se zyada mile hue harf kya kahlate hain?', options: [{ label: 'Murakkab', value: 'mk' }, { label: 'Mufrad', value: 'mf' }], correctValue: 'mk', explanation: 'Mile hue huruf ko Murakkab kahte hain.', difficulty: 'easy' },
        ],
      },
      {
        key: 'takhti3_5_revision',
        title: 'Takhti 3, 4 & 5 Revision',
        subtitle: 'Harkaat, Maddah, Khadi Harkaat & Leen',
        instructions: 'Short vowels, Long vowels aur Leen ki pehchan karein.',
        mode: 'mcq',
        questions: [
          { id: 'l20_b1', prompt: 'بِ par kya hai?', arabicDisplay: 'بِ', options: [{ label: 'Zer', value: 'zr' }, { label: 'Zabar', value: 'zb' }, { label: 'Pesh', value: 'p' }], correctValue: 'zr', explanation: 'Niche Zer hai.', difficulty: 'easy' },
          { id: 'l20_b2', prompt: 'بُو kaunsa Maddah hai?', arabicDisplay: 'بُو', options: [{ label: 'Waaw Maddah', value: 'wm' }, { label: 'Alif Maddah', value: 'am' }], correctValue: 'wm', explanation: 'Waaw Sakin se pehle Pesh = Waaw Maddah.', difficulty: 'easy' },
          { id: 'l20_b3', prompt: 'بَيْ kya hai?', arabicDisplay: 'بَيْ', options: [{ label: 'Yaa-e-Leen', value: 'yl' }, { label: 'Yaa Maddah', value: 'ym' }], correctValue: 'yl', explanation: 'Yaa Sakin se pehle Zabar = Yaa-e-Leen.', difficulty: 'medium' },
        ],
      },
      {
        key: 'grand_matching',
        title: 'Foundation Master Matching',
        subtitle: 'Takhti 1–5 Matching',
        instructions: 'Har Arabic shakl ko uski sahi category se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'gf1', arabic: 'بّ', roman: 'Mushaddad', spokenArabic: 'بّ' },
          { id: 'gf2', arabic: 'بَا', roman: 'Alif Maddah', spokenArabic: 'بَا' },
          { id: 'gf3', arabic: 'بٖ', roman: 'Khadi Zer', spokenArabic: 'بِي' },
          { id: 'gf4', arabic: 'بَوْ', roman: 'Waaw-e-Leen', spokenArabic: 'بَوْ' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l20_ft1', prompt: '1. Hurufe Tahajji mein "ش" ka naam kya hai?', arabicDisplay: 'ش', options: [{ label: 'Sheen', value: 'sh' }, { label: 'Seen', value: 's' }, { label: 'Saa', value: 'sa' }], correctValue: 'sh', explanation: 'ش = Sheen.', difficulty: 'easy' },
      { id: 'l20_ft2', prompt: '2. "Harf" ka matlab kya hai?', options: [{ label: 'Koi bhi ek harf', value: '1' }, { label: 'Ek se jaaid harf', value: '2' }], correctValue: '1', explanation: 'Harf = ek harf.', difficulty: 'easy' },
      { id: 'l20_ft3', prompt: '3. Alif par harkat aa jaye (أَ) to woh kya banta hai?', arabicDisplay: 'أَ', options: [{ label: 'Hamza', value: 'h' }, { label: 'Khali Alif', value: 'a' }], correctValue: 'h', explanation: 'Harkat wala Alif Hamza hai.', difficulty: 'medium' },
      { id: 'l20_ft4', prompt: '4. "ث" par kitne nuqte aur kahan hote hain?', arabicDisplay: 'ث', options: [{ label: '3 nuqte upar', value: '3u' }, { label: '2 nuqte niche', value: '2d' }], correctValue: '3u', explanation: 'ث = 3 nuqte upar.', difficulty: 'easy' },
      { id: 'l20_ft5', prompt: '5. "بّ" kya kahlata hai?', arabicDisplay: 'بّ', options: [{ label: 'Mushaddad', value: 'm' }, { label: 'Saakin', value: 's' }], correctValue: 'm', explanation: 'Tashdeed wala Mushaddad hai.', difficulty: 'easy' },
      { id: 'l20_ft6', prompt: '6. Ek ek alag alag harf ko kya kahte hain?', options: [{ label: 'Mufrad', value: 'mf' }, { label: 'Murakkab', value: 'mk' }], correctValue: 'mf', explanation: 'Alag harf = Mufrad.', difficulty: 'easy' },
      { id: 'l20_ft7', prompt: '7. "لا" kya hai?', arabicDisplay: 'لا', options: [{ label: 'Murakkab', value: 'mk' }, { label: 'Mufrad', value: 'mf' }], correctValue: 'mk', explanation: 'Laam + Alif = Murakkab.', difficulty: 'easy' },
      { id: 'l20_ft8', prompt: '8. "بَ" ko kaise padhte hain?', arabicDisplay: 'بَ', options: [{ label: 'Ba (jaldi)', value: 'ba' }, { label: 'Baa (lamba)', value: 'baa' }], correctValue: 'ba', explanation: 'Zabar ko jaldi padhein.', difficulty: 'easy' },
      { id: 'l20_ft9', prompt: '9. "تِ" par kaunsi harkat hai?', arabicDisplay: 'تِ', options: [{ label: 'Zer', value: 'zr' }, { label: 'Zabar', value: 'zb' }], correctValue: 'zr', explanation: 'Niche Zer hai.', difficulty: 'easy' },
      { id: 'l20_ft10', prompt: '10. "مُ" = ?', arabicDisplay: 'مُ', options: [{ label: 'Mu', value: 'mu' }, { label: 'Mi', value: 'mi' }], correctValue: 'mu', explanation: 'Pesh = Mu.', difficulty: 'easy' },
      { id: 'l20_ft11', prompt: '11. "بَا" kaunsa Maddah hai?', arabicDisplay: 'بَا', options: [{ label: 'Alif Maddah', value: 'am' }, { label: 'Yaa Maddah', value: 'ym' }], correctValue: 'am', explanation: 'Alif se pehle Zabar = Alif Maddah.', difficulty: 'easy' },
      { id: 'l20_ft12', prompt: '12. "بِي" kaunsa Maddah hai?', arabicDisplay: 'بِي', options: [{ label: 'Yaa Maddah', value: 'ym' }, { label: 'Waaw Maddah', value: 'wm' }], correctValue: 'ym', explanation: 'Yaa Sakin se pehle Zer = Yaa Maddah.', difficulty: 'easy' },
      { id: 'l20_ft13', prompt: '13. "بُو" kaunsa Maddah hai?', arabicDisplay: 'بُو', options: [{ label: 'Waaw Maddah', value: 'wm' }, { label: 'Alif Maddah', value: 'am' }], correctValue: 'wm', explanation: 'Waaw Sakin se pehle Pesh = Waaw Maddah.', difficulty: 'easy' },
      { id: 'l20_ft14', prompt: '14. Khada Zabar (بٰ) kis Maddah ke barabar hai?', arabicDisplay: 'بٰ', options: [{ label: 'Alif Maddah', value: 'am' }, { label: 'Yaa Maddah', value: 'ym' }], correctValue: 'am', explanation: 'Alif Maddah ke barabar.', difficulty: 'medium' },
      { id: 'l20_ft15', prompt: '15. Khadi Zer (بٖ) kis Maddah ke barabar hai?', arabicDisplay: 'بٖ', options: [{ label: 'Yaa Maddah', value: 'ym' }, { label: 'Waaw Maddah', value: 'wm' }], correctValue: 'ym', explanation: 'Yaa Maddah ke barabar.', difficulty: 'medium' },
      { id: 'l20_ft16', prompt: '16. Ulta Pesh (بٗ) kis Maddah ke barabar hai?', arabicDisplay: 'بٗ', options: [{ label: 'Waaw Maddah', value: 'wm' }, { label: 'Alif Maddah', value: 'am' }], correctValue: 'wm', explanation: 'Waaw Maddah ke barabar.', difficulty: 'medium' },
      { id: 'l20_ft17', prompt: '17. "بَيْ" kya hai?', arabicDisplay: 'بَيْ', options: [{ label: 'Yaa-e-Leen', value: 'yl' }, { label: 'Yaa Maddah', value: 'ym' }], correctValue: 'yl', explanation: 'Yaa Sakin se pehle Zabar = Yaa-e-Leen.', difficulty: 'medium' },
      { id: 'l20_ft18', prompt: '18. "بَوْ" kya hai?', arabicDisplay: 'بَوْ', options: [{ label: 'Waaw-e-Leen', value: 'wl' }, { label: 'Waaw Maddah', value: 'wm' }], correctValue: 'wl', explanation: 'Waaw Sakin se pehle Zabar = Waaw-e-Leen.', difficulty: 'medium' },
      { id: 'l20_ft19', prompt: '19. "كَتَبَ" mein kaunsi harkat hai?', arabicDisplay: 'كَتَبَ', options: [{ label: 'Teeno par Zabar (Ka-ta-ba)', value: 'z' }, { label: 'Teeno par Zer', value: 'zr' }], correctValue: 'z', explanation: 'كَتَبَ = Ka-ta-ba.', difficulty: 'easy' },
    ],
  },
];
