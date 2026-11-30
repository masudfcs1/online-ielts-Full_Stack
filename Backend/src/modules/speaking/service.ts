import { Prisma } from '@prisma/client';
import { prisma } from '@/database';
import { AppError } from '@/helpers/error.helper';
import { aiProviderService } from '@/shared/ai-provider.service';
import { gamificationService } from '@/shared/gamification.service';

export class SpeakingService {
  async getTopics(filter: { search?: string }) {
    const topics = await prisma.speakingTopic.findMany({
      where: {
        status: 'PUBLISHED',
        ...(filter.search && {
          OR: [
            { title: { contains: filter.search, mode: 'insensitive' } },
            { category: { contains: filter.search, mode: 'insensitive' } },
          ],
        }),
      },
      orderBy: { createdAt: 'desc' },
    });

    return topics.map((t) => ({
      id: t.id,
      title: t.title,
      category: t.category,
      difficulty: t.difficulty,
      parts: t.partsJson,
    }));
  }

  async getAttempts(userId: number) {
    const attempts = await prisma.speakingAttempt.findMany({
      where: { userId },
      include: {
        topic: true,
        evaluations: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
    });

    return attempts.map((a) => ({
      id: a.id,
      topicId: a.topicId,
      topicTitle: a.topic.title,
      part: a.part === 'FULL' ? 'FULL' : Number(a.part),
      audioUrl: a.audioUrl ?? undefined,
      durationSeconds: a.durationSeconds,
      transcript: a.transcript ?? undefined,
      status: a.status,
      evaluation: a.evaluations[0]?.detailedFeedbackJson ?? undefined,
      createdAt: a.createdAt,
    }));
  }

  async submitRecording(
    userId: number,
    input: {
      topicId: string;
      part: string;
      durationSeconds: number;
      audioUrl?: string;
      transcript?: string;
    }
  ) {
    const topic = await prisma.speakingTopic.findUnique({ where: { id: input.topicId } });
    if (!topic) throw AppError.notFound('Speaking topic not found');

    const attempt = await prisma.$transaction(
      async (tx) => {
        const rec = await tx.speakingAttempt.create({
          data: {
            userId,
            topicId: topic.id,
            part: input.part,
            audioUrl: input.audioUrl,
            durationSeconds: input.durationSeconds,
            transcript: input.transcript,
            status: 'SUBMITTED',
          },
        });

        await gamificationService.awardXp(tx, {
          userId,
          amount: 80,
          sourceType: 'SPEAKING_ATTEMPT',
          sourceId: rec.id,
          description: `Completed speaking practice: ${topic.title}`,
        });

        return rec;
      },
      { maxWait: 10_000, timeout: 15_000 }
    );

    if (!aiProviderService.isConfigured() || !input.transcript) {
      return {
        message: aiProviderService.isConfigured()
          ? 'Speaking recording saved (transcript required for automated text evaluation).'
          : 'Speaking recording persisted securely. Configure GEMINI_API_KEY or OPENAI_API_KEY for automated AI scoring.',
        data: {
          id: attempt.id,
          topicId: attempt.topicId,
          topicTitle: topic.title,
          part: attempt.part,
          audioUrl: attempt.audioUrl ?? undefined,
          durationSeconds: attempt.durationSeconds,
          transcript: attempt.transcript ?? undefined,
          status: attempt.status,
          createdAt: attempt.createdAt,
        },
      };
    }

    const aiEval = await aiProviderService.evaluateSpeaking({
      topicTitle: topic.title,
      part: input.part,
      transcript: input.transcript,
    });

    await prisma.aIEvaluation.create({
      data: {
        userId,
        speakingAttemptId: attempt.id,
        module: 'SPEAKING',
        overallEstimatedBand: aiEval.overallEstimatedBand,
        criteriaJson: aiEval.criteria as unknown as Prisma.InputJsonValue,
        detailedFeedbackJson: aiEval as unknown as Prisma.InputJsonValue,
        pronunciationFeedbackJson: aiEval.pronunciationNotes as unknown as Prisma.InputJsonValue,
        fluencyFeedbackJson: aiEval.fluencySuggestions as unknown as Prisma.InputJsonValue,
        provider: aiEval.provider,
        model: aiEval.model,
        status: 'COMPLETED',
      },
    });

    await prisma.speakingAttempt.update({
      where: { id: attempt.id },
      data: { status: 'EVALUATED' },
    });

    return {
      message: 'Speaking recording evaluated',
      data: {
        id: attempt.id,
        topicId: attempt.topicId,
        topicTitle: topic.title,
        part: attempt.part,
        audioUrl: attempt.audioUrl ?? undefined,
        durationSeconds: attempt.durationSeconds,
        transcript: attempt.transcript ?? undefined,
        status: 'EVALUATED',
        evaluation: { ...aiEval, attemptId: attempt.id },
        createdAt: attempt.createdAt,
      },
    };
  }

  async examinerTurn(input: { sessionId: string; part: number; userTranscript: string }) {
    const turn = await aiProviderService.examinerTurn({
      part: input.part,
      userTranscript: input.userTranscript,
    });
    return {
      ...turn,
      nextPart: input.part < 3 ? ((input.part + 1) as 1 | 2 | 3) : undefined,
    };
  }
}

export const speakingService = new SpeakingService();
