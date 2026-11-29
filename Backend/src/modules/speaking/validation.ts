import { z } from 'zod';

export const GetSpeakingTopicsQuerySchema = z.object({
  query: z
    .object({
      part: z.coerce.number().int().min(1).max(3).optional(),
      search: z.string().trim().max(120).optional(),
    })
    .strict(),
});

export const ExaminerTurnSchema = z.object({
  body: z
    .object({
      sessionId: z.string().min(1),
      part: z.coerce.number().int().min(1).max(3),
      userTranscript: z.string().min(1),
    })
    .strict(),
});
