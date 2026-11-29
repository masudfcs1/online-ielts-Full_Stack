import { Prisma } from '@prisma/client';
import { prisma } from './prisma';
import { logger } from '@/logger';

export const seedIeltsDevelopmentData = async (): Promise<void> => {
  if (process.env.NODE_ENV === 'production') {
    logger.info('Skipping development IELTS fixture seed in production');
    return;
  }

  // 1. Test Categories
  const catReadingAc = await prisma.testCategory.upsert({
    where: { slug: 'academic-reading' },
    update: {},
    create: {
      slug: 'academic-reading',
      name: 'Academic Reading',
      description: 'University-style passages covering all 15 IELTS Reading question formats.',
      skill: 'READING',
      track: 'ACADEMIC',
      isActive: true,
    },
  });

  await prisma.testCategory.upsert({
    where: { slug: 'general-training-reading' },
    update: {},
    create: {
      slug: 'general-training-reading',
      name: 'General Training Reading',
      description: 'Workplace notices, handbooks, and general interest texts.',
      skill: 'READING',
      track: 'GENERAL_TRAINING',
      isActive: true,
    },
  });

  const catListening = await prisma.testCategory.upsert({
    where: { slug: 'listening-sections-1-4' },
    update: {},
    create: {
      slug: 'listening-sections-1-4',
      name: 'Listening Sections 1–4',
      description: 'Dialogues and academic monologues across British & international accents.',
      skill: 'LISTENING',
      track: 'BOTH',
      isActive: true,
    },
  });

  await prisma.testCategory.upsert({
    where: { slug: 'full-mock-exams' },
    update: {},
    create: {
      slug: 'full-mock-exams',
      name: 'Full Mock Exams',
      description: 'Timed multi-section computer-delivered exam simulations.',
      skill: 'FULL_MOCK',
      track: 'BOTH',
      isActive: true,
    },
  });

  // 2. Sample Academic Reading Test (idempotent check by slug)
  const existingReading = await prisma.ieltsTest.findUnique({
    where: { slug: 'urban-microclimates-academic-reading' },
  });

  if (!existingReading) {
    const test = await prisma.ieltsTest.create({
      data: {
        slug: 'urban-microclimates-academic-reading',
        title: 'Urban Microclimates & Vertical Forests (Academic Reading)',
        subtitle: 'Passages A–D featuring Matching Headings, TFNG, Summary Completion & MCQ',
        categoryId: catReadingAc.id,
        skill: 'READING',
        track: 'ACADEMIC',
        collectionType: 'PRACTICE_TEST',
        sourceLabel: 'LexisBand Original Practice',
        year: 2026,
        difficulty: 'INTERMEDIATE',
        durationMinutes: 20,
        totalQuestions: 5,
        totalMarks: 5,
        isFree: true,
        status: 'PUBLISHED',
        publishedAt: new Date(),
        tags: ['Environment', 'Architecture', 'Matching Headings', 'TFNG'],
      },
    });

    const sec = await prisma.testSection.create({
      data: {
        testId: test.id,
        order: 1,
        title: 'Passage 1: Designing Cool Cities',
        skill: 'READING',
        instructions: 'Read the passage and answer Questions 1–5.',
        durationMinutes: 20,
      },
    });

    await prisma.testMaterial.create({
      data: {
        sectionId: sec.id,
        type: 'PASSAGE',
        title: 'Can Vertical Forests Outperform Reflective Roofs?',
        subtitle: 'Original IELTS Academic Reading Practice Passage',
        paragraphsJson: [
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
        ] as Prisma.InputJsonValue,
        vocabularyGlossaryJson: [
          {
            term: 'evapotranspiration',
            partOfSpeech: 'noun',
            meaning: 'Water transfer to air via soil evaporation and plant transpiration.',
            bnMeaning: 'মাটি ও উদ্ভিদের পাতা থেকে বাষ্পীভবনের মাধ্যমে বাতাসে জলীয় বাষ্প নির্গমন।',
          },
        ] as Prisma.InputJsonValue,
      },
    });

    const grp1 = await prisma.questionGroup.create({
      data: {
        sectionId: sec.id,
        title: 'True / False / Not Given',
        instruction: 'Do the following statements agree with the information given in the passage?',
        type: 'TRUE_FALSE_NOT_GIVEN',
        startNumber: 1,
        endNumber: 3,
        order: 1,
      },
    });

    const tfngItems = [
      {
        num: 1,
        prompt:
          'Reflective white roofs retain 100% cooling efficiency for five years in humid cities.',
        ans: ['FALSE'],
        para: 'A',
        exp: 'Paragraph A states they lose up to 30% efficiency within two monsoon seasons.',
      },
      {
        num: 2,
        prompt: 'Arborists inspect vertical forest irrigation systems twice a year.',
        ans: ['TRUE'],
        para: 'C',
        exp: 'Paragraph C explicitly states arborists inspect irrigation twice annually.',
      },
      {
        num: 3,
        prompt:
          'Dhaka passed a law requiring every new apartment tower to install vertical forests.',
        ans: ['NOT GIVEN'],
        para: 'B',
        exp: 'Dhaka is mentioned as a test site, but no mandatory law is stated.',
      },
    ];

    for (const item of tfngItems) {
      const q = await prisma.question.create({
        data: {
          type: 'TRUE_FALSE_NOT_GIVEN',
          prompt: item.prompt,
          defaultMarks: 1,
          evidenceParagraph: item.para,
          explanation: item.exp,
          answerKey: { create: { correctAnswersJson: item.ans as Prisma.InputJsonValue } },
        },
      });
      await prisma.testQuestion.create({
        data: {
          sectionId: sec.id,
          groupId: grp1.id,
          questionId: q.id,
          questionNumber: item.num,
          displayOrder: item.num,
          marksOverride: 1,
        },
      });
    }

    const grp2 = await prisma.questionGroup.create({
      data: {
        sectionId: sec.id,
        title: 'Summary Completion & Multiple Choice',
        instruction: 'Answer Questions 4–5 using information from Paragraphs B and C.',
        type: 'SUMMARY_COMPLETION',
        startNumber: 4,
        endNumber: 5,
        order: 2,
      },
    });

    const q4 = await prisma.question.create({
      data: {
        type: 'SUMMARY_COMPLETION',
        prompt:
          'Cantilevers supporting soil and mature trees raise initial construction cost by up to ________ percent.',
        wordLimit: 1,
        defaultMarks: 1,
        evidenceParagraph: 'C',
        explanation: 'Paragraph C states reinforced cantilevers add 8 to 12 percent.',
        answerKey: { create: { correctAnswersJson: ['12', 'twelve'] as Prisma.InputJsonValue } },
      },
    });
    await prisma.testQuestion.create({
      data: {
        sectionId: sec.id,
        groupId: grp2.id,
        questionId: q4.id,
        questionNumber: 4,
        displayOrder: 4,
        marksOverride: 1,
      },
    });

    const q5 = await prisma.question.create({
      data: {
        type: 'MULTIPLE_CHOICE',
        prompt: 'What alternative do municipal researchers suggest for low-income areas?',
        defaultMarks: 1,
        evidenceParagraph: 'C',
        explanation: 'Paragraph C highlights shaded street corridors.',
        options: {
          create: [
            { label: 'A', text: 'Shaded street corridors', order: 1 },
            { label: 'B', text: 'Mandatory glass skyscrapers', order: 2 },
            { label: 'C', text: 'Removing urban parks', order: 3 },
          ],
        },
        answerKey: { create: { correctAnswersJson: ['A'] as Prisma.InputJsonValue } },
      },
    });
    await prisma.testQuestion.create({
      data: {
        sectionId: sec.id,
        groupId: grp2.id,
        questionId: q5.id,
        questionNumber: 5,
        displayOrder: 5,
        marksOverride: 1,
      },
    });
  }

  // 3. Sample Listening Test
  const existingListening = await prisma.ieltsTest.findUnique({
    where: { slug: 'campus-innovation-hub-listening' },
  });
  if (!existingListening) {
    const lTest = await prisma.ieltsTest.create({
      data: {
        slug: 'campus-innovation-hub-listening',
        title: 'Campus Innovation Hub Orientation (Listening Practice)',
        subtitle: 'Section 1 dialogue with transcript, Form Completion & Multiple Choice',
        categoryId: catListening.id,
        skill: 'LISTENING',
        track: 'BOTH',
        collectionType: 'PRACTICE_TEST',
        sourceLabel: 'LexisBand Audio Studio',
        year: 2026,
        difficulty: 'FOUNDATION',
        durationMinutes: 10,
        totalQuestions: 2,
        totalMarks: 2,
        isFree: true,
        status: 'PUBLISHED',
        publishedAt: new Date(),
        tags: ['Form Completion', 'British Accent'],
      },
    });
    const lSec = await prisma.testSection.create({
      data: {
        testId: lTest.id,
        order: 1,
        title: 'Section 1: Membership Desk',
        skill: 'LISTENING',
        instructions: 'Listen to the conversation and answer Questions 1–2.',
        durationMinutes: 10,
      },
    });
    await prisma.testMaterial.create({
      data: {
        sectionId: lSec.id,
        type: 'AUDIO',
        accent: 'British English',
        maxAudioReplays: 1,
        transcriptJson: [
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
        ] as Prisma.InputJsonValue,
      },
    });
    const lGrp = await prisma.questionGroup.create({
      data: {
        sectionId: lSec.id,
        title: 'Form Completion',
        instruction: 'Write ONE WORD ONLY for each answer.',
        type: 'FORM_COMPLETION',
        startNumber: 1,
        endNumber: 2,
        order: 1,
      },
    });
    const lq1 = await prisma.question.create({
      data: {
        type: 'FORM_COMPLETION',
        prompt: 'Applicant Surname: ________',
        wordLimit: 1,
        explanation: 'Spelled R-A-H-M-A-N in the dialogue.',
        answerKey: { create: { correctAnswersJson: ['Rahman'] as Prisma.InputJsonValue } },
      },
    });
    const lq2 = await prisma.question.create({
      data: {
        type: 'FORM_COMPLETION',
        prompt: 'Induction Evening Day: ________',
        wordLimit: 1,
        explanation: 'The student requests Thursday evening induction.',
        answerKey: { create: { correctAnswersJson: ['Thursday'] as Prisma.InputJsonValue } },
      },
    });
    await prisma.testQuestion.createMany({
      data: [
        {
          sectionId: lSec.id,
          groupId: lGrp.id,
          questionId: lq1.id,
          questionNumber: 1,
          displayOrder: 1,
          marksOverride: 1,
        },
        {
          sectionId: lSec.id,
          groupId: lGrp.id,
          questionId: lq2.id,
          questionNumber: 2,
          displayOrder: 2,
          marksOverride: 1,
        },
      ],
    });
  }

  // 4. Writing Prompts & Model Answer
  if ((await prisma.writingPrompt.count()) === 0) {
    const wPrompt = await prisma.writingPrompt.create({
      data: {
        title: 'Urban Public Transport Investment vs Highway Expansion (Task 2)',
        taskType: 'TASK_2',
        track: 'ACADEMIC',
        prompt:
          'In many major cities, governments spend large budgets expanding highway networks rather than subsidizing public rail and bus systems. To what extent do you agree or disagree?',
        minWords: 250,
        recommendedMinutes: 40,
        difficulty: 'INTERMEDIATE',
        tags: ['Opinion Essay', 'Transport'],
      },
    });
    await prisma.writingModelAnswer.create({
      data: {
        promptId: wPrompt.id,
        targetBand: 8.5,
        title: 'Band 8.5 Model Essay — Balanced Argument',
        contentHtml:
          '<p>Rapid urbanization has intensified traffic gridlock across global megacities. While arterial roads remain vital for freight, municipal budgets should prioritize affordable, high-capacity public transit.</p>',
        examinerNotes: 'Direct position, strong topic sentences, and natural collocations.',
        keyVocabulary: ['gridlock', 'arterial roads', 'municipal capital'],
      },
    });
    await prisma.writingPrompt.create({
      data: {
        title: 'Formal Letter Requesting Workplace Study Leave (Task 1 GT)',
        taskType: 'TASK_1_GT',
        track: 'GENERAL_TRAINING',
        prompt:
          'Write a formal letter to your manager explaining your professional course, proposing shift coverage, and requesting flexible hours.',
        minWords: 150,
        recommendedMinutes: 20,
        difficulty: 'FOUNDATION',
        tags: ['Formal Letter', 'General Training'],
      },
    });
  }

  // 5. Speaking Topics
  if ((await prisma.speakingTopic.count()) === 0) {
    await prisma.speakingTopic.create({
      data: {
        title: 'Technology, Remote Work & Lifelong Learning',
        category: 'Work & Education',
        difficulty: 'INTERMEDIATE',
        partsJson: [
          {
            part: 1,
            title: 'Part 1 — Introduction & Interview',
            topic: 'Daily Study Habits',
            prepTimeSeconds: 0,
            speakTimeSeconds: 90,
            questions: ['Do you prefer studying in a quiet library or at home?'],
          },
          {
            part: 2,
            title: 'Part 2 — Cue Card',
            topic: 'Describe a skill you learned online',
            prepTimeSeconds: 60,
            speakTimeSeconds: 120,
            questions: ['Speak for 1–2 minutes covering all points on the cue card.'],
            cueCardBullets: [
              'What the skill was',
              'How you practiced it',
              'Why it remains valuable',
            ],
          },
          {
            part: 3,
            title: 'Part 3 — Discussion',
            topic: 'AI & Higher Education',
            prepTimeSeconds: 0,
            speakTimeSeconds: 120,
            questions: ['How should universities adapt to instant AI tutoring tools?'],
          },
        ] as Prisma.InputJsonValue,
      },
    });
  }

  // 6. Learning Library, Grammar & Vocabulary
  await prisma.learningResource.upsert({
    where: { slug: 'mastering-tfng' },
    update: {},
    create: {
      slug: 'mastering-tfng',
      title: 'Mastering True / False / Not Given Without Overthinking',
      module: 'READING',
      track: 'BOTH',
      durationMinutes: 14,
      summary: 'Distinguish contradictions (FALSE) from missing details (NOT GIVEN).',
      englishNotesHtml:
        '<h3>Core Rule</h3><p>Match proper nouns and numbers in the passage before deciding FALSE vs NOT GIVEN.</p>',
      bengaliNotesHtml:
        '<p>বিবৃতিটির বিপরীত তথ্য প্যাসেজে থাকলে FALSE, আর তথ্যের উল্লেখ না থাকলে NOT GIVEN নির্বাচন করুন।</p>',
      tags: ['TFNG', 'Strategy'],
      isFree: true,
      status: 'PUBLISHED',
    },
  });

  const gramCat = await prisma.grammarCategory.upsert({
    where: { slug: 'complex-sentences' },
    update: {},
    create: { slug: 'complex-sentences', name: 'Complex Sentences & Cohesion' },
  });

  if ((await prisma.grammarLesson.count()) === 0) {
    await prisma.grammarLesson.create({
      data: {
        categoryId: gramCat.id,
        title: 'Concessive Clauses: Although vs Despite',
        level: 'INTERMEDIATE',
        englishExplanation:
          'Use "although" before subject + verb; use "despite" before a noun phrase.',
        bengaliExplanation: '"Although"-এর পর Clause এবং "Despite"-এর পর Noun phrase বসে।',
        examplesJson: [
          {
            sentence: 'Although rail requires capital, it cuts congestion.',
            highlight: 'Although rail requires capital',
            note: 'Clause structure',
          },
        ] as Prisma.InputJsonValue,
        quizJson: [
          {
            id: 'gq-1',
            question: '________ high initial costs, rail transit pays off.',
            options: ['Although', 'Despite', 'Even though', 'Whereas'],
            correctIndex: 1,
            explanation: '"high initial costs" is a noun phrase, requiring Despite.',
          },
        ] as Prisma.InputJsonValue,
        recommended: true,
        status: 'PUBLISHED',
      },
    });
  }

  await prisma.vocabularyEntry.upsert({
    where: { word: 'Mitigate' },
    update: {},
    create: {
      word: 'Mitigate',
      phonetic: '/ˈmɪt.ɪ.ɡeɪt/',
      partOfSpeech: 'verb',
      topic: 'Environment & Policy',
      difficulty: 'INTERMEDIATE',
      meaning: 'To make something less harmful or severe.',
      bengaliTranslation: 'তীব্রতা বা ক্ষতি প্রশমিত করা',
      exampleSentence: 'Tree canopies mitigate summer urban heat.',
      synonyms: ['alleviate', 'lessen', 'moderate'],
      collocations: ['mitigate risks', 'mitigate the impact'],
    },
  });

  // 7. Achievements & Subscription Plans
  const achievements = [
    {
      code: 'FIRST_MOCK',
      title: 'Exam Starter',
      description: 'Complete your first IELTS practice or mock assessment.',
      xpReward: 150,
      category: 'Milestones',
      progressTarget: 1,
    },
    {
      code: 'STREAK_7',
      title: '7-Day Consistency',
      description: 'Maintain an active study streak for 7 consecutive days.',
      xpReward: 300,
      category: 'Streaks',
      progressTarget: 7,
    },
  ];
  for (const a of achievements) {
    await prisma.achievement.upsert({ where: { code: a.code }, update: {}, create: a });
  }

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
  ];
  for (const p of plans) {
    await prisma.subscriptionPlan.upsert({ where: { code: p.code }, update: {}, create: p });
  }

  if ((await prisma.announcement.count()) === 0) {
    await prisma.announcement.create({
      data: {
        title: 'PostgreSQL IELTS Engine Live',
        message: 'Practice tests, attempts, scoring, and analytics are now backed by PostgreSQL.',
        audience: 'ALL',
        severity: 'INFO',
        isActive: true,
      },
    });
  }

  logger.info('IELTS development seed completed');
};
