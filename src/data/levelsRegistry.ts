import { LevelCurriculum } from '../types/qaidah';
import { LEVELS_02_TO_10 } from './levels02to10';
import { LEVELS_11_TO_20 } from './levels11to20';

export const LEVELS_02_TO_20: LevelCurriculum[] = [
  ...LEVELS_02_TO_10,
  ...LEVELS_11_TO_20,
];

export function getLevel02To20ByNumber(levelNumber: number): LevelCurriculum | undefined {
  return LEVELS_02_TO_20.find((l) => l.levelNumber === levelNumber);
}
