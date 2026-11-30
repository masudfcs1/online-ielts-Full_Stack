import { DifficultyLevel, IeltsTrack, Prisma } from '@prisma/client';
import { prisma } from '../prisma';

interface WritingSeedItem {
  title: string;
  taskType: 'TASK_1_ACADEMIC' | 'TASK_1_GT' | 'TASK_2';
  track: IeltsTrack;
  prompt: string;
  minWords: number;
  recommendedMinutes: number;
  difficulty: DifficultyLevel;
  tags: string[];
  modelAnswer: {
    targetBand: number;
    title: string;
    contentHtml: string;
    examinerNotes: string;
    keyVocabulary: string[];
  };
}

export const WRITING_FIXTURES: WritingSeedItem[] = [
  {
    title: 'Urban Public Transport Investment vs Highway Expansion (Task 2)',
    taskType: 'TASK_2',
    track: 'BOTH',
    prompt:
      'In many major cities, governments spend large budgets expanding highway networks rather than subsidizing public rail and bus systems. To what extent do you agree or disagree that urban budgets should prioritize public transit?',
    minWords: 250,
    recommendedMinutes: 40,
    difficulty: 'INTERMEDIATE',
    tags: ['Opinion Essay', 'Transport', 'Environment'],
    modelAnswer: {
      targetBand: 8.5,
      title: 'Band 8.5 Model Essay — Balanced Argument with Clear Concession',
      contentHtml:
        '<p>Rapid urbanization has intensified traffic gridlock across global megacities, fueling debate over public infrastructure priorities. While arterial highways remain necessary for intercity freight, I strongly agree that municipal authorities should direct the vast majority of urban transport budgets toward reliable, affordable rail and bus networks.</p><p>First, widening urban roadways consistently triggers induced demand: spare lane capacity quickly fills with additional private commuters, recreating congestion within years. Dedicated metro lines and rapid bus corridors, by contrast, carry exponentially higher passenger volumes per square metre while shrinking per-capita emissions.</p><p>Admittedly, logistics operators and peri-urban farms require well-maintained road corridors to transport perishable goods. However, shifting daily office commuters onto punctual mass transit relieves pressure on existing roads, improving freight speeds without paving over green spaces.</p><p>In conclusion, apart from essential freight maintenance, investing heavily in clean public transit delivers far more durable economic and environmental gains than endless highway expansion.</p>',
      examinerNotes:
        'Unambiguous position from the thesis statement onward, purposeful concessions, and high-value collocations ("induced demand", "per-capita emissions").',
      keyVocabulary: ['gridlock', 'induced demand', 'arterial highways', 'per-capita emissions'],
    },
  },
  {
    title: 'Clean Energy Electricity Generation Share (Task 1 Academic)',
    taskType: 'TASK_1_ACADEMIC',
    track: 'ACADEMIC',
    prompt:
      'The data below shows renewable electricity share (%) across four power grids between 2015 and 2025 — North Grid: Solar rose from 6% to 34%, Wind from 14% to 28%; Delta Grid: Hydro stayed steady around 42% while Solar climbed from 2% to 19%; Metro Grid: Coal fell from 68% to 39% as Solar+Wind grew from 9% to 38%; Island Grid: Geothermal hovered near 55% throughout. Summarize the information by selecting and reporting the main features, and make comparisons where relevant.',
    minWords: 150,
    recommendedMinutes: 20,
    difficulty: 'INTERMEDIATE',
    tags: ['Bar Chart', 'Data Comparison', 'Trends'],
    modelAnswer: {
      targetBand: 8.5,
      title: 'Band 8.5 Model Report — Accurate Overview & Comparative Grouping',
      contentHtml:
        '<p>The dataset compares how renewable energy shares evolved across four regional power grids over the ten-year period from 2015 to 2025.</p><p>Overall, solar and wind adoption expanded markedly in the fossil-heavy and urban grids, whereas hydro and geothermal generation anchored overall stability in Delta and Island Grids.</p><p>Specifically, Metro Grid underwent the sharpest transition away from coal, whose share declined from 68% to 39%, offset by combined wind and solar rising over fourfold from 9% to 38%. Similarly, North Grid recorded rapid solar expansion, surging from 6% to 34%, alongside wind doubling to 28%.</p><p>By contrast, grids blessed with geographical renewables shifted far more modestly: Island Grid remained dominated by steady geothermal output near 55%, while Delta Grid relied heavily on consistent hydro capacity (roughly 42%) even as supplemental solar rose from 2% to 19%.</p>',
      examinerNotes:
        'Clear overview contrasting fast-transitioning grids against stable hydro/geothermal systems without listing figures mechanically.',
      keyVocabulary: ['over fourfold', 'markedly', 'anchored overall stability', 'by contrast'],
    },
  },
  {
    title: 'Industrial Recycled Paper Process Diagram (Task 1 Academic)',
    taskType: 'TASK_1_ACADEMIC',
    track: 'ACADEMIC',
    prompt:
      'Summarize the five-stage linear process by which used office paper is converted into clean packaged reels: (1) Shredding & sorting by fibre grade -> (2) Pulping with warm water & Eco-soap -> (3) De-inking via air-bubble flotation -> (4) Pressing & heated cylinder drying -> (5) Slitting and wrapping storage reels.',
    minWords: 150,
    recommendedMinutes: 20,
    difficulty: 'BAND_8_PLUS',
    tags: ['Process Diagram', 'Passive Voice', 'Academic'],
    modelAnswer: {
      targetBand: 8.5,
      title: 'Band 8.5 Process Report — Passive Voice & Sequencing Cohesion',
      contentHtml:
        '<p>The diagram outlines the five sequential stages through which discarded office paper is transformed into fresh, wrapped industrial paper reels.</p><p>Overall, waste paper undergoes mechanical sorting, chemical ink separation, and thermal drying before being wound for commercial distribution.</p><p>Initially, collected sheets are graded by fibre length and shredded into fine strips. Once shredded, the fragments are fed into a hydrapulper filled with heated water and biodegradable soap to produce a thick slurry. During the subsequent de-inking stage, air bubbles are pumped through the vat so ink particles adhere to rising foam and are skimmed away cleanly.</p><p>Finally, the purified cellulose pulp is squeezed between heavy mesh rollers to expel moisture, dried over steam-heated drums, slit to uniform width, and sealed into moisture-proof storage reels.</p>',
      examinerNotes:
        'Effective passive structures ("are graded", "are skimmed away") and crisp stage sequencers ("Initially", "Once shredded", "During the subsequent stage").',
      keyVocabulary: ['sequential stages', 'hydrapulper', 'adhere to', 'purified cellulose pulp'],
    },
  },
  {
    title: 'Formal Letter Requesting Workplace Study Leave (Task 1 GT)',
    taskType: 'TASK_1_GT',
    track: 'GENERAL_TRAINING',
    prompt:
      'Write a formal letter to your manager explaining your professional course, proposing shift coverage, and requesting flexible hours.',
    minWords: 150,
    recommendedMinutes: 20,
    difficulty: 'FOUNDATION',
    tags: ['Formal Letter', 'General Training'],
    modelAnswer: {
      targetBand: 8.5,
      title: 'Band 8.5 Formal Letter — Purposeful Tone & Clear Logistics Plan',
      contentHtml:
        '<p>Dear Ms. Rahman,</p><p>I am writing to formally request flexible scheduling on Thursday afternoons over the next twelve weeks while I attend an accredited Data Analytics certification seminar from 3:00 PM to 5:00 PM.</p><p>The syllabus covers automated quality reporting and forecasting dashboards, skills that will directly streamline our team’s monthly client audits. To prevent any service disruption, I have spoken with Tariq Hasan, who has agreed to cover client escalations during that two-hour window; in return, I will handle his early-morning Tuesday handovers and extend my Monday and Wednesday hours until 6:30 PM.</p><p>I would greatly appreciate your approval for this temporary arrangement, and I am happy to review my weekly deliverables with you beforehand.</p><p>Yours sincerely,<br/>Nadia Karim</p>',
      examinerNotes:
        'Covers all three bullet points concisely, uses appropriate formal sign-off ("Yours sincerely"), and balances assertiveness with professionalism.',
      keyVocabulary: [
        'accredited certification',
        'streamline',
        'service disruption',
        'temporary arrangement',
      ],
    },
  },
  {
    title: 'Semi-Formal Letter Reporting Apartment Heating Fault (Task 1 GT)',
    taskType: 'TASK_1_GT',
    track: 'GENERAL_TRAINING',
    prompt:
      'Write a semi-formal letter to your landlord explaining a recurring radiator heating issue in your flat, describing how it affects daily life, and proposing access times for an engineer.',
    minWords: 150,
    recommendedMinutes: 20,
    difficulty: 'FOUNDATION',
    tags: ['Semi-Formal Letter', 'General Training'],
    modelAnswer: {
      targetBand: 8.0,
      title: 'Band 8.0 Semi-Formal Letter — Courteous & Specific Request',
      contentHtml:
        '<p>Dear Mr. Chowdhury,</p><p>I hope you are keeping well. I am writing to let you know about a persistent problem with the central heating radiator in the main bedroom of Flat 4B.</p><p>Over the past fortnight, the radiator has remained lukewarm even after bleeding the valve, leaving the room uncomfortably chilly overnight and making it difficult for me to focus when preparing study materials early in the morning. The kitchen radiator, meanwhile, emits a noticeable banging noise whenever the thermostat clicks on.</p><p>Could you please arrange for a certified heating technician to inspect the boiler and pipework this week? I work from home every Tuesday and Friday between 9:00 AM and 1:00 PM, so either window would allow easy access without needing a spare key.</p><p>Thank you in advance for sorting this out quickly.</p><p>Best regards,<br/>Farhan Ahmed</p>',
      examinerNotes:
        'Consistent polite semi-formal register, specific fault detail, and practical access times.',
      keyVocabulary: [
        'persistent problem',
        'bleeding the valve',
        'certified technician',
        'best regards',
      ],
    },
  },
  {
    title: 'Remote Work vs On-Site Collaboration (Task 2 Discussion Essay)',
    taskType: 'TASK_2',
    track: 'BOTH',
    prompt:
      'Some employers argue that mandatory office attendance strengthens teamwork and innovation, while others believe remote flexibility boosts productivity and retention. Discuss both views and give your own opinion.',
    minWords: 250,
    recommendedMinutes: 40,
    difficulty: 'ADVANCED',
    tags: ['Discussion Essay', 'Work', 'Both Views'],
    modelAnswer: {
      targetBand: 8.5,
      title: 'Band 8.5 Discussion Essay — Balanced Analysis + Nuanced Verdict',
      contentHtml:
        '<p>Workplace policy has shifted dramatically since cloud collaboration matured, prompting debate over whether firms should compel staff back to physical offices or embrace permanent flexibility. While shared spaces remain invaluable for rapid onboarding and spontaneous brainstorming, I believe structured hybrid schedules outperform rigid full-time office mandates.</p><p>Proponents of on-site presence emphasize informal knowledge transfer. Junior employees frequently grasp subtle professional norms simply by observing senior colleagues negotiate live client calls—interactions that rarely survive scheduled video links. Furthermore, whiteboarding complex product architecture in one room can compress weeks of fragmented email threads into an afternoon.</p><p>Conversely, advocates of remote autonomy highlight deep focus and talent retention. Eliminating ninety-minute daily commutes spares workers considerable fatigue and frees uninterrupted blocks for coding, writing, or financial modelling, while allowing companies to recruit top specialists regardless of geography.</p><p>In my view, a three-day collaborative anchor model resolves both concerns cleanly: designating core team days preserves mentorship and camaraderie, whereas remote focus days respect individual well-being and high-concentration deliverables.</p>',
      examinerNotes:
        'Develops both sides with specific workplace examples before offering a persuasive synthesis.',
      keyVocabulary: [
        'spontaneous brainstorming',
        'knowledge transfer',
        'uninterrupted blocks',
        'camaraderie',
      ],
    },
  },
  {
    title: 'Youth Screen Time, Sleep Loss & Public Solutions (Task 2 Two-Part)',
    taskType: 'TASK_2',
    track: 'ACADEMIC',
    prompt:
      'Teenagers today spend more time staring at short-form video feeds late at night, damaging their sleep and academic focus. Why is this trend accelerating, and what practical measures can families and schools take?',
    minWords: 250,
    recommendedMinutes: 40,
    difficulty: 'INTERMEDIATE',
    tags: ['Two-Part Question', 'Technology', 'Health'],
    modelAnswer: {
      targetBand: 8.0,
      title: 'Band 8.0 Two-Part Essay — Causes & Concrete Policy Measures',
      contentHtml:
        '<p>Excessive late-night smartphone usage among adolescents has emerged as a growing educational and public health concern. This essay will examine the algorithmic drivers behind bedtime scrolling and suggest practical steps for households and schools.</p><p>Two factors largely explain this habit. First, modern recommendation feeds deploy continuous autoplay and variable dopamine rewards engineered to remove natural stopping cues. Second, late-evening messaging groups create subtle social fear of missing out, pressuring students to remain online past midnight even when exhausted.</p><p>Addressing the issue requires coordinated routines rather than punitive bans. At home, charging phones outside bedrooms on shared hallway docks physically interrupts automatic scrolling during sleepless moments. Simultaneously, secondary schools can introduce device-free morning breaks paired with sleep-hygiene workshops showing students how deep REM rest cements exam memory.</p><p>In short, algorithmic design and peer pressure jointly fuel midnight screen time, yet consistent household boundaries and practical school education offer realistic remedies.</p>',
      examinerNotes:
        'Directly answers both questions equally with clear cause-and-measure paragraphing.',
      keyVocabulary: [
        'natural stopping cues',
        'coordinated routines',
        'punitive bans',
        'sleep hygiene',
      ],
    },
  },
];

export const SPEAKING_FIXTURES = [
  {
    title: 'Technology, Remote Work & Lifelong Learning',
    category: 'Work & Education',
    difficulty: 'INTERMEDIATE' as DifficultyLevel,
    parts: [
      {
        part: 1,
        title: 'Part 1 — Introduction & Interview',
        topic: 'Daily Study Habits & Digital Tools',
        prepTimeSeconds: 0,
        speakTimeSeconds: 90,
        questions: [
          'Do you prefer studying in a quiet library or at home?',
          'Which digital tools help you organize your daily study schedule?',
        ],
        sampleAnswer:
          'I actually prefer a public reading room when I have heavy mock practice to finish, because seeing others focused keeps distractions away. For organizing daily tasks, I rely on a minimalist calendar app combined with spaced-repetition flashcards on my commute.',
        keyVocabulary: [
          'public reading room',
          'spaced-repetition flashcards',
          'minimize distractions',
        ],
      },
      {
        part: 2,
        title: 'Part 2 — Cue Card',
        topic: 'Describe a skill you learned online that proved useful',
        prepTimeSeconds: 60,
        speakTimeSeconds: 120,
        questions: ['Speak for 1–2 minutes covering all points on the cue card.'],
        cueCardBullets: [
          'What the skill was and when you started it',
          'How you practiced consistently',
          'What challenges you faced initially',
          'And explain why it remains valuable today',
        ],
        sampleAnswer:
          'Last winter I taught myself spreadsheet pivot analysis and basic Python charting to evaluate climate survey records for my thesis. Initially, debugging syntax errors after long classes felt frustrating—definitely a steep learning curve. However, practicing twenty minutes every evening on real municipal datasets gradually built my confidence, and today I use those exact dashboards weekly in my part-time research role.',
        keyVocabulary: ['steep learning curve', 'pivot analysis', 'municipal datasets'],
      },
      {
        part: 3,
        title: 'Part 3 — Discussion',
        topic: 'AI & Higher Education',
        prepTimeSeconds: 0,
        speakTimeSeconds: 120,
        questions: [
          'How should universities adapt to instant AI tutoring tools?',
          'Do online certifications carry the same credibility as campus degrees?',
        ],
        sampleAnswer:
          'Rather than prohibiting AI altogether, universities ought to pivot toward oral vivas, project defence, and primary fieldwork where candidates must justify every methodological decision live. As for online certifications, employer trust has grown rapidly whenever programs incorporate verified capstone portfolios.',
        keyVocabulary: ['oral vivas', 'methodological decision', 'capstone portfolios'],
      },
    ],
  },
  {
    title: 'Sustainable Cities, Green Spaces & Urban Mobility',
    category: 'Environment & Cities',
    difficulty: 'ADVANCED' as DifficultyLevel,
    parts: [
      {
        part: 1,
        title: 'Part 1 — Introduction & Interview',
        topic: 'Parks, Walks & Public Transit',
        prepTimeSeconds: 0,
        speakTimeSeconds: 90,
        questions: [
          'Are there many parks or green spaces near where you live?',
          'How often do you use public transport instead of private vehicles?',
        ],
        sampleAnswer:
          'Fortunately there is a lakeside walkway roughly ten minutes from my apartment where residents jog at dawn. On weekdays I rely almost exclusively on elevated rail because road congestion makes driving unpredictable during rush hour.',
        keyVocabulary: ['lakeside walkway', 'rely exclusively on', 'unpredictable congestion'],
      },
      {
        part: 2,
        title: 'Part 2 — Cue Card',
        topic: 'Describe a positive change made in your local neighbourhood',
        prepTimeSeconds: 60,
        speakTimeSeconds: 120,
        questions: ['Speak for 1–2 minutes covering every bullet point.'],
        cueCardBullets: [
          'What the change was and when it happened',
          'Who initiated or built the improvement',
          'How local residents reacted',
          'And explain how it improved community life',
        ],
        sampleAnswer:
          'Two years ago our municipality reclaimed a cluttered canal embankment behind the main market and converted it into a lit pedestrian promenade planted with native rain trees. At first shopkeepers worried losing roadside parking would hurt footfall, yet the shaded seating actually doubled evening family visits and revived nearby cafes.',
        keyVocabulary: ['reclaimed', 'pedestrian promenade', 'revived footfall'],
      },
      {
        part: 3,
        title: 'Part 3 — Discussion',
        topic: 'Urban Planning & Environmental Policy',
        prepTimeSeconds: 0,
        speakTimeSeconds: 120,
        questions: [
          'Should city centres charge private car drivers congestion fees?',
          'How can planners make green architecture affordable for modest incomes?',
        ],
        sampleAnswer:
          'Congestion pricing tends to succeed only when paired with clean, affordable bus alternatives so lower-income commuters are not penalized unfairly. Meanwhile, passive cooling features—like deep window overhangs and shaded street canopies—cut cooling bills without the luxury cost of high-tech glass facades.',
        keyVocabulary: ['congestion pricing', 'passive cooling', 'lower-income commuters'],
      },
    ],
  },
  {
    title: 'Reading Habits, Culture & Lifelong Curiosity',
    category: 'Media & Culture',
    difficulty: 'FOUNDATION' as DifficultyLevel,
    parts: [
      {
        part: 1,
        title: 'Part 1 — Introduction & Interview',
        topic: 'Reading & Audiobooks',
        prepTimeSeconds: 0,
        speakTimeSeconds: 90,
        questions: [
          'Do you prefer physical paper books or e-readers?',
          'What kind of articles or books do you enjoy reading most?',
        ],
        sampleAnswer:
          'I lean toward printed paperbacks for novels because unplugging from glowing screens relaxes my eyes before bed, though I happily listen to long-form science podcasts while walking.',
        keyVocabulary: ['printed paperbacks', 'unplugging from screens', 'long-form science'],
      },
      {
        part: 2,
        title: 'Part 2 — Cue Card',
        topic: 'Describe a book or article that changed how you view a topic',
        prepTimeSeconds: 60,
        speakTimeSeconds: 120,
        questions: ['Describe the piece clearly using all four prompts.'],
        cueCardBullets: [
          'What the book or article was about',
          'Where you came across it',
          'What surprising idea it presented',
          'And explain why it influenced your thinking',
        ],
        sampleAnswer:
          'Last summer I picked up a history of architectural acoustics at my university library. Before reading it, I assumed concert halls sounded clear purely by luck; learning how timber geometry scatters high frequencies transformed how I notice public spaces—from train concourses to lecture halls.',
        keyVocabulary: ['architectural acoustics', 'timber geometry', 'scatters high frequencies'],
      },
      {
        part: 3,
        title: 'Part 3 — Discussion',
        topic: 'Public Libraries & Attention Spans',
        prepTimeSeconds: 0,
        speakTimeSeconds: 120,
        questions: [
          'Do cities still need free physical libraries in an era of smartphones?',
          'How can young people rebuild stamina for long-form reading?',
        ],
        sampleAnswer:
          'Modern libraries have evolved far beyond silent bookshelves—they serve as equitable civic hubs offering high-speed broadband, quiet exam spaces, and free language workshops for newcomers who lack comfortable home study rooms.',
        keyVocabulary: [
          'equitable civic hubs',
          'stamina for long-form reading',
          'broadband access',
        ],
      },
    ],
  },
];

export const seedWritingAndSpeaking = async (): Promise<void> => {
  for (const w of WRITING_FIXTURES) {
    let promptRecord = await prisma.writingPrompt.findFirst({
      where: { title: w.title },
      include: { modelAnswers: true },
    });

    if (!promptRecord) {
      promptRecord = await prisma.writingPrompt.create({
        data: {
          title: w.title,
          taskType: w.taskType,
          track: w.track,
          prompt: w.prompt,
          minWords: w.minWords,
          recommendedMinutes: w.recommendedMinutes,
          difficulty: w.difficulty,
          tags: w.tags,
          status: 'PUBLISHED',
          modelAnswers: {
            create: {
              targetBand: w.modelAnswer.targetBand,
              title: w.modelAnswer.title,
              contentHtml: w.modelAnswer.contentHtml,
              examinerNotes: w.modelAnswer.examinerNotes,
              keyVocabulary: w.modelAnswer.keyVocabulary,
            },
          },
        },
        include: { modelAnswers: true },
      });
    } else if (promptRecord.modelAnswers.length === 0) {
      await prisma.writingModelAnswer.create({
        data: {
          promptId: promptRecord.id,
          targetBand: w.modelAnswer.targetBand,
          title: w.modelAnswer.title,
          contentHtml: w.modelAnswer.contentHtml,
          examinerNotes: w.modelAnswer.examinerNotes,
          keyVocabulary: w.modelAnswer.keyVocabulary,
        },
      });
    }
  }

  for (const topic of SPEAKING_FIXTURES) {
    const existing = await prisma.speakingTopic.findFirst({
      where: { title: topic.title },
    });

    if (!existing) {
      await prisma.speakingTopic.create({
        data: {
          title: topic.title,
          category: topic.category,
          difficulty: topic.difficulty,
          partsJson: topic.parts as unknown as Prisma.InputJsonValue,
          status: 'PUBLISHED',
        },
      });
    } else {
      const existingParts = Array.isArray(existing.partsJson)
        ? (existing.partsJson as Array<{ sampleAnswer?: string }>)
        : [];
      const hasSamples = existingParts.some((p) => Boolean(p?.sampleAnswer));
      if (!hasSamples) {
        await prisma.speakingTopic.update({
          where: { id: existing.id },
          data: { partsJson: topic.parts as unknown as Prisma.InputJsonValue },
        });
      }
    }
  }
};
