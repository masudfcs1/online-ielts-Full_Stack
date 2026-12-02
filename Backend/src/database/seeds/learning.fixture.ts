import { DifficultyLevel, IeltsTrack, LearningModule, Prisma } from '@prisma/client';
import { prisma } from '../prisma';

const LIBRARY_LESSONS: Array<{
  slug: string;
  title: string;
  module: LearningModule;
  track: IeltsTrack;
  durationMinutes: number;
  summary: string;
  englishNotesHtml: string;
  bengaliNotesHtml: string;
  tags: string[];
}> = [
  {
    slug: 'mastering-tfng',
    title: 'Mastering True / False / Not Given Without Overthinking',
    module: 'READING',
    track: 'BOTH',
    durationMinutes: 14,
    summary: 'Distinguish explicit contradictions (FALSE) from unstated details (NOT GIVEN).',
    englishNotesHtml:
      '<h3>Core Decision Rule</h3><p>Match anchors (dates, proper nouns, numbers) first. <strong>Example Q:</strong> "Solar panels cut bills to zero." Passage says: "Solar cuts daytime bills by 40%." <strong>Answer:</strong> FALSE (direct numerical contradiction).</p>',
    bengaliNotesHtml:
      '<h3>সহজ কৌশল</h3><p>বিবৃতিটির বিপরীত তথ্য প্যাসেজে থাকলে <strong>FALSE</strong>, আর তথ্যের কোনো উল্লেখ না থাকলে <strong>NOT GIVEN</strong> নির্বাচন করুন।</p>',
    tags: ['TFNG', 'Reading', 'Strategy'],
  },
  {
    slug: 'listening-distractor-traps',
    title: 'Spotting Self-Corrections & Distractor Traps in Listening Sec 1–2',
    module: 'LISTENING',
    track: 'BOTH',
    durationMinutes: 12,
    summary: 'Track speaker corrections triggered by "actually", "sorry", and "rather than".',
    englishNotesHtml:
      '<h3>How Distractors Work</h3><p>Speakers often revise a price, date, or postcode mid-sentence. <strong>Sample Audio Clue:</strong> "Meet at Room 204—actually, maintenance closed that wing, so we moved to Room 312." <strong>Correct Answer:</strong> 312.</p>',
    bengaliNotesHtml:
      '<p>বক্তা প্রথমে একটি তথ্য দিয়ে "actually" বা "sorry" বলে তা পরিবর্তন করলে শেষের সংশোধিত তথ্যটিই সঠিক উত্তর।</p>',
    tags: ['Listening', 'Distractors', 'Section 1'],
  },
  {
    slug: 'task-1-overview-formula',
    title: 'Writing Task 1 Academic Overview Formula (Charts, Maps & Processes)',
    module: 'WRITING',
    track: 'ACADEMIC',
    durationMinutes: 18,
    summary: 'Select highest/lowest macro trends without listing raw decimals prematurely.',
    englishNotesHtml:
      '<h3>Overview Structure</h3><ul><li>State overarching upward/downward direction cleanly.</li><li>Contrast dominant leaders vs lagging categories.</li><li><strong>Band 8 Answer Model:</strong> "Overall, renewable wind and solar expanded steeply across all grids, whereas coal dependency declined sharply."</li></ul>',
    bengaliNotesHtml:
      '<p>Overview প্যারাগ্রাফে নির্দিষ্ট দশমিক সংখ্যা না দিয়ে সবচেয়ে বড় ও ছোট সামগ্রিক পরিবর্তনগুলো তুলনামূলকভাবে লিখুন।</p>',
    tags: ['Writing Task 1', 'Overview', 'Academic'],
  },
  {
    slug: 'speaking-part2-ppre-framework',
    title: 'Sustaining Fluent 2-Minute Monologues in Speaking Part 2',
    module: 'SPEAKING',
    track: 'BOTH',
    durationMinutes: 15,
    summary: 'Expand cue card bullets smoothly with background context and future reflection.',
    englishNotesHtml:
      '<h3>PPRE Storytelling Method</h3><p>Cover <strong>Past context</strong> &rarr; <strong>Peak moment</strong> &rarr; <strong>Personal reaction</strong> &rarr; <strong>Reflection</strong> so you speak fluently past 90 seconds without repeating adjectives.</p>',
    bengaliNotesHtml:
      '<p>Cue card-এ ১-২ মিনিট সাবলীলভাবে বলতে ঘটনার পটভূমি, মূল অভিজ্ঞতা এবং ভবিষ্যতের প্রভাব ধাপে ধাপে বলুন।</p>',
    tags: ['Speaking Part 2', 'Fluency', 'Cue Card'],
  },
  {
    slug: 'nominalization-cohesion-mastery',
    title: 'Academic Cohesion via Reference Chains & Nominalization',
    module: 'GRAMMAR',
    track: 'ACADEMIC',
    durationMinutes: 16,
    summary: 'Replace repetitive "Moreover/Furthermore" starters with natural noun references.',
    englishNotesHtml:
      '<h3>Band 8+ Linking Technique</h3><p>Instead of repeating full clauses, condense prior ideas into "this shift", "such subsidies", or "that thermal bottleneck" to lift Coherence & Cohesion scores naturally.</p>',
    bengaliNotesHtml:
      '<p>প্রতিটি বাক্যে "Moreover/Firstly" না লিখে "this shift" বা "such investment"-এর মতো রেফারেন্স শব্দ ব্যবহার করুন।</p>',
    tags: ['Cohesion', 'Grammar', 'Band 8'],
  },
  {
    slug: 'high-value-paraphrase-clusters',
    title: 'High-Frequency Academic Collocation Families for Band 8',
    module: 'VOCABULARY',
    track: 'BOTH',
    durationMinutes: 14,
    summary: 'Pair verbs accurately with policy nouns to eliminate awkward direct translations.',
    englishNotesHtml:
      '<h3>Precision Collocations</h3><p>Use <em>allocate capital</em> (not "give big money"), <em>alleviate gridlock</em> (not "reduce heavy jam"), and <em>precipitate decline</em> accurately across Reading & Writing.</p>',
    bengaliNotesHtml:
      '<p>সঠিক Verb+Noun Collocation (যেমন: allocate capital, mitigate risks) ব্যবহার করলে Lexical Resource ব্যান্ড স্কোর দ্রুত বাড়ে।</p>',
    tags: ['Vocabulary', 'Collocations', 'Lexical Resource'],
  },
];

const GRAMMAR_FIXTURES = [
  {
    categorySlug: 'complex-sentences',
    categoryName: 'Complex Sentences & Cohesion',
    title: 'Concessive Clauses: Although vs Despite',
    level: 'INTERMEDIATE' as DifficultyLevel,
    englishExplanation:
      'Use "although" or "even though" before subject + verb; use "despite" or "in spite of" before a noun phrase or -ing gerund.',
    bengaliExplanation: '"Although"-এর পর Clause এবং "Despite"-এর পর Noun phrase বা Gerund বসে।',
    examples: [
      {
        sentence: 'Although rail requires capital, it cuts congestion.',
        highlight: 'Although rail requires capital',
        note: 'Clause structure (subject + verb)',
      },
      {
        sentence: 'Despite requiring heavy investment, public transit pays off long term.',
        highlight: 'Despite requiring heavy investment',
        note: 'Gerund phrase after Despite',
      },
    ],
    quiz: [
      {
        id: 'gq-1',
        question: '________ high initial costs, rail transit pays off.',
        options: ['Although', 'Despite', 'Even though', 'Whereas'],
        correctIndex: 1,
        explanation: '"high initial costs" is a noun phrase, requiring Despite.',
      },
      {
        id: 'gq-1b',
        question: '________ the weather worsened, coastal surveyors finished mapping.',
        options: ['Despite', 'In spite of', 'Although', 'Because of'],
        correctIndex: 2,
        explanation: '"the weather worsened" is a full clause (subject + verb), so use Although.',
      },
      {
        id: 'gq-1c',
        question: '________ extensive municipal funding, rural clinics still report staffing gaps.',
        options: ['Even though', 'Despite', 'Although', 'Whereas'],
        correctIndex: 1,
        explanation: '"extensive municipal funding" is a noun phrase, requiring Despite.',
      },
    ],
  },
  {
    categorySlug: 'verb-tenses-aspect',
    categoryName: 'Verb Tenses & Aspect',
    title: 'Describing Trends: Past Simple vs Present Perfect vs Projected Future',
    level: 'FOUNDATION' as DifficultyLevel,
    englishExplanation:
      'Use Past Simple for closed past windows ("from 2010 to 2018"). Use Present Perfect for changes continuing to now ("since 2018"), and "is projected to" for future forecasts.',
    bengaliExplanation:
      'নির্দিষ্ট অতীত সময়ের পরিসংখ্যানে Past Simple এবং অতীত থেকে বর্তমান অবধি চলমান পরিবর্তনে Present Perfect tense ব্যবহার করুন।',
    examples: [
      {
        sentence: 'Solar electricity output tripled between 2014 and 2019.',
        highlight: 'tripled between 2014 and 2019',
        note: 'Completed past timeframe',
      },
      {
        sentence: 'Since 2020, remote graduate enrollment has climbed steadily.',
        highlight: 'Since 2020 ... has climbed',
        note: 'Continuity to present',
      },
    ],
    quiz: [
      {
        id: 'gq-2a',
        question: 'Since 2019, electric bus fleets across major capitals ________ substantially.',
        options: ['expanded', 'have expanded', 'expand', 'are expand'],
        correctIndex: 1,
        explanation:
          '"Since 2019" links past to present, requiring Present Perfect ("have expanded").',
      },
      {
        id: 'gq-2b',
        question: 'Coal generation peaked in 2012 and subsequently ________ by half by 2016.',
        options: ['has fallen', 'fell', 'falls', 'will falling'],
        correctIndex: 1,
        explanation: 'Both 2012 and 2016 lie strictly in the finished past, requiring Past Simple.',
      },
      {
        id: 'gq-2c',
        question: 'By 2035, automated freight hubs ________ to handle over 60% of port volume.',
        options: ['are projected', 'projected', 'were project', 'had projected'],
        correctIndex: 0,
        explanation:
          'Future statistical forecasts typically use Present Passive "are projected to".',
      },
    ],
  },
  {
    categorySlug: 'passive-voice-academic',
    categoryName: 'Passive Voice & Academic Objectivity',
    title: 'Industrial Process Descriptions & Impersonal Academic Structures',
    level: 'INTERMEDIATE' as DifficultyLevel,
    englishExplanation:
      'Use Passive Voice ("are sorted", "is heated") in Task 1 process diagrams when the action matters more than who performs it, and use "It is widely argued that..." to avoid overly personal claims in Task 2.',
    bengaliExplanation:
      'প্রক্রিয়াগত ডায়াগ্রামে কাজের ওপর গুরুত্ব দিতে Passive Voice ("is heated", "are pressed") ব্যবহার করা বাধ্যতামূলক।',
    examples: [
      {
        sentence: 'Recovered paper sheets are shredded and mixed with warm water.',
        highlight: 'are shredded and mixed',
        note: 'Present simple passive for manufacturing stages',
      },
    ],
    quiz: [
      {
        id: 'gq-3a',
        question: 'Once harvested, ripe cocoa beans ________ under direct sunlight for seven days.',
        options: ['dry', 'are dried', 'drying', 'dried by'],
        correctIndex: 1,
        explanation: 'Process diagrams require Present Simple Passive ("are dried").',
      },
      {
        id: 'gq-3b',
        question: 'Prior to bottling, impurities must ________ through activated carbon filters.',
        options: ['remove', 'be removed', 'removed', 'removing'],
        correctIndex: 1,
        explanation: 'Modal passive construction uses modal + be + past participle ("be removed").',
      },
      {
        id: 'gq-3c',
        question: 'Glass cullet is sorted by colour before it ________ into molten furnaces.',
        options: ['feeds', 'is fed', 'feeding', 'was feed'],
        correctIndex: 1,
        explanation:
          'Use Present Simple Passive ("is fed") in cyclical manufacturing descriptions.',
      },
    ],
  },
  {
    categorySlug: 'conditionals-hedging',
    categoryName: 'Conditionals & Academic Hedging',
    title: 'Second & Mixed Conditionals + Hedging Modals for Band 8+',
    level: 'BAND_8_PLUS' as DifficultyLevel,
    englishExplanation:
      'Combine Second Conditionals ("If municipalities subsidized ferries, traffic would decline") with cautious modals ("may mitigate", "tends to discourage") to sound objective rather than sweeping.',
    bengaliExplanation:
      'সম্ভাব্য ফলাফল ও নীতিগত সুপারিশ বোঝাতে Second Conditional এবং সতর্কতা প্রকাশে "tends to / may" ব্যবহার করুন।',
    examples: [
      {
        sentence:
          'Had cities invested in tramways earlier, commuters would face less congestion today.',
        highlight: 'Had cities invested ... would face',
        note: 'Inverted Mixed Conditional (Past action -> Present consequence)',
      },
    ],
    quiz: [
      {
        id: 'gq-4a',
        question:
          'If governments expanded cycle superhighways, peak-hour emissions ________ considerably.',
        options: ['will drop', 'would decline', 'declined', 'had dropped'],
        correctIndex: 1,
        explanation:
          'Hypothetical present/future condition uses If + Past Simple, ... would + base verb.',
      },
      {
        id: 'gq-4b',
        question:
          'Which statement demonstrates appropriate academic hedging rather than exaggeration?',
        options: [
          'Screen time always ruins every child’s eyesight forever.',
          'Prolonged late-night screen exposure appears to disrupt adolescent sleep cycles.',
          'Smartphones are 100% impossible to regulate.',
        ],
        correctIndex: 1,
        explanation: '"appears to disrupt" uses objective academic hedging.',
      },
      {
        id: 'gq-4c',
        question:
          'Had urban planners preserved wetlands earlier, seasonal flooding ________ less severe today.',
        options: ['would be', 'will be', 'was', 'is being'],
        correctIndex: 0,
        explanation:
          'Inverted mixed conditional linking past condition to present result uses "would + base verb".',
      },
    ],
  },
  {
    categorySlug: 'relative-clauses-parallelism',
    categoryName: 'Relative Clauses & Parallelism',
    title: 'Non-Defining Relative Clauses & Fixing Comma Splices',
    level: 'ADVANCED' as DifficultyLevel,
    englishExplanation:
      'Add commentary cleanly with non-defining clauses ("which disproportionately affects renters") and separate two independent clauses using semicolons or conjunctions instead of comma splices.',
    bengaliExplanation:
      'দুটি স্বতন্ত্র বাক্যকে কেবল কমা দিয়ে জোড়া না দিয়ে "; however," বা Non-defining "which" clause ব্যবহার করুন।',
    examples: [
      {
        sentence:
          'Property rents spiked near business parks, which forced junior workers into outer suburbs.',
        highlight: ', which forced junior workers',
        note: 'Sentence-modifying non-defining clause',
      },
    ],
    quiz: [
      {
        id: 'gq-5a',
        question: 'Select the sentence with zero comma-splice errors:',
        options: [
          'Electric scooters reduce noise, they still pose sidewalk hazards.',
          'Electric scooters reduce noise; however, they still pose sidewalk hazards.',
          'Electric scooters reduce noise however they still pose sidewalk hazards.',
        ],
        correctIndex: 1,
        explanation: 'A semicolon before "however," joins two independent clauses grammatically.',
      },
      {
        id: 'gq-5b',
        question: 'Choose the sentence with clean non-defining commentary:',
        options: [
          'Tuition rose 12%, that discouraged part-time applicants.',
          'Tuition rose 12%, which discouraged part-time applicants.',
          'Tuition rose 12% what discouraged part-time applicants.',
        ],
        correctIndex: 1,
        explanation: 'Sentence-level non-defining clauses always use ", which" (never "that").',
      },
      {
        id: 'gq-5c',
        question: 'Select the sentence maintaining strict grammatical parallelism:',
        options: [
          'Effective cities invest in reliable transit, expanding parks, and affordable clinics.',
          'Effective cities invest in reliable transit, expansive parks, and affordable clinics.',
          'Effective cities invest in transit, to expand parks, and clinics.',
        ],
        correctIndex: 1,
        explanation: 'Three adjective + noun phrases keep parallel grammatical symmetry.',
      },
    ],
  },
];

const VOCABULARY_ENTRIES = [
  {
    word: 'Mitigate',
    phonetic: '/ˈmɪt.ɪ.ɡeɪt/',
    partOfSpeech: 'verb',
    topic: 'Environment & Policy',
    difficulty: 'INTERMEDIATE' as DifficultyLevel,
    meaning: 'To make something less harmful or severe.',
    bengaliTranslation: 'তীব্রতা বা ক্ষতি প্রশমিত করা',
    exampleSentence: 'Tree canopies mitigate summer urban heat.',
    synonyms: ['alleviate', 'lessen', 'moderate'],
    collocations: ['mitigate risks', 'mitigate the impact'],
  },
  {
    word: 'Ubiquitous',
    phonetic: '/juːˈbɪk.wɪ.təs/',
    partOfSpeech: 'adjective',
    topic: 'Technology & Society',
    difficulty: 'ADVANCED' as DifficultyLevel,
    meaning: 'Present, appearing, or found everywhere.',
    bengaliTranslation: 'সর্বব্যাপী / সর্বত্র বিদ্যমান',
    exampleSentence: 'Mobile banking apps have become ubiquitous across rural and urban districts.',
    synonyms: ['omnipresent', 'pervasive', 'widespread'],
    collocations: ['become ubiquitous', 'ubiquitous connectivity'],
  },
  {
    word: 'Disparity',
    phonetic: '/dɪˈspær.ə.ti/',
    partOfSpeech: 'noun',
    topic: 'Economy & Inequality',
    difficulty: 'INTERMEDIATE' as DifficultyLevel,
    meaning: 'A significant difference or inequality between two groups or conditions.',
    bengaliTranslation: 'বৈষম্য বা বড় ধরনের পার্থক্য',
    exampleSentence:
      'Census records reveal a persistent income disparity between coastal and inland regions.',
    synonyms: ['gap', 'imbalance', 'inequality'],
    collocations: ['widening disparity', 'regional disparity'],
  },
  {
    word: 'Exacerbate',
    phonetic: '/ɪɡˈzæs.ə.beɪt/',
    partOfSpeech: 'verb',
    topic: 'Urbanization & Policy',
    difficulty: 'ADVANCED' as DifficultyLevel,
    meaning: 'To make an existing problem, bad situation, or negative feeling worse.',
    bengaliTranslation: 'পরিস্থিতি আরও জটিল বা খারাপ করা',
    exampleSentence:
      'Widening commuter highways often exacerbates bottleneck congestion in downtown streets.',
    synonyms: ['worsen', 'aggravate', 'intensify'],
    collocations: ['exacerbate congestion', 'exacerbate shortages'],
  },
  {
    word: 'Pragmatic',
    phonetic: '/præɡˈmæt.ɪk/',
    partOfSpeech: 'adjective',
    topic: 'Governance & Work',
    difficulty: 'ADVANCED' as DifficultyLevel,
    meaning: 'Dealing with things sensibly and realistically based on practical outcomes.',
    bengaliTranslation: 'বাস্তবসম্মত ও প্রয়োগমুখী',
    exampleSentence:
      'A three-day hybrid office policy represents a pragmatic compromise between flexibility and mentorship.',
    synonyms: ['practical', 'realistic', 'matter-of-fact'],
    collocations: ['pragmatic approach', 'pragmatic compromise'],
  },
  {
    word: 'Proliferate',
    phonetic: '/prəˈlɪf.ər.eɪt/',
    partOfSpeech: 'verb',
    topic: 'Technology & Media',
    difficulty: 'BAND_8_PLUS' as DifficultyLevel,
    meaning: 'To increase rapidly in number or spread widely.',
    bengaliTranslation: 'দ্রুত সংখ্যায় বৃদ্ধি পাওয়া বা ছড়িয়ে পড়া',
    exampleSentence:
      'Short-form video algorithms have proliferated across youth social platforms over the past decade.',
    synonyms: ['multiply', 'mushroom', 'burgeon'],
    collocations: ['rapidly proliferate', 'proliferate worldwide'],
  },
  {
    word: 'Resilience',
    phonetic: '/rɪˈzɪl.jəns/',
    partOfSpeech: 'noun',
    topic: 'Ecology & Health',
    difficulty: 'INTERMEDIATE' as DifficultyLevel,
    meaning: 'The capacity to recover quickly from difficulties or environmental shocks.',
    bengaliTranslation: 'প্রতিকূলতা কাটিয়ে ওঠার সক্ষমতা বা সহনশীলতা',
    exampleSentence:
      'Healthy mangrove belts strengthen coastal resilience against severe cyclone surges.',
    synonyms: ['adaptability', 'toughness', 'elasticity'],
    collocations: ['climate resilience', 'build resilience'],
  },
  {
    word: 'Subsidize',
    phonetic: '/ˈsʌb.sɪ.daɪz/',
    partOfSpeech: 'verb',
    topic: 'Economics & Public Policy',
    difficulty: 'INTERMEDIATE' as DifficultyLevel,
    meaning: 'To support an organization, service, or group financially so prices stay low.',
    bengaliTranslation: 'ভর্তুকি প্রদান করা',
    exampleSentence:
      'City councils should subsidize electric rail passes rather than lowering downtown parking tariffs.',
    synonyms: ['fund', 'underwrite', 'co-finance'],
    collocations: ['heavily subsidize', 'subsidize public transit'],
  },
  {
    word: 'Detrimental',
    phonetic: '/ˌdet.rɪˈmen.təl/',
    partOfSpeech: 'adjective',
    topic: 'Health & Education',
    difficulty: 'INTERMEDIATE' as DifficultyLevel,
    meaning: 'Tending to cause harm or damage.',
    bengaliTranslation: 'ক্ষতিকর বা হানিকর',
    exampleSentence:
      'Chronic sleep deprivation exerts a detrimental impact on adolescent memory retention.',
    synonyms: ['harmful', 'damaging', 'adverse'],
    collocations: ['detrimental effect', 'detrimental to health'],
  },
  {
    word: 'Eradicate',
    phonetic: '/ɪˈræd.ɪ.keɪt/',
    partOfSpeech: 'verb',
    topic: 'Health & Development',
    difficulty: 'ADVANCED' as DifficultyLevel,
    meaning: 'To destroy or put an end to something completely.',
    bengaliTranslation: 'সম্পূর্ণরূপে নির্মূল করা',
    exampleSentence:
      'Solar-direct refrigeration helps rural clinics eradicate vaccine spoilage in remote provinces.',
    synonyms: ['eliminate', 'abolish', 'wipe out'],
    collocations: ['eradicate spoilage', 'eradicate illiteracy'],
  },
  {
    word: 'Empirical',
    phonetic: '/ɪmˈpɪr.ɪ.kəl/',
    partOfSpeech: 'adjective',
    topic: 'Science & Education',
    difficulty: 'BAND_8_PLUS' as DifficultyLevel,
    meaning: 'Based on verifiable observation or experiment rather than pure theory.',
    bengaliTranslation: 'পর্যবেক্ষণ ও পরীক্ষালব্ধ',
    exampleSentence:
      'Longitudinal classroom studies offer empirical proof that spaced repetition improves recall.',
    synonyms: ['observational', 'experimental', 'evidence-based'],
    collocations: ['empirical evidence', 'empirical research'],
  },
  {
    word: 'Ambiguous',
    phonetic: '/æmˈbɪɡ.ju.əs/',
    partOfSpeech: 'adjective',
    topic: 'Communication & Law',
    difficulty: 'ADVANCED' as DifficultyLevel,
    meaning: 'Open to more than one interpretation; unclear or inexact.',
    bengaliTranslation: 'দ্ব্যর্থবোধক বা অস্পষ্ট',
    exampleSentence:
      'Ambiguous zoning regulations often delay affordable housing construction in growing suburbs.',
    synonyms: ['vague', 'equivocal', 'unclear'],
    collocations: ['ambiguous wording', 'remain ambiguous'],
  },
  {
    word: 'Infrastructure',
    phonetic: '/ˈɪn.frə.strʌk.tʃər/',
    partOfSpeech: 'noun',
    topic: 'Urbanization & Economy',
    difficulty: 'INTERMEDIATE' as DifficultyLevel,
    meaning: 'The basic physical systems and facilities needed for a society to function.',
    bengaliTranslation: 'মৌলিক অবকাঠামো (সড়ক, বিদ্যুৎ, নেটওয়ার্ক)',
    exampleSentence:
      'Upgrading flood-resilient drainage infrastructure protects coastal manufacturing zones.',
    synonyms: ['framework', 'public works', 'facilities'],
    collocations: ['transport infrastructure', 'digital infrastructure'],
  },
  {
    word: 'Alleviate',
    phonetic: '/əˈliː.vi.eɪt/',
    partOfSpeech: 'verb',
    topic: 'Public Policy & Society',
    difficulty: 'ADVANCED' as DifficultyLevel,
    meaning: 'To make suffering, deficiency, or a severe problem less intense.',
    bengaliTranslation: 'কষ্ট বা সমস্যা লাঘব করা',
    exampleSentence:
      'Targeted micro-scholarships help alleviate financial dropout pressures among first-year students.',
    synonyms: ['ease', 'relieve', 'soften'],
    collocations: ['alleviate poverty', 'alleviate overcrowding'],
  },
  {
    word: 'Incentivize',
    phonetic: '/ɪnˈsen.tɪ.vaɪz/',
    partOfSpeech: 'verb',
    topic: 'Economics & Sustainability',
    difficulty: 'BAND_8_PLUS' as DifficultyLevel,
    meaning: 'To motivate or encourage a particular behavior through rewards or tax credits.',
    bengaliTranslation: 'উৎসাহিত বা প্রণোদনা প্রদান করা',
    exampleSentence:
      'Municipal rebates incentivize households to replace inefficient boilers with heat pumps.',
    synonyms: ['encourage', 'stimulate', 'prompt'],
    collocations: ['incentivize adoption', 'tax measures incentivize'],
  },
  {
    word: 'Unsustainable',
    phonetic: '/ˌʌn.səˈsteɪ.nə.bəl/',
    partOfSpeech: 'adjective',
    topic: 'Environment & Resources',
    difficulty: 'INTERMEDIATE' as DifficultyLevel,
    meaning: 'Not able to be maintained at the current rate or level without depleting resources.',
    bengaliTranslation: 'অটেকসই / দীর্ঘমেয়াদে অগ্রহণযোগ্য',
    exampleSentence:
      'Unregulated groundwater extraction has reached unsustainable levels across fertile river deltas.',
    synonyms: ['untenable', 'non-renewable', 'unviable'],
    collocations: ['unsustainable demand', 'economically unsustainable'],
  },
  {
    word: 'Prevalent',
    phonetic: '/ˈprev.əl.ənt/',
    partOfSpeech: 'adjective',
    topic: 'Health & Demographics',
    difficulty: 'ADVANCED' as DifficultyLevel,
    meaning: 'Widespread in a particular area or at a particular time.',
    bengaliTranslation: 'ব্যাপকভাবে প্রচলিত বা বিদ্যমান',
    exampleSentence:
      'Remote asynchronous collaboration is increasingly prevalent in software engineering teams.',
    synonyms: ['widespread', 'commonplace', 'customary'],
    collocations: ['increasingly prevalent', 'prevalent attitude'],
  },
  {
    word: 'Subsidiary',
    phonetic: '/səbˈsɪd.i.ər.i/',
    partOfSpeech: 'adjective',
    topic: 'Academic Logic & Economy',
    difficulty: 'BAND_8_PLUS' as DifficultyLevel,
    meaning: 'Less important than, but related to or supporting, a primary factor.',
    bengaliTranslation: 'গৌণ বা সহায়ক',
    exampleSentence:
      'While ticket cost matters, commuters treat it as a subsidiary factor behind schedule reliability.',
    synonyms: ['secondary', 'auxiliary', 'subordinate'],
    collocations: ['subsidiary benefit', 'play a subsidiary role'],
  },
  {
    word: 'Paradigm',
    phonetic: '/ˈpær.ə.daɪm/',
    partOfSpeech: 'noun',
    topic: 'Education & Innovation',
    difficulty: 'BAND_8_PLUS' as DifficultyLevel,
    meaning: 'A typical model, framework, or pattern of thinking within a discipline.',
    bengaliTranslation: 'চিন্তা বা কর্মপদ্ধতির আদর্শ কাঠামো',
    exampleSentence:
      'Project-based engineering marks a major paradigm shift away from rote exam memorization.',
    synonyms: ['model', 'framework', 'archetype'],
    collocations: ['paradigm shift', 'dominant paradigm'],
  },
  {
    word: 'Consensus',
    phonetic: '/kənˈsen.səs/',
    partOfSpeech: 'noun',
    topic: 'Governance & Science',
    difficulty: 'ADVANCED' as DifficultyLevel,
    meaning: 'General agreement among a group of experts or citizens.',
    bengaliTranslation: 'সর্বসম্মত সিদ্ধান্ত বা ঐকমত্য',
    exampleSentence:
      'There is growing scientific consensus that walkable neighborhoods improve cardiovascular longevity.',
    synonyms: ['agreement', 'unanimity', 'concord'],
    collocations: ['reach a consensus', 'scientific consensus'],
  },
];

const ACHIEVEMENTS = [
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
  {
    code: 'DRILL_MASTER',
    title: 'Question Format Explorer',
    description: 'Practice Reading & Listening drills across core IELTS formats.',
    xpReward: 200,
    category: 'Drills',
    progressTarget: 3,
  },
  {
    code: 'WRITING_PRO',
    title: 'Essay Craftsperson',
    description: 'Submit Writing Task 1 or Task 2 drafts and review model answers.',
    xpReward: 250,
    category: 'Writing',
    progressTarget: 5,
  },
  {
    code: 'VOCAB_SCHOLAR',
    title: 'Band 8 Lexical Builder',
    description: 'Explore academic IELTS vocabulary cards with Bengali & English notes.',
    xpReward: 200,
    category: 'Vocabulary',
    progressTarget: 10,
  },
];

export const seedLearningResources = async (): Promise<void> => {
  for (const res of LIBRARY_LESSONS) {
    await prisma.learningResource.upsert({
      where: { slug: res.slug },
      update: {
        title: res.title,
        module: res.module,
        track: res.track,
        durationMinutes: res.durationMinutes,
        summary: res.summary,
        englishNotesHtml: res.englishNotesHtml,
        bengaliNotesHtml: res.bengaliNotesHtml,
        tags: res.tags,
        status: 'PUBLISHED',
      },
      create: {
        ...res,
        isFree: true,
        status: 'PUBLISHED',
      },
    });
  }

  for (const g of GRAMMAR_FIXTURES) {
    const category = await prisma.grammarCategory.upsert({
      where: { slug: g.categorySlug },
      update: { name: g.categoryName },
      create: { slug: g.categorySlug, name: g.categoryName },
    });

    const existing = await prisma.grammarLesson.findFirst({
      where: { title: g.title },
    });

    if (!existing) {
      await prisma.grammarLesson.create({
        data: {
          categoryId: category.id,
          title: g.title,
          level: g.level,
          englishExplanation: g.englishExplanation,
          bengaliExplanation: g.bengaliExplanation,
          examplesJson: g.examples as Prisma.InputJsonValue,
          quizJson: g.quiz as Prisma.InputJsonValue,
          recommended: true,
          status: 'PUBLISHED',
        },
      });
    } else {
      await prisma.grammarLesson.update({
        where: { id: existing.id },
        data: {
          examplesJson: g.examples as Prisma.InputJsonValue,
          quizJson: g.quiz as Prisma.InputJsonValue,
        },
      });
    }
  }

  for (const voc of VOCABULARY_ENTRIES) {
    await prisma.vocabularyEntry.upsert({
      where: { word: voc.word },
      update: {
        phonetic: voc.phonetic,
        partOfSpeech: voc.partOfSpeech,
        topic: voc.topic,
        difficulty: voc.difficulty,
        meaning: voc.meaning,
        bengaliTranslation: voc.bengaliTranslation,
        exampleSentence: voc.exampleSentence,
        synonyms: voc.synonyms,
        collocations: voc.collocations,
      },
      create: voc,
    });
  }

  for (const a of ACHIEVEMENTS) {
    await prisma.achievement.upsert({ where: { code: a.code }, update: a, create: a });
  }
};
