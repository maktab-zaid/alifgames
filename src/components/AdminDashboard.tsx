import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  HelpCircle,
  Music,
  Plus,
  ShieldAlert,
  Users,
  Check,
} from 'lucide-react';
import {
  QaidahLesson,
  QaidahLetter,
  QaidahQuestion,
  UserProfile,
} from '../types/qaidah';
import {
  getAdminLevelRuleOverrides,
  getAllStudentsProgressForAdmin,
  saveAdminLevelRuleOverride,
  saveLevel01Lessons,
  saveLevel01Questions,
} from '../services/storageService';
import { LEVELS_02_TO_20 } from '../data/levelsRegistry';
import { teacherVerifyAchievement } from '../services/achievementsService';
import { AudioManager } from './AudioManager';

interface AdminDashboardProps {
  user: UserProfile;
  letters: QaidahLetter[];
  lessons: QaidahLesson[];
  questions: QaidahQuestion[];
  onLettersChange: (next: QaidahLetter[]) => void;
  onLessonsChange: (next: QaidahLesson[]) => void;
  onQuestionsChange: (next: QaidahQuestion[]) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  letters,
  lessons,
  questions,
  onLettersChange,
  onLessonsChange,
  onQuestionsChange,
}) => {
  const [tab, setTab] = useState<'audio' | 'lessons' | 'questions' | 'levels20' | 'students'>('audio');
  const [statusBanner, setStatusBanner] = useState('');
  const [selectedAdminLvlNum, setSelectedAdminLvlNum] = useState(2);
  const [ruleOverrides, setRuleOverrides] = useState<Record<string, string>>(() =>
    getAdminLevelRuleOverrides()
  );
  const [cloudAnalytics, setCloudAnalytics] = useState<{
    visitors: { totalVisits: number; uniqueVisitors: number; todayVisits: number; monthVisits: number; returningVisitors: number };
    students: {
      totalRegistered: number;
      byMode: Array<{ mode: string; students: number; total_stars: number; avg_level: number }>;
      recentActivity: Array<{ user_key: string; display_name: string; mode: string; highest_level: number; stars: number; total_points: number; levels_completed: number; updated_at: string }>;
    };
    curriculum: {
      difficultActivities: Array<{ mode: string; level_number: number; activity_id: string; attempts: number; avg_score: number }>;
      uploadedAudioAssets: number;
    };
    loginLogs?: Array<{ user_key: string; display_name: string; role: string; logged_in_at: string }>;
    auditLogs?: Array<{ actor_email: string; action: string; details: string; created_at: string }>;
    achievementHistory?: Array<{
      user_key: string;
      mode: string;
      achievement_id: string;
      progress_pct: number;
      earned_at: string | null;
      teacher_verified: number;
      updated_at: string;
    }>;
  } | null>(null);
  const [verifyMsg, setVerifyMsg] = useState('');
  const [teacherNoteInput, setTeacherNoteInput] = useState('');

  useEffect(() => {
    if (tab !== 'students') return;
    fetch('/api/analytics/admin', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ok) setCloudAnalytics(data);
      })
      .catch(() => {});
  }, [tab]);

  // Question creation state
  const [newQText, setNewQText] = useState('Is Harf Ko Pehchano');
  const [newQOpts, setNewQOpts] = useState('Alif, Baa, Taa, Saa');
  const [newQCorrect, setNewQCorrect] = useState('Alif');

  if (user.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto bg-white rounded-3xl border border-red-200 p-8 text-center space-y-3">
        <ShieldAlert className="w-10 h-10 text-red-600 mx-auto" />
        <h2 className="text-xl font-extrabold text-red-900">Access Denied</h2>
        <p className="text-sm text-slate-600">
          Students cannot access Admin Dashboard or audio management operations.
        </p>
      </div>
    );
  }

  const studentRows = getAllStudentsProgressForAdmin(user);

  const handleLessonSave = (id: string, title: string, lessonText: string) => {
    const next = lessons.map((l) => (l.id === id ? { ...l, title, lessonText } : l));
    onLessonsChange(saveLevel01Lessons(user, next));
    setStatusBanner('Roman Urdu lesson updated.');
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const opts = newQOpts
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (opts.length < 2) return;
    const q: QaidahQuestion = {
      id: `q_custom_${Date.now()}`,
      gameId: 'harf_dekho',
      questionType: 'visual_mcq',
      questionText: newQText.trim() || 'Is Harf Ko Pehchano',
      options: opts,
      correctAnswer: newQCorrect.trim() || opts[0],
      difficulty: 'medium',
      active: true,
    };
    onQuestionsChange(saveLevel01Questions(user, [q, ...questions]));
    setStatusBanner('New question added to Level 01 question bank.');
  };

  const handleQuestionCorrectChange = (id: string, correctAnswer: string) => {
    const next = questions.map((q) => (q.id === id ? { ...q, correctAnswer } : q));
    onQuestionsChange(saveLevel01Questions(user, next));
  };

  const handleToggleQuestionActive = (id: string) => {
    const next = questions.map((q) => (q.id === id ? { ...q, active: !q.active } : q));
    onQuestionsChange(saveLevel01Questions(user, next));
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#103B2E] text-white rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6AD55]">
            PROTECTED ADMIN DASHBOARD
          </span>
          <h2 className="text-2xl font-extrabold mt-1">
            Level 01 Content & Audio Management
          </h2>
          <p className="text-xs text-emerald-100 mt-1">
            Signed in as <strong>{user.fullName}</strong> • Manage letters, Roman Urdu lessons, MP3 uploads, questions, and student results.
          </p>
        </div>
      </div>

      {statusBanner && (
        <div className="bg-[#E9F5EE] border border-[#145A42]/30 text-[#103B2E] text-xs font-bold px-4 py-3 rounded-2xl flex items-center gap-2">
          <Check className="w-4 h-4 text-[#145A42]" />
          <span>{statusBanner}</span>
        </div>
      )}

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'audio', label: 'Audio Manager (R2 + D1)', icon: <Music className="w-4 h-4" /> },
          { id: 'lessons', label: 'Level 01 Lessons', icon: <BookOpen className="w-4 h-4" /> },
          { id: 'questions', label: 'Question Bank', icon: <HelpCircle className="w-4 h-4" /> },
          { id: 'levels20', label: 'Levels 02–20', icon: <BookOpen className="w-4 h-4" /> },
          { id: 'students', label: 'Student Progress', icon: <Users className="w-4 h-4" /> },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition ${
              tab === t.id
                ? 'bg-[#145A42] text-white border-[#145A42]'
                : 'bg-white text-[#202A25] border-slate-200 hover:border-[#145A42]'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: AUDIO MANAGER */}
      {tab === 'audio' && <AudioManager user={user} />}

      {/* TAB 2: LESSONS EDITOR */}
      {tab === 'lessons' && (
        <div className="space-y-4">
          {lessons.map((lesson) => (
            <LessonEditorCard key={lesson.id} lesson={lesson} onSave={handleLessonSave} />
          ))}
        </div>
      )}

      {/* TAB 3: QUESTION BANK */}
      {tab === 'questions' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddQuestion}
            className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4"
          >
            <h3 className="font-extrabold text-[#103B2E] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#145A42]" /> Add Reusable Question
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                value={newQText}
                onChange={(e) => setNewQText(e.target.value)}
                placeholder="Question text"
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              />
              <input
                type="text"
                value={newQOpts}
                onChange={(e) => setNewQOpts(e.target.value)}
                placeholder="Comma-separated options"
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              />
              <input
                type="text"
                value={newQCorrect}
                onChange={(e) => setNewQCorrect(e.target.value)}
                placeholder="Correct answer"
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="bg-[#145A42] text-white text-xs font-bold px-5 py-2.5 rounded-xl"
            >
              Add Question
            </button>
          </form>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
            <h3 className="font-extrabold text-[#103B2E]">
              Level 01 Question Bank ({questions.length})
            </h3>
            {questions.map((q) => (
              <div
                key={q.id}
                className="p-4 rounded-2xl bg-[#F7F9F6] border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-bold text-[#103B2E]">{q.questionText}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Options: {q.options.join(' • ')}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={q.correctAnswer}
                    onChange={(e) => handleQuestionCorrectChange(q.id, e.target.value)}
                    className="text-xs font-bold bg-white border border-slate-200 rounded-xl px-2.5 py-1.5"
                  >
                    {q.options.map((opt) => (
                      <option key={opt} value={opt}>
                        Correct: {opt}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleToggleQuestionActive(q.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold ${
                      q.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {q.active ? 'Active' : 'Inactive'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3.5: LEVELS 02-20 CONTENT & VERIFICATION */}
      {tab === 'levels20' && (() => {
        const lvl = LEVELS_02_TO_20.find((l) => l.levelNumber === selectedAdminLvlNum) || LEVELS_02_TO_20[0];
        const currentRule = ruleOverrides[lvl.id] || lvl.ruleText;
        return (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-extrabold text-[#103B2E]">
                Foundation Levels 02–20 Content Manager
              </h3>
              <select
                value={selectedAdminLvlNum}
                onChange={(e) => setSelectedAdminLvlNum(Number(e.target.value))}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold bg-[#F7F9F6]"
              >
                {LEVELS_02_TO_20.map((item) => (
                  <option key={item.id} value={item.levelNumber}>
                    Level {String(item.levelNumber).padStart(2, '0')} – {item.title} (Takhti {item.takhtiNumber})
                  </option>
                ))}
              </select>
            </div>

            {lvl.teacherVerificationNote && (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-3.5 text-xs font-semibold">
                ⚠️ Awaiting Teacher Verification: {lvl.teacherVerificationNote}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Roman Urdu Rule / Explanation (Editable):
              </label>
              <textarea
                rows={3}
                value={currentRule}
                onChange={(e) => setRuleOverrides({ ...ruleOverrides, [lvl.id]: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <button
                onClick={() => {
                  const saved = saveAdminLevelRuleOverride(user, lvl.id, currentRule);
                  setRuleOverrides(saved);
                  setStatusBanner(`Updated Roman Urdu explanation for Level ${lvl.levelNumber}.`);
                }}
                className="mt-2 bg-[#145A42] text-white text-xs font-bold px-4 py-2 rounded-xl"
              >
                Save Explanation
              </button>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-600 mb-2">
                Arabic Examples ({lvl.examples.length}) & Activities ({lvl.activities.length}):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {lvl.examples.map((ex) => (
                  <div key={ex.id} className="bg-[#F7F9F6] rounded-xl p-3 border border-slate-200 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-[#145A42]">{ex.romanLabel}</div>
                      <div className="text-[11px] text-slate-600">{ex.explanation}</div>
                    </div>
                    <span dir="rtl" className="font-arabic text-2xl text-[#103B2E]">{ex.arabic}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* TAB 4: STUDENT PROGRESS & VISITOR ANALYTICS */}
      {tab === 'students' && (() => {
        let visitorSessions: Array<{
          id: string;
          name: string;
          isLoggedIn: boolean;
          level: number;
          stars: number;
          points: number;
          secondsSpent: number;
          lastScreen: string;
          lastSeen: string;
        }> = [];
        try {
          const raw = localStorage.getItem('qq_analytics_sessions_v1');
          if (raw) visitorSessions = JSON.parse(raw);
        } catch {
          // ignore
        }
        return (
          <div className="space-y-6">
            {cloudAnalytics && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-extrabold text-[#103B2E]">
                    Cloudflare D1 Live Platform Analytics (Real Collected Data)
                  </h3>
                  <span className="text-xs font-bold bg-[#E9F5EE] text-[#145A42] px-3 py-1 rounded-full">
                    Uploaded Audios: {cloudAnalytics.curriculum.uploadedAudioAssets}
                  </span>
                </div>

                {/* Visitor Analytics */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {[
                    { label: 'Total Visits', val: cloudAnalytics.visitors.totalVisits },
                    { label: 'Unique Visitors', val: cloudAnalytics.visitors.uniqueVisitors },
                    { label: 'Today Visits', val: cloudAnalytics.visitors.todayVisits },
                    { label: 'Monthly Visits', val: cloudAnalytics.visitors.monthVisits },
                    { label: 'Returning Visitors', val: cloudAnalytics.visitors.returningVisitors },
                  ].map((s) => (
                    <div key={s.label} className="bg-[#F7F9F6] rounded-2xl p-3 border border-slate-200">
                      <div className="text-[11px] font-bold text-slate-500">{s.label}</div>
                      <div className="text-xl font-extrabold text-[#103B2E] mt-0.5">{s.val}</div>
                    </div>
                  ))}
                </div>

                {/* Mode-Wise Student Counts */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="bg-emerald-50 rounded-2xl p-3 border border-emerald-200">
                    <div className="text-[11px] font-bold text-emerald-800">Active Registered Students</div>
                    <div className="text-xl font-extrabold text-[#103B2E] mt-0.5">
                      {cloudAnalytics.students.totalRegistered}
                    </div>
                  </div>
                  {(['kids', 'standard', 'advanced'] as const).map((m) => {
                    const row = cloudAnalytics.students.byMode.find((r) => r.mode === m);
                    return (
                      <div key={m} className="bg-white rounded-2xl p-3 border border-slate-200">
                        <div className="text-[11px] font-bold text-slate-500 uppercase">{m} Mode</div>
                        <div className="text-sm font-extrabold text-[#103B2E] mt-0.5">
                          {row ? `${row.students} students • Avg Lvl ${Math.round(row.avg_level)}` : '0 students'}
                        </div>
                        <div className="text-[11px] text-amber-700 font-bold">
                          {row ? `${row.total_stars} ⭐ earned` : '0 ⭐'}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Difficult Questions / Activities */}
                {cloudAnalytics.curriculum.difficultActivities.length > 0 && (
                  <div className="overflow-x-auto">
                    <h4 className="text-xs font-extrabold text-slate-600 uppercase mb-2">
                      Curriculum Difficulty (Lowest Avg Score Activities)
                    </h4>
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-1.5">Mode</th>
                          <th className="py-1.5">Level</th>
                          <th className="py-1.5">Activity</th>
                          <th className="py-1.5">Attempts</th>
                          <th className="py-1.5">Avg Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {cloudAnalytics.curriculum.difficultActivities.map((d, idx) => (
                          <tr key={`${d.mode}_${d.level_number}_${d.activity_id}_${idx}`}>
                            <td className="py-2 capitalize font-bold">{d.mode}</td>
                            <td className="py-2">Level {String(d.level_number).padStart(2, '0')}</td>
                            <td className="py-2 font-mono text-[11px]">{d.activity_id}</td>
                            <td className="py-2">{d.attempts}</td>
                            <td className="py-2 font-bold text-amber-700">{d.avg_score}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {/* Active Cloud Students + Teacher Verification for Practical Reading */}
                {cloudAnalytics.students.recentActivity.length > 0 && (
                  <div className="overflow-x-auto pt-2 border-t border-slate-100">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <h4 className="text-xs font-extrabold text-slate-600 uppercase">
                        Authenticated Students (Mode Progress &amp; Practical Reading Verification)
                      </h4>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={teacherNoteInput}
                          onChange={(e) => setTeacherNoteInput(e.target.value)}
                          placeholder="Short teacher note (optional)..."
                          className="text-xs border border-slate-200 rounded-lg px-2.5 py-1 bg-white w-52"
                        />
                        {verifyMsg && <span className="text-xs font-bold text-emerald-700">{verifyMsg}</span>}
                      </div>
                    </div>
                    <table className="w-full text-left text-xs min-w-[620px]">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-1.5">Student</th>
                          <th className="py-1.5">Mode</th>
                          <th className="py-1.5">Level</th>
                          <th className="py-1.5">Stars / Pts</th>
                          <th className="py-1.5">Teacher Verification</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {cloudAnalytics.students.recentActivity.map((st, idx) => (
                          <tr key={`${st.user_key}_${st.mode}_${idx}`}>
                            <td className="py-2 font-bold text-[#103B2E]">{st.display_name}</td>
                            <td className="py-2 capitalize">{st.mode}</td>
                            <td className="py-2">Lvl {String(st.highest_level).padStart(2, '0')}</td>
                            <td className="py-2">{st.stars} ⭐ • {st.total_points} pts</td>
                            <td className="py-2 flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  const ok = await teacherVerifyAchievement({
                                    userKey: st.user_key,
                                    mode: (st.mode === 'standard' || st.mode === 'advanced' ? st.mode : 'kids'),
                                    achievementId: 'reading_practice_verified',
                                    verified: true,
                                    note: teacherNoteInput.trim() || 'Makharij & Reading Verified',
                                  });
                                  setVerifyMsg(ok ? `Verified Reading for ${st.display_name} ✅` : 'Verification failed');
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#E9F5EE] hover:bg-emerald-100 text-[#145A42] font-bold text-[11px]"
                              >
                                Verify Reading ✅
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  const ok = await teacherVerifyAchievement({
                                    userKey: st.user_key,
                                    mode: (st.mode === 'standard' || st.mode === 'advanced' ? st.mode : 'kids'),
                                    achievementId: 'reading_practice_verified',
                                    verified: false,
                                    note: teacherNoteInput.trim() || 'Needs Practice with Teacher',
                                  });
                                  setVerifyMsg(ok ? `Marked Needs Practice for ${st.display_name}` : 'Update failed');
                                }}
                                className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-[11px]"
                              >
                                Needs Practice
                              </button>
                              {st.mode === 'advanced' && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const ok = await teacherVerifyAchievement({
                                      userKey: st.user_key,
                                      mode: 'advanced',
                                      achievementId: 'advanced_reading_achievement',
                                      verified: true,
                                      note: teacherNoteInput.trim() || 'Advanced Reading Verified',
                                    });
                                    setVerifyMsg(ok ? `Verified Advanced Reading for ${st.display_name} 👑` : 'Verification failed');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-bold text-[11px]"
                                >
                                  Verify Adv 👑
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Google Login Records */}
                {cloudAnalytics.loginLogs && cloudAnalytics.loginLogs.length > 0 && (
                  <div className="overflow-x-auto pt-2 border-t border-slate-100">
                    <h4 className="text-xs font-extrabold text-slate-600 uppercase mb-2">
                      Recent Google Login Records ({cloudAnalytics.loginLogs.length})
                    </h4>
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-1.5">Name</th>
                          <th className="py-1.5">Email</th>
                          <th className="py-1.5">Role</th>
                          <th className="py-1.5">Logged In At</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {cloudAnalytics.loginLogs.map((l, idx) => (
                          <tr key={`${l.user_key}_${idx}`}>
                            <td className="py-1.5 font-bold text-[#103B2E]">{l.display_name}</td>
                            <td className="py-1.5 text-slate-600">{l.user_key}</td>
                            <td className="py-1.5 capitalize">{l.role}</td>
                            <td className="py-1.5 text-slate-500">{new Date(l.logged_in_at).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Achievement History */}
                {cloudAnalytics.achievementHistory && cloudAnalytics.achievementHistory.length > 0 && (
                  <div className="overflow-x-auto pt-2 border-t border-slate-100">
                    <h4 className="text-xs font-extrabold text-slate-600 uppercase mb-2">
                      Student Achievement History ({cloudAnalytics.achievementHistory.length})
                    </h4>
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-1.5">Student</th>
                          <th className="py-1.5">Mode</th>
                          <th className="py-1.5">Achievement</th>
                          <th className="py-1.5">Status</th>
                          <th className="py-1.5">Updated</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {cloudAnalytics.achievementHistory.map((ah, idx) => (
                          <tr key={`${ah.user_key}_${ah.achievement_id}_${idx}`}>
                            <td className="py-1.5 text-slate-700">{ah.user_key}</td>
                            <td className="py-1.5 capitalize">{ah.mode}</td>
                            <td className="py-1.5 font-mono text-[11px]">{ah.achievement_id}</td>
                            <td className="py-1.5 font-bold">
                              {ah.teacher_verified ? 'Teacher Verified ✅' : `${ah.progress_pct}%`}
                            </td>
                            <td className="py-1.5 text-slate-500">{new Date(ah.updated_at).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Security Audit Logs */}
                {cloudAnalytics.auditLogs && cloudAnalytics.auditLogs.length > 0 && (
                  <div className="overflow-x-auto pt-2 border-t border-slate-100">
                    <h4 className="text-xs font-extrabold text-slate-600 uppercase mb-2">
                      Admin Security Audit Logs ({cloudAnalytics.auditLogs.length})
                    </h4>
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-1.5">Actor</th>
                          <th className="py-1.5">Action</th>
                          <th className="py-1.5">Details</th>
                          <th className="py-1.5">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {cloudAnalytics.auditLogs.map((a, idx) => (
                          <tr key={`${a.action}_${idx}`}>
                            <td className="py-1.5 font-bold">{a.actor_email}</td>
                            <td className="py-1.5 font-mono text-[11px]">{a.action}</td>
                            <td className="py-1.5 text-slate-600">{a.details}</td>
                            <td className="py-1.5 text-slate-500">{new Date(a.created_at).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            <div className="bg-white rounded-3xl border border-slate-200 p-6 overflow-x-auto">
              <h3 className="font-extrabold text-[#103B2E] mb-4">
                Visitor &amp; Playtime Analytics ({visitorSessions.length} Sessions)
              </h3>
              {visitorSessions.length === 0 ? (
                <p className="text-sm text-slate-500">Abhi koi visitor session record nahi hua hai.</p>
              ) : (
                <table className="w-full text-left text-xs sm:text-sm min-w-[600px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 text-xs">
                      <th className="py-2">Player</th>
                      <th className="py-2">Status</th>
                      <th className="py-2">Time Spent</th>
                      <th className="py-2">Level</th>
                      <th className="py-2">Stars / Points</th>
                      <th className="py-2">Last Screen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visitorSessions.map((v) => (
                      <tr key={v.id}>
                        <td className="py-2.5 font-bold text-[#103B2E]">{v.name}</td>
                        <td className="py-2.5">{v.isLoggedIn ? 'Logged In ✅' : 'Guest'}</td>
                        <td className="py-2.5">
                          {Math.floor(v.secondsSpent / 60)}m {v.secondsSpent % 60}s
                        </td>
                        <td className="py-2.5">Level {String(v.level).padStart(2, '0')}</td>
                        <td className="py-2.5 font-bold">
                          {v.stars} ⭐ • {v.points} pts
                        </td>
                        <td className="py-2.5 text-slate-500">{v.lastScreen}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 overflow-x-auto">
              <h3 className="font-extrabold text-[#103B2E] mb-4">
                Registered Students &amp; Level 01 Results ({studentRows.length})
              </h3>
              {studentRows.length === 0 ? (
                <p className="text-sm text-slate-500">Abhi koi student register nahi hua hai.</p>
              ) : (
                <table className="w-full text-left text-xs sm:text-sm min-w-[600px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 text-xs">
                      <th className="py-2">Student Name</th>
                      <th className="py-2">Mode</th>
                      <th className="py-2">Lessons</th>
                      <th className="py-2">Games</th>
                      <th className="py-2">Points / Stars</th>
                      <th className="py-2">Final Test</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {studentRows.map(({ student, progress }) => (
                      <tr key={student.id}>
                        <td className="py-3 font-bold text-[#103B2E]">{student.fullName}</td>
                        <td className="py-3 capitalize">{student.learningMode}</td>
                        <td className="py-3">{progress.lessonsCompleted.length}/3</td>
                        <td className="py-3">{Object.keys(progress.gamesCompleted).length}/5</td>
                        <td className="py-3 font-bold">
                          {progress.totalPoints} pts • {progress.stars} ⭐
                        </td>
                        <td className="py-3">
                          {progress.finalTestResult
                            ? `${progress.finalTestResult.scorePercentage}% (${
                                progress.finalTestResult.passed ? 'Passed' : 'Retry'
                              })`
                            : 'Pending'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
};

const LessonEditorCard: React.FC<{
  lesson: QaidahLesson;
  onSave: (id: string, title: string, text: string) => void;
}> = ({ lesson, onSave }) => {
  const [title, setTitle] = useState(lesson.title);
  const [text, setText] = useState(lesson.lessonText);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
      <div className="text-xs font-extrabold text-[#D6AD55]">STAGE {lesson.stageNumber}</div>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full rounded-xl border border-slate-200 px-3 py-2 font-bold text-sm"
      />
      <textarea
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
      />
      <button
        onClick={() => onSave(lesson.id, title, text)}
        className="bg-[#145A42] text-white text-xs font-bold px-4 py-2 rounded-xl"
      >
        Save Lesson Text
      </button>
    </div>
  );
};
