import { useState } from 'react';
import { Clock, Send, Sparkles, Wand2 } from 'lucide-react';
import {
  useGetWritingPromptsQuery,
  useGetWritingSubmissionsQuery,
  useRewriteEssayWithAiMutation,
  useSaveWritingDraftMutation,
  useSubmitWritingForEvaluationMutation,
} from '@/services/api/writingApi';
import {
  useAiExaminerTurnMutation,
  useGetSpeakingAttemptsQuery,
  useGetSpeakingTopicsQuery,
  useSubmitSpeakingRecordingMutation,
} from '@/services/api/speakingApi';
import {
  DEMO_SPEAKING_TOPICS,
  DEMO_WRITING_PROMPTS,
  SAMPLE_SPEAKING_EVALUATION,
  SAMPLE_WRITING_EVALUATION,
  SAMPLE_WRITING_REWRITE,
} from '@/fixtures/publicDemoData';
import { OFFICIAL_AI_DISCLAIMER } from '@/constants/app';
import type { IeltsTrack, WritingEvaluationResult, WritingRewriteResponse } from '@/types/ielts.types';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  EndpointStatusBanner,
  ListRowsSkeleton,
  SplitStudioSkeleton,
} from '@/components/common';
import { RichTextEditor } from '@/components/forms/RichTextEditor';
import { AudioRecorder } from '@/components/exam/AudioRecorder';
import { Input, NativeSelect, NativeSelectOption, Textarea } from '@/components/ui';
import { useCountdown } from '@/hooks/useCountdown';
import { formatDurationClock } from '@/utils/format';
import { normalizeApiError } from '@/utils/apiError';
import { useToast } from '@/hooks/useToast';
import { sanitizeHtml } from '@/utils/sanitize';

export function UserWritingPage() {
  const toast = useToast();
  const [track, setTrack] = useState<IeltsTrack>('ACADEMIC');
  const [previewSample, setPreviewSample] = useState(false);

  const {
    data: promptsData,
    error: promptsError,
    isLoading: loadingPrompts,
    isFetching: fetchingPrompts,
    refetch,
  } = useGetWritingPromptsQuery({ track });
  const {
    data: submissionsData,
    isLoading: loadingSubmissions,
    isFetching: fetchingSubmissions,
  } = useGetWritingSubmissionsQuery();
  const [saveDraft, { isLoading: savingDraft }] = useSaveWritingDraftMutation();
  const [submitEval, { isLoading: evaluating, error: evalError }] =
    useSubmitWritingForEvaluationMutation();

  const prompts = promptsData?.data ?? (previewSample ? DEMO_WRITING_PROMPTS : []);
  const [selectedPromptId, setSelectedPromptId] = useState<string>('');
  const activePrompt =
    prompts.find((p) => p.id === selectedPromptId) ?? prompts[0];

  const [html, setHtml] = useState('');
  const [plainText, setPlainText] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [showModel, setShowModel] = useState(false);
  const [evaluation, setEvaluation] = useState<WritingEvaluationResult | null>(null);

  const { secondsLeft, elapsedSeconds, isRunning, start, pause, reset } = useCountdown({
    initialSeconds: (activePrompt?.recommendedMinutes ?? 40) * 60,
    autoStart: false,
  });

  const handleSaveDraft = async () => {
    if (!activePrompt) return;
    try {
      const res = await saveDraft({
        promptId: activePrompt.id,
        contentHtml: html,
        plainText,
        wordCount,
        durationSeconds: elapsedSeconds,
      }).unwrap();
      toast.success('Draft saved', res.message);
    } catch (err) {
      toast.error('Draft save requires backend endpoint', normalizeApiError(err).message);
    }
  };

  const handleEvaluate = async () => {
    if (!activePrompt) return;
    try {
      const res = await submitEval({
        promptId: activePrompt.id,
        contentHtml: html,
        plainText,
        wordCount,
        durationSeconds: elapsedSeconds,
        requestAiEvaluation: true,
      }).unwrap();
      if (res.data?.evaluation) setEvaluation(res.data.evaluation);
      toast.success('Writing submitted for AI evaluation', res.message);
    } catch (err) {
      toast.error('AI Evaluation endpoint unavailable', normalizeApiError(err).message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">IELTS Writing Workspace</h1>
          <p className="text-sm text-slate-600">
            Academic &amp; General Training Task 1 and Task 2 rich-text studio with 4-criterion AI evaluation.
          </p>
        </div>
        <div className="flex gap-2">
          {(['ACADEMIC', 'GENERAL_TRAINING'] as const).map((t) => (
            <Button
              key={t}
              size="sm"
              variant={track === t ? 'primary' : 'outline'}
              onClick={() => setTrack(t)}
            >
              {t === 'ACADEMIC' ? 'Academic' : 'General Training'}
            </Button>
          ))}
        </div>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/writing/prompts · POST /api/v1/writing/evaluate"
        isLiveConnected={Boolean(promptsData?.data)}
        error={promptsError || evalError}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => {
          setPreviewSample((p) => !p);
          setEvaluation((prev) => prev || SAMPLE_WRITING_EVALUATION);
        }}
      />

      {(loadingPrompts || fetchingPrompts) && prompts.length === 0 ? (
        <SplitStudioSkeleton />
      ) : prompts.length > 0 && activePrompt ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {prompts.map((p) => (
                <Button
                  key={p.id}
                  size="sm"
                  variant={p.id === activePrompt.id ? 'secondary' : 'outline'}
                  onClick={() => {
                    setSelectedPromptId(p.id);
                    reset(p.recommendedMinutes * 60);
                  }}
                >
                  {p.taskType.replace(/_/g, ' ')}
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold px-3 py-1 rounded-lg bg-slate-900 text-white">
                <Clock className="h-3.5 w-3.5" /> {formatDurationClock(secondsLeft)}
              </span>
              <Button size="sm" variant="outline" onClick={isRunning ? pause : start}>
                {isRunning ? 'Pause Timer' : 'Start Timer'}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <Card>
                <CardHeader className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">{activePrompt.title}</h2>
                  <Badge tone="brand">Min {activePrompt.minWords} words</Badge>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-slate-700 leading-relaxed">
                  <p>{activePrompt.prompt}</p>
                  {activePrompt.modelAnswers && activePrompt.modelAnswers.length > 0 && (
                    <div>
                      <Button size="sm" variant="outline" onClick={() => setShowModel((p) => !p)}>
                        {showModel ? 'Hide Model Answer' : 'Compare with Model Answer'}
                      </Button>
                      {showModel && (
                        <div
                          className="mt-3 rounded-lg border border-mint-200 bg-mint-50/40 p-4 prose prose-sm max-w-none"
                          dangerouslySetInnerHTML={{
                            __html: sanitizeHtml(activePrompt.modelAnswers[0].contentHtml),
                          }}
                        />
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              <RichTextEditor
                value={html}
                minWords={activePrompt.minWords}
                onChange={(nextHtml, nextText, words) => {
                  setHtml(nextHtml);
                  setPlainText(nextText);
                  setWordCount(words);
                }}
              />

              <div className="flex flex-wrap gap-3">
                <Button variant="outline" isLoading={savingDraft} onClick={() => void handleSaveDraft()}>
                  Save Draft
                </Button>
                <Button
                  variant="primary"
                  isLoading={evaluating}
                  leftIcon={<Send className="h-4 w-4" />}
                  onClick={() => void handleEvaluate()}
                >
                  Submit for AI Band Evaluation
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              {evaluation && (
                <Card>
                  <CardHeader className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-brand-600" />
                      <h3 className="text-sm font-bold text-slate-900">
                        4-Criterion Evaluation {previewSample && !promptsData?.data ? '(Sample Preview)' : ''}
                      </h3>
                    </div>
                    <Badge tone="mint">Est. Band {evaluation.overallEstimatedBand}</Badge>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    {evaluation.criteria.map((c) => (
                      <div key={c.criterion} className="rounded-lg border border-slate-200 p-3 space-y-1">
                        <div className="flex justify-between font-semibold text-slate-900">
                          <span>{c.label}</span>
                          <span className="font-mono text-brand-700">{c.band.toFixed(1)}</span>
                        </div>
                        <p className="text-slate-600">{c.summary}</p>
                      </div>
                    ))}
                    <p className="text-[11px] text-slate-500">{OFFICIAL_AI_DISCLAIMER}</p>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    My Writing Submissions &amp; Saved Drafts
                  </h3>
                  {submissionsData?.data ? (
                    <Badge tone="neutral">{submissionsData.data.length} saved</Badge>
                  ) : null}
                </CardHeader>
                <CardContent className="text-xs text-slate-600">
                  {(loadingSubmissions || fetchingSubmissions) && !submissionsData?.data ? (
                    <ListRowsSkeleton rows={3} />
                  ) : submissionsData?.data?.length ? (
                    <ul className="space-y-2.5">
                      {submissionsData.data.map((sub) => (
                        <li
                          key={sub.id}
                          className="rounded-lg border border-slate-100 p-3 space-y-2"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-slate-900 truncate">
                                {sub.promptTitle}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {sub.taskType.replace(/_/g, ' ')} ·{' '}
                                {new Date(sub.updatedAt || sub.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <Badge tone={sub.status === 'EVALUATED' ? 'mint' : 'neutral'}>
                                {sub.status}
                              </Badge>
                              <Badge tone="brand">{sub.wordCount}w</Badge>
                              {sub.evaluation?.overallEstimatedBand ? (
                                <Badge tone="mint">
                                  Band {sub.evaluation.overallEstimatedBand.toFixed(1)}
                                </Badge>
                              ) : null}
                            </div>
                          </div>
                          {sub.plainText && (
                            <p className="text-[11px] text-slate-600 line-clamp-2">
                              {sub.plainText}
                            </p>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedPromptId(sub.promptId);
                              setHtml(sub.contentHtml || `<p>${sub.plainText}</p>`);
                              setPlainText(sub.plainText);
                              setWordCount(sub.wordCount);
                              if (sub.evaluation) setEvaluation(sub.evaluation);
                              toast.info('Loaded into Writing Studio');
                            }}
                          >
                            Load into Studio
                          </Button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>No backend submissions recorded yet.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

export function AiRewriterPage() {
  const toast = useToast();
  const [originalText, setOriginalText] = useState('');
  const [taskType, setTaskType] = useState<'TASK_1' | 'TASK_2'>('TASK_2');
  const [targetBand, setTargetBand] = useState(8.5);
  const [rewriteEssay, { isLoading, error }] = useRewriteEssayWithAiMutation();
  const [result, setResult] = useState<WritingRewriteResponse | null>(null);

  const handleRewrite = async () => {
    try {
      const res = await rewriteEssay({ originalText, taskType, targetBand }).unwrap();
      if (res.data) setResult(res.data);
      toast.success('Essay rewritten');
    } catch (err) {
      toast.error('AI Rewriter endpoint unavailable', normalizeApiError(err).message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">AI Writing Rewriter</h1>
        <p className="text-sm text-slate-600">
          Compare your draft side-by-side with a higher-band rewrite and inspect sentence-level upgrades.
        </p>
      </div>

      <EndpointStatusBanner
        endpoint="POST /api/v1/writing/rewrite"
        error={error}
        samplePreviewEnabled={result?.id === SAMPLE_WRITING_REWRITE.id}
        onToggleSamplePreview={() => {
          setOriginalText(SAMPLE_WRITING_REWRITE.originalText);
          setResult(SAMPLE_WRITING_REWRITE);
        }}
      />

      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-full sm:w-48">
              <NativeSelect
                value={taskType}
                onChange={(e) => setTaskType(e.target.value as 'TASK_1' | 'TASK_2')}
                aria-label="Writing Task Type"
                className="text-xs font-medium"
              >
                <NativeSelectOption value="TASK_2">Task 2 Essay</NativeSelectOption>
                <NativeSelectOption value="TASK_1">Task 1 Report / Letter</NativeSelectOption>
              </NativeSelect>
            </div>
            <div className="w-full sm:w-44">
              <NativeSelect
                value={targetBand}
                onChange={(e) => setTargetBand(Number(e.target.value))}
                aria-label="Target Band Score"
                className="text-xs font-medium"
              >
                {[7.0, 7.5, 8.0, 8.5, 9.0].map((b) => (
                  <NativeSelectOption key={b} value={b}>
                    Target Band {b.toFixed(1)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          </div>

          <Textarea
            rows={5}
            value={originalText}
            onChange={(e) => setOriginalText(e.target.value)}
            placeholder="Paste your IELTS essay paragraph or full answer here..."
            className="text-sm"
          />

          <Button
            isLoading={isLoading}
            disabled={!originalText.trim()}
            leftIcon={<Wand2 className="h-4 w-4" />}
            onClick={() => void handleRewrite()}
          >
            Generate Upgraded Rewrite
          </Button>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="border-red-200 bg-red-50/30">
              <CardHeader className="flex justify-between items-center">
                <span className="text-sm font-bold text-red-900">Original Essay</span>
                <Badge tone="red">Est. {result.originalEstimatedBand.toFixed(1)}</Badge>
              </CardHeader>
              <CardContent className="text-sm text-slate-700 leading-relaxed">
                {result.originalText}
              </CardContent>
            </Card>
            <Card className="border-mint-200 bg-mint-50/30">
              <CardHeader className="flex justify-between items-center">
                <span className="text-sm font-bold text-mint-900">AI Upgraded Version</span>
                <Badge tone="mint">Target {result.rewrittenEstimatedBand.toFixed(1)}</Badge>
              </CardHeader>
              <CardContent className="text-sm text-slate-900 leading-relaxed">
                {result.rewrittenText}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <h3 className="text-sm font-bold text-slate-900">Sentence-Level Improvements</h3>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {result.sentenceChanges.map((change, idx) => (
                <div key={idx} className="rounded-lg border border-slate-200 p-3 space-y-1">
                  <Badge tone="brand">{change.category}</Badge>
                  <p className="text-red-700 line-through">{change.original}</p>
                  <p className="text-mint-700 font-semibold">{change.rewritten}</p>
                  <p className="text-slate-600">{change.explanation}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export function UserSpeakingPage() {
  const toast = useToast();
  const [previewSample, setPreviewSample] = useState(false);
  const {
    data: topicsData,
    error,
    isLoading: loadingTopics,
    isFetching: fetchingTopics,
    refetch,
  } = useGetSpeakingTopicsQuery();
  const {
    data: attemptsData,
    isLoading: loadingAttempts,
    isFetching: fetchingAttempts,
  } = useGetSpeakingAttemptsQuery();
  const [submitRecording, { isLoading: submitting, error: submitError }] =
    useSubmitSpeakingRecordingMutation();
  const [aiExaminerTurn, { isLoading: askingExaminer }] = useAiExaminerTurnMutation();

  const topics = topicsData?.data ?? (previewSample ? DEMO_SPEAKING_TOPICS : []);
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [showSampleAnswer, setShowSampleAnswer] = useState(false);
  const activeTopic = topics.find((t) => t.id === selectedTopicId) ?? topics[0];
  const [partIdx, setPartIdx] = useState(0);
  const [captured, setCaptured] = useState<{ blob: Blob; durationSeconds: number; transcript: string } | null>(null);
  const [examinerTranscript, setExaminerTranscript] = useState('');
  const [examinerMessages, setExaminerMessages] = useState<Array<{ speaker: string; text: string }>>([]);

  const activePart = activeTopic?.parts[partIdx];

  const handleSubmitAudio = async () => {
    if (!activeTopic || !activePart || !captured) return;
    try {
      const res = await submitRecording({
        topicId: activeTopic.id,
        part: activePart.part,
        durationSeconds: captured.durationSeconds,
        audioBlob: captured.blob,
        transcript: captured.transcript,
      }).unwrap();
      toast.success('Speaking recording submitted', res.message);
    } catch (err) {
      toast.error('Speaking evaluation endpoint unavailable', normalizeApiError(err).message);
    }
  };

  const handleSendExaminerTurn = async () => {
    if (!examinerTranscript.trim() || !activePart) return;
    setExaminerMessages((prev) => [...prev, { speaker: 'Candidate', text: examinerTranscript }]);
    try {
      const res = await aiExaminerTurn({
        sessionId: 'spk-live-session',
        part: activePart.part,
        userTranscript: examinerTranscript,
      }).unwrap();
      if (res.data) {
        setExaminerMessages((prev) => [
          ...prev,
          { speaker: 'AI Examiner', text: `${res.data!.examinerReply} ${res.data!.followUpQuestion}` },
        ]);
      }
      setExaminerTranscript('');
    } catch (err) {
      toast.error('AI Examiner endpoint unavailable', normalizeApiError(err).message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">IELTS Speaking Studio</h1>
        <p className="text-sm text-slate-600">
          Practice Part 1, Part 2 Cue Cards, and Part 3 discussions with live waveform capture and AI examiner feedback.
        </p>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/speaking/topics · POST /api/v1/speaking/evaluate · POST /api/v1/speaking/ai-examiner/turn"
        isLiveConnected={Boolean(topicsData?.data)}
        error={error || submitError}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      {topics.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {topics.map((t) => (
            <Button
              key={t.id}
              size="sm"
              variant={t.id === activeTopic?.id ? 'secondary' : 'outline'}
              onClick={() => {
                setSelectedTopicId(t.id);
                setPartIdx(0);
              }}
            >
              {t.title}
            </Button>
          ))}
        </div>
      )}

      {(loadingTopics || fetchingTopics) && topics.length === 0 ? (
        <SplitStudioSkeleton />
      ) : activeTopic && activePart ? (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {activeTopic.parts.map((p, idx) => (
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <Card>
                <CardHeader>
                  <Badge tone="brand">{activePart.topic}</Badge>
                  <h2 className="mt-2 text-base font-bold text-slate-900">{activePart.title}</h2>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-slate-700">
                  {activePart.questions.map((q, i) => (
                    <p key={i} className="font-medium text-slate-900">
                      {i + 1}. {q}
                    </p>
                  ))}
                  {activePart.cueCardBullets && (
                    <ul className="list-disc pl-5 text-xs bg-amber-50 border border-amber-200 rounded-lg p-3 space-y-1">
                      {activePart.cueCardBullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                  {activePart.sampleAnswer && (
                    <div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setShowSampleAnswer((prev) => !prev)}
                      >
                        {showSampleAnswer
                          ? 'Hide Sample Band 8.5 Answer'
                          : 'View Sample Band 8.5 Answer'}
                      </Button>
                      {showSampleAnswer && (
                        <div className="mt-2.5 rounded-lg border border-mint-200 bg-mint-50/40 p-3 text-xs text-slate-800 space-y-1.5">
                          <p>{activePart.sampleAnswer}</p>
                          {activePart.keyVocabulary && activePart.keyVocabulary.length > 0 && (
                            <p className="text-[11px] font-semibold text-mint-800">
                              Key Vocabulary: {activePart.keyVocabulary.join(' · ')}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              <AudioRecorder
                maxSeconds={activePart.speakTimeSeconds}
                onRecordingComplete={(payload) => setCaptured(payload)}
              />

              <Button
                variant="primary"
                disabled={!captured}
                isLoading={submitting}
                leftIcon={<Send className="h-4 w-4" />}
                onClick={() => void handleSubmitAudio()}
              >
                Submit Recording for AI Evaluation
              </Button>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <Card>
                <CardHeader>
                  <h3 className="text-sm font-bold text-slate-900">AI Examiner Follow-Up Mode</h3>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="max-h-48 overflow-y-auto space-y-2 text-xs">
                    {examinerMessages.length === 0 ? (
                      <p className="text-slate-500">
                        Speak or type a response below to converse with the AI Examiner endpoint.
                      </p>
                    ) : (
                      examinerMessages.map((m, idx) => (
                        <div key={idx} className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
                          <strong className="text-slate-900">{m.speaker}:</strong> {m.text}
                        </div>
                      ))
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={examinerTranscript}
                      onChange={(e) => setExaminerTranscript(e.target.value)}
                      placeholder="Type or dictate response..."
                      className="flex-1 text-xs"
                    />
                    <Button
                      size="sm"
                      isLoading={askingExaminer}
                      onClick={() => void handleSendExaminerTurn()}
                    >
                      Send
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {previewSample && (
                <Card>
                  <CardHeader className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-slate-900">Sample Evaluation Card</h3>
                    <Badge tone="mint">Band {SAMPLE_SPEAKING_EVALUATION.overallEstimatedBand}</Badge>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    {SAMPLE_SPEAKING_EVALUATION.criteria.map((c) => (
                      <div key={c.label} className="flex justify-between border-b border-slate-100 pb-1.5">
                        <span>{c.label}</span>
                        <strong className="font-mono">{c.band.toFixed(1)}</strong>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    Past Speaking Attempts &amp; Transcripts
                  </h3>
                  {attemptsData?.data ? (
                    <Badge tone="neutral">{attemptsData.data.length} logged</Badge>
                  ) : null}
                </CardHeader>
                <CardContent className="space-y-2.5 text-xs">
                  {(loadingAttempts || fetchingAttempts) && !attemptsData?.data ? (
                    <ListRowsSkeleton rows={3} />
                  ) : attemptsData?.data && attemptsData.data.length > 0 ? (
                    attemptsData.data.map((a) => (
                      <div key={a.id} className="rounded-lg border border-slate-100 p-3 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900">
                            {a.topicTitle} (Part {a.part})
                          </span>
                          <div className="flex items-center gap-1.5">
                            <Badge tone="neutral">{formatDurationClock(a.durationSeconds)}</Badge>
                            <Badge tone={a.status === 'EVALUATED' ? 'mint' : 'brand'}>
                              {a.status}
                            </Badge>
                          </div>
                        </div>
                        {a.transcript && (
                          <p className="text-[11px] text-slate-600 line-clamp-2">{a.transcript}</p>
                        )}
                        <p className="text-[11px] text-slate-400">
                          {new Date(a.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-500">
                      Record a response above to build your Speaking history &amp; AI band evaluations.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
