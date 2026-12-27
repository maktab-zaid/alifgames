export type LearningMode = 'kids' | 'standard' | 'advanced';

export type AudioStatus =
  | 'missing'
  | 'uploaded'
  | 'under_review'
  | 'verified'
  | 'published';

export type GameType =
  | 'harf_dekho'
  | 'audio_pehchano'
  | 'harf_matching'
  | 'missing_harf'
  | 'harf_hunt'
  | 'harf_runner';

export interface QaidahLetter {
  id: string;
  levelId: string;
  arabicCharacter: string;
  romanName: string;
  displayOrder: number;
  audioPath: string;
  audioStatus: AudioStatus;
  audioVerified: boolean;
  uploadedBy?: string;
  uploadedAt?: string;
  visualHint?: string;
  active: boolean;
}

export interface QaidahLesson {
  id: string;
  levelId: string;
  stageNumber: 1 | 2 | 3;
  title: string;
  lessonText: string;
  displayOrder: number;
  active: boolean;
}

export interface QaidahQuestion {
  id: string;
  gameId: GameType | 'final_test';
  questionType: string;
  questionText: string;
  targetLetterId?: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  active: boolean;
}

export interface GameConfig {
  id: GameType;
  levelId: string;
  title: string;
  subtitle: string;
  instructions: string;
  questionCount: number;
  active: boolean;
}

export interface LevelSummary {
  id: string;
  levelNumber: number;
  title: string;
  takhtiNumber: number;
  takhtiRangeLabel: string;
  status: 'active' | 'locked';
  passingPercentage: number;
}

export interface GameResultPayload {
  sessionKey: string;
  gameId: GameType;
  gameName: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  accuracy: number;
  pointsEarned: number;
  starsEarned: number;
}

export interface LevelExample {
  id: string;
  arabic: string;
  romanLabel: string;
  explanation: string;
  spokenArabic?: string;
}

export interface LevelQuestionItem {
  id: string;
  prompt: string;
  arabicDisplay?: string;
  spokenArabic?: string;
  options: Array<{ label: string; value: string; isArabic?: boolean }>;
  correctValue: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface LevelActivity {
  id: string;
  title: string;
  subtitle: string;
  instructions: string;
  mode: 'mcq' | 'audio_mcq' | 'matching';
  questions: LevelQuestionItem[];
  matchingPairs?: Array<{ id: string; arabic: string; roman: string; spokenArabic?: string }>;
}

export interface LevelCurriculum {
  id: string;
  levelNumber: number;
  title: string;
  takhtiNumber: number;
  topic: string;
  objectives: string[];
  ruleText: string;
  teacherVerificationNote?: string;
  examples: LevelExample[];
  activities: LevelActivity[];
  finalTestQuestions: LevelQuestionItem[];
}

export interface LevelProgressEntry {
  lessonCompleted: boolean;
  gamesCompleted: Record<string, { bestScore: number; bestAccuracy: number; stars: number; attempts: number }>;
  finalTestResult?: {
    scorePercentage: number;
    correctCount: number;
    totalCount: number;
    passed: boolean;
    completedAt: string;
  };
}

export interface StudentProgress {
  studentId: string;
  levelId: string;
  lessonsCompleted: number[]; // stage numbers 1, 2, 3 for Level 01
  gamesCompleted: Partial<Record<GameType, { bestScore: number; bestAccuracy: number; stars: number; attempts: number }>>;
  levelsProgress?: Record<string, LevelProgressEntry>; // Level 02–20 progress
  totalPoints: number;
  stars: number;
  finalTestResult?: {
    scorePercentage: number;
    correctCount: number;
    totalCount: number;
    passed: boolean;
    completedAt: string;
  };
  completionStatus: 'not_started' | 'in_progress' | 'completed';
  submittedSessionKeys: string[];
  lastActivityAt: string;
}

export interface UserProfile {
  id: string;
  role: 'student' | 'admin';
  fullName: string;
  contact: string;
  learningMode: LearningMode;
  preferredLanguage: 'Roman Urdu' | 'English' | 'Urdu';
  isDemoAccount: boolean;
  createdAt: string;
}

export interface AccessibilitySettings {
  arabicScale: number; // 0.85 to 1.4
  volume: number; // 0 to 1
  muted: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
}
