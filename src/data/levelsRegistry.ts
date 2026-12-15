import { LearningMode, LevelCurriculum } from '../types/qaidah';
import { LEVELS_02_TO_10 } from './levels02to10';
import { LEVELS_11_TO_20 } from './levels11to20';
import { LEVEL_21_MASTERY } from './level21';
import { LEVELS_22_TO_50 } from './levels22to50';
import { adaptCurriculumForMode } from './modeCurriculumAdapter';

export const LEVELS_02_TO_50: LevelCurriculum[] = [
  ...LEVELS_02_TO_10,
  ...LEVELS_11_TO_20,
  LEVEL_21_MASTERY,
  ...LEVELS_22_TO_50,
];

// Backward-compatible alias
export const LEVELS_02_TO_20: LevelCurriculum[] = LEVELS_02_TO_50;

export function getLevel02To20ByNumber(
  levelNumber: number,
  mode: LearningMode = 'kids'
): LevelCurriculum | undefined {
  const base = LEVELS_02_TO_50.find((l) => l.levelNumber === levelNumber);
  if (!base) return undefined;
  return adaptCurriculumForMode(base, mode);
}
