import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Highlighter,
  Send,
  StickyNote,
  Type,
} from 'lucide-react';
import type {
  IeltsTest,
  QuestionResultDetail,
  TestAttemptAnswer,
  TestMode,
} from '@/types/ielts.types';
import { formatDurationClock, cn } from '@/utils/format';
import { useCountdown } from '@/hooks/useCountdown';
import { Button } from '@/components/common/Button';
import { Badge, Modal } from '@/components/common';
import { Card, Textarea } from '@/components/ui';
import { QuestionGroupRenderer } from '@/components/questions/QuestionGroupRenderer';
import { AudioPlayer } from '@/components/exam/AudioPlayer';

interface ExamWorkspaceShellProps {
  test: IeltsTest;
  mode: TestMode;
  initialAnswers?: Record<string, TestAttemptAnswer>;
  initialRemainingSeconds?: number;
  readOnly?: boolean;
  showAnswers?: boolean;
  resultsByQuestionId?: Record<string, QuestionResultDetail>;
  isSubmitting?: boolean;
  onAutoSave?: (payload: {
    answers: Record<string, TestAttemptAnswer>;
    remainingSeconds: number;
    notes: string;
    highlights: Array<{ sectionId: string; paragraphLabel: string; text: string; color: 'yellow' | 'mint' | 'rose' }>;
  }) => void;
  onSubmit: (payload: {
    answers: Record<string, TestAttemptAnswer>;
    durationTakenSeconds: number;
  }) => void;
}

export function ExamWorkspaceShell({
  test,
  mode,
  initialAnswers = {},
  initialRemainingSeconds,
  readOnly = false,
  showAnswers = false,
  resultsByQuestionId,
  isSubmitting = false,
  onAutoSave,
  onSubmit,
}: ExamWorkspaceShellProps) {
  const totalSeconds = initialRemainingSeconds ?? test.durationMinutes * 60;
  const isUntimed = mode === 'PRACTICE' && test.durationMinutes === 0;

  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [mobilePane, setMobilePane] = useState<'ALL' | 'PASSAGE' | 'QUESTIONS'>('ALL');
  const [answers, setAnswers] = useState<Record<string, TestAttemptAnswer>>(initialAnswers);
  const [fontScale, setFontScale] = useState<'sm' | 'md' | 'lg'>('md');
  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [glossaryWord, setGlossaryWord] = useState<{
    term: string;
    partOfSpeech: string;
    meaning: string;
    bnMeaning?: string;
  } | null>(null);
  const [highlights, setHighlights] = useState<
    Array<{ sectionId: string; paragraphLabel: string; text: string; color: 'yellow' | 'mint' | 'rose' }>
  >([]);
  const [highlightColor, setHighlightColor] = useState<'yellow' | 'mint' | 'rose'>('yellow');
  const [activeQuestionId, setActiveQuestionId] = useState<string | undefined>();
  const [showTranscript, setShowTranscript] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { secondsLeft, elapsedSeconds } = useCountdown({
    initialSeconds: totalSeconds || 3600,
    autoStart: !readOnly && !isUntimed,
    onExpire: () => {
      if (!readOnly && mode === 'EXAM') {
        onSubmit({ answers, durationTakenSeconds: totalSeconds });
      }
    },
  });

  useEffect(() => {
    if (readOnly || !onAutoSave) return;
    const timer = window.setInterval(() => {
      onAutoSave({ answers, remainingSeconds: secondsLeft, notes, highlights });
    }, 15000);
    return () => window.clearInterval(timer);
  }, [readOnly, onAutoSave, answers, secondsLeft, notes, highlights]);

  const sections = test.sections;
  const activeSection = sections[activeSectionIndex] ?? sections[0];

  const allQuestions = useMemo(
    () =>
      sections.flatMap((sec, secIdx) =>
        sec.questionGroups.flatMap((grp) =>
          grp.questions.map((q) => ({ ...q, sectionIndex: secIdx }))
        )
      ),
    [sections]
  );

  const answeredCount = useMemo(
    () =>
      allQuestions.filter((q) => {
        const val = answers[q.id]?.value;
        return Array.isArray(val) ? val.length > 0 : typeof val === 'string' && val.trim().length > 0;
      }).length,
    [allQuestions, answers]
  );

  const handleAnswerChange = (questionId: string, value: string | string[]) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        questionId,
        value,
        flagged: prev[questionId]?.flagged ?? false,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const handleToggleFlag = (questionId: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        questionId,
        value: prev[questionId]?.value ?? '',
        flagged: !prev[questionId]?.flagged,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const handlePassageHighlight = (paragraphLabel: string) => {
    const selection = window.getSelection()?.toString().trim();
    if (!selection || selection.length < 3 || !activeSection) return;
    setHighlights((prev) => [
      ...prev.filter((h) => !(h.sectionId === activeSection.id && h.text === selection)),
      {
        sectionId: activeSection.id,
        paragraphLabel,
        text: selection,
        color: highlightColor,
      },
    ]);
    window.getSelection()?.removeAllRanges();
  };

  const jumpToParagraph = (label: string) => {
    const el = document.getElementById(`passage-para-${label}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const fontSizeClass =
    fontScale === 'sm' ? 'text-sm' : fontScale === 'lg' ? 'text-lg' : 'text-[15px]';

  if (!activeSection) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
        This test does not contain any sections yet.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Exam Control Header */}
      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge tone={mode === 'EXAM' ? 'red' : mode === 'DEMO' ? 'mint' : 'brand'}>
            {mode} MODE
          </Badge>
          <Badge tone="neutral">
            {test.track === 'GENERAL_TRAINING' ? 'General Training' : 'Academic'}
          </Badge>
          <h2 className="text-sm sm:text-base font-bold text-slate-900">{test.title}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isUntimed && !readOnly && (
            <div
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-sm font-semibold border',
                secondsLeft < 300
                  ? 'bg-red-50 border-red-200 text-red-700 animate-pulse'
                  : 'bg-slate-900 border-slate-900 text-white'
              )}
            >
              <Clock className="h-4 w-4" />
              {formatDurationClock(secondsLeft)}
            </div>
          )}

          <div className="inline-flex items-center rounded-lg border border-border bg-muted/60 p-0.5">
            <Type className="h-3.5 w-3.5 text-muted-foreground mx-1.5" />
            {(['sm', 'md', 'lg'] as const).map((sz) => (
              <Button
                key={sz}
                type="button"
                size="sm"
                variant={fontScale === sz ? 'secondary' : 'ghost'}
                onClick={() => setFontScale(sz)}
                className={cn(
                  'h-7 px-2 text-xs rounded-md uppercase font-medium',
                  fontScale === sz ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
                )}
              >
                {sz}
              </Button>
            ))}
          </div>

          <Button
            size="sm"
            variant={notesOpen ? 'secondary' : 'outline'}
            leftIcon={<StickyNote className="h-3.5 w-3.5" />}
            onClick={() => setNotesOpen((prev) => !prev)}
          >
            Notepad
          </Button>

          {!readOnly && (
            <Button
              size="sm"
              variant="primary"
              isLoading={isSubmitting}
              leftIcon={<Send className="h-3.5 w-3.5" />}
              onClick={() => setConfirmOpen(true)}
            >
              Submit ({answeredCount}/{allQuestions.length})
            </Button>
          )}
        </div>
      </div>

      {/* Section Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {sections.map((sec, idx) => (
            <Button
              key={sec.id}
              type="button"
              size="sm"
              variant={idx === activeSectionIndex ? 'primary' : 'outline'}
              onClick={() => setActiveSectionIndex(idx)}
              className="text-xs font-semibold"
            >
              {sec.title}
            </Button>
          ))}
        </div>
        <span className="text-xs text-muted-foreground font-medium">
          Answered {answeredCount} of {allQuestions.length} questions
        </span>
      </div>

      {notesOpen && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-900">Candidate Scratchpad Notes</span>
            <span className="text-[11px] text-amber-700">Saved automatically during active session</span>
          </div>
          <Textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Jot down keywords, paragraph summaries, or listening clues..."
            className="border-amber-200 bg-background text-xs focus-visible:ring-amber-400"
          />
        </div>
      )}

      {/* Mobile/Tablet Pane Switcher */}
      <div className="lg:hidden inline-flex items-center rounded-lg border border-border bg-muted/60 p-1 self-start">
        {(
          [
            { key: 'ALL', label: 'Split Stack' },
            {
              key: 'PASSAGE',
              label: activeSection.skill === 'LISTENING' ? 'Audio & Resources' : 'Passage',
            },
            { key: 'QUESTIONS', label: `Questions (${allQuestions.length})` },
          ] as const
        ).map((tab) => (
          <Button
            key={tab.key}
            type="button"
            size="sm"
            variant={mobilePane === tab.key ? 'secondary' : 'ghost'}
            onClick={() => setMobilePane(tab.key)}
            className={cn(
              'h-7 px-2.5 text-xs',
              mobilePane === tab.key ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
            )}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Split Screen Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Pane: Passage or Audio + Transcript */}
        <div
          className={cn(
            'lg:col-span-6 min-w-0 rounded-xl border border-slate-200 bg-white shadow-soft overflow-hidden flex-col lg:max-h-[72vh]',
            mobilePane === 'QUESTIONS' ? 'hidden lg:flex' : 'flex',
            mobilePane === 'ALL' ? 'max-h-[52vh] lg:max-h-[72vh]' : ''
          )}
        >
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-brand-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                {activeSection.skill === 'LISTENING' ? 'Listening Audio & Resources' : 'Reading Passage'}
              </span>
            </div>

            {activeSection.paragraphs && activeSection.paragraphs.length > 0 && (
              <div className="flex items-center gap-1.5">
                <Highlighter className="h-3.5 w-3.5 text-slate-500" />
                {(['yellow', 'mint', 'rose'] as const).map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={`Select ${color} highlight`}
                    onClick={() => setHighlightColor(color)}
                    className={cn(
                      'h-4 w-4 rounded-full border',
                      color === 'yellow' && 'bg-yellow-300 border-yellow-500',
                      color === 'mint' && 'bg-teal-300 border-teal-500',
                      color === 'rose' && 'bg-rose-300 border-rose-500',
                      highlightColor === color && 'ring-2 ring-slate-900 ring-offset-1'
                    )}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="p-4 sm:p-5 overflow-y-auto exam-scroll space-y-4">
            {activeSection.instructions && (
              <div className="rounded-lg bg-brand-50/70 border border-brand-100 px-3.5 py-2.5 text-xs text-brand-900">
                {activeSection.instructions}
              </div>
            )}

            {activeSection.skill === 'LISTENING' && (
              <div className="space-y-3">
                <AudioPlayer
                  audioUrl={activeSection.audioUrl}
                  accent={activeSection.accent}
                  transcript={activeSection.transcript}
                  examRestricted={mode === 'EXAM'}
                  maxReplays={activeSection.maxAudioReplays ?? 1}
                />

                {activeSection.transcript && activeSection.transcript.length > 0 && (
                  <div>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={mode === 'EXAM' && !readOnly}
                      leftIcon={<FileText className="h-3.5 w-3.5" />}
                      onClick={() => setShowTranscript((prev) => !prev)}
                    >
                      {mode === 'EXAM' && !readOnly
                        ? 'Transcript locked during Exam Mode'
                        : showTranscript
                          ? 'Hide Audio Transcript'
                          : 'View Audio Transcript'}
                    </Button>

                    {showTranscript && (mode !== 'EXAM' || readOnly) && (
                      <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2 max-h-72 overflow-y-auto exam-scroll">
                        {activeSection.transcript.map((line, idx) => (
                          <p key={idx} className="text-xs text-slate-700 leading-relaxed">
                            <span className="font-mono text-slate-400 mr-1.5">[{line.timestamp}]</span>
                            <strong className="text-slate-900">{line.speaker}:</strong> {line.text}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeSection.passageTitle && (
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900 font-serif">
                  {activeSection.passageTitle}
                </h3>
                {activeSection.passageSubtitle && (
                  <p className="text-xs italic text-slate-500">{activeSection.passageSubtitle}</p>
                )}
              </div>
            )}

            {activeSection.paragraphs && activeSection.paragraphs.length > 0 && (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {activeSection.paragraphs.map((p) => (
                    <Button
                      key={p.label}
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => jumpToParagraph(p.label)}
                      className="h-6 px-2 text-xs font-mono font-semibold"
                    >
                      ¶ {p.label}
                    </Button>
                  ))}
                </div>

                <div className={cn('space-y-4 font-serif text-slate-800 leading-relaxed', fontSizeClass)}>
                  {activeSection.paragraphs.map((para) => (
                    <div
                      key={para.label}
                      id={`passage-para-${para.label}`}
                      onMouseUp={() => handlePassageHighlight(para.label)}
                      className="rounded-lg p-2 hover:bg-slate-50/70 transition-colors"
                    >
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-brand-50 text-brand-700 font-sans text-xs font-bold mr-2">
                        {para.label}
                      </span>
                      <span>{renderHighlightedText(para.text, highlights.filter((h) => h.sectionId === activeSection.id && h.paragraphLabel === para.label))}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {highlights.filter((h) => h.sectionId === activeSection.id).length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Your Text Highlights (select passage text to highlight)
                  </p>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    onClick={() =>
                      setHighlights((prev) => prev.filter((h) => h.sectionId !== activeSection.id))
                    }
                    className="h-auto p-0 text-[11px] text-destructive"
                  >
                    Clear highlights
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {highlights
                    .filter((h) => h.sectionId === activeSection.id)
                    .map((h, i) => (
                      <span
                        key={i}
                        className="text-[11px] px-2 py-0.5 rounded bg-yellow-100 text-slate-800 border border-yellow-200 max-w-xs truncate"
                      >
                        ¶{h.paragraphLabel}: “{h.text}”
                      </span>
                    ))}
                </div>
              </div>
            )}

            {activeSection.vocabularyGlossary &&
              activeSection.vocabularyGlossary.length > 0 &&
              mode !== 'EXAM' && (
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <p className="text-xs font-semibold text-slate-700">
                    Vocabulary Lookup (Practice Aid — English &amp; বাংলা)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeSection.vocabularyGlossary.map((item) => (
                      <Button
                        key={item.term}
                        type="button"
                        size="sm"
                        variant="mint"
                        onClick={() => setGlossaryWord(item)}
                        className="h-7 px-2.5 rounded-full text-xs"
                      >
                        {item.term}
                      </Button>
                    ))}
                  </div>
                  {glossaryWord && (
                    <div className="rounded-lg bg-slate-900 text-white p-3 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">
                          {glossaryWord.term}{' '}
                          <span className="font-normal text-slate-300">
                            ({glossaryWord.partOfSpeech})
                          </span>
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setGlossaryWord(null)}
                          className="h-6 px-2 text-xs text-slate-300 hover:text-white hover:bg-slate-800"
                        >
                          Close
                        </Button>
                      </div>
                      <p className="text-slate-200">{glossaryWord.meaning}</p>
                      {glossaryWord.bnMeaning && (
                        <p className="text-mint-300">বাংলা অর্থ: {glossaryWord.bnMeaning}</p>
                      )}
                    </div>
                  )}
                </div>
              )}
          </div>
        </div>

        {/* Right Pane: Questions */}
        <div
          className={cn(
            'lg:col-span-6 min-w-0 space-y-4 lg:max-h-[72vh] lg:overflow-y-auto exam-scroll pr-0.5',
            mobilePane === 'PASSAGE' ? 'hidden lg:block' : 'block'
          )}
        >
          {activeSection.questionGroups.map((group) => (
            <QuestionGroupRenderer
              key={group.id}
              group={group}
              answers={answers}
              onAnswerChange={handleAnswerChange}
              onToggleFlag={handleToggleFlag}
              readOnly={readOnly}
              showAnswers={showAnswers}
              resultsByQuestionId={resultsByQuestionId}
              onJumpToParagraph={jumpToParagraph}
              activeQuestionId={activeQuestionId}
            />
          ))}
        </div>
      </div>

      {/* Question Navigator Palette */}
      <Card className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {allQuestions.map((q) => {
            const ans = answers[q.id];
            const isAnswered = Array.isArray(ans?.value)
              ? ans.value.length > 0
              : typeof ans?.value === 'string' && ans.value.trim().length > 0;
            const isFlagged = Boolean(ans?.flagged);
            return (
              <Button
                key={q.id}
                type="button"
                size="sm"
                variant={isAnswered ? 'primary' : 'outline'}
                onClick={() => {
                  setActiveSectionIndex(q.sectionIndex);
                  setActiveQuestionId(q.id);
                  window.setTimeout(() => {
                    document.getElementById(`question-anchor-${q.id}`)?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center',
                    });
                  }, 50);
                }}
                className={cn(
                  'h-7 min-w-7 px-1.5 rounded-md text-xs font-mono font-semibold',
                  isFlagged && 'ring-2 ring-amber-400 ring-offset-1',
                  activeQuestionId === q.id && 'ring-2 ring-ring'
                )}
              >
                {q.questionNumber}
              </Button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={activeSectionIndex === 0}
            onClick={() => setActiveSectionIndex((i) => Math.max(0, i - 1))}
          >
            Previous Section
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={activeSectionIndex >= sections.length - 1}
            onClick={() => setActiveSectionIndex((i) => Math.min(sections.length - 1, i + 1))}
          >
            Next Section
          </Button>
        </div>
      </Card>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm Test Submission"
        description="Review your completion summary before submitting your answers."
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Return to Test
            </Button>
            <Button
              variant="primary"
              isLoading={isSubmitting}
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={() => {
                setConfirmOpen(false);
                onSubmit({ answers, durationTakenSeconds: elapsedSeconds });
              }}
            >
              Confirm &amp; Submit
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-slate-600">
          <p>
            You have answered <strong className="text-slate-900">{answeredCount}</strong> of{' '}
            <strong className="text-slate-900">{allQuestions.length}</strong> questions.
          </p>
          {answeredCount < allQuestions.length && (
            <p className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
              {allQuestions.length - answeredCount} question(s) are currently unanswered. IELTS does not deduct marks for wrong answers.
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
}

function renderHighlightedText(
  text: string,
  highlights: Array<{ text: string; color: 'yellow' | 'mint' | 'rose' }>
) {
  if (!highlights.length) return text;
  let result: Array<string | JSX.Element> = [text];
  highlights.forEach((h, hIdx) => {
    const next: Array<string | JSX.Element> = [];
    result.forEach((segment, sIdx) => {
      if (typeof segment !== 'string') {
        next.push(segment);
        return;
      }
      const idx = segment.indexOf(h.text);
      if (idx === -1) {
        next.push(segment);
        return;
      }
      const before = segment.slice(0, idx);
      const match = segment.slice(idx, idx + h.text.length);
      const after = segment.slice(idx + h.text.length);
      if (before) next.push(before);
      const bgClass =
        h.color === 'mint'
          ? 'bg-teal-200/80'
          : h.color === 'rose'
            ? 'bg-rose-200/80'
            : 'bg-yellow-200/90';
      next.push(
        <mark key={`${hIdx}-${sIdx}`} className={cn('rounded px-0.5 text-slate-900', bgClass)}>
          {match}
        </mark>
      );
      if (after) next.push(after);
    });
    result = next;
  });
  return result;
}
