import { useMemo, useRef, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  Wand2,
  X,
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
} from '@/types/ielts.types';
import { useGenerateAiQuestionSetMutation } from '@/services/api/learningApi';
import { useToast } from '@/hooks/useToast';
import { normalizeApiError } from '@/utils/apiError';
import { QuestionGroupRenderer } from '@/components/questions/QuestionGroupRenderer';
import {
  Badge,
  Button,
  Input,
  NativeSelect,
  NativeSelectOption,
  Textarea,
} from '@/components/ui';
import { cn } from '@/lib/utils';

const QUICK_TOPICS: Array<{ label: string; skill: IeltsSkill; topic: string }> = [
  { label: 'Vertical farming', skill: 'READING', topic: 'Urban vertical farming and food supply' },
  { label: 'Library audio', skill: 'LISTENING', topic: 'University library orientation' },
  { label: 'Remote work', skill: 'WRITING', topic: 'Impact of remote work on cities' },
  { label: 'Hometown', skill: 'SPEAKING', topic: 'Hometown changes and reading habits' },
];

export function FloatingAiQuestionWidget() {
  const toast = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'pages'>('chat');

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
          explanation: q.explanation || 'Review the evidence in this section.',
          evidenceParagraph: q.evidenceParagraph,
        };
      }
    }
    return map;
  }, [activePage, answers, checkedPages, currentSection]);

  const pageScore = useMemo(() => {
    const entries = Object.values(resultsByQuestionId);
    if (entries.length === 0) return null;
    return { correct: entries.filter((e) => e.isCorrect).length, total: entries.length };
  }, [resultsByQuestionId]);

  const handleGenerate = async (customTopic?: string, customSkill?: IeltsSkill) => {
    const promptText = (customTopic ?? input).trim();
    if (!promptText) return;

    const targetSkill = customSkill ?? skill;
    const isRefinement = Boolean(generatedSet && !customTopic);
    const topicToUse = isRefinement ? lastTopic || promptText : promptText;

    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        role: 'user',
        content: promptText,
        createdAt: new Date().toISOString(),
      },
    ]);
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
      setActiveTab('pages');

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content:
            payload.assistantSummary ||
            `Generated "${payload.title}" (${payload.sections.length} page${payload.sections.length === 1 ? '' : 's'}).`,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      toast.error('Generation failed', normalizeApiError(err).message);
    }
  };

  const handleToggleListeningAudio = (section: GeneratedTestSection) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      toast.error('Speech playback unsupported', 'Browser Speech Synthesis is unavailable.');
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
    if (!script) return;

    const utterance = new SpeechSynthesisUtterance(script);
    utterance.onend = () => setIsSpeakingAudio(false);
    utterance.onerror = () => setIsSpeakingAudio(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setIsSpeakingAudio(true);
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
        filledSpeaking[`${currentSection.id}-p-${part.part}`] =
          part.sampleAnswer || 'In my experience, this topic has shaped how people live and study.';
      }
      setSpeakingDrafts((prev) => ({ ...prev, ...filledSpeaking }));
    }
  };

  return (
    <>
      {isOpen && (
        <section
          aria-label="AI Question-Set Chatbot"
          className="fixed bottom-20 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-[460px] lg:w-[520px] max-h-[82vh] rounded-2xl border border-slate-200 bg-white shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-brand-700 flex items-center justify-center shrink-0">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-tight truncate">AI Question-Set Studio</p>
                <p className="text-[11px] text-slate-300 truncate">
                  Topic → Full Paged IELTS Questions &amp; Answers
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI Question-Set Chatbot"
              className="h-7 w-7 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 flex items-center justify-center shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Mode Tabs */}
          <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
            <div className="inline-flex rounded-lg p-0.5 bg-slate-200/70">
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={cn(
                  'px-3 py-1 rounded-md text-xs font-semibold transition-colors',
                  activeTab === 'chat' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                )}
              >
                Chat &amp; Generate
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('pages')}
                className={cn(
                  'px-3 py-1 rounded-md text-xs font-semibold transition-colors',
                  activeTab === 'pages' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                )}
              >
                Pages {sections.length > 0 ? `(${sections.length})` : ''}
              </button>
            </div>

            {generatedSet && activeTab === 'pages' && (
              <button
                type="button"
                onClick={() => setShowAllAnswers((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 hover:text-brand-800"
              >
                {showAllAnswers ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {showAllAnswers ? 'Hide Keys' : 'Show Keys'}
              </button>
            )}
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {activeTab === 'chat' ? (
              <>
                <div className="grid grid-cols-3 gap-2">
                  <NativeSelect
                    aria-label="Widget skill"
                    value={skill}
                    onChange={(e) => setSkill(e.target.value as IeltsSkill)}
                    className="text-xs font-medium h-9"
                  >
                    <NativeSelectOption value="READING">Reading</NativeSelectOption>
                    <NativeSelectOption value="LISTENING">Listening</NativeSelectOption>
                    <NativeSelectOption value="WRITING">Writing</NativeSelectOption>
                    <NativeSelectOption value="SPEAKING">Speaking</NativeSelectOption>
                    <NativeSelectOption value="FULL_MOCK">Full Mock</NativeSelectOption>
                  </NativeSelect>

                  <NativeSelect
                    aria-label="Widget track"
                    value={track}
                    onChange={(e) => setTrack(e.target.value as Exclude<IeltsTrack, 'BOTH'>)}
                    className="text-xs font-medium h-9"
                  >
                    <NativeSelectOption value="ACADEMIC">Academic</NativeSelectOption>
                    <NativeSelectOption value="GENERAL_TRAINING">General</NativeSelectOption>
                  </NativeSelect>

                  <NativeSelect
                    aria-label="Widget difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                    className="text-xs font-medium h-9"
                  >
                    <NativeSelectOption value="FOUNDATION">Foundation</NativeSelectOption>
                    <NativeSelectOption value="INTERMEDIATE">Intermediate</NativeSelectOption>
                    <NativeSelectOption value="ADVANCED">Advanced</NativeSelectOption>
                    <NativeSelectOption value="BAND_8_PLUS">Band 8+</NativeSelectOption>
                  </NativeSelect>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TOPICS.map((item) => (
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
                      className="h-auto py-1 px-2.5 text-[11px] rounded-md"
                    >
                      {item.label}
                    </Button>
                  ))}
                </div>

                <div className="min-h-[180px] max-h-[250px] overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                  {messages.length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-500 space-y-1.5">
                      <Sparkles className="h-5 w-5 mx-auto text-brand-700" />
                      <p>Write any IELTS topic below to auto-generate a paged question set.</p>
                    </div>
                  ) : (
                    messages.map((m) => (
                      <div
                        key={m.id}
                        className={cn(
                          'rounded-lg p-2.5 text-xs leading-relaxed max-w-[92%]',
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
                  className="flex gap-2"
                >
                  <Input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Write any IELTS topic..."
                    aria-label="Floating chatbot topic prompt"
                    className="flex-1 h-9 text-xs"
                  />
                  <Button type="submit" size="sm" disabled={generating} className="rounded-lg h-9">
                    <Send className="h-3.5 w-3.5" />
                    {generating ? '...' : 'Generate'}
                  </Button>
                </form>
              </>
            ) : !generatedSet || !currentSection ? (
              <div className="text-center py-12 text-xs text-slate-500 space-y-2">
                <p className="font-semibold text-slate-800">No question set generated yet</p>
                <p>Switch to Chat &amp; Generate and enter any topic.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Page Stepper */}
                <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={activePage === 0}
                    onClick={() => setActivePage((p) => Math.max(0, p - 1))}
                    className="h-7 px-2 text-xs"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Prev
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
                    className="h-7 px-2 text-xs"
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{currentSection.title}</h3>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleAutoFillCurrentPage}
                      className="h-7 px-2.5 text-[11px] rounded-md"
                    >
                      <Wand2 className="h-3 w-3" />
                      Auto-Fill Page
                    </Button>
                    <Badge variant="brand" className="font-mono text-[10px]">
                      {currentSection.skill}
                    </Badge>
                  </div>
                </div>

                {/* Reading Passage */}
                {currentSection.skill === 'READING' && currentSection.paragraphs && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2 text-xs text-slate-700 leading-relaxed max-h-48 overflow-y-auto">
                    {currentSection.paragraphs.map((p) => (
                      <p key={p.label}>
                        <span className="font-mono font-bold text-brand-700 mr-1.5">¶{p.label}</span>
                        {p.text}
                      </p>
                    ))}
                  </div>
                )}

                {/* Listening Audio */}
                {currentSection.skill === 'LISTENING' && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggleListeningAudio(currentSection)}
                        className="h-7 text-xs"
                      >
                        {isSpeakingAudio ? (
                          <>
                            <VolumeX className="h-3.5 w-3.5" /> Stop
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
                        className="h-7 text-xs"
                      >
                        {showTranscript ? 'Hide Script' : 'Show Script'}
                      </Button>
                    </div>
                    {showTranscript && currentSection.transcript && (
                      <div className="rounded bg-white border border-slate-200 p-2.5 text-[11px] space-y-1 max-h-36 overflow-y-auto">
                        {currentSection.transcript.map((line, i) => (
                          <p key={i}>
                            <strong>{line.speaker}:</strong> {line.text}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Writing */}
                {currentSection.skill === 'WRITING' && (
                  <div className="space-y-2.5">
                    <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3">
                      {currentSection.writingPrompt}
                    </p>
                    <Textarea
                      rows={4}
                      value={writingDrafts[currentSection.id] || ''}
                      onChange={(e) =>
                        setWritingDrafts((p) => ({ ...p, [currentSection.id]: e.target.value }))
                      }
                      placeholder="Write your essay answer..."
                      className="text-xs"
                    />
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          setWritingSubmitted((p) => ({ ...p, [currentSection.id]: true }))
                        }
                      >
                        Send Answer
                      </Button>
                    </div>
                    {(writingSubmitted[currentSection.id] || showAllAnswers) &&
                      currentSection.modelAnswer && (
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 text-xs text-slate-800 space-y-1">
                          <p className="font-bold text-emerald-900">Band 8.5 Model Answer</p>
                          <p>{currentSection.modelAnswer}</p>
                        </div>
                      )}
                  </div>
                )}

                {/* Speaking */}
                {currentSection.skill === 'SPEAKING' && currentSection.speakingParts && (
                  <div className="space-y-3">
                    {currentSection.speakingParts.map((part) => {
                      const key = `${currentSection.id}-p-${part.part}`;
                      return (
                        <div
                          key={key}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2 text-xs"
                        >
                          <p className="font-bold text-slate-900">
                            Part {part.part}: {part.prompt}
                          </p>
                          <Textarea
                            rows={2}
                            value={speakingDrafts[key] || ''}
                            onChange={(e) =>
                              setSpeakingDrafts((p) => ({ ...p, [key]: e.target.value }))
                            }
                            placeholder="Type your response..."
                            className="text-xs"
                          />
                          <div className="flex justify-end">
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => setSpeakingSubmitted((p) => ({ ...p, [key]: true }))}
                            >
                              Send Answer
                            </Button>
                          </div>
                          {(speakingSubmitted[key] || showAllAnswers) && part.sampleAnswer && (
                            <p className="rounded bg-white border border-emerald-200 p-2 text-[11px] text-emerald-900">
                              <strong>Sample 8.5:</strong> {part.sampleAnswer}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Objective Question Groups */}
                {currentSection.questionGroups && currentSection.questionGroups.length > 0 && (
                  <div className="space-y-3">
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

                    <div className="flex items-center justify-between gap-2 pt-1">
                      {pageScore ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          Page Score: {pageScore.correct} / {pageScore.total}
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-500">Check answers for this page</span>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setCheckedPages((prev) => ({ ...prev, [activePage]: true }))}
                      >
                        Check Page Answers
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Floating Bottom-Right Launcher */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? 'Close AI Question-Set Chatbot' : 'Open AI Question-Set Chatbot'}
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 border border-slate-700/80 px-4 py-2.5 text-xs font-semibold shadow-lg transition-colors"
      >
        <Sparkles className="h-4 w-4 text-emerald-400" />
        <span>AI Question Studio</span>
      </button>
    </>
  );
}
