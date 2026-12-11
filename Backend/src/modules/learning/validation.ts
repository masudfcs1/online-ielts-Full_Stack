import { z } from 'zod';

export const GenerateStudyPlanSchema = z.object({
  body: z
    .object({
      currentBand: z.coerce.number().min(3).max(9),
      targetBand: z.coerce.number().min(4).max(9),
      track: z.enum(['ACADEMIC', 'GENERAL_TRAINING', 'BOTH']).default('ACADEMIC'),
      examDate: z.string().min(4),
      dailyMinutes: z.coerce.number().int().min(15).max(360).default(60),
      preferredSkills: z
        .array(z.enum(['READING', 'LISTENING', 'WRITING', 'SPEAKING']))
        .default(['READING', 'LISTENING', 'WRITING', 'SPEAKING']),
    })
    .strict(),
});

export const ToggleStudyTaskSchema = z.object({
  params: z.object({ taskId: z.string().min(1) }).strict(),
  body: z.object({ completed: z.boolean() }).strict(),
});

export const BookmarkVocabularySchema = z.object({
  params: z.object({ id: z.string().min(1) }).strict(),
  body: z
    .object({
      isSaved: z.boolean().optional(),
      isFavorite: z.boolean().optional(),
    })
    .strict(),
});

export const AiTutorChatSchema = z.object({
  body: z
    .object({
      message: z.string().trim().min(1).max(4000),
      language: z.enum(['en', 'bn', 'bilingual']).default('bilingual'),
      contextType: z.string().optional(),
    })
    .strict(),
});

export const TypingSessionSchema = z.object({
  body: z
    .object({
      promptTitle: z.string().min(1),
      wpm: z.coerce.number().int().min(0).max(300),
      accuracyPercent: z.coerce.number().int().min(0).max(100),
      durationSeconds: z.coerce.number().int().min(1),
      wordCount: z.coerce.number().int().min(0),
    })
    .strict(),
});

export const GenerateQuestionSetSchema = z.object({
  body: z
    .object({
      topic: z.string().trim().min(2).max(500),
      skill: z.enum(['READING', 'LISTENING', 'WRITING', 'SPEAKING', 'FULL_MOCK']).default('READING'),
      track: z.enum(['ACADEMIC', 'GENERAL_TRAINING']).default('ACADEMIC'),
      difficulty: z
        .enum(['FOUNDATION', 'INTERMEDIATE', 'ADVANCED', 'BAND_8_PLUS'])
        .default('INTERMEDIATE'),
      questionCount: z.coerce.number().int().min(1).max(40).default(6),
      followUpInstruction: z.string().trim().max(1000).optional(),
    })
    .strict(),
});
