import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BookOpen, Clock, Eye, Layers, Play, Puzzle, Search } from 'lucide-react';
import {
  useGetTestByIdQuery,
  useGetTestsQuery,
  useSaveAttemptProgressMutation,
  useStartAttemptMutation,
  useSubmitAttemptMutation,
} from '@/services/api/testsApi';
import { DEMO_LISTENING_TEST, DEMO_READING_TEST } from '@/fixtures/publicDemoData';
import { QUESTION_TYPE_LABELS } from '@/constants/app';
import type {
  DifficultyLevel,
  IeltsSkill,
  IeltsTest,
  IeltsTrack,
  QuestionType,
  TestAttemptResult,
  TestCollectionType,
  TestMode,
} from '@/types/ielts.types';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardGridSkeleton,
  EmptyState,
  EndpointStatusBanner,
  ExamWorkspaceSkeleton,
} from '@/components/common';
import { Input, NativeSelect, NativeSelectOption } from '@/components/ui';
import { ExamWorkspaceShell } from '@/components/exam/ExamWorkspaceShell';
import { computeLocalDemoEvaluation } from '@/utils/scoring';
import { normalizeApiError } from '@/utils/apiError';
import { useToast } from '@/hooks/useToast';

interface TestLibraryPageProps {
  title: string;
  subtitle: string;
  defaultSkill?: IeltsSkill;
  defaultCollection?: TestCollectionType;
}

export function TestLibraryPage({
  title,
  subtitle,
  defaultSkill,
  defaultCollection,
}: TestLibraryPageProps) {
  const [search, setSearch] = useState('');
  const [track, setTrack] = useState<IeltsTrack | ''>('');
  const [skill, setSkill] = useState<IeltsSkill | ''>(defaultSkill || '');
  const [difficulty, setDifficulty] = useState<DifficultyLevel | ''>('');
  const [availability, setAvailability] = useState<'ALL' | 'FREE' | 'PREMIUM'>('ALL');
  const [previewSample, setPreviewSample] = useState(false);

  useEffect(() => {
    setSearch('');
    setTrack('');
    setSkill(defaultSkill || '');
    setDifficulty('');
    setAvailability('ALL');
  }, [defaultSkill, defaultCollection]);

  const { data, currentData, error, isLoading, isFetching, refetch } = useGetTestsQuery({
    search: search || undefined,
    track: track || undefined,
    skill: skill || undefined,
    collectionType: defaultCollection,
    difficulty: difficulty || undefined,
    isFree: availability === 'ALL' ? undefined : availability === 'FREE',
  });

  const resolvedData = currentData ?? (isFetching ? undefined : data);

  const sampleList = useMemo(() => {
    const base: IeltsTest[] = [
      DEMO_READING_TEST,
      DEMO_LISTENING_TEST,
      {
        ...DEMO_READING_TEST,
        id: 'demo-mock-full-1',
        title: 'Academic Full IELTS Mock Exam #01 (Sample Fixture)',
        skill: 'FULL_MOCK',
        collectionType: 'FULL_MOCK',
        durationMinutes: 165,
        totalQuestions: 80,
      },
      {
        ...DEMO_READING_TEST,
        id: 'demo-prev-2025',
        title: 'Previous Exam Archive — GT Workplace & Urban Ecology',
        track: 'GENERAL_TRAINING',
        collectionType: 'PREVIOUS_TEST',
        year: 2025,
      },
    ];
    return base.filter((t) => {
      if (skill && t.skill !== skill && !(skill === 'READING' && t.skill === 'FULL_MOCK')) {
        return false;
      }
      if (track && t.track !== track && t.track !== 'BOTH') return false;
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [skill, track, search]);

  const tests = resolvedData?.data ?? (previewSample ? sampleList : []);

  const resolvePlayRoute = (test: IeltsTest, mode: TestMode) => {
    const base =
      test.skill === 'LISTENING'
        ? `/app/listening/${test.id}/practice`
        : test.skill === 'FULL_MOCK'
          ? `/app/mock-tests/${test.id}/take`
          : `/app/reading/${test.id}/practice`;
    return `${base}?mode=${mode}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{title}</h1>
          <p className="text-sm text-slate-600">{subtitle}</p>
        </div>
        <Link to="/app/drills">
          <Button variant="outline" leftIcon={<Puzzle className="h-4 w-4" />}>
            Question-Type Drills
          </Button>
        </Link>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/tests"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
        contractSummary="Returns paginated IeltsTest[] filtered by skill, track, collectionType, difficulty, questionType, year, and isFree."
      />

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] w-full sm:w-auto">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tests, topics, or Cambridge collections..."
              className="pl-9"
            />
          </div>
          <div className="w-full sm:w-48">
            <NativeSelect
              value={track}
              onChange={(e) => setTrack(e.target.value as IeltsTrack | '')}
              aria-label="Filter by IELTS track"
              className="text-xs font-medium"
            >
              <NativeSelectOption value="">All Tracks (Academic &amp; GT)</NativeSelectOption>
              <NativeSelectOption value="ACADEMIC">Academic</NativeSelectOption>
              <NativeSelectOption value="GENERAL_TRAINING">General Training</NativeSelectOption>
            </NativeSelect>
          </div>
          {!defaultSkill && (
            <div className="w-full sm:w-36">
              <NativeSelect
                value={skill}
                onChange={(e) => setSkill(e.target.value as IeltsSkill | '')}
                aria-label="Filter by IELTS skill"
                className="text-xs font-medium"
              >
                <NativeSelectOption value="">All Modules</NativeSelectOption>
                <NativeSelectOption value="READING">Reading</NativeSelectOption>
                <NativeSelectOption value="LISTENING">Listening</NativeSelectOption>
                <NativeSelectOption value="WRITING">Writing</NativeSelectOption>
                <NativeSelectOption value="SPEAKING">Speaking</NativeSelectOption>
                <NativeSelectOption value="FULL_MOCK">Full Mock</NativeSelectOption>
              </NativeSelect>
            </div>
          )}
          <div className="w-full sm:w-36">
            <NativeSelect
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel | '')}
              aria-label="Filter by difficulty"
              className="text-xs font-medium"
            >
              <NativeSelectOption value="">All Difficulty</NativeSelectOption>
              <NativeSelectOption value="FOUNDATION">Foundation</NativeSelectOption>
              <NativeSelectOption value="INTERMEDIATE">Intermediate</NativeSelectOption>
              <NativeSelectOption value="ADVANCED">Advanced</NativeSelectOption>
              <NativeSelectOption value="BAND_8_PLUS">Band 8.0+</NativeSelectOption>
            </NativeSelect>
          </div>
          <div className="w-full sm:w-36">
            <NativeSelect
              value={availability}
              onChange={(e) => setAvailability(e.target.value as 'ALL' | 'FREE' | 'PREMIUM')}
              aria-label="Filter by tier"
              className="text-xs font-medium"
            >
              <NativeSelectOption value="ALL">Free &amp; Premium</NativeSelectOption>
              <NativeSelectOption value="FREE">Free Only</NativeSelectOption>
              <NativeSelectOption value="PREMIUM">Premium Only</NativeSelectOption>
            </NativeSelect>
          </div>
        </CardContent>
      </Card>

      {(isLoading || isFetching) && tests.length === 0 ? (
        <CardGridSkeleton count={6} />
      ) : tests.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="No tests loaded from backend"
          description="Published tests from the backend API will appear here. Click Preview Sample Fixture above to test the interactive practice/exam launcher."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tests.map((test) => (
            <Card key={test.id} className="flex flex-col justify-between">
              <CardContent className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Badge tone="brand">{test.skill.replace('_', ' ')}</Badge>
                    <Badge tone="neutral">
                      {test.track === 'GENERAL_TRAINING' ? 'General Training' : 'Academic'}
                    </Badge>
                  </div>
                  <Badge tone={test.isFree ? 'mint' : 'amber'}>
                    {test.isFree ? 'Free' : 'Premium'}
                  </Badge>
                </div>

                <div>
                  <h2 className="text-base font-bold text-slate-900">{test.title}</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {test.categoryName}
                    {test.sourceLabel ? ` · ${test.sourceLabel}` : ''}
                    {test.year ? ` (${test.year})` : ''}
                  </p>
                  {test.subtitle && (
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{test.subtitle}</p>
                  )}
                </div>

                {test.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {test.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} tone="neutral">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1">
                    <Layers className="h-3.5 w-3.5 text-slate-400" /> {test.sections.length} sec
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5 text-slate-400" /> {test.totalQuestions} Qs
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" /> {test.durationMinutes}m
                  </span>
                </div>

                {test.hasCompleted && (
                  <Badge tone="mint">Completed · Best Band {test.bestBand?.toFixed(1)}</Badge>
                )}
              </CardContent>

              <div className="p-5 pt-0 flex gap-2">
                <Link to={resolvePlayRoute(test, 'PRACTICE')} className="flex-1">
                  <Button size="sm" variant="primary" className="w-full" leftIcon={<Play className="h-3.5 w-3.5" />}>
                    Practice
                  </Button>
                </Link>
                <Link to={resolvePlayRoute(test, 'EXAM')} className="flex-1">
                  <Button size="sm" variant="outline" className="w-full" leftIcon={<Eye className="h-3.5 w-3.5" />}>
                    Exam Mode
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function QuestionDrillsPage() {
  const { data, isLoading, isFetching } = useGetTestsQuery({ limit: 50 });
  const liveTests = data?.data || [];

  const drillCatalog: Array<{
    type: QuestionType;
    skill: 'READING' | 'LISTENING';
    desc: string;
  }> = [
    { type: 'MATCHING_HEADINGS', skill: 'READING', desc: 'Identify paragraph main ideas & avoid distractor headings.' },
    { type: 'TRUE_FALSE_NOT_GIVEN', skill: 'READING', desc: 'Distinguish explicit contradictions from unstated assumptions.' },
    { type: 'YES_NO_NOT_GIVEN', skill: 'READING', desc: 'Evaluate writer claims and attitudes accurately.' },
    { type: 'MULTIPLE_CHOICE', skill: 'READING', desc: 'Eliminate close distractors using paragraph evidence.' },
    { type: 'MULTIPLE_SELECTION', skill: 'READING', desc: 'Pick exact multiple valid answers within limit constraints.' },
    { type: 'MATCHING_INFORMATION', skill: 'READING', desc: 'Locate exact paragraph numbers containing specific facts.' },
    { type: 'MATCHING_FEATURES', skill: 'READING', desc: 'Connect named researchers or coordinators with statements.' },
    { type: 'MATCHING_SENTENCE_ENDINGS', skill: 'READING', desc: 'Complete split academic claims grammatically & logically.' },
    { type: 'SUMMARY_COMPLETION', skill: 'READING', desc: 'Adhere strictly to NO MORE THAN TWO WORDS grammar constraints.' },
    { type: 'SENTENCE_COMPLETION', skill: 'READING', desc: 'Extract verbatim words fitting grammar slots.' },
    { type: 'NOTE_COMPLETION', skill: 'READING', desc: 'Fill concise study notes directly from source passages.' },
    { type: 'TABLE_COMPLETION', skill: 'READING', desc: 'Populate comparative columns and numeric thresholds.' },
    { type: 'FLOW_CHART_COMPLETION', skill: 'READING', desc: 'Follow technical sequence stages and causal steps.' },
    { type: 'DIAGRAM_LABEL_COMPLETION', skill: 'READING', desc: 'Label mechanical or natural stages precisely.' },
    { type: 'SHORT_ANSWER', skill: 'READING', desc: 'Write factual short answers within strict word limits.' },
    { type: 'LIST_SELECTION', skill: 'READING', desc: 'Select target details from structured option banks.' },
    { type: 'FORM_COMPLETION', skill: 'LISTENING', desc: 'Capture exact spellings, dates, postcodes, and currency.' },
    { type: 'MAP_DIAGRAM_LABELLING', skill: 'LISTENING', desc: 'Follow spatial prepositions and compass directions.' },
  ];

  const getQuestionCountForType = (qType: QuestionType): number => {
    let count = 0;
    for (const t of liveTests) {
      for (const s of t.sections) {
        for (const g of s.questionGroups) {
          count += g.questions.filter((q) => q.type === qType).length;
        }
      }
    }
    return count;
  };

  const resolveDrillTarget = (skill: 'READING' | 'LISTENING', qType: QuestionType) => {
    const matchedDrill = liveTests.find(
      (t) =>
        t.collectionType === 'QUESTION_DRILL' &&
        t.sections.some((s) => s.questionGroups.some((g) => g.questions.some((q) => q.type === qType)))
    );
    const matchedAny =
      matchedDrill ||
      liveTests.find((t) =>
        t.sections.some((s) => s.questionGroups.some((g) => g.questions.some((q) => q.type === qType)))
      ) ||
      liveTests.find((t) => t.skill === skill);

    const targetId =
      matchedAny?.id || (skill === 'LISTENING' ? DEMO_LISTENING_TEST.id : DEMO_READING_TEST.id);
    const resolvedSkill = matchedAny?.skill === 'LISTENING' ? 'listening' : skill === 'LISTENING' && !matchedAny ? 'listening' : 'reading';
    return `/app/${resolvedSkill}/${targetId}/practice?mode=DRILL&qtype=${qType}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Question-Type Drills</h1>
        <p className="text-sm text-slate-600">
          Target all 18 IELTS Reading &amp; Listening question formats individually to eliminate weak areas.
        </p>
      </div>

      {(isLoading || isFetching) && liveTests.length === 0 ? (
        <CardGridSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {drillCatalog.map((d) => {
            const liveCount = getQuestionCountForType(d.type);
            return (
              <Card key={d.type}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge tone="brand">{d.skill}</Badge>
                    <span className="text-xs font-mono text-slate-500">
                      {liveCount > 0 ? `${liveCount} live Qs` : 'Demo fixture'}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-slate-900">
                    {QUESTION_TYPE_LABELS[d.type]} Practice
                  </h2>
                  <p className="text-xs text-slate-600">{d.desc}</p>
                  <Link to={resolveDrillTarget(d.skill, d.type)} className="block pt-2">
                    <Button size="sm" variant="outline" className="w-full">
                      Launch Drill Session
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ExamSessionPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const mode = (params.get('mode') as TestMode) || 'PRACTICE';

  const { data, error, isLoading, isFetching, refetch } = useGetTestByIdQuery(id || '', { skip: !id });
  const [startAttempt, { data: attemptData }] = useStartAttemptMutation();
  const [saveProgress] = useSaveAttemptProgressMutation();
  const [submitAttempt, { isLoading: submitting }] = useSubmitAttemptMutation();

  const [previewSample, setPreviewSample] = useState(false);
  const [localResult, setLocalResult] = useState<TestAttemptResult | null>(null);

  useEffect(() => {
    if (data?.data?.id && !attemptData?.data?.id) {
      void startAttempt({
        testId: data.data.id,
        mode,
        track: data.data.track,
      });
    }
  }, [data?.data?.id, data?.data?.track, attemptData?.data?.id, mode, startAttempt]);

  const fallbackFixture = id?.includes('listening') ? DEMO_LISTENING_TEST : DEMO_READING_TEST;
  const activeTest = data?.data ?? (previewSample ? fallbackFixture : undefined);

  const handleSubmit = async ({
    answers,
    durationTakenSeconds,
  }: Parameters<Parameters<typeof ExamWorkspaceShell>[0]['onSubmit']>[0] extends never
    ? never
    : { answers: Record<string, { questionId: string; value: string | string[]; flagged?: boolean }>; durationTakenSeconds: number }) => {
    if (!activeTest) return;

    if (data?.data) {
      try {
        const attemptId =
          attemptData?.data?.id ||
          (await startAttempt({ testId: activeTest.id, mode, track: activeTest.track }).unwrap()).data
            ?.id;
        if (attemptId) {
          const res = await submitAttempt({ attemptId, answers, durationTakenSeconds }).unwrap();
          toast.success('Test submitted', res.message);
          if (res.data?.attemptId) {
            navigate(`/app/results/${res.data.attemptId}`);
            return;
          }
        }
      } catch (err) {
        toast.error('Submission failed', normalizeApiError(err).message);
      }
      return;
    }

    // Only when explicitly running in Sample Fixture Preview mode
    setLocalResult(computeLocalDemoEvaluation(activeTest, answers, durationTakenSeconds));
  };

  return (
    <div className="space-y-4">
      <EndpointStatusBanner
        endpoint={`GET /api/v1/tests/${id} · POST /api/v1/attempts/:id/submit`}
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      {(isLoading || isFetching) && !activeTest && <ExamWorkspaceSkeleton />}

      {localResult && (
        <Card className="border-mint-200 bg-mint-50/40">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <Badge tone="mint">Sample Fixture Graded Locally (Not Persisted)</Badge>
              <p className="text-base font-bold text-slate-900 mt-1">
                {localResult.correctCount}/{localResult.totalQuestions} correct · Est. Band{' '}
                {localResult.overallBand.toFixed(1)}
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={() => setLocalResult(null)}>
              Reset Preview
            </Button>
          </CardContent>
        </Card>
      )}

      {activeTest && (
        <ExamWorkspaceShell
          test={activeTest}
          mode={mode}
          isSubmitting={submitting}
          readOnly={Boolean(localResult)}
          showAnswers={Boolean(localResult)}
          onAutoSave={(payload) => {
            if (attemptData?.data?.id) {
              void saveProgress({ attemptId: attemptData.data.id, ...payload });
            }
          }}
          onSubmit={(payload) => void handleSubmit(payload)}
        />
      )}
    </div>
  );
}
