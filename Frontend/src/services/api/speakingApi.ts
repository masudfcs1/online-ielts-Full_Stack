import { baseApi } from './baseApi';
import type { IApiResponse } from '@/types/api.types';
import type {
  SpeakingAttempt,
  SpeakingEvaluationResult,
  SpeakingPartPrompt,
} from '@/types/ielts.types';

export interface SpeakingTopicSet {
  id: string;
  title: string;
  category: string;
  difficulty: string;
  parts: SpeakingPartPrompt[];
}

export const speakingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSpeakingTopics: builder.query<
      IApiResponse<SpeakingTopicSet[]>,
      { part?: 1 | 2 | 3; search?: string } | void
    >({
      query: (params) => ({
        url: '/speaking/topics',
        params: params || undefined,
      }),
      providesTags: ['Speaking'],
    }),
    getSpeakingAttempts: builder.query<IApiResponse<SpeakingAttempt[]>, void>({
      query: () => '/speaking/attempts',
      providesTags: ['Speaking'],
    }),
    submitSpeakingRecording: builder.mutation<
      IApiResponse<SpeakingAttempt & { evaluation?: SpeakingEvaluationResult }>,
      { topicId: string; part: 1 | 2 | 3 | 'FULL'; durationSeconds: number; audioBlob: Blob; transcript?: string }
    >({
      query: ({ topicId, part, durationSeconds, audioBlob, transcript }) => {
        const formData = new FormData();
        formData.append('audio', audioBlob, `speaking-${Date.now()}.webm`);
        formData.append('topicId', topicId);
        formData.append('part', String(part));
        formData.append('durationSeconds', String(durationSeconds));
        if (transcript) formData.append('transcript', transcript);
        return {
          url: '/speaking/evaluate',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ['Speaking', 'Dashboard', 'Results', 'Achievements'],
    }),
    aiExaminerTurn: builder.mutation<
      IApiResponse<{
        examinerReply: string;
        followUpQuestion: string;
        nextPart?: 1 | 2 | 3;
        isComplete: boolean;
      }>,
      { sessionId: string; part: 1 | 2 | 3; userTranscript: string }
    >({
      query: (body) => ({
        url: '/speaking/ai-examiner/turn',
        method: 'POST',
        body,
      }),
    }),
    createSpeakingTopic: builder.mutation<IApiResponse<SpeakingTopicSet>, Partial<SpeakingTopicSet>>({
      query: (body) => ({
        url: '/admin/speaking/topics',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Speaking'],
    }),
  }),
});

export const {
  useGetSpeakingTopicsQuery,
  useGetSpeakingAttemptsQuery,
  useSubmitSpeakingRecordingMutation,
  useAiExaminerTurnMutation,
  useCreateSpeakingTopicMutation,
} = speakingApi;
