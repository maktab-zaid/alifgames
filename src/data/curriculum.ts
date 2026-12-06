import { LevelSummary } from '../types/qaidah';

export const COURSE_METADATA = {
  id: 'qurani-qaidah-50',
  title: 'QURANI QAIDAH – 50 LEVELS',
  subtitle: 'Learn Quranic Arabic Through Interactive Games',
  tagline: 'Dekho • Suno • Seekho • Khelo',
  totalLevels: 50,
};

function getTakhtiForLevel(levelNumber: number): { takhtiNumber: number; rangeLabel: string } {
  if (levelNumber <= 20) {
    const takhti = Math.min(5, Math.ceil(levelNumber / 4));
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
 * Only Level 01 (Alif Explorer) is active.
 * Levels 02–50 remain locked placeholders without fabricated lessons.
 */
export const ALL_50_LEVELS: LevelSummary[] = Array.from({ length: 50 }, (_, idx) => {
  const num = idx + 1;
  const { takhtiNumber, rangeLabel } = getTakhtiForLevel(num);
  if (num === 1) {
    return {
      id: 'level-01',
      levelNumber: 1,
      title: 'Alif Explorer – Hurufe Tahajji',
      takhtiNumber: 1,
      takhtiRangeLabel: rangeLabel,
      status: 'active',
      passingPercentage: 80,
    };
  }
  return {
    id: `level-${String(num).padStart(2, '0')}`,
    levelNumber: num,
    title: `Level ${String(num).padStart(2, '0')} – Coming Soon`,
    takhtiNumber,
    takhtiRangeLabel: rangeLabel,
    status: 'locked',
    passingPercentage: 80,
  };
});
