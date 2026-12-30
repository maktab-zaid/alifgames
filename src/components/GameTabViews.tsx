import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Gamepad2,
  Lock,
  Map,
  Pencil,
  Play,
  RefreshCw,
  Sparkles,
  Star,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import { ALL_50_LEVELS } from '../data/curriculum';
import { computeAchievements, ServerAchievementRecord } from '../data/achievements';
import { LEVEL_01_GAMES } from '../data/level01';
import { getLevel02To20ByNumber } from '../data/levelsRegistry';
import { fetchAchievements, syncAchievements } from '../services/achievementsService';
import {
  fetchLeaderboard,
  LeaderboardResponse,
  syncMyLeaderboardProgress,
} from '../services/leaderboardService';
import {
  getGuestAvatarUrl,
  getGuestDisplayName,
  isLevelUnlocked,
  setGuestAvatarUrl,
  setGuestDisplayName,
} from '../services/storageService';
import { GameType, LearningMode, StudentProgress, UserProfile } from '../types/qaidah';

export const ComingSoon3DView: React.FC<{
  topic: 'quran' | 'islamic';
  onStartQaida: () => void;
}> = ({ topic, onStartQaida }) => {
  const isQuran = topic === 'quran';
  return (
    <div className="max-w-md w-full mx-auto card-3d-bevel bg-gradient-to-b from-[#174d3d] to-[#0c2c22] border-2 border-[#D6AD55] rounded-3xl p-6 text-center space-y-4 animate-pop">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-b from-amber-300 to-[#D6AD55] border-2 border-white/70 flex items-center justify-center text-3xl shadow-lg">
        {isQuran ? '📖' : '🕌'}
      </div>
      <span className="inline-block text-[11px] font-extrabold uppercase tracking-widest bg-amber-400/20 text-[#FDE68A] border border-[#D6AD55]/50 px-3 py-1 rounded-full">
        Coming Soon ✨
      </span>
      <h2 className="text-2xl font-extrabold text-white">
        {isQuran ? 'Quran Learning' : 'Islamic Knowledge'}
      </h2>
      <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
        {isQuran
          ? 'InshaAllah jald hi is section mein Chhoti Suratein aur Tajweed ke saath Quran padhne ke interactive levels aayenge!'
          : 'InshaAllah jald hi is section mein Masnoon Duain, Kalime, aur Pyare Islami Qisse & Sawal-Jawab shuru honge!'}
      </p>
      <button
        type="button"
        onClick={onStartQaida}
        className="btn-3d w-full bg-gradient-to-b from-emerald-400 to-green-600 border border-emerald-200 border-b-green-900 text-white font-extrabold py-3 rounded-2xl text-sm flex items-center justify-center gap-2"
      >
        <Play className="w-4 h-4 fill-current" /> Tab Tak Qaidah Khelein
      </button>
    </div>
  );
};

export const MiniGames3DView: React.FC<{
  highestLevel: number;
  learningMode?: LearningMode;
  progress: StudentProgress;
  onStartLevel01Game: (gameId: GameType) => void;
  onStartGenericGame: (levelNumber: number, activityId: string) => void;
  onStartFinalTest?: (levelNumber: number) => void;
  onOpenAllLevels: () => void;
}> = ({
  highestLevel,
  learningMode = 'kids',
  progress,
  onStartLevel01Game,
  onStartGenericGame,
  onStartFinalTest,
  onOpenAllLevels,
}) => {
  const genericLvl = highestLevel >= 2 ? getLevel02To20ByNumber(highestLevel, learningMode) : undefined;
  const themes = [
    'from-sky-400 to-blue-600 border-b-blue-900',
    'from-amber-400 to-orange-600 border-b-orange-900',
    'from-pink-400 to-rose-600 border-b-rose-900',
    'from-emerald-400 to-teal-600 border-b-teal-900',
    'from-violet-400 to-purple-600 border-b-purple-900',
  ];

  return (
    <div className="max-w-2xl w-full mx-auto card-3d-bevel bg-gradient-to-b from-[#fbf5e8] to-[#ede2c8] text-[#103B2E] border-2 border-[#D6AD55] rounded-3xl p-4 sm:p-5 space-y-3 animate-pop">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-[#145A42] text-[#D6AD55] flex items-center justify-center">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold leading-tight">
              Mini Games • Level {String(highestLevel).padStart(2, '0')}
            </h2>
            <p className="text-[11px] text-slate-600">Chhote-chhote sawal-jawab &amp; quiz khelein</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenAllLevels}
          className="text-xs font-extrabold text-[#145A42] bg-white border border-[#145A42]/30 px-3 py-1.5 rounded-xl"
        >
          All Levels
        </button>
      </div>

      {highestLevel === 1 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {LEVEL_01_GAMES.map((g, idx) => {
            const rec = progress.gamesCompleted[g.id];
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => onStartLevel01Game(g.id)}
                className={`btn-3d rounded-2xl bg-gradient-to-b ${themes[idx % themes.length]} border border-white/50 text-white p-3 text-left flex flex-col justify-between min-h-[92px]`}
              >
                <div className="flex items-center justify-between text-[10px] font-extrabold opacity-90">
                  <span>GAME 0{idx + 1}</span>
                  <span>{rec ? '⭐'.repeat(rec.stars) : '☆☆☆'}</span>
                </div>
                <div className="text-xs sm:text-sm font-extrabold leading-tight mt-1">{g.title}</div>
                <div className="text-[10px] font-bold bg-black/20 rounded-lg px-2 py-0.5 self-start mt-1.5">
                  {rec ? 'Play Again ▶' : 'Khelo ▶'}
                </div>
              </button>
            );
          })}
        </div>
      ) : genericLvl ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {genericLvl.activities.map((act, idx) => {
            const rec = progress.levelsProgress?.[genericLvl.id]?.gamesCompleted?.[act.id];
            return (
              <button
                key={act.id}
                type="button"
                onClick={() => onStartGenericGame(genericLvl.levelNumber, act.id)}
                className={`btn-3d rounded-2xl bg-gradient-to-b ${themes[idx % themes.length]} border border-white/50 text-white p-3 text-left flex flex-col justify-between min-h-[92px]`}
              >
                <div className="flex items-center justify-between text-[10px] font-extrabold opacity-90">
                  <span>GAME 0{idx + 1}</span>
                  <span>{rec ? '⭐'.repeat(rec.stars) : '☆☆☆'}</span>
                </div>
                <div className="text-xs sm:text-sm font-extrabold leading-tight mt-1">{act.title}</div>
                <div className="text-[10px] font-bold bg-black/20 rounded-lg px-2 py-0.5 self-start mt-1.5">
                  {rec ? 'Play Again ▶' : 'Khelo ▶'}
                </div>
              </button>
            );
          })}
        </div>
      ) : null}

      {onStartFinalTest && (
        <button
          type="button"
          onClick={() => onStartFinalTest(highestLevel)}
          className="btn-3d w-full bg-gradient-to-r from-[#145A42] via-emerald-700 to-[#0e3e2e] border-2 border-[#D6AD55] border-b-[#071f17] text-white rounded-2xl px-4 py-3 flex items-center justify-between gap-2 shadow-lg"
        >
          <div className="flex items-center gap-2.5 text-left">
            <span className="text-xl">🏆</span>
            <div>
              <div className="text-xs sm:text-sm font-extrabold text-amber-200">
                Final Test • Level {String(highestLevel).padStart(2, '0')}
              </div>
              <div className="text-[10px] text-emerald-100">
                80%+ score laayein aur agla level turant unlock karein!
              </div>
            </div>
          </div>
          <span className="bg-amber-300 text-[#103B2E] text-xs font-extrabold px-3 py-1 rounded-full shrink-0">
            Start ▶
          </span>
        </button>
      )}
    </div>
  );
};

export const ProgressMap3DView: React.FC<{
  highestLevel: number;
  learningMode?: LearningMode;
  progress: StudentProgress;
  defaultAction?: 'play' | 'learn';
  scope?: 'all' | 'play' | 'learn';
  onOpenLevel: (levelNumber: number) => void;
  onLearnLevel?: (levelNumber: number) => void;
}> = ({
  highestLevel,
  learningMode = 'kids',
  progress,
  defaultAction = 'play',
  scope = 'all',
  onOpenLevel,
  onLearnLevel,
}) => {
  const activeLevels = ALL_50_LEVELS;
  const [actionMode, setActionMode] = React.useState<'play' | 'learn'>(
    scope === 'learn' ? 'learn' : scope === 'play' ? 'play' : defaultAction
  );

  React.useEffect(() => {
    if (scope === 'learn') setActionMode('learn');
    else if (scope === 'play') setActionMode('play');
  }, [scope]);

  const isLearn = scope === 'learn' ? true : scope === 'play' ? false : actionMode === 'learn';
  return (
    <div className="max-w-3xl w-full mx-auto card-3d-royal text-white rounded-3xl p-3.5 sm:p-5 space-y-3 animate-pop max-h-[78dvh] flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isLearn ? 'tile-3d-blue' : 'tile-3d-teal'}`}>
            <Map className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold leading-tight text-white">
              {isLearn ? 'Learn Levels 01–50' : 'Play Game Levels 01–50'} ({learningMode.toUpperCase()})
            </h2>
            <p className="text-[11px] text-sky-200">
              {isLearn
                ? 'Pehle Harf dekhein, sunein aur bolkar seekhein'
                : `Current: Level ${String(highestLevel).padStart(2, '0')} • ${progress.stars} ⭐ • 80% Test = Unlock`}
            </p>
          </div>
        </div>
        {scope === 'all' && onLearnLevel && (
          <div className="inline-flex bg-indigo-950/80 border border-sky-400/50 rounded-full p-0.5 shadow-sm">
            <button
              type="button"
              onClick={() => setActionMode('play')}
              className={`px-3.5 py-1 rounded-full text-[11px] font-extrabold transition ${
                !isLearn ? 'bg-gradient-to-b from-emerald-400 to-green-600 text-white shadow' : 'text-sky-200'
              }`}
            >
              🎮 Play Games
            </button>
            <button
              type="button"
              onClick={() => setActionMode('learn')}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition ${
                isLearn ? 'bg-gradient-to-b from-sky-400 to-blue-600 text-white shadow' : 'text-sky-200/75'
              }`}
            >
              📖 Learn
            </button>
          </div>
        )}
      </div>

      {isLearn && (
        <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] sm:text-xs font-extrabold shrink-0">
          <div className="tile-3d-blue rounded-xl py-1.5 px-2">👀 1. Harf Dekho</div>
          <div className="tile-3d-teal rounded-xl py-1.5 px-2">🔊 2. Audio Suno</div>
          <div className="tile-3d-purple rounded-xl py-1.5 px-2">🗣️ 3. Saath Bolo</div>
        </div>
      )}

      {/* Levels 01-21 Interactive Map Grid */}
      <div className="overflow-y-auto pr-1 space-y-3">
        <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
          {activeLevels.map((lvl) => {
            const unlocked = isLevelUnlocked(progress, lvl.levelNumber);
            const isCurrent = lvl.levelNumber === highestLevel;
            const passed =
              unlocked &&
              (lvl.levelNumber === 1
                ? Boolean(progress.finalTestResult?.passed)
                : Boolean(progress.levelsProgress?.[lvl.id]?.finalTestResult?.passed));
            return (
              <button
                key={lvl.id}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  if (!unlocked) return;
                  if (actionMode === 'learn' && onLearnLevel) onLearnLevel(lvl.levelNumber);
                  else onOpenLevel(lvl.levelNumber);
                }}
                className={`btn-3d rounded-2xl p-2 text-center border flex flex-col items-center justify-center gap-0.5 ${
                  isCurrent
                    ? 'bg-gradient-to-b from-amber-300 to-[#D6AD55] border-white border-b-[#8b6819] text-[#103B2E] ring-2 ring-emerald-500'
                    : passed
                    ? 'bg-gradient-to-b from-emerald-500 to-[#145A42] border-emerald-200 border-b-[#0a2e22] text-white'
                    : unlocked
                    ? 'bg-white border-slate-300 border-b-slate-400 text-[#103B2E]'
                    : 'bg-slate-200/80 border-slate-300 border-b-slate-400 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <span className="text-[10px] font-extrabold">
                  {isCurrent ? '📍 ' : ''}LVL {String(lvl.levelNumber).padStart(2, '0')}
                </span>
                {passed ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : unlocked ? (
                  <Play className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Lock className="w-3.5 h-3.5" />
                )}
              </button>
            );
          })}
        </div>

        <div className="bg-emerald-50/90 border border-emerald-200 rounded-xl p-2.5 text-[11px] font-bold text-[#103B2E] flex items-center justify-between gap-2">
          <span>🎓 Har level 80%+ Final Test pass karne par agla level unlock hota hai (Level 01–50).</span>
          <span className="shrink-0 bg-[#145A42] text-amber-200 px-2.5 py-0.5 rounded-full">
            {learningMode.toUpperCase()}
          </span>
        </div>
      </div>
    </div>
  );
};

export const Achievements3DView: React.FC<{
  progress: StudentProgress;
  learningMode?: LearningMode;
  isLoggedIn: boolean;
  onOpenCertificate: () => void;
}> = ({ progress, learningMode = 'kids', isLoggedIn, onOpenCertificate }) => {
  const [serverRecords, setServerRecords] = useState<ServerAchievementRecord[]>([]);

  useEffect(() => {
    if (!isLoggedIn) {
      setServerRecords([]);
      return;
    }
    let cancelled = false;
    fetchAchievements(learningMode).then((rows) => {
      if (!cancelled) setServerRecords(rows);
      const computed = computeAchievements(progress, learningMode, rows);
      void syncAchievements(learningMode, computed);
    });
    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, learningMode, progress.stars, progress.totalPoints]);

  const achievements = computeAchievements(progress, learningMode, serverRecords);
  const earnedCount = achievements.filter((a) => a.earned).length;
  const certUnlocked = progress.stars >= 200;

  return (
    <div className="max-w-2xl w-full mx-auto card-3d-bevel bg-gradient-to-b from-[#fbf5e8] to-[#ede2c8] text-[#103B2E] border-2 border-[#D6AD55] rounded-3xl p-4 sm:p-5 space-y-3 animate-pop max-h-[78dvh] flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-amber-300 to-[#D6AD55] text-[#103B2E] flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold leading-tight">
              Achievements ({learningMode.toUpperCase()})
            </h2>
            <p className="text-[11px] text-slate-600">
              {earnedCount} / {achievements.length} Earned • Real Learning Milestones
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-extrabold">
          <span className="bg-[#145A42] text-amber-200 px-2.5 py-1 rounded-full">
            {progress.stars} ⭐
          </span>
          <span className="bg-white border border-slate-200 px-2.5 py-1 rounded-full">
            {progress.totalPoints} pts
          </span>
        </div>
      </div>

      {/* Achievements List */}
      <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2">
        {achievements.map((ach) => (
          <div
            key={ach.id}
            className={`rounded-2xl p-3 border flex items-start justify-between gap-3 ${
              ach.earned
                ? 'bg-gradient-to-r from-emerald-50 to-white border-emerald-400 shadow-sm'
                : 'bg-white/85 border-slate-200'
            }`}
          >
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <span className="text-xl shrink-0">{ach.earned ? ach.badge : '🔒'}</span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-extrabold text-[#103B2E] flex flex-wrap items-center gap-1.5">
                  <span>{ach.title}</span>
                  {ach.teacherRequired && (
                    <span className="text-[9px] font-bold bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded-full">
                      {ach.teacherVerified ? 'Teacher Verified ✅' : 'Teacher Check Required'}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">{ach.description}</div>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${ach.earned ? 'bg-emerald-500' : 'bg-amber-400'}`}
                      style={{ width: `${ach.progressPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-extrabold text-slate-600 shrink-0">
                    {ach.progressPct}%
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {ach.requirementLabel}
                  {ach.earned && ach.earnedAt
                    ? ` • Earned ${new Date(ach.earnedAt).toLocaleDateString()}`
                    : ''}
                  {ach.teacherNote ? ` • Note: ${ach.teacherNote}` : ''}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Mode Certificate Action */}
      <div className="bg-gradient-to-r from-[#145A42] to-[#0d3528] text-white rounded-2xl p-3 border border-[#D6AD55] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
        <div>
          <div className="text-xs sm:text-sm font-extrabold flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#D6AD55]" /> {learningMode.toUpperCase()} Certificate (200 ⭐)
          </div>
          <p className="text-[11px] text-emerald-100 mt-0.5">
            {certUnlocked
              ? isLoggedIn
                ? 'Unlocked! A4 PDF Certificate download karein.'
                : '200 Stars poore! Download karne ke liye Login karein.'
              : `Abhi ${progress.stars} / 200 ⭐ hain — aage seekh kar unlock karein!`}
          </p>
        </div>
        <button
          type="button"
          disabled={!certUnlocked}
          onClick={onOpenCertificate}
          className={`btn-3d px-4 py-2 rounded-xl text-xs font-extrabold shrink-0 ${
            certUnlocked
              ? 'bg-gradient-to-b from-[#FDE68A] to-[#D6AD55] border border-amber-100 border-b-[#8b6819] text-[#103B2E]'
              : 'bg-slate-600 border-b-slate-800 text-slate-300 cursor-not-allowed'
          }`}
        >
          {certUnlocked ? (isLoggedIn ? 'Download PDF ➔' : 'Login & Download') : 'Locked (200 ⭐)'}
        </button>
      </div>
    </div>
  );
};

export const Rewards3DView = Achievements3DView;

export const RankPreview3DView: React.FC<{
  mode: 'rank' | 'challenges';
  learningMode?: LearningMode;
  user: UserProfile | null;
  progress: StudentProgress;
  highestLevel: number;
  onOpenLogin: () => void;
  onPlayNow: () => void;
}> = ({ mode, learningMode = 'kids', user, progress, highestLevel, onOpenLogin, onPlayNow }) => {
  const [board, setBoard] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [guestName, setGuestName] = useState<string>(() => getGuestDisplayName());
  const [guestAvatar, setGuestAvatar] = useState<string>(() => getGuestAvatarUrl());
  const [editingGuestName, setEditingGuestName] = useState(false);
  const [draftName, setDraftName] = useState<string>(() => getGuestDisplayName());
  const [draftAvatar, setDraftAvatar] = useState<string>(() => getGuestAvatarUrl());
  const [savingName, setSavingName] = useState(false);

  const openGuestEditor = () => {
    setDraftName(guestName);
    setDraftAvatar(guestAvatar);
    setEditingGuestName(true);
  };

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 112;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const compressed = canvas.toDataURL('image/jpeg', 0.72);
        setDraftAvatar(compressed);
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const loadBoard = useCallback(async (overrideName?: string, overrideAvatar?: string) => {
    setLoading(true);
    const activeGuestName = overrideName ?? getGuestDisplayName();
    const activeGuestAvatar = overrideAvatar ?? getGuestAvatarUrl();
    setGuestName(activeGuestName);
    setGuestAvatar(activeGuestAvatar);
    if (user || progress.stars > 0 || progress.totalPoints > 0 || Boolean(overrideName)) {
      await syncMyLeaderboardProgress({
        mode: learningMode,
        highestLevel,
        stars: progress.stars,
        totalPoints: progress.totalPoints,
        levelsCompleted: Math.max(0, highestLevel - 1),
        displayName: user ? user.fullName : activeGuestName,
        avatarUrl: user ? undefined : activeGuestAvatar,
        hasActivity: progress.stars > 0 || progress.totalPoints > 0 || Boolean(overrideName),
      });
    }
    const data = await fetchLeaderboard(learningMode);
    setBoard(data);
    setLoading(false);
  }, [user, learningMode, highestLevel, progress.stars, progress.totalPoints]);

  const handleSaveGuestName = async () => {
    if (user || savingName) return;
    setSavingName(true);
    const saved = setGuestDisplayName(draftName);
    const savedAvatar = setGuestAvatarUrl(draftAvatar);
    setGuestName(saved);
    setGuestAvatar(savedAvatar);
    setDraftName(saved);
    setDraftAvatar(savedAvatar);
    setEditingGuestName(false);
    await loadBoard(saved, savedAvatar);
    setSavingName(false);
  };

  useEffect(() => {
    void loadBoard();
  }, [loadBoard]);

  const myRank = board?.myRank ?? null;
  const nextTarget = board?.nextTarget ?? null;
  const starsToBeat = nextTarget ? Math.max(1, nextTarget.stars - progress.stars + 1) : 0;

  return (
    <div className="max-w-xl w-full mx-auto card-3d-bevel bg-gradient-to-b from-[#fbf5e8] to-[#ede2c8] text-[#103B2E] border-2 border-[#D6AD55] rounded-3xl p-4 sm:p-5 space-y-3 text-center animate-pop max-h-[76dvh] flex flex-col">
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 text-left">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-b from-amber-300 to-[#D6AD55] border-2 border-white flex items-center justify-center shadow shrink-0">
            {mode === 'rank' ? (
              <Trophy className="w-5 h-5 text-[#103B2E]" />
            ) : (
              <Target className="w-5 h-5 text-[#103B2E]" />
            )}
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold leading-tight">
              {mode === 'rank'
                ? `Live Global Rank (${learningMode.toUpperCase()})`
                : `Live Challenges (${learningMode.toUpperCase()})`}
            </h2>
            {!user ? (
              <button
                type="button"
                onClick={openGuestEditor}
                className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#145A42] bg-emerald-100 hover:bg-emerald-200 border border-emerald-400 px-2.5 py-0.5 rounded-full transition"
                title="Apna Naam & Photo Badlein"
              >
                <span>{myRank ? `Aapka Live Rank: #${myRank}` : 'Global Students Ranking'}</span>
                <span className="inline-flex items-center gap-0.5 text-emerald-900 underline">
                  <Pencil className="w-3 h-3" /> Naam / Photo
                </span>
              </button>
            ) : (
              <p className="text-[11px] text-slate-600">
                {myRank ? `Aapka Live Rank: #${myRank}` : 'Global Students Ranking'}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadBoard()}
          disabled={loading}
          className="btn-3d w-8 h-8 rounded-full bg-white border border-[#D6AD55] flex items-center justify-center text-[#145A42]"
          title="Refresh Rank Board"
          aria-label="Refresh Rank Board"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* My Status Card (Clickable for Guest Name & Photo Edit Popup) */}
      <div
        onClick={() => {
          if (!user) openGuestEditor();
        }}
        className={`bg-white rounded-2xl border border-[#D6AD55]/60 p-3 flex items-center justify-between gap-2 shrink-0 ${
          !user ? 'cursor-pointer hover:bg-amber-50/70 transition' : ''
        }`}
      >
        <div className="flex items-center gap-2.5 text-left flex-1 min-w-0">
          {!user && (
            <div className="w-9 h-9 rounded-full bg-[#145A42] text-amber-200 border border-[#D6AD55] flex items-center justify-center text-xs font-extrabold overflow-hidden shrink-0">
              {guestAvatar ? (
                <img src={guestAvatar} alt="" className="w-full h-full object-cover" />
              ) : (
                guestName.charAt(0).toUpperCase()
              )}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              {!user ? (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#145A42] underline decoration-dotted underline-offset-2">
                  <span>
                    {myRank ? `#${myRank} • ` : ''}
                    {guestName}
                  </span>
                  <Pencil className="w-3 h-3 shrink-0" />
                </span>
              ) : (
                <div className="text-xs font-extrabold text-[#145A42]">
                  {myRank ? `#${myRank} • ` : ''}
                  {user.fullName}
                </div>
              )}
            </div>
            <div className="text-[11px] text-slate-600 mt-0.5">
              Level {String(highestLevel).padStart(2, '0')} • {progress.stars} ⭐ • {progress.totalPoints} pts
              {!user && (
                <span className="ml-1.5 text-[10px] font-bold text-emerald-700">
                  (Naam / Photo ke liye tap karein)
                </span>
              )}
            </div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 font-extrabold text-xs px-3 py-1 rounded-full shrink-0">
          <Star className="w-3.5 h-3.5 fill-current text-[#D6AD55]" /> {progress.stars}
        </span>
      </div>

      {/* Challenges Target Card */}
      {mode === 'challenges' && nextTarget && (
        <div className="bg-gradient-to-r from-[#145A42] to-[#0e3e2e] text-white rounded-2xl p-3 border border-[#D6AD55] text-left shrink-0">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
            🎯 Agla Competitor Challenge
          </div>
          <div className="flex items-center justify-between gap-2 mt-1">
            <div>
              <div className="text-sm font-extrabold">
                Beat #{nextTarget.rank} {nextTarget.displayName}
              </div>
              <div className="text-[11px] text-emerald-100">
                Unke {nextTarget.stars} ⭐ hain — aapko sirf <strong>{starsToBeat} ⭐</strong> aur chahiye!
              </div>
            </div>
            <span className="bg-amber-300 text-[#103B2E] text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0">
              +{starsToBeat} ⭐
            </span>
          </div>
        </div>
      )}

      {/* Live D1 Leaderboard List */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-1 text-left">
        {loading && !board ? (
          <div className="bg-white/80 rounded-2xl p-4 text-center text-xs font-bold text-slate-500">
            Live leaderboard load ho raha hai...
          </div>
        ) : !board || board.entries.length === 0 ? (
          <div className="bg-white/80 rounded-2xl p-4 text-center text-xs font-bold text-slate-600 space-y-1">
            <div>Abhi koi student leaderboard par nahi hai.</div>
            <div className="text-[11px] text-slate-500">
              {user
                ? 'Game khel kar stars jeetein — aap #1 par aa sakte hain!'
                : 'Google se Login karein aur #1 rank hasil karein!'}
            </div>
          </div>
        ) : (
          <>
            {board.entries.slice(0, 50).map((entry) => (
              <div
                key={`${entry.rank}-${entry.displayName}`}
                className={`rounded-2xl px-3 py-2 border flex items-center justify-between gap-2 ${
                  entry.isMe
                    ? 'bg-emerald-50 border-emerald-500 ring-1 ring-emerald-400'
                    : 'bg-white/90 border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`min-w-[2.1rem] text-center font-extrabold text-xs px-1.5 py-0.5 rounded-lg shrink-0 ${
                      entry.rank === 1
                        ? 'bg-amber-200 text-amber-950'
                        : entry.rank === 2
                          ? 'bg-slate-200 text-slate-800'
                          : entry.rank === 3
                            ? 'bg-orange-200 text-orange-950'
                            : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    #{entry.rank}
                  </span>
                  {entry.avatarUrl ? (
                    <img
                      src={entry.avatarUrl}
                      alt=""
                      className="w-7 h-7 rounded-full border border-[#D6AD55] object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-[#145A42] text-amber-200 flex items-center justify-center text-[11px] font-extrabold shrink-0">
                      {(entry.displayName || 'S').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#103B2E] truncate flex items-center gap-1.5">
                      {!user && entry.isMe ? (
                        <button
                          type="button"
                          onClick={() => {
                            setDraftName(guestName);
                            setEditingGuestName(true);
                          }}
                          className="inline-flex items-center gap-1 text-emerald-800 hover:text-emerald-600 underline decoration-dotted underline-offset-2 truncate"
                          title="Apna Naam Edit Karein"
                        >
                          <span className="truncate">{guestName} (Aap)</span>
                          <Pencil className="w-3 h-3 shrink-0" />
                        </button>
                      ) : (
                        <span className="truncate">
                          {entry.displayName} {entry.isMe ? '(Aap)' : ''}
                        </span>
                      )}
                      <span className="text-[9px] uppercase font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full shrink-0">
                        {entry.mode}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Lvl {String(entry.highestLevel).padStart(2, '0')} ({entry.completionPct}%) • {entry.totalPoints} pts
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 font-extrabold text-[11px] px-2.5 py-0.5 rounded-full shrink-0">
                  ⭐ {entry.stars}
                </span>
              </div>
            ))}
            {board.myEntry && !board.entries.slice(0, 50).some((e) => e.isMe) && (
              <div className="rounded-2xl px-3 py-2 border bg-emerald-50 border-emerald-500 ring-1 ring-emerald-400 flex items-center justify-between gap-2 mt-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="min-w-[2.1rem] text-center font-extrabold text-xs px-1.5 py-0.5 rounded-lg bg-emerald-600 text-white shrink-0">
                    #{board.myEntry.rank}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#103B2E] truncate">
                      {board.myEntry.displayName} (Aap)
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Lvl {String(board.myEntry.highestLevel).padStart(2, '0')} ({board.myEntry.completionPct}%) • {board.myEntry.totalPoints} pts
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 font-extrabold text-[11px] px-2.5 py-0.5 rounded-full shrink-0">
                  ⭐ {board.myEntry.stars}
                </span>
              </div>
            )}
          </>
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-2 pt-1 shrink-0">
        {!user && (
          <button
            type="button"
            onClick={onOpenLogin}
            className="btn-3d bg-gradient-to-b from-[#145A42] to-[#0b3528] border border-emerald-400 border-b-[#051d15] text-white text-xs font-extrabold px-4 py-2 rounded-xl"
          >
            Login with Google
          </button>
        )}
        <button
          type="button"
          onClick={onPlayNow}
          className="btn-3d bg-gradient-to-b from-emerald-400 to-green-600 border border-emerald-200 border-b-green-900 text-white text-xs font-extrabold px-4 py-2 rounded-xl"
        >
          ▶ Aur Stars Jeetein
        </button>
      </div>

      {/* Guest Name & Photo Edit Modal Popup */}
      {!user && editingGuestName && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditingGuestName(false)}
        >
          <div
            className="max-w-xs w-full card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] border-2 border-[#D6AD55] rounded-3xl p-4 space-y-3 shadow-2xl animate-pop text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Apna Naam &amp; Photo ✏️</h3>
              <button
                type="button"
                onClick={() => setEditingGuestName(false)}
                className="w-7 h-7 rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-[#145A42] text-amber-200 border-2 border-[#D6AD55] flex items-center justify-center text-lg font-extrabold overflow-hidden shrink-0">
                {draftAvatar ? (
                  <img src={draftAvatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  (draftName || 'G').charAt(0).toUpperCase()
                )}
              </div>
              <div className="flex-1 space-y-1">
                <label className="inline-flex items-center justify-center gap-1 bg-white hover:bg-amber-50 border border-[#D6AD55] text-[#103B2E] text-[11px] font-extrabold px-3 py-1.5 rounded-xl cursor-pointer">
                  <span>📷 Photo Chunein</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoFileChange}
                    className="hidden"
                  />
                </label>
                {draftAvatar && (
                  <button
                    type="button"
                    onClick={() => setDraftAvatar('')}
                    className="block text-[10px] font-bold text-rose-600 underline"
                  >
                    Photo Hatayein
                  </button>
                )}
              </div>
            </div>

            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void handleSaveGuestName();
                if (e.key === 'Escape') setEditingGuestName(false);
              }}
              maxLength={28}
              placeholder="Apna naam likhein..."
              autoFocus
              className="w-full text-sm font-extrabold text-[#103B2E] bg-white border-2 border-[#D6AD55] rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraftName(guestName);
                  setDraftAvatar(guestAvatar);
                  setEditingGuestName(false);
                }}
                className="flex-1 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-extrabold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleSaveGuestName()}
                disabled={savingName}
                className="flex-1 btn-3d py-2 rounded-xl bg-gradient-to-b from-emerald-500 to-green-600 border border-emerald-200 border-b-green-900 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1"
              >
                <Check className="w-3.5 h-3.5" /> {savingName ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
