import { CheckCircle2, Flag, HelpCircle, XCircle } from 'lucide-react';
import type {
  QuestionGroup,
  QuestionItem,
  QuestionResultDetail,
  TestAttemptAnswer,
} from '@/types/ielts.types';
import { QUESTION_TYPE_LABELS } from '@/constants/app';
import { Badge } from '@/components/common/Card';
import { sanitizeHtml } from '@/utils/sanitize';
import { cn } from '@/utils/format';

interface QuestionGroupRendererProps {
  group: QuestionGroup;
  answers: Record<string, TestAttemptAnswer>;
  onAnswerChange: (questionId: string, value: string | string[]) => void;
  onToggleFlag?: (questionId: string) => void;
  readOnly?: boolean;
  showAnswers?: boolean;
  resultsByQuestionId?: Record<string, QuestionResultDetail>;
  onJumpToParagraph?: (paragraphLabel: string) => void;
  activeQuestionId?: string;
}

const TFNG_OPTIONS = ['TRUE', 'FALSE', 'NOT GIVEN'];
const YNNG_OPTIONS = ['YES', 'NO', 'NOT GIVEN'];

export function QuestionGroupRenderer({
  group,
  answers,
  onAnswerChange,
  onToggleFlag,
  readOnly = false,
  showAnswers = false,
  resultsByQuestionId,
  onJumpToParagraph,
  activeQuestionId,
}: QuestionGroupRendererProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Questions {group.startNumber}–{group.endNumber}: {group.title}
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">{group.instruction}</p>
        </div>
        <Badge tone="brand">{QUESTION_TYPE_LABELS[group.type] || group.type}</Badge>
      </div>

      {group.sharedOptions && group.sharedOptions.length > 0 && (
        <div className="mx-4 mt-4 rounded-lg border border-slate-200 bg-slate-50/70 p-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Options / Headings Bank
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-700">
            {group.sharedOptions.map((opt) => (
              <div key={opt.id} className="flex items-start gap-2">
                <span className="font-mono font-bold text-brand-700 shrink-0">{opt.label}</span>
                <span>{opt.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {group.diagramImageUrl && (
        <div className="mx-4 mt-4 rounded-lg border border-slate-200 p-3 bg-slate-50">
          <img
            src={group.diagramImageUrl}
            alt={`${group.title} diagram`}
            className="max-h-72 mx-auto rounded object-contain"
          />
        </div>
      )}

      {group.sharedContextHtml && (
        <div
          className="mx-4 mt-4 rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 text-sm text-slate-700 prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(group.sharedContextHtml) }}
        />
      )}

      <div className="divide-y divide-slate-100">
        {group.questions.map((question) => (
          <QuestionRow
            key={question.id}
            question={question}
            sharedOptions={group.sharedOptions}
            answer={answers[question.id]}
            onAnswerChange={onAnswerChange}
            onToggleFlag={onToggleFlag}
            readOnly={readOnly}
            showAnswers={showAnswers}
            result={resultsByQuestionId?.[question.id]}
            onJumpToParagraph={onJumpToParagraph}
            isActive={activeQuestionId === question.id}
          />
        ))}
      </div>
    </section>
  );
}

function QuestionRow({
  question,
  sharedOptions,
  answer,
  onAnswerChange,
  onToggleFlag,
  readOnly,
  showAnswers,
  result,
  onJumpToParagraph,
  isActive,
}: {
  question: QuestionItem;
  sharedOptions?: QuestionGroup['sharedOptions'];
  answer?: TestAttemptAnswer;
  onAnswerChange: (questionId: string, value: string | string[]) => void;
  onToggleFlag?: (questionId: string) => void;
  readOnly: boolean;
  showAnswers: boolean;
  result?: QuestionResultDetail;
  onJumpToParagraph?: (paragraphLabel: string) => void;
  isActive: boolean;
}) {
  const value = answer?.value ?? '';
  const options = question.options && question.options.length > 0 ? question.options : sharedOptions;

  const renderInput = () => {
    switch (question.type) {
      case 'TRUE_FALSE_NOT_GIVEN':
      case 'YES_NO_NOT_GIVEN': {
        const choices = question.type === 'TRUE_FALSE_NOT_GIVEN' ? TFNG_OPTIONS : YNNG_OPTIONS;
        return (
          <div className="flex flex-wrap gap-2">
            {choices.map((choice) => {
              const selected = value === choice;
              return (
                <button
                  key={choice}
                  type="button"
                  disabled={readOnly}
                  onClick={() => onAnswerChange(question.id, choice)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors',
                    selected
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50',
                    readOnly && 'opacity-80 cursor-default'
                  )}
                >
                  {choice}
                </button>
              );
            })}
          </div>
        );
      }

      case 'MULTIPLE_CHOICE':
      case 'LIST_SELECTION': {
        return (
          <div className="space-y-2">
            {(options || []).map((opt) => {
              const checked = value === opt.label;
              return (
                <label
                  key={opt.id}
                  className={cn(
                    'flex items-start gap-2.5 rounded-lg border p-2.5 text-sm cursor-pointer transition-colors',
                    checked
                      ? 'border-brand-500 bg-brand-50/60 text-slate-900'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700',
                    readOnly && 'cursor-default'
                  )}
                >
                  <input
                    type="radio"
                    name={`q-${question.id}`}
                    value={opt.label}
                    checked={checked}
                    disabled={readOnly}
                    onChange={() => onAnswerChange(question.id, opt.label)}
                    className="mt-0.5 text-brand-600 focus:ring-brand-500"
                  />
                  <span>
                    <strong className="font-mono text-xs mr-1.5 text-brand-700">{opt.label}</strong>
                    {opt.text}
                  </span>
                </label>
              );
            })}
          </div>
        );
      }

      case 'MULTIPLE_SELECTION': {
        const selectedList = Array.isArray(value) ? value : [];
        const maxSel = question.maxSelections || 2;
        const toggleOption = (label: string) => {
          if (selectedList.includes(label)) {
            onAnswerChange(
              question.id,
              selectedList.filter((item) => item !== label)
            );
          } else if (selectedList.length < maxSel) {
            onAnswerChange(question.id, [...selectedList, label]);
          }
        };
        return (
          <div className="space-y-2">
            <p className="text-[11px] text-slate-500">
              Select up to {maxSel} options ({selectedList.length}/{maxSel} selected)
            </p>
            {(options || []).map((opt) => {
              const checked = selectedList.includes(opt.label);
              return (
                <label
                  key={opt.id}
                  className={cn(
                    'flex items-start gap-2.5 rounded-lg border p-2.5 text-sm cursor-pointer',
                    checked ? 'border-brand-500 bg-brand-50/60' : 'border-slate-200 hover:bg-slate-50'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={readOnly || (!checked && selectedList.length >= maxSel)}
                    onChange={() => toggleOption(opt.label)}
                    className="mt-0.5 rounded text-brand-600 focus:ring-brand-500"
                  />
                  <span>
                    <strong className="font-mono text-xs mr-1.5 text-brand-700">{opt.label}</strong>
                    {opt.text}
                  </span>
                </label>
              );
            })}
          </div>
        );
      }

      case 'MATCHING_HEADINGS':
      case 'MATCHING_INFORMATION':
      case 'MATCHING_FEATURES':
      case 'MATCHING_SENTENCE_ENDINGS':
      case 'MAP_DIAGRAM_LABELLING': {
        if (options && options.length > 0) {
          return (
            <select
              value={typeof value === 'string' ? value : ''}
              disabled={readOnly}
              onChange={(e) => onAnswerChange(question.id, e.target.value)}
              aria-label={`Answer for question ${question.questionNumber}`}
              className="w-full sm:w-80 h-9 px-3 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 focus:border-brand-500 focus:outline-none"
            >
              <option value="">Select matching option...</option>
              {options.map((opt) => (
                <option key={opt.id} value={opt.label}>
                  {opt.label} — {opt.text}
                </option>
              ))}
            </select>
          );
        }
        return (
          <input
            type="text"
            value={typeof value === 'string' ? value : ''}
            disabled={readOnly}
            onChange={(e) => onAnswerChange(question.id, e.target.value)}
            placeholder="Enter option letter..."
            className="w-full sm:w-56 h-9 px-3 rounded-lg border border-slate-300 text-sm"
          />
        );
      }

      default: {
        // Completion & Short Answer types:
        // SENTENCE_COMPLETION, SUMMARY_COMPLETION, NOTE_COMPLETION, TABLE_COMPLETION,
        // FLOW_CHART_COMPLETION, DIAGRAM_LABEL_COMPLETION, SHORT_ANSWER, FORM_COMPLETION
        return (
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={typeof value === 'string' ? value : ''}
              disabled={readOnly}
              onChange={(e) => onAnswerChange(question.id, e.target.value)}
              placeholder={
                question.wordLimit
                  ? `Type answer (max ${question.wordLimit} word${question.wordLimit > 1 ? 's' : ''})...`
                  : 'Type your answer...'
              }
              aria-label={`Answer for question ${question.questionNumber}`}
              className="w-full sm:w-80 h-9 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
            />
            {question.wordLimit && (
              <span className="text-[11px] font-mono text-slate-500">
                Max {question.wordLimit} word(s)
              </span>
            )}
          </div>
        );
      }
    }
  };

  return (
    <div
      id={`question-anchor-${question.id}`}
      className={cn(
        'p-4 space-y-3 transition-colors',
        isActive && 'bg-brand-50/30',
        result && (result.isCorrect ? 'bg-mint-50/30' : 'bg-red-50/30')
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="inline-flex h-6 min-w-6 px-1.5 items-center justify-center rounded-md bg-slate-900 text-white text-xs font-mono font-semibold shrink-0 mt-0.5">
            {question.questionNumber}
          </span>
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-900 leading-relaxed">{question.prompt}</p>
            {question.subLabel && (
              <p className="text-xs text-slate-500">{question.subLabel}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-mono text-slate-400">{question.marks}m</span>
          {onToggleFlag && !readOnly && (
            <button
              type="button"
              onClick={() => onToggleFlag(question.id)}
              aria-label={`Mark question ${question.questionNumber} for review`}
              className={cn(
                'p-1.5 rounded-lg border transition-colors',
                answer?.flagged
                  ? 'bg-amber-100 border-amber-300 text-amber-800'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'
              )}
            >
              <Flag className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="pl-8">{renderInput()}</div>

      {(showAnswers || result) && (
        <div className="ml-8 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {result ? (
                result.isCorrect ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-mint-700">
                    <CheckCircle2 className="h-4 w-4" /> Correct (+{result.marksAwarded} mark)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                    <XCircle className="h-4 w-4" /> Incorrect (0/{result.maxMarks})
                  </span>
                )
              ) : (
                <span className="inline-flex items-center gap-1 font-semibold text-brand-700">
                  <HelpCircle className="h-4 w-4" /> Admin Answer Key
                </span>
              )}
              <span className="font-mono font-semibold text-slate-900">
                Accepted: {(result?.correctAnswers || question.correctAnswers || []).join(' / ') || 'N/A'}
              </span>
            </div>
            {(result?.evidenceParagraph || question.evidenceParagraph) && onJumpToParagraph && (
              <button
                type="button"
                onClick={() =>
                  onJumpToParagraph((result?.evidenceParagraph || question.evidenceParagraph)!)
                }
                className="text-brand-600 hover:underline font-medium"
              >
                Jump to Paragraph {result?.evidenceParagraph || question.evidenceParagraph}
              </button>
            )}
          </div>
          {(result?.explanation || question.explanation) && (
            <p className="text-slate-600 leading-relaxed">
              {result?.explanation || question.explanation}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
