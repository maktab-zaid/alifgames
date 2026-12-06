-- ============================================================================
-- QURANI QAIDAH – 50-LEVEL PLATFORM SCHEMA (LEVEL 01 ACTIVE)
-- Additive PostgreSQL / Supabase Migration with Foreign Keys, Indexes & RLS
-- ============================================================================

-- 1. Courses Table
CREATE TABLE IF NOT EXISTS public.qaidah_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  total_levels INTEGER NOT NULL DEFAULT 50 CHECK (total_levels > 0),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'draft')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Levels Table (Supports Level 01–50)
CREATE TABLE IF NOT EXISTS public.qaidah_levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.qaidah_courses(id) ON DELETE CASCADE,
  level_number INTEGER NOT NULL CHECK (level_number BETWEEN 1 AND 50),
  title TEXT NOT NULL,
  takhti_number INTEGER NOT NULL CHECK (takhti_number >= 1),
  status TEXT NOT NULL DEFAULT 'locked' CHECK (status IN ('active', 'locked', 'coming_soon')),
  passing_percentage INTEGER NOT NULL DEFAULT 80 CHECK (passing_percentage BETWEEN 50 AND 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (course_id, level_number)
);
CREATE INDEX IF NOT EXISTS idx_qaidah_levels_course_num ON public.qaidah_levels(course_id, level_number);

-- 3. Letters Table (Stable letter IDs, Arabic characters, audio verification)
CREATE TABLE IF NOT EXISTS public.qaidah_letters (
  id TEXT PRIMARY KEY,
  level_id UUID NOT NULL REFERENCES public.qaidah_levels(id) ON DELETE CASCADE,
  arabic_character TEXT NOT NULL,
  roman_name TEXT NOT NULL,
  display_order INTEGER NOT NULL CHECK (display_order > 0),
  visual_hint TEXT,
  audio_url TEXT,
  audio_status TEXT NOT NULL DEFAULT 'missing' CHECK (audio_status IN ('missing', 'uploaded', 'under_review', 'verified', 'published')),
  audio_verified BOOLEAN NOT NULL DEFAULT FALSE,
  audio_uploaded_by UUID REFERENCES auth.users(id),
  audio_uploaded_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_qaidah_letters_level_order ON public.qaidah_letters(level_id, display_order);

-- 4. Lessons Table
CREATE TABLE IF NOT EXISTS public.qaidah_lessons (
  id TEXT PRIMARY KEY,
  level_id UUID NOT NULL REFERENCES public.qaidah_levels(id) ON DELETE CASCADE,
  stage_number INTEGER NOT NULL CHECK (stage_number >= 1),
  title TEXT NOT NULL,
  lesson_text TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_qaidah_lessons_level ON public.qaidah_lessons(level_id, display_order);

-- 5. Games Registry Table
CREATE TABLE IF NOT EXISTS public.qaidah_games (
  id TEXT PRIMARY KEY,
  level_id UUID NOT NULL REFERENCES public.qaidah_levels(id) ON DELETE CASCADE,
  game_type TEXT NOT NULL CHECK (game_type IN ('harf_dekho', 'audio_pehchano', 'harf_matching', 'missing_harf', 'harf_hunt')),
  title TEXT NOT NULL,
  instructions TEXT NOT NULL,
  question_count INTEGER NOT NULL DEFAULT 10 CHECK (question_count > 0),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Reusable Question Bank
CREATE TABLE IF NOT EXISTS public.qaidah_questions (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL REFERENCES public.qaidah_games(id) ON DELETE CASCADE,
  question_type TEXT NOT NULL,
  question_text TEXT NOT NULL,
  target_letter_id TEXT REFERENCES public.qaidah_letters(id) ON DELETE SET NULL,
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_answer TEXT NOT NULL,
  explanation TEXT,
  difficulty TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_qaidah_questions_game ON public.qaidah_questions(game_id, status);

-- 7. Student Game Sessions (Prevents duplicate submissions via client_session_key)
CREATE TABLE IF NOT EXISTS public.qaidah_game_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_session_key TEXT UNIQUE,
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  game_id TEXT NOT NULL REFERENCES public.qaidah_games(id) ON DELETE CASCADE,
  score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0),
  correct_answers INTEGER NOT NULL DEFAULT 0 CHECK (correct_answers >= 0),
  incorrect_answers INTEGER NOT NULL DEFAULT 0 CHECK (incorrect_answers >= 0),
  accuracy NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (accuracy BETWEEN 0 AND 100),
  stars_earned INTEGER NOT NULL DEFAULT 0 CHECK (stars_earned BETWEEN 0 AND 3),
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_qaidah_sessions_student ON public.qaidah_game_sessions(student_id, game_id);

-- 8. Student Progress Table
CREATE TABLE IF NOT EXISTS public.qaidah_student_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  level_id UUID NOT NULL REFERENCES public.qaidah_levels(id) ON DELETE CASCADE,
  learning_mode TEXT NOT NULL DEFAULT 'standard' CHECK (learning_mode IN ('kids', 'standard', 'advanced')),
  lessons_completed JSONB NOT NULL DEFAULT '[]'::jsonb,
  games_completed JSONB NOT NULL DEFAULT '{}'::jsonb,
  total_points INTEGER NOT NULL DEFAULT 0 CHECK (total_points >= 0),
  stars INTEGER NOT NULL DEFAULT 0 CHECK (stars >= 0),
  test_score INTEGER CHECK (test_score BETWEEN 0 AND 100),
  test_passed BOOLEAN NOT NULL DEFAULT FALSE,
  completion_status TEXT NOT NULL DEFAULT 'in_progress' CHECK (completion_status IN ('not_started', 'in_progress', 'completed')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, level_id)
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.qaidah_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qaidah_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qaidah_letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qaidah_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qaidah_games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qaidah_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qaidah_game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qaidah_student_progress ENABLE ROW LEVEL SECURITY;

-- Public / Authenticated read-only access for active curriculum
CREATE POLICY "Read active courses" ON public.qaidah_courses FOR SELECT USING (status = 'active');
CREATE POLICY "Read levels" ON public.qaidah_levels FOR SELECT USING (true);
CREATE POLICY "Read active letters" ON public.qaidah_letters FOR SELECT USING (status = 'active');
CREATE POLICY "Read active lessons" ON public.qaidah_lessons FOR SELECT USING (status = 'active');
CREATE POLICY "Read active games" ON public.qaidah_games FOR SELECT USING (status = 'active');

-- Students can only read and insert their own sessions and progress
CREATE POLICY "Students view own sessions" ON public.qaidah_game_sessions
  FOR SELECT USING (auth.uid() = student_id);
CREATE POLICY "Students insert own sessions" ON public.qaidah_game_sessions
  FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students view own progress" ON public.qaidah_student_progress
  FOR SELECT USING (auth.uid() = student_id);
CREATE POLICY "Students upsert own progress" ON public.qaidah_student_progress
  FOR ALL USING (auth.uid() = student_id) WITH CHECK (auth.uid() = student_id);

-- Admin write policies (based on JWT app_metadata.role = 'admin')
CREATE POLICY "Admins manage courses" ON public.qaidah_courses
  FOR ALL USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
CREATE POLICY "Admins manage levels" ON public.qaidah_levels
  FOR ALL USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
CREATE POLICY "Admins manage letters" ON public.qaidah_letters
  FOR ALL USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
CREATE POLICY "Admins manage lessons" ON public.qaidah_lessons
  FOR ALL USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
CREATE POLICY "Admins manage games" ON public.qaidah_games
  FOR ALL USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
CREATE POLICY "Admins manage questions" ON public.qaidah_questions
  FOR ALL USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
CREATE POLICY "Admins view all progress" ON public.qaidah_student_progress
  FOR SELECT USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
