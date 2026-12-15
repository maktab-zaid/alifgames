import { LevelSummary } from '../types/qaidah';

export const COURSE_METADATA = {
  id: 'qurani-qaidah-50',
  title: 'QURANI QAIDAH – 50 LEVELS',
  subtitle: 'Learn Quranic Arabic Through Interactive Games',
  tagline: 'Dekho • Suno • Seekho • Khelo',
  totalLevels: 50,
};

const LEVEL_TITLES: Record<number, { title: string; takhti: number }> = {
  1: { title: 'Alif Explorer – Hurufe Tahajji', takhti: 1 },
  2: { title: 'Harf Aur Huruf', takhti: 1 },
  3: { title: 'Hamza vs Alif', takhti: 1 },
  4: { title: 'Nuqta Master', takhti: 1 },
  5: { title: 'Saakin, Mushaddad & Mutaharrik', takhti: 1 },
  6: { title: 'Mufrad World', takhti: 2 },
  7: { title: 'Murakkabat Builder', takhti: 2 },
  8: { title: 'Mufrad vs Murakkabat', takhti: 2 },
  9: { title: 'Zabar Champion', takhti: 3 },
  10: { title: 'Zer Champion', takhti: 3 },
  11: { title: 'Pesh Champion', takhti: 3 },
  12: { title: 'Harkat Master', takhti: 3 },
  13: { title: 'Read and Combine', takhti: 3 },
  14: { title: 'Alif Maddah', takhti: 4 },
  15: { title: 'Yaa Maddah', takhti: 4 },
  16: { title: 'Waaw Maddah', takhti: 4 },
  17: { title: 'Maddah Master', takhti: 4 },
  18: { title: 'Khadi Harkaat Master', takhti: 4 },
  19: { title: 'Huruf-e-Leen Master', takhti: 5 },
  20: { title: 'Grand Foundation Challenge', takhti: 5 },
  // Level 21 is Takhti 1–5 Master Revision Template
  21: { title: 'Takhti 1–5 Mastery Revision', takhti: 5 },
  // Takhti 6–10 (Levels 22–30)
  22: { title: 'Tanvin – Do Zabar, Do Zer, Do Pesh', takhti: 6 },
  23: { title: 'Tanvin Reading Practice', takhti: 6 },
  24: { title: 'Tanvin wa Noon Sakin', takhti: 7 },
  25: { title: 'Noon Sakin Joining Rule', takhti: 7 },
  26: { title: 'Izhaar – Huroofe Halqi (6)', takhti: 8 },
  27: { title: 'Izhaar Practice & Examples', takhti: 8 },
  28: { title: 'Ikhfa – Huroofe Ikhfa (15)', takhti: 9 },
  29: { title: 'Ikhfa Ghunna Practice', takhti: 9 },
  30: { title: 'Sukun & Qalqala (5 Letters)', takhti: 10 },
  // Takhti 11–15 (Levels 31–40)
  31: { title: 'Tashdeed – Double Letter Power', takhti: 11 },
  32: { title: 'Noon & Meem Mushaddad (Ghunna)', takhti: 11 },
  33: { title: 'Raa Sakina – Pur & Bareek', takhti: 12 },
  34: { title: 'Raa Mutaharrik & Mushaddad', takhti: 12 },
  35: { title: 'Huroofe Qamri (14)', takhti: 13 },
  36: { title: 'Huroofe Shamsi (14)', takhti: 13 },
  37: { title: 'Lafz-e-Allah – Pur & Bareek', takhti: 14 },
  38: { title: 'Waqf – Aayat & Stopping Rules', takhti: 15 },
  39: { title: 'Waqf on Gol Taa & Do Zabar', takhti: 15 },
  40: { title: 'Takhti 11–15 Mega Revision', takhti: 15 },
  // Takhti 16–19 (Levels 41–50)
  41: { title: 'Madde Muttasil (3 Alif)', takhti: 16 },
  42: { title: 'Madde Munfasil (2 Alif)', takhti: 16 },
  43: { title: 'Madde Laazim (5 Alif)', takhti: 16 },
  44: { title: 'Meem Sakin – Izhaar-e-Shafwi', takhti: 17 },
  45: { title: 'Meem Sakin – Ikhfa & Idghaam Shafwi', takhti: 17 },
  46: { title: 'Iqlaab – Noon to Meem Rule', takhti: 18 },
  47: { title: 'Idghaam Yarmalun – Overview', takhti: 19 },
  48: { title: 'Idghaam Bila Ghunna (Raa & Laam)', takhti: 19 },
  49: { title: 'Idghaam Ma’al Ghunna (Yaa, Noon, Meem, Waaw)', takhti: 19 },
  50: { title: 'Grand Khatm-e-Qaidah Final Mastery', takhti: 19 },
};

function getTakhtiRangeLabel(levelNumber: number): string {
  if (levelNumber <= 21) return 'Takhti 1–5 (Level 01–21)';
  if (levelNumber <= 30) return 'Takhti 6–10 (Level 22–30)';
  if (levelNumber <= 40) return 'Takhti 11–15 (Level 31–40)';
  return 'Takhti 16–19 (Level 41–50)';
}

export const ALL_50_LEVELS: LevelSummary[] = Array.from({ length: 50 }, (_, idx) => {
  const num = idx + 1;
  const info = LEVEL_TITLES[num] || { title: `Level ${String(num).padStart(2, '0')}`, takhti: 19 };
  return {
    id: `level-${String(num).padStart(2, '0')}`,
    levelNumber: num,
    title: info.title,
    takhtiNumber: info.takhti,
    takhtiRangeLabel: getTakhtiRangeLabel(num),
    status: 'active',
    passingPercentage: 80,
  };
});
