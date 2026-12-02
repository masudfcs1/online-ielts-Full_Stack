import { useState } from 'react';
import {
  useGetAdminAiEvaluationsQuery,
  useGetAdminReportsQuery,
} from '@/services/api/dashboardApi';
import {
  useGetGrammarLessonsQuery,
  useGetLearningLibraryQuery,
  useGetVocabularyQuery,
  useSaveGrammarLessonMutation,
  useSaveLibraryLessonMutation,
  useSaveVocabularyWordMutation,
} from '@/services/api/learningApi';
import {
  useCreateAnnouncementMutation,
  useGetAnnouncementsQuery,
  useGetNotificationsQuery,
  useGetSubscriptionPlansQuery,
  useGetSupportTicketsQuery,
  useUpdateSupportTicketMutation,
} from '@/services/api/platformOpsApi';
import {
  SAMPLE_ANNOUNCEMENTS,
  SAMPLE_GRAMMAR_LESSONS,
  SAMPLE_LIBRARY_LESSONS,
  SAMPLE_SUBSCRIPTION_PLANS,
  SAMPLE_VOCABULARY,
} from '@/fixtures/publicDemoData';
import type {
  AdminAiEvaluationRecord,
  GrammarLesson,
  LearningLesson,
  SupportTicket,
  VocabularyItem,
} from '@/types/ielts.types';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  EndpointStatusBanner,
  ListRowsSkeleton,
  PricingGridSkeleton,
  StatsGridSkeleton,
} from '@/components/common';
import { DataTable, type DataTableColumn } from '@/components/tables/DataTable';
import { SelectField, TextField, TextareaField } from '@/components/forms/FormFields';
import { NativeSelect, NativeSelectOption } from '@/components/ui';
import { normalizeApiError } from '@/utils/apiError';
import { useToast } from '@/hooks/useToast';

export function AdminGrammarManagementPage() {
  const toast = useToast();
  const [previewSample, setPreviewSample] = useState(false);
  const {
    data,
    error,
    isLoading: loadingLessons,
    isFetching: fetchingLessons,
    refetch,
  } = useGetGrammarLessonsQuery();
  const [saveLesson, { isLoading }] = useSaveGrammarLessonMutation();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Complex Sentences');
  const [englishExplanation, setEnglishExplanation] = useState('');
  const [bengaliExplanation, setBengaliExplanation] = useState('');

  const rows = data?.data ?? (previewSample ? SAMPLE_GRAMMAR_LESSONS : []);

  const columns: DataTableColumn<GrammarLesson>[] = [
    { key: 'title', header: 'Lesson Title', render: (g) => <span className="font-semibold text-slate-900">{g.title}</span> },
    { key: 'category', header: 'Category', render: (g) => <Badge tone="brand">{g.category}</Badge> },
    { key: 'level', header: 'Level', render: (g) => <Badge tone="neutral">{g.level}</Badge> },
    { key: 'status', header: 'Status', render: (g) => <Badge tone="mint">{g.status}</Badge> },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Grammar Course Management</h1>
      <EndpointStatusBanner
        endpoint="GET /api/v1/grammar/lessons · POST /api/v1/admin/grammar/lessons"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />
      <Card>
        <CardHeader><h2 className="text-sm font-bold text-slate-900">Publish Grammar Lesson</h2></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextField label="Lesson Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <TextField label="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
          </div>
          <TextareaField label="English Explanation" rows={2} value={englishExplanation} onChange={(e) => setEnglishExplanation(e.target.value)} />
          <TextareaField label="Bengali Explanation (বাংলা)" rows={2} value={bengaliExplanation} onChange={(e) => setBengaliExplanation(e.target.value)} />
          <Button
            isLoading={isLoading}
            onClick={() =>
              void saveLesson({ title, category, englishExplanation, bengaliExplanation, status: 'PUBLISHED', level: 'INTERMEDIATE' })
                .unwrap()
                .then(() => {
                  toast.success('Grammar lesson saved');
                  setTitle('');
                })
                .catch((err) => toast.error('Save failed', normalizeApiError(err).message))
            }
          >
            Save Grammar Lesson
          </Button>
        </CardContent>
      </Card>
      <DataTable
        data={rows}
        columns={columns}
        rowKey={(r) => r.id}
        isLoading={loadingLessons || fetchingLessons}
      />
    </div>
  );
}

export function AdminVocabularyManagementPage() {
  const toast = useToast();
  const [previewSample, setPreviewSample] = useState(false);
  const {
    data,
    error,
    isLoading: loadingVocab,
    isFetching: fetchingVocab,
    refetch,
  } = useGetVocabularyQuery();
  const [saveWord, { isLoading }] = useSaveVocabularyWordMutation();
  const [word, setWord] = useState('');
  const [topic, setTopic] = useState('Environment');
  const [meaning, setMeaning] = useState('');
  const [bengaliTranslation, setBengaliTranslation] = useState('');

  const rows = data?.data ?? (previewSample ? SAMPLE_VOCABULARY : []);

  const columns: DataTableColumn<VocabularyItem>[] = [
    { key: 'word', header: 'Word', render: (v) => <span className="font-bold text-slate-900">{v.word}</span> },
    { key: 'topic', header: 'Topic', render: (v) => <Badge tone="brand">{v.topic}</Badge> },
    { key: 'bengaliTranslation', header: 'Bengali Meaning', render: (v) => <span className="text-xs text-mint-800">{v.bengaliTranslation}</span> },
    { key: 'difficulty', header: 'Level', render: (v) => <Badge tone="neutral">{v.difficulty}</Badge> },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Vocabulary Curriculum Management</h1>
      <EndpointStatusBanner
        endpoint="GET /api/v1/vocabulary · POST /api/v1/admin/vocabulary"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />
      <Card>
        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <TextField label="Word" value={word} onChange={(e) => setWord(e.target.value)} />
          <TextField label="Topic" value={topic} onChange={(e) => setTopic(e.target.value)} />
          <TextField label="Meaning" value={meaning} onChange={(e) => setMeaning(e.target.value)} />
          <TextField label="বাংলা Translation" value={bengaliTranslation} onChange={(e) => setBengaliTranslation(e.target.value)} />
          <Button
            isLoading={isLoading}
            onClick={() =>
              void saveWord({ word, topic, meaning, bengaliTranslation, partOfSpeech: 'noun', difficulty: 'INTERMEDIATE' })
                .unwrap()
                .then(() => {
                  toast.success('Vocabulary word saved');
                  setWord('');
                })
                .catch((err) => toast.error('Save failed', normalizeApiError(err).message))
            }
          >
            Add Word
          </Button>
        </CardContent>
      </Card>
      <DataTable
        data={rows}
        columns={columns}
        rowKey={(r) => r.id}
        isLoading={loadingVocab || fetchingVocab}
      />
    </div>
  );
}

export function AdminLibraryAndVideoManagementPage({ videosOnly = false }: { videosOnly?: boolean }) {
  const toast = useToast();
  const [previewSample, setPreviewSample] = useState(false);
  const {
    data,
    error,
    isLoading: loadingLibrary,
    isFetching: fetchingLibrary,
    refetch,
  } = useGetLearningLibraryQuery();
  const [saveLesson, { isLoading }] = useSaveLibraryLessonMutation();
  const [title, setTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [module, setModule] = useState<LearningLesson['module']>('READING');

  const rows = data?.data ?? (previewSample ? SAMPLE_LIBRARY_LESSONS : []);

  const columns: DataTableColumn<LearningLesson>[] = [
    { key: 'title', header: 'Lesson', render: (l) => <span className="font-semibold text-slate-900">{l.title}</span> },
    { key: 'module', header: 'Module', render: (l) => <Badge tone="brand">{l.module}</Badge> },
    { key: 'durationMinutes', header: 'Duration', render: (l) => <span className="font-mono text-xs">{l.durationMinutes}m</span> },
    { key: 'status', header: 'Status', render: (l) => <Badge tone="mint">{l.status}</Badge> },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">
        {videosOnly ? 'Video Lessons Management' : 'Learning Library Management'}
      </h1>
      <EndpointStatusBanner
        endpoint="GET /api/v1/library/lessons · POST /api/v1/admin/library/lessons"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />
      <Card>
        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <TextField label="Lesson Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <SelectField
            label="Module"
            value={module}
            onChange={(e) => setModule(e.target.value as LearningLesson['module'])}
            options={[
              { value: 'READING', label: 'Reading' },
              { value: 'LISTENING', label: 'Listening' },
              { value: 'WRITING', label: 'Writing' },
              { value: 'SPEAKING', label: 'Speaking' },
              { value: 'STRATEGY', label: 'Strategy' },
            ]}
          />
          <TextField label="Video URL" placeholder="https://..." value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} />
          <Button
            isLoading={isLoading}
            onClick={() =>
              void saveLesson({ title, module, videoUrl, track: 'BOTH', durationMinutes: 15, status: 'PUBLISHED' })
                .unwrap()
                .then(() => {
                  toast.success('Lesson published');
                  setTitle('');
                })
                .catch((err) => toast.error('Save failed', normalizeApiError(err).message))
            }
          >
            Save Lesson
          </Button>
        </CardContent>
      </Card>
      <DataTable
        data={rows}
        columns={columns}
        rowKey={(r) => r.id}
        isLoading={loadingLibrary || fetchingLibrary}
      />
    </div>
  );
}

export function AdminAiEvaluationManagementPage() {
  const { data, error, isLoading, isFetching, refetch } = useGetAdminAiEvaluationsQuery();
  const summary = data?.data?.summary;
  const rows = data?.data?.evaluations ?? [];

  const columns: DataTableColumn<AdminAiEvaluationRecord>[] = [
    {
      key: 'userEmail',
      header: 'Learner',
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.userName}</p>
          <p className="text-xs text-slate-500">{r.userEmail}</p>
        </div>
      ),
    },
    { key: 'module', header: 'Module', render: (r) => <Badge tone="brand">{r.module}</Badge> },
    {
      key: 'overallEstimatedBand',
      header: 'Est. Band',
      render: (r) => (
        <span className="font-mono font-bold text-slate-900">
          {r.overallEstimatedBand !== null ? r.overallEstimatedBand.toFixed(1) : '—'}
        </span>
      ),
    },
    {
      key: 'provider',
      header: 'Provider / Model',
      render: (r) => (
        <span className="font-mono text-xs text-slate-600">
          {r.provider} · {r.model}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <Badge tone={r.status === 'COMPLETED' ? 'mint' : 'neutral'}>{r.status}</Badge>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">AI Evaluation Management</h1>
        <p className="text-sm text-slate-600">
          Monitor AI Writing &amp; Speaking rubric calibration, response disclaimers, and evaluation logs.
        </p>
      </div>
      <EndpointStatusBanner
        endpoint="GET /api/v1/admin/ai-evaluations"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        contractSummary="Returns AI Writing/Speaking grading queue, rubric weights, and quality audit metrics."
      />

      {(isLoading || isFetching) && !summary ? (
        <StatsGridSkeleton count={4} />
      ) : summary ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">Total AI Evaluations</p>
              <p className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
                {summary.totalEvaluations}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">Writing / Speaking Split</p>
              <p className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
                {summary.writingEvaluations} / {summary.speakingEvaluations}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">Avg Estimated Band</p>
              <p className="text-2xl font-extrabold font-mono text-brand-700 mt-1">
                {summary.averageEstimatedBand.toFixed(1)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">Completed Gradings</p>
              <p className="text-2xl font-extrabold font-mono text-mint-700 mt-1">
                {summary.completedCount}
              </p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <Card>
        <CardHeader><h2 className="text-sm font-bold text-slate-900">Cambridge Rubric Weighting</h2></CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="rounded-xl border border-slate-200 p-4 space-y-1">
            <p className="font-bold text-slate-900">Writing Criteria (25% each)</p>
            <p className="text-slate-600">Task Achievement/Response · Coherence &amp; Cohesion · Lexical Resource · Grammatical Range &amp; Accuracy</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 space-y-1">
            <p className="font-bold text-slate-900">Speaking Criteria (25% each)</p>
            <p className="text-slate-600">Fluency &amp; Coherence · Lexical Resource · Grammatical Range &amp; Accuracy · Pronunciation</p>
          </div>
        </CardContent>
      </Card>

      <DataTable
        data={rows}
        columns={columns}
        rowKey={(r) => r.id}
        isLoading={isLoading || isFetching}
        emptyTitle="No AI evaluations logged yet"
        emptyDescription="Submitted Writing essays and Speaking recordings evaluated by AI will appear here."
      />
    </div>
  );
}

export function AdminOperationsHubPage({
  section,
}: {
  section: 'subscriptions' | 'reports' | 'announcements' | 'notifications' | 'support';
}) {
  const toast = useToast();
  const [previewSample, setPreviewSample] = useState(false);
  const {
    data: plansData,
    error: plansErr,
    isLoading: loadingPlans,
    isFetching: fetchingPlans,
  } = useGetSubscriptionPlansQuery(undefined, {
    skip: section !== 'subscriptions',
  });
  const {
    data: annData,
    error: annErr,
    isLoading: loadingAnn,
    isFetching: fetchingAnn,
  } = useGetAnnouncementsQuery(undefined, {
    skip: section !== 'announcements',
  });
  const {
    data: reportsData,
    error: reportsErr,
    isLoading: loadingReports,
    isFetching: fetchingReports,
    refetch: refetchReports,
  } = useGetAdminReportsQuery(undefined, {
    skip: section !== 'reports',
  });
  const {
    data: notifData,
    error: notifErr,
    isLoading: loadingNotifs,
    isFetching: fetchingNotifs,
  } = useGetNotificationsQuery(undefined, {
    skip: section !== 'notifications',
  });
  const {
    data: ticketsData,
    error: ticketErr,
    isLoading: loadingTickets,
    isFetching: fetchingTickets,
  } = useGetSupportTicketsQuery(undefined, {
    skip: section !== 'support',
  });
  const [createAnn, { isLoading: savingAnn }] = useCreateAnnouncementMutation();
  const [updateTicket] = useUpdateSupportTicketMutation();
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');

  if (section === 'subscriptions') {
    const plans = plansData?.data ?? (previewSample ? SAMPLE_SUBSCRIPTION_PLANS : []);
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-extrabold text-slate-900">Subscription Management</h1>
        <EndpointStatusBanner
          endpoint="GET /api/v1/subscriptions/plans"
          isLiveConnected={Boolean(plansData?.data)}
          error={plansErr}
          samplePreviewEnabled={previewSample}
          onToggleSamplePreview={() => setPreviewSample((p) => !p)}
        />
        {(loadingPlans || fetchingPlans) && plans.length === 0 ? (
          <PricingGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {plans.map((p) => (
              <Card key={p.id}>
                <CardContent className="p-4 space-y-2">
                  <h2 className="font-bold text-slate-900">{p.name}</h2>
                  <p className="font-mono text-lg font-extrabold">৳{p.priceBdt} / ${p.priceUsd}</p>
                  <Badge tone="mint">{p.isActive ? 'Active Tier' : 'Disabled'}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (section === 'announcements') {
    const rows = annData?.data ?? (previewSample ? SAMPLE_ANNOUNCEMENTS : []);
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-extrabold text-slate-900">Announcements</h1>
        <EndpointStatusBanner
          endpoint="GET /api/v1/announcements · POST /api/v1/admin/announcements"
          isLiveConnected={Boolean(annData?.data)}
          error={annErr}
          samplePreviewEnabled={previewSample}
          onToggleSamplePreview={() => setPreviewSample((p) => !p)}
        />
        <Card>
          <CardContent className="p-4 space-y-3">
            <TextField label="Announcement Title" value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} />
            <TextareaField label="Message" rows={2} value={annMessage} onChange={(e) => setAnnMessage(e.target.value)} />
            <Button
              isLoading={savingAnn}
              onClick={() =>
                void createAnn({ title: annTitle, message: annMessage, audience: 'ALL', severity: 'INFO', isActive: true })
                  .unwrap()
                  .then(() => {
                    toast.success('Announcement published');
                    setAnnTitle('');
                    setAnnMessage('');
                  })
                  .catch((err) => toast.error('Publish failed', normalizeApiError(err).message))
              }
            >
              Publish Announcement
            </Button>
          </CardContent>
        </Card>
        {(loadingAnn || fetchingAnn) && rows.length === 0 ? (
          <ListRowsSkeleton rows={3} />
        ) : (
          <div className="space-y-2">
            {rows.map((a) => (
              <Card key={a.id}>
                <CardContent className="p-4 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-sm">{a.title}</p>
                    <Badge tone="brand">{a.severity}</Badge>
                  </div>
                  <p className="text-xs text-slate-600">{a.message}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (section === 'support') {
    const cols: DataTableColumn<SupportTicket>[] = [
      { key: 'subject', header: 'Subject', render: (t) => <span className="font-semibold">{t.subject}</span> },
      { key: 'userEmail', header: 'User', render: (t) => <span className="text-xs">{t.userEmail}</span> },
      { key: 'priority', header: 'Priority', render: (t) => <Badge tone="amber">{t.priority}</Badge> },
      {
        key: 'status',
        header: 'Status',
        render: (t) => (
          <div className="w-32">
            <NativeSelect
              value={t.status}
              aria-label={`Update status for ${t.subject}`}
              onChange={(e) =>
                void updateTicket({ id: t.id, status: e.target.value as SupportTicket['status'] })
                  .unwrap()
                  .then(() => toast.success('Ticket updated'))
                  .catch((err) => toast.error('Update failed', normalizeApiError(err).message))
              }
              className="h-8 text-xs"
            >
              <NativeSelectOption value="OPEN">OPEN</NativeSelectOption>
              <NativeSelectOption value="IN_PROGRESS">IN_PROGRESS</NativeSelectOption>
              <NativeSelectOption value="RESOLVED">RESOLVED</NativeSelectOption>
              <NativeSelectOption value="CLOSED">CLOSED</NativeSelectOption>
            </NativeSelect>
          </div>
        ),
      },
    ];
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-extrabold text-slate-900">Support Ticket Management</h1>
        <EndpointStatusBanner endpoint="GET / PATCH /api/v1/admin/support/tickets" isLiveConnected={Boolean(ticketsData?.data)} error={ticketErr} />
        <DataTable
          data={ticketsData?.data || []}
          columns={cols}
          rowKey={(r) => r.id}
          isLoading={loadingTickets || fetchingTickets}
        />
      </div>
    );
  }

  if (section === 'reports') {
    const rep = reportsData?.data;
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Admin Reports &amp; Analytics</h1>
          <p className="text-sm text-slate-600">
            Live operational telemetry across learner registrations, mock completions, and AI-evaluated submissions.
          </p>
        </div>
        <EndpointStatusBanner
          endpoint="GET /api/v1/admin/reports"
          isLiveConnected={Boolean(rep)}
          error={reportsErr}
          onRetry={() => void refetchReports()}
        />
        {(loadingReports || fetchingReports) && !rep ? (
          <StatsGridSkeleton count={8} />
        ) : rep ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Users', value: rep.totalUsers },
              { label: 'Active Users', value: rep.activeUsers },
              { label: 'New Users (30d)', value: rep.newRegistrations30d },
              { label: 'Active Subscriptions', value: rep.activeSubscriptions },
              { label: 'Total Test Attempts', value: rep.totalAttempts },
              { label: 'Completed Mocks', value: rep.completedMockTests },
              { label: 'Reading / Listening', value: `${rep.readingAttempts} / ${rep.listeningAttempts}` },
              { label: 'Writing / Speaking', value: `${rep.writingSubmissions} / ${rep.speakingSubmissions}` },
            ].map((item) => (
              <Card key={item.label}>
                <CardContent className="p-4">
                  <p className="text-xs text-slate-500">{item.label}</p>
                  <p className="text-2xl font-extrabold font-mono text-slate-900 mt-1">{item.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  const notifications = notifData?.data ?? [];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Admin Notifications</h1>
      <EndpointStatusBanner
        endpoint="GET /api/v1/notifications"
        isLiveConnected={Boolean(notifData?.data)}
        error={notifErr}
      />
      {(loadingNotifs || fetchingNotifs) && notifications.length === 0 ? (
        <ListRowsSkeleton rows={3} />
      ) : (
        <div className="space-y-2.5">
          {notifications.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-xs text-slate-500 text-center">
                No system notifications returned from server.
              </CardContent>
            </Card>
          ) : (
            notifications.map((n) => (
              <Card key={n.id}>
                <CardContent className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-sm text-slate-900">{n.title}</p>
                    <p className="text-xs text-slate-600">{n.body}</p>
                  </div>
                  <Badge tone={n.isRead ? 'neutral' : 'brand'}>{n.type}</Badge>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
