import type {
  AchievementBadge,
  AnnouncementItem,
  AuditLogEntry,
  GrammarLesson,
  IeltsTest,
  LeaderboardEntry,
  LearningLesson,
  StudyPlan,
  SubscriptionPlan,
  TestAttemptResult,
  TestCategory,
  UserDashboardSummary,
  VocabularyItem,
  WritingEvaluationResult,
  WritingRewriteResponse,
} from '@/types/ielts.types';
import type { WritingPromptItem } from '@/services/api/writingApi';
import type { SpeakingTopicSet } from '@/services/api/speakingApi';
import { OFFICIAL_AI_DISCLAIMER } from '@/constants/app';

export const DEMO_READING_TEST: IeltsTest = {
  id: 'demo-reading-1',
  slug: 'urban-microclimates-academic-reading',
  title: 'Urban Microclimates & Vertical Forests (Sample Academic Reading)',
  subtitle: 'Original sample passage featuring TFNG, Matching Headings, MCQ & Summary Completion',
  categoryName: 'Academic Reading — Architecture & Ecology',
  skill: 'READING',
  track: 'ACADEMIC',
  collectionType: 'PRACTICE_TEST',
  sourceLabel: 'ScholarBand Original Sample',
  year: 2026,
  difficulty: 'INTERMEDIATE',
  durationMinutes: 20,
  totalQuestions: 8,
  totalMarks: 8,
  isFree: true,
  status: 'PUBLISHED',
  tags: ['Environment', 'Architecture', 'Matching Headings', 'TFNG'],
  createdAt: '2026-10-01T00:00:00.000Z',
  updatedAt: '2026-10-01T00:00:00.000Z',
  sections: [
    {
      id: 'sec-reading-1',
      order: 1,
      title: 'Passage 1: Cooling Dense Cities',
      skill: 'READING',
      instructions:
        'Read the passage carefully and answer Questions 1–8. You can highlight text and click vocabulary chips in Practice/Demo mode.',
      durationMinutes: 20,
      passageTitle: 'Designing Cool Cities: Can Vertical Forests Outperform Reflective Roofs?',
      passageSubtitle: 'Adapted original sample text for IELTS Academic Reading demonstration',
      paragraphs: [
        {
          label: 'A',
          text: 'Across rapidly expanding megacities in South and Southeast Asia, nocturnal air temperatures frequently remain four to six degrees Celsius warmer than surrounding rural farmland. This urban heat island phenomenon stems largely from heat-absorbing concrete canyons, dark asphalt roads, and waste heat expelled by air-conditioning units. Urban planners once treated high-albedo white roofs as a universal fix, yet field measurements in humid coastal cities show that reflective coatings lose up to thirty percent of their cooling efficiency within two monsoon seasons due to dust and soot accumulation.',
        },
        {
          label: 'B',
          text: 'In response, architects in Milan, Singapore, and Dhaka have experimented with vegetated facades known as vertical forests. Unlike conventional potted balconies, these structures integrate engineered soil troughs, wind-tolerant native shrubs, and automated drip irrigation directly into structural cantilevers. Evapotranspiration from dense leaf canopies absorbs solar radiation before it warms the building envelope, lowering interior facade surface temperatures by as much as eleven degrees Celsius during peak afternoon sunshine.',
        },
        {
          label: 'C',
          text: 'Critics nevertheless caution against viewing botanical towers as a low-cost panacea. Reinforced concrete cantilevers capable of supporting saturated soil and mature trees add roughly eight to twelve percent to initial construction expenditure, while specialized arborists must rappel down facades twice a year to prune roots and inspect irrigation lines. Consequently, municipal researchers argue that street-level shaded corridors and permeable pavements often deliver greater thermal relief per dollar spent in low-income neighbourhoods.',
        },
        {
          label: 'D',
          text: 'Hybrid policy frameworks are therefore gaining momentum. Rather than mandating costly residential sky-gardens everywhere, several city councils now award floor-area bonuses to commercial developments that combine permeable courtyards at street level with biosolar roofs—installations where sedum plants cool photovoltaic panels and raise electricity output by roughly four percent during heatwaves.',
        },
      ],
      vocabularyGlossary: [
        {
          term: 'albedo',
          partOfSpeech: 'noun',
          meaning: 'The proportion of solar radiation reflected by a surface.',
          bnMeaning: 'কোনো পৃষ্ঠ থেকে সূর্যের আলো প্রতিফলনের মাত্রা।',
        },
        {
          term: 'evapotranspiration',
          partOfSpeech: 'noun',
          meaning: 'Water transfer to the atmosphere via soil evaporation and plant transpiration.',
          bnMeaning: 'মাটি ও উদ্ভিদের পাতা থেকে বাষ্পীভবনের মাধ্যমে বাতাসে জলীয় বাষ্প নির্গমন।',
        },
        {
          term: 'panacea',
          partOfSpeech: 'noun',
          meaning: 'A solution or remedy claimed to solve all difficulties.',
          bnMeaning: 'সর্বরোগহরা বা সব সমস্যার একক সমাধান।',
        },
      ],
      questionGroups: [
        {
          id: 'grp-r1',
          title: 'Matching Headings',
          instruction: 'Choose the correct heading for Paragraphs A–C from the list below.',
          type: 'MATCHING_HEADINGS',
          startNumber: 1,
          endNumber: 3,
          sharedOptions: [
            { id: 'h1', label: 'i', text: 'Economic trade-offs and maintenance burdens of green towers' },
            { id: 'h2', label: 'ii', text: 'Why reflective roofs underperform over time in humid cities' },
            { id: 'h3', label: 'iii', text: 'Structural engineering behind tree-clad facades' },
            { id: 'h4', label: 'iv', text: 'Incentivizing combined street and rooftop cooling designs' },
          ],
          questions: [
            {
              id: 'rq-1',
              questionNumber: 1,
              type: 'MATCHING_HEADINGS',
              prompt: 'Paragraph A',
              correctAnswers: ['ii'],
              marks: 1,
              evidenceParagraph: 'A',
              explanation:
                'Paragraph A explains urban heat islands and notes why white reflective roofs lose efficiency after monsoon dust.',
            },
            {
              id: 'rq-2',
              questionNumber: 2,
              type: 'MATCHING_HEADINGS',
              prompt: 'Paragraph B',
              correctAnswers: ['iii'],
              marks: 1,
              evidenceParagraph: 'B',
              explanation:
                'Paragraph B details engineered soil troughs, native shrubs, drip irrigation, and structural cantilevers.',
            },
            {
              id: 'rq-3',
              questionNumber: 3,
              type: 'MATCHING_HEADINGS',
              prompt: 'Paragraph C',
              correctAnswers: ['i'],
              marks: 1,
              evidenceParagraph: 'C',
              explanation:
                'Paragraph C discusses the 8–12% added construction cost and twice-yearly arborist maintenance.',
            },
          ],
        },
        {
          id: 'grp-r2',
          title: 'True / False / Not Given',
          instruction: 'Do the following statements agree with the information given in the passage?',
          type: 'TRUE_FALSE_NOT_GIVEN',
          startNumber: 4,
          endNumber: 6,
          questions: [
            {
              id: 'rq-4',
              questionNumber: 4,
              type: 'TRUE_FALSE_NOT_GIVEN',
              prompt:
                'Reflective white roofs maintain their full cooling performance for at least five years in humid coastal cities.',
              correctAnswers: ['FALSE'],
              marks: 1,
              evidenceParagraph: 'A',
              explanation:
                'Paragraph A states they lose up to 30% efficiency within just two monsoon seasons.',
            },
            {
              id: 'rq-5',
              questionNumber: 5,
              type: 'TRUE_FALSE_NOT_GIVEN',
              prompt:
                'Arborists inspect the irrigation pipes of vertical forests twice annually.',
              correctAnswers: ['TRUE'],
              marks: 1,
              evidenceParagraph: 'C',
              explanation:
                'Paragraph C explicitly mentions arborists rappelling twice a year to prune roots and inspect irrigation lines.',
            },
            {
              id: 'rq-6',
              questionNumber: 6,
              type: 'TRUE_FALSE_NOT_GIVEN',
              prompt:
                'Singapore was the first country in the world to ban dark asphalt roads.',
              correctAnswers: ['NOT GIVEN'],
              marks: 1,
              evidenceParagraph: 'B',
              explanation:
                'Singapore is mentioned as a city testing vertical forests, but no asphalt ban is mentioned.',
            },
          ],
        },
        {
          id: 'grp-r3',
          title: 'Summary Completion & Multiple Choice',
          instruction: 'Complete Question 7 with NO MORE THAN TWO WORDS from Paragraph D. Choose A–D for Question 8.',
          type: 'SUMMARY_COMPLETION',
          startNumber: 7,
          endNumber: 8,
          questions: [
            {
              id: 'rq-7',
              questionNumber: 7,
              type: 'SUMMARY_COMPLETION',
              prompt:
                'On biosolar roofs, sedum plants cool solar panels and increase power generation by about four percent during ________.',
              wordLimit: 2,
              correctAnswers: ['heatwaves'],
              marks: 1,
              evidenceParagraph: 'D',
              explanation: 'Paragraph D: "...raise electricity output by roughly four percent during heatwaves."',
            },
            {
              id: 'rq-8',
              questionNumber: 8,
              type: 'MULTIPLE_CHOICE',
              prompt: 'What do municipal researchers suggest for low-income neighbourhoods?',
              options: [
                { id: 'o1', label: 'A', text: 'Mandatory residential vertical forests on all towers' },
                { id: 'o2', label: 'B', text: 'Shaded street corridors and permeable pavements' },
                { id: 'o3', label: 'C', text: 'Replacing concrete cantilevers with timber balconies' },
                { id: 'o4', label: 'D', text: 'Prohibiting commercial air-conditioning units' },
              ],
              correctAnswers: ['B'],
              marks: 1,
              evidenceParagraph: 'C',
              explanation:
                'Paragraph C states street-level shaded corridors and permeable pavements deliver greater thermal relief per dollar spent.',
            },
          ],
        },
      ],
    },
  ],
};

export const DEMO_LISTENING_TEST: IeltsTest = {
  id: 'demo-listening-1',
  slug: 'university-library-orientation-listening',
  title: 'University Innovation Hub Registration (Sample Listening)',
  subtitle: 'Section 1 dialogue with Web Speech synthesis audio, form completion & multiple choice',
  categoryName: 'IELTS Listening — Section 1 & 2',
  skill: 'LISTENING',
  track: 'BOTH',
  collectionType: 'PRACTICE_TEST',
  sourceLabel: 'ScholarBand Original Sample',
  year: 2026,
  difficulty: 'FOUNDATION',
  durationMinutes: 10,
  totalQuestions: 5,
  totalMarks: 5,
  isFree: true,
  status: 'PUBLISHED',
  tags: ['Form Completion', 'Multiple Choice', 'British Accent'],
  createdAt: '2026-10-02T00:00:00.000Z',
  updatedAt: '2026-10-02T00:00:00.000Z',
  sections: [
    {
      id: 'sec-listening-1',
      order: 1,
      title: 'Section 1: Innovation Hub Membership',
      skill: 'LISTENING',
      accent: 'British English',
      maxAudioReplays: 1,
      instructions:
        'Listen to a conversation between a postgraduate student and a campus coordinator. Answer Questions 1–5.',
      durationMinutes: 10,
      transcript: [
        {
          speaker: 'Coordinator',
          timestamp: '00:02',
          text: 'Good morning, Westbridge Innovation Hub. How can I help you today?',
        },
        {
          speaker: 'Tariq',
          timestamp: '00:07',
          text: 'Hi! I would like to register for weekend access to the audio recording booth and the quiet study loft.',
        },
        {
          speaker: 'Coordinator',
          timestamp: '00:14',
          text: 'Certainly. Let me take down a few details. Your surname is spelled R-A-H-M-A-N, correct?',
        },
        {
          speaker: 'Tariq',
          timestamp: '00:21',
          text: 'Yes, Tariq Rahman. My student postcode is W4 8PL, and I am studying Computational Linguistics.',
        },
        {
          speaker: 'Coordinator',
          timestamp: '00:29',
          text: 'Great. Induction workshops run on Thursday evenings at 6:30 PM, and the refundable smartcard deposit is 15 pounds—no annual fee for postgraduates.',
        },
        {
          speaker: 'Tariq',
          timestamp: '00:39',
          text: 'Thursday works well. Where do I pick up the smartcard?',
        },
        {
          speaker: 'Coordinator',
          timestamp: '00:44',
          text: 'Collect it from the Ground Floor Security Desk next to the Courtyard Cafe.',
        },
      ],
      questionGroups: [
        {
          id: 'grp-l1',
          title: 'Form Completion',
          instruction: 'Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.',
          type: 'FORM_COMPLETION',
          startNumber: 1,
          endNumber: 3,
          questions: [
            {
              id: 'lq-1',
              questionNumber: 1,
              type: 'FORM_COMPLETION',
              prompt: 'Applicant Surname: ________',
              wordLimit: 1,
              correctAnswers: ['Rahman'],
              marks: 1,
              explanation: 'The coordinator confirms the spelling R-A-H-M-A-N.',
            },
            {
              id: 'lq-2',
              questionNumber: 2,
              type: 'FORM_COMPLETION',
              prompt: 'Student Postcode: ________',
              wordLimit: 2,
              correctAnswers: ['W4 8PL', 'W48PL'],
              marks: 1,
              explanation: 'Tariq states his student postcode is W4 8PL.',
            },
            {
              id: 'lq-3',
              questionNumber: 3,
              type: 'FORM_COMPLETION',
              prompt: 'Refundable Smartcard Deposit: £ ________',
              wordLimit: 1,
              correctAnswers: ['15', 'fifteen'],
              marks: 1,
              explanation: 'The refundable smartcard deposit is 15 pounds.',
            },
          ],
        },
        {
          id: 'grp-l2',
          title: 'Multiple Choice',
          instruction: 'Choose the correct letter, A, B, or C.',
          type: 'MULTIPLE_CHOICE',
          startNumber: 4,
          endNumber: 5,
          questions: [
            {
              id: 'lq-4',
              questionNumber: 4,
              type: 'MULTIPLE_CHOICE',
              prompt: 'When are induction workshops held?',
              options: [
                { id: 'lo1', label: 'A', text: 'Wednesday mornings' },
                { id: 'lo2', label: 'B', text: 'Thursday evenings' },
                { id: 'lo3', label: 'C', text: 'Saturday afternoons' },
              ],
              correctAnswers: ['B'],
              marks: 1,
              explanation: 'Induction workshops run on Thursday evenings at 6:30 PM.',
            },
            {
              id: 'lq-5',
              questionNumber: 5,
              type: 'MULTIPLE_CHOICE',
              prompt: 'Where should the student collect his smartcard?',
              options: [
                { id: 'lo4', label: 'A', text: 'Ground Floor Security Desk' },
                { id: 'lo5', label: 'B', text: 'Second Floor Quiet Loft' },
                { id: 'lo6', label: 'C', text: 'Main Campus Bookshop' },
              ],
              correctAnswers: ['A'],
              marks: 1,
              explanation: 'He is instructed to collect it from the Ground Floor Security Desk.',
            },
          ],
        },
      ],
    },
  ],
};

export const DEMO_WRITING_PROMPTS: WritingPromptItem[] = [
  {
    id: 'demo-writing-t2',
    title: 'Urban Public Transport Investment vs Highway Expansion (Task 2)',
    taskType: 'TASK_2',
    track: 'ACADEMIC',
    prompt:
      'In many major cities, governments spend large budgets expanding highway networks rather than subsidizing public rail and bus systems. To what extent do you agree or disagree that urban funding should prioritize public transit over roads?',
    minWords: 250,
    recommendedMinutes: 40,
    difficulty: 'INTERMEDIATE',
    tags: ['Opinion Essay', 'Transport', 'Environment'],
    modelAnswers: [
      {
        id: 'model-w1',
        promptId: 'demo-writing-t2',
        targetBand: 8.5,
        title: 'Band 8.5 Model Essay — Balanced Argument with Clear Concession',
        contentHtml:
          '<p>Rapid urbanization has intensified traffic gridlock across global megacities, prompting fierce debate over infrastructure spending. While well-maintained arterial roads remain essential for freight logistics, I strongly agree that municipal budgets should prioritize affordable, high-capacity public transit.</p><p>First, expanding urban highways consistently induces additional private car demand—a well-documented pattern in transport economics—meaning congestion typically returns within a few years of road widening. By contrast, dedicated metro lines and rapid bus corridors move exponentially more commuters per square metre of urban space while lowering per-capita carbon emissions.</p><p>Admittedly, outer agricultural districts and industrial freight corridors cannot rely solely on passenger rail. Nevertheless, even logistics improve when commuters shift out of single-occupancy cars onto reliable buses and trains, freeing existing roadways for essential deliveries.</p><p>In conclusion, although targeted road maintenance supports supply chains, dedicating the bulk of urban transport funds to integrated public transit offers far superior economic, environmental, and social returns.</p>',
        examinerNotes:
          'Directly answers the prompt with a clear position, logical progression, precise collocations ("induced demand", "single-occupancy cars"), and complex clauses.',
        keyVocabulary: ['induced demand', 'arterial roads', 'per-capita emissions', 'gridlock'],
      },
    ],
  },
  {
    id: 'demo-writing-t1-ac',
    title: 'Clean Energy Electricity Generation Share (Task 1 Academic)',
    taskType: 'TASK_1_ACADEMIC',
    track: 'ACADEMIC',
    prompt:
      'Summarize the shifts in renewable electricity generation across four grid regions between 2015 and 2025: Metro Grid coal fell from 68% to 39% while wind+solar climbed from 9% to 38%; North Grid solar jumped from 6% to 34%; Delta Grid remained hydro-anchored near 42%; Island Grid stayed steady near 55% geothermal.',
    minWords: 150,
    recommendedMinutes: 20,
    difficulty: 'INTERMEDIATE',
    tags: ['Bar Chart', 'Data Comparison'],
    modelAnswers: [
      {
        id: 'model-w2',
        promptId: 'demo-writing-t1-ac',
        targetBand: 8.5,
        title: 'Band 8.5 Model Report — Clean Grouping & Contrast',
        contentHtml:
          '<p>The dataset illustrates shifts in clean electricity share across four regional grids between 2015 and 2025.</p><p>Overall, solar and wind grew markedly across industrial grids, whereas hydro and geothermal anchored steady generation in Delta and Island regions.</p><p>Metro Grid recorded the steepest shift away from coal (68% down to 39%), as combined wind and solar surged over fourfold from 9% to 38%. In North Grid, solar rose nearly sixfold from 6% to 34%. Conversely, Island Grid remained steady near 55% geothermal output and Delta Grid maintained roughly 42% hydro capacity.</p>',
        examinerNotes: 'Strong macro overview paired with selective numerical comparisons.',
        keyVocabulary: ['over fourfold', 'anchored steady generation', 'steepest shift'],
      },
    ],
  },
  {
    id: 'demo-writing-t1-gt',
    title: 'Formal Letter Requesting Workplace Study Leave (Task 1 General Training)',
    taskType: 'TASK_1_GT',
    track: 'GENERAL_TRAINING',
    prompt:
      'You have been accepted into an intensive professional certification course that overlaps with two hours of your weekly schedule. Write a formal letter to your line manager explaining the course benefits, proposing shift coverage, and requesting flexible hours.',
    minWords: 150,
    recommendedMinutes: 20,
    difficulty: 'FOUNDATION',
    tags: ['Formal Letter', 'General Training'],
    modelAnswers: [
      {
        id: 'model-w3',
        promptId: 'demo-writing-t1-gt',
        targetBand: 8.5,
        title: 'Band 8.5 Formal Letter — Purposeful & Solution-Oriented',
        contentHtml:
          '<p>Dear Ms. Rahman,</p><p>I am writing to request flexible scheduling on Thursday afternoons for the next twelve weeks to attend an accredited Data Analytics seminar between 3:00 PM and 5:00 PM.</p><p>The course covers automated quality dashboards that will streamline our monthly client audits. Tariq Hasan has agreed to handle urgent escalations during those two hours, and I will extend my Monday and Wednesday shifts until 6:30 PM in exchange.</p><p>Thank you for considering this temporary arrangement.</p><p>Yours sincerely,<br/>Nadia Karim</p>',
        examinerNotes: 'Covers every prompt instruction politely and clearly.',
        keyVocabulary: ['accredited seminar', 'streamline', 'temporary arrangement'],
      },
    ],
  },
];

export const SAMPLE_WRITING_EVALUATION: WritingEvaluationResult = {
  submissionId: 'sample-eval-1',
  overallEstimatedBand: 7.5,
  isOfficialDisclaimer: OFFICIAL_AI_DISCLAIMER,
  wordCount: 274,
  criteria: [
    {
      criterion: 'TASK_ACHIEVEMENT_RESPONSE',
      label: 'Task Response',
      band: 7.5,
      summary: 'Clear thesis maintained throughout with relevant concession on freight transport.',
      strengths: ['Direct position in introduction and conclusion', 'Concrete transport examples'],
      improvements: ['Expand the economic affordability point in paragraph 2 with a specific policy example'],
    },
    {
      criterion: 'COHERENCE_AND_COHESION',
      label: 'Coherence & Cohesion',
      band: 7.5,
      summary: 'Smooth paragraph progression with effective referencing ("this pattern", "by contrast").',
      strengths: ['Clear topic sentences on every body paragraph'],
      improvements: ['Avoid over-relying on "Firstly / Secondly" if natural lexical transitions fit better'],
    },
    {
      criterion: 'LEXICAL_RESOURCE',
      label: 'Lexical Resource',
      band: 7.5,
      summary: 'Natural academic collocations with minimal repetition.',
      strengths: ['Strong use of "traffic gridlock", "single-occupancy cars", "arterial roads"'],
      improvements: ['Replace repeated "big cities" with "metropolitan centres" or "conurbations"'],
    },
    {
      criterion: 'GRAMMATICAL_RANGE_AND_ACCURACY',
      label: 'Grammatical Range & Accuracy',
      band: 7.0,
      summary: 'Good mix of complex clauses, relative clauses, and passive forms with minor punctuation slips.',
      strengths: ['Accurate conditional and concession structures'],
      improvements: ['Check subject-verb agreement in long noun phrases'],
    },
  ],
  grammarMistakes: [
    {
      original: 'The amount of commuters using rail have risen.',
      correction: 'The number of commuters using rail has risen.',
      explanation: 'Use "number of" with countable nouns ("commuters") and singular verb "has".',
    },
  ],
  vocabularyUpgrades: [
    {
      basic: 'very bad traffic jam',
      advanced: 'chronic vehicular congestion / severe gridlock',
      context: 'Increases lexical precision in Task 2 urban policy essays.',
    },
    {
      basic: 'spend more money on',
      advanced: 'allocate a larger share of municipal capital to',
      context: 'Formal academic register.',
    },
  ],
  sentenceSuggestions: [
    {
      original: 'Buses carry many people so traffic gets smaller.',
      improved: 'High-frequency rapid bus corridors substantially lower per-passenger road space, easing peak-hour bottlenecks.',
      reason: 'Combines cause-and-effect smoothly with precise lexical choice.',
    },
  ],
  paragraphFeedback: [
    {
      paragraphIndex: 1,
      focusArea: 'Introduction',
      feedback: 'Paraphrases prompt cleanly and states a crisp thesis.',
    },
    {
      paragraphIndex: 2,
      focusArea: 'Body Paragraph 1',
      feedback: 'Strong main argument; add one sentence quantifying commuter throughput.',
    },
  ],
  weaknesses: ['Minor countable/uncountable noun confusion', 'Occasional informal phrasing'],
  nextSteps: [
    'Review countable vs uncountable quantifiers in Grammar Module',
    'Practice writing stronger topic sentences with AI Essay Rewriter',
  ],
  evaluatedAt: '2026-11-28T10:00:00.000Z',
};

export const SAMPLE_WRITING_REWRITE: WritingRewriteResponse = {
  id: 'sample-rewrite-1',
  originalText:
    'Many cities build big roads for cars instead of buses and trains. I think governments should spend more money on public transport because cars make a lot of traffic jams and pollution.',
  rewrittenText:
    'In numerous metropolitan centres, infrastructure budgets continue to favour highway expansion over mass transit subsidies. I firmly believe municipal authorities should redirect investment toward integrated rail and bus networks, as private vehicle dependency exacerbates both chronic congestion and urban air pollution.',
  targetBand: 8.5,
  originalEstimatedBand: 5.5,
  rewrittenEstimatedBand: 8.5,
  sentenceChanges: [
    {
      original: 'Many cities build big roads for cars instead of buses and trains.',
      rewritten:
        'In numerous metropolitan centres, infrastructure budgets continue to favour highway expansion over mass transit subsidies.',
      category: 'VOCABULARY',
      explanation:
        'Replaces informal phrases ("big roads", "cars") with precise academic terms ("metropolitan centres", "highway expansion", "mass transit subsidies").',
    },
    {
      original: 'because cars make a lot of traffic jams and pollution.',
      rewritten:
        'as private vehicle dependency exacerbates both chronic congestion and urban air pollution.',
      category: 'STRUCTURE',
      explanation:
        'Introduces balanced correlative structure ("both X and Y") and stronger academic verb ("exacerbates").',
    },
  ],
  summaryNotes: [
    'Elevated register from conversational to formal IELTS Academic prose.',
    'Improved cohesion using correlative conjunctions and nominalization.',
  ],
  createdAt: '2026-11-28T10:00:00.000Z',
};

export const DEMO_SPEAKING_TOPICS: SpeakingTopicSet[] = [
  {
    id: 'demo-speaking-1',
    title: 'Technology, Remote Work & Lifelong Learning',
    category: 'Work & Education',
    difficulty: 'INTERMEDIATE',
    parts: [
      {
        part: 1,
        title: 'Part 1 — Introduction & Interview',
        topic: 'Daily Study Habits & Digital Tools',
        prepTimeSeconds: 0,
        speakTimeSeconds: 90,
        questions: [
          'Do you prefer studying in a quiet library or at home?',
          'Which digital tools help you organize your daily schedule?',
          'Has your study routine changed much over the last two years?',
        ],
        sampleAnswer:
          'I prefer a quiet library reading room during mock practice because the calm environment keeps distractions away. To organize tasks daily, I use a digital calendar paired with spaced-repetition flashcards.',
        keyVocabulary: ['reading room', 'spaced-repetition', 'distractions'],
      },
      {
        part: 2,
        title: 'Part 2 — Individual Long Turn (Cue Card)',
        topic: 'Describe a skill you learned online that proved useful',
        prepTimeSeconds: 60,
        speakTimeSeconds: 120,
        questions: ['Speak for 1–2 minutes covering all points on the cue card.'],
        cueCardBullets: [
          'What the skill was and when you started learning it',
          'How you practiced it consistently',
          'What challenges you faced initially',
          'And explain why this skill remains valuable to you today.',
        ],
        sampleAnswer:
          'Earlier this year I taught myself data visualization using Python charts. Initially the syntax felt like a steep learning curve after workdays, yet practicing twenty minutes daily on real city datasets helped me automate team dashboards effortlessly.',
        keyVocabulary: ['steep learning curve', 'syntax', 'automate dashboards'],
      },
      {
        part: 3,
        title: 'Part 3 — Two-Way Discussion',
        topic: 'Future of Higher Education & AI Tutoring',
        prepTimeSeconds: 0,
        speakTimeSeconds: 120,
        questions: [
          'Do you think online degrees will ever hold the same prestige as traditional campus universities?',
          'How should teachers adapt when students have instant access to AI tutors?',
        ],
        sampleAnswer:
          'Rather than forbidding AI tools, educators should pivot toward oral project defences and real-world case analysis where learners explain their reasoning live.',
        keyVocabulary: ['pivot toward', 'oral defence', 'real-world analysis'],
      },
    ],
  },
];

export const SAMPLE_SPEAKING_EVALUATION = {
  attemptId: 'sample-spk-1',
  overallEstimatedBand: 7.5,
  isOfficialDisclaimer: OFFICIAL_AI_DISCLAIMER,
  criteria: [
    {
      label: 'Fluency and Coherence' as const,
      band: 7.5,
      feedback: 'Steady pace with natural discourse markers ("having said that", "for instance"). Minor hesitation when shifting into Part 3 abstractions.',
    },
    {
      label: 'Lexical Resource' as const,
      band: 7.5,
      feedback: 'Effective idiomatic phrases and topic vocabulary ("self-paced curriculum", "steep learning curve").',
    },
    {
      label: 'Grammatical Range and Accuracy' as const,
      band: 7.0,
      feedback: 'Uses present perfect continuous and mixed conditionals accurately with minor slip in article usage.',
    },
    {
      label: 'Pronunciation' as const,
      band: 7.5,
      feedback: 'Clear word stress and rising/falling intonation; watch final consonant clusters in words like "asked" and "projects".',
    },
  ],
  transcript:
    'Earlier this year I taught myself data visualization using Python. At first the syntax felt overwhelming, especially after long workdays, but practicing twenty minutes each evening helped me build real dashboards.',
  pronunciationNotes: [
    'Emphasize final /t/ and /s/ sounds in "projects" and "spreadsheets".',
    'Slow down slightly at clause boundaries to avoid rushing key nouns.',
  ],
  vocabularyRecommendations: [
    { used: 'very hard at first', suggested: 'a steep initial learning curve', note: 'Natural idiom for Band 7.5+' },
  ],
  grammarCorrections: [
    {
      spoken: 'I am learning it since January.',
      corrected: 'I have been learning it since January.',
      rule: 'Use present perfect continuous with "since" for ongoing duration.',
    },
  ],
  fluencySuggestions: ['Use 1-second micro-pauses to plan Part 3 examples rather than repeating "actually".'],
  recommendedNextPractice: 'Part 3 Abstract Cause & Effect Drills',
  evaluatedAt: '2026-11-28T10:00:00.000Z',
};

export const SAMPLE_DASHBOARD_SUMMARY: UserDashboardSummary = {
  currentEstimatedBand: 6.5,
  targetBand: 7.5,
  testsCompleted: 14,
  practiceHours: 32.5,
  streakDays: 9,
  xpTotal: 2480,
  weeklyXp: 420,
  weeklyGoalPercent: 78,
  leagueName: 'Sapphire League',
  skillBands: {
    reading: 7.0,
    listening: 7.0,
    writing: 6.0,
    speaking: 6.5,
  },
  bandHistory: [
    { date: 'Wk 1', overall: 5.5, reading: 6.0, listening: 6.0, writing: 5.5, speaking: 5.5 },
    { date: 'Wk 2', overall: 6.0, reading: 6.5, listening: 6.5, writing: 5.5, speaking: 6.0 },
    { date: 'Wk 3', overall: 6.5, reading: 6.5, listening: 7.0, writing: 6.0, speaking: 6.0 },
    { date: 'Wk 4', overall: 6.5, reading: 7.0, listening: 7.0, writing: 6.0, speaking: 6.5 },
  ],
  weeklyActivity: [
    { day: 'Mon', minutes: 45, xp: 75 },
    { day: 'Tue', minutes: 60, xp: 95 },
    { day: 'Wed', minutes: 30, xp: 45 },
    { day: 'Thu', minutes: 55, xp: 85 },
    { day: 'Fri', minutes: 40, xp: 60 },
    { day: 'Sat', minutes: 70, xp: 110 },
    { day: 'Sun', minutes: 25, xp: 40 },
  ],
  weakQuestionTypes: [
    { type: 'MATCHING_HEADINGS', accuracyPercent: 54, attempts: 18 },
    { type: 'TRUE_FALSE_NOT_GIVEN', accuracyPercent: 62, attempts: 24 },
    { type: 'MAP_DIAGRAM_LABELLING', accuracyPercent: 67, attempts: 12 },
  ],
  recentResults: [],
  recommendedPractice: [
    {
      title: 'Matching Headings Intensive Drill',
      reason: 'Current accuracy is 54% — focus on topic-sentence scanning',
      route: '/app/drills',
      estimatedMinutes: 15,
    },
    {
      title: 'Task 2 Cohesion & Paragraphing',
      reason: 'Boost Writing from 6.0 toward your 7.5 target',
      route: '/app/writing',
      estimatedMinutes: 35,
    },
  ],
};

export const SAMPLE_STUDY_PLAN: StudyPlan = {
  id: 'sample-plan-1',
  config: {
    currentBand: 6.5,
    targetBand: 7.5,
    track: 'ACADEMIC',
    examDate: '2027-01-18',
    dailyMinutes: 60,
    preferredSkills: ['READING', 'WRITING', 'LISTENING', 'SPEAKING'],
  },
  progressPercent: 64,
  daysRemaining: 51,
  weakSkills: ['Writing Task 2 Cohesion', 'Matching Headings'],
  updatedAt: '2026-11-28T09:00:00.000Z',
  weeklyTasks: [
    {
      id: 'st-1',
      scheduledDate: 'Today',
      title: 'Reading Drill: Matching Headings (12 Qs)',
      description: 'Focus on eliminating distractor headings using first/last sentence clues.',
      skill: 'READING',
      estimatedMinutes: 20,
      targetRoute: '/app/drills',
      completed: true,
      priority: 'HIGH',
    },
    {
      id: 'st-2',
      scheduledDate: 'Today',
      title: 'Writing Task 2 Timed Essay + AI Review',
      description: 'Write 260+ words on urban transport policy and compare with Band 8.5 model.',
      skill: 'WRITING',
      estimatedMinutes: 40,
      targetRoute: '/app/writing',
      completed: false,
      priority: 'HIGH',
    },
    {
      id: 'st-3',
      scheduledDate: 'Tomorrow',
      title: 'Listening Section 1 & 2 Form Completion',
      description: 'Practice spelling accuracy and distractors in British accents.',
      skill: 'LISTENING',
      estimatedMinutes: 25,
      targetRoute: '/app/listening',
      completed: false,
      priority: 'MEDIUM',
    },
    {
      id: 'st-4',
      scheduledDate: 'Day 3',
      title: 'Speaking Part 2 Cue Card Timing',
      description: '1 minute note preparation + 2 minute sustained monologue with waveform check.',
      skill: 'SPEAKING',
      estimatedMinutes: 20,
      targetRoute: '/app/speaking',
      completed: false,
      priority: 'MEDIUM',
    },
  ],
};

export const SAMPLE_GRAMMAR_LESSONS: GrammarLesson[] = [
  {
    id: 'gram-1',
    category: 'Complex Sentences & Cohesion',
    title: 'Concessive Clauses: Although vs Despite / In Spite Of',
    level: 'INTERMEDIATE',
    englishExplanation:
      'Use "although" or "even though" before a full clause (subject + verb). Use "despite" or "in spite of" before a noun phrase, gerund (-ing), or "the fact that". This structure boosts Band 7+ Grammatical Range in Writing Task 2.',
    bengaliExplanation:
      '"Although" বা "Even though"-এর পর সম্পূর্ণ Clause (Subject + Verb) বসে। অন্যদিকে "Despite" বা "In spite of"-এর পর Noun phrase বা Verb+ing বসে। Task 2 রাইটিংয়ে এটি ব্যান্ড স্কোর বাড়াতে দারুণ সাহায্য করে।',
    examples: [
      {
        sentence: 'Although urban rail networks require high capital, they reduce congestion over time.',
        highlight: 'Although urban rail networks require high capital',
        note: 'Followed by subject + verb clause.',
      },
      {
        sentence: 'Despite requiring high initial capital, urban rail networks reduce congestion.',
        highlight: 'Despite requiring high initial capital',
        note: 'Followed by gerund phrase.',
      },
    ],
    quiz: [
      {
        id: 'gq-1',
        question: '________ the rising cost of living, many graduates still move to megacities.',
        options: ['Although', 'Despite', 'Even though', 'Whereas'],
        correctIndex: 1,
        explanation: '"the rising cost of living" is a noun phrase, so "Despite" is grammatically required.',
      },
    ],
    completed: true,
    recommended: true,
    status: 'PUBLISHED',
  },
  {
    id: 'gram-2',
    category: 'Verb Tenses & Aspect',
    title: 'Describing Trends in Task 1: Past Simple vs Present Perfect',
    level: 'FOUNDATION',
    englishExplanation:
      'Use Past Simple for completed historical periods (e.g., "between 2010 and 2020"). Use Present Perfect when trends continue from the past into the present ("since 2015").',
    bengaliExplanation:
      'অতীতের নির্দিষ্ট সময়ের পরিসংখ্যান বোঝাতে Past Simple এবং অতীত থেকে শুরু হয়ে বর্তমান পর্যন্ত চলমান ধারা বোঝাতে Present Perfect tense ব্যবহার করুন।',
    examples: [
      {
        sentence: 'Solar capacity doubled between 2015 and 2020.',
        highlight: 'doubled between 2015 and 2020',
        note: 'Finished time window -> Past Simple.',
      },
    ],
    quiz: [
      {
        id: 'gq-2',
        question: 'Since 2018, remote university enrollments ________ by nearly 40%.',
        options: ['rose', 'have risen', 'rise', 'were rising'],
        correctIndex: 1,
        explanation: '"Since 2018" connects a past starting point to the present, requiring Present Perfect.',
      },
    ],
    completed: false,
    recommended: true,
    status: 'PUBLISHED',
  },
];

export const SAMPLE_VOCABULARY: VocabularyItem[] = [
  {
    id: 'voc-1',
    word: 'Mitigate',
    phonetic: '/ˈmɪt.ɪ.ɡeɪt/',
    partOfSpeech: 'verb',
    topic: 'Environment & Policy',
    difficulty: 'INTERMEDIATE',
    meaning: 'To make something less harmful, unpleasant, or severe.',
    bengaliTranslation: 'তীব্রতা বা ক্ষতি কমানো / প্রশমিত করা',
    exampleSentence: 'Urban tree canopies help mitigate extreme summer heat in dense neighbourhoods.',
    synonyms: ['alleviate', 'lessen', 'moderate'],
    collocations: ['mitigate the impact', 'mitigate climate risks'],
    isSaved: true,
    isFavorite: true,
    masteryLevel: 80,
  },
  {
    id: 'voc-2',
    word: 'Ubiquitous',
    phonetic: '/juːˈbɪk.wɪ.təs/',
    partOfSpeech: 'adjective',
    topic: 'Technology & Society',
    difficulty: 'ADVANCED',
    meaning: 'Present, appearing, or found everywhere.',
    bengaliTranslation: 'সর্বব্যাপী / সর্বত্র বিদ্যমান',
    exampleSentence: 'Mobile banking apps have become ubiquitous across both rural and urban communities.',
    synonyms: ['omnipresent', 'pervasive', 'widespread'],
    collocations: ['become ubiquitous', 'ubiquitous connectivity'],
    isSaved: false,
    isFavorite: false,
    masteryLevel: 40,
  },
  {
    id: 'voc-3',
    word: 'Disparity',
    phonetic: '/dɪˈspær.ə.ti/',
    partOfSpeech: 'noun',
    topic: 'Economy & Inequality',
    difficulty: 'INTERMEDIATE',
    meaning: 'A great difference or inequality between two conditions or groups.',
    bengaliTranslation: 'বৈষম্য বা বড় ধরনের পার্থক্য',
    exampleSentence: 'The chart highlights a widening disparity between coastal and inland household incomes.',
    synonyms: ['gap', 'imbalance', 'inequality'],
    collocations: ['widening disparity', 'regional disparity'],
    isSaved: true,
    isFavorite: false,
    masteryLevel: 65,
  },
];

export const SAMPLE_LIBRARY_LESSONS: LearningLesson[] = [
  {
    id: 'lib-1',
    title: 'Mastering True / False / Not Given Without Overthinking',
    slug: 'mastering-tfng',
    module: 'READING',
    track: 'BOTH',
    durationMinutes: 14,
    summary: 'Step-by-step method to separate "contradicts the text" (FALSE) from "no information" (NOT GIVEN).',
    englishNotesHtml:
      '<h3>Core Decision Rule</h3><p>Convert the statement into a yes/no question and locate the exact sentence in the passage using proper nouns, numbers, or dates. Never rely on background world knowledge.</p>',
    bengaliNotesHtml:
      '<h3>সহজ কৌশল</h3><p>বিবৃতিটির বিপরীত তথ্য প্যাসেজে স্পষ্ট থাকলে উত্তর <strong>FALSE</strong>, আর তথ্যের কোনো উল্লেখ না থাকলে উত্তর <strong>NOT GIVEN</strong>। নিজস্ব সাধারণ জ্ঞান ব্যবহার করবেন না।</p>',
    tags: ['TFNG', 'Strategy', 'Band 8'],
    isFree: true,
    completed: false,
    status: 'PUBLISHED',
  },
  {
    id: 'lib-2',
    title: 'Writing Task 1 Overview Paragraph Formula (Academic)',
    slug: 'task-1-overview-formula',
    module: 'WRITING',
    track: 'ACADEMIC',
    durationMinutes: 18,
    summary: 'How to spot the 2–3 highest-level macro trends in charts, maps, and process diagrams.',
    englishNotesHtml:
      '<h3>Overview Checklist</h3><ul><li>Identify highest and lowest figures overall.</li><li>Group rising vs falling trajectories.</li><li>Omit exact decimal numbers in the overview.</li></ul>',
    bengaliNotesHtml:
      '<p>Overview প্যারাগ্রাফে নির্দিষ্ট সংখ্যা উল্লেখ না করে সামগ্রিক প্রবণতা (সবচেয়ে বড় ও ছোট পরিবর্তন) সংক্ষেপে লিখুন।</p>',
    tags: ['Task 1', 'Overview', 'Academic'],
    isFree: true,
    completed: true,
    status: 'PUBLISHED',
  },
];

export const SAMPLE_ACHIEVEMENTS: AchievementBadge[] = [
  {
    id: 'ach-1',
    code: 'FIRST_MOCK',
    title: 'Exam Starter',
    description: 'Complete your first timed IELTS practice or mock section.',
    xpReward: 150,
    category: 'Milestones',
    unlocked: true,
    unlockedAt: '2026-11-14T12:00:00.000Z',
    progressCurrent: 1,
    progressTarget: 1,
  },
  {
    id: 'ach-2',
    code: 'STREAK_7',
    title: '7-Day Consistency',
    description: 'Maintain an active study streak for 7 consecutive days.',
    xpReward: 300,
    category: 'Streaks',
    unlocked: true,
    unlockedAt: '2026-11-26T08:00:00.000Z',
    progressCurrent: 7,
    progressTarget: 7,
  },
  {
    id: 'ach-3',
    code: 'VOCAB_100',
    title: 'Lexical Builder',
    description: 'Master 100 academic IELTS vocabulary flashcards.',
    xpReward: 400,
    category: 'Vocabulary',
    unlocked: false,
    progressCurrent: 64,
    progressTarget: 100,
  },
];

export const SAMPLE_LEADERBOARD: LeaderboardEntry[] = [
  {
    rank: 1,
    userId: 101,
    name: 'Nusrat Jahan',
    username: 'nusrat_85',
    xp: 3820,
    streakDays: 21,
    league: 'Sapphire League',
    estimatedBand: 8.0,
  },
  {
    rank: 2,
    userId: 102,
    name: 'Farhan Ahmed',
    username: 'farhan_ielts',
    xp: 3410,
    streakDays: 14,
    league: 'Sapphire League',
    estimatedBand: 7.5,
  },
  {
    rank: 3,
    userId: 103,
    name: 'Tasnim Chowdhury',
    username: 'tasnim_c',
    xp: 2950,
    streakDays: 11,
    league: 'Sapphire League',
    estimatedBand: 7.5,
  },
];

export const SAMPLE_SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'plan-free',
    code: 'FREE',
    name: 'Free Starter',
    description: 'Explore core IELTS demos, diagnostic sample, and starter library lessons.',
    priceUsd: 0,
    priceBdt: 0,
    billingCycleDays: 30,
    features: [
      'Public Reading, Listening, Writing & Speaking demos',
      '2 free practice sections per module',
      'Core Vocabulary & Grammar notes (EN + বাংলা)',
    ],
    limits: {
      mockTestsPerMonth: 1,
      aiWritingEvaluations: 2,
      aiSpeakingEvaluations: 2,
      aiTutorMessages: 20,
    },
    isActive: true,
  },
  {
    id: 'plan-basic',
    code: 'BASIC',
    name: '1-Month Sprint Pass',
    description: 'Fixed-duration 30-day access with no auto-debit surprises—ideal before test day.',
    priceUsd: 7.49,
    priceBdt: 890,
    billingCycleDays: 30,
    features: [
      'Full Academic & General Training test library',
      'Unlimited Reading & Listening Question-Type Drills',
      '20 AI Writing & Speaking criterion evaluations',
      'Personalized daily study plan & analytics',
    ],
    limits: {
      mockTestsPerMonth: 8,
      aiWritingEvaluations: 20,
      aiSpeakingEvaluations: 20,
      aiTutorMessages: 300,
    },
    isActive: true,
  },
  {
    id: 'plan-premium',
    code: 'PREMIUM',
    name: '3-Month Band Boost Pro',
    description: 'Best value complete preparation pass with unlimited AI Writing, Speaking & Mihu-style AI Tutor.',
    priceUsd: 14.99,
    priceBdt: 1790,
    billingCycleDays: 90,
    isPopular: true,
    features: [
      'Unlimited Full Computer-Delivered Mock Tests',
      'Unlimited AI Writing Evaluations & Essay Rewriter',
      'Unlimited AI Speaking Examiner & Pronunciation Notes',
      '24/7 Bilingual AI IELTS Tutor (English & বাংলা)',
      'bKash / Nagad / Card prepaid pass support',
    ],
    limits: {
      mockTestsPerMonth: 'UNLIMITED',
      aiWritingEvaluations: 'UNLIMITED',
      aiSpeakingEvaluations: 'UNLIMITED',
      aiTutorMessages: 'UNLIMITED',
    },
    isActive: true,
  },
  {
    id: 'plan-pro',
    code: 'PROFESSIONAL',
    name: '6-Month Mastery + Cohort',
    description: 'Extended mentorship timeline with priority support and full diagnostic archives.',
    priceUsd: 24.99,
    priceBdt: 2990,
    billingCycleDays: 180,
    features: [
      'Everything in Band Boost Pro for 180 days',
      'Priority human support ticket resolution',
      'Downloadable score progress reports',
    ],
    limits: {
      mockTestsPerMonth: 'UNLIMITED',
      aiWritingEvaluations: 'UNLIMITED',
      aiSpeakingEvaluations: 'UNLIMITED',
      aiTutorMessages: 'UNLIMITED',
    },
    isActive: true,
  },
];

export const SAMPLE_MOCK_RESULT: TestAttemptResult = {
  attemptId: 'sample-mock-result-1',
  testId: 'demo-reading-1',
  testTitle: 'Full Academic Mock Test #12 (Sample Report)',
  track: 'ACADEMIC',
  skill: 'FULL_MOCK',
  mode: 'DEMO',
  submittedAt: '2026-11-27T14:30:00.000Z',
  durationTakenSeconds: 7820,
  overallBand: 7.0,
  rawScore: 63,
  totalQuestions: 80,
  correctCount: 63,
  incorrectCount: 14,
  unansweredCount: 3,
  xpEarned: 250,
  skillBreakdown: [
    { skill: 'LISTENING', rawScore: 32, maxRawScore: 40, estimatedBand: 7.5, accuracyPercent: 80 },
    { skill: 'READING', rawScore: 31, maxRawScore: 40, estimatedBand: 7.0, accuracyPercent: 78 },
    { skill: 'WRITING', estimatedBand: 6.5 },
    { skill: 'SPEAKING', estimatedBand: 7.0 },
  ],
  sectionBreakdown: [
    { sectionId: 'l1', sectionTitle: 'Listening Sec 1–4', correct: 32, total: 40, accuracyPercent: 80 },
    { sectionId: 'r1', sectionTitle: 'Reading Passages 1–3', correct: 31, total: 40, accuracyPercent: 78 },
  ],
  questionTypeBreakdown: [
    { type: 'TRUE_FALSE_NOT_GIVEN', correct: 6, total: 8, accuracyPercent: 75 },
    { type: 'MATCHING_HEADINGS', correct: 4, total: 7, accuracyPercent: 57 },
    { type: 'SUMMARY_COMPLETION', correct: 8, total: 9, accuracyPercent: 89 },
  ],
  strongestSkill: 'Listening (7.5)',
  weakestSkill: 'Writing (6.5)',
  recommendations: [
    'Focus on Writing Task 2 paragraph coherence to push overall band from 7.0 to 7.5.',
    'Complete two 15-minute Matching Headings drills to improve scanning speed.',
  ],
  questionResults: [],
};

export const SAMPLE_CATEGORIES: TestCategory[] = [
  {
    id: 'cat-1',
    slug: 'academic-reading',
    name: 'Academic Reading',
    description: 'University-style long passages with all 15 IELTS Reading question formats.',
    skill: 'READING',
    track: 'ACADEMIC',
    testsCount: 42,
    isActive: true,
  },
  {
    id: 'cat-2',
    slug: 'general-training-reading',
    name: 'General Training Reading',
    description: 'Everyday workplace notices, handbooks, and general interest texts.',
    skill: 'READING',
    track: 'GENERAL_TRAINING',
    testsCount: 24,
    isActive: true,
  },
  {
    id: 'cat-3',
    slug: 'listening-sections',
    name: 'Listening Sections 1–4',
    description: 'Dialogues and academic monologues across British, Australian, and North American accents.',
    skill: 'LISTENING',
    track: 'BOTH',
    testsCount: 36,
    isActive: true,
  },
];

export const SAMPLE_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann-1',
    title: 'Computer-Delivered Mock Series Updated',
    message: 'New Academic & General Training simulation drills aligned with 2026 testing patterns.',
    audience: 'ALL',
    severity: 'INFO',
    isActive: true,
    startsAt: '2026-11-20T00:00:00.000Z',
    createdAt: '2026-11-20T00:00:00.000Z',
  },
];

export const SAMPLE_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud-1',
    actorId: 1,
    actorEmail: 'superadmin@scholarband.example',
    actorRole: 'SUPER_ADMIN',
    action: 'USER_ROLE_UPDATED',
    resource: 'users',
    resourceId: '14',
    status: 'SUCCESS',
    ipAddress: '10.0.0.12',
    details: 'Assigned ADMIN role after team onboarding',
    createdAt: '2026-11-28T08:15:00.000Z',
  },
];
