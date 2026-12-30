import { LearningMode } from '../types/qaidah';

export type AdventureTheme = 'jungle' | 'train' | 'desert' | 'road';

export const ADVENTURE_THEME_META: Record<
  AdventureTheme,
  { badge: string; label: string; obstacleLabel: string }
> = {
  jungle: { badge: '🌿 Jungle', label: 'Jungle', obstacleLabel: 'Jhaad (Bushes)' },
  train: { badge: '🚂 Train', label: 'Train Track', obstacleLabel: 'Train Barrier' },
  desert: { badge: '🏜️ Desert', label: 'Registan', obstacleLabel: 'Kaante (Thorns)' },
  road: { badge: '🛣️ Road', label: 'Road', obstacleLabel: 'Gaddhe (Potholes)' },
};

export interface AdventureCollectibleItem {
  id: string;
  arabic: string;
  label: string;
  audioKey?: string;
}

export interface AdventureLevelConfig {
  level: number;
  title: string;
  topic: string;
  theme: AdventureTheme;
  items: AdventureCollectibleItem[];
  distractors: AdventureCollectibleItem[];
}

/**
 * 14 Progressive Levels following the approved Qaidah Perfect curriculum:
 * - Levels 01–07: Complete 28-letter Huruf-e-Tahajji sequence (ا to ي)
 * - Levels 08–14: Harakat, Tanween, Khadi Harkaat, Jazm, Tashdeed, Maddah & Waqf signs
 */
export const HARF_ADVENTURE_LEVELS: AdventureLevelConfig[] = [
  {
    level: 1,
    title: 'Level 01: Alif – Saa',
    topic: 'ا ب ت ث',
    theme: 'jungle',
    items: [
      { id: 'l01_alif', arabic: 'ا', label: 'Alif', audioKey: 'l01_alif' },
      { id: 'l01_baa', arabic: 'ب', label: 'Baa', audioKey: 'l01_baa' },
      { id: 'l01_taa', arabic: 'ت', label: 'Taa', audioKey: 'l01_taa' },
      { id: 'l01_saa', arabic: 'ث', label: 'Saa', audioKey: 'l01_saa' },
    ],
    distractors: [
      { id: 'l01_noon', arabic: 'ن', label: 'Noon' },
      { id: 'l01_yaa', arabic: 'ي', label: 'Yaa' },
    ],
  },
  {
    level: 2,
    title: 'Level 02: Jeem – Daal',
    topic: 'ج ح خ د',
    theme: 'train',
    items: [
      { id: 'l01_jeem', arabic: 'ج', label: 'Jeem', audioKey: 'l01_jeem' },
      { id: 'l01_haa', arabic: 'ح', label: 'Haa', audioKey: 'l01_haa' },
      { id: 'l01_khaa', arabic: 'خ', label: 'Khaa', audioKey: 'l01_khaa' },
      { id: 'l01_daal', arabic: 'د', label: 'Daal', audioKey: 'l01_daal' },
    ],
    distractors: [
      { id: 'l01_zaal', arabic: 'ذ', label: 'Zaal' },
      { id: 'l01_baa', arabic: 'ب', label: 'Baa' },
    ],
  },
  {
    level: 3,
    title: 'Level 03: Zaal – Seen',
    topic: 'ذ ر ز س',
    theme: 'desert',
    items: [
      { id: 'l01_zaal', arabic: 'ذ', label: 'Zaal', audioKey: 'l01_zaal' },
      { id: 'l01_raa', arabic: 'ر', label: 'Raa', audioKey: 'l01_raa' },
      { id: 'l01_zaa', arabic: 'ز', label: 'Zaa', audioKey: 'l01_zaa' },
      { id: 'l01_seen', arabic: 'س', label: 'Seen', audioKey: 'l01_seen' },
    ],
    distractors: [
      { id: 'l01_daal', arabic: 'د', label: 'Daal' },
      { id: 'l01_sheen', arabic: 'ش', label: 'Sheen' },
    ],
  },
  {
    level: 4,
    title: 'Level 04: Sheen – Tua',
    topic: 'ش ص ض ط',
    theme: 'road',
    items: [
      { id: 'l01_sheen', arabic: 'ش', label: 'Sheen', audioKey: 'l01_sheen' },
      { id: 'l01_saad', arabic: 'ص', label: 'Saad', audioKey: 'l01_saad' },
      { id: 'l01_daad', arabic: 'ض', label: 'Daad', audioKey: 'l01_daad' },
      { id: 'l01_tua', arabic: 'ط', label: 'Tua', audioKey: 'l01_tua' },
    ],
    distractors: [
      { id: 'l01_seen', arabic: 'س', label: 'Seen' },
      { id: 'l01_zua', arabic: 'ظ', label: 'Zua' },
    ],
  },
  {
    level: 5,
    title: 'Level 05: Zua – Faa',
    topic: 'ظ ع غ ف',
    theme: 'jungle',
    items: [
      { id: 'l01_zua', arabic: 'ظ', label: 'Zua', audioKey: 'l01_zua' },
      { id: 'l01_ain', arabic: 'ع', label: 'Ain', audioKey: 'l01_ain' },
      { id: 'l01_ghain', arabic: 'غ', label: 'Ghain', audioKey: 'l01_ghain' },
      { id: 'l01_faa', arabic: 'ف', label: 'Faa', audioKey: 'l01_faa' },
    ],
    distractors: [
      { id: 'l01_tua', arabic: 'ط', label: 'Tua' },
      { id: 'l01_qaaf', arabic: 'ق', label: 'Qaaf' },
    ],
  },
  {
    level: 6,
    title: 'Level 06: Qaaf – Noon',
    topic: 'ق ك ل م ن',
    theme: 'train',
    items: [
      { id: 'l01_qaaf', arabic: 'ق', label: 'Qaaf', audioKey: 'l01_qaaf' },
      { id: 'l01_kaaf', arabic: 'ك', label: 'Kaaf', audioKey: 'l01_kaaf' },
      { id: 'l01_laam', arabic: 'ل', label: 'Laam', audioKey: 'l01_laam' },
      { id: 'l01_meem', arabic: 'م', label: 'Meem', audioKey: 'l01_meem' },
      { id: 'l01_noon', arabic: 'ن', label: 'Noon', audioKey: 'l01_noon' },
    ],
    distractors: [
      { id: 'l01_faa', arabic: 'ف', label: 'Faa' },
      { id: 'l01_baa', arabic: 'ب', label: 'Baa' },
    ],
  },
  {
    level: 7,
    title: 'Level 07: Waaw – Yaa',
    topic: 'و ه ي',
    theme: 'desert',
    items: [
      { id: 'l01_waaw', arabic: 'و', label: 'Waaw', audioKey: 'l01_waaw' },
      { id: 'l01_haa_end', arabic: 'ه', label: 'Haa', audioKey: 'l01_haa_end' },
      { id: 'l01_yaa', arabic: 'ي', label: 'Yaa', audioKey: 'l01_yaa' },
    ],
    distractors: [
      { id: 'l01_faa', arabic: 'ف', label: 'Faa' },
      { id: 'l01_taa', arabic: 'ت', label: 'Taa' },
    ],
  },
  {
    level: 8,
    title: 'Level 08: Zabar (Fatha)',
    topic: 'بَ تَ ثَ جَ',
    theme: 'road',
    items: [
      { id: 'har_zabar_ba', arabic: 'بَ', label: 'Ba Zabar' },
      { id: 'har_zabar_ta', arabic: 'تَ', label: 'Ta Zabar' },
      { id: 'har_zabar_sa', arabic: 'ثَ', label: 'Sa Zabar' },
      { id: 'har_zabar_ja', arabic: 'جَ', label: 'Ja Zabar' },
    ],
    distractors: [
      { id: 'har_zer_bi', arabic: 'بِ', label: 'Ba Zer' },
      { id: 'har_pesh_bu', arabic: 'بُ', label: 'Ba Pesh' },
    ],
  },
  {
    level: 9,
    title: 'Level 09: Zer (Kasra)',
    topic: 'بِ تِ ثِ جِ',
    theme: 'jungle',
    items: [
      { id: 'har_zer_bi', arabic: 'بِ', label: 'Ba Zer' },
      { id: 'har_zer_ti', arabic: 'تِ', label: 'Ta Zer' },
      { id: 'har_zer_si', arabic: 'ثِ', label: 'Sa Zer' },
      { id: 'har_zer_ji', arabic: 'جِ', label: 'Ja Zer' },
    ],
    distractors: [
      { id: 'har_zabar_ba', arabic: 'بَ', label: 'Ba Zabar' },
      { id: 'har_pesh_bu', arabic: 'بُ', label: 'Ba Pesh' },
    ],
  },
  {
    level: 10,
    title: 'Level 10: Pesh (Damma)',
    topic: 'بُ تُ ثُ جُ',
    theme: 'train',
    items: [
      { id: 'har_pesh_bu', arabic: 'بُ', label: 'Ba Pesh' },
      { id: 'har_pesh_tu', arabic: 'تُ', label: 'Ta Pesh' },
      { id: 'har_pesh_su', arabic: 'ثُ', label: 'Sa Pesh' },
      { id: 'har_pesh_ju', arabic: 'جُ', label: 'Ja Pesh' },
    ],
    distractors: [
      { id: 'har_zabar_ba', arabic: 'بَ', label: 'Ba Zabar' },
      { id: 'har_zer_bi', arabic: 'بِ', label: 'Ba Zer' },
    ],
  },
  {
    level: 11,
    title: 'Level 11: Tanween',
    topic: 'بً بٍ بٌ',
    theme: 'desert',
    items: [
      { id: 'tan_an', arabic: 'بً', label: 'Do Zabar' },
      { id: 'tan_in', arabic: 'بٍ', label: 'Do Zer' },
      { id: 'tan_un', arabic: 'بٌ', label: 'Do Pesh' },
    ],
    distractors: [
      { id: 'har_zabar_ba', arabic: 'بَ', label: 'Zabar' },
      { id: 'har_zer_bi', arabic: 'بِ', label: 'Zer' },
    ],
  },
  {
    level: 12,
    title: 'Level 12: Khadi Harkaat',
    topic: 'بٰ بٖ بٗ',
    theme: 'road',
    items: [
      { id: 'khadi_zabar', arabic: 'بٰ', label: 'Khada Zabar' },
      { id: 'khadi_zer', arabic: 'بٖ', label: 'Khadi Zer' },
      { id: 'ulta_pesh', arabic: 'بٗ', label: 'Ulta Pesh' },
    ],
    distractors: [
      { id: 'har_zabar_ba', arabic: 'بَ', label: 'Zabar' },
      { id: 'har_pesh_bu', arabic: 'بُ', label: 'Pesh' },
    ],
  },
  {
    level: 13,
    title: 'Level 13: Jazm & Tashdeed',
    topic: 'اَبْ اَبّ',
    theme: 'jungle',
    items: [
      { id: 'jazm_ab', arabic: 'اَبْ', label: 'Jazm (Sukun)' },
      { id: 'tash_abb', arabic: 'اَبّ', label: 'Tashdeed' },
      { id: 'jazm_am', arabic: 'اَمْ', label: 'Meem Saakin' },
    ],
    distractors: [
      { id: 'har_zabar_ba', arabic: 'بَ', label: 'Mutaharrik' },
    ],
  },
  {
    level: 14,
    title: 'Level 14: Maddah & Ayah Signs',
    topic: 'بَا بِي بُو ۝',
    theme: 'train',
    items: [
      { id: 'mad_alif', arabic: 'بَا', label: 'Alif Maddah' },
      { id: 'mad_yaa', arabic: 'بِي', label: 'Yaa Maddah' },
      { id: 'mad_waaw', arabic: 'بُو', label: 'Waaw Maddah' },
      { id: 'sign_ayah', arabic: '۝', label: 'Ayah Marker' },
    ],
    distractors: [
      { id: 'sign_waqf', arabic: 'ط', label: 'Waqf Sign' },
    ],
  },
];

export function getAdventureModeParams(mode: LearningMode) {
  if (mode === 'kids') {
    return {
      repsPerItem: 5,
      speedUnitsPerSec: 8.5,
      rowSpacing: 15,
      distractorChance: 0.55,
      powerUpChance: 0.28,
    };
  }
  if (mode === 'standard') {
    return {
      repsPerItem: 2,
      speedUnitsPerSec: 11.2,
      rowSpacing: 13.5,
      distractorChance: 0.8,
      powerUpChance: 0.22,
    };
  }
  return {
    repsPerItem: 1,
    speedUnitsPerSec: 13.8,
    rowSpacing: 12,
    distractorChance: 0.95,
    powerUpChance: 0.18,
  };
}
