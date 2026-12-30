import {
  AccessibilitySettings,
  GameResultPayload,
  LearningMode,
  QaidahLesson,
  QaidahLetter,
  QaidahQuestion,
  StudentProgress,
  UserProfile,
} from '../types/qaidah';
import {
  DEFAULT_LEVEL_01_LESSONS,
  DEFAULT_LEVEL_01_LETTERS,
  DEFAULT_LEVEL_01_QUESTIONS,
  LEVEL_01_ID,
} from '../data/level01';

const KEYS = {
  CURRENT_USER: 'qq_current_user',
  USERS_MAP: 'qq_demo_users',
  PROGRESS_PREFIX: 'qq_progress_',
  LETTERS: 'qq_admin_letters_l01',
  LESSONS: 'qq_admin_lessons_l01',
  QUESTIONS: 'qq_admin_questions_l01',
  LEVEL_RULES_OVERRIDES: 'qq_admin_level_rules',
  A11Y: 'qq_accessibility',
  ACTIVE_MODE: 'qq_active_learning_mode',
  GUEST_DISPLAY_NAME: 'qq_guest_display_name_v1',
  GUEST_AVATAR_URL: 'qq_guest_avatar_v1',
};

export function getGuestDisplayName(): string {
  try {
    const saved = localStorage.getItem(KEYS.GUEST_DISPLAY_NAME)?.trim();
    return saved && saved.length > 0 ? saved : 'Guest Explorer';
  } catch {
    return 'Guest Explorer';
  }
}

export function setGuestDisplayName(name: string): string {
  const cleaned = name.replace(/\s+/g, ' ').trim().slice(0, 28) || 'Guest Explorer';
  try {
    localStorage.setItem(KEYS.GUEST_DISPLAY_NAME, cleaned);
    window.dispatchEvent(new CustomEvent('qq_guest_name_changed', { detail: cleaned }));
  } catch {
    // ignore
  }
  return cleaned;
}

export function getGuestAvatarUrl(): string {
  try {
    return localStorage.getItem(KEYS.GUEST_AVATAR_URL) || '';
  } catch {
    return '';
  }
}

export function setGuestAvatarUrl(url: string): string {
  const cleaned = (url || '').trim();
  try {
    if (cleaned) {
      localStorage.setItem(KEYS.GUEST_AVATAR_URL, cleaned);
    } else {
      localStorage.removeItem(KEYS.GUEST_AVATAR_URL);
    }
    window.dispatchEvent(new CustomEvent('qq_guest_name_changed', { detail: cleaned }));
  } catch {
    // ignore
  }
  return cleaned;
}

export const FINAL_TEST_PASS_PERCENT = 80;

export function setPreferenceCookie(name: string, value: string, days = 365): void {
  try {
    const maxAge = days * 24 * 60 * 60;
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
  } catch {
    // ignore
  }
}

export function getPreferenceCookie(name: string): string | null {
  try {
    const prefix = `${encodeURIComponent(name)}=`;
    for (const part of document.cookie.split(';')) {
      const trimmed = part.trim();
      if (trimmed.startsWith(prefix)) {
        return decodeURIComponent(trimmed.slice(prefix.length));
      }
    }
  } catch {
    // ignore
  }
  return null;
}

export function getActiveLearningMode(): LearningMode {
  try {
    const cookieVal = getPreferenceCookie(KEYS.ACTIVE_MODE);
    if (cookieVal === 'kids' || cookieVal === 'standard' || cookieVal === 'advanced') return cookieVal;
    const raw = localStorage.getItem(KEYS.ACTIVE_MODE);
    if (raw === 'kids' || raw === 'standard' || raw === 'advanced') return raw;
  } catch {
    // ignore
  }
  return 'kids';
}

export function saveActiveLearningMode(mode: LearningMode): void {
  try {
    localStorage.setItem(KEYS.ACTIVE_MODE, mode);
    setPreferenceCookie(KEYS.ACTIVE_MODE, mode);
  } catch {
    // ignore
  }
}

// Server-side Google OAuth session check (never stores admin secrets in frontend)
export async function fetchServerAuthSession(): Promise<{
  authenticated: boolean;
  oauthConfigured: boolean;
  user: UserProfile | null;
}> {
  try {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    if (!res.ok) return { authenticated: false, oauthConfigured: false, user: null };
    const data = (await res.json()) as {
      authenticated: boolean;
      oauthConfigured: boolean;
      user: { email: string; name: string; role: 'admin' | 'student' } | null;
    };
    if (data.authenticated && data.user) {
      const profile: UserProfile = {
        id: `google_${data.user.email.toLowerCase()}`,
        role: data.user.role,
        fullName: data.user.name || 'Student',
        contact: data.user.email,
        learningMode: 'standard',
        preferredLanguage: 'Roman Urdu',
        isDemoAccount: false,
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(profile));
      return { authenticated: true, oauthConfigured: data.oauthConfigured, user: profile };
    }
    return { authenticated: false, oauthConfigured: data.oauthConfigured, user: null };
  } catch {
    return { authenticated: false, oauthConfigured: false, user: null };
  }
}

export async function logoutServerAndLocal(): Promise<void> {
  localStorage.removeItem(KEYS.CURRENT_USER);
  try {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
  } catch {
    // ignore
  }
}

export function getAccessibilitySettings(): AccessibilitySettings {
  try {
    const raw = localStorage.getItem(KEYS.A11Y);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {
    arabicScale: 1,
    volume: 0.85,
    muted: false,
    highContrast: false,
    reducedMotion: false,
  };
}

export function saveAccessibilitySettings(settings: AccessibilitySettings): void {
  localStorage.setItem(KEYS.A11Y, JSON.stringify(settings));
}

export function getCurrentUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(KEYS.CURRENT_USER);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function logoutUser(): void {
  localStorage.removeItem(KEYS.CURRENT_USER);
}

export function registerDemoStudent(params: {
  fullName: string;
  contact: string;
  learningMode: LearningMode;
  preferredLanguage: 'Roman Urdu' | 'English' | 'Urdu';
}): UserProfile {
  const usersMap = getAllUsersMap();
  const id = `stu_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const profile: UserProfile = {
    id,
    role: 'student',
    fullName: params.fullName.trim() || 'Student',
    contact: params.contact.trim() || 'student-session',
    learningMode: params.learningMode,
    preferredLanguage: params.preferredLanguage,
    isDemoAccount: false,
    createdAt: new Date().toISOString(),
  };
  usersMap[id] = profile;
  localStorage.setItem(KEYS.USERS_MAP, JSON.stringify(usersMap));
  localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(profile));
  return profile;
}

export function loginDemoStudent(contactOrName: string): UserProfile | null {
  const usersMap = getAllUsersMap();
  const query = contactOrName.trim().toLowerCase();
  const found = Object.values(usersMap).find(
    (u) =>
      u.role === 'student' &&
      (u.contact.toLowerCase() === query || u.fullName.toLowerCase() === query)
  );
  if (found) {
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(found));
    return found;
  }
  return null;
}

// Legacy demo admin passcode login removed — Admin authentication is Google OAuth only.

export function updateUserLearningMode(mode: LearningMode): UserProfile | null {
  const user = getCurrentUser();
  if (!user) return null;
  const updated = { ...user, learningMode: mode };
  localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(updated));
  if (user.role === 'student') {
    const map = getAllUsersMap();
    map[user.id] = updated;
    localStorage.setItem(KEYS.USERS_MAP, JSON.stringify(map));
  }
  return updated;
}

export function getAllUsersMap(): Record<string, UserProfile> {
  try {
    const raw = localStorage.getItem(KEYS.USERS_MAP);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getStudentProgress(
  studentId: string,
  mode: LearningMode = getActiveLearningMode()
): StudentProgress {
  const modeKey = `${KEYS.PROGRESS_PREFIX}${studentId}_${mode}`;
  try {
    let raw = localStorage.getItem(modeKey);
    // Safe one-time migration of legacy Kids progress without losing any student data
    if (!raw && mode === 'kids') {
      const legacyRaw = localStorage.getItem(KEYS.PROGRESS_PREFIX + studentId);
      if (legacyRaw) {
        localStorage.setItem(modeKey, legacyRaw);
        raw = legacyRaw;
      }
    }
    if (raw) {
      const parsed = JSON.parse(raw) as StudentProgress;
      // Enforce 80% passing on new records while preserving legacy already-passed (50%+) levels
      if (parsed.finalTestResult) {
        parsed.finalTestResult.passed =
          Boolean(parsed.finalTestResult.passed) ||
          parsed.finalTestResult.scorePercentage >= FINAL_TEST_PASS_PERCENT;
      }
      if (parsed.levelsProgress) {
        for (const key of Object.keys(parsed.levelsProgress)) {
          const entry = parsed.levelsProgress[key];
          if (entry?.finalTestResult) {
            entry.finalTestResult.passed =
              Boolean(entry.finalTestResult.passed) ||
              entry.finalTestResult.scorePercentage >= FINAL_TEST_PASS_PERCENT;
          }
        }
      }
      return parsed;
    }
  } catch {
    // ignore
  }
  return {
    studentId,
    levelId: LEVEL_01_ID,
    lessonsCompleted: [],
    gamesCompleted: {},
    totalPoints: 0,
    stars: 0,
    completionStatus: 'not_started',
    submittedSessionKeys: [],
    lastActivityAt: new Date().toISOString(),
  };
}

export function saveStudentProgress(
  progress: StudentProgress,
  mode: LearningMode = getActiveLearningMode()
): void {
  progress.lastActivityAt = new Date().toISOString();
  localStorage.setItem(`${KEYS.PROGRESS_PREFIX}${progress.studentId}_${mode}`, JSON.stringify(progress));
}

export function markLessonStageComplete(
  studentId: string,
  stageNumber: number,
  mode: LearningMode = getActiveLearningMode()
): StudentProgress {
  const progress = getStudentProgress(studentId, mode);
  if (!progress.lessonsCompleted.includes(stageNumber)) {
    progress.lessonsCompleted = [...progress.lessonsCompleted, stageNumber].sort((a, b) => a - b);
    progress.totalPoints += 15;
  }
  if (progress.completionStatus === 'not_started') {
    progress.completionStatus = 'in_progress';
  }
  saveStudentProgress(progress, mode);
  return progress;
}

/**
 * Idempotent score submission:
 * Prevents duplicate score submissions when a result screen is refreshed.
 */
export function recordGameResult(
  studentId: string,
  result: GameResultPayload,
  mode: LearningMode = getActiveLearningMode()
): StudentProgress {
  const progress = getStudentProgress(studentId, mode);
  if (progress.submittedSessionKeys.includes(result.sessionKey)) {
    return progress;
  }

  progress.submittedSessionKeys = [...progress.submittedSessionKeys, result.sessionKey];
  progress.totalPoints += result.pointsEarned;

  const prev = progress.gamesCompleted[result.gameId];
  const prevStars = prev?.stars ?? 0;
  const bestStars = Math.max(prevStars, result.starsEarned);
  const starDiff = Math.max(0, bestStars - prevStars);
  progress.stars += starDiff;

  progress.gamesCompleted[result.gameId] = {
    bestScore: Math.max(prev?.bestScore ?? 0, result.pointsEarned),
    bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, result.accuracy),
    stars: bestStars,
    attempts: (prev?.attempts ?? 0) + 1,
  };

  if (progress.completionStatus === 'not_started') {
    progress.completionStatus = 'in_progress';
  }
  saveStudentProgress(progress, mode);
  return progress;
}

export function recordFinalTestResult(
  studentId: string,
  sessionKey: string,
  correctCount: number,
  totalCount: number,
  mode: LearningMode = getActiveLearningMode()
): StudentProgress {
  const progress = getStudentProgress(studentId, mode);
  if (progress.submittedSessionKeys.includes(sessionKey)) {
    return progress;
  }
  progress.submittedSessionKeys = [...progress.submittedSessionKeys, sessionKey];

  const pct = Math.round((correctCount / totalCount) * 100);
  const passed = pct >= FINAL_TEST_PASS_PERCENT;
  const bonusPoints = correctCount * 10;

  progress.totalPoints += bonusPoints;
  if (passed && !progress.finalTestResult?.passed) {
    progress.stars += 5;
  }

  progress.finalTestResult = {
    scorePercentage: pct,
    correctCount,
    totalCount,
    passed,
    completedAt: new Date().toISOString(),
  };
  progress.completionStatus = passed ? 'completed' : 'in_progress';
  saveStudentProgress(progress, mode);
  return progress;
}

export function getAllStudentsProgressForAdmin(requester: UserProfile | null): Array<{
  student: UserProfile;
  progress: StudentProgress;
}> {
  if (!requester || requester.role !== 'admin') {
    throw new Error('Unauthorized: Admin access required.');
  }
  const users = Object.values(getAllUsersMap()).filter((u) => u.role === 'student');
  return users.map((student) => ({
    student,
    progress: getStudentProgress(student.id),
  }));
}

// ============================================================================
// ADMIN CONTENT MANAGEMENT (Protected by Role Check)
// ============================================================================

export function getLevel01Letters(): QaidahLetter[] {
  try {
    const raw = localStorage.getItem(KEYS.LETTERS);
    if (raw) {
      const parsed = JSON.parse(raw) as QaidahLetter[];
      return parsed.sort((a, b) => a.displayOrder - b.displayOrder);
    }
  } catch {
    // ignore
  }
  return [...DEFAULT_LEVEL_01_LETTERS].sort((a, b) => a.displayOrder - b.displayOrder);
}

export function saveLevel01Letters(requester: UserProfile | null, letters: QaidahLetter[]): QaidahLetter[] {
  if (!requester || requester.role !== 'admin') {
    throw new Error('Unauthorized: Only administrators can modify letters.');
  }
  const sorted = [...letters].sort((a, b) => a.displayOrder - b.displayOrder);
  localStorage.setItem(KEYS.LETTERS, JSON.stringify(sorted));
  return sorted;
}

export function getLevel01Lessons(): QaidahLesson[] {
  try {
    const raw = localStorage.getItem(KEYS.LESSONS);
    if (raw) return (JSON.parse(raw) as QaidahLesson[]).sort((a, b) => a.displayOrder - b.displayOrder);
  } catch {
    // ignore
  }
  return [...DEFAULT_LEVEL_01_LESSONS];
}

export function saveLevel01Lessons(requester: UserProfile | null, lessons: QaidahLesson[]): QaidahLesson[] {
  if (!requester || requester.role !== 'admin') {
    throw new Error('Unauthorized: Only administrators can modify lessons.');
  }
  localStorage.setItem(KEYS.LESSONS, JSON.stringify(lessons));
  return lessons;
}

export function getLevel01Questions(): QaidahQuestion[] {
  try {
    const raw = localStorage.getItem(KEYS.QUESTIONS);
    if (raw) return JSON.parse(raw) as QaidahQuestion[];
  } catch {
    // ignore
  }
  return [...DEFAULT_LEVEL_01_QUESTIONS];
}

export function saveLevel01Questions(requester: UserProfile | null, questions: QaidahQuestion[]): QaidahQuestion[] {
  if (!requester || requester.role !== 'admin') {
    throw new Error('Unauthorized: Only administrators can modify questions.');
  }
  localStorage.setItem(KEYS.QUESTIONS, JSON.stringify(questions));
  return questions;
}

// ============================================================================
// LEVEL 02–20 PROGRESSION & ADMIN RULE OVERRIDES (Backward-Compatible)
// ============================================================================

export function isLevelUnlocked(progress: StudentProgress, levelNumber: number): boolean {
  if (levelNumber <= 1) return true;
  if (levelNumber > 50) return false;
  // Strict sequential rule: Level 01 must be passed (>= 80%) first
  if (!progress.finalTestResult?.passed) return false;
  if (levelNumber === 2) return true;
  for (let n = 2; n < levelNumber; n++) {
    const prevId = `level-${String(n).padStart(2, '0')}`;
    if (!progress.levelsProgress?.[prevId]?.finalTestResult?.passed) {
      return false;
    }
  }
  return true;
}

export function getHighestUnlockedLevel(progress: StudentProgress): number {
  let highest = 1;
  for (let n = 2; n <= 50; n++) {
    if (isLevelUnlocked(progress, n)) highest = n;
    else break;
  }
  return highest;
}

export function saveScreenResult<T>(key: string, value: T): void {
  try {
    sessionStorage.setItem(`qq_res_${key}`, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export function loadScreenResult<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(`qq_res_${key}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function clearScreenResult(key: string): void {
  try {
    sessionStorage.removeItem(`qq_res_${key}`);
  } catch {
    // ignore
  }
}

export function markGenericLessonComplete(
  studentId: string,
  levelId: string,
  mode: LearningMode = getActiveLearningMode()
): StudentProgress {
  const progress = getStudentProgress(studentId, mode);
  const map = { ...(progress.levelsProgress || {}) };
  const entry = map[levelId] || { lessonCompleted: false, gamesCompleted: {} };
  if (!entry.lessonCompleted) {
    entry.lessonCompleted = true;
    progress.totalPoints += 15;
  }
  map[levelId] = entry;
  progress.levelsProgress = map;
  saveStudentProgress(progress, mode);
  return progress;
}

export function recordGenericActivityResult(
  studentId: string,
  levelId: string,
  activityId: string,
  sessionKey: string,
  correctCount: number,
  totalCount: number,
  starsEarned: number,
  mode: LearningMode = getActiveLearningMode()
): StudentProgress {
  const progress = getStudentProgress(studentId, mode);
  if (progress.submittedSessionKeys.includes(sessionKey)) {
    return progress;
  }
  progress.submittedSessionKeys = [...progress.submittedSessionKeys, sessionKey];

  const points = correctCount * 10;
  const accuracy = Math.round((correctCount / Math.max(1, totalCount)) * 100);
  progress.totalPoints += points;

  const map = { ...(progress.levelsProgress || {}) };
  const entry = map[levelId] || { lessonCompleted: false, gamesCompleted: {} };
  const prev = entry.gamesCompleted[activityId];
  const prevStars = prev?.stars ?? 0;
  const bestStars = Math.max(prevStars, starsEarned);
  progress.stars += Math.max(0, bestStars - prevStars);

  entry.gamesCompleted = {
    ...entry.gamesCompleted,
    [activityId]: {
      bestScore: Math.max(prev?.bestScore ?? 0, points),
      bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
      stars: bestStars,
      attempts: (prev?.attempts ?? 0) + 1,
    },
  };
  map[levelId] = entry;
  progress.levelsProgress = map;
  saveStudentProgress(progress, mode);
  return progress;
}

export function recordGenericFinalTestResult(
  studentId: string,
  levelId: string,
  sessionKey: string,
  correctCount: number,
  totalCount: number,
  mode: LearningMode = getActiveLearningMode()
): StudentProgress {
  const progress = getStudentProgress(studentId, mode);
  if (progress.submittedSessionKeys.includes(sessionKey)) {
    return progress;
  }
  progress.submittedSessionKeys = [...progress.submittedSessionKeys, sessionKey];

  const pct = Math.round((correctCount / Math.max(1, totalCount)) * 100);
  const passed = pct >= FINAL_TEST_PASS_PERCENT;
  progress.totalPoints += correctCount * 10;

  const map = { ...(progress.levelsProgress || {}) };
  const entry = map[levelId] || { lessonCompleted: false, gamesCompleted: {} };
  if (passed && !entry.finalTestResult?.passed) {
    progress.stars += 5;
  }
  entry.finalTestResult = {
    scorePercentage: pct,
    correctCount,
    totalCount,
    passed,
    completedAt: new Date().toISOString(),
  };
  map[levelId] = entry;
  progress.levelsProgress = map;
  saveStudentProgress(progress, mode);
  return progress;
}

export function getAdminLevelRuleOverrides(): Record<string, string> {
  try {
    const raw = localStorage.getItem(KEYS.LEVEL_RULES_OVERRIDES);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveAdminLevelRuleOverride(
  requester: UserProfile | null,
  levelId: string,
  ruleText: string
): Record<string, string> {
  if (!requester || requester.role !== 'admin') {
    throw new Error('Unauthorized: Admin access required.');
  }
  const map = getAdminLevelRuleOverrides();
  map[levelId] = ruleText;
  localStorage.setItem(KEYS.LEVEL_RULES_OVERRIDES, JSON.stringify(map));
  return map;
}
