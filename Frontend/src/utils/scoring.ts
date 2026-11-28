import type { QuestionResultDetail, TestAttemptAnswer, TestAttemptResult, IeltsTest } from '@/types/ielts.types';
import { convertRawScoreToBand } from '@/utils/format';

/**
 * Official IELTS rounding to the nearest 0.5 band:
 * e.g. 6.25 -> 6.5, 6.75 -> 7.0, 6.125 -> 6.0.
 */
export function calculateOverallIeltsBand(bands: number[]): number {
  if (!bands.length) return 0;
  const mean = bands.reduce((acc, value) => acc + value, 0) / bands.length;
  return Math.round(mean * 2) / 2;
}

export function normalizeAnswerToken(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function evaluateAnswerMatch(
  userAnswer: string | string[] | undefined,
  correctAnswers: string[] = []
): boolean {
  if (!userAnswer || correctAnswers.length === 0) return false;
  if (Array.isArray(userAnswer)) {
    const normalizedUser = [...userAnswer].map(normalizeAnswerToken).filter(Boolean).sort();
    const normalizedCorrect = [...correctAnswers].map(normalizeAnswerToken).filter(Boolean).sort();
    return (
      normalizedUser.length === normalizedCorrect.length &&
      normalizedUser.every((val, idx) => val === normalizedCorrect[idx])
    );
  }
  const normalized = normalizeAnswerToken(userAnswer);
  return correctAnswers.some((candidate) => normalizeAnswerToken(candidate) === normalized);
}

/**
 * Used ONLY for Public Interactive Demo grading and Admin Student Preview scoring
 * when running local sample fixtures without submitting to a live backend attempt.
 */
export function computeLocalDemoEvaluation(
  test: IeltsTest,
  answers: Record<string, TestAttemptAnswer>,
  durationTakenSeconds: number
): TestAttemptResult {
  const questionResults: QuestionResultDetail[] = [];
  let rawScore = 0;
  let maxScore = 0;

  const sectionTotals = new Map<string, { title: string; correct: number; total: number }>();
  const typeTotals = new Map<string, { correct: number; total: number }>();

  for (const section of test.sections) {
    const secEntry = { title: section.title, correct: 0, total: 0 };
    for (const group of section.questionGroups) {
      for (const question of group.questions) {
        const userAns = answers[question.id]?.value;
        const isCorrect = evaluateAnswerMatch(userAns, question.correctAnswers || []);
        const marksAwarded = isCorrect ? question.marks : 0;
        rawScore += marksAwarded;
        maxScore += question.marks;

        secEntry.total += 1;
        if (isCorrect) secEntry.correct += 1;

        const existingType = typeTotals.get(question.type) || { correct: 0, total: 0 };
        existingType.total += 1;
        if (isCorrect) existingType.correct += 1;
        typeTotals.set(question.type, existingType);

        questionResults.push({
          questionId: question.id,
          questionNumber: question.questionNumber,
          type: question.type,
          prompt: question.prompt,
          userAnswer: userAns ?? null,
          correctAnswers: question.correctAnswers || [],
          isCorrect,
          marksAwarded,
          maxMarks: question.marks,
          explanation: question.explanation || 'Review the highlighted evidence in the passage.',
          evidenceParagraph: question.evidenceParagraph,
        });
      }
    }
    sectionTotals.set(section.id, secEntry);
  }

  const totalQuestions = questionResults.length;
  const correctCount = questionResults.filter((item) => item.isCorrect).length;
  const unansweredCount = questionResults.filter(
    (item) =>
      item.userAnswer === null ||
      (typeof item.userAnswer === 'string' && !item.userAnswer.trim()) ||
      (Array.isArray(item.userAnswer) && item.userAnswer.length === 0)
  ).length;
  const incorrectCount = totalQuestions - correctCount - unansweredCount;
  const estimatedBand = convertRawScoreToBand(correctCount, totalQuestions || 40);

  return {
    attemptId: `demo-${Date.now()}`,
    testId: test.id,
    testTitle: test.title,
    track: test.track,
    skill: test.skill,
    mode: 'DEMO',
    submittedAt: new Date().toISOString(),
    durationTakenSeconds,
    overallBand: estimatedBand,
    rawScore,
    totalQuestions,
    correctCount,
    incorrectCount,
    unansweredCount,
    xpEarned: 0,
    skillBreakdown: [
      {
        skill: test.skill === 'FULL_MOCK' ? 'READING' : test.skill,
        rawScore: correctCount,
        maxRawScore: totalQuestions,
        estimatedBand,
        accuracyPercent: totalQuestions ? Math.round((correctCount / totalQuestions) * 100) : 0,
      },
    ],
    sectionBreakdown: Array.from(sectionTotals.entries()).map(([sectionId, entry]) => ({
      sectionId,
      sectionTitle: entry.title,
      correct: entry.correct,
      total: entry.total,
      accuracyPercent: entry.total ? Math.round((entry.correct / entry.total) * 100) : 0,
    })),
    questionTypeBreakdown: Array.from(typeTotals.entries()).map(([type, entry]) => ({
      type: type as QuestionResultDetail['type'],
      correct: entry.correct,
      total: entry.total,
      accuracyPercent: entry.total ? Math.round((entry.correct / entry.total) * 100) : 0,
    })),
    recommendations: [
      'Review every missed question alongside its paragraph evidence before retaking.',
      'Target any question type below 70% accuracy in Question-Type Drills.',
    ],
    questionResults,
  };
}
