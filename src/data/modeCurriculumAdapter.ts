import { LearningMode, LevelActivity, LevelCurriculum, LevelQuestionItem } from '../types/qaidah';

/**
 * Adapts an authentic Qaidah LevelCurriculum into Kids, Standard (1.5x medium),
 * or Advanced (detailed 10–12+ Arabic application) without inventing fake rules.
 * Every extra question is derived directly from the level's verified examples and ruleText.
 */
export function adaptCurriculumForMode(
  base: LevelCurriculum,
  mode: LearningMode
): LevelCurriculum {
  if (mode === 'kids') return base;

  const isAdv = mode === 'advanced';
  const examples = base.examples || [];

  // Derive meaningful example-based recognition & application questions
  const derivedExampleQuestions: LevelQuestionItem[] = examples.map((ex, idx) => {
    const distractors = examples
      .filter((other) => other.id !== ex.id)
      .slice(0, 2)
      .map((other) => ({
        label: other.romanLabel,
        value: other.id,
      }));
    const fallbackDistractor =
      distractors.length < 2
        ? [{ label: 'Koi aur Qaidah (Is level se alag)', value: `other_${idx}` }]
        : [];
    const options = [
      { label: ex.romanLabel, value: ex.id },
      ...distractors,
      ...fallbackDistractor,
    ];
    return {
      id: `${base.id}_${mode}_exq_${idx + 1}`,
      prompt: isAdv
        ? `Arabic misaal (${ex.arabic}) par gaur karein — ismein kaunsa qaaidah / misaal laagu hoti hai?`
        : `Is Arabic misaal ko pehchanein (${base.topic}):`,
      arabicDisplay: ex.arabic,
      spokenArabic: ex.spokenArabic || ex.arabic,
      options,
      correctValue: ex.id,
      explanation: `${ex.explanation} (Authentic Qaidah Takhti ${base.takhtiNumber})`,
      difficulty: isAdv ? 'hard' : 'medium',
    };
  });

  // In Advanced mode, also build reverse Arabic-selection questions from examples
  const reverseArabicQuestions: LevelQuestionItem[] = isAdv
    ? examples.slice(0, 3).map((ex, idx) => {
        const otherAr = examples
          .filter((o) => o.id !== ex.id)
          .slice(0, 2)
          .map((o) => ({ label: o.arabic, value: o.id, isArabic: true }));
        return {
          id: `${base.id}_adv_rev_${idx + 1}`,
          prompt: `"${ex.romanLabel}" ki sahih Arabic misaal chunein:`,
          options: [{ label: ex.arabic, value: ex.id, isArabic: true }, ...otherAr],
          correctValue: ex.id,
          explanation: `${ex.arabic} — ${ex.explanation}`,
          difficulty: 'hard',
        };
      })
    : [];

  const adaptedActivities: LevelActivity[] = base.activities.map((act, idx) => {
    if (act.mode === 'matching') {
      return {
        ...act,
        title: isAdv ? `${act.title} (Detailed)` : `${act.title} (Practice)`,
      };
    }
    const baseQs = act.questions.map((q) => ({
      ...q,
      id: `${q.id}_${mode}`,
      difficulty: (isAdv ? 'hard' : 'medium') as 'medium' | 'hard',
    }));
    // Standard ~1.5x (add 2 example questions), Advanced adds example + reverse Arabic questions
    const extraCount = isAdv ? derivedExampleQuestions.length : Math.max(2, Math.ceil(baseQs.length * 0.5));
    const extras = idx === 0
      ? [...derivedExampleQuestions.slice(0, extraCount), ...(isAdv ? reverseArabicQuestions : [])]
      : derivedExampleQuestions.slice(0, Math.min(2, derivedExampleQuestions.length));

    return {
      ...act,
      id: `${act.id}_${mode}`,
      title: isAdv ? `${act.title} (Advanced)` : `${act.title} (Standard)`,
      subtitle: isAdv ? 'Detailed Rule Application' : 'Medium Reading & Rule Practice',
      questions: [...baseQs, ...extras],
    };
  });

  // Expand Final Test meaningfully (Standard ~1.5x, Advanced ~2x)
  const baseFinal = base.finalTestQuestions.map((q) => ({
    ...q,
    id: `${q.id}_${mode}`,
    difficulty: (isAdv ? 'hard' : 'medium') as 'medium' | 'hard',
  }));
  const extraFinal = isAdv
    ? [...derivedExampleQuestions, ...reverseArabicQuestions].slice(0, 5)
    : derivedExampleQuestions.slice(0, Math.max(2, Math.ceil(baseFinal.length * 0.5)));

  const modeRuleNote = isAdv
    ? `${base.ruleText} [Advanced Study: Is qaaide ko Quran ki misaalon par khud apply karein. Yaad rakhein: digital test sirf qawaid ki samajh ke liye hai; sahih Makharij ustad ke saamne sunana zaroori hai.]`
    : `${base.ruleText} [Standard Practice: Har misaal ko kam az kam 2 baar padh kar rule pehchanein.]`;

  return {
    ...base,
    title: isAdv ? `${base.title} • Advanced` : `${base.title} • Standard`,
    ruleText: modeRuleNote,
    activities: adaptedActivities,
    finalTestQuestions: [...baseFinal, ...extraFinal],
  };
}
