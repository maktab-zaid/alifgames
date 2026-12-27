import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Gamepad2,
  Play,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import { AppLanguage, UI_STRINGS } from '../data/i18n';
import { LearningMode, StudentProgress, UserProfile } from '../types/qaidah';
import { GameWorldShell } from './GameWorldShell';

interface GameHomeScreenProps {
  user: UserProfile | null;
  progress: StudentProgress;
  highestLevel: number;
  language: AppLanguage;
  learningMode: LearningMode;
  muted: boolean;
  isFullscreen: boolean;
  onSwitchMode: (mode: LearningMode) => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onOpenSidebar: () => void;
  onPlayNow: () => void;
  onOpenAlphabet: () => void;
  onOpenLearn: () => void;
  onOpenQuran: () => void;
  onOpenIslamic: () => void;
  onOpenMiniGames: () => void;
  onOpenChallenges: () => void;
  onOpenRewards: () => void;
  onOpenProgress: () => void;
  onOpenRank: () => void;
  onOpenHarfRunner: () => void;
}

export const GameHomeScreen: React.FC<GameHomeScreenProps> = ({
  user,
  progress,
  highestLevel,
  language,
  learningMode,
  muted,
  isFullscreen,
  onSwitchMode,
  onToggleMute,
  onToggleFullscreen,
  onOpenSidebar,
  onPlayNow,
  onOpenAlphabet,
  onOpenLearn,
  onOpenQuran,
  onOpenIslamic,
  onOpenMiniGames,
  onOpenChallenges,
  onOpenRewards,
  onOpenProgress,
  onOpenRank,
  onOpenHarfRunner,
}) => {
  const t = UI_STRINGS[language];
  const [showWelcomeHint, setShowWelcomeHint] = useState<boolean>(() => {
    try {
      return !sessionStorage.getItem('qq_home_guide_seen');
    } catch {
      return false;
    }
  });

  const dismissWelcomeHint = () => {
    setShowWelcomeHint(false);
    try {
      sessionStorage.setItem('qq_home_guide_seen', '1');
    } catch {
      // ignore
    }
  };

  const tiles = [
    {
      id: 'alpha',
      label: t.arabicAlphabet,
      icon: (
        <div className="flex items-center gap-0.5 whitespace-nowrap font-arabic text-[11px] sm:text-xs font-extrabold leading-none">
          <span className="bg-amber-400 text-[#103B2E] px-1 py-0.5 rounded shadow-sm">أ</span>
          <span className="bg-pink-400 text-white px-1 py-0.5 rounded shadow-sm">ب</span>
          <span className="bg-sky-300 text-[#103B2E] px-1 py-0.5 rounded shadow-sm">ت</span>
        </div>
      ),
      grad: 'from-sky-400 via-sky-500 to-blue-700 border-sky-200 border-b-blue-900',
      onClick: onOpenAlphabet,
    },
    {
      id: 'qaida',
      label: t.qaidaLearning,
      icon: <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-white drop-shadow" />,
      grad: 'from-amber-300 via-amber-500 to-orange-600 border-amber-100 border-b-orange-800',
      onClick: onOpenLearn,
    },
    {
      id: 'quran',
      label: t.quranLearning,
      icon: <span className="text-base sm:text-lg drop-shadow">📖</span>,
      grad: 'from-violet-400 via-violet-500 to-purple-700 border-violet-200 border-b-purple-900',
      onClick: onOpenQuran,
    },
    {
      id: 'islamic',
      label: t.islamicKnowledge,
      icon: <span className="text-base sm:text-lg drop-shadow">🕌</span>,
      grad: 'from-emerald-400 via-emerald-500 to-teal-700 border-emerald-200 border-b-teal-900',
      onClick: onOpenIslamic,
    },
    {
      id: 'games',
      label: t.miniGames,
      icon: <Gamepad2 className="w-4 h-4 sm:w-5 sm:h-5 text-white drop-shadow" />,
      grad: 'from-pink-400 via-pink-500 to-rose-600 border-pink-200 border-b-rose-800',
      onClick: onOpenMiniGames,
    },
    {
      id: 'chal',
      label: t.challenges,
      icon: <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-white drop-shadow" />,
      grad: 'from-cyan-400 via-teal-500 to-cyan-700 border-cyan-200 border-b-cyan-900',
      onClick: onOpenChallenges,
    },
    {
      id: 'rew',
      label: t.rewards,
      icon: <Star className="w-4 h-4 sm:w-5 sm:h-5 text-white fill-current drop-shadow" />,
      grad: 'from-indigo-400 via-purple-500 to-indigo-700 border-indigo-200 border-b-indigo-900',
      onClick: onOpenRewards,
    },
    {
      id: 'prog',
      label: t.progress,
      icon: <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-white drop-shadow" />,
      grad: 'from-yellow-400 via-amber-500 to-orange-600 border-yellow-100 border-b-orange-800',
      onClick: onOpenProgress,
    },
  ];

  return (
    <GameWorldShell
      user={user}
      progress={progress}
      highestLevel={highestLevel}
      language={language}
      muted={muted}
      isFullscreen={isFullscreen}
      activeTab="home"
      learningMode={learningMode}
      onSwitchMode={onSwitchMode}
      onToggleMute={onToggleMute}
      onToggleFullscreen={onToggleFullscreen}
      onOpenSidebar={onOpenSidebar}
      onOpenLevels={onOpenProgress}
      onTabHome={onPlayNow}
      onTabLearn={onOpenLearn}
      onTabPlay={onPlayNow}
      onTabRank={onOpenRank}
      onTabRewards={onOpenRewards}
    >
      <div className="flex flex-col items-center justify-between h-full py-1 gap-1.5">
        {/* Returning / New Kid Quick Onboarding Banner */}
        {showWelcomeHint && (
          <div className="max-w-md w-full bg-[#103B2E]/90 border border-[#D6AD55] rounded-2xl px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] font-bold text-amber-100 shadow-lg animate-pop">
            <span>
              {progress.stars > 0
                ? `MashaAllah! Aap Level ${highestLevel} (${progress.stars} ⭐) par hain — PLAY dabayein!`
                : 'Assalamu Alaikum! Shuru karne ke liye bada hara PLAY button dabayein!'}
            </span>
            <button
              type="button"
              onClick={dismissWelcomeHint}
              className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center shrink-0"
              aria-label="Close"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Home-Only Golden Arch Title + Huge Glowing 3D PLAY Button */}
        <div className="flex flex-col items-center justify-center text-center my-auto">
          <div className="card-3d-bevel bg-gradient-to-b from-[#175e4a]/95 via-[#0f4436]/95 to-[#092920]/95 border-2 border-[#D6AD55] rounded-t-[40px] rounded-b-2xl px-6 py-2">
            <h1 className="font-cartoon text-xl sm:text-3xl font-extrabold tracking-tight text-amber-100 drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">
              Qaidah Perfect
            </h1>
            <div className="text-[10px] sm:text-xs font-extrabold uppercase tracking-widest text-[#FDE68A]">
              {t.subtitle}
            </div>
          </div>

          <button
            type="button"
            onClick={onPlayNow}
            className="btn-3d btn-3d-glow mt-2 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-b from-emerald-400 via-green-500 to-green-700 border-4 border-[#FDE68A] border-b-[#14532d] flex items-center justify-center animate-next-wiggle"
            aria-label="Play Game"
          >
            <Play className="w-9 h-9 sm:w-11 sm:h-11 text-white fill-current ml-1 drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)]" />
          </button>

          <div className="btn-3d -mt-2 z-20 bg-gradient-to-b from-[#a855f7] via-[#7e22ce] to-[#581c87] border-2 border-[#FDE68A] border-b-[#3b0764] text-white font-cartoon font-extrabold text-xs sm:text-sm px-5 py-0.5 rounded-full">
            {t.level} {highestLevel} • {t.play}
          </div>

          {/* Separate 3D Game Box: Harf Adventure 3D – حروف کی دوڑ */}
          <button
            type="button"
            onClick={onOpenHarfRunner}
            className="btn-3d mt-2 bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 border-2 border-white border-b-orange-800 text-[#103B2E] px-4 py-1.5 rounded-2xl flex items-center gap-2.5 shadow-lg"
          >
            <span className="text-base leading-none">🏃</span>
            <div className="text-left leading-tight">
              <div className="text-[11px] sm:text-xs font-extrabold">
                Harf Adventure 3D – <span className="font-arabic">حروف کی دوڑ</span>
              </div>
              <div className="text-[9px] font-bold text-amber-950/80">
                3D Islamic Learning Runner • 14 Levels ▶
              </div>
            </div>
          </button>
        </div>

        {/* 4x2 3D Glossy Game Tiles Grid */}
        <div className="w-full max-w-2xl mx-auto shrink-0">
          <div className="card-3d-bevel bg-gradient-to-b from-[#fbf5e8]/95 to-[#e6d7b9]/95 border-2 border-[#D6AD55] border-b-[5px] border-b-[#9c7930] rounded-2xl p-1.5 sm:p-2">
            <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
              {tiles.map((tile) => (
                <button
                  key={tile.id}
                  type="button"
                  onClick={tile.onClick}
                  className={`btn-3d rounded-xl bg-gradient-to-b ${tile.grad} border p-1 sm:p-1.5 flex flex-col items-center justify-center gap-1 min-h-[56px] sm:min-h-[64px]`}
                >
                  <div className="h-6 sm:h-7 flex items-center justify-center">
                    {tile.icon}
                  </div>
                  <span className="font-cartoon text-[9px] sm:text-[11px] font-bold text-white leading-tight text-center line-clamp-2 drop-shadow-sm">
                    {tile.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </GameWorldShell>
  );
};
