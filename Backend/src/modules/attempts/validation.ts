import { z } from 'zod';

const answerEntrySchema = z.object({
  questionId: z.string().min(1),
  value: z.union([z.string(), z.array(z.string())]),
  flagged: z.boolean().optional(),
  updatedAt: z.string().optional(),
});

export const StartAttemptSchema = z.object({
  body: z
    .object({
      testId: z.string().min(1),
      mode: z.enum(['PRACTICE', 'EXAM', 'DRILL', 'DEMO']).default('PRACTICE'),
      track: z.enum(['ACADEMIC', 'GENERAL_TRAINING', 'BOTH']).optional(),
    })
    .strict(),
});

export const SaveProgressSchema = z.object({
  params: z.object({ attemptId: z.string().min(1) }).strict(),
  body: z
    .object({
      answers: z.record(z.string(), answerEntrySchema).default({}),
      remainingSeconds: z.coerce.number().int().min(0).default(0),
      notes: z.string().max(10000).optional(),
      highlights: z.array(z.unknown()).optional(),
    })
    .strict(),
});

export const SubmitAttemptSchema = z.object({
  params: z.object({ attemptId: z.string().min(1) }).strict(),
  body: z
    .object({
      answers: z.record(z.string(), answerEntrySchema).default({}),
      durationTakenSeconds: z.coerce.number().int().min(0).default(0),
    })
    .strict(),
});

export const ResultParamsSchema = z.object({
  params: z.object({ attemptId: z.string().min(1) }).strict(),
});
