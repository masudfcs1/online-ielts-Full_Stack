import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  FileCheck2,
  Headphones,
  LayoutDashboard,
  Mic,
  PenTool,
  Wand2,
} from 'lucide-react';
import {
  DEMO_LISTENING_TEST,
  DEMO_READING_TEST,
  DEMO_SPEAKING_TOPICS,
  DEMO_WRITING_PROMPTS,
  SAMPLE_DASHBOARD_SUMMARY,
  SAMPLE_MOCK_RESULT,
  SAMPLE_SPEAKING_EVALUATION,
  SAMPLE_WRITING_EVALUATION,
  SAMPLE_WRITING_REWRITE,
} from '@/fixtures/publicDemoData';
import { Badge, Button, Card, CardContent, CardHeader } from '@/components/common';
import { ExamWorkspaceShell } from '@/components/exam/ExamWorkspaceShell';
import { RichTextEditor } from '@/components/forms/RichTextEditor';
import { AudioRecorder } from '@/components/exam/AudioRecorder';
import {
  BandTrendChart,
  SkillComparisonRadar,
  WeeklyActivityBarChart,
} from '@/components/charts/AnalyticsCharts';
import { computeLocalDemoEvaluation } from '@/utils/scoring';
import { OFFICIAL_AI_DISCLAIMER } from '@/constants/app';
import type { TestAttemptResult } from '@/types/ielts.types';
import { sanitizeHtml } from '@/utils/sanitize';

function DemoBanner({ title }: { title: string }) {
  return (
    <div className="rounded-xl border border-brand-200 bg-brand-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="brand">Public Demo Fixture</Badge>
        <span className="text-sm font-semibold text-slate-900">{title}</span>
      </div>
      <div className="flex items-center gap-2">
        <Link to="/demo">
          <Button size="sm" variant="outline" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
            All Demos
          </Button>
        </Link>
        <Link to="/register">
          <Button size="sm" variant="primary">
            Create Free Account
          </Button>
        </Link>
      </div>
    </div>
  );
}

export function DemoHubPage() {
  const demos = [
    {
      title: 'Reading Split-Screen Demo',
      desc: 'Test text highlighting, vocabulary glossary, TFNG, Matching Headings & Summary Completion.',
      to: '/demo/reading',
      icon: BookOpen,
    },
    {
      title: 'Listening Player & Questions Demo',
      desc: 'Interactive Web Speech audio track with form completion, MCQ & transcript review.',
      to: '/demo/listening',
      icon: Headphones,
    },
    {
      title: 'Writing Editor & AI Feedback Preview',
      desc: 'TipTap rich-text workspace, 4-criterion Band 7.5 breakdown & Band 8.5 side-by-side rewriter.',
      to: '/demo/writing',
      icon: PenTool,
    },
    {
      title: 'Speaking Studio & AI Evaluation Preview',
      desc: 'Live microphone waveform recorder across Parts 1, 2 & 3 with pronunciation feedback preview.',
      to: '/demo/speaking',
      icon: Mic,
    },
    {
      title: 'Full Mock Exam Interface Preview',
      desc: 'Multi-section computer-delivered exam navigation with countdown timer & review flags.',
      to: '/demo/mock-test',
      icon: FileCheck2,
    },
    {
      title: 'Sample Band Result & Diagnostics',
      desc: 'Inspect raw scores, skill breakdown, weak question types & personalized action plans.',
      to: '/demo/results',
      icon: BarChart3,
    },
    {
      title: 'Sample Student Dashboard Preview',
      desc: 'Interactive Recharts band trends, radar skill profile, weekly minutes & streak preview.',
      to: '/demo/dashboard',
      icon: LayoutDashboard,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="max-w-2xl space-y-2">
        <Badge tone="mint">No Account Required</Badge>
        <h1 className="text-3xl font-extrabold text-slate-900">
          Explore Interactive IELTS Platform Demonstrations
        </h1>
        <p className="text-slate-600 text-sm sm:text-base">
          Try our authentic computer-delivered exam workspace, microphone studio, rich-text editor,
          and sample result dashboards using clearly labeled public sample fixtures.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {demos.map((d) => {
          const Icon = d.icon;
          return (
            <Card key={d.to} className="flex flex-col justify-between">
              <CardContent className="p-5 space-y-3">
                <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-base font-bold text-slate-900">{d.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{d.desc}</p>
              </CardContent>
              <div className="p-5 pt-0">
                <Link to={d.to}>
                  <Button variant="outline" className="w-full">
                    Launch Interactive Demo
                  </Button>
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function DemoReadingPage() {
  const [result, setResult] = useState<TestAttemptResult | null>(null);
  const resultsMap = useMemo(
    () =>
      result
        ? Object.fromEntries(result.questionResults.map((item) => [item.questionId, item]))
        : undefined,
    [result]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
      <DemoBanner title="Academic Reading Interactive Sample (Passage + Questions + Explanations)" />
      {result && <DemoScoreCard result={result} onReset={() => setResult(null)} />}
      <ExamWorkspaceShell
        test={DEMO_READING_TEST}
        mode="DEMO"
        readOnly={Boolean(result)}
        showAnswers={Boolean(result)}
        resultsByQuestionId={resultsMap}
        onSubmit={({ answers, durationTakenSeconds }) => {
          setResult(computeLocalDemoEvaluation(DEMO_READING_TEST, answers, durationTakenSeconds));
        }}
      />
    </div>
  );
}

export function DemoListeningPage() {
  const [result, setResult] = useState<TestAttemptResult | null>(null);
  const resultsMap = useMemo(
    () =>
      result
        ? Object.fromEntries(result.questionResults.map((item) => [item.questionId, item]))
        : undefined,
    [result]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
      <DemoBanner title="Listening Interactive Sample (Web Speech Audio + Form Completion & MCQ)" />
      {result && <DemoScoreCard result={result} onReset={() => setResult(null)} />}
      <ExamWorkspaceShell
        test={DEMO_LISTENING_TEST}
        mode="DEMO"
        readOnly={Boolean(result)}
        showAnswers={Boolean(result)}
        resultsByQuestionId={resultsMap}
        onSubmit={({ answers, durationTakenSeconds }) => {
          setResult(computeLocalDemoEvaluation(DEMO_LISTENING_TEST, answers, durationTakenSeconds));
        }}
      />
    </div>
  );
}

export function DemoWritingPage() {
  const [activePromptIdx, setActivePromptIdx] = useState(0);
  const [html, setHtml] = useState(
    '<p>Many cities build big roads for cars instead of buses and trains. I think governments should spend more money on public transport because cars make a lot of traffic jams and pollution.</p>'
  );
  const [showSampleEval, setShowSampleEval] = useState(true);
  const [showModel, setShowModel] = useState(false);

  const prompt = DEMO_WRITING_PROMPTS[activePromptIdx];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
      <DemoBanner title="Writing Task 1 & Task 2 + Sample AI Evaluation & Side-by-Side Rewriter Preview" />

      <div className="flex flex-wrap gap-2">
        {DEMO_WRITING_PROMPTS.map((item, idx) => (
          <Button
            key={item.id}
            size="sm"
            variant={idx === activePromptIdx ? 'primary' : 'outline'}
            onClick={() => setActivePromptIdx(idx)}
          >
            {item.taskType.replace(/_/g, ' ')} ({item.track === 'GENERAL_TRAINING' ? 'GT' : 'Academic'})
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900">{prompt.title}</h2>
                <Badge tone="brand">Min {prompt.minWords} words</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-700 leading-relaxed">
              <p>{prompt.prompt}</p>
              {prompt.modelAnswers && prompt.modelAnswers.length > 0 && (
                <div>
                  <Button size="sm" variant="outline" onClick={() => setShowModel((p) => !p)}>
                    {showModel ? 'Hide Band 8.5 Model Answer' : 'View Band 8.5 Model Answer'}
                  </Button>
                  {showModel && (
                    <div
                      className="mt-3 rounded-lg border border-mint-200 bg-mint-50/40 p-4 prose prose-sm max-w-none"
                      dangerouslySetInnerHTML={{
                        __html: sanitizeHtml(prompt.modelAnswers[0].contentHtml),
                      }}
                    />
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <RichTextEditor
            value={html}
            minWords={prompt.minWords}
            onChange={(nextHtml) => setHtml(nextHtml)}
          />
        </div>

        <div className="lg:col-span-6 space-y-4">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Sample AI 4-Criterion Evaluation Preview
              </h3>
              <Button size="sm" variant="outline" onClick={() => setShowSampleEval((p) => !p)}>
                {showSampleEval ? 'Hide Evaluation' : 'Show Evaluation'}
              </Button>
            </CardHeader>
            {showSampleEval && (
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between rounded-lg bg-slate-900 text-white p-3.5">
                  <span className="text-xs font-medium">Illustrative Sample Estimate</span>
                  <span className="font-mono text-xl font-bold text-mint-400">
                    Band {SAMPLE_WRITING_EVALUATION.overallEstimatedBand}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SAMPLE_WRITING_EVALUATION.criteria.map((c) => (
                    <div key={c.criterion} className="rounded-lg border border-slate-200 p-3">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>{c.label}</span>
                        <span className="font-mono text-brand-700">{c.band.toFixed(1)}</span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-600">{c.summary}</p>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500">{OFFICIAL_AI_DISCLAIMER}</p>
              </CardContent>
            )}
          </Card>

          <Card>
            <CardHeader className="flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-brand-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Sample Side-by-Side AI Rewriter Comparison (Band 5.5 → 8.5)
              </h3>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-red-200 bg-red-50/40 p-3 space-y-1">
                <p className="font-semibold text-red-800">Original (Est. 5.5)</p>
                <p className="text-slate-700 leading-relaxed">{SAMPLE_WRITING_REWRITE.originalText}</p>
              </div>
              <div className="rounded-lg border border-mint-200 bg-mint-50/40 p-3 space-y-1">
                <p className="font-semibold text-mint-800">Rewritten (Est. 8.5)</p>
                <p className="text-slate-800 leading-relaxed">{SAMPLE_WRITING_REWRITE.rewrittenText}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export function DemoSpeakingPage() {
  const topic = DEMO_SPEAKING_TOPICS[0];
  const [partIdx, setPartIdx] = useState(0);
  const [showSample, setShowSample] = useState(false);
  const part = topic.parts[partIdx];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
      <DemoBanner title="Speaking Studio Interactive Sample (Parts 1–3 + Live Microphone Waveform)" />

      <div className="flex flex-wrap gap-2">
        {topic.parts.map((p, idx) => (
          <Button
            key={p.part}
            size="sm"
            variant={idx === partIdx ? 'primary' : 'outline'}
            onClick={() => setPartIdx(idx)}
          >
            {p.title}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 space-y-4">
          <Card>
            <CardHeader>
              <Badge tone="brand">{part.topic}</Badge>
              <h2 className="mt-2 text-base font-bold text-slate-900">{part.title}</h2>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-700">
              {part.questions.map((q, i) => (
                <p key={i} className="font-medium text-slate-900">
                  {i + 1}. {q}
                </p>
              ))}
              {part.cueCardBullets && (
                <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600 bg-amber-50/70 border border-amber-200 rounded-lg p-3">
                  {part.cueCardBullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              {part.sampleAnswer && (
                <div>
                  <Button size="sm" variant="outline" onClick={() => setShowSample((s) => !s)}>
                    {showSample ? 'Hide Sample Band 8.5 Answer' : 'View Sample Band 8.5 Answer'}
                  </Button>
                  {showSample && (
                    <div className="mt-2.5 rounded-lg border border-mint-200 bg-mint-50/40 p-3 text-xs text-slate-800 space-y-1.5">
                      <p>{part.sampleAnswer}</p>
                      {part.keyVocabulary && part.keyVocabulary.length > 0 && (
                        <p className="text-[11px] font-semibold text-mint-800">
                          Key Vocabulary: {part.keyVocabulary.join(' · ')}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <AudioRecorder maxSeconds={part.speakTimeSeconds} />
        </div>

        <div className="lg:col-span-6">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Sample AI Speaking Evaluation Preview
              </h3>
              <Badge tone="mint">Est. Band {SAMPLE_SPEAKING_EVALUATION.overallEstimatedBand}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {SAMPLE_SPEAKING_EVALUATION.criteria.map((c) => (
                <div key={c.label} className="rounded-lg border border-slate-200 p-3 text-xs space-y-1">
                  <div className="flex justify-between font-semibold text-slate-900">
                    <span>{c.label}</span>
                    <span className="font-mono text-brand-700">{c.band.toFixed(1)}</span>
                  </div>
                  <p className="text-slate-600">{c.feedback}</p>
                </div>
              ))}
              <p className="text-[11px] text-slate-500">{OFFICIAL_AI_DISCLAIMER}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export function DemoMockTestPage() {
  const combinedMock = {
    ...DEMO_READING_TEST,
    id: 'demo-mock-combined',
    title: 'Full Mock Exam Interface Preview (Listening + Reading Sections)',
    skill: 'FULL_MOCK' as const,
    sections: [...DEMO_LISTENING_TEST.sections, ...DEMO_READING_TEST.sections],
    totalQuestions: DEMO_LISTENING_TEST.totalQuestions + DEMO_READING_TEST.totalQuestions,
    durationMinutes: 45,
  };
  const [result, setResult] = useState<TestAttemptResult | null>(null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
      <DemoBanner title="Full Mock Test Multi-Section Interface Preview" />
      {result && <DemoScoreCard result={result} onReset={() => setResult(null)} />}
      <ExamWorkspaceShell
        test={combinedMock}
        mode="DEMO"
        readOnly={Boolean(result)}
        showAnswers={Boolean(result)}
        onSubmit={({ answers, durationTakenSeconds }) => {
          setResult(computeLocalDemoEvaluation(combinedMock, answers, durationTakenSeconds));
        }}
      />
    </div>
  );
}

export function DemoResultsPage() {
  const r = SAMPLE_MOCK_RESULT;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
      <DemoBanner title="Sample Mock Exam Result & Skill Diagnostics Preview" />
      <Card>
        <CardContent className="p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge tone="brand">{r.track}</Badge>
            <h1 className="text-2xl font-extrabold text-slate-900 mt-1">{r.testTitle}</h1>
            <p className="text-xs text-slate-500 mt-1">
              Raw Score: {r.rawScore}/{r.totalQuestions} · Strongest: {r.strongestSkill} · Focus: {r.weakestSkill}
            </p>
          </div>
          <div className="text-center rounded-2xl bg-slate-900 text-white px-6 py-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Overall Est. Band</p>
            <p className="text-3xl font-extrabold font-mono text-mint-400">{r.overallBand.toFixed(1)}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {r.skillBreakdown.map((s) => (
          <Card key={s.skill}>
            <CardContent className="p-4 space-y-1">
              <p className="text-xs font-semibold text-slate-500">{s.skill}</p>
              <p className="text-2xl font-extrabold font-mono text-slate-900">{s.estimatedBand.toFixed(1)}</p>
              {s.rawScore !== undefined && (
                <p className="text-xs text-slate-500">
                  {s.rawScore}/{s.maxRawScore} ({s.accuracyPercent}%)
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-bold text-slate-900">Actionable Recommendations</h2>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-slate-700">
          {r.recommendations.map((rec) => (
            <div key={rec} className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" />
              <span>{rec}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function DemoDashboardPage() {
  const s = SAMPLE_DASHBOARD_SUMMARY;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
      <DemoBanner title="Sample Student Dashboard & Analytics Preview" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Estimated Band', value: s.currentEstimatedBand.toFixed(1) },
          { label: 'Target Band', value: s.targetBand.toFixed(1) },
          { label: 'Study Streak', value: `${s.streakDays} days` },
          { label: 'Total XP', value: `${s.xpTotal.toLocaleString()} XP` },
        ].map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">{kpi.label}</p>
              <p className="text-2xl font-extrabold font-mono text-slate-900 mt-1">{kpi.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader><h3 className="text-sm font-bold text-slate-900">Band Trajectory</h3></CardHeader>
          <CardContent><BandTrendChart data={s.bandHistory} /></CardContent>
        </Card>
        <Card>
          <CardHeader><h3 className="text-sm font-bold text-slate-900">4-Skill Balance</h3></CardHeader>
          <CardContent><SkillComparisonRadar skillBands={s.skillBands} /></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><h3 className="text-sm font-bold text-slate-900">Weekly Minutes Logged</h3></CardHeader>
        <CardContent><WeeklyActivityBarChart data={s.weeklyActivity} /></CardContent>
      </Card>
    </div>
  );
}

function DemoScoreCard({ result, onReset }: { result: TestAttemptResult; onReset: () => void }) {
  return (
    <Card className="border-mint-200 bg-mint-50/40">
      <CardContent className="p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Badge tone="mint">Demo Graded Locally</Badge>
          <p className="text-base font-bold text-slate-900">
            Score: {result.correctCount}/{result.totalQuestions} correct · Estimated Band{' '}
            {result.overallBand.toFixed(1)}
          </p>
          <p className="text-xs text-slate-600">
            Correct answers and paragraph explanations are now unlocked below.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={onReset}>
          Reset Demo Attempt
        </Button>
      </CardContent>
    </Card>
  );
}
