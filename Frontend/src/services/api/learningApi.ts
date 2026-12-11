import { baseApi } from './baseApi';
import type { IApiResponse } from '@/types/api.types';
import type {
  AiQuestionSetRequest,
  AiTutorMessage,
  GeneratedQuestionSetPayload,
  GrammarLesson,
  LearningLesson,
  StudyPlan,
  StudyPlanConfig,
  TypingSession,
  VocabularyItem,
} from '@/types/ielts.types';

export const learningApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Study Plan
    getStudyPlan: builder.query<IApiResponse<StudyPlan>, void>({
      query: () => '/study-plan',
      providesTags: ['StudyPlan'],
    }),
    generateStudyPlan: builder.mutation<IApiResponse<StudyPlan>, StudyPlanConfig>({
      query: (body) => ({
        url: '/study-plan/generate',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['StudyPlan'],
    }),
    toggleStudyTask: builder.mutation<
      IApiResponse<StudyPlan>,
      { taskId: string; completed: boolean }
    >({
      query: ({ taskId, completed }) => ({
        url: `/study-plan/tasks/${taskId}`,
        method: 'PATCH',
        body: { completed },
      }),
      invalidatesTags: ['StudyPlan', 'Dashboard', 'Achievements'],
    }),

    // Learning Library & Videos
    getLearningLibrary: builder.query<
      IApiResponse<LearningLesson[]>,
      { module?: string; search?: string; page?: number; limit?: number } | void
    >({
      query: (params) => ({
        url: '/library/lessons',
        params: params || undefined,
      }),
      providesTags: ['Library'],
    }),
    completeLibraryLesson: builder.mutation<IApiResponse<void>, string>({
      query: (lessonId) => ({
        url: `/library/lessons/${lessonId}/complete`,
        method: 'POST',
      }),
      invalidatesTags: ['Library', 'Dashboard', 'Achievements'],
    }),
    saveLibraryLesson: builder.mutation<IApiResponse<LearningLesson>, Partial<LearningLesson>>({
      query: (body) => ({
        url: body.id ? `/admin/library/lessons/${body.id}` : '/admin/library/lessons',
        method: body.id ? 'PATCH' : 'POST',
        body,
      }),
      invalidatesTags: ['Library'],
    }),

    // Grammar
    getGrammarLessons: builder.query<
      IApiResponse<GrammarLesson[]>,
      { category?: string; search?: string } | void
    >({
      query: (params) => ({
        url: '/grammar/lessons',
        params: params || undefined,
      }),
      providesTags: ['Grammar'],
    }),
    saveGrammarLesson: builder.mutation<IApiResponse<GrammarLesson>, Partial<GrammarLesson>>({
      query: (body) => ({
        url: body.id ? `/admin/grammar/lessons/${body.id}` : '/admin/grammar/lessons',
        method: body.id ? 'PATCH' : 'POST',
        body,
      }),
      invalidatesTags: ['Grammar'],
    }),

    // Vocabulary
    getVocabulary: builder.query<
      IApiResponse<VocabularyItem[]>,
      { topic?: string; difficulty?: string; search?: string; savedOnly?: boolean; page?: number; limit?: number } | void
    >({
      query: (params) => ({
        url: '/vocabulary',
        params: params || undefined,
      }),
      providesTags: ['Vocabulary'],
    }),
    toggleSaveVocabulary: builder.mutation<
      IApiResponse<VocabularyItem>,
      { id: string; isSaved?: boolean; isFavorite?: boolean }
    >({
      query: ({ id, ...body }) => ({
        url: `/vocabulary/${id}/bookmark`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Vocabulary'],
    }),
    saveVocabularyWord: builder.mutation<IApiResponse<VocabularyItem>, Partial<VocabularyItem>>({
      query: (body) => ({
        url: body.id ? `/admin/vocabulary/${body.id}` : '/admin/vocabulary',
        method: body.id ? 'PATCH' : 'POST',
        body,
      }),
      invalidatesTags: ['Vocabulary'],
    }),

    // AI Tutor
    getAiTutorHistory: builder.query<IApiResponse<AiTutorMessage[]>, void>({
      query: () => '/ai-tutor/messages',
      providesTags: ['AiTutor'],
    }),
    sendAiTutorMessage: builder.mutation<
      IApiResponse<AiTutorMessage>,
      { message: string; language?: 'en' | 'bn' | 'bilingual'; contextType?: string }
    >({
      query: (body) => ({
        url: '/ai-tutor/chat',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['AiTutor'],
    }),

    // Typing Practice
    getTypingSessions: builder.query<IApiResponse<TypingSession[]>, void>({
      query: () => '/typing/sessions',
      providesTags: ['Typing'],
    }),
    saveTypingSession: builder.mutation<
      IApiResponse<TypingSession>,
      Omit<TypingSession, 'id' | 'createdAt'>
    >({
      query: (body) => ({
        url: '/typing/sessions',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Typing', 'Dashboard'],
    }),
    generateAiQuestionSet: builder.mutation<
      IApiResponse<GeneratedQuestionSetPayload>,
      AiQuestionSetRequest
    >({
      query: (body) => ({
        url: '/ai/question-sets/generate',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const {
  useGetStudyPlanQuery,
  useGenerateStudyPlanMutation,
  useToggleStudyTaskMutation,
  useGetLearningLibraryQuery,
  useCompleteLibraryLessonMutation,
  useSaveLibraryLessonMutation,
  useGetGrammarLessonsQuery,
  useSaveGrammarLessonMutation,
  useGetVocabularyQuery,
  useToggleSaveVocabularyMutation,
  useSaveVocabularyWordMutation,
  useGetAiTutorHistoryQuery,
  useSendAiTutorMessageMutation,
  useGetTypingSessionsQuery,
  useSaveTypingSessionMutation,
  useGenerateAiQuestionSetMutation,
} = learningApi;
