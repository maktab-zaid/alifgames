export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  avatarUrl: string;
  highestLevel: number;
  stars: number;
  totalPoints: number;
  updatedAt: string;
  isMe: boolean;
}

export interface LeaderboardResponse {
  configured: boolean;
  entries: LeaderboardEntry[];
  myRank: number | null;
  myEntry: LeaderboardEntry | null;
  nextTarget: LeaderboardEntry | null;
  error?: string;
}

export async function fetchLeaderboard(): Promise<LeaderboardResponse> {
  try {
    const res = await fetch('/api/leaderboard', { credentials: 'include' });
    if (!res.ok) {
      return {
        configured: false,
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
      entries: [],
      myRank: null,
      myEntry: null,
      nextTarget: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function syncMyLeaderboardProgress(payload: {
  highestLevel: number;
  stars: number;
  totalPoints: number;
  displayName?: string;
}): Promise<boolean> {
  try {
    const res = await fetch('/api/leaderboard', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}
