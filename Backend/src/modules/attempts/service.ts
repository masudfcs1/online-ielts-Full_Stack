import { Prisma } from '@prisma/client';
import { prisma } from '@/database';
import { AppError } from '@/helpers/error.helper';
import { gamificationService } from '@/shared/gamification.service';
import {
  CustomScoringBandEntry,
  convertRawScoreToBand,
  scoreObjectiveAnswer,
} from '@/shared/scoring.service';

interface IncomingAnswerEntry {
  questionId: string;
  value: string | string[];
  flagged?: boolean;
}

export class AttemptsService {
  async startAttempt(
    userId: number,
    input: {
      testId: string;
      mode: 'PRACTICE' | 'EXAM' | 'DRILL' | 'DEMO';
      track?: 'ACADEMIC' | 'GENERAL_TRAINING' | 'BOTH';
    }
  ) {
    const test = await prisma.ieltsTest.findFirst({
      where: {
        OR: [{ id: input.testId }, { slug: input.testId }],
        status: 'PUBLISHED',
      },
    });
    if (!test) throw AppError.notFound('Published test not found');

    const priorCount = await prisma.testAttempt.count({
      where: { userId, testId: test.id },
    });

    const totalSeconds = Math.max(test.durationMinutes, 1) * 60;
    const expiresAt =
      input.mode === 'EXAM' ? new Date(Date.now() + (totalSeconds + 60) * 1000) : null;

    const attempt = await prisma.testAttempt.create({
      data: {
        userId,
        testId: test.id,
        attemptNumber: priorCount + 1,
        mode: input.mode,
        track: input.track ?? test.track,
        status: 'IN_PROGRESS',
        remainingSeconds: totalSeconds,
        totalMarks: test.totalMarks,
        expiresAt,
      },
    });

    return {
      id: attempt.id,
      testId: attempt.testId,
      testTitle: test.title,
      skill: test.skill,
      track: attempt.track,
      mode: attempt.mode,
      status: attempt.status,
      startedAt: attempt.startedAt.toISOString(),
      remainingSeconds: attempt.remainingSeconds,
      answers: {},
      notes: attempt.notes ?? '',
    };
  }

  async saveProgress(
    userId: number,
    attemptId: string,
    payload: {
      answers: Record<string, IncomingAnswerEntry>;
      remainingSeconds: number;
      notes?: string;
      highlights?: unknown[];
    }
  ) {
    const attempt = await prisma.testAttempt.findUnique({
      where: { id: attemptId },
    });
    if (!attempt || attempt.userId !== userId) {
      throw AppError.notFound('Attempt not found');
    }
    if (attempt.status !== 'IN_PROGRESS') {
      throw AppError.badRequest('Attempt has already been submitted');
    }
    if (attempt.expiresAt && new Date() > attempt.expiresAt) {
      throw AppError.badRequest('Authoritative exam window has expired');
    }

    const testQuestions = await prisma.testQuestion.findMany({
      where: { section: { testId: attempt.testId } },
      select: { id: true, questionId: true },
    });
    const questionMap = new Map(testQuestions.map((tq) => [tq.questionId, tq]));

    await prisma.$transaction(
      async (tx) => {
        await tx.testAttempt.update({
          where: { id: attemptId },
          data: {
            remainingSeconds: payload.remainingSeconds,
            ...(payload.notes !== undefined && { notes: payload.notes }),
            ...(payload.highlights !== undefined && {
              highlightsJson: payload.highlights as Prisma.InputJsonValue,
            }),
          },
        });

        for (const [qId, entry] of Object.entries(payload.answers)) {
          const tq = questionMap.get(qId);
          if (!tq) continue;
          await tx.attemptResponse.upsert({
            where: { attemptId_testQuestionId: { attemptId, testQuestionId: tq.id } },
            create: {
              attemptId,
              testQuestionId: tq.id,
              answerJson: entry.value as Prisma.InputJsonValue,
              flagged: Boolean(entry.flagged),
            },
            update: {
              answerJson: entry.value as Prisma.InputJsonValue,
              flagged: Boolean(entry.flagged),
              answeredAt: new Date(),
            },
          });
        }
      },
      { maxWait: 10_000, timeout: 25_000 }
    );

    return {
      id: attempt.id,
      testId: attempt.testId,
      remainingSeconds: payload.remainingSeconds,
      status: attempt.status,
    };
  }

  async submitAttempt(
    userId: number,
    attemptId: string,
    payload: {
      answers: Record<string, IncomingAnswerEntry>;
      durationTakenSeconds: number;
    }
  ) {
    const attempt = await prisma.testAttempt.findUnique({
      where: { id: attemptId },
      include: {
        test: {
          include: {
            sections: {
              orderBy: { order: 'asc' },
              include: {
                testQuestions: {
                  orderBy: { displayOrder: 'asc' },
                  include: {
                    question: {
                      include: { answerKey: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!attempt || attempt.userId !== userId) {
      throw AppError.notFound('Attempt not found');
    }

    if (attempt.status !== 'IN_PROGRESS' && attempt.resultSummaryJson) {
      return attempt.resultSummaryJson;
    }

    const resultSummary = await prisma.$transaction(
      async (tx) => {
        let rawScore = 0;
        let totalMarks = 0;
        let correctCount = 0;
        let unansweredCount = 0;

        const sectionBreakdown: Array<{
          sectionId: string;
          sectionTitle: string;
          correct: number;
          total: number;
          accuracyPercent: number;
        }> = [];
        const typeCounts = new Map<string, { correct: number; total: number }>();
        const questionResults: Array<Record<string, unknown>> = [];
        const responseRows: Prisma.AttemptResponseCreateManyInput[] = [];

        for (const sec of attempt.test.sections) {
          let secCorrect = 0;
          const secTotal = sec.testQuestions.length;

          for (const tq of sec.testQuestions) {
            const q = tq.question;
            const maxMarks = tq.marksOverride ?? q.defaultMarks;
            totalMarks += maxMarks;

            const submittedEntry = payload.answers[q.id];
            const submittedVal = submittedEntry?.value ?? null;
            const isUnanswered =
              submittedVal === null ||
              (typeof submittedVal === 'string' && submittedVal.trim() === '') ||
              (Array.isArray(submittedVal) && submittedVal.length === 0);

            if (isUnanswered) unansweredCount += 1;

            const correctAnswers = Array.isArray(q.answerKey?.correctAnswersJson)
              ? (q.answerKey.correctAnswersJson as string[])
              : [];

            const graded = scoreObjectiveAnswer(submittedVal, maxMarks, {
              correctAnswers,
              caseSensitive: q.answerKey?.caseSensitive,
              partialCredit: q.answerKey?.partialCredit,
            });

            if (graded.isCorrect) {
              correctCount += 1;
              secCorrect += 1;
            }
            rawScore += Math.round(graded.awardedPoints);

            const typeBucket = typeCounts.get(q.type) ?? { correct: 0, total: 0 };
            typeBucket.total += 1;
            if (graded.isCorrect) typeBucket.correct += 1;
            typeCounts.set(q.type, typeBucket);

            responseRows.push({
              attemptId,
              testQuestionId: tq.id,
              answerJson: (submittedVal ?? '') as Prisma.InputJsonValue,
              flagged: Boolean(submittedEntry?.flagged),
              isCorrect: graded.isCorrect,
              awardedPoints: graded.awardedPoints,
            });

            questionResults.push({
              questionId: q.id,
              questionNumber: tq.questionNumber,
              type: q.type,
              prompt: q.prompt,
              userAnswer: submittedVal,
              correctAnswers,
              isCorrect: graded.isCorrect,
              marksAwarded: graded.awardedPoints,
              maxMarks,
              explanation: q.explanation ?? 'Review the source section.',
              evidenceParagraph: q.evidenceParagraph ?? undefined,
            });
          }

          sectionBreakdown.push({
            sectionId: sec.id,
            sectionTitle: sec.title,
            correct: secCorrect,
            total: secTotal,
            accuracyPercent: secTotal > 0 ? Math.round((secCorrect / secTotal) * 100) : 0,
          });
        }

        if (responseRows.length > 0) {
          await tx.attemptResponse.deleteMany({ where: { attemptId } });
          await tx.attemptResponse.createMany({ data: responseRows });
        }

        const totalQuestions = questionResults.length;
        const incorrectCount = Math.max(0, totalQuestions - correctCount - unansweredCount);
        const customTable = Array.isArray(attempt.test.scoringTable)
          ? (attempt.test.scoringTable as unknown as CustomScoringBandEntry[])
          : undefined;
        const estimatedBand = convertRawScoreToBand(correctCount, totalQuestions, customTable);

        const xpAmount = attempt.test.skill === 'FULL_MOCK' ? 250 : 100;
        const xpResult = await gamificationService.awardXp(tx, {
          userId,
          amount: xpAmount,
          sourceType: 'TEST_ATTEMPT',
          sourceId: attempt.id,
          description: `Completed ${attempt.test.title}`,
        });

        const skillEntry = attempt.test.skill === 'FULL_MOCK' ? 'READING' : attempt.test.skill;
        const summary = {
          attemptId: attempt.id,
          testId: attempt.test.id,
          testTitle: attempt.test.title,
          track: attempt.track,
          skill: attempt.test.skill,
          mode: attempt.mode,
          submittedAt: new Date().toISOString(),
          durationTakenSeconds: payload.durationTakenSeconds,
          overallBand: estimatedBand,
          rawScore: correctCount,
          totalQuestions,
          correctCount,
          incorrectCount,
          unansweredCount,
          xpEarned: xpResult.amount,
          skillBreakdown: [
            {
              skill: skillEntry,
              rawScore: correctCount,
              maxRawScore: totalQuestions,
              estimatedBand,
              accuracyPercent:
                totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0,
            },
          ],
          sectionBreakdown,
          questionTypeBreakdown: Array.from(typeCounts.entries()).map(([type, entry]) => ({
            type,
            correct: entry.correct,
            total: entry.total,
            accuracyPercent: entry.total > 0 ? Math.round((entry.correct / entry.total) * 100) : 0,
          })),
          recommendations: [
            estimatedBand < 7
              ? 'Review missed answers alongside their evidence paragraphs and practice Question-Type Drills.'
              : 'Strong accuracy. Push speed and consistency in Full Mock Exam mode.',
          ],
          questionResults,
        };

        await tx.testAttempt.update({
          where: { id: attempt.id },
          data: {
            status: 'EVALUATED',
            submittedAt: new Date(),
            completedAt: new Date(),
            durationTakenSeconds: payload.durationTakenSeconds,
            rawScore,
            totalMarks,
            estimatedBand,
            resultSummaryJson: summary as unknown as Prisma.InputJsonValue,
          },
        });

        return summary;
      },
      { maxWait: 10_000, timeout: 30_000 }
    );

    return resultSummary;
  }

  async getMyResults(userId: number, skill?: string) {
    const attempts = await prisma.testAttempt.findMany({
      where: {
        userId,
        status: { in: ['SUBMITTED', 'EVALUATED'] },
        ...(skill && { test: { skill: skill as never } }),
      },
      orderBy: { submittedAt: 'desc' },
      take: 50,
    });

    return attempts
      .map((a) => a.resultSummaryJson)
      .filter((item): item is Prisma.JsonValue => item !== null);
  }

  async getResultByAttemptId(userId: number, attemptId: string) {
    const attempt = await prisma.testAttempt.findUnique({ where: { id: attemptId } });
    if (!attempt || attempt.userId !== userId) {
      throw AppError.notFound('Result not found');
    }
    if (attempt.status === 'IN_PROGRESS') {
      throw AppError.forbidden('Answers and results are locked until test submission');
    }
    return attempt.resultSummaryJson;
  }
}

export const attemptsService = new AttemptsService();
