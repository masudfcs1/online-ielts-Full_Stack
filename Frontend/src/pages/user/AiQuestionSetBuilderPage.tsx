import { useMemo, useRef, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  FilePlus2,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import type {
  AiQuestionSetChatMessage,
  DifficultyLevel,
  GeneratedQuestionSetPayload,
  GeneratedTestSection,
  IeltsSkill,
  IeltsTrack,
  QuestionResultDetail,
  TestAttemptAnswer,
  TestSection,
} from '@/types/ielts.types';
import { useAppSelector } from '@/app/hooks/redux';
import { useGenerateAiQuestionSetMutation } from '@/services/api/learningApi';
import { useCreateTestMutation } from '@/services/api/testsApi';
import { useToast } from '@/hooks/useToast';
import { normalizeApiError } from '@/utils/apiError';
import { QuestionGroupRenderer } from '@/components/questions/QuestionGroupRenderer';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  NativeSelect,
  NativeSelectOption,
  Textarea,
} from '@/components/ui';
import { cn } from '@/lib/utils';

const STARTER_TOPICS: Array<{ label: string; skill: IeltsSkill; topic: string }> = [
  {
    label: 'Urban vertical farming (Reading)',
    skill: 'READING',
    topic: 'Urban vertical farming and sustainable food supply',
  },
  {
    label: 'University library orientation (Listening)',
    skill: 'LISTENING',
    topic: 'University library orientation and borrowing rules',
  },
  {
    label: 'Remote work policies (Writing)',
    skill: 'WRITING',
    topic: 'Impact of permanent remote work on urban economies',
  },
  {
    label: 'Hometown & reading habits (Speaking)',
    skill: 'SPEAKING',
    topic: 'Hometown changes, favorite books, and digital reading',
  },
];

export function AiQuestionSetBuilderPage() {
  const toast = useToast();
  const userRole = useAppSelector((s) => s.auth.user?.role);
  const canPublishToLibrary = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';

  const [skill, setSkill] = useState<IeltsSkill>('READING');
  const [track, setTrack] = useState<Exclude<IeltsTrack, 'BOTH'>>('ACADEMIC');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('INTERMEDIATE');
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const [lastTopic, setLastTopic] = useState('');
  const [messages, setMessages] = useState<AiQuestionSetChatMessage[]>([]);
  const [generatedSet, setGeneratedSet] = useState<GeneratedQuestionSetPayload | null>(null);
  const [activePage, setActivePage] = useState(0);
  const [answers, setAnswers] = useState<Record<string, TestAttemptAnswer>>({});
  const [checkedPages, setCheckedPages] = useState<Record<number, boolean>>({});
  const [showAllAnswers, setShowAllAnswers] = useState(false);
  const [writingDrafts, setWritingDrafts] = useState<Record<string, string>>({});
  const [writingSubmitted, setWritingSubmitted] = useState<Record<string, boolean>>({});
  const [speakingDrafts, setSpeakingDrafts] = useState<Record<string, string>>({});
  const [speakingSubmitted, setSpeakingSubmitted] = useState<Record<string, boolean>>({});
  const [showTranscript, setShowTranscript] = useState(false);
  const [isSpeakingAudio, setIsSpeakingAudio] = useState(false);

  const [generateQuestionSet, { isLoading: generating }] = useGenerateAiQuestionSetMutation();
  const [createTest, { isLoading: savingToLibrary }] = useCreateTestMutation();

  const sections = generatedSet?.sections ?? [];
  const currentSection: GeneratedTestSection | undefined = sections[activePage];

  const resultsByQuestionId = useMemo(() => {
    const map: Record<string, QuestionResultDetail> = {};
    if (!currentSection || !checkedPages[activePage]) return map;

    for (const group of currentSection.questionGroups ?? []) {
      for (const q of group.questions ?? []) {
        const userAns = answers[q.id]?.value ?? null;
        const accepted = q.correctAnswers ?? [];
        const normalizedUser = (Array.isArray(userAns) ? userAns.join(', ') : (userAns ?? ''))
          .trim()
          .toLowerCase();
        const matched =
          userAns !== null &&
          accepted.some((a) => a.trim().toLowerCase() === normalizedUser);
        map[q.id] = {
          questionId: q.id,
          questionNumber: q.questionNumber,
          type: q.type,
          prompt: q.prompt,
          userAnswer: userAns,
          correctAnswers: accepted,
          isCorrect: matched,
          marksAwarded: matched ? q.marks : 0,
          maxMarks: q.marks,
          explanation: q.explanation || 'Review the highlighted evidence in this section.',
          evidenceParagraph: q.evidenceParagraph,
        };
      }
    }
    return map;
  }, [activePage, answers, checkedPages, currentSection]);

  const pageScore = useMemo(() => {
    const entries = Object.values(resultsByQuestionId);
    if (entries.length === 0) return null;
    const correct = entries.filter((e) => e.isCorrect).length;
    return { correct, total: entries.length };
  }, [resultsByQuestionId]);

  const handleGenerate = async (customTopic?: string, customSkill?: IeltsSkill) => {
    const promptText = (customTopic ?? input).trim();
    if (!promptText) return;

    const targetSkill = customSkill ?? skill;
    const isRefinement = Boolean(generatedSet && !customTopic);
    const topicToUse = isRefinement ? lastTopic || promptText : promptText;

    const userMsg: AiQuestionSetChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: promptText,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    try {
      const res = await generateQuestionSet({
        topic: topicToUse,
        skill: targetSkill,
        track,
        difficulty,
        questionCount: targetSkill === 'FULL_MOCK' ? 12 : 6,
        followUpInstruction: isRefinement ? promptText : undefined,
      }).unwrap();

      const payload = res.data;
      if (!payload) {
        toast.error('Empty response', 'AI did not return a question set.');
        return;
      }

      setLastTopic(topicToUse);
      setGeneratedSet(payload);
      setActivePage(0);
      setAnswers({});
      setCheckedPages({});
      setShowAllAnswers(false);

      const assistantMsg: AiQuestionSetChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content:
          payload.assistantSummary ||
          `Generated "${payload.title}" with ${payload.sections.length} page(s). Navigate pages on the right to answer and check explanations.`,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      toast.error('Generation failed', normalizeApiError(err).message);
    }
  };

  const handleToggleListeningAudio = (section: GeneratedTestSection) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      toast.error('Speech playback unsupported', 'Your browser does not support Speech Synthesis.');
      return;
    }

    if (isSpeakingAudio) {
      window.speechSynthesis.cancel();
      setIsSpeakingAudio(false);
      return;
    }

    const script = (section.transcript ?? [])
      .map((line) => `${line.speaker}: ${line.text}`)
      .join('. ');
    if (!script) {
      toast.error('No transcript available', 'This section has no audio script to play.');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(script);
    utterance.onend = () => setIsSpeakingAudio(false);
    utterance.onerror = () => setIsSpeakingAudio(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setIsSpeakingAudio(true);
  };

  const handleSaveToLibrary = async () => {
    if (!generatedSet) return;
    try {
      await createTest({
        title: generatedSet.title,
        subtitle: generatedSet.subtitle,
        skill: generatedSet.skill,
        track: generatedSet.track,
        difficulty: generatedSet.difficulty,
        durationMinutes: generatedSet.durationMinutes || 30,
        status: 'DRAFT',
        sections: generatedSet.sections as unknown as TestSection[],
      }).unwrap();
      toast.success('Saved to Test Library', 'Generated set saved as a DRAFT test.');
    } catch (err) {
      toast.error('Save failed', normalizeApiError(err).message);
    }
  };

  const handleAutoFillCurrentPage = () => {
    if (!currentSection) return;

    if (currentSection.questionGroups && currentSection.questionGroups.length > 0) {
      const filled: Record<string, TestAttemptAnswer> = {};
      for (const group of currentSection.questionGroups) {
        for (const q of group.questions ?? []) {
          const val = q.correctAnswers?.[0] || q.options?.[0]?.label || 'Sample answer';
          filled[q.id] = {
            questionId: q.id,
            value: val,
            updatedAt: new Date().toISOString(),
          };
        }
      }
      setAnswers((prev) => ({ ...prev, ...filled }));
    }

    if (currentSection.skill === 'WRITING') {
      setWritingDrafts((prev) => ({
        ...prev,
        [currentSection.id]:
          currentSection.modelAnswer ||
          'Urban authorities should invest in sustainable infrastructure to balance economic growth and environmental resilience.',
      }));
    }

    if (currentSection.skill === 'SPEAKING' && currentSection.speakingParts) {
      const filledSpeaking: Record<string, string> = {};
      for (const part of currentSection.speakingParts) {
        filledSpeaking[`${currentSection.id}-part-${part.part}`] =
          part.sampleAnswer || 'In my experience, this topic has shaped how people live and study.';
      }
      setSpeakingDrafts((prev) => ({ ...prev, ...filledSpeaking }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Question-Set Chatbot</h1>
          <p className="text-sm text-slate-600">
            Enter any IELTS topic to auto-generate a full Reading, Listening, Writing, or Speaking
            question set with page-by-page answering.
          </p>
        </div>
        {canPublishToLibrary && generatedSet && (
          <Button
            type="button"
            variant="outline"
            onClick={() => void handleSaveToLibrary()}
            disabled={savingToLibrary}
            className="rounded-lg"
          >
            <FilePlus2 className="h-4 w-4" />
            {savingToLibrary ? 'Saving...' : 'Save to Test Library'}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Pane: AI Topic Chatbot */}
        <Card className="lg:col-span-5 border-slate-200 shadow-none">
          <CardHeader className="pb-4 border-b border-slate-200">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Bot className="h-4 w-4 text-brand-700" />
              Topic Prompt &amp; Controls
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <NativeSelect
                aria-label="Question set skill"
                value={skill}
                onChange={(e) => setSkill(e.target.value as IeltsSkill)}
                className="text-xs font-medium"
              >
                <NativeSelectOption value="READING">Reading</NativeSelectOption>
                <NativeSelectOption value="LISTENING">Listening</NativeSelectOption>
                <NativeSelectOption value="WRITING">Writing</NativeSelectOption>
                <NativeSelectOption value="SPEAKING">Speaking</NativeSelectOption>
                <NativeSelectOption value="FULL_MOCK">Full 4-Skill</NativeSelectOption>
              </NativeSelect>

              <NativeSelect
                aria-label="IELTS track"
                value={track}
                onChange={(e) => setTrack(e.target.value as Exclude<IeltsTrack, 'BOTH'>)}
                className="text-xs font-medium"
              >
                <NativeSelectOption value="ACADEMIC">Academic</NativeSelectOption>
                <NativeSelectOption value="GENERAL_TRAINING">General Training</NativeSelectOption>
              </NativeSelect>

              <NativeSelect
                aria-label="Difficulty level"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                className="text-xs font-medium"
              >
                <NativeSelectOption value="FOUNDATION">Foundation</NativeSelectOption>
                <NativeSelectOption value="INTERMEDIATE">Intermediate</NativeSelectOption>
                <NativeSelectOption value="ADVANCED">Advanced</NativeSelectOption>
                <NativeSelectOption value="BAND_8_PLUS">Band 8+</NativeSelectOption>
              </NativeSelect>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {STARTER_TOPICS.map((item) => (
                <Button
                  key={item.label}
                  type="button"
                  size="sm"
                  variant={input === item.topic ? 'default' : 'secondary'}
                  onClick={() => {
                    setSkill(item.skill);
                    setInput(item.topic);
                    inputRef.current?.focus();
                  }}
                  className="h-auto py-1 px-2.5 text-[11px] font-medium rounded-md"
                >
                  {item.label}
                </Button>
              ))}
            </div>

            <div className="min-h-[220px] max-h-[340px] overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
              {messages.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-500 space-y-2">
                  <Sparkles className="h-6 w-6 mx-auto text-brand-700" />
                  <p>
                    Write any topic below (e.g. &ldquo;Solar desalination in coastal regions&rdquo;)
                    to generate a full page-by-page IELTS question set.
                  </p>
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={cn(
                      'rounded-lg p-3 text-xs leading-relaxed max-w-[92%]',
                      m.role === 'user'
                        ? 'ml-auto bg-brand-700 text-white'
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
                void handleGenerate();
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  generatedSet
                    ? 'Refine set (e.g. "Add 3 True/False/Not Given items")...'
                    : 'Enter any IELTS topic...'
                }
                aria-label="Topic or refinement prompt"
                className="flex-1 h-10 text-sm"
              />
              <Button type="submit" disabled={generating} className="w-full sm:w-auto rounded-lg">
                <Send className="h-4 w-4" />
                {generating ? 'Generating...' : generatedSet ? 'Update' : 'Generate'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Right Pane: Page-Wise Question & Answer Workspace */}
        <Card className="lg:col-span-7 border-slate-200 shadow-none">
          <CardHeader className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-bold text-slate-900">
                {generatedSet ? generatedSet.title : 'Page-Wise Question & Answer Viewer'}
              </CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                {generatedSet
                  ? `${generatedSet.skill} · ${generatedSet.track} · ${sections.length} page(s)`
                  : 'Generated questions, passages, audio scripts, and answer keys will appear here.'}
              </p>
            </div>

            {generatedSet && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setShowAllAnswers((v) => !v)}
                className="rounded-lg text-xs shrink-0"
              >
                {showAllAnswers ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {showAllAnswers ? 'Hide Answer Key' : 'Show Answer Key'}
              </Button>
            )}
          </CardHeader>

          <CardContent className="p-4 sm:p-6 space-y-5">
            {!generatedSet || !currentSection ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-16 px-6 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-800">No question set generated yet</p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Pick a starter topic or type your own topic in the chat on the left to build a
                  paged IELTS set.
                </p>
              </div>
            ) : (
              <>
                {/* Page Stepper Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={activePage === 0}
                      onClick={() => setActivePage((p) => Math.max(0, p - 1))}
                      className="h-8 px-2.5 rounded-md"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Prev
                    </Button>
                    <span className="font-mono text-xs font-semibold text-slate-700">
                      Page {activePage + 1} of {sections.length}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={activePage >= sections.length - 1}
                      onClick={() => setActivePage((p) => Math.min(sections.length - 1, p + 1))}
                      className="h-8 px-2.5 rounded-md"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {sections.map((sec, idx) => (
                      <Button
                        key={sec.id || idx}
                        type="button"
                        size="sm"
                        variant={activePage === idx ? 'default' : 'ghost'}
                        onClick={() => setActivePage(idx)}
                        className="h-7 px-2.5 rounded-md font-mono text-xs"
                      >
                        P{idx + 1}: {sec.skill}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Section Header */}
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-slate-900">{currentSection.title}</h2>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleAutoFillCurrentPage}
                        className="h-7 px-2.5 text-xs rounded-md"
                      >
                        <Wand2 className="h-3.5 w-3.5" />
                        Auto-Fill Page
                      </Button>
                      <Badge variant="brand" className="font-mono text-xs">
                        {currentSection.skill}
                      </Badge>
                    </div>
                  </div>
                  {currentSection.instructions && (
                    <p className="text-xs text-slate-600">{currentSection.instructions}</p>
                  )}
                </div>

                {/* READING PASSAGE */}
                {currentSection.skill === 'READING' &&
                  currentSection.paragraphs &&
                  currentSection.paragraphs.length > 0 && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3">
                      {currentSection.passageTitle && (
                        <h3 className="text-base font-bold text-slate-900">
                          {currentSection.passageTitle}
                        </h3>
                      )}
                      <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                        {currentSection.paragraphs.map((p) => (
                          <p key={p.label}>
                            <span className="font-mono font-bold text-brand-700 mr-2">
                              ¶{p.label}
                            </span>
                            {p.text}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}

                {/* LISTENING AUDIO + TRANSCRIPT */}
                {currentSection.skill === 'LISTENING' && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-800">
                        Listening Script Player {currentSection.accent ? `· ${currentSection.accent}` : ''}
                      </span>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleListeningAudio(currentSection)}
                          className="h-8 rounded-md text-xs"
                        >
                          {isSpeakingAudio ? (
                            <>
                              <VolumeX className="h-3.5 w-3.5" /> Stop Audio
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3.5 w-3.5" /> Play Script
                            </>
                          )}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setShowTranscript((v) => !v)}
                          className="h-8 rounded-md text-xs"
                        >
                          {showTranscript ? 'Hide Transcript' : 'Show Transcript'}
                        </Button>
                      </div>
                    </div>

                    {showTranscript && currentSection.transcript && (
                      <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-1.5 text-xs text-slate-700">
                        {currentSection.transcript.map((line, i) => (
                          <p key={i}>
                            <span className="font-mono text-slate-500 mr-1.5">[{line.timestamp}]</span>
                            <strong className="text-slate-900">{line.speaker}:</strong> {line.text}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* WRITING PROMPT + ANSWER SUBMISSION */}
                {currentSection.skill === 'WRITING' && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                      <p className="text-xs font-mono uppercase tracking-wider text-brand-700 font-semibold">
                        {currentSection.writingTaskType || 'WRITING TASK'} · Min{' '}
                        {currentSection.minWords ?? 250} words
                      </p>
                      <p className="text-sm text-slate-800 leading-relaxed">
                        {currentSection.writingPrompt}
                      </p>
                    </div>

                    <Textarea
                      rows={6}
                      value={writingDrafts[currentSection.id] || ''}
                      onChange={(e) =>
                        setWritingDrafts((prev) => ({
                          ...prev,
                          [currentSection.id]: e.target.value,
                        }))
                      }
                      placeholder="Write your IELTS essay response here..."
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-slate-500">
                        Words:{' '}
                        {(writingDrafts[currentSection.id] || '')
                          .trim()
                          .split(/\s+/)
                          .filter(Boolean).length}
                      </span>
                      <Button
                        type="button"
                        onClick={() =>
                          setWritingSubmitted((prev) => ({
                            ...prev,
                            [currentSection.id]: true,
                          }))
                        }
                        className="rounded-lg"
                      >
                        Send Answer
                      </Button>
                    </div>

                    {(writingSubmitted[currentSection.id] || showAllAnswers) &&
                      currentSection.modelAnswer && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2 text-xs text-slate-800">
                          <p className="font-bold text-emerald-900">Band 8.5 Model Answer</p>
                          <p className="leading-relaxed whitespace-pre-line">
                            {currentSection.modelAnswer}
                          </p>
                        </div>
                      )}
                  </div>
                )}

                {/* SPEAKING PARTS + ANSWER SUBMISSION */}
                {currentSection.skill === 'SPEAKING' && currentSection.speakingParts && (
                  <div className="space-y-4">
                    {currentSection.speakingParts.map((part) => {
                      const key = `${currentSection.id}-part-${part.part}`;
                      return (
                        <div
                          key={key}
                          className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
                        >
                          <div>
                            <p className="text-xs font-mono uppercase tracking-wider text-brand-700 font-semibold">
                              Part {part.part} · {part.title}
                            </p>
                            <p className="text-sm font-medium text-slate-900 mt-1">{part.prompt}</p>
                            {part.bulletPoints && part.bulletPoints.length > 0 && (
                              <ul className="list-disc pl-5 mt-2 space-y-1 text-xs text-slate-600">
                                {part.bulletPoints.map((bp) => (
                                  <li key={bp}>{bp}</li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <Textarea
                            rows={3}
                            value={speakingDrafts[key] || ''}
                            onChange={(e) =>
                              setSpeakingDrafts((prev) => ({ ...prev, [key]: e.target.value }))
                            }
                            placeholder="Type your spoken response outline or transcript..."
                          />

                          <div className="flex justify-end">
                            <Button
                              type="button"
                              size="sm"
                              onClick={() =>
                                setSpeakingSubmitted((prev) => ({ ...prev, [key]: true }))
                              }
                              className="rounded-lg"
                            >
                              Send Answer
                            </Button>
                          </div>

                          {(speakingSubmitted[key] || showAllAnswers) && part.sampleAnswer && (
                            <div className="rounded-lg border border-emerald-200 bg-white p-3 text-xs text-slate-700 space-y-1">
                              <p className="font-bold text-emerald-800">Sample Band 8.5 Response</p>
                              <p className="leading-relaxed">{part.sampleAnswer}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* OBJECTIVE QUESTION GROUPS (READING / LISTENING) */}
                {currentSection.questionGroups && currentSection.questionGroups.length > 0 && (
                  <div className="space-y-4">
                    {currentSection.questionGroups.map((group) => (
                      <QuestionGroupRenderer
                        key={group.id}
                        group={group}
                        answers={answers}
                        onAnswerChange={(questionId, value) =>
                          setAnswers((prev) => ({
                            ...prev,
                            [questionId]: {
                              questionId,
                              value,
                              updatedAt: new Date().toISOString(),
                            },
                          }))
                        }
                        showAnswers={Boolean(checkedPages[activePage]) || showAllAnswers}
                        resultsByQuestionId={resultsByQuestionId}
                      />
                    ))}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      {pageScore ? (
                        <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          Page Score: {pageScore.correct} / {pageScore.total}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500">
                          Answer questions above and check answers for this page.
                        </span>
                      )}

                      <Button
                        type="button"
                        onClick={() =>
                          setCheckedPages((prev) => ({ ...prev, [activePage]: true }))
                        }
                        className="rounded-lg"
                      >
                        Check Page Answers
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
