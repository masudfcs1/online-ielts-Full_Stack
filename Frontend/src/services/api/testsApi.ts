import { baseApi } from './baseApi';
import type { IApiResponse } from '@/types/api.types';
import type {
  DifficultyLevel,
  IeltsSkill,
  IeltsTest,
  IeltsTrack,
  PublishStatus,
  QuestionGroup,
  QuestionType,
  TestAttempt,
  TestAttemptAnswer,
  TestAttemptResult,
  TestCategory,
  TestCollectionType,
  TestMode,
} from '@/types/ielts.types';

export interface TestsFilterParams {
  page?: number;
  limit?: number;
  search?: string;
  skill?: IeltsSkill;
  track?: IeltsTrack;
  collectionType?: TestCollectionType;
  difficulty?: DifficultyLevel;
  questionType?: QuestionType;
  isFree?: boolean;
  completed?: boolean;
  year?: number;
  status?: PublishStatus;
}

export const testsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTests: builder.query<IApiResponse<IeltsTest[]>, TestsFilterParams | void>({
      query: (params) => ({
        url: '/tests',
        params: params || undefined,
      }),
      providesTags: (res) =>
        res?.data
          ? [...res.data.map((t) => ({ type: 'Tests' as const, id: t.id })), { type: 'Tests', id: 'LIST' }]
          : [{ type: 'Tests', id: 'LIST' }],
    }),
    getTestById: builder.query<IApiResponse<IeltsTest>, string>({
      query: (id) => `/tests/${id}`,
      providesTags: (_res, _err, id) => [{ type: 'TestDetail', id }],
    }),
    getCategories: builder.query<IApiResponse<TestCategory[]>, void>({
      query: () => '/categories',
      providesTags: ['Categories'],
    }),
    createCategory: builder.mutation<IApiResponse<TestCategory>, Partial<TestCategory>>({
      query: (body) => ({ url: '/admin/categories', method: 'POST', body }),
      invalidatesTags: ['Categories'],
    }),
    updateCategory: builder.mutation<IApiResponse<TestCategory>, { id: string; body: Partial<TestCategory> }>({
      query: ({ id, body }) => ({ url: `/admin/categories/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Categories'],
    }),
    deleteCategory: builder.mutation<IApiResponse<void>, string>({
      query: (id) => ({ url: `/admin/categories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Categories'],
    }),
    startAttempt: builder.mutation<
      IApiResponse<TestAttempt>,
      { testId: string; mode: TestMode; track?: IeltsTrack }
    >({
      query: (body) => ({
        url: '/attempts',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Attempts'],
    }),
    saveAttemptProgress: builder.mutation<
      IApiResponse<TestAttempt>,
      {
        attemptId: string;
        answers: Record<string, TestAttemptAnswer>;
        remainingSeconds: number;
        notes?: string;
        highlights?: TestAttempt['highlights'];
      }
    >({
      query: ({ attemptId, ...body }) => ({
        url: `/attempts/${attemptId}/progress`,
        method: 'PATCH',
        body,
      }),
    }),
    submitAttempt: builder.mutation<
      IApiResponse<TestAttemptResult>,
      { attemptId: string; answers: Record<string, TestAttemptAnswer>; durationTakenSeconds: number }
    >({
      query: ({ attemptId, ...body }) => ({
        url: `/attempts/${attemptId}/submit`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Attempts', 'Results', 'Dashboard', 'Leaderboard', 'Achievements'],
    }),
    getMyResults: builder.query<
      IApiResponse<TestAttemptResult[]>,
      { page?: number; limit?: number; skill?: IeltsSkill } | void
    >({
      query: (params) => ({
        url: '/results',
        params: params || undefined,
      }),
      providesTags: ['Results'],
    }),
    getResultByAttemptId: builder.query<IApiResponse<TestAttemptResult>, string>({
      query: (attemptId) => `/results/${attemptId}`,
      providesTags: (_res, _err, id) => [{ type: 'Results', id }],
    }),
    // Admin Content & Question Builder CRUD
    createTest: builder.mutation<IApiResponse<IeltsTest>, Partial<IeltsTest>>({
      query: (body) => ({
        url: '/admin/tests',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Tests', id: 'LIST' }],
    }),
    updateTest: builder.mutation<IApiResponse<IeltsTest>, { id: string; body: Partial<IeltsTest> }>({
      query: ({ id, body }) => ({
        url: `/admin/tests/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Tests', id: 'LIST' },
        { type: 'TestDetail', id },
      ],
    }),
    publishTest: builder.mutation<
      IApiResponse<IeltsTest>,
      { id: string; status: PublishStatus }
    >({
      query: ({ id, status }) => ({
        url: `/admin/tests/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Tests', id: 'LIST' },
        { type: 'TestDetail', id },
      ],
    }),
    deleteTest: builder.mutation<IApiResponse<void>, string>({
      query: (id) => ({
        url: `/admin/tests/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Tests', id: 'LIST' }],
    }),
    saveQuestionGroup: builder.mutation<
      IApiResponse<QuestionGroup>,
      { testId: string; sectionId: string; group: QuestionGroup }
    >({
      query: ({ testId, sectionId, group }) => ({
        url: `/admin/tests/${testId}/sections/${sectionId}/question-groups`,
        method: 'POST',
        body: group,
      }),
      invalidatesTags: (_res, _err, { testId }) => [{ type: 'TestDetail', id: testId }, 'Questions'],
    }),
    uploadMediaAsset: builder.mutation<
      IApiResponse<{ url: string; filename: string; mimeType: string }>,
      { file: File; assetType: 'image' | 'audio' | 'video' | 'document' }
    >({
      query: ({ file, assetType }) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('assetType', assetType);
        return {
          url: '/admin/media/upload',
          method: 'POST',
          body: formData,
        };
      },
    }),
  }),
});

export const {
  useGetTestsQuery,
  useGetTestByIdQuery,
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useStartAttemptMutation,
  useSaveAttemptProgressMutation,
  useSubmitAttemptMutation,
  useGetMyResultsQuery,
  useGetResultByAttemptIdQuery,
  useCreateTestMutation,
  useUpdateTestMutation,
  usePublishTestMutation,
  useDeleteTestMutation,
  useSaveQuestionGroupMutation,
  useUploadMediaAssetMutation,
} = testsApi;
