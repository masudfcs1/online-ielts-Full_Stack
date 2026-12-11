export type IeltsTrack = 'ACADEMIC' | 'GENERAL_TRAINING' | 'BOTH';

export type IeltsSkill = 'READING' | 'LISTENING' | 'WRITING' | 'SPEAKING' | 'FULL_MOCK';

export type TestMode = 'PRACTICE' | 'EXAM' | 'DRILL' | 'DEMO';

export type TestCollectionType =
  | 'FULL_MOCK'
  | 'PRACTICE_TEST'
  | 'PREVIOUS_TEST'
  | 'INDIVIDUAL_SECTION'
  | 'QUESTION_DRILL'
  | 'DAILY_PRACTICE';

export type DifficultyLevel = 'FOUNDATION' | 'INTERMEDIATE' | 'ADVANCED' | 'BAND_8_PLUS';

export type PublishStatus = 'DRAFT' | 'REVIEW' | 'PUBLISHED' | 'ARCHIVED';

export type QuestionType =
  | 'MULTIPLE_CHOICE'
  | 'MULTIPLE_SELECTION'
  | 'TRUE_FALSE_NOT_GIVEN'
  | 'YES_NO_NOT_GIVEN'
  | 'MATCHING_HEADINGS'
  | 'MATCHING_INFORMATION'
  | 'MATCHING_FEATURES'
  | 'MATCHING_SENTENCE_ENDINGS'
  | 'SENTENCE_COMPLETION'
  | 'SUMMARY_COMPLETION'
  | 'NOTE_COMPLETION'
  | 'TABLE_COMPLETION'
  | 'FLOW_CHART_COMPLETION'
  | 'DIAGRAM_LABEL_COMPLETION'
  | 'SHORT_ANSWER'
  | 'LIST_SELECTION'
  | 'FORM_COMPLETION'
  | 'MAP_DIAGRAM_LABELLING';

export interface TestCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  skill: IeltsSkill;
  track: IeltsTrack;
  testsCount: number;
  isActive: boolean;
}

export interface QuestionOption {
  id: string;
  label: string;
  text: string;
}

export interface QuestionItem {
  id: string;
  questionNumber: number;
  type: QuestionType;
  prompt: string;
  subLabel?: string;
  wordLimit?: number;
  options?: QuestionOption[];
  correctAnswers?: string[];
  explanation?: string;
  evidenceParagraph?: string;
  marks: number;
  maxSelections?: number;
  blankKey?: string;
}

export interface QuestionGroup {
  id: string;
  title: string;
  instruction: string;
  type: QuestionType;
  startNumber: number;
  endNumber: number;
  sharedOptions?: QuestionOption[];
  sharedContextHtml?: string;
  diagramImageUrl?: string;
  questions: QuestionItem[];
}

export interface PassageParagraph {
  label: string;
  text: string;
}

export interface TestSection {
  id: string;
  order: number;
  title: string;
  skill: Exclude<IeltsSkill, 'FULL_MOCK'>;
  instructions: string;
  durationMinutes: number;
  // Reading
  passageTitle?: string;
  passageSubtitle?: string;
  paragraphs?: PassageParagraph[];
  vocabularyGlossary?: Array<{ term: string; partOfSpeech: string; meaning: string; bnMeaning?: string }>;
  // Listening
  audioUrl?: string;
  accent?: string;
  transcript?: Array<{ speaker: string; timestamp: string; text: string }>;
  maxAudioReplays?: number;
  // Writing
  writingTaskType?: 'TASK_1_ACADEMIC' | 'TASK_1_GT' | 'TASK_2';
  writingPrompt?: string;
  writingImageUrl?: string;
  minWords?: number;
  // Speaking
  speakingParts?: SpeakingPartPrompt[];
  // Question groups for Reading / Listening
  questionGroups: QuestionGroup[];
}

export interface IeltsTest {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  categoryId?: string;
  categoryName: string;
  skill: IeltsSkill;
  track: IeltsTrack;
  collectionType: TestCollectionType;
  sourceLabel?: string;
  year?: number;
  difficulty: DifficultyLevel;
  durationMinutes: number;
  totalQuestions: number;
  totalMarks: number;
  isFree: boolean;
  status: PublishStatus;
  tags: string[];
  hasCompleted?: boolean;
  bestBand?: number;
  inProgressAttemptId?: string;
  sections: TestSection[];
  createdAt: string;
  updatedAt: string;
}

export interface TestAttemptAnswer {
  questionId: string;
  value: string | string[];
  flagged?: boolean;
  updatedAt?: string;
}

export interface TestAttempt {
  id: string;
  testId: string;
  testTitle: string;
  skill: IeltsSkill;
  track: IeltsTrack;
  mode: TestMode;
  status: 'IN_PROGRESS' | 'SUBMITTED' | 'EVALUATED';
  startedAt: string;
  submittedAt?: string;
  remainingSeconds: number;
  answers: Record<string, TestAttemptAnswer>;
  highlights?: Array<{ sectionId: string; paragraphLabel: string; text: string; color: 'yellow' | 'mint' | 'rose' }>;
  notes?: string;
}

export interface QuestionResultDetail {
  questionId: string;
  questionNumber: number;
  type: QuestionType;
  prompt: string;
  userAnswer: string | string[] | null;
  correctAnswers: string[];
  isCorrect: boolean;
  marksAwarded: number;
  maxMarks: number;
  explanation: string;
  evidenceParagraph?: string;
}

export interface SkillScoreSummary {
  skill: Exclude<IeltsSkill, 'FULL_MOCK'>;
  rawScore?: number;
  maxRawScore?: number;
  estimatedBand: number;
  accuracyPercent?: number;
}

export interface TestAttemptResult {
  attemptId: string;
  testId: string;
  testTitle: string;
  track: IeltsTrack;
  skill: IeltsSkill;
  mode: TestMode;
  submittedAt: string;
  durationTakenSeconds: number;
  overallBand: number;
  rawScore: number;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  xpEarned: number;
  skillBreakdown: SkillScoreSummary[];
  sectionBreakdown: Array<{
    sectionId: string;
    sectionTitle: string;
    correct: number;
    total: number;
    accuracyPercent: number;
  }>;
  questionTypeBreakdown: Array<{
    type: QuestionType;
    correct: number;
    total: number;
    accuracyPercent: number;
  }>;
  strongestSkill?: string;
  weakestSkill?: string;
  recommendations: string[];
  questionResults: QuestionResultDetail[];
}

// Writing & AI Evaluation
export interface WritingCriterionScore {
  criterion:
    | 'TASK_ACHIEVEMENT_RESPONSE'
    | 'COHERENCE_AND_COHESION'
    | 'LEXICAL_RESOURCE'
    | 'GRAMMATICAL_RANGE_AND_ACCURACY';
  label: string;
  band: number;
  summary: string;
  strengths: string[];
  improvements: string[];
}

export interface WritingEvaluationResult {
  submissionId: string;
  overallEstimatedBand: number;
  isOfficialDisclaimer: string;
  wordCount: number;
  criteria: WritingCriterionScore[];
  grammarMistakes: Array<{ original: string; correction: string; explanation: string }>;
  vocabularyUpgrades: Array<{ basic: string; advanced: string; context: string }>;
  sentenceSuggestions: Array<{ original: string; improved: string; reason: string }>;
  paragraphFeedback: Array<{ paragraphIndex: number; feedback: string; focusArea: string }>;
  weaknesses: string[];
  nextSteps: string[];
  evaluatedAt: string;
}

export interface WritingSubmission {
  id: string;
  promptId: string;
  promptTitle: string;
  taskType: 'TASK_1_ACADEMIC' | 'TASK_1_GT' | 'TASK_2';
  track: IeltsTrack;
  contentHtml: string;
  plainText: string;
  wordCount: number;
  status: 'DRAFT' | 'SUBMITTED' | 'EVALUATED';
  durationSeconds: number;
  evaluation?: WritingEvaluationResult;
  createdAt: string;
  updatedAt: string;
}

export interface WritingModelAnswer {
  id: string;
  promptId: string;
  targetBand: number;
  title: string;
  contentHtml: string;
  examinerNotes: string;
  keyVocabulary: string[];
}

export interface WritingRewriteResponse {
  id: string;
  originalText: string;
  rewrittenText: string;
  targetBand: number;
  originalEstimatedBand: number;
  rewrittenEstimatedBand: number;
  sentenceChanges: Array<{
    original: string;
    rewritten: string;
    category: 'GRAMMAR' | 'VOCABULARY' | 'STRUCTURE' | 'COHESION';
    explanation: string;
  }>;
  summaryNotes: string[];
  createdAt: string;
}

// Speaking
export interface SpeakingPartPrompt {
  part: 1 | 2 | 3;
  title: string;
  topic: string;
  prepTimeSeconds: number;
  speakTimeSeconds: number;
  questions: string[];
  cueCardBullets?: string[];
  sampleAnswer?: string;
  keyVocabulary?: string[];
}

export interface SpeakingEvaluationResult {
  attemptId: string;
  overallEstimatedBand: number;
  isOfficialDisclaimer: string;
  criteria: Array<{
    label: 'Fluency and Coherence' | 'Lexical Resource' | 'Grammatical Range and Accuracy' | 'Pronunciation';
    band: number;
    feedback: string;
  }>;
  transcript: string;
  pronunciationNotes: string[];
  vocabularyRecommendations: Array<{ used: string; suggested: string; note: string }>;
  grammarCorrections: Array<{ spoken: string; corrected: string; rule: string }>;
  fluencySuggestions: string[];
  recommendedNextPractice: string;
  evaluatedAt: string;
}

export interface SpeakingAttempt {
  id: string;
  topicId: string;
  topicTitle: string;
  part: 1 | 2 | 3 | 'FULL';
  audioUrl?: string;
  durationSeconds: number;
  transcript?: string;
  status: 'RECORDED' | 'SUBMITTED' | 'EVALUATED';
  evaluation?: SpeakingEvaluationResult;
  createdAt: string;
}

// Study Plan
export interface StudyPlanConfig {
  currentBand: number;
  targetBand: number;
  track: IeltsTrack;
  examDate: string;
  dailyMinutes: number;
  preferredSkills: Array<Exclude<IeltsSkill, 'FULL_MOCK'>>;
}

export interface StudyPlanTask {
  id: string;
  scheduledDate: string;
  title: string;
  description: string;
  skill: IeltsSkill;
  estimatedMinutes: number;
  targetRoute: string;
  completed: boolean;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface StudyPlan {
  id: string;
  config: StudyPlanConfig;
  progressPercent: number;
  daysRemaining: number;
  weakSkills: string[];
  weeklyTasks: StudyPlanTask[];
  updatedAt: string;
}

// Library, Grammar, Vocabulary
export interface LearningLesson {
  id: string;
  title: string;
  slug: string;
  module: 'LISTENING' | 'READING' | 'WRITING' | 'SPEAKING' | 'GRAMMAR' | 'VOCABULARY' | 'STRATEGY';
  track: IeltsTrack;
  durationMinutes: number;
  videoUrl?: string;
  thumbnailUrl?: string;
  summary: string;
  englishNotesHtml: string;
  bengaliNotesHtml?: string;
  tags: string[];
  isFree: boolean;
  completed?: boolean;
  status: PublishStatus;
}

export interface GrammarLesson {
  id: string;
  category: string;
  title: string;
  level: DifficultyLevel;
  englishExplanation: string;
  bengaliExplanation: string;
  examples: Array<{ sentence: string; highlight: string; note: string }>;
  quiz: Array<{
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
  completed?: boolean;
  recommended?: boolean;
  status: PublishStatus;
}

export interface VocabularyItem {
  id: string;
  word: string;
  phonetic?: string;
  partOfSpeech: string;
  topic: string;
  difficulty: DifficultyLevel;
  meaning: string;
  bengaliTranslation: string;
  exampleSentence: string;
  synonyms: string[];
  collocations: string[];
  isSaved?: boolean;
  isFavorite?: boolean;
  masteryLevel?: number;
}

export interface AiTutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language?: 'en' | 'bn' | 'bilingual';
  recommendedExercises?: Array<{ title: string; route: string }>;
  createdAt: string;
}

export interface TypingSession {
  id: string;
  promptTitle: string;
  wpm: number;
  accuracyPercent: number;
  durationSeconds: number;
  wordCount: number;
  createdAt: string;
}

// Analytics & Gamification
export interface UserDashboardSummary {
  currentEstimatedBand: number;
  targetBand: number;
  testsCompleted: number;
  practiceHours: number;
  streakDays: number;
  xpTotal: number;
  weeklyXp: number;
  weeklyGoalPercent: number;
  leagueName: string;
  skillBands: {
    reading: number;
    listening: number;
    writing: number;
    speaking: number;
  };
  bandHistory: Array<{ date: string; overall: number; reading: number; listening: number; writing: number; speaking: number }>;
  weeklyActivity: Array<{ day: string; minutes: number; xp: number }>;
  weakQuestionTypes: Array<{ type: QuestionType; accuracyPercent: number; attempts: number }>;
  recentResults: TestAttemptResult[];
  recommendedPractice: Array<{ title: string; reason: string; route: string; estimatedMinutes: number }>;
}

export interface AchievementBadge {
  id: string;
  code: string;
  title: string;
  description: string;
  xpReward: number;
  category: string;
  unlocked: boolean;
  unlockedAt?: string;
  progressCurrent: number;
  progressTarget: number;
}

export interface LeaderboardEntry {
  rank: number;
  userId: number;
  name: string;
  username?: string;
  avatar?: string | null;
  xp: number;
  streakDays: number;
  league: string;
  estimatedBand: number;
  isCurrentUser?: boolean;
}

// Subscriptions & Ops
export interface SubscriptionPlan {
  id: string;
  code: 'FREE' | 'BASIC' | 'PREMIUM' | 'PROFESSIONAL' | string;
  name: string;
  description: string;
  priceUsd: number;
  priceBdt: number;
  billingCycleDays: number;
  isPopular?: boolean;
  features: string[];
  limits: {
    mockTestsPerMonth: number | 'UNLIMITED';
    aiWritingEvaluations: number | 'UNLIMITED';
    aiSpeakingEvaluations: number | 'UNLIMITED';
    aiTutorMessages: number | 'UNLIMITED';
  };
  isActive: boolean;
}

export interface UserSubscription {
  id: string;
  planCode: string;
  planName: string;
  status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED' | 'PENDING';
  startedAt: string;
  expiresAt: string | null;
  autoRenew: boolean;
  paymentProvider?: string;
}

export interface PaymentTransaction {
  id: string;
  planName: string;
  amount: number;
  currency: 'BDT' | 'USD';
  provider: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED' | 'REFUNDED';
  createdAt: string;
  reference: string;
}

export interface PlatformNotification {
  id: string;
  title: string;
  body: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ACHIEVEMENT' | 'SYSTEM';
  isRead: boolean;
  actionRoute?: string;
  createdAt: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  audience: 'ALL' | 'USER' | 'ADMIN';
  severity: 'INFO' | 'IMPORTANT' | 'MAINTENANCE';
  isActive: boolean;
  startsAt: string;
  endsAt?: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  userEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: number;
  actorEmail: string;
  actorRole: string;
  action: string;
  resource: string;
  resourceId?: string;
  status: 'SUCCESS' | 'FAILED';
  ipAddress?: string;
  details?: string;
  createdAt: string;
}

export interface AdminAnalyticsOverview {
  totalUsers: number;
  activeUsers: number;
  newRegistrations30d: number;
  totalAttempts: number;
  completedMockTests: number;
  readingAttempts: number;
  listeningAttempts: number;
  writingSubmissions: number;
  speakingSubmissions: number;
  publishedTests: number;
  activeSubscriptions: number;
}

export interface AdminAiEvaluationRecord {
  id: string;
  userName: string;
  userEmail: string;
  module: IeltsSkill;
  overallEstimatedBand: number | null;
  status: string;
  provider: string;
  model: string;
  createdAt: string;
}

export interface AdminAiEvaluationsResponse {
  summary: {
    totalEvaluations: number;
    writingEvaluations: number;
    speakingEvaluations: number;
    averageEstimatedBand: number;
    completedCount: number;
  };
  evaluations: AdminAiEvaluationRecord[];
}

export interface SuperadminPaymentRecord {
  id: string;
  reference: string;
  userName: string;
  userEmail: string;
  planCode: string;
  planName: string;
  amount: number;
  currency: string;
  provider: string;
  status: string;
  createdAt: string;
}

export interface SuperadminPaymentsResponse {
  summary: {
    totalTransactions: number;
    paidCount: number;
    totalRevenueBdt: number;
    gateways: Array<{ provider: string; status: string; currency: string }>;
  };
  transactions: SuperadminPaymentRecord[];
}

export interface AiQuestionSetRequest {
  topic: string;
  skill: IeltsSkill;
  track: Exclude<IeltsTrack, 'BOTH'>;
  difficulty: DifficultyLevel;
  questionCount?: number;
  followUpInstruction?: string;
}

export interface GeneratedWritingSectionExtras {
  modelAnswer?: string;
  rubricNotes?: string[];
}

export interface GeneratedSpeakingPart {
  part: 1 | 2 | 3;
  title: string;
  prompt: string;
  bulletPoints?: string[];
  sampleAnswer?: string;
}

export interface GeneratedTestSection extends Omit<TestSection, 'speakingParts'> {
  modelAnswer?: string;
  rubricNotes?: string[];
  speakingParts?: GeneratedSpeakingPart[];
}

export interface GeneratedQuestionSetPayload {
  title: string;
  subtitle?: string;
  skill: IeltsSkill;
  track: IeltsTrack;
  difficulty: DifficultyLevel;
  durationMinutes: number;
  assistantSummary?: string;
  sections: GeneratedTestSection[];
}

export interface AiQuestionSetChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}
