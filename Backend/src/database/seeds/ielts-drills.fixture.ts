import { SeedTestInput } from './persist-test';

export const QUESTION_DRILL_FIXTURES: SeedTestInput[] = [
  // All 15 Reading Question Types Mastery Drill
  {
    slug: 'question-type-mastery-reading-drill',
    title: 'All 15 Reading Question Formats Interactive Drill',
    subtitle:
      'Practice every IELTS Reading question format (TFNG, YNNG, Matching Headings/Info/Features/Endings, Table, Flowchart, Diagram, List & Completions) with instant answer keys.',
    categorySlug: 'question-type-drills',
    skill: 'READING',
    track: 'ACADEMIC',
    collectionType: 'QUESTION_DRILL',
    sourceLabel: 'ScholarBand Question Format Lab',
    year: 2026,
    difficulty: 'INTERMEDIATE',
    durationMinutes: 25,
    isFree: true,
    tags: [
      'Question Drills',
      'Flowchart',
      'Table Completion',
      'Diagram Labelling',
      'List Selection',
    ],
    sections: [
      {
        order: 1,
        title: 'All-Formats Passage: Geothermal District Heating',
        skill: 'READING',
        instructions: 'Use Passage A–C below to complete Questions 1–15 across every format.',
        durationMinutes: 25,
        passageTitle: 'Tapping Deep Earth Heat for Winter Cities',
        passageSubtitle: 'Comprehensive Question-Type Calibration Text',
        paragraphs: [
          {
            label: 'A',
            text: 'Dr. Elena Ortiz led Reykjavik’s dual-well geothermal retrofit, pumping 90-degree subterranean brine through titanium heat exchangers rather than exposing city radiators to corrosive minerals. Closed-loop injection returns cooled fluid down a parallel borehole to sustain reservoir pressure.',
          },
          {
            label: 'B',
            text: 'According to Professor Tariq Mansoor, district heating costs fall 42 percent below natural gas boilers within seven winters once underground insulated trunk pipes connect residential blocks. However, Mansoor warns sedimentary basins require three kilometres of drilling versus barely 800 metres in volcanic zones.',
          },
          {
            label: 'C',
            text: 'Process Sequence: Borehole drills tap fractured bedrock (Step 1) -> Superheated brine enters Plate Exchanger (Step 2) -> Clean municipal water absorbs thermal energy (Step 3) -> Re-injection pump restores underground pressure (Step 4). Researchers conclude deep geothermal beats rooftop solar for high-latitude winter heating.',
          },
        ],
        vocabularyGlossary: [
          {
            term: 'brine',
            partOfSpeech: 'noun',
            meaning: 'Water strongly impregnated with dissolved mineral salts.',
            bnMeaning: 'খনিজ লবণমিশ্রিত ভূগর্ভস্থ পানি।',
          },
          {
            term: 'reservoir',
            partOfSpeech: 'noun',
            meaning: 'A natural underground chamber holding liquid or steam.',
            bnMeaning: 'ভূগর্ভস্থ জলাধার বা বাষ্পের স্তর।',
          },
        ],
        questionGroups: [
          {
            title: 'Matching Headings, Information, Features & Sentence Endings',
            instruction: 'Questions 1–4 demonstrate all four Matching formats.',
            type: 'MATCHING_HEADINGS',
            startNumber: 1,
            endNumber: 4,
            sharedOptions: [
              { label: 'A', text: 'Paragraph A / Dr. Elena Ortiz — Titanium Heat Exchange Loop' },
              {
                label: 'B',
                text: 'Paragraph B / Prof. Tariq Mansoor — Economics & Drilling Depth',
              },
              { label: 'C', text: 'Paragraph C / Four-Stage Closed Geothermal Cycle' },
            ],
            questions: [
              {
                questionNumber: 1,
                type: 'MATCHING_HEADINGS',
                prompt: 'Heading matching the closed mineral-protection loop (Paragraph A)',
                correctAnswers: ['A'],
                evidenceParagraph: 'A',
                explanation: 'Paragraph A covers Dr. Ortiz’s titanium exchanger protection loop.',
              },
              {
                questionNumber: 2,
                type: 'MATCHING_INFORMATION',
                prompt:
                  'Which paragraph mentions exact drilling depth figures in metres/kilometres?',
                correctAnswers: ['B'],
                evidenceParagraph: 'B',
                explanation:
                  'Paragraph B compares 3 km in sedimentary basins vs 800 m in volcanic zones.',
              },
              {
                questionNumber: 3,
                type: 'MATCHING_FEATURES',
                prompt: 'Calculated a 42% savings versus gas boilers within seven winters',
                correctAnswers: ['B'],
                evidenceParagraph: 'B',
                explanation: 'Paragraph B attributes this calculation to Professor Tariq Mansoor.',
              },
              {
                questionNumber: 4,
                type: 'MATCHING_SENTENCE_ENDINGS',
                prompt:
                  'Plate exchangers prevent city radiators from suffering mineral corrosion inside:',
                correctAnswers: ['A'],
                evidenceParagraph: 'A',
                explanation:
                  'Paragraph A explains titanium exchangers isolate minerals from radiators.',
              },
            ],
          },
          {
            title: 'TFNG, YNNG, MCQ, Multiple Selection & List Selection',
            instruction: 'Questions 5–9 cover truth/opinion judgments and option selection types.',
            type: 'TRUE_FALSE_NOT_GIVEN',
            startNumber: 5,
            endNumber: 9,
            questions: [
              {
                questionNumber: 5,
                type: 'TRUE_FALSE_NOT_GIVEN',
                prompt:
                  'Brine passes directly through apartment radiators in Reykjavik’s new system.',
                correctAnswers: ['FALSE'],
                evidenceParagraph: 'A',
                explanation:
                  'Paragraph A states brine runs through heat exchangers instead of radiators.',
              },
              {
                questionNumber: 6,
                type: 'YES_NO_NOT_GIVEN',
                prompt:
                  'Researchers regard deep geothermal as superior to rooftop solar in cold northern winters.',
                correctAnswers: ['YES'],
                evidenceParagraph: 'C',
                explanation:
                  'Paragraph C states researchers conclude geothermal beats rooftop solar in high-latitude winters.',
              },
              {
                questionNumber: 7,
                type: 'MULTIPLE_CHOICE',
                prompt: 'What metal builds the corrosion-resistant heat exchanger?',
                options: [
                  { label: 'A', text: 'Copper' },
                  { label: 'B', text: 'Titanium' },
                  { label: 'C', text: 'Cast iron' },
                ],
                correctAnswers: ['B'],
                evidenceParagraph: 'A',
                explanation: 'Paragraph A states titanium heat exchangers.',
              },
              {
                questionNumber: 8,
                type: 'MULTIPLE_SELECTION',
                prompt: 'Choose TWO features explicitly part of the closed-loop geothermal cycle:',
                maxSelections: 2,
                marks: 2,
                partialCredit: true,
                options: [
                  { label: 'A', text: 'Re-injecting cooled fluid to maintain reservoir pressure' },
                  { label: 'B', text: 'Pre-insulated trunk pipes connecting housing blocks' },
                  { label: 'C', text: 'Surface coal furnaces boosting winter water heat' },
                  { label: 'D', text: 'Venting steam directly into city basements' },
                ],
                correctAnswers: ['A', 'B'],
                evidenceParagraph: 'A',
                explanation:
                  'Re-injection (Para A/C) and insulated trunk pipes (Para B) are both present.',
              },
              {
                questionNumber: 9,
                type: 'LIST_SELECTION',
                prompt: 'Select the list option identifying volcanic drilling depth:',
                options: [
                  { label: 'A', text: '800 metres' },
                  { label: 'B', text: '3,000 metres' },
                  { label: 'C', text: '90 metres' },
                ],
                correctAnswers: ['A'],
                evidenceParagraph: 'B',
                explanation: 'Paragraph B states barely 800 metres in volcanic zones.',
              },
            ],
          },
          {
            title: 'Table, Flow-Chart, Diagram, Summary, Note, Sentence & Short Answer Completions',
            instruction: 'Use ONE WORD OR A NUMBER from the passage for Questions 10–15.',
            type: 'FLOW_CHART_COMPLETION',
            startNumber: 10,
            endNumber: 15,
            sharedContextHtml:
              '<table><thead><tr><th>Zone Type</th><th>Typical Depth</th></tr></thead><tbody><tr><td>Volcanic zone</td><td>800 m</td></tr><tr><td>Sedimentary basin</td><td>[Q11: ____ km]</td></tr></tbody></table><p><strong>Cycle Diagram Note:</strong> Fractured Bedrock &rarr; Plate Exchanger [Q12] &rarr; Clean Water Loop &rarr; Re-injection Pump [Q13]</p>',
            questions: [
              {
                questionNumber: 10,
                type: 'SENTENCE_COMPLETION',
                prompt: 'Underground subterranean brine enters the exchanger at ________ degrees.',
                wordLimit: 1,
                correctAnswers: ['90', 'ninety'],
                evidenceParagraph: 'A',
                explanation: 'Paragraph A mentions 90-degree subterranean brine.',
              },
              {
                questionNumber: 11,
                type: 'TABLE_COMPLETION',
                prompt: 'Table Row 2 — Sedimentary basin required depth (in kilometres): ________',
                wordLimit: 1,
                correctAnswers: ['3', 'three'],
                evidenceParagraph: 'B',
                explanation:
                  'Paragraph B states sedimentary basins require three kilometres of drilling.',
              },
              {
                questionNumber: 12,
                type: 'FLOW_CHART_COMPLETION',
                prompt: 'Flowchart Step 2 — Brine transfers heat inside the ________ Exchanger.',
                wordLimit: 1,
                correctAnswers: ['Plate'],
                evidenceParagraph: 'C',
                explanation: 'Paragraph C Step 2: Plate Exchanger.',
              },
              {
                questionNumber: 13,
                type: 'DIAGRAM_LABEL_COMPLETION',
                prompt: 'Diagram Label Step 4 — Pump restoring underground ________.',
                wordLimit: 1,
                correctAnswers: ['pressure'],
                evidenceParagraph: 'C',
                explanation: 'Paragraph C Step 4: restores underground pressure.',
              },
              {
                questionNumber: 14,
                type: 'NOTE_COMPLETION',
                prompt: 'Note: Heat energy transfers safely into clean ________ water.',
                wordLimit: 1,
                correctAnswers: ['municipal'],
                evidenceParagraph: 'C',
                explanation: 'Paragraph C Step 3 specifies clean municipal water.',
              },
              {
                questionNumber: 15,
                type: 'SHORT_ANSWER',
                prompt: 'Within how many winters do heating costs drop 42% compared to gas?',
                wordLimit: 2,
                correctAnswers: ['7', 'seven', 'seven winters', '7 winters'],
                evidenceParagraph: 'B',
                explanation: 'Paragraph B states within seven winters.',
              },
            ],
          },
        ],
      },
    ],
  },

  // Listening Formats Drill (Form, Map, Flowchart, Table & Matching)
  {
    slug: 'listening-formats-mastery-drill',
    title: 'Listening Question Formats Mastery Drill (Form, Map, Table & MCQ)',
    subtitle:
      'Audio script practice targeting Form Completion, Map Labelling, Table Completion & Short Answer.',
    categorySlug: 'question-type-drills',
    skill: 'LISTENING',
    track: 'BOTH',
    collectionType: 'QUESTION_DRILL',
    sourceLabel: 'ScholarBand Listening Lab',
    year: 2026,
    difficulty: 'INTERMEDIATE',
    durationMinutes: 12,
    isFree: true,
    tags: ['Listening Drill', 'Form Completion', 'Map Labelling', 'Table Completion'],
    sections: [
      {
        order: 1,
        title: 'Academic Conference Registration & Hall Plan',
        skill: 'LISTENING',
        accent: 'North American English',
        maxAudioReplays: 2,
        instructions: 'Listen to the conference helpdesk announcement and answer Questions 1–5.',
        durationMinutes: 12,
        transcript: [
          {
            speaker: 'Host',
            timestamp: '00:02',
            text: 'Welcome to the Eco-City Symposium! Press badges can be printed at Desk Four; the keynote on Monday morning starts in Hall Beta at nine fifteen AM.',
          },
          {
            speaker: 'Host',
            timestamp: '00:14',
            text: 'Tuesday’s Transit Workshop costs forty-five dollars for external guests, while registered students enter free. Follow the central atrium north to Booth C for acoustic headset checkout.',
          },
        ],
        questionGroups: [
          {
            title: 'Conference Details (Form, Table, Map & MCQ)',
            instruction: 'Answer Questions 1–5 from the announcement.',
            type: 'FORM_COMPLETION',
            startNumber: 1,
            endNumber: 5,
            sharedContextHtml:
              '<table><thead><tr><th>Day</th><th>Session</th><th>Guest Fee</th></tr></thead><tbody><tr><td>Monday</td><td>Keynote (Hall Beta)</td><td>Included</td></tr><tr><td>Tuesday</td><td>Transit Workshop</td><td>$[Q2]</td></tr></tbody></table>',
            questions: [
              {
                questionNumber: 1,
                type: 'FORM_COMPLETION',
                prompt: 'Press Badge Desk Number: Desk ________',
                wordLimit: 1,
                correctAnswers: ['4', 'Four'],
                explanation: 'Press badges print at Desk Four.',
              },
              {
                questionNumber: 2,
                type: 'TABLE_COMPLETION',
                prompt: 'External Guest Fee for Tuesday Transit Workshop: $ ________',
                wordLimit: 1,
                correctAnswers: ['45', 'forty-five'],
                explanation: 'Tuesday’s workshop costs forty-five dollars for guests.',
              },
              {
                questionNumber: 3,
                type: 'MAP_DIAGRAM_LABELLING',
                prompt:
                  'Where is the Acoustic Headset Checkout located relative to the central atrium?',
                options: [
                  { label: 'A', text: 'South Gate Booth A' },
                  { label: 'B', text: 'West Mezzanine Booth B' },
                  { label: 'C', text: 'North Atrium Booth C' },
                ],
                correctAnswers: ['C'],
                explanation: 'Follow the central atrium north to Booth C.',
              },
              {
                questionNumber: 4,
                type: 'MULTIPLE_CHOICE',
                prompt: 'When does Monday’s keynote begin?',
                options: [
                  { label: 'A', text: '8:45 AM' },
                  { label: 'B', text: '9:15 AM' },
                  { label: 'C', text: '10:30 AM' },
                ],
                correctAnswers: ['B'],
                explanation: 'Keynote starts at nine fifteen AM.',
              },
              {
                questionNumber: 5,
                type: 'SHORT_ANSWER',
                prompt: 'Who attends Tuesday’s Transit Workshop free of charge?',
                wordLimit: 2,
                correctAnswers: ['students', 'registered students'],
                explanation: 'Registered students enter free.',
              },
            ],
          },
        ],
      },
    ],
  },
];
