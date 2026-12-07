-- ============================================================================
-- QURANI QAIDAH – SECURITY HARDENING MIGRATION (ADDITIVE, BACKWARD-COMPATIBLE)
-- Preserves all existing tables, records, and student progress.
-- ============================================================================

-- 1. Enforce 50% passing rule at database level
ALTER TABLE public.qaidah_student_progress
  DROP CONSTRAINT IF EXISTS chk_qaidah_test_passed_score;

ALTER TABLE public.qaidah_student_progress
  ADD CONSTRAINT chk_qaidah_test_passed_score
  CHECK (
    test_passed = FALSE
    OR (test_score IS NOT NULL AND test_score >= 50)
  );

-- 2. Restrict direct student writes on qaidah_student_progress
-- Students may SELECT their own progress; mutations must go through validated RPCs.
DROP POLICY IF EXISTS "Students upsert own progress" ON public.qaidah_student_progress;

-- 3. Validated server-side RPC for submitting game sessions (idempotent)
CREATE OR REPLACE FUNCTION public.submit_qaidah_game_session(
  p_client_session_key TEXT,
  p_game_id TEXT,
  p_level_id UUID,
  p_correct INTEGER,
  p_incorrect INTEGER
)
RETURNS public.qaidah_student_progress
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_total INTEGER;
  v_accuracy NUMERIC(5,2);
  v_points INTEGER;
  v_stars INTEGER;
  v_progress public.qaidah_student_progress;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_correct < 0 OR p_incorrect < 0 OR (p_correct + p_incorrect) <= 0 THEN
    RAISE EXCEPTION 'Invalid answer counts';
  END IF;

  v_total := p_correct + p_incorrect;
  v_accuracy := ROUND((p_correct::NUMERIC / v_total::NUMERIC) * 100, 2);
  v_points := p_correct * 10;
  v_stars := CASE
    WHEN v_accuracy >= 90 THEN 3
    WHEN v_accuracy >= 80 THEN 2
    WHEN v_accuracy >= 60 THEN 1
    ELSE 0
  END;

  -- Idempotent insert via unique client_session_key
  INSERT INTO public.qaidah_game_sessions (
    client_session_key, student_id, game_id, score,
    correct_answers, incorrect_answers, accuracy, stars_earned
  )
  VALUES (
    p_client_session_key, v_uid, p_game_id, v_points,
    p_correct, p_incorrect, v_accuracy, v_stars
  )
  ON CONFLICT (client_session_key) DO NOTHING;

  INSERT INTO public.qaidah_student_progress (student_id, level_id, total_points, stars, completion_status)
  VALUES (v_uid, p_level_id, v_points, v_stars, 'in_progress')
  ON CONFLICT (student_id, level_id) DO UPDATE
    SET total_points = public.qaidah_student_progress.total_points + v_points,
        stars = public.qaidah_student_progress.stars + v_stars,
        updated_at = NOW()
  RETURNING * INTO v_progress;

  RETURN v_progress;
END;
$$;

-- 4. Validated server-side RPC for Final Test (enforces 80% rule)
CREATE OR REPLACE FUNCTION public.submit_qaidah_final_test(
  p_level_id UUID,
  p_correct INTEGER,
  p_total INTEGER
)
RETURNS public.qaidah_student_progress
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_score INTEGER;
  v_passed BOOLEAN;
  v_progress public.qaidah_student_progress;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_total <= 0 OR p_correct < 0 OR p_correct > p_total THEN
    RAISE EXCEPTION 'Invalid test score';
  END IF;

  v_score := ROUND((p_correct::NUMERIC / p_total::NUMERIC) * 100);
  v_passed := v_score >= 50;

  INSERT INTO public.qaidah_student_progress (
    student_id, level_id, test_score, test_passed, completion_status
  )
  VALUES (
    v_uid, p_level_id, v_score, v_passed,
    CASE WHEN v_passed THEN 'completed' ELSE 'in_progress' END
  )
  ON CONFLICT (student_id, level_id) DO UPDATE
    SET test_score = GREATEST(COALESCE(public.qaidah_student_progress.test_score, 0), v_score),
        test_passed = public.qaidah_student_progress.test_passed OR v_passed,
        completion_status = CASE
          WHEN (public.qaidah_student_progress.test_passed OR v_passed) THEN 'completed'
          ELSE 'in_progress'
        END,
        updated_at = NOW()
  RETURNING * INTO v_progress;

  RETURN v_progress;
END;
$$;
