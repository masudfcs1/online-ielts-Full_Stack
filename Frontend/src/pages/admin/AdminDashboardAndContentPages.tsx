import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Edit2, Plus, Trash2, Users } from 'lucide-react';
import { useGetAdminDashboardAnalyticsQuery } from '@/services/api/dashboardApi';
import { useGetUsersQuery } from '@/services/api/usersApi';
import {
  useCreateCategoryMutation,
  useCreateTestMutation,
  useDeleteCategoryMutation,
  useDeleteTestMutation,
  useGetCategoriesQuery,
  useGetTestsQuery,
  usePublishTestMutation,
  useUpdateTestMutation,
  useUploadMediaAssetMutation,
} from '@/services/api/testsApi';
import {
  useCreateWritingPromptMutation,
  useGetWritingPromptsQuery,
  useSaveModelAnswerMutation,
} from '@/services/api/writingApi';
import { useCreateSpeakingTopicMutation, useGetSpeakingTopicsQuery } from '@/services/api/speakingApi';
import {
  DEMO_LISTENING_TEST,
  DEMO_READING_TEST,
  DEMO_SPEAKING_TOPICS,
  DEMO_WRITING_PROMPTS,
  SAMPLE_CATEGORIES,
} from '@/fixtures/publicDemoData';
import type { IeltsSkill, IeltsTest, IeltsTrack, PublishStatus, TestCategory, TestCollectionType } from '@/types/ielts.types';
import { NativeSelect, NativeSelectOption } from '@/components/ui';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardGridSkeleton,
  CardHeader,
  ConfirmDialog,
  EndpointStatusBanner,
  Modal,
  StatsGridSkeleton,
} from '@/components/common';
import { DataTable, type DataTableColumn } from '@/components/tables/DataTable';
import { DynamicQuestionBuilder } from '@/components/questions/DynamicQuestionBuilder';
import { SelectField, TextField, TextareaField } from '@/components/forms/FormFields';
import { normalizeApiError } from '@/utils/apiError';
import { useToast } from '@/hooks/useToast';

export function AdminDashboardPage() {
  const { data: usersData, isLoading: loadingUsers } = useGetUsersQuery({ page: 1, limit: 5 });
  const {
    data: analyticsData,
    error,
    isLoading: loadingStats,
    isFetching: fetchingStats,
    refetch,
  } = useGetAdminDashboardAnalyticsQuery();

  const stats = analyticsData?.data;
  const totalUsersLive = usersData?.meta?.total ?? stats?.totalUsers;
  const showKpiSkeleton = (loadingStats || fetchingStats || loadingUsers) && !stats && !usersData;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Admin Operations Dashboard</h1>
          <p className="text-sm text-slate-600">
            Monitor platform users, test completions, content pipeline, and AI evaluation telemetry.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/questions">
            <Button variant="primary" leftIcon={<Plus className="h-4 w-4" />}>
              Open Question Builder
            </Button>
          </Link>
          <Link to="/admin/users">
            <Button variant="outline" leftIcon={<Users className="h-4 w-4" />}>
              Manage Users
            </Button>
          </Link>
        </div>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/users (live) · GET /api/v1/admin/analytics/overview"
        isLiveConnected={Boolean(usersData?.data)}
        error={error}
        onRetry={() => void refetch()}
      />

      {showKpiSkeleton ? (
        <StatsGridSkeleton count={8} />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Registered Users (Live DB)', value: totalUsersLive ?? '—' },
            { label: 'Active Users', value: stats?.activeUsers ?? '—' },
            { label: 'New Users (30d)', value: stats?.newRegistrations30d ?? '—' },
            { label: 'Active Subscriptions', value: stats?.activeSubscriptions ?? '—' },
            { label: 'Total Test Attempts', value: stats?.totalAttempts ?? '—' },
            { label: 'Completed Mock Exams', value: stats?.completedMockTests ?? '—' },
            { label: 'Reading / Listening', value: stats ? `${stats.readingAttempts} / ${stats.listeningAttempts}` : '—' },
            { label: 'Writing / Speaking', value: stats ? `${stats.writingSubmissions} / ${stats.speakingSubmissions}` : '—' },
          ].map((kpi) => (
            <Card key={kpi.label}>
              <CardContent className="p-4">
                <p className="text-xs text-slate-500">{kpi.label}</p>
                <p className="text-2xl font-extrabold font-mono text-slate-900 mt-1">{kpi.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {usersData?.data && usersData.data.length > 0 && (
        <Card>
          <CardHeader className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Recently Registered Learners &amp; Staff</h2>
            <Badge tone="neutral">{usersData.meta?.total ?? usersData.data.length} total</Badge>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 p-0">
            {usersData.data.map((u) => (
              <div key={u.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-semibold text-slate-900">{u.name}</p>
                  <p className="text-slate-500">{u.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="brand">{u.role}</Badge>
                  <Badge tone={u.status === 'ACTIVE' ? 'mint' : 'neutral'}>{u.status}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <h2 className="text-sm font-bold text-slate-900">Quick Content Shortcuts</h2>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Reading Management', to: '/admin/reading' },
            { label: 'Listening Management', to: '/admin/listening' },
            { label: 'Writing & Model Answers', to: '/admin/writing' },
            { label: 'Mock Test Builder', to: '/admin/mock-tests' },
          ].map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="rounded-xl border border-slate-200 p-4 hover:border-brand-400 hover:bg-brand-50/30 text-sm font-semibold text-slate-800 flex items-center justify-between"
            >
              <span>{link.label}</span>
              <BookOpen className="h-4 w-4 text-brand-600" />
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

interface AdminTestsManagerProps {
  title: string;
  subtitle: string;
  filterSkill?: IeltsSkill;
  filterCollection?: TestCollectionType;
  openBuilderInitially?: boolean;
}

export function AdminContentManagementPage({
  title,
  subtitle,
  filterSkill,
  filterCollection,
  openBuilderInitially = false,
}: AdminTestsManagerProps) {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<PublishStatus | ''>('');
  const [previewSample, setPreviewSample] = useState(false);
  const [builderTest, setBuilderTest] = useState<IeltsTest | null>(
    openBuilderInitially ? undefined! : null
  );
  const [showBuilder, setShowBuilder] = useState(openBuilderInitially);
  const [selectedIds, setSelectedIds] = useState<Array<string | number>>([]);
  const [deleteTarget, setDeleteTarget] = useState<IeltsTest | null>(null);

  useEffect(() => {
    setSearch('');
    setStatusFilter('');
    setBuilderTest(openBuilderInitially ? undefined! : null);
    setShowBuilder(openBuilderInitially);
    setSelectedIds([]);
  }, [filterSkill, filterCollection, openBuilderInitially]);

  const { data, currentData, error, isLoading, isFetching, refetch } = useGetTestsQuery({
    search: search || undefined,
    skill: filterSkill,
    collectionType: filterCollection,
    status: statusFilter || undefined,
  });

  const resolvedData = currentData ?? (isFetching ? undefined : data);

  const [createTest, { isLoading: creating }] = useCreateTestMutation();
  const [updateTest, { isLoading: updating }] = useUpdateTestMutation();
  const [publishTest] = usePublishTestMutation();
  const [deleteTest, { isLoading: deleting }] = useDeleteTestMutation();
  const [uploadMedia] = useUploadMediaAssetMutation();

  const tests = resolvedData?.data ?? (previewSample ? [DEMO_READING_TEST, DEMO_LISTENING_TEST] : []);

  const handleSave = async (testPayload: IeltsTest, publish: boolean) => {
    try {
      const payload = { ...testPayload, status: (publish ? 'PUBLISHED' : 'DRAFT') as PublishStatus };
      if (data?.data?.some((t) => t.id === testPayload.id)) {
        const res = await updateTest({ id: testPayload.id, body: payload }).unwrap();
        toast.success(publish ? 'Test published' : 'Draft updated', res.message);
      } else {
        const res = await createTest(payload).unwrap();
        toast.success(publish ? 'Test created & published' : 'Draft saved', res.message);
      }
      setShowBuilder(false);
      setBuilderTest(null);
    } catch (err) {
      toast.error('Save failed (backend endpoint pending)', normalizeApiError(err).message);
    }
  };

  const handleBulkPublish = async () => {
    for (const id of selectedIds) {
      try {
        await publishTest({ id: String(id), status: 'PUBLISHED' }).unwrap();
      } catch (err) {
        toast.error('Bulk publish failed', normalizeApiError(err).message);
        return;
      }
    }
    toast.success('Selected tests published');
    setSelectedIds([]);
  };

  const columns: DataTableColumn<IeltsTest>[] = [
    {
      key: 'title',
      header: 'Test Title',
      render: (t) => (
        <div>
          <p className="font-semibold text-slate-900">{t.title}</p>
          <p className="text-xs text-slate-500">
            {t.skill} · {t.track} · {t.totalQuestions} Qs · {t.durationMinutes}m
          </p>
        </div>
      ),
    },
    {
      key: 'collectionType',
      header: 'Collection',
      render: (t) => <Badge tone="neutral">{t.collectionType}</Badge>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (t) => (
        <Badge tone={t.status === 'PUBLISHED' ? 'mint' : t.status === 'DRAFT' ? 'amber' : 'neutral'}>
          {t.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (t) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            leftIcon={<Edit2 className="h-3.5 w-3.5" />}
            onClick={() => {
              setBuilderTest(t);
              setShowBuilder(true);
            }}
          >
            Edit / Preview
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              void publishTest({
                id: t.id,
                status: t.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED',
              })
                .unwrap()
                .then(() => toast.success('Publication status updated'))
                .catch((err) => toast.error('Status update failed', normalizeApiError(err).message))
            }
          >
            {t.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(t)}>
            <Trash2 className="h-3.5 w-3.5 text-red-600" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{title}</h1>
          <p className="text-sm text-slate-600">{subtitle}</p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => {
            setBuilderTest(null);
            setShowBuilder((p) => !p);
          }}
        >
          {showBuilder ? 'Back to Tests Table' : 'Create Test / Question Set'}
        </Button>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/tests · POST / PATCH / DELETE /api/v1/admin/tests"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      {showBuilder ? (
        <DynamicQuestionBuilder
          initialTest={builderTest || undefined}
          isSaving={creating || updating}
          onSaveDraft={(payload) => handleSave(payload, false)}
          onPublish={(payload) => handleSave(payload, true)}
          onUploadMedia={async (file, assetType) => {
            try {
              const res = await uploadMedia({ file, assetType }).unwrap();
              toast.success('Media uploaded');
              return res.data?.url;
            } catch (err) {
              toast.error('Upload failed', normalizeApiError(err).message);
              return undefined;
            }
          }}
        />
      ) : (
        <DataTable
          data={tests}
          columns={columns}
          rowKey={(t) => t.id}
          isLoading={isLoading || (isFetching && !currentData)}
          search={search}
          onSearchChange={setSearch}
          selectable
          selectedKeys={selectedIds}
          onSelectionChange={setSelectedIds}
          filters={
            <div className="w-full sm:w-36">
              <NativeSelect
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as PublishStatus | '')}
                aria-label="Filter by publish status"
                className="text-xs"
              >
                <NativeSelectOption value="">All Statuses</NativeSelectOption>
                <NativeSelectOption value="DRAFT">DRAFT</NativeSelectOption>
                <NativeSelectOption value="PUBLISHED">PUBLISHED</NativeSelectOption>
                <NativeSelectOption value="ARCHIVED">ARCHIVED</NativeSelectOption>
              </NativeSelect>
            </div>
          }
          actions={
            selectedIds.length > 0 && (
              <Button size="sm" variant="mint" onClick={() => void handleBulkPublish()}>
                Bulk Publish ({selectedIds.length})
              </Button>
            )
          }
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        isLoading={deleting}
        title="Delete Test?"
        description={`Remove "${deleteTarget?.title}" from the platform?`}
        confirmLabel="Delete Test"
        onConfirm={() => {
          if (!deleteTarget) return;
          void deleteTest(deleteTarget.id)
            .unwrap()
            .then(() => {
              toast.success('Test deleted');
              setDeleteTarget(null);
            })
            .catch((err) => toast.error('Delete failed', normalizeApiError(err).message));
        }}
      />
    </div>
  );
}

export function AdminWritingManagementPage() {
  const toast = useToast();
  const [previewSample, setPreviewSample] = useState(false);
  const {
    data,
    error,
    isLoading: loadingPrompts,
    isFetching: fetchingPrompts,
    refetch,
  } = useGetWritingPromptsQuery();
  const [createPrompt, { isLoading: saving }] = useCreateWritingPromptMutation();
  const [saveModel] = useSaveModelAnswerMutation();

  const [title, setTitle] = useState('');
  const [track, setTrack] = useState<IeltsTrack>('ACADEMIC');
  const [taskType, setTaskType] = useState<'TASK_1_ACADEMIC' | 'TASK_1_GT' | 'TASK_2'>('TASK_2');
  const [prompt, setPrompt] = useState('');
  const [modelModalPromptId, setModelModalPromptId] = useState<string | null>(null);
  const [modelTitle, setModelTitle] = useState('Band 8.5 Model Response');
  const [modelHtml, setModelHtml] = useState('');

  const prompts = data?.data ?? (previewSample ? DEMO_WRITING_PROMPTS : []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPrompt({
        title,
        track,
        taskType,
        prompt,
        minWords: taskType === 'TASK_2' ? 250 : 150,
        recommendedMinutes: taskType === 'TASK_2' ? 40 : 20,
      }).unwrap();
      toast.success('Writing prompt created');
      setTitle('');
      setPrompt('');
    } catch (err) {
      toast.error('Create failed', normalizeApiError(err).message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Writing Management &amp; Model Answers</h1>
        <p className="text-sm text-slate-600">
          Create Academic &amp; General Training Writing prompts and Band 8+ model answer guides.
        </p>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/writing/prompts · POST /api/v1/admin/writing/prompts"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      <Card>
        <CardHeader><h2 className="text-sm font-bold text-slate-900">Create Writing Task</h2></CardHeader>
        <CardContent>
          <form onSubmit={(e) => void handleCreate(e)} className="space-y-3.5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <TextField label="Task Title" required value={title} onChange={(e) => setTitle(e.target.value)} />
              <SelectField
                label="Track"
                value={track}
                onChange={(e) => setTrack(e.target.value as IeltsTrack)}
                options={[
                  { value: 'ACADEMIC', label: 'Academic' },
                  { value: 'GENERAL_TRAINING', label: 'General Training' },
                ]}
              />
              <SelectField
                label="Task Type"
                value={taskType}
                onChange={(e) => setTaskType(e.target.value as typeof taskType)}
                options={[
                  { value: 'TASK_1_ACADEMIC', label: 'Task 1 Academic' },
                  { value: 'TASK_1_GT', label: 'Task 1 General Training Letter' },
                  { value: 'TASK_2', label: 'Task 2 Essay' },
                ]}
              />
            </div>
            <TextareaField label="Prompt Question" required rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} />
            <Button type="submit" isLoading={saving}>Publish Writing Task</Button>
          </form>
        </CardContent>
      </Card>

      {(loadingPrompts || fetchingPrompts) && prompts.length === 0 ? (
        <CardGridSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {prompts.map((p) => (
            <Card key={p.id}>
              <CardContent className="p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <Badge tone="brand">{p.taskType}</Badge>
                  <Badge tone="neutral">{p.track}</Badge>
                </div>
                <h3 className="font-bold text-sm text-slate-900">{p.title}</h3>
                <p className="text-xs text-slate-600 line-clamp-3">{p.prompt}</p>
                <Button size="sm" variant="outline" onClick={() => setModelModalPromptId(p.id)}>
                  Add / Update Model Answer
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(modelModalPromptId)}
        onClose={() => setModelModalPromptId(null)}
        title="Attach Model Answer"
      >
        <div className="space-y-3">
          <TextField label="Model Answer Title" value={modelTitle} onChange={(e) => setModelTitle(e.target.value)} />
          <TextareaField label="Model Essay HTML / Text" rows={5} value={modelHtml} onChange={(e) => setModelHtml(e.target.value)} />
          <Button
            onClick={() => {
              if (!modelModalPromptId) return;
              void saveModel({
                promptId: modelModalPromptId,
                body: {
                  title: modelTitle,
                  targetBand: 8.5,
                  contentHtml: modelHtml,
                  examinerNotes: 'Strong cohesion and lexical range.',
                  keyVocabulary: ['mitigate', 'urbanization'],
                },
              })
                .unwrap()
                .then(() => {
                  toast.success('Model answer saved');
                  setModelModalPromptId(null);
                })
                .catch((err) => toast.error('Save failed', normalizeApiError(err).message));
            }}
          >
            Save Model Answer
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export function AdminSpeakingManagementPage() {
  const toast = useToast();
  const [previewSample, setPreviewSample] = useState(false);
  const {
    data,
    error,
    isLoading: loadingTopics,
    isFetching: fetchingTopics,
    refetch,
  } = useGetSpeakingTopicsQuery();
  const [createTopic, { isLoading }] = useCreateSpeakingTopicMutation();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Education & Technology');

  const topics = data?.data ?? (previewSample ? DEMO_SPEAKING_TOPICS : []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Speaking Topic &amp; Cue Card Management</h1>
        <p className="text-sm text-slate-600">
          Manage Part 1 interview sets, Part 2 Cue Cards, and Part 3 discussion topics.
        </p>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/speaking/topics · POST /api/v1/admin/speaking/topics"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      <Card>
        <CardContent className="p-5 flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[200px]">
            <TextField label="Topic Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="w-56">
            <TextField label="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
          </div>
          <Button
            isLoading={isLoading}
            onClick={() =>
              void createTopic({ title, category, difficulty: 'INTERMEDIATE', parts: [] })
                .unwrap()
                .then(() => {
                  toast.success('Topic created');
                  setTitle('');
                })
                .catch((err) => toast.error('Create failed', normalizeApiError(err).message))
            }
          >
            Create Speaking Set
          </Button>
        </CardContent>
      </Card>

      {(loadingTopics || fetchingTopics) && topics.length === 0 ? (
        <CardGridSkeleton count={4} showFooter={false} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {topics.map((t) => (
            <Card key={t.id}>
              <CardContent className="p-4 space-y-2">
                <Badge tone="brand">{t.category}</Badge>
                <h3 className="font-bold text-slate-900 text-sm">{t.title}</h3>
                <p className="text-xs text-slate-500">{t.parts.length} speaking parts configured</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminCategoriesAndTracksPage({ mode }: { mode: 'categories' | 'tracks' }) {
  const toast = useToast();
  const [previewSample, setPreviewSample] = useState(false);
  const {
    data,
    error,
    isLoading: loadingCategories,
    isFetching: fetchingCategories,
    refetch,
  } = useGetCategoriesQuery();
  const [createCategory, { isLoading }] = useCreateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();
  const [name, setName] = useState('');
  const [skill, setSkill] = useState<IeltsSkill>('READING');
  const [track, setTrack] = useState<IeltsTrack>('ACADEMIC');

  const categories = data?.data ?? (previewSample ? SAMPLE_CATEGORIES : []);

  const columns: DataTableColumn<TestCategory>[] = [
    { key: 'name', header: 'Category', render: (c) => <span className="font-semibold text-slate-900">{c.name}</span> },
    { key: 'skill', header: 'Module', render: (c) => <Badge tone="brand">{c.skill}</Badge> },
    { key: 'track', header: 'Track', render: (c) => <Badge tone="neutral">{c.track}</Badge> },
    { key: 'testsCount', header: 'Tests', render: (c) => <span className="font-mono text-xs">{c.testsCount}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (c) => (
        <Button
          size="sm"
          variant="ghost"
          onClick={() =>
            void deleteCategory(c.id)
              .unwrap()
              .then(() => toast.success('Category deleted'))
              .catch((err) => toast.error('Delete failed', normalizeApiError(err).message))
          }
        >
          <Trash2 className="h-3.5 w-3.5 text-red-600" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {mode === 'tracks' ? 'Academic & General Training Track Management' : 'Test Categories Management'}
        </h1>
        <p className="text-sm text-slate-600">
          Organize Academic and General Training taxonomies across all four IELTS skills.
        </p>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/categories · POST / DELETE /api/v1/admin/categories"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      <Card>
        <CardContent className="p-4 flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[200px]">
            <TextField label="Category Name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <SelectField
            label="Skill"
            value={skill}
            onChange={(e) => setSkill(e.target.value as IeltsSkill)}
            options={[
              { value: 'READING', label: 'Reading' },
              { value: 'LISTENING', label: 'Listening' },
              { value: 'WRITING', label: 'Writing' },
              { value: 'SPEAKING', label: 'Speaking' },
              { value: 'FULL_MOCK', label: 'Full Mock' },
            ]}
          />
          <SelectField
            label="Track"
            value={track}
            onChange={(e) => setTrack(e.target.value as IeltsTrack)}
            options={[
              { value: 'ACADEMIC', label: 'Academic' },
              { value: 'GENERAL_TRAINING', label: 'General Training' },
              { value: 'BOTH', label: 'Both' },
            ]}
          />
          <Button
            isLoading={isLoading}
            onClick={() =>
              void createCategory({ name, skill, track, isActive: true })
                .unwrap()
                .then(() => {
                  toast.success('Category created');
                  setName('');
                })
                .catch((err) => toast.error('Create failed', normalizeApiError(err).message))
            }
          >
            Add Category
          </Button>
        </CardContent>
      </Card>

      <DataTable
        data={categories}
        columns={columns}
        rowKey={(c) => c.id}
        isLoading={loadingCategories || fetchingCategories}
      />
    </div>
  );
}
