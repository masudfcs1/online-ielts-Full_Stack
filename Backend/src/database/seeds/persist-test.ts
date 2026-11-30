import {
  DifficultyLevel,
  IeltsSkill,
  IeltsTrack,
  Prisma,
  QuestionType,
  TestCollectionType,
} from '@prisma/client';
import { prisma } from '../prisma';

export interface SeedQuestionItem {
  questionNumber: number;
  type: QuestionType;
  prompt: string;
  subLabel?: string;
  wordLimit?: number;
  maxSelections?: number;
  marks?: number;
  evidenceParagraph?: string;
  explanation: string;
  correctAnswers: string[];
  caseSensitive?: boolean;
  partialCredit?: boolean;
  options?: Array<{ label: string; text: string }>;
}

export interface SeedQuestionGroup {
  title: string;
  instruction: string;
  type: QuestionType;
  startNumber: number;
  endNumber: number;
  sharedOptions?: Array<{ label: string; text: string }>;
  sharedContextHtml?: string;
  diagramImageUrl?: string;
  questions: SeedQuestionItem[];
}

export interface SeedSectionInput {
  order: number;
  title: string;
  skill: Exclude<IeltsSkill, 'FULL_MOCK'>;
  instructions: string;
  durationMinutes: number;
  passageTitle?: string;
  passageSubtitle?: string;
  paragraphs?: Array<{ label: string; text: string }>;
  vocabularyGlossary?: Array<{
    term: string;
    partOfSpeech: string;
    meaning: string;
    bnMeaning?: string;
  }>;
  accent?: string;
  maxAudioReplays?: number;
  transcript?: Array<{ speaker: string; timestamp: string; text: string }>;
  questionGroups: SeedQuestionGroup[];
}

export interface SeedTestInput {
  slug: string;
  title: string;
  subtitle: string;
  categorySlug: string;
  skill: IeltsSkill;
  track: IeltsTrack;
  collectionType: TestCollectionType;
  sourceLabel: string;
  year: number;
  difficulty: DifficultyLevel;
  durationMinutes: number;
  isFree: boolean;
  tags: string[];
  sections: SeedSectionInput[];
}

export const persistSeedTest = async (
  fixture: SeedTestInput,
  categoryMap: Map<string, string>
): Promise<boolean> => {
  const existing = await prisma.ieltsTest.findUnique({
    where: { slug: fixture.slug },
    select: { id: true },
  });
  if (existing) {
    return false;
  }

  const allQuestions = fixture.sections.flatMap((s) =>
    s.questionGroups.flatMap((g) => g.questions)
  );
  const totalQuestions = allQuestions.length;
  const totalMarks = allQuestions.reduce((sum, q) => sum + (q.marks ?? 1), 0);

  await prisma.$transaction(
    async (tx) => {
      const test = await tx.ieltsTest.create({
        data: {
          slug: fixture.slug,
          title: fixture.title,
          subtitle: fixture.subtitle,
          categoryId: categoryMap.get(fixture.categorySlug),
          skill: fixture.skill,
          track: fixture.track,
          collectionType: fixture.collectionType,
          sourceLabel: fixture.sourceLabel,
          year: fixture.year,
          difficulty: fixture.difficulty,
          durationMinutes: fixture.durationMinutes,
          totalQuestions,
          totalMarks,
          isFree: fixture.isFree,
          status: 'PUBLISHED',
          publishedAt: new Date(),
          tags: fixture.tags,
        },
      });

      for (const sec of fixture.sections) {
        const createdSec = await tx.testSection.create({
          data: {
            testId: test.id,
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
              sectionId: createdSec.id,
              type: 'PASSAGE',
              title: sec.passageTitle,
              subtitle: sec.passageSubtitle,
              paragraphsJson: (sec.paragraphs ?? []) as Prisma.InputJsonValue,
              vocabularyGlossaryJson: (sec.vocabularyGlossary ?? []) as Prisma.InputJsonValue,
            },
          });
        }

        if (sec.transcript?.length || sec.accent) {
          await tx.testMaterial.create({
            data: {
              sectionId: createdSec.id,
              type: 'AUDIO',
              accent: sec.accent ?? 'British English',
              maxAudioReplays: sec.maxAudioReplays ?? 1,
              transcriptJson: (sec.transcript ?? []) as Prisma.InputJsonValue,
            },
          });
        }

        let groupOrder = 1;
        for (const grp of sec.questionGroups) {
          const createdGrp = await tx.questionGroup.create({
            data: {
              sectionId: createdSec.id,
              title: grp.title,
              instruction: grp.instruction,
              type: grp.type,
              startNumber: grp.startNumber,
              endNumber: grp.endNumber,
              order: groupOrder++,
              sharedOptionsJson: (grp.sharedOptions ?? null) as Prisma.InputJsonValue,
              sharedContextHtml: grp.sharedContextHtml,
              diagramImageUrl: grp.diagramImageUrl,
            },
          });

          let displayOrder = 1;
          for (const q of grp.questions) {
            const marks = q.marks ?? 1;
            const createdQ = await tx.question.create({
              data: {
                type: q.type,
                prompt: q.prompt,
                subLabel: q.subLabel,
                wordLimit: q.wordLimit,
                maxSelections: q.maxSelections,
                defaultMarks: marks,
                evidenceParagraph: q.evidenceParagraph,
                explanation: q.explanation,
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
                    correctAnswersJson: q.correctAnswers as Prisma.InputJsonValue,
                    caseSensitive: q.caseSensitive ?? false,
                    partialCredit: q.partialCredit ?? false,
                  },
                },
              },
            });

            await tx.testQuestion.create({
              data: {
                sectionId: createdSec.id,
                groupId: createdGrp.id,
                questionId: createdQ.id,
                questionNumber: q.questionNumber,
                displayOrder: displayOrder++,
                marksOverride: marks,
              },
            });
          }
        }
      }
    },
    { maxWait: 15_000, timeout: 60_000 }
  );

  return true;
};
