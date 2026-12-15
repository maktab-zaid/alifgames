import { ComputedAchievement, ServerAchievementRecord } from '../data/achievements';
import { LearningMode } from '../types/qaidah';

export async function fetchAchievements(mode: LearningMode): Promise<ServerAchievementRecord[]> {
  try {
    const res = await fetch(`/api/achievements?mode=${encodeURIComponent(mode)}`, {
      credentials: 'include',
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { items?: ServerAchievementRecord[] };
    return Array.isArray(data.items) ? data.items : [];
  } catch {
    return [];
  }
}

export async function syncAchievements(
  mode: LearningMode,
  achievements: ComputedAchievement[]
): Promise<boolean> {
  try {
    const res = await fetch('/api/achievements', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'sync',
        mode,
        achievements: achievements.map((a) => ({
          achievementId: a.id,
          progressPct: a.progressPct,
          earned: a.earned,
          teacherRequired: a.teacherRequired,
        })),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function teacherVerifyAchievement(params: {
  userKey: string;
  mode: LearningMode;
  achievementId: string;
  verified: boolean;
  note?: string;
}): Promise<boolean> {
  try {
    const res = await fetch('/api/achievements', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'teacher_verify',
        ...params,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
