import { IeltsTrack, Prisma } from '@prisma/client';
import { prisma } from '@/database';
import { AppError } from '@/helpers/error.helper';
import { aiProviderService } from '@/shared/ai-provider.service';
import { gamificationService } from '@/shared/gamification.service';

export class WritingService {
  async getPrompts(filter: { track?: IeltsTrack; taskType?: string; search?: string }) {
    const prompts = await prisma.writingPrompt.findMany({
      where: {
        status: 'PUBLISHED',
        ...(filter.track && filter.track !== 'BOTH' && { track: { in: [filter.track, 'BOTH'] } }),
        ...(filter.taskType && { taskType: filter.taskType }),
        ...(filter.search && {
          OR: [
            { title: { contains: filter.search, mode: 'insensitive' } },
            { prompt: { contains: filter.search, mode: 'insensitive' } },
          ],
        }),
      },
      include: { modelAnswers: true },
      orderBy: { createdAt: 'desc' },
    });

    return prompts.map((p) => ({
      id: p.id,
      title: p.title,
      taskType: p.taskType,
      track: p.track,
      prompt: p.prompt,
      imageUrl: p.imageUrl ?? undefined,
      minWords: p.minWords,
      recommendedMinutes: p.recommendedMinutes,
      difficulty: p.difficulty,
      tags: p.tags,
      modelAnswers: p.modelAnswers.map((m) => ({
        id: m.id,
        promptId: m.promptId,
        targetBand: Number(m.targetBand),
        title: m.title,
        contentHtml: m.contentHtml,
        examinerNotes: m.examinerNotes,
        keyVocabulary: m.keyVocabulary,
      })),
    }));
  }

  async getSubmissions(userId: number) {
    const subs = await prisma.writingSubmission.findMany({
      where: { userId },
      include: {
        prompt: true,
        evaluations: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return subs.map((s) => ({
      id: s.id,
      promptId: s.promptId,
      promptTitle: s.prompt.title,
      taskType: s.prompt.taskType,
      track: s.prompt.track,
      contentHtml: s.contentHtml,
      plainText: s.plainText,
      wordCount: s.wordCount,
      status: s.status,
      durationSeconds: s.durationSeconds,
      evaluation: s.evaluations[0]?.detailedFeedbackJson ?? undefined,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
    }));
  }

  async saveDraft(
    userId: number,
    input: {
      id?: string;
      promptId: string;
      contentHtml: string;
      plainText: string;
      wordCount: number;
      durationSeconds: number;
    }
  ) {
    const prompt = await prisma.writingPrompt.findUnique({ where: { id: input.promptId } });
    if (!prompt) throw AppError.notFound('Writing prompt not found');

    const record = input.id
      ? await prisma.writingSubmission.update({
          where: { id: input.id, userId },
          data: {
            contentHtml: input.contentHtml,
            plainText: input.plainText,
            wordCount: input.wordCount,
            durationSeconds: input.durationSeconds,
          },
          include: { prompt: true },
        })
      : await prisma.writingSubmission.create({
          data: {
            userId,
            promptId: prompt.id,
            contentHtml: input.contentHtml,
            plainText: input.plainText,
            wordCount: input.wordCount,
            durationSeconds: input.durationSeconds,
            status: 'DRAFT',
          },
          include: { prompt: true },
        });

    return {
      id: record.id,
      promptId: record.promptId,
      promptTitle: record.prompt.title,
      taskType: record.prompt.taskType,
      track: record.prompt.track,
      contentHtml: record.contentHtml,
      plainText: record.plainText,
      wordCount: record.wordCount,
      status: record.status,
      durationSeconds: record.durationSeconds,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  async submitAndEvaluate(
    userId: number,
    input: {
      promptId: string;
      contentHtml: string;
      plainText: string;
      wordCount: number;
      durationSeconds: number;
      requestAiEvaluation: boolean;
    }
  ) {
    const prompt = await prisma.writingPrompt.findUnique({ where: { id: input.promptId } });
    if (!prompt) throw AppError.notFound('Writing prompt not found');

    const submission = await prisma.$transaction(
      async (tx) => {
        const sub = await tx.writingSubmission.create({
          data: {
            userId,
            promptId: prompt.id,
            contentHtml: input.contentHtml,
            plainText: input.plainText,
            wordCount: input.wordCount,
            durationSeconds: input.durationSeconds,
            status: 'SUBMITTED',
          },
        });

        await gamificationService.awardXp(tx, {
          userId,
          amount: 80,
          sourceType: 'WRITING_SUBMISSION',
          sourceId: sub.id,
          description: `Submitted writing task: ${prompt.title}`,
        });

        return sub;
      },
      { maxWait: 10_000, timeout: 15_000 }
    );

    if (!input.requestAiEvaluation || !aiProviderService.isConfigured()) {
      return {
        message: aiProviderService.isConfigured()
          ? 'Writing submission saved'
          : 'Writing submission saved to PostgreSQL. Configure GEMINI_API_KEY or OPENAI_API_KEY to enable automated AI scoring.',
        data: {
          id: submission.id,
          promptId: submission.promptId,
          promptTitle: prompt.title,
          taskType: prompt.taskType,
          track: prompt.track,
          contentHtml: submission.contentHtml,
          plainText: submission.plainText,
          wordCount: submission.wordCount,
          status: submission.status,
          durationSeconds: submission.durationSeconds,
          createdAt: submission.createdAt,
          updatedAt: submission.updatedAt,
        },
      };
    }

    const aiResult = await aiProviderService.evaluateWriting({
      prompt: prompt.prompt,
      taskType: prompt.taskType,
      plainText: input.plainText,
      wordCount: input.wordCount,
    });

    const evalRecord = await prisma.aIEvaluation.create({
      data: {
        userId,
        writingSubmissionId: submission.id,
        module: 'WRITING',
        overallEstimatedBand: aiResult.overallEstimatedBand,
        criteriaJson: aiResult.criteria as unknown as Prisma.InputJsonValue,
        detailedFeedbackJson: aiResult as unknown as Prisma.InputJsonValue,
        grammarAnalysisJson: aiResult.grammarMistakes as unknown as Prisma.InputJsonValue,
        vocabularyAnalysisJson: aiResult.vocabularyUpgrades as unknown as Prisma.InputJsonValue,
        recommendationsJson: aiResult.nextSteps as unknown as Prisma.InputJsonValue,
        provider: aiResult.provider,
        model: aiResult.model,
        status: 'COMPLETED',
      },
    });

    await prisma.writingSubmission.update({
      where: { id: submission.id },
      data: { status: 'EVALUATED' },
    });

    return {
      message: 'Writing evaluated successfully',
      data: {
        id: submission.id,
        promptId: submission.promptId,
        promptTitle: prompt.title,
        taskType: prompt.taskType,
        track: prompt.track,
        contentHtml: submission.contentHtml,
        plainText: submission.plainText,
        wordCount: submission.wordCount,
        status: 'EVALUATED',
        durationSeconds: submission.durationSeconds,
        evaluation: { ...aiResult, submissionId: submission.id, id: evalRecord.id },
        createdAt: submission.createdAt,
        updatedAt: submission.updatedAt,
      },
    };
  }

  async rewriteEssay(input: { originalText: string; taskType: string; targetBand: number }) {
    const rewritten = await aiProviderService.rewriteWriting(input);
    return {
      id: `rw-${Date.now()}`,
      ...rewritten,
      createdAt: new Date().toISOString(),
    };
  }
}

export const writingService = new WritingService();
