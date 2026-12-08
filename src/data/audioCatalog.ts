import { DEFAULT_LEVEL_01_LETTERS } from './level01';
import { LEVELS_02_TO_20 } from './levelsRegistry';

export interface AudioCatalogItem {
  itemKey: string;
  category: 'letter' | 'lesson' | 'word' | 'instruction' | 'question';
  levelNumber: number;
  arabicText: string;
  title: string;
  subtitle?: string;
}

export const LETTER_AUDIO_ITEMS: AudioCatalogItem[] = DEFAULT_LEVEL_01_LETTERS.map((l) => ({
  itemKey: l.id,
  category: 'letter',
  levelNumber: 1,
  arabicText: l.arabicCharacter,
  title: l.romanName,
  subtitle: `Harf #${l.displayOrder}`,
}));

export const LESSON_AUDIO_ITEMS: AudioCatalogItem[] = [
  { itemKey: 'lesson_01_intro', category: 'lesson', levelNumber: 1, arabicText: 'ا - ي', title: 'Hurufe Tahajji Intro', subtitle: 'Level 01' },
  { itemKey: 'lesson_harf_huruf', category: 'lesson', levelNumber: 2, arabicText: 'ب / ب ت', title: 'Harf aur Huruf', subtitle: 'Level 02' },
  { itemKey: 'lesson_hamza', category: 'lesson', levelNumber: 3, arabicText: 'ء / ا', title: 'Hamza vs Alif', subtitle: 'Level 03' },
  { itemKey: 'lesson_nuqta', category: 'lesson', levelNumber: 4, arabicText: 'ب ت ث', title: 'Nuqta Master', subtitle: 'Level 04' },
  { itemKey: 'lesson_saakin', category: 'lesson', levelNumber: 5, arabicText: 'بْ', title: 'Saakin (Jazm)', subtitle: 'Level 05' },
  { itemKey: 'lesson_mushaddad', category: 'lesson', levelNumber: 5, arabicText: 'بّ', title: 'Mushaddad (Tashdeed)', subtitle: 'Level 05' },
  { itemKey: 'lesson_mutaharrik', category: 'lesson', levelNumber: 5, arabicText: 'بَ', title: 'Mutaharrik', subtitle: 'Level 05' },
  { itemKey: 'lesson_mufrad', category: 'lesson', levelNumber: 6, arabicText: 'ق ك ل', title: 'Mufrad', subtitle: 'Level 06' },
  { itemKey: 'lesson_murakkabat', category: 'lesson', levelNumber: 7, arabicText: 'لا با', title: 'Murakkabat', subtitle: 'Level 07' },
  { itemKey: 'lesson_mufrad_murakkabat', category: 'lesson', levelNumber: 8, arabicText: 'ص / صم', title: 'Mufrad vs Murakkabat', subtitle: 'Level 08' },
  { itemKey: 'lesson_zabar', category: 'lesson', levelNumber: 9, arabicText: 'بَ', title: 'Zabar', subtitle: 'Level 09' },
  { itemKey: 'lesson_zer', category: 'lesson', levelNumber: 10, arabicText: 'بِ', title: 'Zer', subtitle: 'Level 10' },
  { itemKey: 'lesson_pesh', category: 'lesson', levelNumber: 11, arabicText: 'بُ', title: 'Pesh', subtitle: 'Level 11' },
  { itemKey: 'lesson_harkat_master', category: 'lesson', levelNumber: 12, arabicText: 'بَ بِ بُ', title: 'Harkat Master', subtitle: 'Level 12' },
  { itemKey: 'lesson_read_combine', category: 'lesson', levelNumber: 13, arabicText: 'بَ تَ ثَ', title: 'Read & Combine', subtitle: 'Level 13' },
  { itemKey: 'lesson_alif_maddah', category: 'lesson', levelNumber: 14, arabicText: 'بَا', title: 'Alif Maddah', subtitle: 'Level 14' },
  { itemKey: 'lesson_yaa_maddah', category: 'lesson', levelNumber: 15, arabicText: 'بِي', title: 'Yaa Maddah', subtitle: 'Level 15' },
  { itemKey: 'lesson_waaw_maddah', category: 'lesson', levelNumber: 16, arabicText: 'بُو', title: 'Waaw Maddah', subtitle: 'Level 16' },
  { itemKey: 'lesson_maddah_master', category: 'lesson', levelNumber: 17, arabicText: 'بَا بِي بُو', title: 'Maddah Master', subtitle: 'Level 17' },
  { itemKey: 'lesson_khadi_harkaat', category: 'lesson', levelNumber: 18, arabicText: 'بٰ بٖ بٗ', title: 'Khadi Harkaat', subtitle: 'Level 18' },
  { itemKey: 'lesson_huruf_e_leen', category: 'lesson', levelNumber: 19, arabicText: 'بَيْ بَوْ', title: 'Huruf-e-Leen', subtitle: 'Level 19' },
  { itemKey: 'lesson_grand_challenge', category: 'lesson', levelNumber: 20, arabicText: '١–٢٠', title: 'Grand Foundation Challenge', subtitle: 'Level 20' },
];

export const WORD_AUDIO_ITEMS: AudioCatalogItem[] = [
  ...LEVELS_02_TO_20.flatMap((lvl) =>
    lvl.examples.map((ex) => ({
      itemKey: ex.id,
      category: 'word' as const,
      levelNumber: lvl.levelNumber,
      arabicText: ex.arabic,
      title: ex.romanLabel,
      subtitle: `Level ${String(lvl.levelNumber).padStart(2, '0')} Example`,
    }))
  ),
  { itemKey: 'word_kataba', category: 'word', levelNumber: 13, arabicText: 'كَتَبَ', title: 'Ka-ta-ba', subtitle: 'Level 13 Reading' },
  { itemKey: 'word_alima', category: 'word', levelNumber: 13, arabicText: 'عَلِمَ', title: 'A-li-ma', subtitle: 'Level 13 Reading' },
];

export const INSTRUCTION_AUDIO_ITEMS: AudioCatalogItem[] = [
  { itemKey: 'shared_yeh_kya_hai', category: 'instruction', levelNumber: 0, arabicText: '♻️', title: 'Reusable: Yeh Harf Kya Hai? (Record Once, Link Anywhere)', subtitle: 'Shared Template' },
  { itemKey: 'shared_sahi_harf_chunein', category: 'instruction', levelNumber: 0, arabicText: '♻️', title: 'Reusable: Sahi Harf Chunein (Record Once, Link Anywhere)', subtitle: 'Shared Template' },
  { itemKey: 'shared_zabar_chunein', category: 'instruction', levelNumber: 0, arabicText: '♻️', title: 'Reusable: Zabar Wala Harf Chunein', subtitle: 'Shared Template' },
  { itemKey: 'shared_zer_chunein', category: 'instruction', levelNumber: 0, arabicText: '♻️', title: 'Reusable: Zer Wala Harf Chunein', subtitle: 'Shared Template' },
  { itemKey: 'shared_pesh_chunein', category: 'instruction', levelNumber: 0, arabicText: '♻️', title: 'Reusable: Pesh Wala Harf Chunein', subtitle: 'Shared Template' },
  { itemKey: 'shared_maddah_chunein', category: 'instruction', levelNumber: 0, arabicText: '♻️', title: 'Reusable: Maddah Wala Harf Chunein', subtitle: 'Shared Template' },
  { itemKey: 'shared_tashdeed_chunein', category: 'instruction', levelNumber: 0, arabicText: '♻️', title: 'Reusable: Tashdeed Wala Lafz Chunein', subtitle: 'Shared Template' },
  { itemKey: 'shared_nuqta_chunein', category: 'instruction', levelNumber: 0, arabicText: '♻️', title: 'Reusable: Nuqte Pehchanein', subtitle: 'Shared Template' },
  { itemKey: 'inst_harf_dekho', category: 'instruction', levelNumber: 1, arabicText: '👁️', title: 'Game 01 Instruction – Is Harf Ko Pehchano', subtitle: 'Level 01 • Game 01' },
  { itemKey: 'inst_audio_pehchano', category: 'instruction', levelNumber: 1, arabicText: '🔊', title: 'Game 02 Instruction – Audio Sunein aur Sahi Harf Chunein', subtitle: 'Level 01 • Game 02' },
  { itemKey: 'inst_harf_matching', category: 'instruction', levelNumber: 1, arabicText: '🔗', title: 'Game 03 Instruction – Arabic Harf ko Naam se Milayein', subtitle: 'Level 01 • Game 03' },
  { itemKey: 'inst_missing_harf', category: 'instruction', levelNumber: 1, arabicText: '❓', title: 'Game 04 Instruction – Kaunsa Harf Missing Hai?', subtitle: 'Level 01 • Game 04' },
  { itemKey: 'inst_harf_hunt', category: 'instruction', levelNumber: 1, arabicText: '🎯', title: 'Game 05 Instruction – Sahi Harf Dhoondhein', subtitle: 'Level 01 • Game 05' },
  { itemKey: 'inst_final_test_01', category: 'instruction', levelNumber: 1, arabicText: '🏆', title: 'Level 01 Final Challenge Instruction', subtitle: 'Level 01 • Final Test' },
  { itemKey: 'voice_alhamdulillah_next_game', category: 'instruction', levelNumber: 0, arabicText: '👆', title: 'Alhamdulillah! Stage Complete – Next Game par Click Karein', subtitle: 'All Games Result Screen' },
  { itemKey: 'voice_alhamdulillah_next_level', category: 'instruction', levelNumber: 0, arabicText: '🌟', title: 'MashaAllah! Level Complete – Next Level par Click Karein', subtitle: 'Final Test Result Screen' },
  { itemKey: 'voice_wrong_gentle', category: 'instruction', levelNumber: 0, arabicText: '💡', title: 'Koi Baat Nahi – Dobara Seekhenge', subtitle: 'Wrong Answer Gentle Voice' },
  { itemKey: 'voice_welcome_fullscreen', category: 'instruction', levelNumber: 0, arabicText: '📱', title: 'Welcome Voice – Is Website ko Full Screen Mein Chalayein', subtitle: 'Website Open / Welcome Screen' },
  { itemKey: 'voice_idle_reminder', category: 'instruction', levelNumber: 0, arabicText: '⏰', title: '1-Minute Idle Reminder – Pyaare Bacche Apna Game Aage Badhayein', subtitle: 'After 60s Inactivity in Game' },
  ...LEVELS_02_TO_20.flatMap((lvl) =>
    lvl.activities.map((act) => ({
      itemKey: `inst_${act.id}`,
      category: 'instruction' as const,
      levelNumber: lvl.levelNumber,
      arabicText: '🎮',
      title: `${act.title} – ${act.instructions}`,
      subtitle: `Level ${String(lvl.levelNumber).padStart(2, '0')} Instruction`,
    }))
  ),
];

export const QUESTION_AUDIO_ITEMS: AudioCatalogItem[] = [
  ...LEVELS_02_TO_20.flatMap((lvl) =>
    lvl.activities
      .filter((act) => act.mode !== 'matching')
      .flatMap((act) =>
        act.questions.map((q) => ({
          itemKey: q.id,
          category: 'question' as const,
          levelNumber: lvl.levelNumber,
          arabicText: q.arabicDisplay || '❓',
          title: q.prompt,
          subtitle: `Level ${String(lvl.levelNumber).padStart(2, '0')} • ${act.title}`,
        }))
      )
  ),
  ...LEVELS_02_TO_20.flatMap((lvl) =>
    lvl.finalTestQuestions.map((q) => ({
      itemKey: q.id,
      category: 'question' as const,
      levelNumber: lvl.levelNumber,
      arabicText: q.arabicDisplay || '🏆',
      title: q.prompt,
      subtitle: `Level ${String(lvl.levelNumber).padStart(2, '0')} • Final Test`,
    }))
  ),
];

export const ALL_AUDIO_CATALOG_ITEMS: AudioCatalogItem[] = [
  ...LETTER_AUDIO_ITEMS,
  ...LESSON_AUDIO_ITEMS,
  ...WORD_AUDIO_ITEMS,
  ...INSTRUCTION_AUDIO_ITEMS,
  ...QUESTION_AUDIO_ITEMS,
];
