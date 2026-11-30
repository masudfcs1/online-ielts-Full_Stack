import { IeltsSkill, IeltsTrack, LearningModule, Prisma } from '@prisma/client';
import { prisma } from '@/database';
import { AppError } from '@/helpers/error.helper';
import { aiProviderService } from '@/shared/ai-provider.service';
import { gamificationService } from '@/shared/gamification.service';

export class LearningService {
  private formatStudyPlan(plan: Prisma.StudyPlanGetPayload<{ include: { tasks: true } }>) {
    const total = plan.tasks.length;
    const completed = plan.tasks.filter((t) => t.completed).length;
    const daysRemaining = Math.max(
      0,
      Math.ceil((plan.examDate.getTime() - Date.now()) / 86_400_000)
    );

    return {
      id: plan.id,
      config: {
        currentBand: Number(plan.currentBand),
        targetBand: Number(plan.targetBand),
        track: plan.track,
        examDate: plan.examDate.toISOString().slice(0, 10),
        dailyMinutes: plan.dailyMinutes,
        preferredSkills: plan.preferredSkills,
      },
      progressPercent: total > 0 ? Math.round((completed / total) * 100) : 0,
      daysRemaining,
      weakSkills: ['Writing Cohesion', 'Reading Heading Matching'],
      weeklyTasks: plan.tasks.map((t) => ({
        id: t.id,
        scheduledDate: t.scheduledDate,
        title: t.title,
        description: t.description,
        skill: t.skill,
        estimatedMinutes: t.estimatedMinutes,
        targetRoute: t.targetRoute,
        completed: t.completed,
        priority: t.priority,
      })),
      updatedAt: plan.updatedAt,
    };
  }

  async getStudyPlan(userId: number) {
    const plan = await prisma.studyPlan.findFirst({
      where: { userId, status: 'ACTIVE' },
      include: { tasks: { orderBy: { createdAt: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
    if (!plan) throw AppError.notFound('No active study plan found');
    return this.formatStudyPlan(plan);
  }

  async generateStudyPlan(
    userId: number,
    config: {
      currentBand: number;
      targetBand: number;
      track: IeltsTrack;
      examDate: string;
      dailyMinutes: number;
      preferredSkills: Array<Exclude<IeltsSkill, 'FULL_MOCK'>>;
    }
  ) {
    const examDateObj = new Date(config.examDate);
    if (Number.isNaN(examDateObj.getTime())) {
      throw AppError.badRequest('Invalid exam date');
    }

    const plan = await prisma.$transaction(
      async (tx) => {
        await tx.studyPlan.updateMany({
          where: { userId, status: 'ACTIVE' },
          data: { status: 'ARCHIVED' },
        });

        const taskBlueprints: Array<{
          scheduledDate: string;
          title: string;
          description: string;
          skill: IeltsSkill;
          estimatedMinutes: number;
          targetRoute: string;
          priority: string;
        }> = [
          {
            scheduledDate: 'Day 1',
            title: 'Reading Practice & Question Drills',
            description: 'Build speed on TFNG and Matching Headings.',
            skill: IeltsSkill.READING,
            estimatedMinutes: Math.max(15, Math.round(config.dailyMinutes * 0.4)),
            targetRoute: '/app/reading',
            priority: 'HIGH',
          },
          {
            scheduledDate: 'Day 2',
            title: 'Listening Section 1–4 Accuracy Session',
            description: 'Practice form completion and map labelling.',
            skill: IeltsSkill.LISTENING,
            estimatedMinutes: Math.max(15, Math.round(config.dailyMinutes * 0.4)),
            targetRoute: '/app/listening',
            priority: 'HIGH',
          },
          {
            scheduledDate: 'Day 3',
            title: `Writing (${config.track === 'GENERAL_TRAINING' ? 'Letter & Essay' : 'Academic Task 1 & 2'})`,
            description: 'Draft timed essay and compare against Band 8+ model.',
            skill: IeltsSkill.WRITING,
            estimatedMinutes: Math.max(20, Math.round(config.dailyMinutes * 0.5)),
            targetRoute: '/app/writing',
            priority: 'HIGH',
          },
          {
            scheduledDate: 'Day 4',
            title: 'Speaking Part 2 Cue Card Fluency',
            description: 'Record 2-minute monologue and review fluency pacing.',
            skill: IeltsSkill.SPEAKING,
            estimatedMinutes: 20,
            targetRoute: '/app/speaking',
            priority: 'MEDIUM',
          },
        ].filter((t) => config.preferredSkills.some((s) => s === t.skill));

        return tx.studyPlan.create({
          data: {
            userId,
            currentBand: config.currentBand,
            targetBand: config.targetBand,
            track: config.track,
            examDate: examDateObj,
            dailyMinutes: config.dailyMinutes,
            preferredSkills: config.preferredSkills,
            status: 'ACTIVE',
            tasks: {
              create: taskBlueprints,
            },
          },
          include: { tasks: true },
        });
      },
      { maxWait: 10_000, timeout: 15_000 }
    );

    return this.formatStudyPlan(plan);
  }

  async toggleStudyTask(userId: number, taskId: string, completed: boolean) {
    const task = await prisma.studyPlanTask.findUnique({
      where: { id: taskId },
      include: { studyPlan: true },
    });
    if (!task || task.studyPlan.userId !== userId) {
      throw AppError.notFound('Study plan task not found');
    }

    await prisma.$transaction(
      async (tx) => {
        await tx.studyPlanTask.update({
          where: { id: taskId },
          data: { completed, completedAt: completed ? new Date() : null },
        });
        if (completed) {
          await gamificationService.awardXp(tx, {
            userId,
            amount: 30,
            sourceType: 'STUDY_TASK',
            sourceId: taskId,
            description: `Completed task: ${task.title}`,
          });
        }
      },
      { maxWait: 10_000, timeout: 15_000 }
    );

    return this.getStudyPlan(userId);
  }

  async getLibraryLessons(
    userId: number | undefined,
    filter: { module?: string; search?: string }
  ) {
    const lessons = await prisma.learningResource.findMany({
      where: {
        status: 'PUBLISHED',
        ...(filter.module && { module: filter.module as LearningModule }),
        ...(filter.search && {
          OR: [
            { title: { contains: filter.search, mode: 'insensitive' } },
            { summary: { contains: filter.search, mode: 'insensitive' } },
          ],
        }),
      },
      orderBy: { createdAt: 'desc' },
    });

    const progressRows = userId
      ? await prisma.lessonProgress.findMany({
          where: { userId, resourceId: { in: lessons.map((l) => l.id) } },
        })
      : [];
    const progressMap = new Map(progressRows.map((p) => [p.resourceId, p.completed]));

    return lessons.map((l) => ({
      id: l.id,
      title: l.title,
      slug: l.slug,
      module: l.module,
      track: l.track,
      durationMinutes: l.durationMinutes,
      videoUrl: l.videoUrl ?? undefined,
      thumbnailUrl: l.thumbnailUrl ?? undefined,
      summary: l.summary,
      englishNotesHtml: l.englishNotesHtml,
      bengaliNotesHtml: l.bengaliNotesHtml ?? undefined,
      tags: l.tags,
      isFree: l.isFree,
      completed: progressMap.get(l.id) ?? false,
      status: l.status,
    }));
  }

  async completeLibraryLesson(userId: number, resourceId: string) {
    const resource = await prisma.learningResource.findUnique({ where: { id: resourceId } });
    if (!resource) throw AppError.notFound('Lesson not found');

    await prisma.$transaction(
      async (tx) => {
        await tx.lessonProgress.upsert({
          where: { userId_resourceId: { userId, resourceId } },
          create: {
            userId,
            resourceId,
            completed: true,
            progressPercent: 100,
            completedAt: new Date(),
          },
          update: {
            completed: true,
            progressPercent: 100,
            completedAt: new Date(),
            lastAccessedAt: new Date(),
          },
        });

        await gamificationService.awardXp(tx, {
          userId,
          amount: 25,
          sourceType: 'LIBRARY_LESSON',
          sourceId: resourceId,
          description: `Completed lesson: ${resource.title}`,
        });
      },
      { maxWait: 10_000, timeout: 15_000 }
    );
  }

  async getGrammarLessons(
    userId: number | undefined,
    filter: { category?: string; search?: string }
  ) {
    const lessons = await prisma.grammarLesson.findMany({
      where: {
        status: 'PUBLISHED',
        ...(filter.category && { category: { name: filter.category } }),
        ...(filter.search && {
          title: { contains: filter.search, mode: 'insensitive' },
        }),
      },
      include: {
        category: true,
        ...(userId ? { progress: { where: { userId } } } : {}),
      },
      orderBy: { createdAt: 'asc' },
    });

    return lessons.map((g) => ({
      id: g.id,
      category: g.category.name,
      title: g.title,
      level: g.level,
      englishExplanation: g.englishExplanation,
      bengaliExplanation: g.bengaliExplanation,
      examples: g.examplesJson,
      quiz: g.quizJson,
      completed:
        'progress' in g && Array.isArray(g.progress) ? Boolean(g.progress[0]?.completed) : false,
      recommended: g.recommended,
      status: g.status,
    }));
  }

  async getVocabulary(
    userId: number | undefined,
    filter: { topic?: string; difficulty?: string; search?: string; savedOnly?: boolean }
  ) {
    const words = await prisma.vocabularyEntry.findMany({
      where: {
        ...(filter.topic && { topic: filter.topic }),
        ...(filter.difficulty && { difficulty: filter.difficulty as never }),
        ...(filter.search && {
          OR: [
            { word: { contains: filter.search, mode: 'insensitive' } },
            { meaning: { contains: filter.search, mode: 'insensitive' } },
          ],
        }),
        ...(filter.savedOnly && userId ? { userWords: { some: { userId, isSaved: true } } } : {}),
      },
      orderBy: { word: 'asc' },
    });

    const userWords = userId
      ? await prisma.userVocabulary.findMany({
          where: { userId, vocabularyId: { in: words.map((w) => w.id) } },
        })
      : [];
    const wordMap = new Map(userWords.map((uw) => [uw.vocabularyId, uw]));

    return words.map((w) => {
      const userState = wordMap.get(w.id);
      return {
        id: w.id,
        word: w.word,
        phonetic: w.phonetic ?? undefined,
        partOfSpeech: w.partOfSpeech,
        topic: w.topic,
        difficulty: w.difficulty,
        meaning: w.meaning,
        bengaliTranslation: w.bengaliTranslation,
        exampleSentence: w.exampleSentence,
        synonyms: w.synonyms,
        collocations: w.collocations,
        isSaved: userState?.isSaved ?? false,
        isFavorite: userState?.isFavorite ?? false,
        masteryLevel: userState?.masteryLevel ?? 0,
      };
    });
  }

  async toggleBookmarkVocabulary(
    userId: number,
    vocabularyId: string,
    payload: { isSaved?: boolean; isFavorite?: boolean }
  ) {
    const entry = await prisma.vocabularyEntry.findUnique({ where: { id: vocabularyId } });
    if (!entry) throw AppError.notFound('Vocabulary entry not found');

    const updated = await prisma.userVocabulary.upsert({
      where: { userId_vocabularyId: { userId, vocabularyId } },
      create: {
        userId,
        vocabularyId,
        isSaved: payload.isSaved ?? false,
        isFavorite: payload.isFavorite ?? false,
      },
      update: {
        ...(payload.isSaved !== undefined && { isSaved: payload.isSaved }),
        ...(payload.isFavorite !== undefined && { isFavorite: payload.isFavorite }),
      },
    });

    return {
      id: entry.id,
      word: entry.word,
      phonetic: entry.phonetic ?? undefined,
      partOfSpeech: entry.partOfSpeech,
      topic: entry.topic,
      difficulty: entry.difficulty,
      meaning: entry.meaning,
      bengaliTranslation: entry.bengaliTranslation,
      exampleSentence: entry.exampleSentence,
      synonyms: entry.synonyms,
      collocations: entry.collocations,
      isSaved: updated.isSaved,
      isFavorite: updated.isFavorite,
      masteryLevel: updated.masteryLevel,
    };
  }

  async getAiTutorMessages(userId: number) {
    const msgs = await prisma.aiTutorMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });
    return msgs.map((m) => ({
      id: m.id,
      role: m.role as 'user' | 'assistant',
      content: m.content,
      language: m.language ?? 'bilingual',
      recommendedExercises: m.recommendedJson ?? undefined,
      createdAt: m.createdAt,
    }));
  }

  async chatAiTutor(
    userId: number,
    input: { message: string; language: 'en' | 'bn' | 'bilingual' }
  ) {
    const reply = await aiProviderService.tutorChat({
      message: input.message,
      language: input.language,
    });

    await prisma.aiTutorMessage.create({
      data: {
        userId,
        role: 'user',
        content: input.message,
        language: input.language,
      },
    });

    const assistantMsg = await prisma.aiTutorMessage.create({
      data: {
        userId,
        role: 'assistant',
        content: reply.reply,
        language: input.language,
        recommendedJson: reply.recommendedExercises as unknown as Prisma.InputJsonValue,
      },
    });

    return {
      id: assistantMsg.id,
      role: 'assistant' as const,
      content: assistantMsg.content,
      language: input.language,
      recommendedExercises: reply.recommendedExercises,
      createdAt: assistantMsg.createdAt,
    };
  }

  async getTypingSessions(userId: number) {
    return prisma.typingSession.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
  }

  async saveTypingSession(
    userId: number,
    input: {
      promptTitle: string;
      wpm: number;
      accuracyPercent: number;
      durationSeconds: number;
      wordCount: number;
    }
  ) {
    return prisma.$transaction(
      async (tx) => {
        const session = await tx.typingSession.create({
          data: { userId, ...input },
        });
        await gamificationService.awardXp(tx, {
          userId,
          amount: 20,
          sourceType: 'TYPING_SESSION',
          sourceId: session.id,
          description: `Typing drill: ${input.wpm} WPM (${input.accuracyPercent}%)`,
        });
        return session;
      },
      { maxWait: 10_000, timeout: 15_000 }
    );
  }
}

export const learningService = new LearningService();
