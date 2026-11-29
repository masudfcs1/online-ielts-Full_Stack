import { z } from 'zod';

const questionOptionInput = z.object({
  id: z.string().optional(),
  label: z.string().min(1),
  text: z.string(),
});

const questionItemInput = z.object({
  id: z.string().optional(),
  questionNumber: z.coerce.number().int().positive(),
  type: z.string().min(1),
  prompt: z.string(),
  subLabel: z.string().optional(),
  wordLimit: z.coerce.number().int().positive().optional(),
  maxSelections: z.coerce.number().int().positive().optional(),
  options: z.array(questionOptionInput).optional(),
  correctAnswers: z.array(z.string()).optional().default([]),
  explanation: z.string().optional(),
  evidenceParagraph: z.string().optional(),
  marks: z.coerce.number().int().positive().default(1),
});

export const questionGroupInput = z.object({
  id: z.string().optional(),
  title: z.string().min(1),
  instruction: z.string().default(''),
  type: z.string().min(1),
  startNumber: z.coerce.number().int().positive().default(1),
  endNumber: z.coerce.number().int().positive().default(1),
  sharedOptions: z.array(questionOptionInput).optional(),
  sharedContextHtml: z.string().optional(),
  diagramImageUrl: z.string().optional(),
  questions: z.array(questionItemInput).default([]),
});

const sectionInput = z.object({
  id: z.string().optional(),
  order: z.coerce.number().int().positive().default(1),
  title: z.string().min(1),
  skill: z.enum(['READING', 'LISTENING', 'WRITING', 'SPEAKING']),
  instructions: z.string().default(''),
  durationMinutes: z.coerce.number().int().min(1).default(20),
  passageTitle: z.string().optional(),
  passageSubtitle: z.string().optional(),
  paragraphs: z.array(z.object({ label: z.string(), text: z.string() })).optional(),
  vocabularyGlossary: z.array(z.unknown()).optional(),
  audioUrl: z.string().optional(),
  accent: z.string().optional(),
  transcript: z.array(z.unknown()).optional(),
  maxAudioReplays: z.coerce.number().int().min(1).default(1),
  questionGroups: z.array(questionGroupInput).default([]),
});

export const SaveTestSchema = z.object({
  body: z.object({
    id: z.string().optional(),
    slug: z.string().optional(),
    title: z.string().min(2),
    subtitle: z.string().optional(),
    description: z.string().optional(),
    categoryId: z.string().optional(),
    categoryName: z.string().optional(),
    skill: z.enum(['READING', 'LISTENING', 'WRITING', 'SPEAKING', 'FULL_MOCK']),
    track: z.enum(['ACADEMIC', 'GENERAL_TRAINING', 'BOTH']).default('ACADEMIC'),
    collectionType: z
      .enum([
        'FULL_MOCK',
        'PRACTICE_TEST',
        'PREVIOUS_TEST',
        'INDIVIDUAL_SECTION',
        'QUESTION_DRILL',
        'DAILY_PRACTICE',
      ])
      .default('PRACTICE_TEST'),
    sourceLabel: z.string().optional(),
    year: z.coerce.number().int().optional(),
    difficulty: z
      .enum(['FOUNDATION', 'INTERMEDIATE', 'ADVANCED', 'BAND_8_PLUS'])
      .default('INTERMEDIATE'),
    durationMinutes: z.coerce.number().int().min(1).default(60),
    isFree: z.boolean().default(false),
    status: z.enum(['DRAFT', 'REVIEW', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
    tags: z.array(z.string()).optional().default([]),
    sections: z.array(sectionInput).default([]),
  }),
});

export const PublishStatusSchema = z.object({
  params: z.object({ id: z.string().min(1) }).strict(),
  body: z.object({ status: z.enum(['DRAFT', 'REVIEW', 'PUBLISHED', 'ARCHIVED']) }).strict(),
});

export const SaveCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2),
    slug: z.string().optional(),
    description: z.string().optional().default(''),
    skill: z.enum(['READING', 'LISTENING', 'WRITING', 'SPEAKING', 'FULL_MOCK']),
    track: z.enum(['ACADEMIC', 'GENERAL_TRAINING', 'BOTH']).default('BOTH'),
    isActive: z.boolean().optional().default(true),
  }),
});

export const SaveQuestionGroupParamsSchema = z.object({
  params: z.object({ testId: z.string().min(1), sectionId: z.string().min(1) }).strict(),
  body: questionGroupInput,
});
