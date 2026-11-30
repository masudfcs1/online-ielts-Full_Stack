import { useState } from 'react';
import { Eye, Plus, Save, ShieldCheck, Trash2, UploadCloud } from 'lucide-react';
import { QUESTION_TYPE_LABELS } from '@/constants/app';
import type {
  DifficultyLevel,
  IeltsSkill,
  IeltsTest,
  IeltsTrack,
  PublishStatus,
  QuestionGroup,
  QuestionItem,
  QuestionType,
  TestCollectionType,
  TestSection,
} from '@/types/ielts.types';
import { Button } from '@/components/common/Button';
import { Badge, Card, CardContent, CardHeader } from '@/components/common/Card';
import { SelectField, TextField, TextareaField } from '@/components/forms/FormFields';
import { Input } from '@/components/ui/input';
import { ExamWorkspaceShell } from '@/components/exam/ExamWorkspaceShell';

interface DynamicQuestionBuilderProps {
  initialTest?: IeltsTest;
  onSaveDraft: (test: IeltsTest) => Promise<void> | void;
  onPublish: (test: IeltsTest) => Promise<void> | void;
  onUploadMedia?: (file: File, assetType: 'image' | 'audio' | 'video' | 'document') => Promise<string | undefined>;
  isSaving?: boolean;
}

const ALL_QUESTION_TYPES = Object.keys(QUESTION_TYPE_LABELS) as QuestionType[];

const createEmptyQuestion = (num: number, type: QuestionType): QuestionItem => ({
  id: `q-${Date.now()}-${num}`,
  questionNumber: num,
  type,
  prompt: '',
  marks: 1,
  wordLimit: type.includes('COMPLETION') || type === 'SHORT_ANSWER' ? 2 : undefined,
  options:
    type === 'MULTIPLE_CHOICE' || type === 'MULTIPLE_SELECTION' || type === 'LIST_SELECTION'
      ? [
          { id: `o-a-${Date.now()}`, label: 'A', text: '' },
          { id: `o-b-${Date.now()}`, label: 'B', text: '' },
          { id: `o-c-${Date.now()}`, label: 'C', text: '' },
          { id: `o-d-${Date.now()}`, label: 'D', text: '' },
        ]
      : undefined,
  correctAnswers: type === 'TRUE_FALSE_NOT_GIVEN' ? ['TRUE'] : type === 'YES_NO_NOT_GIVEN' ? ['YES'] : [''],
  explanation: '',
  evidenceParagraph: 'A',
});

const createBlankTest = (): IeltsTest => ({
  id: `draft-${Date.now()}`,
  slug: `ielts-test-${Date.now()}`,
  title: 'New Academic Reading Practice Test',
  subtitle: '',
  categoryName: 'Academic Reading',
  skill: 'READING',
  track: 'ACADEMIC',
  collectionType: 'PRACTICE_TEST',
  difficulty: 'INTERMEDIATE',
  durationMinutes: 60,
  totalQuestions: 1,
  totalMarks: 1,
  isFree: false,
  status: 'DRAFT',
  tags: ['Academic'],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  sections: [
    {
      id: `sec-${Date.now()}`,
      order: 1,
      title: 'Passage 1',
      skill: 'READING',
      instructions: 'Read the passage and answer the questions below.',
      durationMinutes: 20,
      passageTitle: 'Untitled Passage',
      paragraphs: [
        {
          label: 'A',
          text: 'Paste or compose Paragraph A here. Add more labeled paragraphs below for student navigation.',
        },
      ],
      questionGroups: [
        {
          id: `grp-${Date.now()}`,
          title: 'Questions 1–1',
          instruction: 'Choose the correct answer.',
          type: 'TRUE_FALSE_NOT_GIVEN',
          startNumber: 1,
          endNumber: 1,
          questions: [createEmptyQuestion(1, 'TRUE_FALSE_NOT_GIVEN')],
        },
      ],
    },
  ],
});

export function DynamicQuestionBuilder({
  initialTest,
  onSaveDraft,
  onPublish,
  onUploadMedia,
  isSaving = false,
}: DynamicQuestionBuilderProps) {
  const [test, setTest] = useState<IeltsTest>(initialTest ?? createBlankTest);
  const [previewTab, setPreviewTab] = useState<'BUILDER' | 'STUDENT_PREVIEW' | 'ANSWER_PREVIEW'>('BUILDER');
  const [activeSecIdx, setActiveSecIdx] = useState(0);

  const activeSection = test.sections[activeSecIdx] ?? test.sections[0];

  const syncTestTotals = (nextSections: TestSection[]): IeltsTest => {
    const totalQuestions = nextSections.reduce(
      (sum, sec) => sum + sec.questionGroups.reduce((gSum, g) => gSum + g.questions.length, 0),
      0
    );
    const totalMarks = nextSections.reduce(
      (sum, sec) =>
        sum +
        sec.questionGroups.reduce(
          (gSum, g) => gSum + g.questions.reduce((qSum, q) => qSum + (q.marks || 1), 0),
          0
        ),
      0
    );
    return { ...test, sections: nextSections, totalQuestions, totalMarks };
  };

  const updateActiveSection = (updater: (sec: TestSection) => TestSection) => {
    const nextSections = test.sections.map((sec, idx) =>
      idx === activeSecIdx ? updater(sec) : sec
    );
    setTest(syncTestTotals(nextSections));
  };

  const addSection = () => {
    const nextSkill: Exclude<IeltsSkill, 'FULL_MOCK'> =
      test.skill === 'FULL_MOCK' ? 'READING' : test.skill;
    const newSec: TestSection = {
      id: `sec-${Date.now()}`,
      order: test.sections.length + 1,
      title: `Section ${test.sections.length + 1}`,
      skill: nextSkill,
      instructions: 'Complete all questions in this section.',
      durationMinutes: 20,
      passageTitle: nextSkill === 'READING' ? `Passage ${test.sections.length + 1}` : undefined,
      paragraphs: nextSkill === 'READING' ? [{ label: 'A', text: '' }] : undefined,
      questionGroups: [],
    };
    const nextSections = [...test.sections, newSec];
    setTest(syncTestTotals(nextSections));
    setActiveSecIdx(nextSections.length - 1);
  };

  const addQuestionGroup = (type: QuestionType) => {
    const startNumber = test.totalQuestions + 1;
    const isMatching =
      type.startsWith('MATCHING_') || type === 'MAP_DIAGRAM_LABELLING';
    const newGroup: QuestionGroup = {
      id: `grp-${Date.now()}`,
      title: QUESTION_TYPE_LABELS[type],
      instruction: `Answer using ${QUESTION_TYPE_LABELS[type]} rules.`,
      type,
      startNumber,
      endNumber: startNumber,
      sharedOptions: isMatching
        ? [
            { id: `so-1-${Date.now()}`, label: 'i', text: '' },
            { id: `so-2-${Date.now()}`, label: 'ii', text: '' },
          ]
        : undefined,
      questions: [createEmptyQuestion(startNumber, type)],
    };
    updateActiveSection((sec) => ({
      ...sec,
      questionGroups: [...sec.questionGroups, newGroup],
    }));
  };

  const updateGroup = (groupId: string, updater: (group: QuestionGroup) => QuestionGroup) => {
    updateActiveSection((sec) => ({
      ...sec,
      questionGroups: sec.questionGroups.map((g) => (g.id === groupId ? updater(g) : g)),
    }));
  };

  const handleMediaFile = async (
    event: React.ChangeEvent<HTMLInputElement>,
    assetType: 'image' | 'audio'
  ) => {
    const file = event.target.files?.[0];
    if (!file || !onUploadMedia) return;
    const uploadedUrl = await onUploadMedia(file, assetType);
    if (uploadedUrl && activeSection) {
      updateActiveSection((sec) => ({
        ...sec,
        ...(assetType === 'audio' ? { audioUrl: uploadedUrl } : { writingImageUrl: uploadedUrl }),
      }));
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <Card>
        <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: 'BUILDER', label: '1. Builder Editor', icon: Save },
                { key: 'STUDENT_PREVIEW', label: '2. Student Preview', icon: Eye },
                { key: 'ANSWER_PREVIEW', label: '3. Admin Answer Preview', icon: ShieldCheck },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <Button
                  key={tab.key}
                  size="sm"
                  variant={previewTab === tab.key ? 'primary' : 'outline'}
                  leftIcon={<Icon className="h-3.5 w-3.5" />}
                  onClick={() => setPreviewTab(tab.key)}
                >
                  {tab.label}
                </Button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="neutral">{test.totalQuestions} Questions</Badge>
            <Badge tone="brand">{test.totalMarks} Marks</Badge>
            <Button
              size="sm"
              variant="outline"
              isLoading={isSaving}
              onClick={() => void onSaveDraft({ ...test, status: 'DRAFT' })}
            >
              Save Draft
            </Button>
            <Button
              size="sm"
              variant="mint"
              isLoading={isSaving}
              onClick={() => void onPublish({ ...test, status: 'PUBLISHED' as PublishStatus })}
            >
              Publish Test
            </Button>
          </div>
        </CardContent>
      </Card>

      {previewTab === 'STUDENT_PREVIEW' && (
        <ExamWorkspaceShell
          test={test}
          mode="PRACTICE"
          onSubmit={() => {
            setPreviewTab('ANSWER_PREVIEW');
          }}
        />
      )}

      {previewTab === 'ANSWER_PREVIEW' && (
        <ExamWorkspaceShell
          test={test}
          mode="PRACTICE"
          readOnly
          showAnswers
          onSubmit={() => undefined}
        />
      )}

      {previewTab === 'BUILDER' && (
        <div className="space-y-4">
          {/* Test Metadata */}
          <Card>
            <CardHeader>
              <h3 className="text-sm font-bold text-slate-900">
                Test Configuration &amp; Classification
              </h3>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <TextField
                label="Test Title"
                value={test.title}
                onChange={(e) => setTest({ ...test, title: e.target.value })}
              />
              <SelectField
                label="IELTS Track"
                value={test.track}
                onChange={(e) => setTest({ ...test, track: e.target.value as IeltsTrack })}
                options={[
                  { value: 'ACADEMIC', label: 'Academic' },
                  { value: 'GENERAL_TRAINING', label: 'General Training' },
                  { value: 'BOTH', label: 'Both Tracks' },
                ]}
              />
              <SelectField
                label="Primary Module"
                value={test.skill}
                onChange={(e) => setTest({ ...test, skill: e.target.value as IeltsSkill })}
                options={[
                  { value: 'READING', label: 'Reading' },
                  { value: 'LISTENING', label: 'Listening' },
                  { value: 'WRITING', label: 'Writing' },
                  { value: 'SPEAKING', label: 'Speaking' },
                  { value: 'FULL_MOCK', label: 'Full Mock Exam' },
                ]}
              />
              <SelectField
                label="Collection Type"
                value={test.collectionType}
                onChange={(e) =>
                  setTest({ ...test, collectionType: e.target.value as TestCollectionType })
                }
                options={[
                  { value: 'PRACTICE_TEST', label: 'Practice Test' },
                  { value: 'FULL_MOCK', label: 'Full Mock Test' },
                  { value: 'PREVIOUS_TEST', label: 'Previous IELTS Test' },
                  { value: 'QUESTION_DRILL', label: 'Question-Type Drill' },
                ]}
              />
              <SelectField
                label="Difficulty Level"
                value={test.difficulty}
                onChange={(e) =>
                  setTest({ ...test, difficulty: e.target.value as DifficultyLevel })
                }
                options={[
                  { value: 'FOUNDATION', label: 'Foundation (Band 5.0–6.0)' },
                  { value: 'INTERMEDIATE', label: 'Intermediate (Band 6.0–7.0)' },
                  { value: 'ADVANCED', label: 'Advanced (Band 7.0–8.0)' },
                  { value: 'BAND_8_PLUS', label: 'Band 8.0+' },
                ]}
              />
              <TextField
                label="Exam Duration (minutes)"
                type="number"
                min={5}
                max={240}
                value={test.durationMinutes}
                onChange={(e) =>
                  setTest({ ...test, durationMinutes: Number(e.target.value) || 20 })
                }
              />
            </CardContent>
          </Card>

          {/* Section Switcher & Editor */}
          <div className="flex flex-wrap items-center gap-2">
            {test.sections.map((sec, idx) => (
              <Button
                key={sec.id}
                size="sm"
                variant={idx === activeSecIdx ? 'secondary' : 'outline'}
                onClick={() => setActiveSecIdx(idx)}
              >
                {sec.title}
              </Button>
            ))}
            <Button size="sm" variant="outline" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={addSection}>
              Add Section
            </Button>
          </div>

          {activeSection && (
            <Card>
              <CardHeader className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Section Editor — {activeSection.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Configure passage paragraphs, audio/media uploads, and dynamic question groups.
                  </p>
                </div>
                <SelectField
                  value={activeSection.skill}
                  onChange={(e) =>
                    updateActiveSection((sec) => ({
                      ...sec,
                      skill: e.target.value as Exclude<IeltsSkill, 'FULL_MOCK'>,
                    }))
                  }
                  options={[
                    { value: 'READING', label: 'Reading Section' },
                    { value: 'LISTENING', label: 'Listening Section' },
                    { value: 'WRITING', label: 'Writing Task' },
                    { value: 'SPEAKING', label: 'Speaking Part' },
                  ]}
                />
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <TextField
                    label="Section Title"
                    value={activeSection.title}
                    onChange={(e) =>
                      updateActiveSection((sec) => ({ ...sec, title: e.target.value }))
                    }
                  />
                  <TextField
                    label="Section Instructions"
                    value={activeSection.instructions}
                    onChange={(e) =>
                      updateActiveSection((sec) => ({ ...sec, instructions: e.target.value }))
                    }
                  />
                </div>

                {activeSection.skill === 'READING' && (
                  <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Reading Passage &amp; Labeled Paragraphs
                      </h4>
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<Plus className="h-3.5 w-3.5" />}
                        onClick={() =>
                          updateActiveSection((sec) => {
                            const nextLabel = String.fromCharCode(
                              65 + (sec.paragraphs?.length || 0)
                            );
                            return {
                              ...sec,
                              paragraphs: [...(sec.paragraphs || []), { label: nextLabel, text: '' }],
                            };
                          })
                        }
                      >
                        Add Paragraph
                      </Button>
                    </div>
                    <TextField
                      label="Passage Headline"
                      value={activeSection.passageTitle || ''}
                      onChange={(e) =>
                        updateActiveSection((sec) => ({ ...sec, passageTitle: e.target.value }))
                      }
                    />
                    {(activeSection.paragraphs || []).map((para, pIdx) => (
                      <div key={para.label} className="flex items-start gap-2">
                        <span className="mt-2 px-2 py-1 rounded bg-slate-900 text-white text-xs font-mono font-bold">
                          {para.label}
                        </span>
                        <div className="flex-1">
                          <TextareaField
                            rows={3}
                            value={para.text}
                            placeholder={`Enter paragraph ${para.label} text...`}
                            onChange={(e) =>
                              updateActiveSection((sec) => ({
                                ...sec,
                                paragraphs: (sec.paragraphs || []).map((p, idx) =>
                                  idx === pIdx ? { ...p, text: e.target.value } : p
                                ),
                              }))
                            }
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeSection.skill === 'LISTENING' && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <TextField
                        label="Audio URL"
                        value={activeSection.audioUrl || ''}
                        placeholder="/uploads/audio/section-1.mp3"
                        onChange={(e) =>
                          updateActiveSection((sec) => ({ ...sec, audioUrl: e.target.value }))
                        }
                      />
                      <TextField
                        label="Speaker Accent"
                        value={activeSection.accent || 'British English'}
                        onChange={(e) =>
                          updateActiveSection((sec) => ({ ...sec, accent: e.target.value }))
                        }
                      />
                    </div>
                    {onUploadMedia && (
                      <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-50">
                        <UploadCloud className="h-4 w-4 text-brand-600" />
                        Upload Listening Audio (POST /admin/media/upload)
                        <input
                          type="file"
                          accept="audio/*"
                          className="sr-only"
                          onChange={(e) => void handleMediaFile(e, 'audio')}
                        />
                      </label>
                    )}
                  </div>
                )}

                {/* Dynamic Question Groups */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-900">
                      Question Groups ({activeSection.questionGroups.length})
                    </h4>
                    <div className="flex flex-wrap items-center gap-2">
                      {(
                        [
                          'MULTIPLE_CHOICE',
                          'TRUE_FALSE_NOT_GIVEN',
                          'MATCHING_HEADINGS',
                          'SUMMARY_COMPLETION',
                          'FORM_COMPLETION',
                          'SHORT_ANSWER',
                        ] as QuestionType[]
                      ).map((qType) => (
                        <Button
                          key={qType}
                          size="sm"
                          variant="outline"
                          leftIcon={<Plus className="h-3 w-3" />}
                          onClick={() => addQuestionGroup(qType)}
                        >
                          {QUESTION_TYPE_LABELS[qType]}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {activeSection.questionGroups.map((group) => (
                    <div
                      key={group.id}
                      className="rounded-xl border border-slate-200 bg-white p-4 space-y-4 shadow-xs"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <TextField
                          label="Group Title"
                          value={group.title}
                          onChange={(e) =>
                            updateGroup(group.id, (g) => ({ ...g, title: e.target.value }))
                          }
                        />
                        <SelectField
                          label="Question Type"
                          value={group.type}
                          onChange={(e) => {
                            const nextType = e.target.value as QuestionType;
                            updateGroup(group.id, (g) => ({
                              ...g,
                              type: nextType,
                              questions: g.questions.map((q) => ({ ...q, type: nextType })),
                            }));
                          }}
                          options={ALL_QUESTION_TYPES.map((t) => ({
                            value: t,
                            label: QUESTION_TYPE_LABELS[t],
                          }))}
                        />
                        <TextField
                          label="Group Instruction"
                          value={group.instruction}
                          onChange={(e) =>
                            updateGroup(group.id, (g) => ({ ...g, instruction: e.target.value }))
                          }
                        />
                      </div>

                      {/* Shared Options Bank for Matching types */}
                      {group.sharedOptions && (
                        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-700">
                              Shared Headings / Options Bank
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                updateGroup(group.id, (g) => ({
                                  ...g,
                                  sharedOptions: [
                                    ...(g.sharedOptions || []),
                                    {
                                      id: `so-${Date.now()}`,
                                      label: String((g.sharedOptions?.length || 0) + 1),
                                      text: '',
                                    },
                                  ],
                                }))
                              }
                            >
                              Add Option
                            </Button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {group.sharedOptions.map((opt, oIdx) => (
                              <div key={opt.id} className="flex items-center gap-2">
                                <Input
                                  value={opt.label}
                                  onChange={(e) =>
                                    updateGroup(group.id, (g) => ({
                                      ...g,
                                      sharedOptions: (g.sharedOptions || []).map((o, i) =>
                                        i === oIdx ? { ...o, label: e.target.value } : o
                                      ),
                                    }))
                                  }
                                  className="w-12 h-9 px-2 text-xs font-mono text-center"
                                />
                                <Input
                                  value={opt.text}
                                  placeholder="Heading or feature text..."
                                  onChange={(e) =>
                                    updateGroup(group.id, (g) => ({
                                      ...g,
                                      sharedOptions: (g.sharedOptions || []).map((o, i) =>
                                        i === oIdx ? { ...o, text: e.target.value } : o
                                      ),
                                    }))
                                  }
                                  className="flex-1 h-9 px-2.5 text-xs"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Individual Questions inside Group */}
                      <div className="space-y-3">
                        {group.questions.map((q, qIdx) => (
                          <div
                            key={q.id}
                            className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 space-y-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900">
                                Question #{q.questionNumber}
                              </span>
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                aria-label="Remove question"
                                onClick={() =>
                                  updateGroup(group.id, (g) => ({
                                    ...g,
                                    questions: g.questions.filter((item) => item.id !== q.id),
                                  }))
                                }
                                className="h-7 w-7 text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                              <div className="md:col-span-3">
                                <TextField
                                  label="Question Prompt"
                                  value={q.prompt}
                                  placeholder="Enter statement, stem, or blank sentence..."
                                  onChange={(e) =>
                                    updateGroup(group.id, (g) => ({
                                      ...g,
                                      questions: g.questions.map((item, i) =>
                                        i === qIdx ? { ...item, prompt: e.target.value } : item
                                      ),
                                    }))
                                  }
                                />
                              </div>
                              <TextField
                                label="Marks"
                                type="number"
                                min={1}
                                max={5}
                                value={q.marks}
                                onChange={(e) =>
                                  updateGroup(group.id, (g) => ({
                                    ...g,
                                    questions: g.questions.map((item, i) =>
                                      i === qIdx
                                        ? { ...item, marks: Number(e.target.value) || 1 }
                                        : item
                                    ),
                                  }))
                                }
                              />
                            </div>

                            {/* Type-specific Answer & Options Editor */}
                            {q.options && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {q.options.map((opt, optIdx) => (
                                  <div key={opt.id} className="flex items-center gap-2">
                                    <span className="font-mono text-xs font-bold text-brand-700 w-5">
                                      {opt.label}
                                    </span>
                                    <Input
                                      value={opt.text}
                                      placeholder={`Option ${opt.label}`}
                                      onChange={(e) =>
                                        updateGroup(group.id, (g) => ({
                                          ...g,
                                          questions: g.questions.map((item, i) =>
                                            i === qIdx
                                              ? {
                                                  ...item,
                                                  options: (item.options || []).map((o, j) =>
                                                    j === optIdx ? { ...o, text: e.target.value } : o
                                                  ),
                                                }
                                              : item
                                          ),
                                        }))
                                      }
                                      className="flex-1 h-8 px-2.5 text-xs"
                                    />
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              {q.type === 'TRUE_FALSE_NOT_GIVEN' || q.type === 'YES_NO_NOT_GIVEN' ? (
                                <SelectField
                                  label="Correct Answer"
                                  value={q.correctAnswers?.[0] || ''}
                                  onChange={(e) =>
                                    updateGroup(group.id, (g) => ({
                                      ...g,
                                      questions: g.questions.map((item, i) =>
                                        i === qIdx
                                          ? { ...item, correctAnswers: [e.target.value] }
                                          : item
                                      ),
                                    }))
                                  }
                                  options={
                                    q.type === 'TRUE_FALSE_NOT_GIVEN'
                                      ? [
                                          { value: 'TRUE', label: 'TRUE' },
                                          { value: 'FALSE', label: 'FALSE' },
                                          { value: 'NOT GIVEN', label: 'NOT GIVEN' },
                                        ]
                                      : [
                                          { value: 'YES', label: 'YES' },
                                          { value: 'NO', label: 'NO' },
                                          { value: 'NOT GIVEN', label: 'NOT GIVEN' },
                                        ]
                                  }
                                />
                              ) : (
                                <TextField
                                  label="Accepted Correct Answers (comma-separated)"
                                  value={(q.correctAnswers || []).join(', ')}
                                  onChange={(e) =>
                                    updateGroup(group.id, (g) => ({
                                      ...g,
                                      questions: g.questions.map((item, i) =>
                                        i === qIdx
                                          ? {
                                              ...item,
                                              correctAnswers: e.target.value
                                                .split(',')
                                                .map((s) => s.trim())
                                                .filter(Boolean),
                                            }
                                          : item
                                      ),
                                    }))
                                  }
                                />
                              )}

                              <TextField
                                label="Evidence Paragraph"
                                value={q.evidenceParagraph || ''}
                                onChange={(e) =>
                                  updateGroup(group.id, (g) => ({
                                    ...g,
                                    questions: g.questions.map((item, i) =>
                                      i === qIdx
                                        ? { ...item, evidenceParagraph: e.target.value }
                                        : item
                                    ),
                                  }))
                                }
                              />

                              <TextField
                                label="Answer Explanation"
                                value={q.explanation || ''}
                                onChange={(e) =>
                                  updateGroup(group.id, (g) => ({
                                    ...g,
                                    questions: g.questions.map((item, i) =>
                                      i === qIdx ? { ...item, explanation: e.target.value } : item
                                    ),
                                  }))
                                }
                              />
                            </div>
                          </div>
                        ))}

                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={<Plus className="h-3.5 w-3.5" />}
                          onClick={() =>
                            updateGroup(group.id, (g) => {
                              const nextNum = test.totalQuestions + 1;
                              return {
                                ...g,
                                endNumber: nextNum,
                                questions: [...g.questions, createEmptyQuestion(nextNum, g.type)],
                              };
                            })
                          }
                        >
                          Add Question to Group
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
