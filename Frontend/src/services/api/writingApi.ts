import { baseApi } from './baseApi';
import type { IApiResponse } from '@/types/api.types';
import type {
  IeltsTrack,
  WritingEvaluationResult,
  WritingModelAnswer,
  WritingRewriteResponse,
  WritingSubmission,
} from '@/types/ielts.types';

export interface WritingPromptItem {
  id: string;
  title: string;
  taskType: 'TASK_1_ACADEMIC' | 'TASK_1_GT' | 'TASK_2';
  track: IeltsTrack;
  prompt: string;
  imageUrl?: string;
  minWords: number;
  recommendedMinutes: number;
  difficulty: string;
  tags: string[];
  modelAnswers?: WritingModelAnswer[];
}

export const writingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getWritingPrompts: builder.query<
      IApiResponse<WritingPromptItem[]>,
      { track?: IeltsTrack; taskType?: string; search?: string } | void
    >({
      query: (params) => ({
        url: '/writing/prompts',
        params: params || undefined,
      }),
      providesTags: ['Writing'],
    }),
    getWritingSubmissions: builder.query<IApiResponse<WritingSubmission[]>, void>({
      query: () => '/writing/submissions',
      providesTags: ['Writing'],
    }),
    saveWritingDraft: builder.mutation<
      IApiResponse<WritingSubmission>,
      {
        id?: string;
        promptId: string;
        contentHtml: string;
        plainText: string;
        wordCount: number;
        durationSeconds: number;
      }
    >({
      query: (body) => ({
        url: '/writing/drafts',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Writing'],
    }),
    submitWritingForEvaluation: builder.mutation<
      IApiResponse<WritingSubmission & { evaluation: WritingEvaluationResult }>,
      {
        promptId: string;
        contentHtml: string;
        plainText: string;
        wordCount: number;
        durationSeconds: number;
        requestAiEvaluation: boolean;
      }
    >({
      query: (body) => ({
        url: '/writing/evaluate',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Writing', 'Dashboard', 'Results', 'Achievements'],
    }),
    rewriteEssayWithAi: builder.mutation<
      IApiResponse<WritingRewriteResponse>,
      { originalText: string; taskType: 'TASK_1' | 'TASK_2'; targetBand: number }
    >({
      query: (body) => ({
        url: '/writing/rewrite',
        method: 'POST',
        body,
      }),
    }),
    createWritingPrompt: builder.mutation<IApiResponse<WritingPromptItem>, Partial<WritingPromptItem>>({
      query: (body) => ({
        url: '/admin/writing/prompts',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Writing'],
    }),
    saveModelAnswer: builder.mutation<
      IApiResponse<WritingModelAnswer>,
      { promptId: string; body: Omit<WritingModelAnswer, 'id' | 'promptId'> }
    >({
      query: ({ promptId, body }) => ({
        url: `/admin/writing/prompts/${promptId}/model-answers`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Writing'],
    }),
  }),
});

export const {
  useGetWritingPromptsQuery,
  useGetWritingSubmissionsQuery,
  useSaveWritingDraftMutation,
  useSubmitWritingForEvaluationMutation,
  useRewriteEssayWithAiMutation,
  useCreateWritingPromptMutation,
  useSaveModelAnswerMutation,
} = writingApi;
