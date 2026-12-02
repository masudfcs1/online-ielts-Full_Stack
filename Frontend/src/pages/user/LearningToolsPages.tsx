import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Bot,
  CheckCircle2,
  Heart,
  Keyboard,
  Play,
  RotateCcw,
  Send,
  Volume2,
} from 'lucide-react';
import {
  useCompleteLibraryLessonMutation,
  useGenerateStudyPlanMutation,
  useGetAiTutorHistoryQuery,
  useGetGrammarLessonsQuery,
  useGetLearningLibraryQuery,
  useGetStudyPlanQuery,
  useGetTypingSessionsQuery,
  useGetVocabularyQuery,
  useSaveTypingSessionMutation,
  useSendAiTutorMessageMutation,
  useToggleSaveVocabularyMutation,
  useToggleStudyTaskMutation,
} from '@/services/api/learningApi';
import {
  SAMPLE_GRAMMAR_LESSONS,
  SAMPLE_LIBRARY_LESSONS,
  SAMPLE_STUDY_PLAN,
  SAMPLE_VOCABULARY,
} from '@/fixtures/publicDemoData';
import type { IeltsTrack } from '@/types/ielts.types';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardGridSkeleton,
  CardHeader,
  EndpointStatusBanner,
  ListRowsSkeleton,
  SplitStudioSkeleton,
} from '@/components/common';
import { Input, NativeSelect, NativeSelectOption, Textarea } from '@/components/ui';
import { Progress } from '@/components/ui/progress';
import { SelectField, TextField } from '@/components/forms/FormFields';
import { normalizeApiError } from '@/utils/apiError';
import { useToast } from '@/hooks/useToast';
import { sanitizeHtml } from '@/utils/sanitize';
import { cn } from '@/utils/format';

export function StudyPlanPage() {
  const toast = useToast();
  const [previewSample, setPreviewSample] = useState(false);
  const { data, error, isLoading, isFetching, refetch } = useGetStudyPlanQuery();
  const [generatePlan, { isLoading: generating, error: genError }] = useGenerateStudyPlanMutation();
  const [toggleTask] = useToggleStudyTaskMutation();

  const [currentBand, setCurrentBand] = useState(6.0);
  const [targetBand, setTargetBand] = useState(7.5);
  const [track, setTrack] = useState<IeltsTrack>('ACADEMIC');
  const [examDate, setExamDate] = useState('2027-02-01');
  const [dailyMinutes, setDailyMinutes] = useState(60);

  const plan = data?.data ?? (previewSample ? SAMPLE_STUDY_PLAN : undefined);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await generatePlan({
        currentBand,
        targetBand,
        track,
        examDate,
        dailyMinutes,
        preferredSkills: ['READING', 'LISTENING', 'WRITING', 'SPEAKING'],
      }).unwrap();
      toast.success('Study plan generated', res.message);
    } catch (err) {
      toast.error('Study plan service unavailable', normalizeApiError(err).message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Personalized Study Plan</h1>
        <p className="text-sm text-slate-600">
          Configure your target score and test date to build an adaptive daily IELTS schedule.
        </p>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/study-plan · POST /api/v1/study-plan/generate"
        isLiveConnected={Boolean(data?.data)}
        error={error || genError}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      <Card>
        <CardHeader>
          <h2 className="text-sm font-bold text-slate-900">Configure Study Parameters</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={(e) => void handleGenerate(e)} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
            <TextField
              label="Current Band"
              type="number"
              step={0.5}
              min={4}
              max={9}
              value={currentBand}
              onChange={(e) => setCurrentBand(Number(e.target.value))}
            />
            <TextField
              label="Target Band"
              type="number"
              step={0.5}
              min={5}
              max={9}
              value={targetBand}
              onChange={(e) => setTargetBand(Number(e.target.value))}
            />
            <SelectField
              label="Track"
              value={track}
              onChange={(e) => setTrack(e.target.value as IeltsTrack)}
              options={[
                { value: 'ACADEMIC', label: 'Academic' },
                { value: 'GENERAL_TRAINING', label: 'General Training' },
              ]}
            />
            <TextField
              label="Exam Date"
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
            />
            <TextField
              label="Daily Minutes"
              type="number"
              min={15}
              max={240}
              value={dailyMinutes}
              onChange={(e) => setDailyMinutes(Number(e.target.value))}
            />
            <Button type="submit" isLoading={generating} className="h-10">
              Generate Plan
            </Button>
          </form>
        </CardContent>
      </Card>

      {(isLoading || isFetching) && !plan ? (
        <ListRowsSkeleton rows={4} />
      ) : plan ? (
        <div className="space-y-4">
          <Card>
            <CardContent className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500">Overall Plan Progress</p>
                  <p className="text-xl font-extrabold text-slate-900">
                    {plan.progressPercent}% Complete · {plan.daysRemaining} Days Remaining
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {plan.weakSkills.map((w) => (
                    <Badge key={w} tone="amber">Focus: {w}</Badge>
                  ))}
                </div>
              </div>
              <Progress value={Math.min(100, plan.progressPercent)} className="h-2.5" />
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {plan.weeklyTasks.map((task) => (
              <Card key={task.id}>
                <CardContent className="p-4 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge tone="brand">{task.scheduledDate}</Badge>
                      <Badge tone="neutral">{task.skill}</Badge>
                      <span className="text-xs font-mono text-slate-500">{task.estimatedMinutes}m</span>
                    </div>
                    <p className="text-sm font-bold text-slate-900">{task.title}</p>
                    <p className="text-xs text-slate-600">{task.description}</p>
                    <Link to={task.targetRoute} className="inline-block text-xs text-brand-600 font-semibold hover:underline pt-1">
                      Open Exercise →
                    </Link>
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    onClick={() => void toggleTask({ taskId: task.id, completed: !task.completed })}
                    aria-label="Toggle task completion"
                    className={cn(
                      'h-8 w-8',
                      task.completed
                        ? 'bg-mint-50 border-mint-300 text-mint-700 hover:bg-mint-100'
                        : 'text-muted-foreground'
                    )}
                  >
                    <CheckCircle2 className="h-5 w-5" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function LearningLibraryPage() {
  const toast = useToast();
  const [moduleFilter, setModuleFilter] = useState('');
  const [previewSample, setPreviewSample] = useState(false);
  const [activeLessonId, setActiveLessonId] = useState<string>('');
  const { data, error, isLoading, isFetching, refetch } = useGetLearningLibraryQuery(
    moduleFilter ? { module: moduleFilter } : undefined
  );
  const [completeLesson] = useCompleteLibraryLessonMutation();

  const lessons = data?.data ?? (previewSample ? SAMPLE_LIBRARY_LESSONS : []);
  const activeLesson = lessons.find((l) => l.id === activeLessonId) ?? lessons[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Learning Library &amp; Video Lessons</h1>
          <p className="text-sm text-slate-600">
            Watch strategy lessons and study bilingual English + বাংলা notes across every IELTS module.
          </p>
        </div>
        <div className="w-full sm:w-44">
          <NativeSelect
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            aria-label="Filter lessons by module"
            className="text-xs font-medium"
          >
            <NativeSelectOption value="">All Modules</NativeSelectOption>
            <NativeSelectOption value="READING">Reading</NativeSelectOption>
            <NativeSelectOption value="LISTENING">Listening</NativeSelectOption>
            <NativeSelectOption value="WRITING">Writing</NativeSelectOption>
            <NativeSelectOption value="SPEAKING">Speaking</NativeSelectOption>
            <NativeSelectOption value="STRATEGY">Strategy</NativeSelectOption>
          </NativeSelect>
        </div>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/library/lessons"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      {(isLoading || isFetching) && lessons.length === 0 ? (
        <SplitStudioSkeleton />
      ) : lessons.length > 0 && activeLesson ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2.5">
            {lessons.map((lesson) => (
              <Button
                key={lesson.id}
                type="button"
                variant="outline"
                onClick={() => setActiveLessonId(lesson.id)}
                className={cn(
                  'h-auto w-full rounded-xl p-3.5 flex flex-col items-stretch text-left whitespace-normal font-normal',
                  lesson.id === activeLesson.id
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                    : 'border-border bg-card hover:bg-muted/50'
                )}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <Badge tone="brand">{lesson.module}</Badge>
                  <span className="text-xs font-mono text-slate-500">{lesson.durationMinutes}m</span>
                </div>
                <p className="text-sm font-bold text-slate-900">{lesson.title}</p>
              </Button>
            ))}
          </div>

          <Card className="lg:col-span-8">
            <CardHeader className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Badge tone="mint">{activeLesson.track}</Badge>
                <h2 className="text-lg font-bold text-slate-900 mt-1">{activeLesson.title}</h2>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  void completeLesson(activeLesson.id)
                    .unwrap()
                    .then(() => toast.success('Lesson marked completed'))
                    .catch((err) => toast.error('Endpoint unavailable', normalizeApiError(err).message));
                }}
              >
                Mark Complete
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeLesson.videoUrl ? (
                <video src={activeLesson.videoUrl} controls className="w-full rounded-xl bg-black max-h-80" />
              ) : (
                <div className="rounded-xl bg-slate-900 text-white p-8 text-center space-y-2">
                  <Play className="h-8 w-8 mx-auto text-mint-400" />
                  <p className="text-sm font-semibold">Video Stream Ready for Backend Media URL</p>
                  <p className="text-xs text-slate-400">
                    Admins attach video URLs or upload MP4 files via Video Lessons Management.
                  </p>
                </div>
              )}

              <div
                className="prose prose-sm max-w-none text-slate-700"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(activeLesson.englishNotesHtml) }}
              />

              {activeLesson.bengaliNotesHtml && (
                <div
                  className="rounded-xl border border-mint-200 bg-mint-50/50 p-4 prose prose-sm max-w-none text-slate-800"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(activeLesson.bengaliNotesHtml) }}
                />
              )}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}

export function GrammarPage() {
  const [previewSample, setPreviewSample] = useState(false);
  const { data, error, isLoading, isFetching, refetch } = useGetGrammarLessonsQuery();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const lessons = data?.data ?? (previewSample ? SAMPLE_GRAMMAR_LESSONS : []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Grammar Learning System</h1>
        <p className="text-sm text-slate-600">
          Master high-band grammar structures with English + বাংলা explanations and instant diagnostic quizzes.
        </p>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/grammar/lessons"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      {(isLoading || isFetching) && lessons.length === 0 ? (
        <SplitStudioSkeleton />
      ) : (
        <div className="space-y-5">
          {lessons.map((lesson) => (
            <Card key={lesson.id}>
              <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Badge tone="brand">{lesson.category}</Badge>
                  <h2 className="text-base font-bold text-slate-900 mt-1">{lesson.title}</h2>
                </div>
                <Badge tone="neutral">{lesson.level}</Badge>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-700 leading-relaxed">
                    <p className="font-bold text-slate-900 mb-1">English Explanation</p>
                    {lesson.englishExplanation}
                  </div>
                  <div className="rounded-lg bg-mint-50/60 border border-mint-200 p-3.5 text-xs text-slate-800 leading-relaxed">
                    <p className="font-bold text-mint-900 mb-1">বাংলা ব্যাখ্যা</p>
                    {lesson.bengaliExplanation}
                  </div>
                </div>

                {lesson.quiz.map((q) => {
                  const chosen = selectedAnswers[q.id];
                  return (
                    <div key={q.id} className="rounded-lg border border-slate-200 p-3.5 space-y-2">
                      <p className="font-semibold text-slate-900 text-xs">{q.question}</p>
                      <div className="flex flex-wrap gap-2">
                        {q.options.map((opt, idx) => (
                          <Button
                            key={opt}
                            type="button"
                            size="sm"
                            variant={chosen === idx ? (idx === q.correctIndex ? 'mint' : 'danger') : 'outline'}
                            onClick={() => setSelectedAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                            className="text-xs font-medium"
                          >
                            {opt}
                          </Button>
                        ))}
                      </div>
                      {chosen !== undefined && (
                        <p className="text-xs text-slate-600 pt-1">{q.explanation}</p>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function VocabularyPage() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [flashcardIdx, setFlashcardIdx] = useState<number | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [previewSample, setPreviewSample] = useState(false);

  const { data, error, isLoading, isFetching, refetch } = useGetVocabularyQuery({
    search: search || undefined,
    savedOnly: savedOnly || undefined,
  });
  const [toggleBookmark] = useToggleSaveVocabularyMutation();

  const words = (data?.data ?? (previewSample ? SAMPLE_VOCABULARY : [])).filter((w) =>
    search ? w.word.toLowerCase().includes(search.toLowerCase()) : true
  );

  const speakWord = (word: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(word);
      u.lang = 'en-GB';
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Vocabulary Learning System</h1>
          <p className="text-sm text-slate-600">
            Academic word bank with pronunciation audio, Bengali translations, synonyms, and flashcards.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={savedOnly ? 'primary' : 'outline'}
            onClick={() => setSavedOnly((p) => !p)}
          >
            Saved Words Only
          </Button>
          {words.length > 0 && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setFlashcardIdx(flashcardIdx === null ? 0 : null);
                setFlipped(false);
              }}
            >
              {flashcardIdx === null ? 'Flashcard Mode' : 'Grid View'}
            </Button>
          )}
        </div>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/vocabulary"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      <Input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search IELTS words..."
        className="w-full sm:w-80 h-10"
      />

      {(isLoading || isFetching) && words.length === 0 ? (
        <CardGridSkeleton count={6} showFooter={false} />
      ) : flashcardIdx !== null && words[flashcardIdx] ? (
        <Card className="max-w-xl mx-auto text-center">
          <CardContent className="p-8 space-y-4">
            <Badge tone="brand">{words[flashcardIdx].topic}</Badge>
            <h2 className="text-3xl font-extrabold text-slate-900">{words[flashcardIdx].word}</h2>
            <p className="font-mono text-sm text-slate-500">{words[flashcardIdx].phonetic}</p>
            {flipped ? (
              <div className="space-y-2 text-sm text-slate-700 pt-2 border-t border-slate-100">
                <p>{words[flashcardIdx].meaning}</p>
                <p className="text-mint-700 font-medium">{words[flashcardIdx].bengaliTranslation}</p>
                <p className="italic text-xs text-slate-500">“{words[flashcardIdx].exampleSentence}”</p>
                {words[flashcardIdx].collocations?.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-1 pt-1">
                    {words[flashcardIdx].collocations.map((col) => (
                      <Badge key={col} tone="neutral">{col}</Badge>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-400">Click Flip Card to reveal definition and বাংলা meaning</p>
            )}
            <div className="flex justify-center gap-3 pt-2">
              <Button variant="outline" onClick={() => setFlipped((p) => !p)}>
                Flip Card
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setFlashcardIdx((flashcardIdx + 1) % words.length);
                  setFlipped(false);
                }}
              >
                Next Word
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {words.map((item) => (
            <Card key={item.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-extrabold text-slate-900">{item.word}</h2>
                      <Button
                        type="button"
                        size="icon"
                        variant="secondary"
                        onClick={() => speakWord(item.word)}
                        aria-label={`Pronounce ${item.word}`}
                        className="h-6 w-6 rounded-full text-primary"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <p className="text-xs font-mono text-slate-500">
                      {item.phonetic} · {item.partOfSpeech}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      aria-label="Save word"
                      onClick={() => {
                        void toggleBookmark({ id: item.id, isSaved: !item.isSaved })
                          .unwrap()
                          .catch((err) =>
                            toast.error('Bookmark requires backend', normalizeApiError(err).message)
                          );
                      }}
                      className={cn(
                        'h-7 w-7',
                        item.isSaved ? 'bg-primary/10 border-primary/30 text-primary' : 'text-muted-foreground'
                      )}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      aria-label="Favorite word"
                      onClick={() => {
                        void toggleBookmark({ id: item.id, isFavorite: !item.isFavorite })
                          .unwrap()
                          .catch((err) =>
                            toast.error('Favorite requires backend', normalizeApiError(err).message)
                          );
                      }}
                      className={cn(
                        'h-7 w-7',
                        item.isFavorite ? 'bg-rose-50 border-rose-200 text-rose-600' : 'text-muted-foreground'
                      )}
                    >
                      <Heart className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-slate-700">{item.meaning}</p>
                <p className="text-xs text-mint-700 font-medium">বাংলা: {item.bengaliTranslation}</p>
                <p className="text-xs italic text-slate-500">“{item.exampleSentence}”</p>
                <div className="flex flex-wrap gap-1">
                  {item.synonyms.map((s) => (
                    <Badge key={s} tone="neutral">{s}</Badge>
                  ))}
                  {item.collocations?.map((col) => (
                    <Badge key={col} tone="brand">{col}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function AiTutorPage() {
  const toast = useToast();
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState<'en' | 'bn' | 'bilingual'>('bilingual');
  const { data, error, isLoading, isFetching, refetch } = useGetAiTutorHistoryQuery();
  const [sendMessage, { isLoading: sending, error: sendError }] = useSendAiTutorMessageMutation();

  const messages = data?.data || [];

  const handleSend = async (text?: string) => {
    const query = (text ?? input).trim();
    if (!query) return;
    try {
      await sendMessage({ message: query, language }).unwrap();
      setInput('');
    } catch (err) {
      toast.error('AI Tutor endpoint unavailable', normalizeApiError(err).message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">AI IELTS Tutor</h1>
          <p className="text-sm text-slate-600">
            Ask grammar, vocabulary, or Reading/Writing strategy questions in English or বাংলা.
          </p>
        </div>
        <div className="w-full sm:w-44">
          <NativeSelect
            value={language}
            onChange={(e) => setLanguage(e.target.value as 'en' | 'bn' | 'bilingual')}
            aria-label="Tutor response language"
            className="text-xs font-medium"
          >
            <NativeSelectOption value="bilingual">English + বাংলা</NativeSelectOption>
            <NativeSelectOption value="en">English Only</NativeSelectOption>
            <NativeSelectOption value="bn">বাংলা Only</NativeSelectOption>
          </NativeSelect>
        </div>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/ai-tutor/messages · POST /api/v1/ai-tutor/chat"
        isLiveConnected={Boolean(data?.data)}
        error={error || sendError}
        onRetry={() => void refetch()}
      />

      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              'Explain Matching Headings strategy',
              'Fix common Writing Task 2 comma splices',
              'How is Listening Band 7.5 calculated?',
            ].map((prompt) => (
              <Button
                key={prompt}
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => void handleSend(prompt)}
                className="h-7 rounded-full px-3 text-xs font-medium"
              >
                {prompt}
              </Button>
            ))}
          </div>

          <div className="min-h-[260px] max-h-[420px] overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            {(isLoading || isFetching) && messages.length === 0 ? (
              <ListRowsSkeleton rows={3} />
            ) : messages.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-500 space-y-2">
                <Bot className="h-8 w-8 mx-auto text-brand-600" />
                <p>No chat history loaded yet. Send a question to connect with the backend AI Tutor API.</p>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    'rounded-xl p-3 text-sm max-w-2xl',
                    m.role === 'user'
                      ? 'ml-auto bg-brand-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-800'
                  )}
                >
                  {m.content}
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your IELTS tutor..."
              className="flex-1 h-10 text-sm"
            />
            <Button type="submit" isLoading={sending} leftIcon={<Send className="h-4 w-4" />} className="w-full sm:w-auto">
              Send
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

const TYPING_PROMPTS = [
  'Although digital communication connects remote teams effortlessly, structured academic writing still relies on clear paragraph boundaries, formal vocabulary, and logical evidence.',
  'Municipal transit networks reduce vehicular emissions substantially while providing reliable mobility for university students and daily commuters across congested urban corridors.',
];

export function TypingPracticePage() {
  const toast = useToast();
  const [promptIdx, setPromptIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finished, setFinished] = useState(false);

  const {
    data: historyData,
    error,
    isLoading: loadingHistory,
    isFetching: fetchingHistory,
  } = useGetTypingSessionsQuery();
  const [saveSession, { isLoading: saving }] = useSaveTypingSessionMutation();

  const typingHistory = historyData?.data ?? [];
  const peakWpm = typingHistory.reduce((best, s) => Math.max(best, s.wpm), 0);
  const avgTypingAccuracy = typingHistory.length
    ? Math.round(typingHistory.reduce((sum, s) => sum + s.accuracyPercent, 0) / typingHistory.length)
    : 0;

  const target = TYPING_PROMPTS[promptIdx];

  useEffect(() => {
    if (!startedAt || finished) return;
    const t = window.setInterval(() => {
      setElapsedSec(Math.max(1, Math.floor((Date.now() - startedAt) / 1000)));
    }, 500);
    return () => window.clearInterval(t);
  }, [startedAt, finished]);

  const handleChange = (val: string) => {
    if (!startedAt && val.length > 0) setStartedAt(Date.now());
    setTyped(val);
    if (val.length >= target.length) {
      setFinished(true);
    }
  };

  let correctChars = 0;
  for (let i = 0; i < typed.length; i += 1) {
    if (typed[i] === target[i]) correctChars += 1;
  }
  const accuracy = typed.length > 0 ? Math.round((correctChars / typed.length) * 100) : 100;
  const words = typed.trim() ? typed.trim().split(/\s+/).length : 0;
  const wpm = elapsedSec > 0 ? Math.round((words / elapsedSec) * 60) : 0;

  const resetDrill = (nextIdx = promptIdx) => {
    setPromptIdx(nextIdx);
    setTyped('');
    setStartedAt(null);
    setElapsedSec(0);
    setFinished(false);
  };

  const handleSaveResult = async () => {
    try {
      await saveSession({
        promptTitle: `IELTS Typing Prompt #${promptIdx + 1}`,
        wpm,
        accuracyPercent: accuracy,
        durationSeconds: elapsedSec,
        wordCount: words,
      }).unwrap();
      toast.success('Typing session saved to backend');
    } catch (err) {
      toast.error('History save requires backend endpoint', normalizeApiError(err).message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Computer-Delivered Typing Practice</h1>
        <p className="text-sm text-slate-600">
          Build fast, accurate IELTS Writing typing speed with real-time WPM and character accuracy tracking.
        </p>
      </div>

      <EndpointStatusBanner
        endpoint="GET / POST /api/v1/typing/sessions"
        isLiveConnected={Boolean(historyData?.data)}
        error={error}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500">Speed</p><p className="text-2xl font-extrabold font-mono text-brand-700">{wpm} WPM</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500">Accuracy</p><p className="text-2xl font-extrabold font-mono text-mint-700">{accuracy}%</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500">Elapsed</p><p className="text-2xl font-extrabold font-mono text-slate-900">{elapsedSec}s</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">Academic Passage Prompt</h2>
          </div>
          <Button size="sm" variant="outline" leftIcon={<RotateCcw className="h-3.5 w-3.5" />} onClick={() => resetDrill((promptIdx + 1) % TYPING_PROMPTS.length)}>
            Switch Prompt
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="rounded-xl bg-slate-50 border border-slate-200 p-4 font-mono text-sm leading-relaxed">
            {target.split('').map((ch, idx) => {
              const color =
                idx >= typed.length
                  ? 'text-slate-400'
                  : typed[idx] === ch
                    ? 'text-mint-700 bg-mint-50'
                    : 'text-red-700 bg-red-100';
              return (
                <span key={idx} className={color}>
                  {ch}
                </span>
              );
            })}
          </p>

          <Textarea
            rows={4}
            value={typed}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Start typing the paragraph above..."
            className="font-mono text-sm"
          />

          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => resetDrill()}>Reset</Button>
            <Button
              variant="primary"
              isLoading={saving}
              disabled={typed.length < 20}
              onClick={() => void handleSaveResult()}
            >
              Save Session to History
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Recent Typing Sessions &amp; Personal Best
            </h2>
            <p className="text-xs text-slate-500">
              Peak WPM: <strong className="font-mono text-slate-900">{peakWpm}</strong> · Avg Accuracy:{' '}
              <strong className="font-mono text-slate-900">{avgTypingAccuracy}%</strong> · Total:{' '}
              <strong className="font-mono text-slate-900">{typingHistory.length}</strong> sessions
            </p>
          </div>
        </CardHeader>
        <CardContent>
          {(loadingHistory || fetchingHistory) && typingHistory.length === 0 ? (
            <ListRowsSkeleton rows={3} />
          ) : typingHistory.length === 0 ? (
            <p className="text-xs text-slate-500">
              Complete an IELTS passage drill above and save your session to track typing speed over time.
            </p>
          ) : (
            <div className="space-y-2.5">
              {typingHistory.map((session) => (
                <div
                  key={session.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{session.promptTitle}</p>
                    <p className="text-[11px] text-slate-500">
                      {session.wordCount} words in {session.durationSeconds}s ·{' '}
                      {new Date(session.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone="brand">{session.wpm} WPM</Badge>
                    <Badge tone="mint">{session.accuracyPercent}% Acc</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
