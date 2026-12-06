import React, { useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  BookOpen,
  HelpCircle,
  Music,
  Plus,
  ShieldAlert,
  Upload,
  Users,
  Volume2,
  Check,
} from 'lucide-react';
import {
  AudioStatus,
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
  saveLevel01Letters,
  saveLevel01Questions,
} from '../services/storageService';
import { LEVELS_02_TO_20 } from '../data/levelsRegistry';
import {
  AUDIO_STATUS_LABELS,
  playLetterAudio,
  saveUploadedAudioBlob,
} from '../services/audioService';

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
  const [tab, setTab] = useState<'letters' | 'lessons' | 'questions' | 'levels20' | 'students'>('letters');
  const [statusBanner, setStatusBanner] = useState('');
  const [selectedAdminLvlNum, setSelectedAdminLvlNum] = useState(2);
  const [ruleOverrides, setRuleOverrides] = useState<Record<string, string>>(() =>
    getAdminLevelRuleOverrides()
  );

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

  const moveLetter = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= letters.length) return;
    const clone = [...letters];
    const tempOrder = clone[idx].displayOrder;
    clone[idx] = { ...clone[idx], displayOrder: clone[targetIdx].displayOrder };
    clone[targetIdx] = { ...clone[targetIdx], displayOrder: tempOrder };
    const saved = saveLevel01Letters(user, clone);
    onLettersChange(saved);
    setStatusBanner('Letter display order updated.');
  };

  const toggleLetterActive = (id: string) => {
    const next = letters.map((l) => (l.id === id ? { ...l, active: !l.active } : l));
    onLettersChange(saveLevel01Letters(user, next));
  };

  const handleAudioUpload = async (letterId: string, file: File | undefined) => {
    if (!file) return;
    await saveUploadedAudioBlob(user, letterId, file);
    const next = letters.map((l) =>
      l.id === letterId
        ? {
            ...l,
            audioStatus: 'uploaded' as AudioStatus,
            audioVerified: false,
            uploadedBy: user.fullName,
            uploadedAt: new Date().toISOString(),
          }
        : l
    );
    onLettersChange(saveLevel01Letters(user, next));
    setStatusBanner(`Audio uploaded for ${letterId}. Preview & set status to Verified/Published.`);
  };

  const handleAudioStatusChange = (letterId: string, status: AudioStatus) => {
    const verified = status === 'verified' || status === 'published';
    const next = letters.map((l) =>
      l.id === letterId ? { ...l, audioStatus: status, audioVerified: verified } : l
    );
    onLettersChange(saveLevel01Letters(user, next));
    setStatusBanner(`Audio status for ${letterId} updated to "${status}".`);
  };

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
          { id: 'letters', label: 'Letters & Audio', icon: <Music className="w-4 h-4" /> },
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

      {/* TAB 1: LETTERS & AUDIO MANAGEMENT */}
      {tab === 'letters' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 overflow-x-auto">
          <p className="text-xs text-slate-500 mb-4">
            Target Audio Path Convention: <code>/qaidah-audio/level-01/&lt;letter&gt;.mp3</code> • Only <strong>Verified</strong> or <strong>Published</strong> audio plays for students. Missing recordings display "Audio Coming Soon".
          </p>
          <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-xs">
                <th className="py-2 pr-3">Order</th>
                <th className="py-2 pr-3">Letter</th>
                <th className="py-2 pr-3">Roman Name</th>
                <th className="py-2 pr-3">Audio Status</th>
                <th className="py-2 pr-3">Upload / Preview</th>
                <th className="py-2">Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {letters.map((l, idx) => {
                const badge = AUDIO_STATUS_LABELS[l.audioStatus];
                return (
                  <tr key={l.id}>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-1">
                        <span className="font-bold w-6">{l.displayOrder}</span>
                        <button
                          onClick={() => moveLetter(idx, -1)}
                          className="p-1 rounded hover:bg-slate-100"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => moveLetter(idx, 1)}
                          className="p-1 rounded hover:bg-slate-100"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3 pr-3 font-arabic text-2xl text-[#103B2E]">
                      {l.arabicCharacter}
                    </td>
                    <td className="py-3 pr-3 font-bold">
                      {l.romanName}
                      <div className="text-[10px] text-slate-400 font-normal">{l.audioPath}</div>
                    </td>
                    <td className="py-3 pr-3">
                      <select
                        value={l.audioStatus}
                        onChange={(e) =>
                          handleAudioStatusChange(l.id, e.target.value as AudioStatus)
                        }
                        className={`text-xs font-bold px-2.5 py-1.5 rounded-xl border ${badge.badgeClass}`}
                      >
                        <option value="missing">Missing (Audio Coming Soon)</option>
                        <option value="uploaded">Uploaded</option>
                        <option value="under_review">Under Review</option>
                        <option value="verified">Verified</option>
                        <option value="published">Published</option>
                      </select>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2">
                        <label className="inline-flex items-center gap-1 bg-[#F7F9F6] hover:bg-[#E9F5EE] border border-slate-200 px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer">
                          <Upload className="w-3.5 h-3.5 text-[#145A42]" />
                          <span>{l.audioStatus === 'missing' ? 'Upload' : 'Replace'}</span>
                          <input
                            type="file"
                            accept="audio/*"
                            className="hidden"
                            onChange={(e) => handleAudioUpload(l.id, e.target.files?.[0])}
                          />
                        </label>
                        {l.audioStatus !== 'missing' && (
                          <button
                            onClick={() => playLetterAudio(l, 0.9, true)}
                            className="inline-flex items-center gap-1 bg-white border border-slate-200 px-2.5 py-1.5 rounded-xl text-xs font-bold hover:border-[#145A42]"
                          >
                            <Volume2 className="w-3.5 h-3.5 text-[#145A42]" /> Preview
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-3">
                      <button
                        onClick={() => toggleLetterActive(l.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                          l.active
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {l.active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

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

      {/* TAB 4: STUDENT PROGRESS & RESULTS */}
      {tab === 'students' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 overflow-x-auto">
          <h3 className="font-extrabold text-[#103B2E] mb-4">
            Registered Students & Level 01 Results ({studentRows.length})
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
      )}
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
