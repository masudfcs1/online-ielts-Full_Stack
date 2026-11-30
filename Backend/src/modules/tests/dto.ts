import { Prisma } from '@prisma/client';

export const fullTestInclude = {
  category: true,
  sections: {
    orderBy: { order: 'asc' as const },
    include: {
      materials: true,
      questionGroups: {
        orderBy: { order: 'asc' as const },
        include: {
          testQuestions: {
            orderBy: { displayOrder: 'asc' as const },
            include: {
              question: {
                include: {
                  options: { orderBy: { order: 'asc' as const } },
                  answerKey: true,
                },
              },
            },
          },
        },
      },
      testQuestions: {
        where: { groupId: null },
        orderBy: { displayOrder: 'asc' as const },
        include: {
          question: {
            include: {
              options: { orderBy: { order: 'asc' as const } },
              answerKey: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.IeltsTestInclude;

export type FullTestRecord = Prisma.IeltsTestGetPayload<{
  include: typeof fullTestInclude;
}>;

export interface OptionShape {
  id: string;
  label: string;
  text: string;
}

const mapQuestionItem = (
  tq: FullTestRecord['sections'][number]['questionGroups'][number]['testQuestions'][number],
  includeAnswers: boolean
) => {
  const q = tq.question;
  const answerKey = q.answerKey;
  const correctAnswers = Array.isArray(answerKey?.correctAnswersJson)
    ? (answerKey.correctAnswersJson as string[])
    : undefined;

  return {
    id: q.id,
    testQuestionId: tq.id,
    questionNumber: tq.questionNumber,
    type: q.type,
    prompt: q.prompt,
    subLabel: q.subLabel ?? undefined,
    wordLimit: q.wordLimit ?? undefined,
    maxSelections: q.maxSelections ?? undefined,
    marks: tq.marksOverride ?? q.defaultMarks,
    options: q.options.map((opt) => ({
      id: opt.id,
      label: opt.label,
      text: opt.text,
    })),
    ...(includeAnswers
      ? {
          correctAnswers: correctAnswers ?? [],
          explanation: q.explanation ?? undefined,
          evidenceParagraph: q.evidenceParagraph ?? undefined,
        }
      : {}),
  };
};

export const toTestResponseDTO = (
  test: FullTestRecord,
  options: {
    includeAnswers?: boolean;
    hasCompleted?: boolean;
    bestBand?: number;
    inProgressAttemptId?: string;
  } = {}
) => {
  const includeAnswers = Boolean(options.includeAnswers);

  return {
    id: test.id,
    slug: test.slug,
    title: test.title,
    subtitle: test.subtitle ?? undefined,
    categoryId: test.categoryId ?? undefined,
    categoryName: test.category?.name ?? 'General IELTS',
    skill: test.skill,
    track: test.track,
    collectionType: test.collectionType,
    sourceLabel: test.sourceLabel ?? undefined,
    year: test.year ?? undefined,
    difficulty: test.difficulty,
    durationMinutes: test.durationMinutes,
    totalQuestions: test.totalQuestions,
    totalMarks: test.totalMarks,
    isFree: test.isFree,
    status: test.status,
    tags: test.tags,
    hasCompleted: options.hasCompleted,
    bestBand: options.bestBand,
    inProgressAttemptId: options.inProgressAttemptId,
    sections: test.sections.map((sec) => {
      const passageMat = sec.materials.find((m) => m.type === 'PASSAGE');
      const audioMat = sec.materials.find((m) => m.type === 'AUDIO');

      return {
        id: sec.id,
        order: sec.order,
        title: sec.title,
        skill: sec.skill,
        instructions: sec.instructions,
        durationMinutes: sec.durationMinutes,
        passageTitle: passageMat?.title ?? undefined,
        passageSubtitle: passageMat?.subtitle ?? undefined,
        paragraphs: Array.isArray(passageMat?.paragraphsJson)
          ? passageMat.paragraphsJson
          : undefined,
        vocabularyGlossary: Array.isArray(passageMat?.vocabularyGlossaryJson)
          ? passageMat.vocabularyGlossaryJson
          : undefined,
        audioUrl: audioMat?.mediaUrl ?? undefined,
        accent: audioMat?.accent ?? undefined,
        transcript: Array.isArray(audioMat?.transcriptJson) ? audioMat.transcriptJson : undefined,
        maxAudioReplays: audioMat?.maxAudioReplays ?? 1,
        questionGroups: sec.questionGroups.map((grp) => ({
          id: grp.id,
          title: grp.title,
          instruction: grp.instruction,
          type: grp.type,
          startNumber: grp.startNumber,
          endNumber: grp.endNumber,
          sharedOptions: Array.isArray(grp.sharedOptionsJson)
            ? (grp.sharedOptionsJson as unknown as OptionShape[])
            : undefined,
          sharedContextHtml: grp.sharedContextHtml ?? undefined,
          diagramImageUrl: grp.diagramImageUrl ?? undefined,
          questions: grp.testQuestions.map((tq) => mapQuestionItem(tq, includeAnswers)),
        })),
      };
    }),
    createdAt: test.createdAt,
    updatedAt: test.updatedAt,
  };
};
