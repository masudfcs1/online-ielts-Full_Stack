import { z } from 'zod';

export const GetWritingPromptsQuerySchema = z.object({
  query: z
    .object({
      track: z.enum(['ACADEMIC', 'GENERAL_TRAINING', 'BOTH']).optional(),
      taskType: z.string().trim().optional(),
      search: z.string().trim().max(120).optional(),
    })
    .strict(),
});

export const SaveWritingDraftSchema = z.object({
  body: z
    .object({
      id: z.string().optional(),
      promptId: z.string().min(1),
      contentHtml: z.string(),
      plainText: z.string(),
      wordCount: z.coerce.number().int().min(0),
      durationSeconds: z.coerce.number().int().min(0).default(0),
    })
    .strict(),
});

export const EvaluateWritingSchema = z.object({
  body: z
    .object({
      promptId: z.string().min(1),
      contentHtml: z.string(),
      plainText: z.string().min(1, 'Essay content cannot be empty'),
      wordCount: z.coerce.number().int().min(0),
      durationSeconds: z.coerce.number().int().min(0).default(0),
      requestAiEvaluation: z.boolean().default(true),
    })
    .strict(),
});

export const RewriteEssaySchema = z.object({
  body: z
    .object({
      originalText: z.string().min(10, 'Provide at least 10 characters to rewrite'),
      taskType: z.enum(['TASK_1', 'TASK_2']).default('TASK_2'),
      targetBand: z.coerce.number().min(5).max(9).default(8.5),
    })
    .strict(),
});
