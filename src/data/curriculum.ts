import { LevelSummary } from '../types/qaidah';

export const COURSE_METADATA = {
  id: 'qurani-qaidah-50',
  title: 'QURANI QAIDAH – 50 LEVELS',
  subtitle: 'Learn Quranic Arabic Through Interactive Games',
  tagline: 'Dekho • Suno • Seekho • Khelo',
  totalLevels: 50,
};

const FOUNDATION_TITLES: Record<number, { title: string; takhti: number }> = {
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
};

function getTakhtiForLevel(levelNumber: number): { takhtiNumber: number; rangeLabel: string } {
  if (levelNumber <= 20) {
    const takhti = FOUNDATION_TITLES[levelNumber]?.takhti ?? 1;
    return { takhtiNumber: takhti, rangeLabel: 'Takhti 1–5 (Level 01–20)' };
  }
  if (levelNumber <= 30) {
    const takhti = 6 + Math.floor((levelNumber - 21) / 2);
    return { takhtiNumber: takhti, rangeLabel: 'Takhti 6–10 (Level 21–30)' };
  }
  if (levelNumber <= 40) {
    const takhti = 11 + Math.floor((levelNumber - 31) / 2);
    return { takhtiNumber: takhti, rangeLabel: 'Takhti 11–15 (Level 31–40)' };
  }
  const takhti = Math.min(19, 16 + Math.floor((levelNumber - 41) / 3));
  return { takhtiNumber: takhti, rangeLabel: 'Takhti 16–19 (Level 41–50)' };
}

/**
 * 50-Level Navigation Structure:
 * Levels 01–20 (Takhti 1–5) are part of the Foundation Course (unlocked progressively via 80% Final Test).
 * Levels 21–50 remain locked placeholders ("Coming Soon") without fabricated lessons.
 */
export const ALL_50_LEVELS: LevelSummary[] = Array.from({ length: 50 }, (_, idx) => {
  const num = idx + 1;
  const { takhtiNumber, rangeLabel } = getTakhtiForLevel(num);
  if (num <= 20) {
    return {
      id: `level-${String(num).padStart(2, '0')}`,
      levelNumber: num,
      title: FOUNDATION_TITLES[num].title,
      takhtiNumber,
      takhtiRangeLabel: rangeLabel,
      status: 'active',
      passingPercentage: 50,
    };
  }
  return {
    id: `level-${String(num).padStart(2, '0')}`,
    levelNumber: num,
    title: `Level ${String(num).padStart(2, '0')} – Coming Soon`,
    takhtiNumber,
    takhtiRangeLabel: rangeLabel,
    status: 'locked',
    passingPercentage: 50,
  };
});
