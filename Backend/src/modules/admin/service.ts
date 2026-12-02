import {
  DifficultyLevel,
  IeltsSkill,
  IeltsTrack,
  LearningModule,
  Prisma,
  PublishStatus,
  QuestionType,
  TestCollectionType,
} from '@prisma/client';
import { prisma } from '@/database';
import { AppError } from '@/helpers/error.helper';
import { queryPlatformAnalytics } from '@/shared/analytics.service';
import { recordAuditLog } from '@/shared/audit.service';
import { fullTestInclude, toTestResponseDTO } from '@/modules/tests/dto';

interface ActorInfo {
  id: number;
  email: string;
  role: string;
}

const toSlug = (text: string): string =>
  `${text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')}-${Date.now().toString(36)}`;

interface TestPayloadInput {
  id?: string;
  slug?: string;
  title: string;
  subtitle?: string;
  description?: string;
  categoryId?: string;
  categoryName?: string;
  skill: IeltsSkill;
  track: IeltsTrack;
  collectionType: TestCollectionType;
  sourceLabel?: string;
  year?: number;
  difficulty: DifficultyLevel;
  durationMinutes: number;
  isFree: boolean;
  status: PublishStatus;
  tags: string[];
  sections: Array<{
    order: number;
    title: string;
    skill: Exclude<IeltsSkill, 'FULL_MOCK'>;
    instructions: string;
    durationMinutes: number;
    passageTitle?: string;
    passageSubtitle?: string;
    paragraphs?: Array<{ label: string; text: string }>;
    vocabularyGlossary?: unknown[];
    audioUrl?: string;
    accent?: string;
    transcript?: unknown[];
    maxAudioReplays?: number;
    questionGroups: Array<{
      title: string;
      instruction: string;
      type: string;
      startNumber: number;
      endNumber: number;
      sharedOptions?: Array<{ label: string; text: string }>;
      sharedContextHtml?: string;
      diagramImageUrl?: string;
      questions: Array<{
        questionNumber: number;
        type: string;
        prompt: string;
        subLabel?: string;
        wordLimit?: number;
        maxSelections?: number;
        options?: Array<{ label: string; text: string }>;
        correctAnswers?: string[];
        explanation?: string;
        evidenceParagraph?: string;
        marks: number;
      }>;
    }>;
  }>;
}

export class AdminService {
  async getAnalyticsOverview() {
    const summary = await queryPlatformAnalytics();
    return {
      totalUsers: summary.totalUsers,
      activeUsers: summary.activeUsers,
      newRegistrations30d: summary.newRegistrations30d,
      totalAttempts: summary.totalAttempts,
      completedMockTests: summary.completedMockTests,
      readingAttempts: summary.readingAttempts,
      listeningAttempts: summary.listeningAttempts,
      writingSubmissions: summary.writingSubmissions,
      speakingSubmissions: summary.speakingSubmissions,
      publishedTests: summary.publishedTests,
      activeSubscriptions: summary.activeSubscriptions,
    };
  }

  private async persistSections(
    tx: Prisma.TransactionClient,
    testId: string,
    sections: TestPayloadInput['sections']
  ): Promise<{ totalQuestions: number; totalMarks: number }> {
    let totalQuestions = 0;
    let totalMarks = 0;

    for (const sec of sections) {
      const createdSection = await tx.testSection.create({
        data: {
          testId,
          order: sec.order,
          title: sec.title,
          skill: sec.skill,
          instructions: sec.instructions,
          durationMinutes: sec.durationMinutes,
        },
      });

      if (sec.paragraphs?.length || sec.passageTitle) {
        await tx.testMaterial.create({
          data: {
            sectionId: createdSection.id,
            type: 'PASSAGE',
            title: sec.passageTitle,
            subtitle: sec.passageSubtitle,
            paragraphsJson: (sec.paragraphs ?? []) as Prisma.InputJsonValue,
            vocabularyGlossaryJson: (sec.vocabularyGlossary ?? []) as Prisma.InputJsonValue,
          },
        });
      }

      if (sec.audioUrl || sec.transcript?.length) {
        await tx.testMaterial.create({
          data: {
            sectionId: createdSection.id,
            type: 'AUDIO',
            mediaUrl: sec.audioUrl,
            accent: sec.accent ?? 'British English',
            transcriptJson: (sec.transcript ?? []) as Prisma.InputJsonValue,
            maxAudioReplays: sec.maxAudioReplays ?? 1,
          },
        });
      }

      let groupOrder = 1;
      for (const grp of sec.questionGroups) {
        const createdGroup = await tx.questionGroup.create({
          data: {
            sectionId: createdSection.id,
            title: grp.title,
            instruction: grp.instruction,
            type: grp.type as QuestionType,
            startNumber: grp.startNumber,
            endNumber: grp.endNumber,
            order: groupOrder++,
            sharedOptionsJson: (grp.sharedOptions ?? null) as Prisma.InputJsonValue,
            sharedContextHtml: grp.sharedContextHtml,
            diagramImageUrl: grp.diagramImageUrl,
          },
        });

        let qOrder = 1;
        for (const q of grp.questions) {
          const createdQuestion = await tx.question.create({
            data: {
              type: q.type as QuestionType,
              prompt: q.prompt,
              subLabel: q.subLabel,
              wordLimit: q.wordLimit,
              maxSelections: q.maxSelections,
              defaultMarks: q.marks || 1,
              evidenceParagraph: q.evidenceParagraph,
              explanation: q.explanation,
              status: 'PUBLISHED',
              options: q.options?.length
                ? {
                    create: q.options.map((opt, idx) => ({
                      label: opt.label,
                      text: opt.text,
                      order: idx + 1,
                    })),
                  }
                : undefined,
              answerKey: {
                create: {
                  correctAnswersJson: (q.correctAnswers ?? []) as Prisma.InputJsonValue,
                },
              },
            },
          });

          await tx.testQuestion.create({
            data: {
              sectionId: createdSection.id,
              groupId: createdGroup.id,
              questionId: createdQuestion.id,
              questionNumber: q.questionNumber,
              displayOrder: qOrder++,
              marksOverride: q.marks || 1,
            },
          });

          totalQuestions += 1;
          totalMarks += q.marks || 1;
        }
      }
    }

    return { totalQuestions, totalMarks };
  }

  async createTest(input: TestPayloadInput, actor: ActorInfo) {
    const createdId = await prisma.$transaction(
      async (tx) => {
        let categoryId = input.categoryId;
        if (!categoryId && input.categoryName) {
          const cat = await tx.testCategory.findFirst({ where: { name: input.categoryName } });
          categoryId = cat?.id;
        }

        const test = await tx.ieltsTest.create({
          data: {
            slug: toSlug(input.title),
            title: input.title,
            subtitle: input.subtitle,
            description: input.description,
            categoryId,
            skill: input.skill,
            track: input.track,
            collectionType: input.collectionType,
            sourceLabel: input.sourceLabel,
            year: input.year,
            difficulty: input.difficulty,
            durationMinutes: input.durationMinutes,
            isFree: input.isFree,
            status: input.status,
            publishedAt: input.status === 'PUBLISHED' ? new Date() : null,
            tags: input.tags,
            createdById: actor.id,
          },
        });

        const totals = await this.persistSections(tx, test.id, input.sections);

        await tx.ieltsTest.update({
          where: { id: test.id },
          data: totals,
        });

        return test.id;
      },
      { maxWait: 10_000, timeout: 30_000 }
    );

    const created = await prisma.ieltsTest.findUniqueOrThrow({
      where: { id: createdId },
      include: fullTestInclude,
    });

    await recordAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: 'TEST_CREATED',
      resource: 'ielts_tests',
      resourceId: created.id,
      details: `Created "${created.title}" (${created.status})`,
    });

    return toTestResponseDTO(created, { includeAnswers: true });
  }

  async updateTest(id: string, input: Partial<TestPayloadInput>, actor: ActorInfo) {
    const existing = await prisma.ieltsTest.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Test not found');

    const updated = await prisma.$transaction(
      async (tx) => {
        let totals = {
          totalQuestions: existing.totalQuestions,
          totalMarks: existing.totalMarks,
        };

        if (input.sections) {
          await tx.testSection.deleteMany({ where: { testId: id } });
          totals = await this.persistSections(tx, id, input.sections);
        }

        return tx.ieltsTest.update({
          where: { id },
          data: {
            ...(input.title && { title: input.title }),
            ...(input.subtitle !== undefined && { subtitle: input.subtitle }),
            ...(input.skill && { skill: input.skill }),
            ...(input.track && { track: input.track }),
            ...(input.collectionType && { collectionType: input.collectionType }),
            ...(input.difficulty && { difficulty: input.difficulty }),
            ...(input.durationMinutes && { durationMinutes: input.durationMinutes }),
            ...(input.isFree !== undefined && { isFree: input.isFree }),
            ...(input.status && {
              status: input.status,
              ...(input.status === 'PUBLISHED' && !existing.publishedAt
                ? { publishedAt: new Date() }
                : {}),
            }),
            ...(input.tags && { tags: input.tags }),
            ...totals,
            updatedById: actor.id,
          },
          include: fullTestInclude,
        });
      },
      { maxWait: 10_000, timeout: 30_000 }
    );

    await recordAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: 'TEST_UPDATED',
      resource: 'ielts_tests',
      resourceId: id,
    });

    return toTestResponseDTO(updated, { includeAnswers: true });
  }

  async publishTest(id: string, status: PublishStatus, actor: ActorInfo) {
    const existing = await prisma.ieltsTest.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Test not found');

    const updated = await prisma.ieltsTest.update({
      where: { id },
      data: {
        status,
        ...(status === 'PUBLISHED' && !existing.publishedAt ? { publishedAt: new Date() } : {}),
        updatedById: actor.id,
      },
      include: fullTestInclude,
    });

    await recordAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: 'TEST_STATUS_UPDATED',
      resource: 'ielts_tests',
      resourceId: id,
      details: `Status -> ${status}`,
    });

    return toTestResponseDTO(updated, { includeAnswers: true });
  }

  async deleteTest(id: string, actor: ActorInfo) {
    const existing = await prisma.ieltsTest.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Test not found');

    await prisma.ieltsTest.delete({ where: { id } });
    await recordAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: 'TEST_DELETED',
      resource: 'ielts_tests',
      resourceId: id,
    });
  }

  async addQuestionGroup(
    testId: string,
    sectionId: string,
    grp: TestPayloadInput['sections'][number]['questionGroups'][number],
    actor: ActorInfo
  ) {
    const section = await prisma.testSection.findFirst({
      where: { id: sectionId, testId },
    });
    if (!section) throw AppError.notFound('Test section not found');

    const created = await prisma.$transaction(
      async (tx) => {
        const groupCount = await tx.questionGroup.count({ where: { sectionId } });
        const createdGroup = await tx.questionGroup.create({
          data: {
            sectionId,
            title: grp.title,
            instruction: grp.instruction,
            type: grp.type as QuestionType,
            startNumber: grp.startNumber,
            endNumber: grp.endNumber,
            order: groupCount + 1,
            sharedOptionsJson: (grp.sharedOptions ?? null) as Prisma.InputJsonValue,
            sharedContextHtml: grp.sharedContextHtml,
            diagramImageUrl: grp.diagramImageUrl,
          },
        });

        let qOrder = 1;
        for (const q of grp.questions) {
          const question = await tx.question.create({
            data: {
              type: q.type as QuestionType,
              prompt: q.prompt,
              wordLimit: q.wordLimit,
              maxSelections: q.maxSelections,
              defaultMarks: q.marks || 1,
              evidenceParagraph: q.evidenceParagraph,
              explanation: q.explanation,
              options: q.options?.length
                ? {
                    create: q.options.map((o, idx) => ({
                      label: o.label,
                      text: o.text,
                      order: idx + 1,
                    })),
                  }
                : undefined,
              answerKey: {
                create: { correctAnswersJson: (q.correctAnswers ?? []) as Prisma.InputJsonValue },
              },
            },
          });
          await tx.testQuestion.create({
            data: {
              sectionId,
              groupId: createdGroup.id,
              questionId: question.id,
              questionNumber: q.questionNumber,
              displayOrder: qOrder++,
              marksOverride: q.marks || 1,
            },
          });
        }

        const counts = await tx.testQuestion.aggregate({
          where: { section: { testId } },
          _count: { id: true },
          _sum: { marksOverride: true },
        });
        await tx.ieltsTest.update({
          where: { id: testId },
          data: {
            totalQuestions: counts._count.id,
            totalMarks: counts._sum.marksOverride ?? counts._count.id,
            updatedById: actor.id,
          },
        });
        return createdGroup;
      },
      { maxWait: 10_000, timeout: 30_000 }
    );

    return created;
  }

  async createCategory(input: {
    name: string;
    slug?: string;
    description: string;
    skill: IeltsSkill;
    track: IeltsTrack;
    isActive: boolean;
  }) {
    return prisma.testCategory.create({
      data: {
        name: input.name,
        slug: input.slug || toSlug(input.name),
        description: input.description,
        skill: input.skill,
        track: input.track,
        isActive: input.isActive,
      },
    });
  }

  async updateCategory(id: string, data: Record<string, unknown>) {
    return prisma.testCategory.update({ where: { id }, data });
  }

  async deleteCategory(id: string) {
    await prisma.testCategory.delete({ where: { id } });
  }

  async createWritingPrompt(input: {
    title: string;
    taskType: string;
    track: IeltsTrack;
    prompt: string;
    minWords?: number;
    recommendedMinutes?: number;
  }) {
    return prisma.writingPrompt.create({
      data: {
        title: input.title,
        taskType: input.taskType,
        track: input.track,
        prompt: input.prompt,
        minWords: input.minWords ?? 250,
        recommendedMinutes: input.recommendedMinutes ?? 40,
      },
    });
  }

  async saveModelAnswer(
    promptId: string,
    body: {
      title: string;
      targetBand: number;
      contentHtml: string;
      examinerNotes: string;
      keyVocabulary: string[];
    }
  ) {
    return prisma.writingModelAnswer.create({
      data: { promptId, ...body },
    });
  }

  async createSpeakingTopic(input: {
    title: string;
    category: string;
    difficulty?: DifficultyLevel;
    parts?: unknown[];
  }) {
    return prisma.speakingTopic.create({
      data: {
        title: input.title,
        category: input.category,
        difficulty: input.difficulty ?? 'INTERMEDIATE',
        partsJson: (input.parts ?? []) as Prisma.InputJsonValue,
      },
    });
  }

  async saveLibraryLesson(input: {
    id?: string;
    title: string;
    module: LearningModule;
    track?: IeltsTrack;
    durationMinutes?: number;
    videoUrl?: string;
    summary?: string;
    englishNotesHtml?: string;
    bengaliNotesHtml?: string;
    status?: PublishStatus;
  }) {
    if (input.id) {
      return prisma.learningResource.update({
        where: { id: input.id },
        data: {
          title: input.title,
          module: input.module,
          track: input.track,
          durationMinutes: input.durationMinutes,
          videoUrl: input.videoUrl,
          summary: input.summary,
          englishNotesHtml: input.englishNotesHtml,
          bengaliNotesHtml: input.bengaliNotesHtml,
          status: input.status,
        },
      });
    }
    return prisma.learningResource.create({
      data: {
        title: input.title,
        slug: toSlug(input.title),
        module: input.module,
        track: input.track ?? 'BOTH',
        durationMinutes: input.durationMinutes ?? 15,
        videoUrl: input.videoUrl,
        summary: input.summary ?? '',
        englishNotesHtml: input.englishNotesHtml ?? '',
        bengaliNotesHtml: input.bengaliNotesHtml,
        status: input.status ?? 'PUBLISHED',
      },
    });
  }

  async saveGrammarLesson(input: {
    id?: string;
    title: string;
    category?: string;
    level?: DifficultyLevel;
    englishExplanation: string;
    bengaliExplanation?: string;
    status?: PublishStatus;
  }) {
    let cat = await prisma.grammarCategory.findFirst({
      where: { name: input.category || 'General Grammar' },
    });
    if (!cat) {
      cat = await prisma.grammarCategory.create({
        data: {
          name: input.category || 'General Grammar',
          slug: toSlug(input.category || 'general-grammar'),
        },
      });
    }

    if (input.id) {
      return prisma.grammarLesson.update({
        where: { id: input.id },
        data: {
          title: input.title,
          categoryId: cat.id,
          level: input.level,
          englishExplanation: input.englishExplanation,
          bengaliExplanation: input.bengaliExplanation,
          status: input.status,
        },
      });
    }

    return prisma.grammarLesson.create({
      data: {
        title: input.title,
        categoryId: cat.id,
        level: input.level ?? 'INTERMEDIATE',
        englishExplanation: input.englishExplanation,
        bengaliExplanation: input.bengaliExplanation ?? '',
        status: input.status ?? 'PUBLISHED',
      },
    });
  }

  async saveVocabularyWord(input: {
    id?: string;
    word: string;
    topic: string;
    meaning: string;
    bengaliTranslation?: string;
    partOfSpeech?: string;
    difficulty?: DifficultyLevel;
  }) {
    if (input.id) {
      return prisma.vocabularyEntry.update({ where: { id: input.id }, data: input });
    }
    return prisma.vocabularyEntry.create({
      data: {
        word: input.word,
        topic: input.topic,
        meaning: input.meaning,
        bengaliTranslation: input.bengaliTranslation ?? '',
        partOfSpeech: input.partOfSpeech ?? 'noun',
        difficulty: input.difficulty ?? 'INTERMEDIATE',
      },
    });
  }

  async createAnnouncement(input: {
    title: string;
    message: string;
    audience?: 'ALL' | 'USER' | 'ADMIN';
    severity?: 'INFO' | 'IMPORTANT' | 'MAINTENANCE';
    isActive?: boolean;
  }) {
    return prisma.announcement.create({
      data: {
        title: input.title,
        message: input.message,
        audience: input.audience ?? 'ALL',
        severity: input.severity ?? 'INFO',
        isActive: input.isActive ?? true,
      },
    });
  }

  async getSupportTickets() {
    const rows = await prisma.supportTicket.findMany({
      include: { user: { select: { email: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((t) => ({
      id: t.id,
      subject: t.subject,
      category: t.category,
      message: t.message,
      status: t.status,
      priority: t.priority,
      userEmail: t.user.email,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    }));
  }

  async updateSupportTicket(id: string, status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED') {
    return prisma.supportTicket.update({ where: { id }, data: { status } });
  }

  async getAiEvaluations() {
    const evaluations = await prisma.aIEvaluation.findMany({
      include: {
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    const scored = evaluations.filter((e) => e.overallEstimatedBand !== null);
    const averageEstimatedBand = scored.length
      ? Number(
          (
            scored.reduce((sum, e) => sum + Number(e.overallEstimatedBand ?? 0), 0) / scored.length
          ).toFixed(1)
        )
      : 0;

    return {
      summary: {
        totalEvaluations: evaluations.length,
        writingEvaluations: evaluations.filter((e) => e.module === 'WRITING').length,
        speakingEvaluations: evaluations.filter((e) => e.module === 'SPEAKING').length,
        averageEstimatedBand,
        completedCount: evaluations.filter((e) => e.status === 'COMPLETED').length,
      },
      evaluations: evaluations.map((e) => ({
        id: e.id,
        userName: e.user.name,
        userEmail: e.user.email,
        module: e.module,
        overallEstimatedBand: e.overallEstimatedBand ? Number(e.overallEstimatedBand) : null,
        status: e.status,
        provider: e.provider ?? 'heuristic',
        model: e.model ?? 'ielts-rubric-v1',
        createdAt: e.createdAt,
      })),
    };
  }
}

export const adminService = new AdminService();
