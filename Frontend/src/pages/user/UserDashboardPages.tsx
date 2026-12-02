import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Award, Clock, Flame, Target, TrendingUp } from 'lucide-react';
import { useGetUserAnalyticsQuery, useGetUserDashboardQuery } from '@/services/api/dashboardApi';
import { useGetMyResultsQuery, useGetResultByAttemptIdQuery } from '@/services/api/testsApi';
import { SAMPLE_DASHBOARD_SUMMARY, SAMPLE_MOCK_RESULT } from '@/fixtures/publicDemoData';
import {
  AnalyticsSkeleton,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  DashboardSkeleton,
  EndpointStatusBanner,
} from '@/components/common';
import { Progress } from '@/components/ui/progress';
import {
  BandTrendChart,
  SkillComparisonRadar,
  WeeklyActivityBarChart,
} from '@/components/charts/AnalyticsCharts';
import { DataTable, type DataTableColumn } from '@/components/tables/DataTable';
import type { TestAttemptResult } from '@/types/ielts.types';
import { formatDurationClock } from '@/utils/format';

export function UserOverviewPage() {
  const [previewSample, setPreviewSample] = useState(false);
  const { data, error, isLoading, isFetching, refetch } = useGetUserDashboardQuery();
  const summary = data?.data ?? (previewSample ? SAMPLE_DASHBOARD_SUMMARY : undefined);
  const showSkeleton = (isLoading || isFetching) && !summary;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Student Overview</h1>
          <p className="text-sm text-slate-600">
            Track your estimated IELTS band, study streak, XP progress, and recommended drills.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/app/mock-tests">
            <Button variant="outline">Full Mock Tests</Button>
          </Link>
          <Link to="/app/practice-tests">
            <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Start Practice
            </Button>
          </Link>
        </div>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/dashboard/overview"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
        contractSummary="Returns UserDashboardSummary with estimated band, streaks, XP, bandHistory, weeklyActivity, and recommendedPractice."
      />

      {showSkeleton ? (
        <DashboardSkeleton />
      ) : summary ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Estimated Band', value: summary.currentEstimatedBand.toFixed(1), icon: TrendingUp },
              { label: 'Target Band', value: summary.targetBand.toFixed(1), icon: Target },
              { label: 'Tests Completed', value: String(summary.testsCompleted), icon: Award },
              { label: 'Practice Hours', value: `${summary.practiceHours}h`, icon: Clock },
              { label: 'Study Streak', value: `${summary.streakDays}d`, icon: Flame },
              { label: 'Weekly XP', value: `${summary.weeklyXp} XP`, icon: Award },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <Card key={kpi.label}>
                  <CardContent className="p-4 space-y-1">
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="text-xs font-medium text-slate-500">{kpi.label}</span>
                      <Icon className="h-4 w-4 text-brand-600" />
                    </div>
                    <p className="text-2xl font-extrabold font-mono text-slate-900">{kpi.value}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-7">
              <CardHeader className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">Overall &amp; Skill Band Trend</h2>
                <Badge tone="brand">{summary.leagueName}</Badge>
              </CardHeader>
              <CardContent>
                <BandTrendChart data={summary.bandHistory} />
              </CardContent>
            </Card>
            <Card className="lg:col-span-5">
              <CardHeader>
                <h2 className="text-sm font-bold text-slate-900">4-Skill Balance Radar</h2>
              </CardHeader>
              <CardContent>
                <SkillComparisonRadar skillBands={summary.skillBands} />
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-7">
              <CardHeader>
                <h2 className="text-sm font-bold text-slate-900">Weekly Study Activity (Minutes)</h2>
              </CardHeader>
              <CardContent>
                <WeeklyActivityBarChart data={summary.weeklyActivity} />
              </CardContent>
            </Card>
            <Card className="lg:col-span-5">
              <CardHeader>
                <h2 className="text-sm font-bold text-slate-900">Recommended Next Practice</h2>
              </CardHeader>
              <CardContent className="space-y-3">
                {summary.recommendedPractice.map((rec) => (
                  <Link
                    key={rec.title}
                    to={rec.route}
                    className="block rounded-xl border border-slate-200 p-3.5 hover:border-brand-400 hover:bg-brand-50/30 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">{rec.title}</p>
                      <Badge tone="neutral">{rec.estimatedMinutes}m</Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{rec.reason}</p>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-5">
              <CardHeader className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">Weekly XP Goal</h2>
                <Badge tone="brand">{summary.weeklyGoalPercent}% achieved</Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-baseline justify-between text-xs text-slate-600">
                  <span>Earned this week: <strong className="font-mono text-slate-900">{summary.weeklyXp} XP</strong></span>
                  <span>Total: <strong className="font-mono text-slate-900">{summary.xpTotal} XP</strong></span>
                </div>
                <Progress value={Math.min(100, summary.weeklyGoalPercent)} className="h-2.5" />
                <p className="text-xs text-slate-500">
                  Complete daily practice drills or Writing/Speaking feedback rounds to stay in {summary.leagueName}.
                </p>
              </CardContent>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">Weak Question Type Diagnostics</h2>
                <Link to="/app/drills">
                  <Button size="sm" variant="ghost">Open All Drills</Button>
                </Link>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {summary.weakQuestionTypes.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Complete timed Reading or Listening tests to detect weak question formats automatically.
                  </p>
                ) : (
                  summary.weakQuestionTypes.slice(0, 4).map((weak) => (
                    <div key={weak.type} className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 p-2.5">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="truncate">{weak.type.replace(/_/g, ' ')}</span>
                          <span className="font-mono text-slate-600">
                            {weak.accuracyPercent}% ({weak.attempts} Qs)
                          </span>
                        </div>
                        <Progress value={weak.accuracyPercent} className="h-1.5" />
                      </div>
                      <Link to="/app/drills">
                        <Button size="sm" variant="outline">Drill</Button>
                      </Link>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </>
      ) : (
        <Card>
          <CardContent className="p-8 text-center space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              Your Personalized Dashboard Awaits Server Telemetry
            </h2>
            <p className="text-xs text-slate-600 max-w-lg mx-auto">
              Once the backend implements <code className="font-mono">/api/v1/dashboard/overview</code>{' '}
              and you complete practice tests, your real band scores, streaks, and weak question
              diagnostics will render here automatically. You can also click{' '}
              <strong>Preview Sample Fixture</strong> above to inspect the full chart layout.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function UserAnalyticsPage() {
  const [range, setRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');
  const [track, setTrack] = useState<'ACADEMIC' | 'GENERAL_TRAINING'>('ACADEMIC');
  const [previewSample, setPreviewSample] = useState(false);

  const { data, error, isLoading, isFetching, refetch } = useGetUserAnalyticsQuery({ range, track });
  const analytics = data?.data ?? (previewSample ? SAMPLE_DASHBOARD_SUMMARY : undefined);
  const showSkeleton = (isLoading || isFetching) && !analytics;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Progress Analytics</h1>
          <p className="text-sm text-slate-600">
            Deep performance breakdown across skills, question types, and study consistency.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['7d', '30d', '90d', 'all'] as const).map((r) => (
            <Button
              key={r}
              size="sm"
              variant={range === r ? 'primary' : 'outline'}
              onClick={() => setRange(r)}
            >
              {r.toUpperCase()}
            </Button>
          ))}
          <Button
            size="sm"
            variant={track === 'ACADEMIC' ? 'secondary' : 'outline'}
            onClick={() => setTrack(track === 'ACADEMIC' ? 'GENERAL_TRAINING' : 'ACADEMIC')}
          >
            {track === 'ACADEMIC' ? 'Academic' : 'General Training'}
          </Button>
        </div>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/analytics/me"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      {showSkeleton ? (
        <AnalyticsSkeleton />
      ) : (
        analytics && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-slate-500">Current Band</p>
                  <p className="text-2xl font-extrabold font-mono text-slate-900">
                    {analytics.currentEstimatedBand.toFixed(1)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-slate-500">Gap to Target ({analytics.targetBand.toFixed(1)})</p>
                  <p className="text-2xl font-extrabold font-mono text-brand-700">
                    {Math.max(0, analytics.targetBand - analytics.currentEstimatedBand).toFixed(1)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-slate-500">Practice Logged</p>
                  <p className="text-2xl font-extrabold font-mono text-slate-900">
                    {analytics.practiceHours}h
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-slate-500">Completed Assessments</p>
                  <p className="text-2xl font-extrabold font-mono text-slate-900">
                    {analytics.testsCompleted}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader><h2 className="text-sm font-bold text-slate-900">Skill Score History</h2></CardHeader>
                <CardContent><BandTrendChart data={analytics.bandHistory} /></CardContent>
              </Card>
              <Card>
                <CardHeader className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900">Weak Question Types</h2>
                  <Link to="/app/drills">
                    <Button size="sm" variant="ghost">Drill Weak Areas</Button>
                  </Link>
                </CardHeader>
                <CardContent className="space-y-3">
                  {analytics.weakQuestionTypes.map((item) => (
                    <div key={item.type} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>{item.type.replace(/_/g, ' ')}</span>
                        <span className="font-mono">{item.accuracyPercent}% ({item.attempts} Qs)</span>
                      </div>
                      <Progress value={item.accuracyPercent} className="h-2" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        )
      )}
    </div>
  );
}

export function UserResultsPage() {
  const { attemptId } = useParams();
  const [previewSample, setPreviewSample] = useState(false);
  const { data: listData, error: listError, isLoading, isFetching, refetch } = useGetMyResultsQuery();
  const {
    data: detailData,
    isLoading: loadingDetail,
    isFetching: fetchingDetail,
  } = useGetResultByAttemptIdQuery(attemptId || '', { skip: !attemptId });

  const results = listData?.data ?? (previewSample ? [SAMPLE_MOCK_RESULT] : []);
  const activeResult =
    detailData?.data ??
    (attemptId && previewSample ? SAMPLE_MOCK_RESULT : undefined);

  const columns: DataTableColumn<TestAttemptResult>[] = [
    {
      key: 'testTitle',
      header: 'Assessment',
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.testTitle}</p>
          <p className="text-xs text-slate-500">
            {r.skill} · {r.track} · {r.mode}
          </p>
        </div>
      ),
    },
    {
      key: 'overallBand',
      header: 'Est. Band',
      render: (r) => <Badge tone="brand">{r.overallBand.toFixed(1)}</Badge>,
    },
    {
      key: 'rawScore',
      header: 'Raw Score',
      render: (r) => (
        <span className="font-mono text-xs">
          {r.correctCount}/{r.totalQuestions}
        </span>
      ),
    },
    {
      key: 'durationTakenSeconds',
      header: 'Duration',
      render: (r) => <span className="font-mono text-xs">{formatDurationClock(r.durationTakenSeconds)}</span>,
    },
    {
      key: 'action',
      header: 'Details',
      render: (r) => (
        <Link to={`/app/results/${r.attemptId}`}>
          <Button size="sm" variant="outline">Review Report</Button>
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Test Results</h1>
        <p className="text-sm text-slate-600">
          Review previous submissions, section breakdowns, raw scores, and answer explanations.
        </p>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/results"
        isLiveConnected={Boolean(listData?.data)}
        error={listError}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      {(loadingDetail || fetchingDetail) && !activeResult ? (
        <AnalyticsSkeleton />
      ) : activeResult ? (
        <Card className="border-brand-200 bg-brand-50/30">
          <CardHeader className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <Badge tone="brand">Attempt Report</Badge>
              <h2 className="text-lg font-bold text-slate-900 mt-1">{activeResult.testTitle}</h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {activeResult.correctCount}/{activeResult.totalQuestions} correct (
                {Math.round((activeResult.correctCount / Math.max(1, activeResult.totalQuestions)) * 100)}
                % accuracy) · +{activeResult.xpEarned} XP
                {activeResult.strongestSkill ? ` · Strongest: ${activeResult.strongestSkill}` : ''}
                {activeResult.weakestSkill ? ` · Focus Next: ${activeResult.weakestSkill}` : ''}
              </p>
            </div>
            <span className="font-mono text-2xl font-extrabold text-brand-700">
              Band {activeResult.overallBand.toFixed(1)}
            </span>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {activeResult.skillBreakdown.map((sk) => (
                <div key={sk.skill} className="rounded-lg bg-white border border-slate-200 p-3">
                  <p className="text-xs text-slate-500">{sk.skill}</p>
                  <p className="text-xl font-mono font-bold text-slate-900">{sk.estimatedBand.toFixed(1)}</p>
                </div>
              ))}
            </div>
            {activeResult.questionResults && activeResult.questionResults.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-brand-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Question-by-Question Review &amp; Explanations
                </h3>
                {activeResult.questionResults.map((qr) => (
                  <div key={qr.questionId} className="rounded-lg bg-white border border-slate-200 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        Q{qr.questionNumber}: {qr.prompt}
                      </span>
                      <Badge tone={qr.isCorrect ? 'mint' : 'red'}>
                        {qr.isCorrect ? 'Correct' : 'Incorrect'}
                      </Badge>
                    </div>
                    <p className="text-slate-600">
                      Your answer:{' '}
                      <strong className="font-mono">
                        {Array.isArray(qr.userAnswer) ? qr.userAnswer.join(', ') : qr.userAnswer || '—'}
                      </strong>{' '}
                      · Accepted:{' '}
                      <strong className="font-mono text-mint-700">{qr.correctAnswers.join(' / ')}</strong>
                    </p>
                    <p className="text-slate-500">{qr.explanation}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : null}

      <DataTable
        data={results}
        columns={columns}
        rowKey={(r) => r.attemptId}
        isLoading={isLoading || isFetching}
        emptyTitle="No submitted results yet"
        emptyDescription="Complete a Practice Test, Reading, Listening, or Mock Exam to generate detailed results."
      />
    </div>
  );
}
