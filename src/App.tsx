import React, { Suspense, lazy, useEffect, useState } from 'react';
import { LogOut, Menu, ShieldCheck, SlidersHorizontal, BookOpen, Volume2, VolumeX, Maximize2, Minimize2 } from 'lucide-react';
import {
  AccessibilitySettings,
  GameResultPayload,
  GameType,
  LearningMode,
  QaidahLesson,
  QaidahLetter,
  QaidahQuestion,
  StudentProgress,
  UserProfile,
} from './types/qaidah';
import {
  fetchServerAuthSession,
  getAccessibilitySettings,
  getActiveLearningMode,
  getAdminLevelRuleOverrides,
  getCurrentUser,
  getLevel01Lessons,
  getLevel01Letters,
  getLevel01Questions,
  getStudentProgress,
  isLevelUnlocked,
  logoutServerAndLocal,
  markGenericLessonComplete,
  markLessonStageComplete,
  recordFinalTestResult,
  recordGameResult,
  recordGenericActivityResult,
  recordGenericFinalTestResult,
  saveAccessibilitySettings,
  saveActiveLearningMode,
  saveStudentProgress,
  updateUserLearningMode,
} from './services/storageService';
import {
  fetchCloudAudioRegistry,
  getCustomPageAudioRules,
  TargetAudioScreen,
} from './services/audioService';
import { playTeachingAudioByKey } from './services/voiceService';
import { getLevel02To20ByNumber } from './data/levelsRegistry';
import { AppLanguage, getSavedLanguage, saveAppLanguage, UI_STRINGS } from './data/i18n';
import { getGuestAvatarUrl, getGuestDisplayName, getHighestUnlockedLevel } from './services/storageService';
import { GameHomeScreen } from './components/GameHomeScreen';
import { GameSidebar } from './components/GameSidebar';
import { GameWorldShell, DockTab } from './components/GameWorldShell';
import {
  ComingSoon3DView,
  MiniGames3DView,
  ProgressMap3DView,
  RankPreview3DView,
  Rewards3DView,
} from './components/GameTabViews';
import { SupportModal } from './components/SupportModal';
import { LessonViewer } from './components/LessonViewer';
import { HarfDekhoGame } from './components/games/HarfDekhoGame';
import { AudioPehchanoGame } from './components/games/AudioPehchanoGame';
import { HarfMatchingGame } from './components/games/HarfMatchingGame';
import { MissingHarfGame } from './components/games/MissingHarfGame';
import { HarfHuntGame } from './components/games/HarfHuntGame';
import { FinalTest } from './components/FinalTest';
import { AccessibilityBar } from './components/AccessibilityBar';
import { UniversalQuizGame } from './components/games/UniversalQuizGame';

const AuthScreen = lazy(() => import('./components/AuthScreen').then((m) => ({ default: m.AuthScreen })));
const AdminDashboard = lazy(() => import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const GenericLessonViewer = lazy(() => import('./components/GenericLessonViewer').then((m) => ({ default: m.GenericLessonViewer })));
const GenericFinalTest = lazy(() => import('./components/GenericFinalTest').then((m) => ({ default: m.GenericFinalTest })));
const CertificateView = lazy(() => import('./components/CertificateView').then((m) => ({ default: m.CertificateView })));
const HarfRunnerGame = lazy(() => import('./components/games/HarfRunnerGame').then((m) => ({ default: m.HarfRunnerGame })));
import {
  fetchServerModeProgress,
  syncMyLeaderboardProgress,
  syncServerModeProgress,
  trackVisitorPageView,
} from './services/leaderboardService';

type ScreenState =
  | { name: 'welcome' }
  | { name: 'auth'; tab: 'register' | 'login' }
  | { name: 'dashboard' }
  | { name: 'level01' }
  | { name: 'lesson'; stage: 1 | 2 | 3 }
  | { name: 'game'; gameId: GameType }
  | { name: 'final_test' }
  | { name: 'generic_level'; levelNumber: number }
  | { name: 'generic_lesson'; levelNumber: number }
  | { name: 'generic_game'; levelNumber: number; activityId: string }
  | { name: 'generic_final_test'; levelNumber: number }
  | { name: 'coming_soon'; topic: 'quran' | 'islamic' }
  | { name: 'mini_games' }
  | { name: 'progress_map'; scope?: 'all' | 'play' | 'learn' }
  | { name: 'rewards_vault' }
  | { name: 'rank_board' }
  | { name: 'challenges_board' }
  | { name: 'harf_runner' }
  | { name: 'certificate' }
  | { name: 'admin' };

const ACTIVE_SCREEN_KEY = 'qq_active_screen';

function loadSavedScreen(existingUser: UserProfile | null): ScreenState {
  if (!existingUser) return { name: 'welcome' };
  try {
    const raw = sessionStorage.getItem(ACTIVE_SCREEN_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ScreenState;
      if (parsed.name === 'admin' && existingUser.role !== 'admin') {
        return { name: 'dashboard' };
      }
      if (
        (parsed.name === 'generic_level' ||
          parsed.name === 'generic_lesson' ||
          parsed.name === 'generic_game' ||
          parsed.name === 'generic_final_test') &&
        !isLevelUnlocked(getStudentProgress(existingUser.id), parsed.levelNumber)
      ) {
        return { name: 'progress_map' };
      }
      if (parsed.name !== 'welcome' && parsed.name !== 'auth') {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return existingUser.role === 'admin' ? { name: 'admin' } : { name: 'dashboard' };
}

export function App() {
  const [user, setUser] = useState<UserProfile | null>(() => getCurrentUser());
  const [activeMode, setActiveMode] = useState<LearningMode>(() => getActiveLearningMode());
  const [screen, setScreen] = useState<ScreenState>(() => loadSavedScreen(getCurrentUser()));
  const [language, setLanguage] = useState<AppLanguage>(() => getSavedLanguage());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);

  const effectiveUser: UserProfile = user || {
    id: 'guest',
    fullName: 'Explorer',
    contact: '',
    learningMode: activeMode,
    preferredLanguage: 'Roman Urdu',
    role: 'student',
    isDemoAccount: false,
    createdAt: new Date().toISOString(),
  };

  const [letters, setLetters] = useState<QaidahLetter[]>(() => getLevel01Letters());
  const [lessons, setLessons] = useState<QaidahLesson[]>(() => getLevel01Lessons());
  const [questions, setQuestions] = useState<QaidahQuestion[]>(() => getLevel01Questions());
  const [progress, setProgress] = useState<StudentProgress>(() =>
    getStudentProgress(getCurrentUser()?.id || 'guest', getActiveLearningMode())
  );
  const [a11y, setA11y] = useState<AccessibilitySettings>(() => getAccessibilitySettings());
  const [showA11y, setShowA11y] = useState(false);
  const [routeGuardMsg, setRouteGuardMsg] = useState('');
  const [authErrorMsg, setAuthErrorMsg] = useState('');
  const [idleBanner, setIdleBanner] = useState('');
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenElement)
  );

  useEffect(() => {
    const onFsChange = () => {
      setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Welcome fullscreen voice once per session + Custom Page Voices on screen change
  useEffect(() => {
    try {
      if (!sessionStorage.getItem('qq_welcome_fs_played')) {
        sessionStorage.setItem('qq_welcome_fs_played', '1');
        playTeachingAudioByKey('voice_welcome_fullscreen', {
          volume: a11y.volume,
          muted: a11y.muted,
        });
      }
    } catch {
      // ignore
    }
    const mappedScreen: TargetAudioScreen | null =
      screen.name === 'welcome' ||
      screen.name === 'dashboard' ||
      screen.name === 'level01' ||
      screen.name === 'lesson' ||
      screen.name === 'final_test' ||
      screen.name === 'certificate'
        ? screen.name
        : screen.name === 'game' || screen.name === 'generic_game'
        ? 'game'
        : screen.name === 'generic_lesson'
        ? 'lesson'
        : screen.name === 'generic_final_test'
        ? 'final_test'
        : null;
    if (mappedScreen) {
      const customRules = getCustomPageAudioRules().filter((r) => r.targetScreen === mappedScreen);
      if (customRules.length > 0) {
        playTeachingAudioByKey(customRules[0].itemKey, {
          volume: a11y.volume,
          muted: a11y.muted,
        });
      }
    }
  }, [screen.name]);

  // 1-Minute (60s) Inactivity Reminder during lessons/games
  useEffect(() => {
    const inLearningScreen =
      screen.name === 'lesson' ||
      screen.name === 'game' ||
      screen.name === 'final_test' ||
      screen.name === 'generic_lesson' ||
      screen.name === 'generic_game' ||
      screen.name === 'generic_final_test';

    setIdleBanner('');
    if (!inLearningScreen) return;

    let timerId: number;
    const resetTimer = () => {
      setIdleBanner('');
      window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        setIdleBanner('Pyaare bacche! Apna game aage badhayein aur baaki level complete karein 🌟');
        playTeachingAudioByKey('voice_idle_reminder', {
          volume: a11y.volume,
          muted: a11y.muted,
        });
      }, 60_000);
    };

    resetTimer();
    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart', 'click'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));

    return () => {
      window.clearTimeout(timerId);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [screen.name, a11y.volume, a11y.muted]);

  const LEVEL01_GAME_ORDER: Array<{ id: GameType; label: string }> = [
    { id: 'harf_dekho', label: 'Harf Dekho' },
    { id: 'audio_pehchano', label: 'Audio Pehchano' },
    { id: 'harf_matching', label: 'Harf Matching' },
    { id: 'missing_harf', label: 'Missing Harf' },
    { id: 'harf_hunt', label: 'Harf Hunt' },
  ];

  const getNextLevel01Target = (currentGameId: GameType): { label: string; target: ScreenState } => {
    const startIdx = LEVEL01_GAME_ORDER.findIndex((g) => g.id === currentGameId);
    const orderedCandidates = [
      ...LEVEL01_GAME_ORDER.slice(startIdx + 1),
      ...LEVEL01_GAME_ORDER.slice(0, startIdx),
    ];
    const nextIncomplete = orderedCandidates.find((g) => !progress.gamesCompleted[g.id]);
    if (nextIncomplete) {
      return {
        label: `Next Game (${nextIncomplete.label})`,
        target: { name: 'game', gameId: nextIncomplete.id },
      };
    }
    return {
      label: 'Start Final Challenge',
      target: { name: 'final_test' },
    };
  };

  // Visitor & Playtime Analytics tracker (saved locally for Admin Analytics tab)
  useEffect(() => {
    const SESSION_ID_KEY = 'qq_visitor_session_id';
    const ANALYTICS_KEY = 'qq_analytics_sessions_v1';
    let sid = '';
    try {
      sid = sessionStorage.getItem(SESSION_ID_KEY) || `vis_${Date.now()}`;
      sessionStorage.setItem(SESSION_ID_KEY, sid);
    } catch {
      sid = `vis_${Date.now()}`;
    }

    const tick = () => {
      try {
        const raw = localStorage.getItem(ANALYTICS_KEY);
        const list = raw ? (JSON.parse(raw) as Array<Record<string, unknown>>) : [];
        const highestLvl = getHighestUnlockedLevel(progress);
        const existingIdx = list.findIndex((item) => item.id === sid);
        const entry = {
          id: sid,
          name: user ? user.fullName : getGuestDisplayName(),
          isLoggedIn: Boolean(user),
          level: highestLvl,
          stars: progress.stars,
          points: progress.totalPoints,
          secondsSpent:
            existingIdx >= 0 ? Number(list[existingIdx].secondsSpent || 0) + 10 : 10,
          lastScreen: screen.name,
          lastSeen: new Date().toISOString(),
        };
        if (existingIdx >= 0) {
          list[existingIdx] = entry;
        } else {
          list.unshift(entry);
        }
        localStorage.setItem(ANALYTICS_KEY, JSON.stringify(list.slice(0, 50)));
      } catch {
        // ignore
      }
    };

    const interval = window.setInterval(tick, 10_000);
    return () => window.clearInterval(interval);
  }, [user, progress.stars, progress.totalPoints, screen.name]);

  // Persist active screen across browser refreshes (unless welcome/auth)
  useEffect(() => {
    try {
      if (screen.name !== 'welcome' && screen.name !== 'auth') {
        sessionStorage.setItem(ACTIVE_SCREEN_KEY, JSON.stringify(screen));
      }
    } catch {
      // ignore
    }
  }, [screen, user]);

  // Bootstrap: load Cloudflare R2/D1 audio registry + server-side Google OAuth session
  useEffect(() => {
    fetchCloudAudioRegistry();
    const handleFocusRefresh = () => {
      void fetchCloudAudioRegistry();
    };
    window.addEventListener('focus', handleFocusRefresh);
    trackVisitorPageView(window.location.pathname || '/');
    const params = new URLSearchParams(window.location.search);
    const err = params.get('auth_error');
    if (err) {
      setAuthErrorMsg(err);
      setScreen({ name: 'auth', tab: 'login' });
      window.history.replaceState({}, '', window.location.pathname + window.location.hash);
    }
    fetchServerAuthSession().then((res) => {
      if (res.authenticated && res.user) {
        setUser(res.user);
        setScreen((prev) => {
          if (prev.name !== 'welcome' && prev.name !== 'auth') return prev;
          return res.user!.role === 'admin' ? { name: 'admin' } : { name: 'dashboard' };
        });
        if (res.user.role === 'student') {
          const currentMode = getActiveLearningMode();
          const localProg = getStudentProgress(res.user.id, currentMode);
          setProgress(localProg);
          void fetchServerModeProgress(currentMode).then((srv) => {
            if (
              srv &&
              (getHighestUnlockedLevel(srv) > getHighestUnlockedLevel(localProg) ||
                srv.stars > localProg.stars ||
                srv.totalPoints > localProg.totalPoints)
            ) {
              saveStudentProgress(srv, currentMode);
              setProgress(srv);
            }
          });
        }
      }
    });
    return () => {
      window.removeEventListener('focus', handleFocusRefresh);
    };
  }, []);

  // Guarded navigation: prevents direct URL/hash bypass to locked levels or admin;
  // Guest Play is allowed for Levels 01-21, while Certificate requires Login.
  const guardedSetScreen = (next: ScreenState) => {
    setRouteGuardMsg('');
    if (next.name === 'certificate' && !user) {
      setRouteGuardMsg(UI_STRINGS[language].loginRequiredCert);
      setScreen({ name: 'auth', tab: 'login' });
      return;
    }
    if (
      next.name === 'generic_level' ||
      next.name === 'generic_lesson' ||
      next.name === 'generic_game' ||
      next.name === 'generic_final_test'
    ) {
      if (!isLevelUnlocked(progress, next.levelNumber)) {
        setRouteGuardMsg(
          `Access Denied: Level ${String(next.levelNumber).padStart(2, '0')} is locked. Pass the previous level's Final Test with 80%+ to unlock.`
        );
        setScreen({ name: 'progress_map' });
        return;
      }
    }
    if (next.name === 'admin' && (!user || user.role !== 'admin')) {
      setRouteGuardMsg('Access Denied: Administrator authentication required.');
      setScreen({ name: 'welcome' });
      return;
    }
    setScreen(next);
  };

  // Listen to URL hash changes (e.g., #/level/05 or #/admin) and enforce route guard
  useEffect(() => {
    const checkHash = () => {
      const hash = window.location.hash;
      if (!hash) return;
      if (hash.startsWith('#/admin')) {
        guardedSetScreen({ name: 'admin' });
        return;
      }
      const match = hash.match(/^#\/level\/(\d+)/);
      if (match) {
        const lvlNum = parseInt(match[1], 10);
        if (lvlNum === 1 && user) {
          guardedSetScreen({ name: 'level01' });
        } else {
          guardedSetScreen({ name: 'generic_level', levelNumber: lvlNum });
        }
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [user, progress]);

  useEffect(() => {
    document.documentElement.style.setProperty('--arabic-scale', String(a11y.arabicScale));
    saveAccessibilitySettings(a11y);
  }, [a11y]);

  // Step 3 & 9: Auto-sync logged-in student's (or active guest's) stars & level to mode-specific D1 Leaderboard
  useEffect(() => {
    if (user?.role === 'admin') return;
    if (!user && progress.stars <= 0 && progress.totalPoints <= 0) return;
    const highestLvl = getHighestUnlockedLevel(progress);
    void syncMyLeaderboardProgress({
      mode: activeMode,
      highestLevel: highestLvl,
      stars: progress.stars,
      totalPoints: progress.totalPoints,
      levelsCompleted: Math.max(0, highestLvl - 1),
      displayName: user ? user.fullName : getGuestDisplayName(),
      avatarUrl: user ? undefined : getGuestAvatarUrl(),
      hasActivity: progress.stars > 0 || progress.totalPoints > 0,
    });
  }, [user, activeMode, progress.stars, progress.totalPoints]);

  const handleAuthSuccess = (loggedUser: UserProfile) => {
    setUser(loggedUser);
    if (loggedUser.role === 'admin') {
      setScreen({ name: 'admin' });
    } else {
      const localProg = getStudentProgress(loggedUser.id, activeMode);
      setProgress(localProg);
      void fetchServerModeProgress(activeMode).then((srv) => {
        if (
          srv &&
          (getHighestUnlockedLevel(srv) > getHighestUnlockedLevel(localProg) ||
            srv.stars > localProg.stars ||
            srv.totalPoints > localProg.totalPoints)
        ) {
          saveStudentProgress(srv, activeMode);
          setProgress(srv);
        }
      });
      setScreen({ name: 'dashboard' });
    }
  };

  const handleLogout = async () => {
    try {
      sessionStorage.removeItem(ACTIVE_SCREEN_KEY);
    } catch {
      // ignore
    }
    await logoutServerAndLocal();
    setUser(null);
    setProgress(getStudentProgress('guest', activeMode));
    setScreen({ name: 'welcome' });
  };

  const handleChangeMode = (mode: LearningMode) => {
    saveActiveLearningMode(mode);
    setActiveMode(mode);
    const updated = updateUserLearningMode(mode);
    if (updated) setUser(updated);
    const localProg = getStudentProgress(effectiveUser.id, mode);
    setProgress(localProg);
    if (user && user.role !== 'admin') {
      void fetchServerModeProgress(mode).then((srv) => {
        if (
          srv &&
          (getHighestUnlockedLevel(srv) > getHighestUnlockedLevel(localProg) ||
            srv.stars > localProg.stars ||
            srv.totalPoints > localProg.totalPoints)
        ) {
          saveStudentProgress(srv, mode);
          setProgress(srv);
        }
      });
    }
    if (
      screen.name === 'lesson' ||
      screen.name === 'generic_lesson' ||
      screen.name === 'game' ||
      screen.name === 'generic_game' ||
      screen.name === 'final_test' ||
      screen.name === 'generic_final_test'
    ) {
      setScreen({ name: 'welcome' });
    }
  };

  const pushAttemptToServer = (
    nextProg: StudentProgress,
    attempt?: {
      levelNumber: number;
      activityId: string;
      isFinalTest?: boolean;
      correctCount: number;
      totalCount: number;
      starsEarned?: number;
      pointsEarned?: number;
    }
  ) => {
    if (user?.role === 'admin') return;
    if (!user && !attempt && nextProg.stars <= 0 && nextProg.totalPoints <= 0) return;
    const highestLvl = getHighestUnlockedLevel(nextProg);
    void syncServerModeProgress({
      mode: activeMode,
      highestLevel: highestLvl,
      stars: nextProg.stars,
      totalPoints: nextProg.totalPoints,
      levelsCompleted: Math.max(0, highestLvl - 1),
      progress: nextProg,
      attempt,
    });
  };

  const handleCompleteStage = (stage: 1 | 2 | 3) => {
    const next = markLessonStageComplete(effectiveUser.id, stage, activeMode);
    setProgress(next);
    pushAttemptToServer(next);
  };

  const handleGameComplete = (result: GameResultPayload) => {
    const next = recordGameResult(effectiveUser.id, result, activeMode);
    setProgress(next);
    pushAttemptToServer(next, {
      levelNumber: 1,
      activityId: result.gameId,
      isFinalTest: false,
      correctCount: result.correctAnswers,
      totalCount: result.totalQuestions,
      starsEarned: result.starsEarned,
      pointsEarned: result.pointsEarned,
    });
  };

  const handleFinalTestSubmit = (sessionKey: string, correct: number, total: number) => {
    const next = recordFinalTestResult(effectiveUser.id, sessionKey, correct, total, activeMode);
    setProgress(next);
    pushAttemptToServer(next, {
      levelNumber: 1,
      activityId: 'level01_final_test',
      isFinalTest: true,
      correctCount: correct,
      totalCount: total,
      starsEarned: Math.round((correct / Math.max(1, total)) * 100) >= 80 ? 5 : 0,
      pointsEarned: correct * 10,
    });
  };

  const [appFullscreen, setAppFullscreen] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('qq_app_fullscreen') === '1';
    } catch {
      return false;
    }
  });

  const isAdminScreen = screen.name === 'admin' && Boolean(user);
  const isHomeScreen = screen.name === 'welcome';
  const isHarfRunnerScreen = screen.name === 'harf_runner';
  const isStudentShell = !isAdminScreen && !isHomeScreen && !isHarfRunnerScreen;

  const toggleAppFullscreen = () => {
    setAppFullscreen((prev) => {
      const next = !prev;
      try {
        sessionStorage.setItem('qq_app_fullscreen', next ? '1' : '0');
        if (next && !document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else if (!next && document.fullscreenElement) {
          document.exitFullscreen?.().catch(() => {});
        }
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <div
      className={`min-h-screen islamic-pattern-bg flex flex-col ${
        a11y.highContrast ? 'high-contrast' : ''
      } ${a11y.reducedMotion ? 'reduced-motion' : ''}`}
    >
      {/* Top Navbar (Admin only - all student screens use 3D GameWorldShell) */}
      {isAdminScreen && (
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-emeraldBrand/10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              setScreen(
                user ? (user.role === 'admin' ? { name: 'admin' } : { name: 'dashboard' }) : { name: 'welcome' }
              )
            }
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-[#145A42] text-[#D6AD55] flex items-center justify-center font-arabic text-2xl leading-none">
              ا
            </div>
            <div>
              <div className="font-extrabold text-sm sm:text-base text-[#103B2E] leading-tight">
                QURANI QAIDAH
              </div>
              <div className="text-[11px] font-semibold text-[#145A42]">
                Alif Explorer • Level 01
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleAppFullscreen}
              className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#E9F5EE] hover:bg-[#d7efe1] text-[#145A42] border border-[#145A42]/20"
              title="Full Screen"
              aria-label="Full Screen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setA11y((prev) => ({ ...prev, muted: !prev.muted }))}
              className={`inline-flex items-center gap-1.5 text-xs font-bold border px-3 py-2 rounded-xl ${
                a11y.muted
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : 'bg-[#E9F5EE] text-[#145A42] border-[#145A42]/20'
              }`}
              title="Mute / Unmute Voice"
            >
              {a11y.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => setShowA11y((s) => !s)}
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#F7F9F6] hover:bg-[#E9F5EE] text-[#103B2E] border border-slate-200 px-3 py-2 rounded-xl"
              title="Accessibility & Display Controls"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Display & Audio</span>
            </button>

            {!user && (
              <button
                type="button"
                onClick={() => setScreen({ name: 'auth', tab: 'login' })}
                className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#145A42] text-white px-3 py-2 rounded-xl"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#D6AD55]" />
                <span>Login</span>
              </button>
            )}

            {user && (
              <>
                {user.role === 'student' && (
                  <button
                    type="button"
                    onClick={() => setScreen({ name: 'dashboard' })}
                    className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#E9F5EE] text-[#145A42] px-3 py-2 rounded-xl"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Dashboard</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 text-xs font-bold bg-white border border-slate-200 text-slate-600 hover:text-red-600 px-3 py-2 rounded-xl"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            )}
          </div>
        </div>

        {showA11y && (
          <div className="max-w-7xl mx-auto px-4 pb-3">
            <AccessibilityBar settings={a11y} onChange={setA11y} />
          </div>
        )}
        </header>
      )}

      {/* Main Content */}
      <main
        className={
          isAdminScreen
            ? 'flex-1 max-w-7xl w-full mx-auto px-4 py-4'
            : 'flex-1 w-full h-[100dvh] overflow-hidden'
        }
      >
        {screen.name === 'welcome' && (() => {
          const highestLvl = getHighestUnlockedLevel(progress);
          const openCurrentLearn = () =>
            setScreen({ name: 'progress_map', scope: 'learn' });
          const openCurrentPlay = () => {
            const isFirstTimePlay =
              highestLvl === 1 &&
              Object.keys(progress.gamesCompleted || {}).length === 0 &&
              !progress.finalTestResult;
            if (isFirstTimePlay) {
              setScreen({ name: 'progress_map', scope: 'play' });
              return;
            }
            if (highestLvl === 1) {
              const nextG = LEVEL01_GAME_ORDER.find((g) => !progress.gamesCompleted[g.id]);
              guardedSetScreen(nextG ? { name: 'game', gameId: nextG.id } : { name: 'final_test' });
            } else {
              const lvl = getLevel02To20ByNumber(highestLvl, activeMode);
              const doneMap = lvl ? progress.levelsProgress?.[lvl.id]?.gamesCompleted || {} : {};
              const nextAct = lvl?.activities.find((a) => !doneMap[a.id]);
              guardedSetScreen(
                nextAct
                  ? { name: 'generic_game', levelNumber: highestLvl, activityId: nextAct.id }
                  : { name: 'generic_final_test', levelNumber: highestLvl }
              );
            }
          };
          return (
            <GameHomeScreen
              user={user}
              progress={progress}
              highestLevel={highestLvl}
              language={language}
              learningMode={activeMode}
              muted={a11y.muted}
              isFullscreen={appFullscreen || isBrowserFullscreen}
              onSwitchMode={handleChangeMode}
              onToggleMute={() => setA11y((prev) => ({ ...prev, muted: !prev.muted }))}
              onToggleFullscreen={toggleAppFullscreen}
              onOpenSidebar={() => setSidebarOpen(true)}
              onPlayNow={openCurrentPlay}
              onOpenAlphabet={openCurrentPlay}
              onOpenLearn={openCurrentLearn}
              onOpenQuran={openCurrentLearn}
              onOpenIslamic={() => setScreen({ name: 'coming_soon', topic: 'islamic' })}
              onOpenMiniGames={() => setScreen({ name: 'mini_games' })}
              onOpenChallenges={() => setScreen({ name: 'challenges_board' })}
              onOpenRewards={() => setScreen({ name: 'rewards_vault' })}
              onOpenProgress={() => setScreen({ name: 'progress_map', scope: 'all' })}
              onOpenRank={() => setScreen({ name: 'rank_board' })}
              onOpenHarfRunner={() => {
                try {
                  if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
                    void document.documentElement.requestFullscreen().catch(() => {});
                  }
                } catch {
                  // ignore
                }
                guardedSetScreen({ name: 'harf_runner' });
              }}
            />
          );
        })()}

        {isHarfRunnerScreen && (
          <Suspense fallback={<div className="fixed inset-0 z-[120] bg-[#071D15] flex items-center justify-center text-white text-xs font-bold">Loading Harf Adventure...</div>}>
            <HarfRunnerGame
              letters={letters}
              learningMode={activeMode}
              studentId={effectiveUser.id}
              volume={a11y.volume}
              muted={a11y.muted}
              reducedMotion={a11y.reducedMotion}
              onComplete={handleGameComplete}
              onBack={() => setScreen({ name: 'welcome' })}
            />
          </Suspense>
        )}

        {isStudentShell && (() => {
          const highestLvl = getHighestUnlockedLevel(progress);
          const activeDockTab: DockTab =
            screen.name === 'rewards_vault' || screen.name === 'certificate'
              ? 'rewards'
              : screen.name === 'rank_board' || screen.name === 'challenges_board'
              ? 'rank'
              : screen.name === 'lesson' ||
                screen.name === 'generic_lesson' ||
                (screen.name === 'progress_map' && screen.scope === 'learn')
              ? 'learn'
              : screen.name === 'mini_games' ||
                screen.name === 'game' ||
                screen.name === 'generic_game' ||
                screen.name === 'final_test' ||
                screen.name === 'generic_final_test' ||
                screen.name === 'level01' ||
                screen.name === 'generic_level' ||
                (screen.name === 'progress_map' && screen.scope === 'play')
              ? 'play'
              : 'home';
          const openCurrentLearn = () =>
            setScreen({ name: 'progress_map', scope: 'learn' });
          const openCurrentPlay = () => {
            const isFirstTimePlay =
              highestLvl === 1 &&
              Object.keys(progress.gamesCompleted || {}).length === 0 &&
              !progress.finalTestResult;
            if (isFirstTimePlay) {
              setScreen({ name: 'progress_map', scope: 'play' });
              return;
            }
            if (highestLvl === 1) {
              const nextG = LEVEL01_GAME_ORDER.find((g) => !progress.gamesCompleted[g.id]);
              guardedSetScreen(nextG ? { name: 'game', gameId: nextG.id } : { name: 'final_test' });
            } else {
              const lvl = getLevel02To20ByNumber(highestLvl, activeMode);
              const doneMap = lvl ? progress.levelsProgress?.[lvl.id]?.gamesCompleted || {} : {};
              const nextAct = lvl?.activities.find((a) => !doneMap[a.id]);
              guardedSetScreen(
                nextAct
                  ? { name: 'generic_game', levelNumber: highestLvl, activityId: nextAct.id }
                  : { name: 'generic_final_test', levelNumber: highestLvl }
              );
            }
          };
          const selectedMiniLevel =
            screen.name === 'level01'
              ? 1
              : screen.name === 'generic_level'
              ? screen.levelNumber
              : highestLvl;

          return (
            <GameWorldShell
              user={user}
              progress={progress}
              highestLevel={highestLvl}
              language={language}
              muted={a11y.muted}
              isFullscreen={appFullscreen || isBrowserFullscreen}
              activeTab={activeDockTab}
              learningMode={activeMode}
              onSwitchMode={handleChangeMode}
              dimBackground={
                screen.name === 'lesson' ||
                screen.name === 'generic_lesson' ||
                screen.name === 'game' ||
                screen.name === 'generic_game' ||
                screen.name === 'final_test' ||
                screen.name === 'generic_final_test' ||
                screen.name === 'certificate' ||
                screen.name === 'auth'
              }
              onToggleMute={() => setA11y((prev) => ({ ...prev, muted: !prev.muted }))}
              onToggleFullscreen={toggleAppFullscreen}
              onOpenSidebar={() => setSidebarOpen(true)}
              onOpenLevels={() => setScreen({ name: 'progress_map', scope: 'all' })}
              onTabHome={() => setScreen({ name: 'welcome' })}
              onTabLearn={openCurrentLearn}
              onTabPlay={openCurrentPlay}
              onTabRank={() => setScreen({ name: 'rank_board' })}
              onTabRewards={() => setScreen({ name: 'rewards_vault' })}
            >
              {routeGuardMsg && (
                <div className="mb-3 max-w-2xl mx-auto bg-amber-50 border-2 border-amber-400 text-amber-900 text-xs sm:text-sm font-bold px-4 py-2.5 rounded-2xl shadow-lg">
                  {routeGuardMsg}
                </div>
              )}
              {idleBanner && (
                <div className="mb-3 max-w-2xl mx-auto bg-gradient-to-r from-amber-100 to-yellow-50 border-2 border-[#D6AD55] text-[#103B2E] text-xs sm:text-sm font-extrabold px-4 py-2.5 rounded-2xl shadow-lg flex items-center justify-between gap-2 animate-pop">
                  <span>{idleBanner}</span>
                  <button
                    type="button"
                    onClick={() => setIdleBanner('')}
                    className="text-xs bg-white px-2.5 py-1 rounded-lg border border-amber-300"
                  >
                    OK
                  </button>
                </div>
              )}

              {screen.name === 'coming_soon' && (
                <ComingSoon3DView topic={screen.topic} onStartQaida={openCurrentPlay} />
              )}

              {(screen.name === 'mini_games' ||
                screen.name === 'level01' ||
                screen.name === 'generic_level') && (
                <MiniGames3DView
                  highestLevel={selectedMiniLevel}
                  learningMode={activeMode}
                  progress={progress}
                  onStartLevel01Game={(gameId) => guardedSetScreen({ name: 'game', gameId })}
                  onStartGenericGame={(levelNumber, activityId) =>
                    guardedSetScreen({ name: 'generic_game', levelNumber, activityId })
                  }
                  onStartFinalTest={(lvlNum) =>
                    guardedSetScreen(
                      lvlNum === 1 ? { name: 'final_test' } : { name: 'generic_final_test', levelNumber: lvlNum }
                    )
                  }
                  onOpenAllLevels={() => setScreen({ name: 'progress_map' })}
                />
              )}

              {(screen.name === 'progress_map' || screen.name === 'dashboard') && (
                <ProgressMap3DView
                  highestLevel={highestLvl}
                  learningMode={activeMode}
                  progress={progress}
                  scope={screen.name === 'progress_map' ? screen.scope || 'all' : 'all'}
                  onOpenLevel={(lvlNum) =>
                    guardedSetScreen(
                      lvlNum === 1 ? { name: 'level01' } : { name: 'generic_level', levelNumber: lvlNum }
                    )
                  }
                  onLearnLevel={(lvlNum) =>
                    guardedSetScreen(
                      lvlNum === 1 ? { name: 'lesson', stage: 1 } : { name: 'generic_lesson', levelNumber: lvlNum }
                    )
                  }
                />
              )}

              {screen.name === 'rewards_vault' && (
                <Rewards3DView
                  progress={progress}
                  learningMode={activeMode}
                  isLoggedIn={Boolean(user)}
                  onOpenCertificate={() => guardedSetScreen({ name: 'certificate' })}
                />
              )}

              {(screen.name === 'rank_board' || screen.name === 'challenges_board') && (
                <RankPreview3DView
                  mode={screen.name === 'rank_board' ? 'rank' : 'challenges'}
                  learningMode={activeMode}
                  user={user}
                  progress={progress}
                  highestLevel={highestLvl}
                  onOpenLogin={() => setScreen({ name: 'auth', tab: 'login' })}
                  onPlayNow={openCurrentPlay}
                />
              )}

              {screen.name === 'auth' && (
                <div className="max-w-md mx-auto py-1">
                  <Suspense fallback={<div className="text-center text-white text-xs font-bold py-8">Loading...</div>}>
                    <AuthScreen
                      initialTab={screen.tab}
                      initialError={authErrorMsg}
                      onSuccess={handleAuthSuccess}
                      onBack={() => {
                        setAuthErrorMsg('');
                        setScreen({ name: 'welcome' });
                      }}
                    />
                  </Suspense>
                </div>
              )}

              {screen.name === 'certificate' && user && (
                <div className="max-w-3xl mx-auto py-1">
                  <Suspense fallback={<div className="text-center text-white text-xs font-bold py-8">Loading Certificate...</div>}>
                    <CertificateView
                      user={user}
                      learningMode={activeMode}
                      progress={progress}
                      onBack={() => guardedSetScreen({ name: 'rewards_vault' })}
                    />
                  </Suspense>
                </div>
              )}

              {screen.name === 'lesson' && (
                <div className="max-w-4xl mx-auto py-1">
                  <LessonViewer
                    stage={screen.stage}
                    lessons={lessons}
                    letters={letters}
                    volume={a11y.volume}
                    muted={a11y.muted}
                    reducedMotion={a11y.reducedMotion}
                    learningMode={effectiveUser.learningMode}
                    onToggleMute={() => setA11y((prev) => ({ ...prev, muted: !prev.muted }))}
                    onCompleteStage={handleCompleteStage}
                    onChangeStage={(s) => guardedSetScreen({ name: 'lesson', stage: s })}
                    onStartFirstGame={() => guardedSetScreen({ name: 'game', gameId: 'harf_dekho' })}
                    onBack={() => guardedSetScreen({ name: 'progress_map' })}
                  />
                </div>
              )}

              {screen.name === 'game' && screen.gameId === 'harf_dekho' && (() => {
                const nxt = getNextLevel01Target('harf_dekho');
                return (
                  <div className="max-w-4xl mx-auto py-1">
                    <HarfDekhoGame
                      letters={letters}
                      learningMode={effectiveUser.learningMode}
                      volume={a11y.volume}
                      muted={a11y.muted}
                      reducedMotion={a11y.reducedMotion}
                      nextLabel={nxt.label}
                      onNext={() => guardedSetScreen(nxt.target)}
                      onComplete={handleGameComplete}
                      onBack={() => guardedSetScreen({ name: 'mini_games' })}
                    />
                  </div>
                );
              })()}

              {screen.name === 'game' && screen.gameId === 'audio_pehchano' && (() => {
                const nxt = getNextLevel01Target('audio_pehchano');
                return (
                  <div className="max-w-4xl mx-auto py-1">
                    <AudioPehchanoGame
                      letters={letters}
                      initialVolume={a11y.volume}
                      initialMuted={a11y.muted}
                      reducedMotion={a11y.reducedMotion}
                      nextLabel={nxt.label}
                      onNext={() => guardedSetScreen(nxt.target)}
                      onComplete={handleGameComplete}
                      onBack={() => guardedSetScreen({ name: 'mini_games' })}
                    />
                  </div>
                );
              })()}

              {screen.name === 'game' && screen.gameId === 'harf_matching' && (() => {
                const nxt = getNextLevel01Target('harf_matching');
                return (
                  <div className="max-w-4xl mx-auto py-1">
                    <HarfMatchingGame
                      letters={letters}
                      volume={a11y.volume}
                      muted={a11y.muted}
                      reducedMotion={a11y.reducedMotion}
                      nextLabel={nxt.label}
                      onNext={() => guardedSetScreen(nxt.target)}
                      onComplete={handleGameComplete}
                      onBack={() => guardedSetScreen({ name: 'mini_games' })}
                    />
                  </div>
                );
              })()}

              {screen.name === 'game' && screen.gameId === 'missing_harf' && (() => {
                const nxt = getNextLevel01Target('missing_harf');
                return (
                  <div className="max-w-4xl mx-auto py-1">
                    <MissingHarfGame
                      letters={letters}
                      volume={a11y.volume}
                      muted={a11y.muted}
                      reducedMotion={a11y.reducedMotion}
                      nextLabel={nxt.label}
                      onNext={() => guardedSetScreen(nxt.target)}
                      onComplete={handleGameComplete}
                      onBack={() => guardedSetScreen({ name: 'mini_games' })}
                    />
                  </div>
                );
              })()}

              {screen.name === 'game' && screen.gameId === 'harf_hunt' && (() => {
                const nxt = getNextLevel01Target('harf_hunt');
                return (
                  <div className="max-w-4xl mx-auto py-1">
                    <HarfHuntGame
                      letters={letters}
                      volume={a11y.volume}
                      muted={a11y.muted}
                      reducedMotion={a11y.reducedMotion}
                      nextLabel={nxt.label}
                      onNext={() => guardedSetScreen(nxt.target)}
                      onComplete={handleGameComplete}
                      onBack={() => guardedSetScreen({ name: 'mini_games' })}
                    />
                  </div>
                );
              })()}

              {screen.name === 'final_test' && (
                <div className="max-w-4xl mx-auto py-1">
                  <FinalTest
                    letters={letters}
                    volume={a11y.volume}
                    muted={a11y.muted}
                    reducedMotion={a11y.reducedMotion}
                    onNextLevel={() => guardedSetScreen({ name: 'generic_level', levelNumber: 2 })}
                    onSubmitTest={handleFinalTestSubmit}
                    onBack={() => guardedSetScreen({ name: 'progress_map' })}
                  />
                </div>
              )}

              {screen.name === 'generic_lesson' && (() => {
                const lvl = getLevel02To20ByNumber(screen.levelNumber, activeMode);
                if (!lvl) return null;
                const overrides = getAdminLevelRuleOverrides();
                return (
                  <div className="max-w-4xl mx-auto py-1">
                    <Suspense fallback={<div className="text-center text-white text-xs font-bold py-8">Loading Lesson...</div>}>
                      <GenericLessonViewer
                      key={`gles_${lvl.id}_${activeMode}`}
                      level={lvl}
                      ruleOverride={overrides[lvl.id]}
                      volume={a11y.volume}
                      muted={a11y.muted}
                      onCompleteLesson={() => {
                        const next = markGenericLessonComplete(effectiveUser.id, lvl.id, activeMode);
                        setProgress(next);
                        pushAttemptToServer(next);
                      }}
                      onStartFirstGame={
                        lvl.activities[0]
                          ? () =>
                              guardedSetScreen({
                                name: 'generic_game',
                                levelNumber: lvl.levelNumber,
                                activityId: lvl.activities[0].id,
                              })
                          : undefined
                      }
                      onBack={() => setScreen({ name: 'progress_map' })}
                    />
                    </Suspense>
                  </div>
                );
              })()}

              {screen.name === 'generic_game' && (() => {
                const lvl = getLevel02To20ByNumber(screen.levelNumber, activeMode);
                const actIdx = lvl ? lvl.activities.findIndex((a) => a.id === screen.activityId) : -1;
                const act = actIdx >= 0 && lvl ? lvl.activities[actIdx] : undefined;
                if (!lvl || !act) return null;
                const lvlDoneMap = progress.levelsProgress?.[lvl.id]?.gamesCompleted || {};
                const remainingCandidates = [
                  ...lvl.activities.slice(actIdx + 1),
                  ...lvl.activities.slice(0, actIdx),
                ];
                const nextAct = remainingCandidates.find((a) => !lvlDoneMap[a.id]);
                return (
                  <div className="max-w-4xl mx-auto py-1">
                    <UniversalQuizGame
                      key={`${lvl.id}_${act.id}`}
                      levelTitle={`Level ${String(lvl.levelNumber).padStart(2, '0')}`}
                      activity={act}
                      learningMode={effectiveUser.learningMode}
                      volume={a11y.volume}
                      muted={a11y.muted}
                      reducedMotion={a11y.reducedMotion}
                      nextLabel={nextAct ? `Next Game (${nextAct.title})` : 'Start Final Assessment'}
                      onNext={() =>
                        guardedSetScreen(
                          nextAct
                            ? { name: 'generic_game', levelNumber: lvl.levelNumber, activityId: nextAct.id }
                            : { name: 'generic_final_test', levelNumber: lvl.levelNumber }
                        )
                      }
                      onComplete={(sessionKey, correctCount, totalCount, starsEarned) => {
                        const next = recordGenericActivityResult(
                          effectiveUser.id,
                          lvl.id,
                          act.id,
                          sessionKey,
                          correctCount,
                          totalCount,
                          starsEarned,
                          activeMode
                        );
                        setProgress(next);
                        pushAttemptToServer(next, {
                          levelNumber: lvl.levelNumber,
                          activityId: act.id,
                          isFinalTest: false,
                          correctCount,
                          totalCount,
                          starsEarned,
                          pointsEarned: correctCount * 10,
                        });
                      }}
                      onBack={() => guardedSetScreen({ name: 'mini_games' })}
                    />
                  </div>
                );
              })()}

              {screen.name === 'generic_final_test' && (() => {
                const lvl = getLevel02To20ByNumber(screen.levelNumber, activeMode);
                if (!lvl) return null;
                return (
                  <div className="max-w-4xl mx-auto py-1">
                    <Suspense fallback={<div className="text-center text-white text-xs font-bold py-8">Loading Final Test...</div>}>
                      <GenericFinalTest
                      key={`gft_${lvl.id}_${activeMode}`}
                      level={lvl}
                      studentName={effectiveUser.fullName}
                      volume={a11y.volume}
                      muted={a11y.muted}
                      reducedMotion={a11y.reducedMotion}
                      onNextLevel={
                        lvl.levelNumber < 50
                          ? () =>
                              guardedSetScreen({
                                name: 'generic_level',
                                levelNumber: lvl.levelNumber + 1,
                              })
                          : undefined
                      }
                      onSubmitTest={(sessionKey, correctCount, totalCount) => {
                        const next = recordGenericFinalTestResult(
                          effectiveUser.id,
                          lvl.id,
                          sessionKey,
                          correctCount,
                          totalCount,
                          activeMode
                        );
                        setProgress(next);
                        pushAttemptToServer(next, {
                          levelNumber: lvl.levelNumber,
                          activityId: `ft_${lvl.id}`,
                          isFinalTest: true,
                          correctCount,
                          totalCount,
                          starsEarned: Math.round((correctCount / Math.max(1, totalCount)) * 100) >= 80 ? 5 : 0,
                          pointsEarned: correctCount * 10,
                        });
                      }}
                      onBack={() => guardedSetScreen({ name: 'progress_map' })}
                    />
                    </Suspense>
                  </div>
                );
              })()}
            </GameWorldShell>
          );
        })()}

        {isAdminScreen && user && (
          <Suspense fallback={<div className="text-center text-emerald-900 text-sm font-bold py-12">Loading Admin Dashboard...</div>}>
            <AdminDashboard
              user={user}
              letters={letters}
              lessons={lessons}
              questions={questions}
              onLettersChange={setLetters}
              onLessonsChange={setLessons}
              onQuestionsChange={setQuestions}
            />
          </Suspense>
        )}
      </main>

      <GameSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        progress={progress}
        highestLevel={getHighestUnlockedLevel(progress)}
        language={language}
        onChangeLanguage={(lang) => {
          setLanguage(lang);
          saveAppLanguage(lang);
        }}
        onOpenDashboard={() => setScreen({ name: 'dashboard' })}
        onOpenCertificate={() => guardedSetScreen({ name: 'certificate' })}
        onOpenLogin={() => setScreen({ name: 'auth', tab: 'login' })}
        onLogout={handleLogout}
        onOpenSupport={() => setSupportOpen(true)}
      />

      <SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} />
    </div>
  );
}

export default App;
