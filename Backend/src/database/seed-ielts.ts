import { prisma } from './prisma';
import { logger } from '@/logger';
import { persistSeedTest } from './seeds/persist-test';
import { READING_LISTENING_MOCK_TESTS } from './seeds/ielts-reading-listening.fixture';
import { QUESTION_DRILL_FIXTURES } from './seeds/ielts-drills.fixture';
import { seedWritingAndSpeaking } from './seeds/writing-speaking.fixture';
import { seedLearningResources } from './seeds/learning.fixture';

const CATEGORY_DEFINITIONS = [
  {
    slug: 'academic-reading',
    name: 'Academic Reading',
    description: 'University-style passages covering all 15 IELTS Reading question formats.',
    skill: 'READING' as const,
    track: 'ACADEMIC' as const,
  },
  {
    slug: 'general-training-reading',
    name: 'General Training Reading',
    description: 'Workplace notices, handbooks, and general interest texts.',
    skill: 'READING' as const,
    track: 'GENERAL_TRAINING' as const,
  },
  {
    slug: 'listening-sections-1-4',
    name: 'Listening Sections 1–4',
    description: 'Dialogues and academic monologues across British & international accents.',
    skill: 'LISTENING' as const,
    track: 'BOTH' as const,
  },
  {
    slug: 'full-mock-exams',
    name: 'Full Mock Exams',
    description: 'Timed multi-section computer-delivered exam simulations.',
    skill: 'FULL_MOCK' as const,
    track: 'BOTH' as const,
  },
  {
    slug: 'question-type-drills',
    name: 'Question-Type Drills',
    description: 'Targeted drills covering all 18 Reading and Listening IELTS question formats.',
    skill: 'READING' as const,
    track: 'BOTH' as const,
  },
  {
    slug: 'previous-ielts-exams',
    name: 'Previous IELTS Tests',
    description: 'Authorized archive of past Academic and General Training exam sets.',
    skill: 'READING' as const,
    track: 'BOTH' as const,
  },
];

const STARTER_READING_FIXTURE = {
  slug: 'urban-microclimates-academic-reading',
  title: 'Urban Microclimates & Vertical Forests (Academic Reading)',
  subtitle: 'Passages A–C featuring TFNG, Summary Completion & MCQ',
  categorySlug: 'academic-reading',
  skill: 'READING' as const,
  track: 'ACADEMIC' as const,
  collectionType: 'PRACTICE_TEST' as const,
  sourceLabel: 'ScholarBand Original Practice',
  year: 2026,
  difficulty: 'INTERMEDIATE' as const,
  durationMinutes: 20,
  isFree: true,
  tags: ['Environment', 'Architecture', 'TFNG', 'Summary Completion'],
  sections: [
    {
      order: 1,
      title: 'Passage 1: Designing Cool Cities',
      skill: 'READING' as const,
      instructions: 'Read the passage and answer Questions 1–5.',
      durationMinutes: 20,
      passageTitle: 'Can Vertical Forests Outperform Reflective Roofs?',
      passageSubtitle: 'Original IELTS Academic Reading Practice Passage',
      paragraphs: [
        {
          label: 'A',
          text: 'Across rapidly expanding megacities in South Asia, nocturnal air temperatures frequently remain four to six degrees Celsius warmer than surrounding farmland. Reflective white roofs were once viewed as a universal fix, yet field measurements show they lose up to thirty percent of their cooling efficiency within two monsoon seasons due to dust accumulation.',
        },
        {
          label: 'B',
          text: 'In response, architects in Milan, Singapore, and Dhaka have tested vertical forests integrating engineered soil troughs and automated drip irrigation into structural cantilevers. Evapotranspiration lowers facade temperatures by up to eleven degrees Celsius.',
        },
        {
          label: 'C',
          text: 'Critics note that reinforced cantilevers add eight to twelve percent to construction expenditure, while arborists must inspect irrigation twice annually. Municipal researchers argue shaded street corridors deliver greater relief per dollar in low-income neighbourhoods.',
        },
      ],
      vocabularyGlossary: [
        {
          term: 'evapotranspiration',
          partOfSpeech: 'noun',
          meaning: 'Water transfer to air via soil evaporation and plant transpiration.',
          bnMeaning: 'মাটি ও উদ্ভিদের পাতা থেকে বাষ্পীভবনের মাধ্যমে বাতাসে জলীয় বাষ্প নির্গমন।',
        },
      ],
      questionGroups: [
        {
          title: 'True / False / Not Given',
          instruction:
            'Do the following statements agree with the information given in the passage?',
          type: 'TRUE_FALSE_NOT_GIVEN' as const,
          startNumber: 1,
          endNumber: 3,
          questions: [
            {
              questionNumber: 1,
              type: 'TRUE_FALSE_NOT_GIVEN' as const,
              prompt:
                'Reflective white roofs retain 100% cooling efficiency for five years in humid cities.',
              correctAnswers: ['FALSE'],
              evidenceParagraph: 'A',
              explanation:
                'Paragraph A states they lose up to 30% efficiency within two monsoon seasons.',
            },
            {
              questionNumber: 2,
              type: 'TRUE_FALSE_NOT_GIVEN' as const,
              prompt: 'Arborists inspect vertical forest irrigation systems twice a year.',
              correctAnswers: ['TRUE'],
              evidenceParagraph: 'C',
              explanation:
                'Paragraph C explicitly states arborists inspect irrigation twice annually.',
            },
            {
              questionNumber: 3,
              type: 'TRUE_FALSE_NOT_GIVEN' as const,
              prompt:
                'Dhaka passed a law requiring every new apartment tower to install vertical forests.',
              correctAnswers: ['NOT GIVEN'],
              evidenceParagraph: 'B',
              explanation: 'Dhaka is mentioned as a test site, but no mandatory law is stated.',
            },
          ],
        },
        {
          title: 'Summary Completion & Multiple Choice',
          instruction: 'Answer Questions 4–5 using information from Paragraphs B and C.',
          type: 'SUMMARY_COMPLETION' as const,
          startNumber: 4,
          endNumber: 5,
          questions: [
            {
              questionNumber: 4,
              type: 'SUMMARY_COMPLETION' as const,
              prompt:
                'Cantilevers supporting soil and mature trees raise initial construction cost by up to ________ percent.',
              wordLimit: 1,
              correctAnswers: ['12', 'twelve'],
              evidenceParagraph: 'C',
              explanation: 'Paragraph C states reinforced cantilevers add 8 to 12 percent.',
            },
            {
              questionNumber: 5,
              type: 'MULTIPLE_CHOICE' as const,
              prompt: 'What alternative do municipal researchers suggest for low-income areas?',
              options: [
                { label: 'A', text: 'Shaded street corridors' },
                { label: 'B', text: 'Mandatory glass skyscrapers' },
                { label: 'C', text: 'Removing urban parks' },
              ],
              correctAnswers: ['A'],
              evidenceParagraph: 'C',
              explanation: 'Paragraph C highlights shaded street corridors.',
            },
          ],
        },
      ],
    },
  ],
};

const STARTER_LISTENING_FIXTURE = {
  slug: 'campus-innovation-hub-listening',
  title: 'Campus Innovation Hub Orientation (Listening Practice)',
  subtitle: 'Section 1 dialogue with transcript, Form Completion & Multiple Choice',
  categorySlug: 'listening-sections-1-4',
  skill: 'LISTENING' as const,
  track: 'BOTH' as const,
  collectionType: 'PRACTICE_TEST' as const,
  sourceLabel: 'ScholarBand Audio Studio',
  year: 2026,
  difficulty: 'FOUNDATION' as const,
  durationMinutes: 10,
  isFree: true,
  tags: ['Form Completion', 'British Accent'],
  sections: [
    {
      order: 1,
      title: 'Section 1: Membership Desk',
      skill: 'LISTENING' as const,
      accent: 'British English',
      maxAudioReplays: 1,
      instructions: 'Listen to the conversation and answer Questions 1–2.',
      durationMinutes: 10,
      transcript: [
        {
          speaker: 'Coordinator',
          timestamp: '00:02',
          text: 'Welcome to Westbridge Innovation Hub. Your surname is Rahman, R-A-H-M-A-N?',
        },
        {
          speaker: 'Student',
          timestamp: '00:08',
          text: 'Yes, and I would like to attend Thursday evening induction.',
        },
      ],
      questionGroups: [
        {
          title: 'Form Completion',
          instruction: 'Write ONE WORD ONLY for each answer.',
          type: 'FORM_COMPLETION' as const,
          startNumber: 1,
          endNumber: 2,
          questions: [
            {
              questionNumber: 1,
              type: 'FORM_COMPLETION' as const,
              prompt: 'Applicant Surname: ________',
              wordLimit: 1,
              correctAnswers: ['Rahman'],
              explanation: 'Spelled R-A-H-M-A-N in the dialogue.',
            },
            {
              questionNumber: 2,
              type: 'FORM_COMPLETION' as const,
              prompt: 'Induction Evening Day: ________',
              wordLimit: 1,
              correctAnswers: ['Thursday'],
              explanation: 'The student requests Thursday evening induction.',
            },
          ],
        },
      ],
    },
  ],
};

export const seedIeltsDevelopmentData = async (): Promise<void> => {
  if (process.env.NODE_ENV === 'production') {
    logger.info('Skipping development IELTS fixture seed in production');
    return;
  }

  // 1. Test Categories
  const categoryMap = new Map<string, string>();
  for (const cat of CATEGORY_DEFINITIONS) {
    const row = await prisma.testCategory.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        skill: cat.skill,
        track: cat.track,
        isActive: true,
      },
      create: { ...cat, isActive: true },
    });
    categoryMap.set(cat.slug, row.id);
  }

  // 2. All Reading, Listening, GT, Previous Archive, Question-Type Drills & Full Mock Exams
  const allTestFixtures = [
    STARTER_READING_FIXTURE,
    STARTER_LISTENING_FIXTURE,
    ...READING_LISTENING_MOCK_TESTS,
    ...QUESTION_DRILL_FIXTURES,
  ];
  for (const fixture of allTestFixtures) {
    await persistSeedTest(fixture, categoryMap);
  }

  // 3. Writing Prompts + Model Essays & Speaking Topics + Sample Band 8.5 Answers
  await seedWritingAndSpeaking();

  // 4. Learning Library, Grammar Quizzes, Vocabulary Bank & Achievements
  await seedLearningResources();

  // 5. Subscription Plans & Announcement
  const plans = [
    {
      code: 'FREE',
      name: 'Free Starter',
      description: 'Core IELTS demos and starter practice library.',
      priceUsd: 0,
      priceBdt: 0,
      billingCycleDays: 30,
      isPopular: false,
      features: ['Public demos', 'Sample Reading & Listening tests', 'Core EN + বাংলা notes'],
      limitsJson: { mockTestsPerMonth: 1, aiWritingEvaluations: 2, aiSpeakingEvaluations: 2 },
    },
    {
      code: 'BASIC',
      name: '1-Month Sprint Pass',
      description: 'Fixed 30-day access without auto-debit.',
      priceUsd: 7.49,
      priceBdt: 890,
      billingCycleDays: 30,
      isPopular: false,
      features: ['Full Academic & GT library', 'Unlimited Question-Type Drills'],
      limitsJson: { mockTestsPerMonth: 8, aiWritingEvaluations: 20, aiSpeakingEvaluations: 20 },
    },
    {
      code: 'PREMIUM',
      name: '3-Month Band Boost Pro',
      description: 'Best value complete preparation pass.',
      priceUsd: 14.99,
      priceBdt: 1790,
      billingCycleDays: 90,
      isPopular: true,
      features: ['Unlimited Mock Tests', 'AI Writing & Speaking Diagnostics', 'bKash / Card pass'],
      limitsJson: { mockTestsPerMonth: 'UNLIMITED', aiWritingEvaluations: 'UNLIMITED' },
    },
    {
      code: 'PROFESSIONAL',
      name: '6-Month Mastery + Cohort',
      description: 'Extended mentorship timeline with priority support and full diagnostics.',
      priceUsd: 24.99,
      priceBdt: 2990,
      billingCycleDays: 180,
      isPopular: false,
      features: [
        'Everything in Band Boost Pro for 180 days',
        'Priority support & full score history',
      ],
      limitsJson: { mockTestsPerMonth: 'UNLIMITED', aiWritingEvaluations: 'UNLIMITED' },
    },
  ];
  for (const p of plans) {
    await prisma.subscriptionPlan.upsert({ where: { code: p.code }, update: p, create: p });
  }

  if ((await prisma.announcement.count()) === 0) {
    await prisma.announcement.createMany({
      data: [
        {
          title: 'All IELTS Modules & Demo Q&As Live',
          message:
            'Practice tests, all 18 question drills, Full Mock exams, Writing model answers, Speaking cues, Grammar quizzes, and Vocabulary flashcards are ready in PostgreSQL.',
          audience: 'ALL',
          severity: 'INFO',
          isActive: true,
        },
        {
          title: 'Weekly Band 8+ Full Mock Challenge',
          message:
            'Complete a full Academic or General Training simulation this week to unlock streak XP and benchmark your Band accuracy across all four modules.',
          audience: 'USER',
          severity: 'IMPORTANT',
          isActive: true,
        },
        {
          title: 'AI Writing & Speaking Rubric Diagnostics Active',
          message:
            'Submit Task 1/Task 2 essays or Speaking Part 1–3 responses for criterion-level feedback across Coherence, Lexical Resource, and Grammar.',
          audience: 'ALL',
          severity: 'INFO',
          isActive: true,
        },
      ],
    });
  }

  if ((await prisma.supportTicket.count()) === 0) {
    const sampleUser = await prisma.user.findFirst({ orderBy: { id: 'asc' } });
    if (sampleUser) {
      await prisma.supportTicket.createMany({
        data: [
          {
            userId: sampleUser.id,
            subject: 'How to switch between Academic & GT Writing prompts?',
            category: 'Study Workflow',
            message:
              'I want to practice General Training Task 1 letters alongside Academic essays in my Study Plan.',
            status: 'RESOLVED',
            priority: 'MEDIUM',
          },
          {
            userId: sampleUser.id,
            subject: 'Listening audio replay counter clarification',
            category: 'Exam Simulation',
            message:
              'Does Strict Exam Mode lock audio playback to one listen per section like computer-delivered IELTS?',
            status: 'OPEN',
            priority: 'HIGH',
          },
        ],
      });
    }
  }

  if ((await prisma.auditLog.count()) === 0) {
    const adminActor = await prisma.user.findFirst({ orderBy: { id: 'asc' } });
    await prisma.auditLog.create({
      data: {
        actorId: adminActor?.id ?? null,
        actorEmail: adminActor?.email ?? 'system@scholarband.local',
        actorRole: adminActor?.role ?? 'SUPER_ADMIN',
        action: 'SYSTEM_SEED_COMPLETED',
        resource: 'ielts_curriculum',
        resourceId: 'seed-ielts-v1',
        details:
          'Seeded full IELTS test bank, grammar quizzes, 20 vocabulary cards, and ops fixtures.',
      },
    });
  }

  logger.info('Full IELTS development Q&A seed completed');
};
