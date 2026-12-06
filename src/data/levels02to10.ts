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

export const LEVELS_02_TO_10: LevelCurriculum[] = [
  // ============================================================================
  // LEVEL 02 – HARF AUR HURUF (Takhti 1)
  // ============================================================================
  {
    id: 'level-02',
    levelNumber: 2,
    title: 'Harf Aur Huruf',
    takhtiNumber: 1,
    topic: 'Harf vs Huruf',
    objectives: [
      'Harf ka matlab samajhna.',
      'Huruf ka matlab samajhna.',
      'Ek harf aur ek se zyada huruf ka farq samajhna.',
    ],
    ruleText: 'Harf ka matlab koi bhi ek harf aur huruf ka matlab ek se jaaid harf.',
    examples: [
      { id: 'l02_ex1', arabic: 'ب', romanLabel: 'Harf (1 Letter)', explanation: 'Sirf ek akela harf hai, isliye ise Harf kahte hain.', spokenArabic: 'بَاء' },
      { id: 'l02_ex2', arabic: 'ب ت', romanLabel: 'Huruf (2 Letters)', explanation: 'Ek se zyada huruf hain, isliye inhe Huruf kahte hain.', spokenArabic: 'بَاء تَاء' },
      { id: 'l02_ex3', arabic: 'ا ب ت', romanLabel: 'Huruf (3 Letters)', explanation: 'Ek se jaaid huruf ka majmua Huruf kahlata hai.', spokenArabic: 'أَلِفْ بَاء تَاء' },
      { id: 'l02_ex4', arabic: 'ج', romanLabel: 'Harf (1 Letter)', explanation: 'Sirf ek harf Jeem hai.', spokenArabic: 'جِيم' },
    ],
    activities: makeActivities(2, [
      {
        key: 'single_vs_multiple',
        title: 'Single vs Multiple',
        subtitle: 'Harf ya Huruf Pehchanein',
        instructions: 'Arabic shakl dekhein aur batayein yeh ek Harf hai ya ek se zyada Huruf.',
        mode: 'mcq',
        questions: [
          { id: 'l02_q1', prompt: 'Yeh kya hai?', arabicDisplay: 'ب', options: [{ label: 'Harf (Ek)', value: 'harf' }, { label: 'Huruf (Ek se zyada)', value: 'huruf' }], correctValue: 'harf', explanation: 'Sirf ek harf hai.', difficulty: 'easy' },
          { id: 'l02_q2', prompt: 'Yeh kya hai?', arabicDisplay: 'ا ب ت', options: [{ label: 'Harf (Ek)', value: 'harf' }, { label: 'Huruf (Ek se zyada)', value: 'huruf' }], correctValue: 'huruf', explanation: 'Yahan 3 huruf hain.', difficulty: 'easy' },
          { id: 'l02_q3', prompt: 'Yeh kya hai?', arabicDisplay: 'ج', options: [{ label: 'Harf (Ek)', value: 'harf' }, { label: 'Huruf (Ek se zyada)', value: 'huruf' }], correctValue: 'harf', explanation: 'Sirf ek harf Jeem hai.', difficulty: 'easy' },
          { id: 'l02_q4', prompt: 'Yeh kya hai?', arabicDisplay: 'د ذ', options: [{ label: 'Harf (Ek)', value: 'harf' }, { label: 'Huruf (Ek se zyada)', value: 'huruf' }], correctValue: 'huruf', explanation: 'Do huruf hain: Daal aur Zaal.', difficulty: 'easy' },
          { id: 'l02_q5', prompt: 'Yeh kya hai?', arabicDisplay: 'م', options: [{ label: 'Harf (Ek)', value: 'harf' }, { label: 'Huruf (Ek se zyada)', value: 'huruf' }], correctValue: 'harf', explanation: 'Sirf ek harf Meem hai.', difficulty: 'easy' },
        ],
      },
      {
        key: 'count_letters',
        title: 'Count the Letters',
        subtitle: 'Huruf Ki Ginti Karein',
        instructions: 'Diye gaye Arabic huruf ko ginein aur sahi ginti chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l02_c1', prompt: 'Ismein kitne huruf hain?', arabicDisplay: 'ا ب', options: [{ label: '1', value: '1' }, { label: '2', value: '2' }, { label: '3', value: '3' }, { label: '4', value: '4' }], correctValue: '2', explanation: 'Alif aur Baa (2 huruf).', difficulty: 'easy' },
          { id: 'l02_c2', prompt: 'Ismein kitne huruf hain?', arabicDisplay: 'ت ث ج', options: [{ label: '1', value: '1' }, { label: '2', value: '2' }, { label: '3', value: '3' }, { label: '4', value: '4' }], correctValue: '3', explanation: 'Taa, Saa, Jeem (3 huruf).', difficulty: 'easy' },
          { id: 'l02_c3', prompt: 'Ismein kitne huruf hain?', arabicDisplay: 'س', options: [{ label: '1', value: '1' }, { label: '2', value: '2' }, { label: '3', value: '3' }, { label: '4', value: '4' }], correctValue: '1', explanation: 'Sirf Seen (1 harf).', difficulty: 'easy' },
          { id: 'l02_c4', prompt: 'Ismein kitne huruf hain?', arabicDisplay: 'ق ك ل م', options: [{ label: '2', value: '2' }, { label: '3', value: '3' }, { label: '4', value: '4' }, { label: '5', value: '5' }], correctValue: '4', explanation: 'Qaaf, Kaaf, Laam, Meem (4 huruf).', difficulty: 'medium' },
        ],
      },
      {
        key: 'correct_definition',
        title: 'Correct Definition',
        subtitle: 'Sahi Tareef Chunein',
        instructions: 'Asal Qaidah ke mutabiq Harf aur Huruf ki sahi tareef pehchanein.',
        mode: 'mcq',
        questions: [
          { id: 'l02_d1', prompt: '"Harf" ka kya matlab hai?', options: [{ label: 'Koi bhi ek harf', value: 'one' }, { label: 'Ek se jaaid harf', value: 'many' }, { label: 'Sirf Alif', value: 'alif' }, { label: 'Sirf Nuqta', value: 'nuqta' }], correctValue: 'one', explanation: 'Harf ka matlab koi bhi ek harf hai.', difficulty: 'easy' },
          { id: 'l02_d2', prompt: '"Huruf" ka kya matlab hai?', options: [{ label: 'Sirf ek harf', value: 'one' }, { label: 'Ek se jaaid harf', value: 'many' }, { label: 'Khali jagah', value: 'empty' }, { label: 'Sirf aawaz', value: 'sound' }], correctValue: 'many', explanation: 'Huruf ka matlab ek se jaaid harf hai.', difficulty: 'easy' },
          { id: 'l02_d3', prompt: 'Inmein se kaunsa "Huruf" ki misal hai?', options: [{ label: 'ر', value: 'r', isArabic: true }, { label: 'ن', value: 'n', isArabic: true }, { label: 'س ش ص', value: 'sss', isArabic: true }, { label: 'و', value: 'w', isArabic: true }], correctValue: 'sss', explanation: 'س ش ص mein 3 huruf hain.', difficulty: 'medium' },
        ],
      },
      {
        key: 'matching_classification',
        title: 'Visual Classification',
        subtitle: 'Harf aur Huruf Milayein',
        instructions: 'Arabic misalon ko Harf ya Huruf se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'm1', arabic: 'ا', roman: 'Harf (1)', spokenArabic: 'أَلِفْ' },
          { id: 'm2', arabic: 'ب ت', roman: 'Huruf (2)', spokenArabic: 'بَاء تَاء' },
          { id: 'm3', arabic: 'ك', roman: 'Harf (1)', spokenArabic: 'كَاف' },
          { id: 'm4', arabic: 'ل م ن', roman: 'Huruf (3)', spokenArabic: 'لَام مِيم نُون' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l02_ft1', prompt: 'Harf ka matlab kya hai?', options: [{ label: 'Koi bhi ek harf', value: 'a' }, { label: 'Ek se jaaid harf', value: 'b' }], correctValue: 'a', explanation: 'Harf = ek harf.', difficulty: 'easy' },
      { id: 'l02_ft2', prompt: 'Huruf ka matlab kya hai?', options: [{ label: 'Sirf ek harf', value: 'a' }, { label: 'Ek se jaaid harf', value: 'b' }], correctValue: 'b', explanation: 'Huruf = ek se jaaid harf.', difficulty: 'easy' },
      { id: 'l02_ft3', prompt: 'Yeh kya hai?', arabicDisplay: 'ح', options: [{ label: 'Harf', value: 'harf' }, { label: 'Huruf', value: 'huruf' }], correctValue: 'harf', explanation: 'Sirf ek harf Haa hai.', difficulty: 'easy' },
      { id: 'l02_ft4', prompt: 'Yeh kya hai?', arabicDisplay: 'ع غ ف', options: [{ label: 'Harf', value: 'harf' }, { label: 'Huruf', value: 'huruf' }], correctValue: 'huruf', explanation: 'Teen huruf hain.', difficulty: 'easy' },
      { id: 'l02_ft5', prompt: 'Ismein kitne huruf hain?', arabicDisplay: 'ن و ه ي', options: [{ label: '2', value: '2' }, { label: '3', value: '3' }, { label: '4', value: '4' }, { label: '1', value: '1' }], correctValue: '4', explanation: '4 huruf hain.', difficulty: 'medium' },
    ],
  },

  // ============================================================================
  // LEVEL 03 – HAMZA VS ALIF (Takhti 1)
  // ============================================================================
  {
    id: 'level-03',
    levelNumber: 3,
    title: 'Hamza vs Alif',
    takhtiNumber: 1,
    topic: 'Hamza aur Alif ki Pehchan',
    objectives: [
      'Hamza ki pehchan.',
      'Alif ki pehchan.',
      'Dono ke likhne ke roop ka farq.',
      'Basic reading introduction.',
    ],
    ruleText:
      'Alif seedhi khadi lakeer ki tarah hota hai aur us par harkat nahi hoti; jab Alif par Zabar, Zer, Pesh ya Jazm aa jaye to woh Hamza ban jata hai. Hamza alag se (ء) aur Alif/Waaw/Yaa par bhi likha jata hai.',
    teacherVerificationNote:
      'Teacher Verification Note: Alif aur Hamza ke darmiyan Tajweed/Qaidah ke barik farq ki tasdeeq ustad se karwayein.',
    examples: [
      { id: 'l03_ex1', arabic: 'ا', romanLabel: 'Alif (Khali)', explanation: 'Seedhi khadi shakl bina kisi harkat ke.', spokenArabic: 'أَلِفْ' },
      { id: 'l03_ex2', arabic: 'ء', romanLabel: 'Hamza (Alag)', explanation: 'Hamza ki alag shakl.', spokenArabic: 'هَمْزَة' },
      { id: 'l03_ex3', arabic: 'أَ', romanLabel: 'Hamza Zabar (Alif par)', explanation: 'Jab Alif par harkat ho to woh Hamza padha jata hai.', spokenArabic: 'أَ' },
      { id: 'l03_ex4', arabic: 'إِ', romanLabel: 'Hamza Zer', explanation: 'Neeche Hamza aur Zer.', spokenArabic: 'إِ' },
    ],
    activities: makeActivities(3, [
      {
        key: 'find_hamza',
        title: 'Find Hamza',
        subtitle: 'Hamza Ki Shakl Dhoondhein',
        instructions: 'Options mein se Hamza chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l03_q1', prompt: 'Inmein se alag Hamza (ء) kaunsa hai?', options: [{ label: 'ا', value: 'alif', isArabic: true }, { label: 'ء', value: 'hamza', isArabic: true }, { label: 'ل', value: 'laam', isArabic: true }, { label: 'ب', value: 'baa', isArabic: true }], correctValue: 'hamza', explanation: 'ء alag Hamza hai.', difficulty: 'easy' },
          { id: 'l03_q2', prompt: 'Alif par harkat ke saath Hamza kaunsa hai?', options: [{ label: 'ا', value: 'alif', isArabic: true }, { label: 'أَ', value: 'hamza_z', isArabic: true }, { label: 'د', value: 'daal', isArabic: true }, { label: 'ر', value: 'raa', isArabic: true }], correctValue: 'hamza_z', explanation: 'أَ par Hamza aur Zabar hai.', difficulty: 'medium' },
          { id: 'l03_q3', prompt: 'Hamza Zer ki shakl kaunsi hai?', options: [{ label: 'إِ', value: 'iz', isArabic: true }, { label: 'ا', value: 'a', isArabic: true }, { label: 'و', value: 'w', isArabic: true }, { label: 'م', value: 'm', isArabic: true }], correctValue: 'iz', explanation: 'إِ Hamza Zer hai.', difficulty: 'medium' },
        ],
      },
      {
        key: 'find_alif',
        title: 'Find Alif',
        subtitle: 'Khali Alif Pehchanein',
        instructions: 'Khali Alif (bina harkat) chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l03_a1', prompt: 'Khali Alif kaunsa hai?', options: [{ label: 'ا', value: 'alif', isArabic: true }, { label: 'ء', value: 'hamza', isArabic: true }, { label: 'أُ', value: 'au', isArabic: true }, { label: 'ع', value: 'ain', isArabic: true }], correctValue: 'alif', explanation: 'ا khali Alif hai.', difficulty: 'easy' },
          { id: 'l03_a2', prompt: 'Alif ki shakl kaisi hoti hai?', options: [{ label: 'Seedhi khadi lakeer', value: 'line' }, { label: 'Gol daaira', value: 'circle' }, { label: '3 nuqte', value: 'dots' }], correctValue: 'line', explanation: 'Alif seedhi khadi lakeer ki tarah hota hai.', difficulty: 'easy' },
        ],
      },
      {
        key: 'symbol_diff',
        title: 'Difference Challenge',
        subtitle: 'Alif vs Hamza Farq',
        instructions: 'Dikhaye gaye harf ko pehchanein.',
        mode: 'mcq',
        questions: [
          { id: 'l03_d1', prompt: 'Yeh kya hai?', arabicDisplay: 'ء', options: [{ label: 'Hamza', value: 'hamza' }, { label: 'Alif', value: 'alif' }], correctValue: 'hamza', explanation: 'Yeh Hamza hai.', difficulty: 'easy' },
          { id: 'l03_d2', prompt: 'Yeh kya hai?', arabicDisplay: 'ا', options: [{ label: 'Hamza', value: 'hamza' }, { label: 'Alif', value: 'alif' }], correctValue: 'alif', explanation: 'Yeh Alif hai.', difficulty: 'easy' },
          { id: 'l03_d3', prompt: 'Yeh kya hai?', arabicDisplay: 'أُ', options: [{ label: 'Hamza Pesh', value: 'hp' }, { label: 'Khali Alif', value: 'ka' }], correctValue: 'hp', explanation: 'Harkat aane se yeh Hamza Pesh hai.', difficulty: 'medium' },
        ],
      },
      {
        key: 'audio_hamza_alif',
        title: 'Audio Recognition',
        subtitle: 'Sunein aur Chunein',
        instructions: 'Arabic aawaz sunein aur sahi shakl chunein.',
        mode: 'audio_mcq',
        questions: [
          { id: 'l03_au1', prompt: 'Sunein aur chunein:', spokenArabic: 'أَلِفْ', options: [{ label: 'ا', value: 'alif', isArabic: true }, { label: 'ء', value: 'hamza', isArabic: true }, { label: 'ب', value: 'baa', isArabic: true }, { label: 'ل', value: 'laam', isArabic: true }], correctValue: 'alif', explanation: 'أَلِفْ = ا', difficulty: 'easy' },
          { id: 'l03_au2', prompt: 'Sunein aur chunein:', spokenArabic: 'هَمْزَة', options: [{ label: 'ا', value: 'alif', isArabic: true }, { label: 'ء', value: 'hamza', isArabic: true }, { label: 'ع', value: 'ain', isArabic: true }, { label: 'ه', value: 'haa', isArabic: true }], correctValue: 'hamza', explanation: 'هَمْزَة = ء', difficulty: 'easy' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l03_ft1', prompt: 'Khali Alif chunein:', options: [{ label: 'ا', value: 'a', isArabic: true }, { label: 'ء', value: 'h', isArabic: true }, { label: 'أَ', value: 'az', isArabic: true }], correctValue: 'a', explanation: 'ا khali Alif hai.', difficulty: 'easy' },
      { id: 'l03_ft2', prompt: 'Hamza ki alag shakl chunein:', options: [{ label: 'ا', value: 'a', isArabic: true }, { label: 'ء', value: 'h', isArabic: true }, { label: 'د', value: 'd', isArabic: true }], correctValue: 'h', explanation: 'ء Hamza hai.', difficulty: 'easy' },
      { id: 'l03_ft3', prompt: 'Jab Alif par Zabar, Zer ya Pesh aa jaye to woh kya ban jata hai?', options: [{ label: 'Hamza', value: 'hamza' }, { label: 'Noon', value: 'noon' }], correctValue: 'hamza', explanation: 'Harkat wala Alif Hamza kahlata hai.', difficulty: 'medium' },
      { id: 'l03_ft4', prompt: 'Yeh kya hai?', arabicDisplay: 'إِ', options: [{ label: 'Hamza Zer', value: 'iz' }, { label: 'Khali Alif', value: 'ka' }], correctValue: 'iz', explanation: 'إِ Hamza Zer hai.', difficulty: 'medium' },
      { id: 'l03_ft5', prompt: 'Yeh kya hai?', arabicDisplay: 'أَ', options: [{ label: 'Hamza Zabar', value: 'az' }, { label: 'Khali Alif', value: 'ka' }], correctValue: 'az', explanation: 'أَ Hamza Zabar hai.', difficulty: 'medium' },
    ],
  },

  // ============================================================================
  // LEVEL 04 – NUQTA MASTER (Takhti 1)
  // ============================================================================
  {
    id: 'level-04',
    levelNumber: 4,
    title: 'Nuqta Master',
    takhtiNumber: 1,
    topic: 'Nuqte aur Letter Families',
    objectives: [
      'Ek nuqta, do nuqte, aur teen nuqte pehchanna.',
      'Upar aur niche nuqte ka farq samajhna.',
      'Letter families (Baa family, Jeem family, Seen family) seekhna.',
    ],
    ruleText:
      'Nuqton ki tadaad aur jagah (upar ya niche) se ek jaisi shakl wale huruf alag-alag pehchane jate hain.',
    examples: [
      { id: 'l04_ex1', arabic: 'ب', romanLabel: 'Baa (1 Nuqta Niche)', explanation: 'ب = Ek nuqta niche.', spokenArabic: 'بَاء' },
      { id: 'l04_ex2', arabic: 'ت', romanLabel: 'Taa (2 Nuqte Upar)', explanation: 'ت = Do nuqte upar.', spokenArabic: 'تَاء' },
      { id: 'l04_ex3', arabic: 'ث', romanLabel: 'Saa (3 Nuqte Upar)', explanation: 'ث = Teen nuqte upar.', spokenArabic: 'ثَاء' },
      { id: 'l04_ex4', arabic: 'ي', romanLabel: 'Yaa (2 Nuqte Niche)', explanation: 'ي = Do nuqte niche.', spokenArabic: 'يَاء' },
    ],
    activities: makeActivities(4, [
      {
        key: 'count_nuqta',
        title: 'Count the Nuqta',
        subtitle: 'Nuqte Ginein',
        instructions: 'Harf par kitne nuqte hain?',
        mode: 'mcq',
        questions: [
          { id: 'l04_c1', prompt: 'Is harf mein kitne nuqte hain?', arabicDisplay: 'ب', options: [{ label: '0', value: '0' }, { label: '1', value: '1' }, { label: '2', value: '2' }, { label: '3', value: '3' }], correctValue: '1', explanation: 'Baa ke niche 1 nuqta hai.', difficulty: 'easy' },
          { id: 'l04_c2', prompt: 'Is harf mein kitne nuqte hain?', arabicDisplay: 'ت', options: [{ label: '0', value: '0' }, { label: '1', value: '1' }, { label: '2', value: '2' }, { label: '3', value: '3' }], correctValue: '2', explanation: 'Taa ke upar 2 nuqte hain.', difficulty: 'easy' },
          { id: 'l04_c3', prompt: 'Is harf mein kitne nuqte hain?', arabicDisplay: 'ث', options: [{ label: '0', value: '0' }, { label: '1', value: '1' }, { label: '2', value: '2' }, { label: '3', value: '3' }], correctValue: '3', explanation: 'Saa ke upar 3 nuqte hain.', difficulty: 'easy' },
          { id: 'l04_c4', prompt: 'Is harf mein kitne nuqte hain?', arabicDisplay: 'ح', options: [{ label: '0', value: '0' }, { label: '1', value: '1' }, { label: '2', value: '2' }, { label: '3', value: '3' }], correctValue: '0', explanation: 'Haa par koi nuqta nahi hota.', difficulty: 'easy' },
        ],
      },
      {
        key: 'nuqta_location',
        title: 'Nuqta Location',
        subtitle: 'Upar, Niche ya Andar',
        instructions: 'Batayein nuqta kahan laga hai.',
        mode: 'mcq',
        questions: [
          { id: 'l04_l1', prompt: 'ب mein nuqta kahan hai?', arabicDisplay: 'ب', options: [{ label: 'Niche', value: 'below' }, { label: 'Upar', value: 'above' }], correctValue: 'below', explanation: 'Baa = Ek nuqta niche.', difficulty: 'easy' },
          { id: 'l04_l2', prompt: 'ن mein nuqta kahan hai?', arabicDisplay: 'ن', options: [{ label: 'Niche', value: 'below' }, { label: 'Upar / Beech mein', value: 'above' }], correctValue: 'above', explanation: 'Noon ke upar 1 nuqta hota hai.', difficulty: 'easy' },
          { id: 'l04_l3', prompt: 'ي mein 2 nuqte kahan hain?', arabicDisplay: 'ي', options: [{ label: 'Niche', value: 'below' }, { label: 'Upar', value: 'above' }], correctValue: 'below', explanation: 'Yaa ke niche 2 nuqte hote hain.', difficulty: 'medium' },
          { id: 'l04_l4', prompt: 'ق mein 2 nuqte kahan hain?', arabicDisplay: 'ق', options: [{ label: 'Niche', value: 'below' }, { label: 'Upar', value: 'above' }], correctValue: 'above', explanation: 'Qaaf ke upar 2 nuqte hote hain.', difficulty: 'medium' },
        ],
      },
      {
        key: 'dot_detective',
        title: 'Dot Detective',
        subtitle: 'Sahi Nuqton Wala Harf',
        instructions: 'Bayan ke mutabiq sahi harf dhoondhein.',
        mode: 'mcq',
        questions: [
          { id: 'l04_d1', prompt: '3 nuqte upar wala harf chunein:', options: [{ label: 'ت', value: 't', isArabic: true }, { label: 'ش', value: 'sh', isArabic: true }, { label: 'ب', value: 'b', isArabic: true }, { label: 'س', value: 's', isArabic: true }], correctValue: 'sh', explanation: 'Sheen (ش) ke upar 3 nuqte hote hain.', difficulty: 'medium' },
          { id: 'l04_d2', prompt: 'Pet ke andar 1 nuqta wala harf chunein:', options: [{ label: 'ج', value: 'j', isArabic: true }, { label: 'ح', value: 'h', isArabic: true }, { label: 'خ', value: 'k', isArabic: true }, { label: 'ع', value: 'a', isArabic: true }], correctValue: 'j', explanation: 'Jeem (ج) ke andar 1 nuqta hota hai.', difficulty: 'easy' },
          { id: 'l04_d3', prompt: 'Bina nuqte wala harf chunein:', options: [{ label: 'ض', value: 'dd', isArabic: true }, { label: 'ص', value: 'sd', isArabic: true }, { label: 'ذ', value: 'zl', isArabic: true }, { label: 'غ', value: 'gh', isArabic: true }], correctValue: 'sd', explanation: 'Saad (ص) bina nuqte ke hota hai.', difficulty: 'medium' },
        ],
      },
      {
        key: 'family_match',
        title: 'Letter Family Match',
        subtitle: 'Harf aur Nuqta Jodi Milayein',
        instructions: 'Harf ko uske nuqton ki pehchan se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'n1', arabic: 'ب', roman: '1 Nuqta Niche', spokenArabic: 'بَاء' },
          { id: 'n2', arabic: 'ت', roman: '2 Nuqte Upar', spokenArabic: 'تَاء' },
          { id: 'n3', arabic: 'ث', roman: '3 Nuqte Upar', spokenArabic: 'ثَاء' },
          { id: 'n4', arabic: 'ح', roman: 'Bina Nuqta', spokenArabic: 'حَاء' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l04_ft1', prompt: 'ب mein kitne nuqte aur kahan hote hain?', options: [{ label: '1 nuqta niche', value: 'a' }, { label: '2 nuqte upar', value: 'b' }, { label: '3 nuqte upar', value: 'c' }], correctValue: 'a', explanation: 'ب = Ek nuqta niche.', difficulty: 'easy' },
      { id: 'l04_ft2', prompt: 'ت mein kitne nuqte aur kahan hote hain?', options: [{ label: '1 nuqta niche', value: 'a' }, { label: '2 nuqte upar', value: 'b' }, { label: '2 nuqte niche', value: 'c' }], correctValue: 'b', explanation: 'ت = Do nuqte upar.', difficulty: 'easy' },
      { id: 'l04_ft3', prompt: 'ث mein kitne nuqte hote hain?', options: [{ label: '1', value: '1' }, { label: '2', value: '2' }, { label: '3', value: '3' }], correctValue: '3', explanation: 'ث = Teen nuqte upar.', difficulty: 'easy' },
      { id: 'l04_ft4', prompt: 'Inmein se kaunsa bina nuqte ke hai?', options: [{ label: 'ط', value: 't', isArabic: true }, { label: 'ظ', value: 'z', isArabic: true }, { label: 'ف', value: 'f', isArabic: true }], correctValue: 't', explanation: 'Tua (ط) par koi nuqta nahi.', difficulty: 'medium' },
      { id: 'l04_ft5', prompt: 'ي ke niche kitne nuqte hote hain?', options: [{ label: '1', value: '1' }, { label: '2', value: '2' }, { label: '3', value: '3' }], correctValue: '2', explanation: 'Yaa ke niche 2 nuqte hote hain.', difficulty: 'easy' },
    ],
  },

  // ============================================================================
  // LEVEL 05 – SAAKIN, MUSHADDAD AUR MUTAHARRIK (Takhti 1)
  // ============================================================================
  {
    id: 'level-05',
    levelNumber: 5,
    title: 'Saakin, Mushaddad aur Mutaharrik',
    takhtiNumber: 1,
    topic: 'Harkat, Jazm aur Tashdeed',
    objectives: [
      'Saakin aur Jazm ki pehchan.',
      'Mushaddad aur Tashdeed ki pehchan.',
      'Mutaharrik ki pehchan.',
      'Harakat aur Sukoon ke visual differences.',
    ],
    ruleText:
      'Jis harf par Harkat (Zabar, Zer ya Pesh) ho use Mutaharrik kahte hain. Jis harf par Jazm/Sukoon (ْ) ho use Saakin kahte hain. Jis harf par Tashdeed (ّ) ho use Mushaddad kahte hain.',
    teacherVerificationNote:
      'Detailed pronunciation rules should be taught only under qualified teacher verification.',
    examples: [
      { id: 'l05_ex1', arabic: 'بَ', romanLabel: 'Mutaharrik (Harkat wala)', explanation: 'بَ = Mutaharrik (is par Zabar ki harkat hai).', spokenArabic: 'بَ' },
      { id: 'l05_ex2', arabic: 'بْ', romanLabel: 'Saakin (Jazm wala)', explanation: 'بْ = Saakin (is par Jazm/Sukoon hai).', spokenArabic: 'بْ' },
      { id: 'l05_ex3', arabic: 'بّ', romanLabel: 'Mushaddad (Tashdeed wala)', explanation: 'بّ = Mushaddad (is par Tashdeed hai).', spokenArabic: 'بّ' },
    ],
    activities: makeActivities(5, [
      {
        key: 'harkat_finder',
        title: 'Harkat Finder',
        subtitle: 'Mutaharrik Harf Dhoondhein',
        instructions: 'Jis harf par Harkat (Zabar/Zer/Pesh) ho use chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l05_h1', prompt: 'Mutaharrik harf kaunsa hai?', options: [{ label: 'بَ', value: 'm', isArabic: true }, { label: 'بْ', value: 's', isArabic: true }, { label: 'بّ', value: 't', isArabic: true }], correctValue: 'm', explanation: 'بَ par Zabar hai, isliye yeh Mutaharrik hai.', difficulty: 'easy' },
          { id: 'l05_h2', prompt: 'Mutaharrik harf chunein:', options: [{ label: 'تْ', value: 's', isArabic: true }, { label: 'تِ', value: 'm', isArabic: true }, { label: 'تّ', value: 't', isArabic: true }], correctValue: 'm', explanation: 'تِ par Zer ki harkat hai.', difficulty: 'easy' },
          { id: 'l05_h3', prompt: 'Mutaharrik harf chunein:', options: [{ label: 'مُ', value: 'm', isArabic: true }, { label: 'مْ', value: 's', isArabic: true }, { label: 'مّ', value: 't', isArabic: true }], correctValue: 'm', explanation: 'مُ par Pesh ki harkat hai.', difficulty: 'easy' },
        ],
      },
      {
        key: 'jazm_finder',
        title: 'Jazm Finder',
        subtitle: 'Saakin Harf Pehchanein',
        instructions: 'Jazm (Sukoon) wala Saakin harf chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l05_j1', prompt: 'Saakin (Jazm wala) harf kaunsa hai?', options: [{ label: 'بَ', value: 'm', isArabic: true }, { label: 'بْ', value: 's', isArabic: true }, { label: 'بّ', value: 't', isArabic: true }], correctValue: 's', explanation: 'بْ par Jazm hai, isliye yeh Saakin hai.', difficulty: 'easy' },
          { id: 'l05_j2', prompt: 'Saakin harf chunein:', options: [{ label: 'نْ', value: 's', isArabic: true }, { label: 'نَ', value: 'm', isArabic: true }, { label: 'نّ', value: 't', isArabic: true }], correctValue: 's', explanation: 'نْ Saakin hai.', difficulty: 'easy' },
        ],
      },
      {
        key: 'tashdeed_finder',
        title: 'Tashdeed Finder',
        subtitle: 'Mushaddad Harf Pehchanein',
        instructions: 'Tashdeed (ّ) wala Mushaddad harf chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l05_t1', prompt: 'Mushaddad (Tashdeed wala) harf kaunsa hai?', options: [{ label: 'بَ', value: 'm', isArabic: true }, { label: 'بْ', value: 's', isArabic: true }, { label: 'بّ', value: 't', isArabic: true }], correctValue: 't', explanation: 'بّ par Tashdeed hai, isliye yeh Mushaddad hai.', difficulty: 'easy' },
          { id: 'l05_t2', prompt: 'Mushaddad harf chunein:', options: [{ label: 'لّ', value: 't', isArabic: true }, { label: 'لْ', value: 's', isArabic: true }, { label: 'لُ', value: 'm', isArabic: true }], correctValue: 't', explanation: 'لّ par Tashdeed hai.', difficulty: 'easy' },
        ],
      },
      {
        key: 'classify_symbols',
        title: 'Classification Challenge',
        subtitle: 'Mutaharrik, Saakin ya Mushaddad',
        instructions: 'Har shakl ko uske sahi naam se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'c1', arabic: 'بَ', roman: 'Mutaharrik', spokenArabic: 'بَ' },
          { id: 'c2', arabic: 'بْ', roman: 'Saakin (Jazm)', spokenArabic: 'بْ' },
          { id: 'c3', arabic: 'بّ', roman: 'Mushaddad (Tashdeed)', spokenArabic: 'بّ' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l05_ft1', prompt: 'بَ kya hai?', arabicDisplay: 'بَ', options: [{ label: 'Mutaharrik', value: 'm' }, { label: 'Saakin', value: 's' }, { label: 'Mushaddad', value: 't' }], correctValue: 'm', explanation: 'بَ = Mutaharrik.', difficulty: 'easy' },
      { id: 'l05_ft2', prompt: 'بْ kya hai?', arabicDisplay: 'بْ', options: [{ label: 'Mutaharrik', value: 'm' }, { label: 'Saakin', value: 's' }, { label: 'Mushaddad', value: 't' }], correctValue: 's', explanation: 'بْ = Saakin.', difficulty: 'easy' },
      { id: 'l05_ft3', prompt: 'بّ kya hai?', arabicDisplay: 'بّ', options: [{ label: 'Mutaharrik', value: 'm' }, { label: 'Saakin', value: 's' }, { label: 'Mushaddad', value: 't' }], correctValue: 't', explanation: 'بّ = Mushaddad.', difficulty: 'easy' },
      { id: 'l05_ft4', prompt: 'Jazm wale harf ko kya kahte hain?', options: [{ label: 'Saakin', value: 's' }, { label: 'Mushaddad', value: 't' }], correctValue: 's', explanation: 'Jazm wala harf Saakin kahlata hai.', difficulty: 'medium' },
      { id: 'l05_ft5', prompt: 'Tashdeed wale harf ko kya kahte hain?', options: [{ label: 'Saakin', value: 's' }, { label: 'Mushaddad', value: 't' }], correctValue: 't', explanation: 'Tashdeed wala harf Mushaddad kahlata hai.', difficulty: 'medium' },
    ],
  },

  // ============================================================================
  // LEVEL 06 – MUFRAD WORLD (Takhti 2)
  // ============================================================================
  {
    id: 'level-06',
    levelNumber: 6,
    title: 'Mufrad World',
    takhtiNumber: 2,
    topic: 'Mufrad (Isolated Letters)',
    objectives: [
      'Mufrad ka matlab samajhna.',
      'Alag-alag (isolated) huruf ki pehchan.',
      'Tezi se Mufrad huruf pehchanna.',
    ],
    ruleText: 'Ek ek alag alag harf ko Mufrad kahte hain.',
    examples: [
      { id: 'l06_ex1', arabic: 'ق', romanLabel: 'Mufrad (Qaaf)', explanation: 'Akela alag harf Mufrad hai.', spokenArabic: 'قَاف' },
      { id: 'l06_ex2', arabic: 'ك', romanLabel: 'Mufrad (Kaaf)', explanation: 'Kaaf ki poori alag shakl.', spokenArabic: 'كَاف' },
      { id: 'l06_ex3', arabic: 'ل', romanLabel: 'Mufrad (Laam)', explanation: 'Laam ki poori alag shakl.', spokenArabic: 'لَام' },
      { id: 'l06_ex4', arabic: 'م', romanLabel: 'Mufrad (Meem)', explanation: 'Meem ki poori alag shakl.', spokenArabic: 'مِيم' },
    ],
    activities: makeActivities(6, [
      {
        key: 'single_harf_hunt',
        title: 'Single Harf Hunt',
        subtitle: 'Mufrad Harf Dhoondhein',
        instructions: 'Pooche gaye Mufrad harf par click karein.',
        mode: 'mcq',
        questions: [
          { id: 'l06_h1', prompt: 'Mufrad harf "Qaaf" chunein:', options: [{ label: 'ف', value: 'f', isArabic: true }, { label: 'ق', value: 'q', isArabic: true }, { label: 'ك', value: 'k', isArabic: true }, { label: 'ل', value: 'l', isArabic: true }], correctValue: 'q', explanation: 'ق Qaaf hai.', difficulty: 'easy' },
          { id: 'l06_h2', prompt: 'Mufrad harf "Kaaf" chunein:', options: [{ label: 'ك', value: 'k', isArabic: true }, { label: 'ل', value: 'l', isArabic: true }, { label: 'م', value: 'm', isArabic: true }, { label: 'ن', value: 'n', isArabic: true }], correctValue: 'k', explanation: 'ك Kaaf hai.', difficulty: 'easy' },
          { id: 'l06_h3', prompt: 'Mufrad harf "Ghain" chunein:', options: [{ label: 'ع', value: 'a', isArabic: true }, { label: 'غ', value: 'g', isArabic: true }, { label: 'خ', value: 'kh', isArabic: true }, { label: 'ح', value: 'h', isArabic: true }], correctValue: 'g', explanation: 'غ Ghain hai.', difficulty: 'medium' },
        ],
      },
      {
        key: 'identify_mufrad',
        title: 'Identify Mufrad',
        subtitle: 'Mufrad vs Joda Hua',
        instructions: 'Inmein se kaunsa Mufrad (alag harf) hai?',
        mode: 'mcq',
        questions: [
          { id: 'l06_i1', prompt: 'Kaunsa harf Mufrad hai?', options: [{ label: 'ب', value: 'm', isArabic: true }, { label: 'بـا', value: 'j1', isArabic: true }, { label: 'لَـا', value: 'j2', isArabic: true }], correctValue: 'm', explanation: 'ب ek akela alag harf (Mufrad) hai.', difficulty: 'easy' },
          { id: 'l06_i2', prompt: 'Kaunsa harf Mufrad hai?', options: [{ label: 'كـت', value: 'j', isArabic: true }, { label: 'س', value: 'm', isArabic: true }, { label: 'مـن', value: 'j2', isArabic: true }], correctValue: 'm', explanation: 'س Mufrad hai.', difficulty: 'easy' },
          { id: 'l06_i3', prompt: 'Mufrad ki sahi tareef kya hai?', options: [{ label: 'Ek ek alag alag harf', value: 'def' }, { label: 'Mile hue huruf', value: 'joined' }], correctValue: 'def', explanation: 'Ek ek alag alag harf ko Mufrad kahte hain.', difficulty: 'easy' },
        ],
      },
      {
        key: 'flashcard_match',
        title: 'Flashcard Matching',
        subtitle: 'Mufrad Shakl Milayein',
        instructions: 'Har Mufrad harf ko uske naam se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'f1', arabic: 'ص', roman: 'Saad', spokenArabic: 'صَاد' },
          { id: 'f2', arabic: 'ض', roman: 'Daad', spokenArabic: 'ضَاد' },
          { id: 'f3', arabic: 'ط', roman: 'Tua', spokenArabic: 'طَاء' },
          { id: 'f4', arabic: 'ظ', roman: 'Zua', spokenArabic: 'ظَاء' },
        ],
      },
      {
        key: 'audio_mufrad',
        title: 'Listen & Select Mufrad',
        subtitle: 'Aawaz se Pehchan',
        instructions: 'Aawaz sunein aur sahi Mufrad harf chunein.',
        mode: 'audio_mcq',
        questions: [
          { id: 'l06_au1', prompt: 'Sunein aur sahi harf chunein:', spokenArabic: 'عَيْن', options: [{ label: 'ع', value: 'ain', isArabic: true }, { label: 'غ', value: 'ghain', isArabic: true }, { label: 'ح', value: 'haa', isArabic: true }, { label: 'ه', value: 'h2', isArabic: true }], correctValue: 'ain', explanation: 'عَيْن = ع', difficulty: 'medium' },
          { id: 'l06_au2', prompt: 'Sunein aur sahi harf chunein:', spokenArabic: 'لَام', options: [{ label: 'ا', value: 'a', isArabic: true }, { label: 'ك', value: 'k', isArabic: true }, { label: 'ل', value: 'l', isArabic: true }, { label: 'م', value: 'm', isArabic: true }], correctValue: 'l', explanation: 'لَام = ل', difficulty: 'easy' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l06_ft1', prompt: 'Ek ek alag alag harf ko kya kahte hain?', options: [{ label: 'Mufrad', value: 'mufrad' }, { label: 'Murakkab', value: 'murakkab' }], correctValue: 'mufrad', explanation: 'Ek ek alag alag harf ko Mufrad kahte hain.', difficulty: 'easy' },
      { id: 'l06_ft2', prompt: 'Inmein se Mufrad harf chunein:', options: [{ label: 'ف', value: 'f', isArabic: true }, { label: 'فـي', value: 'fi', isArabic: true }, { label: 'بـس', value: 'bs', isArabic: true }], correctValue: 'f', explanation: 'ف akela alag harf hai.', difficulty: 'easy' },
      { id: 'l06_ft3', prompt: 'Inmein se Mufrad harf chunein:', options: [{ label: 'لـا', value: 'la', isArabic: true }, { label: 'ن', value: 'n', isArabic: true }, { label: 'مـن', value: 'mn', isArabic: true }], correctValue: 'n', explanation: 'ن Mufrad hai.', difficulty: 'easy' },
      { id: 'l06_ft4', prompt: 'Is Mufrad harf ka naam kya hai?', arabicDisplay: 'ط', options: [{ label: 'Tua', value: 'tua' }, { label: 'Zua', value: 'zua' }, { label: 'Saad', value: 'saad' }], correctValue: 'tua', explanation: 'ط = Tua.', difficulty: 'medium' },
      { id: 'l06_ft5', prompt: 'Is Mufrad harf ka naam kya hai?', arabicDisplay: 'ض', options: [{ label: 'Saad', value: 'saad' }, { label: 'Daad', value: 'daad' }, { label: 'Taa', value: 'taa' }], correctValue: 'daad', explanation: 'ض = Daad.', difficulty: 'medium' },
    ],
  },

  // ============================================================================
  // LEVEL 07 – MURAKKABAT BUILDER (Takhti 2)
  // ============================================================================
  {
    id: 'level-07',
    levelNumber: 7,
    title: 'Murakkabat Builder',
    takhtiNumber: 2,
    topic: 'Murakkabat (Joined Letters)',
    objectives: [
      'Murakkab ka matlab samajhna.',
      'Jude hue huruf (connected Arabic forms) ki pehchan.',
      'Alag aur jude hue huruf ka visual farq.',
    ],
    ruleText:
      'Ek se zyada mile hue harf ko Murakkab kahte hain. (Yaad rakhein: ا د ذ ر ز و apne baad aane wale harf se nahi judte.)',
    examples: [
      { id: 'l07_ex1', arabic: 'لا', romanLabel: 'Laam + Alif (Murakkab)', explanation: 'Laam aur Alif milkar لا bante hain.', spokenArabic: 'لَام أَلِفْ' },
      { id: 'l07_ex2', arabic: 'با', romanLabel: 'Baa + Alif (Murakkab)', explanation: 'Baa aur Alif jude hue hain.', spokenArabic: 'بَاء أَلِفْ' },
      { id: 'l07_ex3', arabic: 'بج', romanLabel: 'Baa + Jeem (Murakkab)', explanation: 'Baa ki shuruati shakl Jeem se judi hai.', spokenArabic: 'بَاء جِيم' },
      { id: 'l07_ex4', arabic: 'كت', romanLabel: 'Kaaf + Taa (Murakkab)', explanation: 'Kaaf ki shakl badal kar Taa se judi hai.', spokenArabic: 'كَاف تَاء' },
    ],
    activities: makeActivities(7, [
      {
        key: 'connected_or_separate',
        title: 'Connected or Separate',
        subtitle: 'Juda Hua ya Alag?',
        instructions: 'Dekhein ke huruf jude hue (Murakkab) hain ya alag.',
        mode: 'mcq',
        questions: [
          { id: 'l07_c1', prompt: 'Yeh shakl kaisi hai?', arabicDisplay: 'لا', options: [{ label: 'Murakkab (Jude hue)', value: 'joined' }, { label: 'Alag-alag', value: 'sep' }], correctValue: 'joined', explanation: 'Laam aur Alif milkar لا bane hain.', difficulty: 'easy' },
          { id: 'l07_c2', prompt: 'Yeh shakl kaisi hai?', arabicDisplay: 'د ا', options: [{ label: 'Murakkab (Jude hue)', value: 'joined' }, { label: 'Alag-alag (Non-joining)', value: 'sep' }], correctValue: 'sep', explanation: 'Daal apne baad wale harf se nahi judta.', difficulty: 'medium' },
          { id: 'l07_c3', prompt: 'Yeh shakl kaisi hai?', arabicDisplay: 'بس', options: [{ label: 'Murakkab (Jude hue)', value: 'joined' }, { label: 'Alag-alag', value: 'sep' }], correctValue: 'joined', explanation: 'Baa aur Seen jude hue hain.', difficulty: 'easy' },
        ],
      },
      {
        key: 'shape_recognition',
        title: 'Shape Recognition',
        subtitle: 'Murakkab Mein Huruf Pehchanein',
        instructions: 'Jude hue Murakkab mein kaun-kaun se huruf mile hain?',
        mode: 'mcq',
        questions: [
          { id: 'l07_s1', prompt: 'لا mein kaunse 2 huruf mile hain?', arabicDisplay: 'لا', options: [{ label: 'Laam + Alif', value: 'la' }, { label: 'Kaaf + Alif', value: 'ka' }, { label: 'Baa + Alif', value: 'ba' }], correctValue: 'la', explanation: 'ل + ا = لا', difficulty: 'easy' },
          { id: 'l07_s2', prompt: 'با mein kaunse 2 huruf mile hain?', arabicDisplay: 'با', options: [{ label: 'Baa + Alif', value: 'ba' }, { label: 'Taa + Alif', value: 'ta' }, { label: 'Noon + Alif', value: 'na' }], correctValue: 'ba', explanation: 'ب + ا = با', difficulty: 'easy' },
          { id: 'l07_s3', prompt: 'نح mein kaunse 2 huruf mile hain?', arabicDisplay: 'نح', options: [{ label: 'Noon + Haa', value: 'nh' }, { label: 'Baa + Jeem', value: 'bj' }, { label: 'Taa + Khaa', value: 'tk' }], correctValue: 'nh', explanation: 'ن + ح = نح', difficulty: 'medium' },
        ],
      },
      {
        key: 'murakkab_matching',
        title: 'Murakkab Matching',
        subtitle: 'Jude Huruf Milayein',
        instructions: 'Murakkab ko unke alag huruf ke naamon se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'mk1', arabic: 'لا', roman: 'Laam + Alif', spokenArabic: 'لَام أَلِفْ' },
          { id: 'mk2', arabic: 'با', roman: 'Baa + Alif', spokenArabic: 'بَاء أَلِفْ' },
          { id: 'mk3', arabic: 'كت', roman: 'Kaaf + Taa', spokenArabic: 'كَاف تَاء' },
          { id: 'mk4', arabic: 'من', roman: 'Meem + Noon', spokenArabic: 'مِيم نُون' },
        ],
      },
      {
        key: 'find_joined',
        title: 'Find the Joined Letters',
        subtitle: 'Murakkab Chunein',
        instructions: 'Options mein se Murakkab shakl chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l07_f1', prompt: 'Kaunsi shakl Murakkab hai?', options: [{ label: 'قلم', value: 'qlm', isArabic: true }, { label: 'ر', value: 'r', isArabic: true }, { label: 'و', value: 'w', isArabic: true }], correctValue: 'qlm', explanation: 'قلم mein Qaaf, Laam, Meem jude hue hain.', difficulty: 'easy' },
          { id: 'l07_f2', prompt: 'Kaunse huruf aage nahi judte?', options: [{ label: 'ا د ذ ر ز و', value: 'non' }, { label: 'ب ت ث', value: 'conn' }], correctValue: 'non', explanation: 'ا د ذ ر ز و apne baad aane wale harf se nahi judte.', difficulty: 'hard' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l07_ft1', prompt: 'Ek se zyada mile hue harf ko kya kahte hain?', options: [{ label: 'Murakkab', value: 'm' }, { label: 'Mufrad', value: 's' }], correctValue: 'm', explanation: 'Mile hue huruf ko Murakkab kahte hain.', difficulty: 'easy' },
      { id: 'l07_ft2', prompt: 'لا mein kaunse huruf hain?', arabicDisplay: 'لا', options: [{ label: 'Laam + Alif', value: 'la' }, { label: 'Baa + Laam', value: 'bl' }], correctValue: 'la', explanation: 'Laam aur Alif.', difficulty: 'easy' },
      { id: 'l07_ft3', prompt: 'بج mein kaunse huruf hain?', arabicDisplay: 'بج', options: [{ label: 'Baa + Jeem', value: 'bj' }, { label: 'Taa + Haa', value: 'th' }], correctValue: 'bj', explanation: 'Baa aur Jeem.', difficulty: 'medium' },
      { id: 'l07_ft4', prompt: 'Inmein se kaunsa harf apne baad wale harf se nahi judta?', options: [{ label: 'ر', value: 'r', isArabic: true }, { label: 'ب', value: 'b', isArabic: true }, { label: 'س', value: 's', isArabic: true }], correctValue: 'r', explanation: 'Raa (ر) baad wale harf se nahi judta.', difficulty: 'medium' },
      { id: 'l07_ft5', prompt: 'سلم kitne jude hue huruf ka Murakkab hai?', arabicDisplay: 'سلم', options: [{ label: '2', value: '2' }, { label: '3', value: '3' }, { label: '4', value: '4' }], correctValue: '3', explanation: 'Seen + Laam + Meem = 3 huruf.', difficulty: 'medium' },
    ],
  },

  // ============================================================================
  // LEVEL 08 – MUFRAD VS MURAKKABAT (Takhti 2)
  // ============================================================================
  {
    id: 'level-08',
    levelNumber: 8,
    title: 'Mufrad vs Murakkabat',
    takhtiNumber: 2,
    topic: 'Mufrad aur Murakkabat ka Farq',
    objectives: [
      'Mufrad aur Murakkabat ka farq pehchanna.',
      'Alag aur jude hue huruf ko alag-alag sort karna.',
      'Sada jude hue huruf padhna.',
    ],
    ruleText:
      'Mufrad akela alag harf hota hai, jabki Murakkab ek se zyada mile hue huruf se banta hai.',
    examples: [
      { id: 'l08_ex1', arabic: 'ص', romanLabel: 'Mufrad (Alag)', explanation: 'Sirf ek harf Saad.', spokenArabic: 'صَاد' },
      { id: 'l08_ex2', arabic: 'صم', romanLabel: 'Murakkab (Saad + Meem)', explanation: 'Do huruf jude hue hain.', spokenArabic: 'صَاد مِيم' },
      { id: 'l08_ex3', arabic: 'ع', romanLabel: 'Mufrad (Alag)', explanation: 'Sirf ek harf Ain.', spokenArabic: 'عَيْن' },
      { id: 'l08_ex4', arabic: 'عل', romanLabel: 'Murakkab (Ain + Laam)', explanation: 'Ain aur Laam jude hue hain.', spokenArabic: 'عَيْن لَام' },
    ],
    activities: makeActivities(8, [
      {
        key: 'category_sorting',
        title: 'Category Sorting',
        subtitle: 'Mufrad ya Murakkab Chunein',
        instructions: 'Dikhaye gaye card ko Mufrad ya Murakkab mein sort karein.',
        mode: 'mcq',
        questions: [
          { id: 'l08_s1', prompt: 'Yeh kya hai?', arabicDisplay: 'ف', options: [{ label: 'Mufrad', value: 'mufrad' }, { label: 'Murakkab', value: 'murakkab' }], correctValue: 'mufrad', explanation: 'ف ek akela harf hai.', difficulty: 'easy' },
          { id: 'l08_s2', prompt: 'Yeh kya hai?', arabicDisplay: 'في', options: [{ label: 'Mufrad', value: 'mufrad' }, { label: 'Murakkab', value: 'murakkab' }], correctValue: 'murakkab', explanation: 'Faa aur Yaa jude hue hain.', difficulty: 'easy' },
          { id: 'l08_s3', prompt: 'Yeh kya hai?', arabicDisplay: 'ك', options: [{ label: 'Mufrad', value: 'mufrad' }, { label: 'Murakkab', value: 'murakkab' }], correctValue: 'mufrad', explanation: 'ك akela Kaaf hai.', difficulty: 'easy' },
          { id: 'l08_s4', prompt: 'Yeh kya hai?', arabicDisplay: 'كم', options: [{ label: 'Mufrad', value: 'mufrad' }, { label: 'Murakkab', value: 'murakkab' }], correctValue: 'murakkab', explanation: 'Kaaf aur Meem jude hue hain.', difficulty: 'easy' },
        ],
      },
      {
        key: 'matching_mm',
        title: 'Matching',
        subtitle: 'Mufrad aur Murakkab Milayein',
        instructions: 'Arabic shakl ko uski category se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'mm1', arabic: 'ج', roman: 'Mufrad', spokenArabic: 'جِيم' },
          { id: 'mm2', arabic: 'جد', roman: 'Murakkab', spokenArabic: 'جِيم دَال' },
          { id: 'mm3', arabic: 'ه', roman: 'Mufrad', spokenArabic: 'هَاء' },
          { id: 'mm4', arabic: 'هم', roman: 'Murakkab', spokenArabic: 'هَاء مِيم' },
        ],
      },
      {
        key: 'reading_challenge',
        title: 'Reading Challenge',
        subtitle: 'Jude Huruf Padhein',
        instructions: 'Murakkab mein shamil huruf ko sahi order mein chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l08_r1', prompt: 'ثب mein kaunse huruf hain?', arabicDisplay: 'ثب', options: [{ label: 'Saa + Baa', value: 'sb' }, { label: 'Taa + Noon', value: 'tn' }, { label: 'Baa + Taa', value: 'bt' }], correctValue: 'sb', explanation: 'ث (3 nuqte upar) + ب (1 nuqta niche).', difficulty: 'medium' },
          { id: 'l08_r2', prompt: 'صم mein kaunse huruf hain?', arabicDisplay: 'صم', options: [{ label: 'Saad + Meem', value: 'sm' }, { label: 'Daad + Noon', value: 'dn' }], correctValue: 'sm', explanation: 'ص + م = صم', difficulty: 'medium' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l08_ft1', prompt: 'Yeh kya hai?', arabicDisplay: 'م', options: [{ label: 'Mufrad', value: 'mufrad' }, { label: 'Murakkab', value: 'murakkab' }], correctValue: 'mufrad', explanation: 'Akela Meem Mufrad hai.', difficulty: 'easy' },
      { id: 'l08_ft2', prompt: 'Yeh kya hai?', arabicDisplay: 'من', options: [{ label: 'Mufrad', value: 'mufrad' }, { label: 'Murakkab', value: 'murakkab' }], correctValue: 'murakkab', explanation: 'Meem + Noon juda hua Murakkab hai.', difficulty: 'easy' },
      { id: 'l08_ft3', prompt: 'لا kya hai?', arabicDisplay: 'لا', options: [{ label: 'Mufrad', value: 'mufrad' }, { label: 'Murakkab', value: 'murakkab' }], correctValue: 'murakkab', explanation: 'Laam aur Alif milkar Murakkab bante hain.', difficulty: 'easy' },
      { id: 'l08_ft4', prompt: 'تخ mein kaunse 2 huruf hain?', arabicDisplay: 'تخ', options: [{ label: 'Taa + Khaa', value: 'tk' }, { label: 'Baa + Haa', value: 'bh' }], correctValue: 'tk', explanation: 'ت + خ = تخ', difficulty: 'medium' },
      { id: 'l08_ft5', prompt: 'Inmein se Mufrad chunein:', options: [{ label: 'ي', value: 'y', isArabic: true }, { label: 'يد', value: 'yd', isArabic: true }, { label: 'هو', value: 'hw', isArabic: true }], correctValue: 'y', explanation: 'ي akela harf hai.', difficulty: 'easy' },
    ],
  },

  // ============================================================================
  // LEVEL 09 – ZABAR CHAMPION (Takhti 3)
  // ============================================================================
  {
    id: 'level-09',
    levelNumber: 9,
    title: 'Zabar Champion',
    takhtiNumber: 3,
    topic: 'Zabar / Fatha',
    objectives: [
      'Zabar ki pehchan aur uski jagah (harf ke upar).',
      'Jaldi padhne ka qaidah (bina khinche).',
      'Zabar ke saath huruf padhna.',
    ],
    ruleText:
      'Hamza Jabar A. Hamza ke upar Jabar hai. Jabar ko jaldi padhe, thoda bhi na khinche.',
    examples: [
      { id: 'l09_ex1', arabic: 'أَ', romanLabel: 'Hamza Zabar A', explanation: 'Harf ke upar tirchhi lakeer ko Zabar kahte hain.', spokenArabic: 'أَ' },
      { id: 'l09_ex2', arabic: 'بَ', romanLabel: 'Baa Zabar Ba', explanation: 'بَ = Ba (jaldi padhein).', spokenArabic: 'بَ' },
      { id: 'l09_ex3', arabic: 'تَ', romanLabel: 'Taa Zabar Ta', explanation: 'تَ = Ta (bina khinche).', spokenArabic: 'تَ' },
      { id: 'l09_ex4', arabic: 'ثَ', romanLabel: 'Saa Zabar Sa', explanation: 'ثَ = Sa.', spokenArabic: 'ثَ' },
    ],
    activities: makeActivities(9, [
      {
        key: 'zabar_finder',
        title: 'Zabar Finder',
        subtitle: 'Zabar Wala Harf Chunein',
        instructions: 'Jis harf ke upar Zabar hai use chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l09_z1', prompt: 'Zabar wala harf chunein:', options: [{ label: 'بَ', value: 'z', isArabic: true }, { label: 'بِ', value: 'zr', isArabic: true }, { label: 'بُ', value: 'p', isArabic: true }], correctValue: 'z', explanation: 'بَ par upar Zabar hai.', difficulty: 'easy' },
          { id: 'l09_z2', prompt: 'Zabar kahan lagta hai?', options: [{ label: 'Harf ke upar', value: 'up' }, { label: 'Harf ke niche', value: 'down' }], correctValue: 'up', explanation: 'Zabar hamesha harf ke upar hota hai.', difficulty: 'easy' },
          { id: 'l09_z3', prompt: 'Zabar ko kaise padhna chahiye?', options: [{ label: 'Jaldi padhe, thoda bhi na khinche', value: 'fast' }, { label: 'Lamba khinch kar padhe', value: 'long' }], correctValue: 'fast', explanation: 'Jabar ko jaldi padhe, thoda bhi na khinche.', difficulty: 'easy' },
        ],
      },
      {
        key: 'read_sound_zabar',
        title: 'Read the Sound',
        subtitle: 'Zabar Ki Aawaz Pehchanein',
        instructions: 'Dikhaye gaye harf ki sahi aawaz chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l09_s1', prompt: 'بَ ko kaise padhenge?', arabicDisplay: 'بَ', options: [{ label: 'Ba', value: 'ba' }, { label: 'Bi', value: 'bi' }, { label: 'Bu', value: 'bu' }], correctValue: 'ba', explanation: 'بَ = Ba.', difficulty: 'easy' },
          { id: 'l09_s2', prompt: 'دَ ko kaise padhenge?', arabicDisplay: 'دَ', options: [{ label: 'Da', value: 'da' }, { label: 'Di', value: 'di' }, { label: 'Du', value: 'du' }], correctValue: 'da', explanation: 'دَ = Da.', difficulty: 'easy' },
          { id: 'l09_s3', prompt: 'مَ ko kaise padhenge?', arabicDisplay: 'مَ', options: [{ label: 'Ma', value: 'ma' }, { label: 'Mi', value: 'mi' }, { label: 'Mu', value: 'mu' }], correctValue: 'ma', explanation: 'مَ = Ma.', difficulty: 'easy' },
        ],
      },
      {
        key: 'zabar_matching',
        title: 'Harf + Zabar Matching',
        subtitle: 'Harf aur Aawaz Milayein',
        instructions: 'Zabar wale harf ko uski aawaz se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'zb1', arabic: 'أَ', roman: 'A', spokenArabic: 'أَ' },
          { id: 'zb2', arabic: 'بَ', roman: 'Ba', spokenArabic: 'بَ' },
          { id: 'zb3', arabic: 'جَ', roman: 'Ja', spokenArabic: 'جَ' },
          { id: 'zb4', arabic: 'كَ', roman: 'Ka', spokenArabic: 'كَ' },
        ],
      },
      {
        key: 'audio_zabar',
        title: 'Audio Recognition',
        subtitle: 'Zabar Audio Quiz',
        instructions: 'Arabic aawaz sunein aur sahi Zabar wala harf chunein.',
        mode: 'audio_mcq',
        questions: [
          { id: 'l09_au1', prompt: 'Sunein aur chunein:', spokenArabic: 'بَ', options: [{ label: 'بَ', value: 'ba', isArabic: true }, { label: 'تَ', value: 'ta', isArabic: true }, { label: 'بِ', value: 'bi', isArabic: true }, { label: 'بُ', value: 'bu', isArabic: true }], correctValue: 'ba', explanation: 'بَ = Ba.', difficulty: 'easy' },
          { id: 'l09_au2', prompt: 'Sunein aur chunein:', spokenArabic: 'لَ', options: [{ label: 'لَ', value: 'la', isArabic: true }, { label: 'مَ', value: 'ma', isArabic: true }, { label: 'نَ', value: 'na', isArabic: true }, { label: 'لِ', value: 'li', isArabic: true }], correctValue: 'la', explanation: 'لَ = La.', difficulty: 'easy' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l09_ft1', prompt: 'Zabar harf ke kahan lagta hai?', options: [{ label: 'Upar', value: 'up' }, { label: 'Niche', value: 'down' }], correctValue: 'up', explanation: 'Harf ke upar Zabar hota hai.', difficulty: 'easy' },
      { id: 'l09_ft2', prompt: 'بَ ko kaise padhte hain?', arabicDisplay: 'بَ', options: [{ label: 'Ba', value: 'ba' }, { label: 'Bi', value: 'bi' }, { label: 'Bu', value: 'bu' }], correctValue: 'ba', explanation: 'بَ = Ba.', difficulty: 'easy' },
      { id: 'l09_ft3', prompt: 'Jabar ko padhne ka sahi qaidah kya hai?', options: [{ label: 'Jaldi padhe, thoda bhi na khinche', value: 'fast' }, { label: 'Khinch kar padhe', value: 'long' }], correctValue: 'fast', explanation: 'Jabar ko jaldi padhe.', difficulty: 'easy' },
      { id: 'l09_ft4', prompt: 'Zabar wala harf chunein:', options: [{ label: 'سَ', value: 'sa', isArabic: true }, { label: 'سِ', value: 'si', isArabic: true }, { label: 'سُ', value: 'su', isArabic: true }], correctValue: 'sa', explanation: 'سَ par Zabar hai.', difficulty: 'easy' },
      { id: 'l09_ft5', prompt: 'فَ kya padha jayega?', arabicDisplay: 'فَ', options: [{ label: 'Fa', value: 'fa' }, { label: 'Fi', value: 'fi' }, { label: 'Fu', value: 'fu' }], correctValue: 'fa', explanation: 'فَ = Fa.', difficulty: 'easy' },
    ],
  },

  // ============================================================================
  // LEVEL 10 – ZER CHAMPION (Takhti 3)
  // ============================================================================
  {
    id: 'level-10',
    levelNumber: 10,
    title: 'Zer Champion',
    takhtiNumber: 3,
    topic: 'Zer / Kasra',
    objectives: [
      'Zer ki pehchan aur position (harf ke niche).',
      'Ma’roof padhna aur Majhool aawaz se bachna.',
      'Zabar aur Zer ka farq.',
    ],
    ruleText:
      'Hamza Zer E. Hamza ke niche Zer hai. Zer ko jaldi padhe, thoda bhi na khinche. Ma’roof padhe, Majhool awaaz se bache.',
    examples: [
      { id: 'l10_ex1', arabic: 'إِ', romanLabel: 'Hamza Zer E', explanation: 'Harf ke niche tirchhi lakeer ko Zer kahte hain.', spokenArabic: 'إِ' },
      { id: 'l10_ex2', arabic: 'بِ', romanLabel: 'Baa Zer Bi', explanation: 'بِ = Bi (jaldi aur saaf padhein).', spokenArabic: 'بِ' },
      { id: 'l10_ex3', arabic: 'تِ', romanLabel: 'Taa Zer Ti', explanation: 'تِ = Ti.', spokenArabic: 'تِ' },
      { id: 'l10_ex4', arabic: 'سِ', romanLabel: 'Seen Zer Si', explanation: 'سِ = Si.', spokenArabic: 'سِ' },
    ],
    activities: makeActivities(10, [
      {
        key: 'zer_finder',
        title: 'Zer Finder',
        subtitle: 'Zer Wala Harf Chunein',
        instructions: 'Jis harf ke niche Zer hai use chunein.',
        mode: 'mcq',
        questions: [
          { id: 'l10_z1', prompt: 'Zer wala harf chunein:', options: [{ label: 'بَ', value: 'z', isArabic: true }, { label: 'بِ', value: 'zr', isArabic: true }, { label: 'بُ', value: 'p', isArabic: true }], correctValue: 'zr', explanation: 'بِ ke niche Zer hai.', difficulty: 'easy' },
          { id: 'l10_z2', prompt: 'Zer kahan lagta hai?', options: [{ label: 'Harf ke niche', value: 'down' }, { label: 'Harf ke upar', value: 'up' }], correctValue: 'down', explanation: 'Zer hamesha harf ke niche lagta hai.', difficulty: 'easy' },
        ],
      },
      {
        key: 'zabar_vs_zer',
        title: 'Zabar vs Zer',
        subtitle: 'Upar ya Niche?',
        instructions: 'Farq pehchanein ke Zabar hai ya Zer.',
        mode: 'mcq',
        questions: [
          { id: 'l10_d1', prompt: 'تِ par kaunsi harkat hai?', arabicDisplay: 'تِ', options: [{ label: 'Zer (Niche)', value: 'zer' }, { label: 'Zabar (Upar)', value: 'zabar' }], correctValue: 'zer', explanation: 'تِ ke niche Zer hai.', difficulty: 'easy' },
          { id: 'l10_d2', prompt: 'تَ par kaunsi harkat hai?', arabicDisplay: 'تَ', options: [{ label: 'Zer (Niche)', value: 'zer' }, { label: 'Zabar (Upar)', value: 'zabar' }], correctValue: 'zabar', explanation: 'تَ ke upar Zabar hai.', difficulty: 'easy' },
          { id: 'l10_d3', prompt: 'Zer padhte waqt kis baat ka khayal rakhein?', options: [{ label: 'Jaldi aur Ma’roof padhe, Majhool se bache', value: 'maroof' }, { label: 'Khinch kar padhe', value: 'long' }], correctValue: 'maroof', explanation: 'Zer ko jaldi aur Ma’roof padhna chahiye.', difficulty: 'medium' },
        ],
      },
      {
        key: 'read_zer',
        title: 'Read the Harf',
        subtitle: 'Zer Milayein',
        instructions: 'Zer wale harf ko sahi aawaz se milayein.',
        mode: 'matching',
        questions: [],
        matchingPairs: [
          { id: 'zr1', arabic: 'بِ', roman: 'Bi', spokenArabic: 'بِ' },
          { id: 'zr2', arabic: 'تِ', roman: 'Ti', spokenArabic: 'تِ' },
          { id: 'zr3', arabic: 'مِ', roman: 'Mi', spokenArabic: 'مِ' },
          { id: 'zr4', arabic: 'نِ', roman: 'Ni', spokenArabic: 'نِ' },
        ],
      },
      {
        key: 'audio_zer',
        title: 'Listen and Select',
        subtitle: 'Zer Audio Quiz',
        instructions: 'Aawaz sunein aur Zer wala harf chunein.',
        mode: 'audio_mcq',
        questions: [
          { id: 'l10_au1', prompt: 'Sunein aur chunein:', spokenArabic: 'بِ', options: [{ label: 'بَ', value: 'ba', isArabic: true }, { label: 'بِ', value: 'bi', isArabic: true }, { label: 'بُ', value: 'bu', isArabic: true }, { label: 'تِ', value: 'ti', isArabic: true }], correctValue: 'bi', explanation: 'بِ = Bi.', difficulty: 'easy' },
          { id: 'l10_au2', prompt: 'Sunein aur chunein:', spokenArabic: 'سِ', options: [{ label: 'سَ', value: 'sa', isArabic: true }, { label: 'سِ', value: 'si', isArabic: true }, { label: 'سُ', value: 'su', isArabic: true }, { label: 'شِ', value: 'shi', isArabic: true }], correctValue: 'si', explanation: 'سِ = Si.', difficulty: 'easy' },
        ],
      },
    ]),
    finalTestQuestions: [
      { id: 'l10_ft1', prompt: 'Zer harf ke kahan lagta hai?', options: [{ label: 'Niche', value: 'down' }, { label: 'Upar', value: 'up' }], correctValue: 'down', explanation: 'Zer harf ke niche hota hai.', difficulty: 'easy' },
      { id: 'l10_ft2', prompt: 'بِ ko kaise padhte hain?', arabicDisplay: 'بِ', options: [{ label: 'Bi', value: 'bi' }, { label: 'Ba', value: 'ba' }, { label: 'Bu', value: 'bu' }], correctValue: 'bi', explanation: 'بِ = Bi.', difficulty: 'easy' },
      { id: 'l10_ft3', prompt: 'Zer wala harf chunein:', options: [{ label: 'قِ', value: 'qi', isArabic: true }, { label: 'قَ', value: 'qa', isArabic: true }, { label: 'قُ', value: 'qu', isArabic: true }], correctValue: 'qi', explanation: 'قِ par Zer hai.', difficulty: 'easy' },
      { id: 'l10_ft4', prompt: 'Zer ko kaise padhein?', options: [{ label: 'Jaldi aur Ma’roof', value: 'm' }, { label: 'Khinch kar', value: 'l' }], correctValue: 'm', explanation: 'Zer ko jaldi aur Ma’roof padhein.', difficulty: 'medium' },
      { id: 'l10_ft5', prompt: 'لِ kya padha jayega?', arabicDisplay: 'لِ', options: [{ label: 'Li', value: 'li' }, { label: 'La', value: 'la' }, { label: 'Lu', value: 'lu' }], correctValue: 'li', explanation: 'لِ = Li.', difficulty: 'easy' },
    ],
  },
];
