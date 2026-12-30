import { LearningMode, StudentProgress } from '../types/qaidah';
import { getPreferenceCookie, setPreferenceCookie } from './storageService';

export interface LeaderboardEntry {
  rank: number;
  mode: LearningMode;
  displayName: string;
  avatarUrl: string;
  highestLevel: number;
  stars: number;
  totalPoints: number;
  levelsCompleted: number;
  completionPct: number;
  updatedAt: string;
  isMe: boolean;
}

export interface LeaderboardResponse {
  configured: boolean;
  mode: LearningMode;
  entries: LeaderboardEntry[];
  myRank: number | null;
  myEntry: LeaderboardEntry | null;
  nextTarget: LeaderboardEntry | null;
  error?: string;
}

export function getOrCreateVisitorId(): string {
  try {
    let vid = getPreferenceCookie('qq_visitor_id') || localStorage.getItem('qq_visitor_id');
    if (!vid) {
      vid = `v_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    }
    localStorage.setItem('qq_visitor_id', vid);
    setPreferenceCookie('qq_visitor_id', vid);
    return vid;
  } catch {
    return '';
  }
}

export async function fetchLeaderboard(mode: LearningMode = 'kids'): Promise<LeaderboardResponse> {
  try {
    const guestId = getOrCreateVisitorId();
    const qs = new URLSearchParams({ mode, _t: String(Date.now()) });
    if (guestId) qs.set('guestId', guestId);
    const res = await fetch(`/api/leaderboard?${qs.toString()}`, {
      credentials: 'include',
      cache: 'no-store',
    });
    if (!res.ok) {
      return {
        configured: false,
        mode,
        entries: [],
        myRank: null,
        myEntry: null,
        nextTarget: null,
        error: `HTTP ${res.status}`,
      };
    }
    return (await res.json()) as LeaderboardResponse;
  } catch (err) {
    return {
      configured: false,
      mode,
      entries: [],
      myRank: null,
      myEntry: null,
      nextTarget: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function syncMyLeaderboardProgress(payload: {
  mode: LearningMode;
  highestLevel: number;
  stars: number;
  totalPoints: number;
  levelsCompleted?: number;
  displayName?: string;
  avatarUrl?: string;
  hasActivity?: boolean;
}): Promise<boolean> {
  try {
    const guestId = getOrCreateVisitorId();
    const res = await fetch('/api/leaderboard', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, guestId }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchServerModeProgress(
  mode: LearningMode
): Promise<StudentProgress | null> {
  try {
    const res = await fetch(`/api/progress?mode=${encodeURIComponent(mode)}`, {
      credentials: 'include',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      authenticated?: boolean;
      progress?: StudentProgress | null;
    };
    return data.authenticated && data.progress ? data.progress : null;
  } catch {
    return null;
  }
}

export async function syncServerModeProgress(payload: {
  mode: LearningMode;
  highestLevel: number;
  stars: number;
  totalPoints: number;
  levelsCompleted: number;
  progress: StudentProgress;
  attempt?: {
    levelNumber: number;
    activityId: string;
    isFinalTest?: boolean;
    correctCount: number;
    totalCount: number;
    starsEarned?: number;
    pointsEarned?: number;
    timeTakenMs?: number;
  };
}): Promise<boolean> {
  try {
    const guestId = getOrCreateVisitorId();
    const res = await fetch('/api/progress', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: payload.mode,
        highestLevel: payload.highestLevel,
        stars: payload.stars,
        totalPoints: payload.totalPoints,
        levelsCompleted: payload.levelsCompleted,
        progressJson: payload.progress,
        attempt: payload.attempt,
        guestId,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function trackVisitorPageView(path: string): void {
  try {
    const vid = getOrCreateVisitorId();
    if (!vid) return;
    void fetch('/api/analytics/visit', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId: vid, path }),
    });
  } catch {
    // ignore
  }
}
