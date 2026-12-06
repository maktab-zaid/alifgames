import React, { useEffect, useState } from 'react';
import { LogOut, ShieldCheck, SlidersHorizontal, BookOpen, Volume2, VolumeX } from 'lucide-react';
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
  updateUserLearningMode,
} from './services/storageService';
import { fetchCloudAudioRegistry } from './services/audioService';
import { getLevel02To20ByNumber } from './data/levelsRegistry';
import { WelcomeScreen } from './components/WelcomeScreen';
import { AuthScreen } from './components/AuthScreen';
import { Dashboard } from './components/Dashboard';
import { Level01Hub } from './components/Level01Hub';
import { LessonViewer } from './components/LessonViewer';
import { HarfDekhoGame } from './components/games/HarfDekhoGame';
import { AudioPehchanoGame } from './components/games/AudioPehchanoGame';
import { HarfMatchingGame } from './components/games/HarfMatchingGame';
import { MissingHarfGame } from './components/games/MissingHarfGame';
import { HarfHuntGame } from './components/games/HarfHuntGame';
import { FinalTest } from './components/FinalTest';
import { AdminDashboard } from './components/AdminDashboard';
import { AccessibilityBar } from './components/AccessibilityBar';
import { GenericLevelHub } from './components/GenericLevelHub';
import { GenericLessonViewer } from './components/GenericLessonViewer';
import { UniversalQuizGame } from './components/games/UniversalQuizGame';
import { GenericFinalTest } from './components/GenericFinalTest';
import { FooterCredit } from './components/FooterCredit';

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
  | { name: 'admin' };

export function App() {
  const [user, setUser] = useState<UserProfile | null>(() => getCurrentUser());
  const [screen, setScreen] = useState<ScreenState>(() => {
    const existing = getCurrentUser();
    if (!existing) return { name: 'welcome' };
    return existing.role === 'admin' ? { name: 'admin' } : { name: 'dashboard' };
  });

  const [letters, setLetters] = useState<QaidahLetter[]>(() => getLevel01Letters());
  const [lessons, setLessons] = useState<QaidahLesson[]>(() => getLevel01Lessons());
  const [questions, setQuestions] = useState<QaidahQuestion[]>(() => getLevel01Questions());
  const [progress, setProgress] = useState<StudentProgress>(() =>
    getStudentProgress(getCurrentUser()?.id || 'guest')
  );
  const [a11y, setA11y] = useState<AccessibilitySettings>(() => getAccessibilitySettings());
  const [showA11y, setShowA11y] = useState(false);
  const [routeGuardMsg, setRouteGuardMsg] = useState('');
  const [authErrorMsg, setAuthErrorMsg] = useState('');

  // Bootstrap: load Cloudflare R2/D1 audio registry + server-side Google OAuth session
  useEffect(() => {
    fetchCloudAudioRegistry();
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
        if (res.user.role === 'admin') {
          setScreen({ name: 'admin' });
        } else {
          setProgress(getStudentProgress(res.user.id));
          setScreen({ name: 'dashboard' });
        }
      }
    });
  }, []);

  // Guarded navigation: prevents direct URL/hash bypass to locked levels or admin
  const guardedSetScreen = (next: ScreenState) => {
    setRouteGuardMsg('');
    if (
      next.name === 'generic_level' ||
      next.name === 'generic_lesson' ||
      next.name === 'generic_game' ||
      next.name === 'generic_final_test'
    ) {
      if (!user || !isLevelUnlocked(progress, next.levelNumber)) {
        setRouteGuardMsg(
          `Access Denied: Level ${String(next.levelNumber).padStart(2, '0')} is locked. Pass the previous level's Final Test with 80%+ to unlock.`
        );
        setScreen(user ? { name: 'dashboard' } : { name: 'welcome' });
        return;
      }
    }
    if (next.name === 'admin' && (!user || user.role !== 'admin')) {
      setRouteGuardMsg('Access Denied: Administrator authentication required.');
      setScreen(user ? { name: 'dashboard' } : { name: 'welcome' });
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

  const handleAuthSuccess = (loggedUser: UserProfile) => {
    setUser(loggedUser);
    if (loggedUser.role === 'admin') {
      setScreen({ name: 'admin' });
    } else {
      setProgress(getStudentProgress(loggedUser.id));
      setScreen({ name: 'dashboard' });
    }
  };

  const handleLogout = async () => {
    await logoutServerAndLocal();
    setUser(null);
    setScreen({ name: 'welcome' });
  };

  const handleChangeMode = (mode: LearningMode) => {
    const updated = updateUserLearningMode(mode);
    if (updated) setUser(updated);
  };

  const handleCompleteStage = (stage: 1 | 2 | 3) => {
    if (!user) return;
    setProgress(markLessonStageComplete(user.id, stage));
  };

  const handleGameComplete = (result: GameResultPayload) => {
    if (!user) return;
    setProgress(recordGameResult(user.id, result));
  };

  const handleFinalTestSubmit = (sessionKey: string, correct: number, total: number) => {
    if (!user) return;
    setProgress(recordFinalTestResult(user.id, sessionKey, correct, total));
  };

  return (
    <div
      className={`min-h-screen islamic-pattern-bg flex flex-col ${
        a11y.highContrast ? 'high-contrast' : ''
      } ${a11y.reducedMotion ? 'reduced-motion' : ''}`}
    >
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-emeraldBrand/10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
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
          <div className="max-w-6xl mx-auto px-4 pb-3">
            <AccessibilityBar settings={a11y} onChange={setA11y} />
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {routeGuardMsg && (
          <div className="mb-4 bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm font-bold px-4 py-3 rounded-2xl">
            {routeGuardMsg}
          </div>
        )}
        {screen.name === 'welcome' && (
          <WelcomeScreen
            onStartLearning={() => setScreen({ name: 'auth', tab: 'register' })}
            onLogin={() => setScreen({ name: 'auth', tab: 'login' })}
            onExploreCourse={() => setScreen({ name: 'auth', tab: 'register' })}
          />
        )}

        {screen.name === 'auth' && (
          <AuthScreen
            initialTab={screen.tab}
            initialError={authErrorMsg}
            onSuccess={handleAuthSuccess}
            onBack={() => {
              setAuthErrorMsg('');
              setScreen({ name: 'welcome' });
            }}
          />
        )}

        {screen.name === 'dashboard' && user && user.role === 'student' && (
          <Dashboard
            user={user}
            progress={progress}
            onOpenLevel={(lvlNum) =>
              guardedSetScreen(
                lvlNum === 1 ? { name: 'level01' } : { name: 'generic_level', levelNumber: lvlNum }
              )
            }
            onChangeMode={handleChangeMode}
          />
        )}

        {screen.name === 'level01' && user && user.role === 'student' && (
          <Level01Hub
            lessons={lessons}
            progress={progress}
            learningMode={user.learningMode}
            onBackToDashboard={() => setScreen({ name: 'dashboard' })}
            onStartLesson={(stage) => setScreen({ name: 'lesson', stage })}
            onStartGame={(gameId) => setScreen({ name: 'game', gameId })}
            onStartFinalTest={() => setScreen({ name: 'final_test' })}
          />
        )}

        {screen.name === 'lesson' && user && (
          <LessonViewer
            stage={screen.stage}
            lessons={lessons}
            letters={letters}
            volume={a11y.volume}
            muted={a11y.muted}
            reducedMotion={a11y.reducedMotion}
            learningMode={user.learningMode}
            onToggleMute={() => setA11y((prev) => ({ ...prev, muted: !prev.muted }))}
            onCompleteStage={handleCompleteStage}
            onChangeStage={(s) => setScreen({ name: 'lesson', stage: s })}
            onBack={() => setScreen({ name: 'level01' })}
          />
        )}

        {screen.name === 'game' && user && screen.gameId === 'harf_dekho' && (
          <HarfDekhoGame
            letters={letters}
            learningMode={user.learningMode}
            volume={a11y.volume}
            muted={a11y.muted}
            reducedMotion={a11y.reducedMotion}
            onComplete={handleGameComplete}
            onBack={() => setScreen({ name: 'level01' })}
          />
        )}

        {screen.name === 'game' && user && screen.gameId === 'audio_pehchano' && (
          <AudioPehchanoGame
            letters={letters}
            initialVolume={a11y.volume}
            initialMuted={a11y.muted}
            reducedMotion={a11y.reducedMotion}
            onComplete={handleGameComplete}
            onBack={() => setScreen({ name: 'level01' })}
          />
        )}

        {screen.name === 'game' && user && screen.gameId === 'harf_matching' && (
          <HarfMatchingGame
            letters={letters}
            volume={a11y.volume}
            muted={a11y.muted}
            reducedMotion={a11y.reducedMotion}
            onComplete={handleGameComplete}
            onBack={() => setScreen({ name: 'level01' })}
          />
        )}

        {screen.name === 'game' && user && screen.gameId === 'missing_harf' && (
          <MissingHarfGame
            letters={letters}
            volume={a11y.volume}
            muted={a11y.muted}
            reducedMotion={a11y.reducedMotion}
            onComplete={handleGameComplete}
            onBack={() => setScreen({ name: 'level01' })}
          />
        )}

        {screen.name === 'game' && user && screen.gameId === 'harf_hunt' && (
          <HarfHuntGame
            letters={letters}
            volume={a11y.volume}
            muted={a11y.muted}
            reducedMotion={a11y.reducedMotion}
            onComplete={handleGameComplete}
            onBack={() => setScreen({ name: 'level01' })}
          />
        )}

        {screen.name === 'final_test' && user && (
          <FinalTest
            letters={letters}
            volume={a11y.volume}
            muted={a11y.muted}
            reducedMotion={a11y.reducedMotion}
            onSubmitTest={handleFinalTestSubmit}
            onBack={() => setScreen({ name: 'level01' })}
          />
        )}

        {screen.name === 'generic_level' && user && (() => {
          const lvl = getLevel02To20ByNumber(screen.levelNumber);
          if (!lvl) return null;
          return (
            <GenericLevelHub
              level={lvl}
              progress={progress}
              learningMode={user.learningMode}
              onBackToDashboard={() => setScreen({ name: 'dashboard' })}
              onStartLesson={() => setScreen({ name: 'generic_lesson', levelNumber: lvl.levelNumber })}
              onStartActivity={(activityId) =>
                setScreen({ name: 'generic_game', levelNumber: lvl.levelNumber, activityId })
              }
              onStartFinalTest={() =>
                setScreen({ name: 'generic_final_test', levelNumber: lvl.levelNumber })
              }
            />
          );
        })()}

        {screen.name === 'generic_lesson' && user && (() => {
          const lvl = getLevel02To20ByNumber(screen.levelNumber);
          if (!lvl) return null;
          const overrides = getAdminLevelRuleOverrides();
          return (
            <GenericLessonViewer
              level={lvl}
              ruleOverride={overrides[lvl.id]}
              volume={a11y.volume}
              muted={a11y.muted}
              onCompleteLesson={() => setProgress(markGenericLessonComplete(user.id, lvl.id))}
              onBack={() => setScreen({ name: 'generic_level', levelNumber: lvl.levelNumber })}
            />
          );
        })()}

        {screen.name === 'generic_game' && user && (() => {
          const lvl = getLevel02To20ByNumber(screen.levelNumber);
          const act = lvl?.activities.find((a) => a.id === screen.activityId);
          if (!lvl || !act) return null;
          return (
            <UniversalQuizGame
              levelTitle={`Level ${String(lvl.levelNumber).padStart(2, '0')}`}
              activity={act}
              volume={a11y.volume}
              muted={a11y.muted}
              reducedMotion={a11y.reducedMotion}
              onComplete={(sessionKey, correctCount, totalCount, starsEarned) =>
                setProgress(
                  recordGenericActivityResult(
                    user.id,
                    lvl.id,
                    act.id,
                    sessionKey,
                    correctCount,
                    totalCount,
                    starsEarned
                  )
                )
              }
              onBack={() => setScreen({ name: 'generic_level', levelNumber: lvl.levelNumber })}
            />
          );
        })()}

        {screen.name === 'generic_final_test' && user && (() => {
          const lvl = getLevel02To20ByNumber(screen.levelNumber);
          if (!lvl) return null;
          return (
            <GenericFinalTest
              level={lvl}
              studentName={user.fullName}
              volume={a11y.volume}
              muted={a11y.muted}
              reducedMotion={a11y.reducedMotion}
              onSubmitTest={(sessionKey, correctCount, totalCount) =>
                setProgress(
                  recordGenericFinalTestResult(user.id, lvl.id, sessionKey, correctCount, totalCount)
                )
              }
              onBack={() => setScreen({ name: 'generic_level', levelNumber: lvl.levelNumber })}
            />
          );
        })()}

        {screen.name === 'admin' && user && (
          <AdminDashboard
            user={user}
            letters={letters}
            lessons={lessons}
            questions={questions}
            onLettersChange={setLetters}
            onLessonsChange={setLessons}
            onQuestionsChange={setQuestions}
          />
        )}
      </main>

      <FooterCredit />
    </div>
  );
}

export default App;
