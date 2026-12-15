import { LearningMode, StudentProgress } from '../types/qaidah';

export interface AchievementDefinition {
  id: string;
  title: string;
  badge: string;
  description: string;
  requirementLabel: string;
  teacherRequired: boolean;
}

export interface ComputedAchievement extends AchievementDefinition {
  progressPct: number;
  earned: boolean;
  earnedAt: string | null;
  teacherVerified: boolean;
  teacherNote?: string;
}

export interface ServerAchievementRecord {
  achievementId: string;
  progressPct: number;
  earnedAt: string | null;
  teacherVerified: boolean;
  verifiedBy?: string;
  teacherNote?: string;
}

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {
    id: 'letter_explorer',
    title: 'Letter Explorer',
    badge: '🌱',
    description: 'Hurufe Tahajji (Alif se Yaa) ki buniyadi padhai mukammal ki.',
    requirementLabel: 'Level 01 Stages 1–2 Complete',
    teacherRequired: false,
  },
  {
    id: 'huruf_tahajji_complete',
    title: 'Huruf-e-Tahajji Complete',
    badge: '📖',
    description: 'Level 01 Final Test 80%+ score ke saath pass kiya.',
    requirementLabel: 'Level 01 Final Test ≥ 80%',
    teacherRequired: false,
  },
  {
    id: 'mufrad_murakkabat_builder',
    title: 'Mufrad & Murakkabat Builder',
    badge: '🧩',
    description: 'Alag aur mile hue huruf (Takhti 2) ki pehchan mukammal ki.',
    requirementLabel: 'Levels 06–08 Pass (≥ 80%)',
    teacherRequired: false,
  },
  {
    id: 'harakat_learner',
    title: 'Harakat Learner',
    badge: '✨',
    description: 'Zabar, Zer, Pesh aur mila kar padhne ke qawaid pass kiye.',
    requirementLabel: 'Levels 09–13 Pass (≥ 80%)',
    teacherRequired: false,
  },
  {
    id: 'maddah_learner',
    title: 'Maddah Learner',
    badge: '📏',
    description: 'Alif, Yaa, Waaw Maddah aur Khadi Harkaat mukammal kiye.',
    requirementLabel: 'Levels 14–18 Pass (≥ 80%)',
    teacherRequired: false,
  },
  {
    id: 'huruf_leen_learner',
    title: 'Huruf-e-Leen Learner',
    badge: '🌿',
    description: 'Yaaye Leen aur Waawe Leen ki narm aawaz ka test pass kiya.',
    requirementLabel: 'Level 19 Pass (≥ 80%)',
    teacherRequired: false,
  },
  {
    id: 'foundation_achievement',
    title: 'Foundation Achievement',
    badge: '🏆',
    description: 'Takhti 1–5 (Levels 01–20) poora Foundation Course pass kiya.',
    requirementLabel: 'Levels 01–20 Pass (≥ 80%)',
    teacherRequired: false,
  },
  {
    id: 'takhti_6_10_complete',
    title: 'Takhti 6–10 Completion',
    badge: '📘',
    description: 'Tanvin, Noon Sakin, Izhaar, Ikhfa aur Qalqala mukammal kiye.',
    requirementLabel: 'Levels 22–30 Pass (≥ 80%)',
    teacherRequired: false,
  },
  {
    id: 'takhti_11_15_complete',
    title: 'Takhti 11–15 Completion',
    badge: '🕌',
    description: 'Tashdeed, Raa, Qamri/Shamsi, Lafz-e-Allah aur Waqf pass kiye.',
    requirementLabel: 'Levels 31–40 Pass (≥ 80%)',
    teacherRequired: false,
  },
  {
    id: 'consistent_practice',
    title: 'Consistent Practice',
    badge: '🔥',
    description: 'Kam az kam 10 interactive games / tests mukammal kiye.',
    requirementLabel: '10+ Completed Activities',
    teacherRequired: false,
  },
  {
    id: 'mode_completion',
    title: 'Mode Completion (Level 50)',
    badge: '🎓',
    description: 'Is Learning Mode ke sabhi 50 Levels (Takhti 1–19) mukammal kiye.',
    requirementLabel: 'Levels 01–50 Pass (≥ 80%)',
    teacherRequired: false,
  },
  {
    id: 'reading_practice_started',
    title: 'Reading Practice Started',
    badge: '📖',
    description: 'Pehla reading lesson shuru kiya aur Arabic huruf ki mashq ki.',
    requirementLabel: 'Level 01 Stage 1 Complete',
    teacherRequired: false,
  },
  {
    id: 'reading_practice_completed',
    title: 'Reading Practice Completed',
    badge: '📚',
    description: 'Foundation Levels 01–20 ke saare lessons aur tests mukammal kiye.',
    requirementLabel: 'Levels 01–20 Complete (≥ 80%)',
    teacherRequired: false,
  },
  {
    id: 'reading_practice_verified',
    title: 'Reading Practice Verified',
    badge: '🎙️',
    description: 'Ustad / Admin ke saamne sahih Makharij aur padhai ki tasdeeq.',
    requirementLabel: 'Teacher Verification Required',
    teacherRequired: true,
  },
  {
    id: 'advanced_reading_achievement',
    title: 'Advanced Reading Achievement',
    badge: '👑',
    description: 'Advanced Mode Levels 41–50 pass + Ustad ki practical tasdeeq.',
    requirementLabel: 'Advanced L41–50 + Teacher Verified',
    teacherRequired: true,
  },
];

function isLvlPassed(progress: StudentProgress, lvlNum: number): boolean {
  if (lvlNum === 1) return Boolean(progress.finalTestResult?.passed);
  const id = `level-${String(lvlNum).padStart(2, '0')}`;
  return Boolean(progress.levelsProgress?.[id]?.finalTestResult?.passed);
}

function rangePct(progress: StudentProgress, start: number, end: number): number {
  const total = end - start + 1;
  let done = 0;
  for (let n = start; n <= end; n++) {
    if (isLvlPassed(progress, n)) done++;
  }
  return Math.round((done / total) * 100);
}

export function computeAchievements(
  progress: StudentProgress,
  mode: LearningMode,
  serverRecords: ServerAchievementRecord[] = []
): ComputedAchievement[] {
  const srvMap = new Map(serverRecords.map((r) => [r.achievementId, r]));

  const l01GamesCount = Object.keys(progress.gamesCompleted || {}).length;
  const genericGamesCount = Object.values(progress.levelsProgress || {}).reduce(
    (sum, entry) => sum + Object.keys(entry?.gamesCompleted || {}).length,
    0
  );
  const totalCompletedActivities = l01GamesCount + genericGamesCount;

  return ACHIEVEMENT_DEFINITIONS.map((def) => {
    const srv = srvMap.get(def.id);
    let pct = 0;

    switch (def.id) {
      case 'letter_explorer': {
        const stages = progress.lessonsCompleted.filter((s) => s === 1 || s === 2).length;
        pct = Math.min(100, Math.round((stages / 2) * 100));
        break;
      }
      case 'huruf_tahajji_complete':
        pct = isLvlPassed(progress, 1) ? 100 : Math.min(90, progress.finalTestResult?.scorePercentage || 0);
        break;
      case 'mufrad_murakkabat_builder':
        pct = rangePct(progress, 6, 8);
        break;
      case 'harakat_learner':
        pct = rangePct(progress, 9, 13);
        break;
      case 'maddah_learner':
        pct = rangePct(progress, 14, 18);
        break;
      case 'huruf_leen_learner':
        pct = isLvlPassed(progress, 19) ? 100 : 0;
        break;
      case 'foundation_achievement':
        pct = rangePct(progress, 1, 20);
        break;
      case 'takhti_6_10_complete':
        pct = rangePct(progress, 22, 30);
        break;
      case 'takhti_11_15_complete':
        pct = rangePct(progress, 31, 40);
        break;
      case 'consistent_practice':
        pct = Math.min(100, Math.round((totalCompletedActivities / 10) * 100));
        break;
      case 'mode_completion':
        pct = rangePct(progress, 1, 50);
        break;
      case 'reading_practice_started':
        pct = progress.lessonsCompleted.includes(1) ? 100 : 0;
        break;
      case 'reading_practice_completed':
        pct = rangePct(progress, 1, 20);
        break;
      case 'reading_practice_verified':
        pct = srv?.teacherVerified ? 100 : Math.min(80, rangePct(progress, 1, 20));
        break;
      case 'advanced_reading_achievement':
        pct =
          mode === 'advanced' && srv?.teacherVerified
            ? 100
            : mode === 'advanced'
            ? Math.min(80, rangePct(progress, 41, 50))
            : 0;
        break;
    }

    const teacherVerified = Boolean(srv?.teacherVerified);
    const earned = def.teacherRequired ? teacherVerified : pct >= 100;
    const earnedAt = earned ? srv?.earnedAt || progress.lastActivityAt : null;

    return {
      ...def,
      progressPct: Math.max(pct, srv?.progressPct || 0),
      earned,
      earnedAt,
      teacherVerified,
      teacherNote: srv?.teacherNote || '',
    };
  });
}
