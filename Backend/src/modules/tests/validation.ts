import { z } from 'zod';

export const GetTestsQuerySchema = z.object({
  query: z
    .object({
      page: z.coerce.number().int().positive().default(1),
      limit: z.coerce.number().int().positive().max(100).default(20),
      search: z.string().trim().max(120).optional(),
      skill: z.enum(['READING', 'LISTENING', 'WRITING', 'SPEAKING', 'FULL_MOCK']).optional(),
      module: z.enum(['READING', 'LISTENING', 'WRITING', 'SPEAKING', 'FULL_MOCK']).optional(),
      track: z.enum(['ACADEMIC', 'GENERAL_TRAINING', 'BOTH']).optional(),
      collectionType: z
        .enum([
          'FULL_MOCK',
          'PRACTICE_TEST',
          'PREVIOUS_TEST',
          'INDIVIDUAL_SECTION',
          'QUESTION_DRILL',
          'DAILY_PRACTICE',
        ])
        .optional(),
      difficulty: z.enum(['FOUNDATION', 'INTERMEDIATE', 'ADVANCED', 'BAND_8_PLUS']).optional(),
      questionType: z.string().trim().optional(),
      isFree: z
        .enum(['true', 'false'])
        .transform((v) => v === 'true')
        .optional(),
      year: z.coerce.number().int().min(1990).max(2100).optional(),
      status: z.enum(['DRAFT', 'REVIEW', 'PUBLISHED', 'ARCHIVED']).optional(),
      sortBy: z.enum(['createdAt', 'title', 'durationMinutes', 'year']).default('createdAt'),
      sortOrder: z.enum(['asc', 'desc']).default('desc'),
    })
    .strict(),
});

export const TestIdParamsSchema = z.object({
  params: z.object({ id: z.string().min(1) }).strict(),
});

export type GetTestsQuery = z.infer<typeof GetTestsQuerySchema>['query'];
