import { GameConfig, QaidahLesson, QaidahLetter, QaidahQuestion } from '../types/qaidah';

export const LEVEL_01_ID = 'level-01';

/**
 * Verified Base Sequence for Takhti Number 1 – Hurufe Tahajji:
 * ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن و ه ي
 */
export const DEFAULT_LEVEL_01_LETTERS: QaidahLetter[] = [
  { id: 'l01_alif', levelId: LEVEL_01_ID, arabicCharacter: 'ا', romanName: 'Alif', displayOrder: 1, audioPath: '/qaidah-audio/level-01/alif.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Seedhi khadi lakeer jaisa harf', active: true },
  { id: 'l01_baa', levelId: LEVEL_01_ID, arabicCharacter: 'ب', romanName: 'Baa', displayOrder: 2, audioPath: '/qaidah-audio/level-01/baa.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Neeche 1 nuqta', active: true },
  { id: 'l01_taa', levelId: LEVEL_01_ID, arabicCharacter: 'ت', romanName: 'Taa', displayOrder: 3, audioPath: '/qaidah-audio/level-01/taa.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Upar 2 nuqte', active: true },
  { id: 'l01_saa', levelId: LEVEL_01_ID, arabicCharacter: 'ث', romanName: 'Saa', displayOrder: 4, audioPath: '/qaidah-audio/level-01/saa.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Upar 3 nuqte', active: true },
  { id: 'l01_jeem', levelId: LEVEL_01_ID, arabicCharacter: 'ج', romanName: 'Jeem', displayOrder: 5, audioPath: '/qaidah-audio/level-01/jeem.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Pet ke andar 1 nuqta', active: true },
  { id: 'l01_haa', levelId: LEVEL_01_ID, arabicCharacter: 'ح', romanName: 'Haa', displayOrder: 6, audioPath: '/qaidah-audio/level-01/haa.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Bina nuqte ka gol harf', active: true },
  { id: 'l01_khaa', levelId: LEVEL_01_ID, arabicCharacter: 'خ', romanName: 'Khaa', displayOrder: 7, audioPath: '/qaidah-audio/level-01/khaa.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Upar 1 nuqta', active: true },
  { id: 'l01_daal', levelId: LEVEL_01_ID, arabicCharacter: 'د', romanName: 'Daal', displayOrder: 8, audioPath: '/qaidah-audio/level-01/daal.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Chhota muda hua harf, bina nuqta', active: true },
  { id: 'l01_zaal', levelId: LEVEL_01_ID, arabicCharacter: 'ذ', romanName: 'Zaal', displayOrder: 9, audioPath: '/qaidah-audio/level-01/zaal.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Daal ke upar 1 nuqta', active: true },
  { id: 'l01_raa', levelId: LEVEL_01_ID, arabicCharacter: 'ر', romanName: 'Raa', displayOrder: 10, audioPath: '/qaidah-audio/level-01/raa.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Phislan jaisa harf, bina nuqta', active: true },
  { id: 'l01_zaa', levelId: LEVEL_01_ID, arabicCharacter: 'ز', romanName: 'Zaa', displayOrder: 11, audioPath: '/qaidah-audio/level-01/zaa.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Raa ke upar 1 nuqta', active: true },
  { id: 'l01_seen', levelId: LEVEL_01_ID, arabicCharacter: 'س', romanName: 'Seen', displayOrder: 12, audioPath: '/qaidah-audio/level-01/seen.mp3', audioStatus: 'missing', audioVerified: false, visualHint: '3 chhote dandane, bina nuqta', active: true },
  { id: 'l01_sheen', levelId: LEVEL_01_ID, arabicCharacter: 'ش', romanName: 'Sheen', displayOrder: 13, audioPath: '/qaidah-audio/level-01/sheen.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Seen ke upar 3 nuqte', active: true },
  { id: 'l01_saad', levelId: LEVEL_01_ID, arabicCharacter: 'ص', romanName: 'Saad', displayOrder: 14, audioPath: '/qaidah-audio/level-01/saad.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Gol hissa aur pyala, bina nuqta', active: true },
  { id: 'l01_daad', levelId: LEVEL_01_ID, arabicCharacter: 'ض', romanName: 'Daad', displayOrder: 15, audioPath: '/qaidah-audio/level-01/daad.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Saad ke upar 1 nuqta', active: true },
  { id: 'l01_tua', levelId: LEVEL_01_ID, arabicCharacter: 'ط', romanName: 'Tua', displayOrder: 16, audioPath: '/qaidah-audio/level-01/tua.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Gol hissa + upar seedhi dandi', active: true },
  { id: 'l01_zua', levelId: LEVEL_01_ID, arabicCharacter: 'ظ', romanName: 'Zua', displayOrder: 17, audioPath: '/qaidah-audio/level-01/zua.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Tua ke upar 1 nuqta', active: true },
  { id: 'l01_ain', levelId: LEVEL_01_ID, arabicCharacter: 'ع', romanName: 'Ain', displayOrder: 18, audioPath: '/qaidah-audio/level-01/ain.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Chhota munh aur neeche golai', active: true },
  { id: 'l01_ghain', levelId: LEVEL_01_ID, arabicCharacter: 'غ', romanName: 'Ghain', displayOrder: 19, audioPath: '/qaidah-audio/level-01/ghain.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Ain ke upar 1 nuqta', active: true },
  { id: 'l01_faa', levelId: LEVEL_01_ID, arabicCharacter: 'ف', romanName: 'Faa', displayOrder: 20, audioPath: '/qaidah-audio/level-01/faa.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Gol sar ke upar 1 nuqta', active: true },
  { id: 'l01_qaaf', levelId: LEVEL_01_ID, arabicCharacter: 'ق', romanName: 'Qaaf', displayOrder: 21, audioPath: '/qaidah-audio/level-01/qaaf.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Gol sar ke upar 2 nuqte', active: true },
  { id: 'l01_kaaf', levelId: LEVEL_01_ID, arabicCharacter: 'ك', romanName: 'Kaaf', displayOrder: 22, audioPath: '/qaidah-audio/level-01/kaaf.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Andar chhoti hamzah jaisi shakl', active: true },
  { id: 'l01_laam', levelId: LEVEL_01_ID, arabicCharacter: 'ل', romanName: 'Laam', displayOrder: 23, audioPath: '/qaidah-audio/level-01/laam.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Chhadi jaisi shakl, neeche se mudi hui', active: true },
  { id: 'l01_meem', levelId: LEVEL_01_ID, arabicCharacter: 'م', romanName: 'Meem', displayOrder: 24, audioPath: '/qaidah-audio/level-01/meem.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Chhota gol sar aur neeche dandi', active: true },
  { id: 'l01_noon', levelId: LEVEL_01_ID, arabicCharacter: 'ن', romanName: 'Noon', displayOrder: 25, audioPath: '/qaidah-audio/level-01/noon.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Pyale ke beech mein 1 nuqta', active: true },
  { id: 'l01_waaw', levelId: LEVEL_01_ID, arabicCharacter: 'و', romanName: 'Waaw', displayOrder: 26, audioPath: '/qaidah-audio/level-01/waaw.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Gol sar aur neeche phislan', active: true },
  { id: 'l01_haa_end', levelId: LEVEL_01_ID, arabicCharacter: 'ه', romanName: 'Haa', displayOrder: 27, audioPath: '/qaidah-audio/level-01/haa-end.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Gol chashme wala Haa', active: true },
  { id: 'l01_yaa', levelId: LEVEL_01_ID, arabicCharacter: 'ي', romanName: 'Yaa', displayOrder: 28, audioPath: '/qaidah-audio/level-01/yaa.mp3', audioStatus: 'missing', audioVerified: false, visualHint: 'Neeche 2 nuqte', active: true }
];

export const DEFAULT_LEVEL_01_LESSONS: QaidahLesson[] = [
  {
    id: 'lesson_01_stage_1',
    levelId: LEVEL_01_ID,
    stageNumber: 1,
    title: 'Hurufe Tahajji Kya Hain?',
    lessonText:
      'Alif se Yaa tak ke Arabic huruf ko Hurufe Tahajji kahte hain. In huruf ko pehchanna Qurani padhai ka pehla qadam hai.',
    displayOrder: 1,
    active: true,
  },
  {
    id: 'lesson_01_stage_2',
    levelId: LEVEL_01_ID,
    stageNumber: 2,
    title: 'Ek-Ek Harf Seekhein (ا se ي tak)',
    lessonText:
      'Har Arabic harf ko ghaur se dekhein, uska naam yaad karein, aur jahan verified audio maujood ho wahan Suno dabakar sunne ki mashq karein.',
    displayOrder: 2,
    active: true,
  },
  {
    id: 'lesson_01_stage_3',
    levelId: LEVEL_01_ID,
    stageNumber: 3,
    title: 'Quick Revision – Apni Yaaddasht Check Karein',
    lessonText:
      'Ab seekhe hue huruf ko random tarteeb mein pehchanein. Har sahi jawab par aapko hausla-afzai aur points milenge.',
    displayOrder: 3,
    active: true,
  },
];

export const LEVEL_01_GAMES: GameConfig[] = [
  {
    id: 'harf_dekho',
    levelId: LEVEL_01_ID,
    title: 'Harf Dekho',
    subtitle: 'Visual Letter Recognition',
    instructions: 'Screen par dikhne wale Arabic harf ko dekh kar uska sahi Roman Urdu naam chunein.',
    questionCount: 10,
    active: true,
  },
  {
    id: 'audio_pehchano',
    levelId: LEVEL_01_ID,
    title: 'Audio Pehchano',
    subtitle: 'Listen & Identify Letter',
    instructions: 'Audio play karein, harf ka naam sunein aur 4 options mein se sahi Arabic harf chunein.',
    questionCount: 10,
    active: true,
  },
  {
    id: 'harf_matching',
    levelId: LEVEL_01_ID,
    title: 'Harf Matching',
    subtitle: 'Connect Letters & Names',
    instructions: 'Arabic huruf ko unke sahi Roman Urdu naamon se milayein (Drag & Drop ya Tap-to-Match).',
    questionCount: 6,
    active: true,
  },
  {
    id: 'missing_harf',
    levelId: LEVEL_01_ID,
    title: 'Missing Harf',
    subtitle: 'Complete Alphabet Sequence',
    instructions: 'Hurufe Tahajji ki tarteeb dekhein aur batayein ke khali jagah par kaunsa harf aayega.',
    questionCount: 10,
    active: true,
  },
  {
    id: 'harf_hunt',
    levelId: LEVEL_01_ID,
    title: 'Harf Hunt',
    subtitle: 'Find Target Letter in Grid',
    instructions: 'Upar diye gaye naam ke mutabiq grid mein se sahi Arabic harf dhoondh kar click karein.',
    questionCount: 10,
    active: true,
  },
];

/**
 * Reusable Question Bank (Editable via Admin Dashboard)
 */
export const DEFAULT_LEVEL_01_QUESTIONS: QaidahQuestion[] = [
  { id: 'q_01', gameId: 'harf_dekho', questionType: 'visual_mcq', questionText: 'Is Harf Ko Pehchano', targetLetterId: 'l01_alif', options: ['Alif', 'Baa', 'Taa', 'Saa'], correctAnswer: 'Alif', explanation: 'Alif ek seedhi khadi lakeer jaisa harf hai.', difficulty: 'easy', active: true },
  { id: 'q_02', gameId: 'harf_dekho', questionType: 'visual_mcq', questionText: 'Is Harf Ko Pehchano', targetLetterId: 'l01_baa', options: ['Alif', 'Baa', 'Taa', 'Noon'], correctAnswer: 'Baa', explanation: 'Baa ke neeche 1 nuqta hota hai.', difficulty: 'easy', active: true },
  { id: 'q_03', gameId: 'harf_dekho', questionType: 'visual_mcq', questionText: 'Is Harf Ko Pehchano', targetLetterId: 'l01_taa', options: ['Baa', 'Taa', 'Saa', 'Yaa'], correctAnswer: 'Taa', explanation: 'Taa ke upar 2 nuqte hote hain.', difficulty: 'easy', active: true },
  { id: 'q_04', gameId: 'harf_dekho', questionType: 'visual_mcq', questionText: 'Is Harf Ko Pehchano', targetLetterId: 'l01_saa', options: ['Taa', 'Saa', 'Sheen', 'Jeem'], correctAnswer: 'Saa', explanation: 'Saa ke upar 3 nuqte hote hain.', difficulty: 'easy', active: true },
  { id: 'q_05', gameId: 'harf_dekho', questionType: 'visual_mcq', questionText: 'Is Harf Ko Pehchano', targetLetterId: 'l01_jeem', options: ['Jeem', 'Haa', 'Khaa', 'Ain'], correctAnswer: 'Jeem', explanation: 'Jeem ke pet ke andar 1 nuqta hota hai.', difficulty: 'medium', active: true },
  { id: 'q_06', gameId: 'harf_dekho', questionType: 'visual_mcq', questionText: 'Is Harf Ko Pehchano', targetLetterId: 'l01_haa', options: ['Jeem', 'Haa', 'Khaa', 'Daal'], correctAnswer: 'Haa', explanation: 'Haa par koi nuqta nahi hota.', difficulty: 'medium', active: true },
  { id: 'q_07', gameId: 'harf_dekho', questionType: 'visual_mcq', questionText: 'Is Harf Ko Pehchano', targetLetterId: 'l01_khaa', options: ['Jeem', 'Haa', 'Khaa', 'Ghain'], correctAnswer: 'Khaa', explanation: 'Khaa ke upar 1 nuqta hota hai.', difficulty: 'medium', active: true },
  { id: 'q_08', gameId: 'harf_dekho', questionType: 'visual_mcq', questionText: 'Is Harf Ko Pehchano', targetLetterId: 'l01_daal', options: ['Daal', 'Zaal', 'Raa', 'Waaw'], correctAnswer: 'Daal', explanation: 'Daal bina nuqte ke hota hai.', difficulty: 'easy', active: true },
  { id: 'q_09', gameId: 'harf_dekho', questionType: 'visual_mcq', questionText: 'Is Harf Ko Pehchano', targetLetterId: 'l01_zaal', options: ['Daal', 'Zaal', 'Zaa', 'Noon'], correctAnswer: 'Zaal', explanation: 'Zaal ke upar 1 nuqta hota hai.', difficulty: 'medium', active: true },
  { id: 'q_10', gameId: 'harf_dekho', questionType: 'visual_mcq', questionText: 'Is Harf Ko Pehchano', targetLetterId: 'l01_seen', options: ['Seen', 'Sheen', 'Saad', 'Daad'], correctAnswer: 'Seen', explanation: 'Seen ke 3 dandane hote hain aur koi nuqta nahi hota.', difficulty: 'medium', active: true },
  { id: 'q_11', gameId: 'harf_dekho', questionType: 'visual_mcq', questionText: 'Is Harf Ko Pehchano', targetLetterId: 'l01_sheen', options: ['Seen', 'Sheen', 'Saa', 'Saad'], correctAnswer: 'Sheen', explanation: 'Sheen ke upar 3 nuqte hote hain.', difficulty: 'medium', active: true },
  { id: 'q_12', gameId: 'harf_dekho', questionType: 'visual_mcq', questionText: 'Is Harf Ko Pehchano', targetLetterId: 'l01_ain', options: ['Ain', 'Ghain', 'Haa', 'Kaaf'], correctAnswer: 'Ain', explanation: 'Ain par koi nuqta nahi hota.', difficulty: 'hard', active: true },
  { id: 'q_13', gameId: 'harf_dekho', questionType: 'visual_mcq', questionText: 'Is Harf Ko Pehchano', targetLetterId: 'l01_faa', options: ['Faa', 'Qaaf', 'Waaw', 'Meem'], correctAnswer: 'Faa', explanation: 'Faa ke upar 1 nuqta hota hai.', difficulty: 'hard', active: true },
  { id: 'q_14', gameId: 'harf_dekho', questionType: 'visual_mcq', questionText: 'Is Harf Ko Pehchano', targetLetterId: 'l01_qaaf', options: ['Faa', 'Qaaf', 'Kaaf', 'Noon'], correctAnswer: 'Qaaf', explanation: 'Qaaf ke upar 2 nuqte hote hain.', difficulty: 'hard', active: true },
  { id: 'q_15', gameId: 'harf_dekho', questionType: 'visual_mcq', questionText: 'Is Harf Ko Pehchano', targetLetterId: 'l01_yaa', options: ['Baa', 'Taa', 'Noon', 'Yaa'], correctAnswer: 'Yaa', explanation: 'Yaa ke neeche 2 nuqte hote hain.', difficulty: 'easy', active: true },
];
