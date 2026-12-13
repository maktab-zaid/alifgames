import React from 'react';
import {
  BarChart3,
  BookOpen,
  Gamepad2,
  Play,
  Star,
  Trophy,
} from 'lucide-react';
import { AppLanguage, UI_STRINGS } from '../data/i18n';
import { StudentProgress, UserProfile } from '../types/qaidah';
import { GameWorldShell } from './GameWorldShell';

interface GameHomeScreenProps {
  user: UserProfile | null;
  progress: StudentProgress;
  highestLevel: number;
  language: AppLanguage;
  muted: boolean;
  isFullscreen: boolean;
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
}

export const GameHomeScreen: React.FC<GameHomeScreenProps> = ({
  user,
  progress,
  highestLevel,
  language,
  muted,
  isFullscreen,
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
}) => {
  const t = UI_STRINGS[language];

  const tiles = [
    {
      id: 'alpha',
      label: t.arabicAlphabet,
      icon: <span className="font-arabic text-base sm:text-lg font-extrabold text-white">أ ب ت</span>,
      grad: 'from-sky-400 via-sky-500 to-blue-600 border-sky-200 border-b-blue-800',
      onClick: onOpenAlphabet,
    },
    {
      id: 'qaida',
      label: t.qaidaLearning,
      icon: <BookOpen className="w-5 h-5 text-white drop-shadow" />,
      grad: 'from-amber-300 via-amber-500 to-orange-600 border-amber-100 border-b-orange-800',
      onClick: onOpenLearn,
    },
    {
      id: 'quran',
      label: t.quranLearning,
      icon: <span className="text-lg drop-shadow">📖</span>,
      grad: 'from-violet-400 via-violet-500 to-purple-700 border-violet-200 border-b-purple-900',
      onClick: onOpenQuran,
    },
    {
      id: 'islamic',
      label: t.islamicKnowledge,
      icon: <span className="text-lg drop-shadow">🕌</span>,
      grad: 'from-emerald-400 via-emerald-500 to-teal-700 border-emerald-200 border-b-teal-900',
      onClick: onOpenIslamic,
    },
    {
      id: 'games',
      label: t.miniGames,
      icon: <Gamepad2 className="w-5 h-5 text-white drop-shadow" />,
      grad: 'from-pink-400 via-pink-500 to-rose-600 border-pink-200 border-b-rose-800',
      onClick: onOpenMiniGames,
    },
    {
      id: 'chal',
      label: t.challenges,
      icon: <Trophy className="w-5 h-5 text-white drop-shadow" />,
      grad: 'from-yellow-400 via-amber-500 to-yellow-700 border-yellow-100 border-b-amber-900',
      onClick: onOpenChallenges,
    },
    {
      id: 'rew',
      label: t.rewards,
      icon: <Star className="w-5 h-5 text-white fill-current drop-shadow" />,
      grad: 'from-indigo-400 via-indigo-500 to-blue-700 border-indigo-200 border-b-blue-900',
      onClick: onOpenRewards,
    },
    {
      id: 'prog',
      label: t.progress,
      icon: <BarChart3 className="w-5 h-5 text-white drop-shadow" />,
      grad: 'from-cyan-400 via-cyan-500 to-teal-700 border-cyan-200 border-b-teal-900',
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
      onToggleMute={onToggleMute}
      onToggleFullscreen={onToggleFullscreen}
      onOpenSidebar={onOpenSidebar}
      onTabHome={onPlayNow}
      onTabLearn={onOpenLearn}
      onTabPlay={onPlayNow}
      onTabRank={onOpenRank}
      onTabRewards={onOpenRewards}
    >
      <div className="flex flex-col items-center justify-between h-full py-1 gap-2">
        {/* Center Hero: 3D Golden Arch Crest + Huge Tactile Green PLAY Button */}
        <div className="flex flex-col items-center justify-center text-center my-auto">
          <div className="card-3d-bevel bg-gradient-to-b from-[#1a5c49] via-[#134637] to-[#0b2b22] border-2 border-[#D6AD55] rounded-t-[44px] rounded-b-2xl px-7 py-2.5">
            <div className="text-xl leading-none mb-0.5 drop-shadow">📖</div>
            <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-amber-100 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
              Qaidah Perfect
            </h1>
            <div className="text-[10px] sm:text-xs font-extrabold uppercase tracking-widest text-[#FDE68A]">
              {t.subtitle}
            </div>
          </div>

          <button
            type="button"
            onClick={onPlayNow}
            className="btn-3d mt-2.5 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-b from-emerald-400 via-green-500 to-green-700 border-4 border-[#FDE68A] border-b-[#14532d] flex items-center justify-center animate-next-wiggle"
            aria-label="Play Game"
          >
            <Play className="w-11 h-11 sm:w-12 sm:h-12 text-white fill-current ml-1 drop-shadow-[0_3px_4px_rgba(0,0,0,0.4)]" />
          </button>

          <div className="btn-3d -mt-2.5 z-20 bg-gradient-to-b from-[#FDE68A] via-[#D6AD55] to-[#b88928] border-2 border-white/80 border-b-[#785712] text-[#103B2E] font-extrabold text-xs sm:text-sm px-5 py-1 rounded-full">
            {t.level} {highestLevel} • {t.play}
          </div>
        </div>

        {/* 4x2 3D Stone-Framed Colorful Game Tiles */}
        <div className="w-full max-w-2xl mx-auto">
          <div className="card-3d-bevel bg-gradient-to-b from-[#fbf5e8] to-[#e9dec6] border-2 border-[#D6AD55] border-b-[5px] border-b-[#9c7930] rounded-2xl p-2 sm:p-2.5">
            <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
              {tiles.map((tile) => (
                <button
                  key={tile.id}
                  type="button"
                  onClick={tile.onClick}
                  className={`btn-3d rounded-xl bg-gradient-to-b ${tile.grad} border p-1.5 sm:p-2 flex flex-col items-center justify-center gap-1 min-h-[60px] sm:min-h-[68px]`}
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/25 shadow-inner flex items-center justify-center">
                    {tile.icon}
                  </div>
                  <span className="text-[9px] sm:text-[11px] font-extrabold text-white leading-tight text-center line-clamp-2 drop-shadow-sm">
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
