import { SeedTestInput } from './persist-test';

export const READING_LISTENING_MOCK_TESTS: SeedTestInput[] = [
  // 1. Academic Reading Practice Test #2
  {
    slug: 'coastal-mangroves-carbon-sinks-reading',
    title: 'Coastal Mangroves & Blue Carbon Economics (Academic Reading)',
    subtitle:
      'Passages A–D featuring Matching Headings, TFNG, Multiple Selection & Summary Completion',
    categorySlug: 'academic-reading',
    skill: 'READING',
    track: 'ACADEMIC',
    collectionType: 'PRACTICE_TEST',
    sourceLabel: 'ScholarBand Academic Series',
    year: 2026,
    difficulty: 'ADVANCED',
    durationMinutes: 20,
    isFree: true,
    tags: ['Ecology', 'Economics', 'Matching Headings', 'Multiple Selection'],
    sections: [
      {
        order: 1,
        title: 'Passage 1: Restoration Beyond Tree Planting',
        skill: 'READING',
        instructions: 'Read Paragraphs A–D carefully and answer Questions 1–8.',
        durationMinutes: 20,
        passageTitle: 'Why Mangrove Restoration Demands Hydrological Engineering',
        passageSubtitle: 'Reassessing tropical wetland conservation across delta nations',
        paragraphs: [
          {
            label: 'A',
            text: 'Mangrove forests store up to four times more organic carbon per hectare than terrestrial rainforests because waterlogged anaerobic soils slow microbial decay for centuries. Yet global reviews of replanting campaigns in Southeast Asia revealed that fewer than twenty percent of saplings survived five years when seedlings were pushed into unsuitable mudflats exposed to harsh ocean swells.',
          },
          {
            label: 'B',
            text: 'Ecological hydrologist Dr. Meera Sen demonstrates that restoring tidal channels—rather than hand-planting nursery saplings—produces natural colonization within thirty-six months. By breaching abandoned aquaculture embankments, nutrient-rich tides flush dormant propagules onto elevated silt banks where oxygen levels match juvenile root requirements.',
          },
          {
            label: 'C',
            text: 'Economic valuation adds urgency to hydrological rehabilitation. A joint university audit across Bangladesh and Indonesia estimated that intact mangrove belts reduce storm-surge levee repair bills by $4,200 per hectare annually while supporting commercial mud-crab harvests managed by village cooperatives.',
          },
          {
            label: 'D',
            text: 'Financing mechanisms nevertheless face verification hurdles. Voluntary blue-carbon credits command premium market prices only if satellite LiDAR surveys prove net sediment accretion across a minimum twenty-year monitoring horizon—standards still too costly for small coastal municipalities without subsidized technical consortia.',
          },
        ],
        vocabularyGlossary: [
          {
            term: 'anaerobic',
            partOfSpeech: 'adjective',
            meaning: 'Occurring in the absence of free oxygen.',
            bnMeaning: 'অক্সিজেনবিহীন পরিবেশে সংঘটিত।',
          },
          {
            term: 'propagules',
            partOfSpeech: 'noun',
            meaning: 'Detachable plant structures capable of growing into new organisms.',
            bnMeaning: 'উদ্ভিদের অঙ্কুর বা প্রজননশীল অংশ যা নতুন গাছ জন্মায়।',
          },
        ],
        questionGroups: [
          {
            title: 'Matching Headings',
            instruction: 'Choose the correct heading (i–v) for Paragraphs A–C.',
            type: 'MATCHING_HEADINGS',
            startNumber: 1,
            endNumber: 3,
            sharedOptions: [
              {
                label: 'i',
                text: 'Financial returns from storm defense and cooperative fisheries',
              },
              { label: 'ii', text: 'High failure rates of poorly sited manual sapling campaigns' },
              { label: 'iii', text: 'Letting tidal reconnection regenerate coastal ecosystems' },
              { label: 'iv', text: 'Obstacles preventing affordable carbon-credit verification' },
              { label: 'v', text: 'Replacing shrimp exports with freshwater rice farming' },
            ],
            questions: [
              {
                questionNumber: 1,
                type: 'MATCHING_HEADINGS',
                prompt: 'Paragraph A',
                correctAnswers: ['ii'],
                evidenceParagraph: 'A',
                explanation:
                  'Paragraph A explains that under 20% of manually planted saplings survived when placed on exposed mudflats.',
              },
              {
                questionNumber: 2,
                type: 'MATCHING_HEADINGS',
                prompt: 'Paragraph B',
                correctAnswers: ['iii'],
                evidenceParagraph: 'B',
                explanation:
                  'Paragraph B details Dr. Sen’s finding that reopening tidal embankments enables natural colonization.',
              },
              {
                questionNumber: 3,
                type: 'MATCHING_HEADINGS',
                prompt: 'Paragraph C',
                correctAnswers: ['i'],
                evidenceParagraph: 'C',
                explanation:
                  'Paragraph C quantifies $4,200/ha annual storm-surge savings and cooperative mud-crab income.',
              },
            ],
          },
          {
            title: 'True / False / Not Given & Multiple Selection',
            instruction:
              'Answer TRUE/FALSE/NOT GIVEN for Q4–6, select TWO letters (A–E) for Q7, and complete Q8 with ONE WORD ONLY.',
            type: 'TRUE_FALSE_NOT_GIVEN',
            startNumber: 4,
            endNumber: 8,
            questions: [
              {
                questionNumber: 4,
                type: 'TRUE_FALSE_NOT_GIVEN',
                prompt:
                  'Over half of hand-planted saplings in Southeast Asian campaigns survived beyond five years.',
                correctAnswers: ['FALSE'],
                evidenceParagraph: 'A',
                explanation:
                  'Paragraph A states fewer than twenty percent of saplings survived five years.',
              },
              {
                questionNumber: 5,
                type: 'TRUE_FALSE_NOT_GIVEN',
                prompt:
                  'Waterlogged soil slows bacterial breakdown of organic carbon in mangroves.',
                correctAnswers: ['TRUE'],
                evidenceParagraph: 'A',
                explanation:
                  'Paragraph A notes waterlogged anaerobic soils slow microbial decay for centuries.',
              },
              {
                questionNumber: 6,
                type: 'TRUE_FALSE_NOT_GIVEN',
                prompt: 'Bangladesh banned all coastal shrimp farming across the country in 2024.',
                correctAnswers: ['NOT GIVEN'],
                evidenceParagraph: 'B',
                explanation:
                  'Abandoned aquaculture embankments are mentioned, but no nationwide 2024 ban is stated.',
              },
              {
                questionNumber: 7,
                type: 'MULTIPLE_SELECTION',
                prompt:
                  'Which TWO benefits or requirements of mangrove restoration are explicitly supported in Paragraphs C and D?',
                maxSelections: 2,
                marks: 2,
                partialCredit: true,
                options: [
                  { label: 'A', text: 'Lower annual repair bills on storm-surge embankments' },
                  { label: 'B', text: 'Commercial mud-crab harvesting by village cooperatives' },
                  { label: 'C', text: 'Free municipal LiDAR satellite monitoring worldwide' },
                  { label: 'D', text: 'A five-year maximum auditing cycle for carbon credits' },
                  { label: 'E', text: 'Complete elimination of tidal sediment movement' },
                ],
                correctAnswers: ['A', 'B'],
                evidenceParagraph: 'C',
                explanation:
                  'Paragraph C cites $4,200/ha levee repair reductions (A) and village cooperative mud-crab harvests (B).',
              },
              {
                questionNumber: 8,
                type: 'SUMMARY_COMPLETION',
                prompt:
                  'To issue premium blue-carbon credits, projects must fund aerial ________ monitoring across twenty years.',
                wordLimit: 1,
                correctAnswers: ['LiDAR', 'lidar'],
                evidenceParagraph: 'D',
                explanation:
                  'Paragraph D specifies satellite LiDAR surveys for net sediment proof.',
              },
            ],
          },
        ],
      },
    ],
  },

  // 2. General Training Reading Practice Test
  {
    slug: 'workplace-safety-hybrid-handbook-gt-reading',
    title: 'Hybrid Studio Onboarding & Safety Noticeboard (General Training)',
    subtitle:
      'Workplace handbooks featuring TFNG, Short Answer, Matching Features & Sentence Completion',
    categorySlug: 'general-training-reading',
    skill: 'READING',
    track: 'GENERAL_TRAINING',
    collectionType: 'PRACTICE_TEST',
    sourceLabel: 'ScholarBand GT Series',
    year: 2026,
    difficulty: 'FOUNDATION',
    durationMinutes: 20,
    isFree: true,
    tags: ['General Training', 'Workplace', 'Short Answer', 'Matching Features'],
    sections: [
      {
        order: 1,
        title: 'Section 1: Staff Facilities & Workshop Rules',
        skill: 'READING',
        instructions: 'Read Texts A–C and answer Questions 1–6.',
        durationMinutes: 20,
        passageTitle: 'Northern Craft Co-op: Studio Access & Equipment Guidelines',
        passageSubtitle: 'General Training Section 1 Noticeboard & Safety Policy',
        paragraphs: [
          {
            label: 'A',
            text: 'Keycard Desk Hours: New workshop members must activate photo keycards in person at Reception Desk B between 08:30 and 16:00 Monday through Friday. Lost cards incur a £10 replacement charge unless accompanied by a police reference number.',
          },
          {
            label: 'B',
            text: 'Laser Cutter Reservations: Members who hold Level-2 Safety Clearance may reserve the woodshop laser cutter for maximum 90-minute slots via the intranet calendar. Unattended operation is strictly prohibited and results in an immediate 14-day booking suspension.',
          },
          {
            label: 'C',
            text: 'Staff Training Coordinators: Priya Nair oversees CAD induction workshops on Tuesdays; David Okafor manages kiln firing schedules; Hannah Bell coordinates quarterly ergonomic desk assessments for remote staff.',
          },
        ],
        questionGroups: [
          {
            title: 'True / False / Not Given & Short Answer',
            instruction: 'Answer Q1–2 (TFNG) and Q3–4 (NO MORE THAN TWO WORDS AND/OR A NUMBER).',
            type: 'TRUE_FALSE_NOT_GIVEN',
            startNumber: 1,
            endNumber: 4,
            questions: [
              {
                questionNumber: 1,
                type: 'TRUE_FALSE_NOT_GIVEN',
                prompt: 'Members can collect a new photo keycard on Saturday mornings.',
                correctAnswers: ['FALSE'],
                evidenceParagraph: 'A',
                explanation: 'Reception Desk B operates only Monday through Friday, 08:30–16:00.',
              },
              {
                questionNumber: 2,
                type: 'TRUE_FALSE_NOT_GIVEN',
                prompt:
                  'Members who provide a police reference number avoid the £10 replacement fee for lost cards.',
                correctAnswers: ['TRUE'],
                evidenceParagraph: 'A',
                explanation:
                  'Notice A waives the £10 fee when accompanied by a police reference number.',
              },
              {
                questionNumber: 3,
                type: 'SHORT_ANSWER',
                prompt:
                  'How long (in minutes) is the longest single booking permitted on the laser cutter?',
                wordLimit: 2,
                correctAnswers: ['90', '90 minutes', 'ninety minutes'],
                evidenceParagraph: 'B',
                explanation: 'Notice B states maximum 90-minute slots.',
              },
              {
                questionNumber: 4,
                type: 'SENTENCE_COMPLETION',
                prompt:
                  'Leaving the laser cutter running without supervision triggers a fourteen-day ________.',
                wordLimit: 2,
                correctAnswers: ['suspension', 'booking suspension'],
                evidenceParagraph: 'B',
                explanation: 'Notice B specifies an immediate 14-day booking suspension.',
              },
            ],
          },
          {
            title: 'Matching Features (Staff Coordinators)',
            instruction: 'Match each duty (Questions 5–6) with the responsible Coordinator (A–C).',
            type: 'MATCHING_FEATURES',
            startNumber: 5,
            endNumber: 6,
            sharedOptions: [
              { label: 'A', text: 'Priya Nair' },
              { label: 'B', text: 'David Okafor' },
              { label: 'C', text: 'Hannah Bell' },
            ],
            questions: [
              {
                questionNumber: 5,
                type: 'MATCHING_FEATURES',
                prompt: 'Organizes remote workstation ergonomic checks every quarter',
                correctAnswers: ['C'],
                evidenceParagraph: 'C',
                explanation:
                  'Notice C assigns quarterly ergonomic desk assessments to Hannah Bell.',
              },
              {
                questionNumber: 6,
                type: 'MATCHING_FEATURES',
                prompt: 'Runs weekly CAD software orientation sessions on Tuesdays',
                correctAnswers: ['A'],
                evidenceParagraph: 'C',
                explanation: 'Notice C assigns Tuesday CAD induction workshops to Priya Nair.',
              },
            ],
          },
        ],
      },
    ],
  },

  // 3. Multi-Section Listening Practice Test (Map + Form + Multiple Selection)
  {
    slug: 'coastal-research-station-listening',
    title: 'Marine Field Station & Lab Map Briefing (Listening Sec 1–3)',
    subtitle:
      'Includes audio transcripts, Note Completion, Map Labelling, MCQ & Multiple Selection',
    categorySlug: 'listening-sections-1-4',
    skill: 'LISTENING',
    track: 'BOTH',
    collectionType: 'PRACTICE_TEST',
    sourceLabel: 'ScholarBand Audio Studio',
    year: 2026,
    difficulty: 'INTERMEDIATE',
    durationMinutes: 18,
    isFree: true,
    tags: ['Map Labelling', 'Note Completion', 'Multiple Selection', 'Sections 1-3'],
    sections: [
      {
        order: 1,
        title: 'Section 1: Volunteer Ferry Registration',
        skill: 'LISTENING',
        accent: 'Australian English',
        maxAudioReplays: 1,
        instructions: 'Listen to the volunteer briefing and answer Questions 1–3.',
        durationMinutes: 6,
        transcript: [
          {
            speaker: 'Coordinator',
            timestamp: '00:03',
            text: 'Welcome aboard, volunteers! All morning departures leave from Pier Three, right beside the Harbor Lighthouse.',
          },
          {
            speaker: 'Volunteer',
            timestamp: '00:11',
            text: 'Do we need waterproof boots, or should we bring diving weights?',
          },
          {
            speaker: 'Coordinator',
            timestamp: '00:17',
            text: 'Just bring waterproof boots and sun protection; the station supplies lifejackets and waterproof tablets. Also check in with our safety officer before seven forty-five AM.',
          },
        ],
        questionGroups: [
          {
            title: 'Note Completion',
            instruction: 'Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.',
            type: 'NOTE_COMPLETION',
            startNumber: 1,
            endNumber: 3,
            questions: [
              {
                questionNumber: 1,
                type: 'NOTE_COMPLETION',
                prompt: 'Departure Point: Pier ________ (next to Harbor Lighthouse)',
                wordLimit: 1,
                correctAnswers: ['3', 'Three'],
                explanation: 'Speaker states all departures leave from Pier Three.',
              },
              {
                questionNumber: 2,
                type: 'NOTE_COMPLETION',
                prompt: 'Check-in Deadline: ________ AM',
                wordLimit: 2,
                correctAnswers: ['7:45', '7.45', 'seven forty-five'],
                explanation: 'Volunteers must check in before 7:45 AM.',
              },
              {
                questionNumber: 3,
                type: 'NOTE_COMPLETION',
                prompt: 'Item Supplied by Station: lifejackets & waterproof ________',
                wordLimit: 1,
                correctAnswers: ['tablets'],
                explanation: 'The station supplies lifejackets and waterproof tablets.',
              },
            ],
          },
        ],
      },
      {
        order: 2,
        title: 'Section 2: Field Station Layout & Map',
        skill: 'LISTENING',
        accent: 'British English',
        maxAudioReplays: 1,
        instructions: 'Follow the site tour directions and answer Questions 4–6.',
        durationMinutes: 6,
        transcript: [
          {
            speaker: 'Director',
            timestamp: '00:04',
            text: 'When you walk north from the Main Jetty into the central courtyard, you will see Zone A straight ahead on the northern cliff—that houses the Wet Specimen Lab.',
          },
          {
            speaker: 'Director',
            timestamp: '00:16',
            text: 'Turn east past the solar array toward Zone C beside the helipad, which is our Satellite Weather Dome. Zone B in the western wing serves as the Dormitory Canteen.',
          },
        ],
        questionGroups: [
          {
            title: 'Site Plan & Map Labelling',
            instruction: 'Match each facility (Questions 4–5) with Map Zone A, B, or C.',
            type: 'MAP_DIAGRAM_LABELLING',
            startNumber: 4,
            endNumber: 6,
            sharedContextHtml:
              '<p><strong>Site Plan Orientation:</strong> Main Jetty (South) &rarr; Central Courtyard &rarr; <strong>A</strong> (Northern Cliff), <strong>B</strong> (Western Wing), <strong>C</strong> (East beside Helipad)</p>',
            sharedOptions: [
              { label: 'A', text: 'Zone A — Northern Cliff' },
              { label: 'B', text: 'Zone B — Western Wing' },
              { label: 'C', text: 'Zone C — East near Helipad' },
            ],
            questions: [
              {
                questionNumber: 4,
                type: 'MAP_DIAGRAM_LABELLING',
                prompt: 'Wet Specimen Lab',
                correctAnswers: ['A'],
                explanation: 'Zone A on the northern cliff houses the Wet Specimen Lab.',
              },
              {
                questionNumber: 5,
                type: 'MAP_DIAGRAM_LABELLING',
                prompt: 'Satellite Weather Dome',
                correctAnswers: ['C'],
                explanation: 'Zone C east beside the helipad is the Satellite Weather Dome.',
              },
              {
                questionNumber: 6,
                type: 'MULTIPLE_SELECTION',
                prompt: 'Which TWO student tips were emphasized in the station safety tour?',
                maxSelections: 2,
                marks: 2,
                partialCredit: true,
                options: [
                  { label: 'A', text: 'Dormitory Canteen sits in the western wing (Zone B)' },
                  {
                    label: 'B',
                    text: 'Walk north from the Main Jetty to reach the central courtyard',
                  },
                  { label: 'C', text: 'Helipad lies directly west of the courtyard' },
                  { label: 'D', text: 'Weather Dome is located underground' },
                ],
                correctAnswers: ['A', 'B'],
                explanation:
                  'The tour specifies walking north from Main Jetty (B) and Zone B western Dormitory Canteen (A).',
              },
            ],
          },
        ],
      },
    ],
  },

  // 4. Previous IELTS Exam Archive #1 (Academic 2025)
  {
    slug: 'previous-exam-archive-2025-set-a',
    title: 'Previous Exam Archive 2025 — Maritime Clocks & Freight Rail',
    subtitle:
      'Academic Reading archive featuring Yes/No/Not Given, Matching Sentence Endings & MCQ',
    categorySlug: 'previous-ielts-exams',
    skill: 'READING',
    track: 'ACADEMIC',
    collectionType: 'PREVIOUS_TEST',
    sourceLabel: 'Authorized Archive 2025',
    year: 2025,
    difficulty: 'BAND_8_PLUS',
    durationMinutes: 20,
    isFree: true,
    tags: ['Previous Exam', '2025 Archive', 'YNNG', 'Sentence Endings'],
    sections: [
      {
        order: 1,
        title: 'Passage 1: Longitude at Sea',
        skill: 'READING',
        instructions: 'Read the passage and answer Questions 1–5.',
        durationMinutes: 20,
        passageTitle: 'Springs, Brass, and Ocean Longitude: Solving Navigation’s Hardest Riddle',
        passageSubtitle: 'Previous Exam Practice Set — History of Science',
        paragraphs: [
          {
            label: 'A',
            text: 'Before reliable marine chronometers existed, eighteenth-century captains estimated east-west longitude using dead reckoning—tracking compass headings and knotted log lines. Any uncharted ocean current invalidated these estimates within days, leading to catastrophic shipwrecks along foggy coastlines.',
          },
          {
            label: 'B',
            text: 'While astronomers championed lunar-distance tables requiring tedious midnight star sightings, Yorkshire carpenter John Harrison insisted a temperature-compensated mechanical sea watch could rival celestial math. Critics on the Board of Longitude unfairly dismissed wooden gear trains as amateur carpentry rather than serious horology.',
          },
          {
            label: 'C',
            text: 'Even after Harrison’s H4 watch lost less than five seconds on a transatlantic voyage to Jamaica, bureaucratic delays withheld full prize payout for over a decade—showing how institutional skepticism frequently slows transformative engineering.',
          },
        ],
        questionGroups: [
          {
            title: 'Yes / No / Not Given (Claims of the Writer)',
            instruction:
              'Do the following statements agree with the views expressed by the writer?',
            type: 'YES_NO_NOT_GIVEN',
            startNumber: 1,
            endNumber: 3,
            questions: [
              {
                questionNumber: 1,
                type: 'YES_NO_NOT_GIVEN',
                prompt:
                  'Members of the Board of Longitude showed bias against Harrison’s early mechanical approach.',
                correctAnswers: ['YES'],
                evidenceParagraph: 'B',
                explanation:
                  'Writer writes critics "unfairly dismissed wooden gear trains as amateur carpentry".',
              },
              {
                questionNumber: 2,
                type: 'YES_NO_NOT_GIVEN',
                prompt:
                  'Lunar-distance tables proved consistently faster for sailors to calculate than consulting a sea watch.',
                correctAnswers: ['NO'],
                evidenceParagraph: 'B',
                explanation:
                  'Writer describes lunar-distance tables as requiring "tedious midnight star sightings".',
              },
              {
                questionNumber: 3,
                type: 'YES_NO_NOT_GIVEN',
                prompt: 'John Harrison also designed lighthouse lenses in Scotland later in life.',
                correctAnswers: ['NOT GIVEN'],
                evidenceParagraph: 'C',
                explanation: 'Scottish lighthouses are never mentioned.',
              },
            ],
          },
          {
            title: 'Matching Sentence Endings',
            instruction: 'Complete each sentence (Questions 4–5) with the correct ending A–C.',
            type: 'MATCHING_SENTENCE_ENDINGS',
            startNumber: 4,
            endNumber: 5,
            sharedOptions: [
              {
                label: 'A',
                text: 'failed whenever unmapped currents shifted a vessel off course.',
              },
              { label: 'B', text: 'remained accurate within five seconds crossing the Atlantic.' },
              { label: 'C', text: 'automatically doubled ship cargo capacity in stormy seasons.' },
            ],
            questions: [
              {
                questionNumber: 4,
                type: 'MATCHING_SENTENCE_ENDINGS',
                prompt: 'Traditional dead-reckoning navigation',
                correctAnswers: ['A'],
                evidenceParagraph: 'A',
                explanation:
                  'Paragraph A explains uncharted ocean currents invalidated dead reckoning.',
              },
              {
                questionNumber: 5,
                type: 'MATCHING_SENTENCE_ENDINGS',
                prompt: 'Harrison’s H4 marine watch',
                correctAnswers: ['B'],
                evidenceParagraph: 'C',
                explanation:
                  'Paragraph C confirms H4 lost fewer than five seconds sailing to Jamaica.',
              },
            ],
          },
        ],
      },
    ],
  },

  // 5. Previous IELTS Exam Archive #2 (General Training 2024)
  {
    slug: 'previous-exam-archive-2024-gt-set-b',
    title: 'Previous Exam Archive 2024 — Community Tool Library (GT)',
    subtitle: 'General Training archive with Matching Information, TFNG & Sentence Completion',
    categorySlug: 'previous-ielts-exams',
    skill: 'READING',
    track: 'GENERAL_TRAINING',
    collectionType: 'PREVIOUS_TEST',
    sourceLabel: 'Authorized Archive 2024',
    year: 2024,
    difficulty: 'INTERMEDIATE',
    durationMinutes: 15,
    isFree: true,
    tags: ['Previous Exam', 'General Training', '2024 Archive'],
    sections: [
      {
        order: 1,
        title: 'Section 2: Neighbourhood Tool Borrowing Scheme',
        skill: 'READING',
        instructions: 'Read Paragraphs A–C and answer Questions 1–4.',
        durationMinutes: 15,
        passageTitle: 'Bramley Shared Tool Library: Borrowing Terms & Repair Policy',
        paragraphs: [
          {
            label: 'A',
            text: 'Annual membership costs £25 for households and includes unlimited seven-day loans on hand tools, ladders, and gardening shears. Heavy power saws require completion of a free 20-minute induction video before checkout.',
          },
          {
            label: 'B',
            text: 'Late returns accrue a flat £1 per tool daily fee, capped at £8 per booking. Borrowers who clean dust filters and coil power cords prior to drop-off earn volunteer reward tokens.',
          },
          {
            label: 'C',
            text: 'If a blade snaps under normal household use, the library replaces it without charge; however, soaking corded drills in rain invalidates damage cover.',
          },
        ],
        questionGroups: [
          {
            title: 'Matching Information & Completion',
            instruction: 'Answer Q1–2 by Paragraph letter (A–C) and Q3–4 with ONE WORD/NUMBER.',
            type: 'MATCHING_INFORMATION',
            startNumber: 1,
            endNumber: 4,
            sharedOptions: [
              { label: 'A', text: 'Paragraph A — Membership & Power Saw Rule' },
              { label: 'B', text: 'Paragraph B — Late Fees & Care Rewards' },
              { label: 'C', text: 'Paragraph C — Accidental Breakage Cover' },
            ],
            questions: [
              {
                questionNumber: 1,
                type: 'MATCHING_INFORMATION',
                prompt: 'Which paragraph mentions incentives for returning equipment clean?',
                correctAnswers: ['B'],
                evidenceParagraph: 'B',
                explanation:
                  'Paragraph B rewards cleaning dust filters and coiling cords with tokens.',
              },
              {
                questionNumber: 2,
                type: 'MATCHING_INFORMATION',
                prompt: 'Which paragraph outlines exclusions caused by water exposure?',
                correctAnswers: ['C'],
                evidenceParagraph: 'C',
                explanation: 'Paragraph C warns soaking corded drills in rain voids damage cover.',
              },
              {
                questionNumber: 3,
                type: 'SENTENCE_COMPLETION',
                prompt:
                  'Before borrowing heavy power saws, members watch a free ________ briefing video.',
                wordLimit: 1,
                correctAnswers: ['induction'],
                evidenceParagraph: 'A',
                explanation: 'Paragraph A specifies a free 20-minute induction video.',
              },
              {
                questionNumber: 4,
                type: 'SHORT_ANSWER',
                prompt: 'What is the maximum total late fine (£) charged on one booking?',
                wordLimit: 2,
                correctAnswers: ['8', '£8', 'eight'],
                evidenceParagraph: 'B',
                explanation: 'Paragraph B states the daily late fee is capped at £8 per booking.',
              },
            ],
          },
        ],
      },
    ],
  },

  // 6. Full Mock Exam #01 (Listening + Reading Passages 1 & 2)
  {
    slug: 'full-mock-exam-academic-01',
    title: 'Full Academic Mock Simulation #01 (Listening + Reading Sections)',
    subtitle:
      'Computer-delivered timed simulation covering Section 1–2 Listening & Passages 1–2 Reading',
    categorySlug: 'full-mock-exams',
    skill: 'FULL_MOCK',
    track: 'ACADEMIC',
    collectionType: 'FULL_MOCK',
    sourceLabel: 'ScholarBand Mock Series',
    year: 2026,
    difficulty: 'ADVANCED',
    durationMinutes: 60,
    isFree: true,
    tags: ['Full Mock', 'Academic', 'Exam Mode'],
    sections: [
      {
        order: 1,
        title: 'Mock Section 1: Museum Exhibition Tour (Listening)',
        skill: 'LISTENING',
        accent: 'British English',
        maxAudioReplays: 1,
        instructions: 'Listen to the museum curator briefing and answer Questions 1–4.',
        durationMinutes: 15,
        transcript: [
          {
            speaker: 'Curator',
            timestamp: '00:03',
            text: 'Welcome to the Glasshouse Botanical Archive! The nocturnal orchid gallery opens at seven thirty PM exclusively on Fridays, and audio pens can be borrowed with a student card—remember the gallery postcode is M1 4BT.',
          },
          {
            speaker: 'Visitor',
            timestamp: '00:18',
            text: 'Which wing displays the nineteenth-century palm illustrations?',
          },
          {
            speaker: 'Curator',
            timestamp: '00:23',
            text: 'Walk through the Rotunda into the East Conservatory; photography without flash is permitted everywhere except the Darkroom Herbarium.',
          },
        ],
        questionGroups: [
          {
            title: 'Museum Briefing Notes & MCQ',
            instruction: 'Complete Q1–3 and choose letter A, B, or C for Q4.',
            type: 'FORM_COMPLETION',
            startNumber: 1,
            endNumber: 4,
            questions: [
              {
                questionNumber: 1,
                type: 'FORM_COMPLETION',
                prompt: 'Friday Evening Orchid Opening: ________ PM',
                wordLimit: 2,
                correctAnswers: ['7:30', '7.30', 'seven thirty'],
                explanation: 'The gallery opens at 7:30 PM on Fridays.',
              },
              {
                questionNumber: 2,
                type: 'FORM_COMPLETION',
                prompt: 'Archive Postcode: ________',
                wordLimit: 2,
                correctAnswers: ['M1 4BT', 'M14BT'],
                explanation: 'The curator specifies postcode M1 4BT.',
              },
              {
                questionNumber: 3,
                type: 'NOTE_COMPLETION',
                prompt: 'Palm Illustrations Location: ________ Conservatory',
                wordLimit: 1,
                correctAnswers: ['East'],
                explanation: 'Nineteenth-century palm illustrations hang in the East Conservatory.',
              },
              {
                questionNumber: 4,
                type: 'MULTIPLE_CHOICE',
                prompt: 'Where is photography completely banned?',
                options: [
                  { label: 'A', text: 'Central Rotunda' },
                  { label: 'B', text: 'Darkroom Herbarium' },
                  { label: 'C', text: 'East Conservatory' },
                ],
                correctAnswers: ['B'],
                explanation: 'Photography is allowed everywhere except the Darkroom Herbarium.',
              },
            ],
          },
        ],
      },
      {
        order: 2,
        title: 'Mock Passage 1: Cold-Chain Vaccine Logistics (Reading)',
        skill: 'READING',
        instructions: 'Read Passage 1 and answer Questions 5–8.',
        durationMinutes: 20,
        passageTitle: 'Solar-Direct Refrigeration in Remote Rural Clinics',
        paragraphs: [
          {
            label: 'A',
            text: 'Conventional medical fridges in off-grid regions rely on lead-acid batteries that degrade rapidly in 40-degree ambient heat and require frequent trucked replacements. Solar-direct-drive (SDD) coolers eliminate batteries altogether by freezing an internal bank of water-glycol phase-change tubes during peak sunlight.',
          },
          {
            label: 'B',
            text: 'Once sunset falls, that frozen ice bank absorbs cabinet heat continuously for up to ninety hours without electrical input. Field audits across East Africa recorded zero cold-chain spoilage excursions over eighteen consecutive months in clinics equipped with SDD units.',
          },
        ],
        questionGroups: [
          {
            title: 'True / False / Not Given & Summary Completion',
            instruction: 'Answer TFNG for Q5–6 and ONE WORD ONLY for Q7–8.',
            type: 'TRUE_FALSE_NOT_GIVEN',
            startNumber: 5,
            endNumber: 8,
            questions: [
              {
                questionNumber: 5,
                type: 'TRUE_FALSE_NOT_GIVEN',
                prompt: 'Solar-direct-drive coolers depend on large lead-acid battery arrays.',
                correctAnswers: ['FALSE'],
                evidenceParagraph: 'A',
                explanation: 'Paragraph A explains SDD coolers eliminate batteries altogether.',
              },
              {
                questionNumber: 6,
                type: 'TRUE_FALSE_NOT_GIVEN',
                prompt:
                  'Clinics tested in East Africa experienced no temperature spoilage for 18 months.',
                correctAnswers: ['TRUE'],
                evidenceParagraph: 'B',
                explanation: 'Paragraph B reports zero spoilage excursions over 18 months.',
              },
              {
                questionNumber: 7,
                type: 'SUMMARY_COMPLETION',
                prompt: 'SDD units store daytime solar cooling inside water-glycol ________ tubes.',
                wordLimit: 1,
                correctAnswers: ['phase-change'],
                evidenceParagraph: 'A',
                explanation: 'Paragraph A refers to water-glycol phase-change tubes.',
              },
              {
                questionNumber: 8,
                type: 'SHORT_ANSWER',
                prompt: 'For how many hours can the ice bank cool safely without sunshine?',
                wordLimit: 2,
                correctAnswers: ['90', 'ninety', '90 hours'],
                evidenceParagraph: 'B',
                explanation: 'Paragraph B states up to ninety hours without electrical input.',
              },
            ],
          },
        ],
      },
      {
        order: 3,
        title: 'Mock Passage 2: Acoustic Ecology in Coral Reefs (Reading)',
        skill: 'READING',
        instructions: 'Read Passage 2 and answer Questions 9–12.',
        durationMinutes: 25,
        passageTitle: 'Can Recorded Reef Soundscapes Guide Coral Larvae Home?',
        paragraphs: [
          {
            label: 'A',
            text: 'Healthy coral reefs crackle constantly with snapping shrimp claws and fish grunts, forming an underwater acoustic beacon audible kilometres offshore. When bleaching turns vibrant coral gardens into silent rubble, drifting reef larvae swim past rather than settling.',
          },
          {
            label: 'B',
            text: 'Marine biologists placed solar-powered underwater loudspeakers on degraded sand patches along Australia’s northern coast for forty nights. Twice as many damselfish settled onto acoustically enriched patches compared with silent controls—demonstrating soundscapes act as vital ecological cues, though warming oceans remain the root stressor.',
          },
        ],
        questionGroups: [
          {
            title: 'Yes / No / Not Given & Multiple Choice',
            instruction: 'Answer YNNG for Q9–10 and choose the best letter for Q11–12.',
            type: 'YES_NO_NOT_GIVEN',
            startNumber: 9,
            endNumber: 12,
            questions: [
              {
                questionNumber: 9,
                type: 'YES_NO_NOT_GIVEN',
                prompt: 'Underwater speakers alone can permanently stop ocean warming.',
                correctAnswers: ['NO'],
                evidenceParagraph: 'B',
                explanation: 'Paragraph B states warming oceans remain the root stressor.',
              },
              {
                questionNumber: 10,
                type: 'YES_NO_NOT_GIVEN',
                prompt:
                  'Degraded coral habitats produce far less ambient marine sound than healthy reefs.',
                correctAnswers: ['YES'],
                evidenceParagraph: 'A',
                explanation: 'Paragraph A describes bleached patches as silent rubble.',
              },
              {
                questionNumber: 11,
                type: 'MULTIPLE_CHOICE',
                prompt: 'What animal produces much of a reef’s crackling background noise?',
                options: [
                  { label: 'A', text: 'Damselfish larvae' },
                  { label: 'B', text: 'Snapping shrimp' },
                  { label: 'C', text: 'Sea turtles' },
                ],
                correctAnswers: ['B'],
                evidenceParagraph: 'A',
                explanation: 'Paragraph A cites snapping shrimp claws and fish grunts.',
              },
              {
                questionNumber: 12,
                type: 'MULTIPLE_CHOICE',
                prompt: 'How many nights did the acoustic experiment run in northern Australia?',
                options: [
                  { label: 'A', text: '14 nights' },
                  { label: 'B', text: '40 nights' },
                  { label: 'C', text: '90 nights' },
                ],
                correctAnswers: ['B'],
                evidenceParagraph: 'B',
                explanation: 'Paragraph B notes the loudspeakers ran for forty nights.',
              },
            ],
          },
        ],
      },
    ],
  },
];
