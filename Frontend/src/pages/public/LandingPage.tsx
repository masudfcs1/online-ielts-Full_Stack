import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileCheck2,
  Flame,
  GraduationCap,
  Headphones,
  Library,
  Mic,
  PenTool,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks/redux';
import { setCurrency } from '@/app/store/uiSlice';
import { Badge, Button, Card, CardContent } from '@/components/common';
import {
  SAMPLE_GRAMMAR_LESSONS,
  SAMPLE_SUBSCRIPTION_PLANS,
  SAMPLE_VOCABULARY,
  SAMPLE_WRITING_EVALUATION,
} from '@/fixtures/publicDemoData';
import { cn } from '@/utils/format';

const FAQ_ITEMS = [
  {
    q: 'How closely does Exam Mode replicate computer-delivered IELTS?',
    a: 'Exam Mode mirrors computer-delivered testing with a split-screen passage and question pane, synchronized countdown timer, text highlighting, candidate scratchpad, review flags, and restricted audio replay rules in Listening.',
  },
  {
    q: 'Are AI Writing and Speaking band estimates official IELTS scores?',
    a: 'No. Our AI evaluation provides illustrative band estimates aligned with the four Cambridge IELTS marking descriptors to help you diagnose weaknesses quickly. Only official IELTS test centres issue certified scores.',
  },
  {
    q: 'Can I switch between Academic and General Training?',
    a: 'Yes. Both Academic and General Training tracks are supported across Reading, Writing Task 1 (Charts/Processes vs Formal/Semi-formal/Informal Letters), Full Mock Tests, and Study Plans.',
  },
  {
    q: 'How do Bangladesh BDT prepaid passes and international USD plans work?',
    a: 'Prepaid BDT passes (compatible with bKash/Nagad/Card checkout once payment gateways are enabled) run for a fixed 30, 90, or 180 day term without surprise auto-renewal charges.',
  },
];

const AI_TUTOR_SAMPLES = [
  {
    prompt: 'Explain why NOT GIVEN differs from FALSE in Reading',
    replyEn:
      'FALSE means the passage directly contradicts the statement (e.g., passage says "lost 30% efficiency", statement says "maintained full efficiency"). NOT GIVEN means the specific fact is neither confirmed nor denied.',
    replyBn:
      'FALSE মানে প্যাসেজের তথ্যের সাথে বিবৃতিটি সরাসরি সাংঘর্ষিক। আর NOT GIVEN মানে বিবৃতির তথ্যটি প্যাসেজে একেবারেই উল্লেখ নেই।',
  },
  {
    prompt: 'How can I raise Writing Task 2 Cohesion from 6.0 to 7.5?',
    replyEn:
      'Ensure each body paragraph explores one central idea introduced by a clear topic sentence, and use natural referencing ("this pattern", "such subsidies") instead of mechanical linkers at every sentence.',
    replyBn:
      'প্রতিটি বডি প্যারাগ্রাফে একটি মূল ধারণা রাখুন এবং শুরুতে স্পষ্ট Topic Sentence লিখুন। অতিরিক্ত "Moreover/Furthermore" না বসিয়ে Pronoun ও Reference ব্যবহার করুন।',
  },
];

export function LandingPage() {
  const dispatch = useAppDispatch();
  const currency = useAppSelector((state) => state.ui.currency);
  const [modeTab, setModeTab] = useState<'PRACTICE' | 'EXAM'>('PRACTICE');
  const [trackTab, setTrackTab] = useState<'ACADEMIC' | 'GENERAL'>('ACADEMIC');
  const [studyTargetBand, setStudyTargetBand] = useState(7.5);
  const [selectedTutorIdx, setSelectedTutorIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="bg-white">
      {/* 1 & 2 & 3 & 4: Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-slate-50 via-white to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <Badge tone="brand" className="px-3 py-1">
              <Sparkles className="h-3.5 w-3.5" /> Academic &amp; General Training · Computer-Delivered Suite
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              Prepare Smarter for IELTS Band 7.5+ with Real Exam Simulation &amp; Instant AI Feedback
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed max-w-2xl">
              Master Reading, Listening, Writing, and Speaking in one structured SaaS workspace.
              Experience timed computer-delivered mock exams, question-type drills, bilingual Bengali
              &amp; English explanations, and criterion-by-criterion AI coaching.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to="/register">
                <Button size="lg" variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Start Free Practice
                </Button>
              </Link>
              <Link to="/demo">
                <Button size="lg" variant="outline">
                  Explore Demo Tests
                </Button>
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-slate-500 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-mint-600" /> No credit card required for free demos
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-mint-600" /> 18 dynamic Reading &amp; Listening question types
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-mint-600" /> BDT &amp; USD flexible passes
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <Card className="border-slate-200 shadow-card overflow-hidden">
              <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Sample Candidate Snapshot
                  </p>
                  <p className="text-base font-bold">Band Progress Tracker</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-mint-500/20 text-mint-300 font-mono text-sm font-bold">
                  Est. 7.5
                </span>
              </div>
              <CardContent className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Reading', band: '7.5', trend: '+1.0' },
                    { label: 'Listening', band: '8.0', trend: '+1.0' },
                    { label: 'Writing', band: '7.0', trend: '+1.5' },
                    { label: 'Speaking', band: '7.5', trend: '+0.5' },
                  ].map((skill) => (
                    <div
                      key={skill.label}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-xs text-slate-500">{skill.label}</p>
                        <p className="text-xl font-extrabold font-mono text-slate-900">{skill.band}</p>
                      </div>
                      <Badge tone="mint">{skill.trend}</Badge>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-brand-100 bg-brand-50/70 p-3.5 text-xs text-brand-900 space-y-1">
                  <p className="font-semibold">Today’s Adaptive Study Task</p>
                  <p className="text-brand-800">
                    Complete 12 Matching Headings questions · Est. 15 mins · +60 XP
                  </p>
                </div>
                <Link to="/demo/dashboard" className="block">
                  <Button variant="outline" className="w-full" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    Open Interactive Dashboard Preview
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* 5. IELTS Preparation Features Overview */}
      <section id="features" className="py-16 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <Badge tone="mint">Enterprise Preparation Architecture</Badge>
            <h2 className="text-3xl font-extrabold text-slate-900">
              Everything Required to Go From Diagnostic Baseline to Exam Readiness
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Built for serious candidates, coaching cohorts, and academic administrators.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: FileCheck2,
                title: 'Computer-Delivered Mock Tests',
                desc: 'Full 4-section timed simulations with review flags, text highlighting, and score breakdowns.',
              },
              {
                icon: Sparkles,
                title: 'Criterion-Level AI Grading',
                desc: 'Detailed Writing & Speaking feedback mapped to the 4 official IELTS assessment criteria.',
              },
              {
                icon: CalendarDays,
                title: 'Personalized Study Roadmap',
                desc: 'Dynamic weekly task plans shaped around your current band, target date, and daily minutes.',
              },
              {
                icon: ShieldCheck,
                title: 'Dynamic Admin CMS',
                desc: 'Role-protected content builder for passages, audio sections, question types, and answer keys.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <Card key={feat.title} className="hover:border-brand-300 transition-colors">
                  <CardContent className="p-5 space-y-3">
                    <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{feat.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{feat.desc}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Reading, Writing, Listening, and Speaking Introduction */}
      <section id="modules" className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <Badge tone="brand">Four Core IELTS Modules</Badge>
              <h2 className="text-3xl font-extrabold text-slate-900">
                Try Every Module Before You Create an Account
              </h2>
            </div>
            <Link to="/demo">
              <Button variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Visit Full Demo Hub
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: BookOpen,
                title: 'IELTS Reading',
                to: '/demo/reading',
                points: ['Split-screen passage & questions', '15 question formats + text highlighter', 'Vocabulary glossary & paragraph clues'],
              },
              {
                icon: Headphones,
                title: 'IELTS Listening',
                to: '/demo/listening',
                points: ['Sections 1–4 with accent controls', 'Form, map, table & MCQ formats', 'Transcript review after practice'],
              },
              {
                icon: PenTool,
                title: 'IELTS Writing',
                to: '/demo/writing',
                points: ['Academic & GT Task 1 + Task 2', 'Rich-text workspace + word counter', '4-criterion AI feedback & Rewriter'],
              },
              {
                icon: Mic,
                title: 'IELTS Speaking',
                to: '/demo/speaking',
                points: ['Part 1, Part 2 cue card & Part 3', 'Live waveform audio recorder', 'Fluency & pronunciation diagnostics'],
              },
            ].map((mod) => {
              const Icon = mod.icon;
              return (
                <Card key={mod.title} className="flex flex-col justify-between">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{mod.title}</h3>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-600">
                      {mod.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <Check className="h-3.5 w-3.5 text-mint-600 shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    <Link to={mod.to} className="block pt-2">
                      <Button size="sm" variant="outline" className="w-full">
                        Try Live Sample
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7 & 8. Practice Mode vs Exam Mode & Academic vs General Training */}
      <section className="py-16 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-xl font-bold text-slate-900">Practice Mode vs Exam Mode</h3>
                <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
                  {(['PRACTICE', 'EXAM'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setModeTab(tab)}
                      className={cn(
                        'px-3 py-1 rounded-md text-xs font-semibold',
                        modeTab === tab ? 'bg-brand-600 text-white' : 'text-slate-600'
                      )}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
              {modeTab === 'PRACTICE' ? (
                <ul className="space-y-2.5 text-sm text-slate-600">
                  <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" /> Untimed or flexible pacing with pause &amp; resume support.</li>
                  <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" /> Interactive vocabulary glossary (English &amp; বাংলা) inside Reading passages.</li>
                  <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" /> Replayable Listening audio with speed controls and transcript study.</li>
                </ul>
              ) : (
                <ul className="space-y-2.5 text-sm text-slate-600">
                  <li className="flex gap-2"><Clock className="h-4 w-4 text-red-600 shrink-0 mt-0.5" /> Strict exam countdown timer with automatic section submission.</li>
                  <li className="flex gap-2"><Clock className="h-4 w-4 text-red-600 shrink-0 mt-0.5" /> Single-play audio restriction and locked transcripts during active exam.</li>
                  <li className="flex gap-2"><Clock className="h-4 w-4 text-red-600 shrink-0 mt-0.5" /> Answers &amp; explanations stay hidden until full submission completes.</li>
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-xl font-bold text-slate-900">Academic vs General Training</h3>
                <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
                  {(['ACADEMIC', 'GENERAL'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setTrackTab(tab)}
                      className={cn(
                        'px-3 py-1 rounded-md text-xs font-semibold',
                        trackTab === tab ? 'bg-slate-900 text-white' : 'text-slate-600'
                      )}
                    >
                      {tab === 'ACADEMIC' ? 'Academic' : 'General Training'}
                    </button>
                  ))}
                </div>
              </div>
              {trackTab === 'ACADEMIC' ? (
                <p className="text-sm text-slate-600 leading-relaxed">
                  Designed for university admission and professional registration. Features three
                  long analytical Reading passages and Writing Task 1 focused on charts, tables,
                  maps, and process diagrams alongside Task 2 academic essays.
                </p>
              ) : (
                <p className="text-sm text-slate-600 leading-relaxed">
                  Tailored for migration and work visas. Includes workplace notices, handbooks, and
                  everyday Reading texts, plus Writing Task 1 covering Formal, Semi-formal, and
                  Informal letters.
                </p>
              )}
              <Link to="/demo/mock-test" className="inline-flex">
                <Button size="sm" variant="outline" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  Preview Full Mock Interface
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 9 & 10. Full Mock Test & AI Writing / Speaking Feedback Demo */}
      <section className="py-16 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <Badge tone="mint">AI Writing &amp; Speaking Diagnostics</Badge>
            <h2 className="text-3xl font-extrabold leading-tight">
              Line-by-Line Essay &amp; Speaking Diagnostics in Seconds
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Submit Writing Task 1/2 essays or Speaking recordings and receive structured feedback
              for all four IELTS marking criteria, grammar mistake fixes, Band 8+ vocabulary
              upgrades, and side-by-side paragraph rewrites.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/demo/writing">
                <Button variant="mint">Try Writing &amp; Rewriter Demo</Button>
              </Link>
              <Link to="/demo/speaking">
                <Button variant="outline" className="bg-transparent text-white border-slate-600 hover:bg-slate-800">
                  Try Speaking Studio
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-slate-700 bg-slate-800/80 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Sample AI Writing Evaluation Report
                </span>
                <span className="font-mono text-lg font-bold text-mint-400">
                  Est. Band {SAMPLE_WRITING_EVALUATION.overallEstimatedBand}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {SAMPLE_WRITING_EVALUATION.criteria.map((c) => (
                  <div key={c.criterion} className="rounded-lg bg-slate-900/80 p-3 border border-slate-700">
                    <p className="text-[11px] text-slate-400 truncate">{c.label}</p>
                    <p className="text-lg font-mono font-bold text-white mt-0.5">{c.band.toFixed(1)}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-lg bg-slate-900/70 border border-slate-700 p-3 text-xs space-y-1">
                <p className="text-red-300 line-through">
                  {SAMPLE_WRITING_EVALUATION.grammarMistakes[0].original}
                </p>
                <p className="text-mint-300 font-medium">
                  ✓ {SAMPLE_WRITING_EVALUATION.grammarMistakes[0].correction}
                </p>
                <p className="text-slate-400">
                  {SAMPLE_WRITING_EVALUATION.grammarMistakes[0].explanation}
                </p>
              </div>
              <p className="text-[11px] text-slate-400">
                {SAMPLE_WRITING_EVALUATION.isOfficialDisclaimer}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 11 & 12. Personalized Study Plan + AI Tutor Presentation */}
      <section className="py-16 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardContent className="p-6 space-y-4">
              <Badge tone="brand">Personalized Study Plan</Badge>
              <h3 className="text-2xl font-bold text-slate-900">
                Adaptive Daily Tasks Built Around Your Exam Date
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>Target Band Selector</span>
                  <span className="font-mono text-brand-700">Band {studyTargetBand.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={5.5}
                  max={9.0}
                  step={0.5}
                  value={studyTargetBand}
                  onChange={(e) => setStudyTargetBand(Number(e.target.value))}
                  aria-label="Target Band Score"
                  className="w-full accent-brand-600"
                />
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs text-slate-700">
                <p className="font-semibold text-slate-900">
                  Recommended Weekly Allocation for Band {studyTargetBand.toFixed(1)}:
                </p>
                <p>• Reading Question-Type Drills: {studyTargetBand >= 7.5 ? '4 sessions/wk' : '3 sessions/wk'}</p>
                <p>• Timed Writing Essays + AI Rewriter: {studyTargetBand >= 7.5 ? '4 tasks/wk' : '2 tasks/wk'}</p>
                <p>• Speaking Cue Card &amp; Listening Accuracy: 3 sessions/wk</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-brand-600" />
                <Badge tone="mint">24/7 AI IELTS Tutor (English &amp; বাংলা)</Badge>
              </div>
              <h3 className="text-2xl font-bold text-slate-900">
                Ask Grammar, Strategy &amp; Mistake Questions Anytime
              </h3>
              <div className="flex flex-wrap gap-2">
                {AI_TUTOR_SAMPLES.map((sample, idx) => (
                  <button
                    key={sample.prompt}
                    type="button"
                    onClick={() => setSelectedTutorIdx(idx)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium border text-left',
                      selectedTutorIdx === idx
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    )}
                  >
                    {sample.prompt}
                  </button>
                ))}
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
                <p className="text-slate-800 leading-relaxed">
                  <strong>English:</strong> {AI_TUTOR_SAMPLES[selectedTutorIdx].replyEn}
                </p>
                <p className="text-mint-800 leading-relaxed">
                  <strong>বাংলা:</strong> {AI_TUTOR_SAMPLES[selectedTutorIdx].replyBn}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 13 & 14 & 15. Grammar, Vocabulary, Library, Gamification */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center gap-2 text-brand-700">
                <GraduationCap className="h-5 w-5" />
                <h3 className="font-bold text-slate-900">Bilingual Grammar &amp; Vocabulary</h3>
              </div>
              <p className="text-xs text-slate-600">{SAMPLE_GRAMMAR_LESSONS[0].title}</p>
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
                <p className="font-semibold text-slate-900">{SAMPLE_VOCABULARY[0].word} {SAMPLE_VOCABULARY[0].phonetic}</p>
                <p className="text-slate-600">{SAMPLE_VOCABULARY[0].meaning}</p>
                <p className="text-mint-700">বাংলা: {SAMPLE_VOCABULARY[0].bengaliTranslation}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center gap-2 text-brand-700">
                <Library className="h-5 w-5" />
                <h3 className="font-bold text-slate-900">Curated Video &amp; Notes Library</h3>
              </div>
              <p className="text-xs text-slate-600">
                Structured video lessons across Reading, Listening, Writing, Speaking, Grammar, and
                exam strategy with lesson completion tracking.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {['Reading Strategies', 'Task 1 Formulas', 'Part 2 Cue Cards', 'Listening Traps'].map((tag) => (
                  <Badge key={tag} tone="neutral">{tag}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center gap-2 text-amber-600">
                <Trophy className="h-5 w-5" />
                <h3 className="font-bold text-slate-900">XP, Streaks &amp; Weekly Leagues</h3>
              </div>
              <p className="text-xs text-slate-600">
                Stay consistent with daily streaks, skill-mastery badges, and competitive weekly
                cohort leaderboards verified by the backend.
              </p>
              <div className="flex items-center gap-3 text-xs font-semibold">
                <span className="inline-flex items-center gap-1 text-amber-700"><Flame className="h-4 w-4" /> 9-Day Streak</span>
                <span className="inline-flex items-center gap-1 text-brand-700"><Award className="h-4 w-4" /> Sapphire League</span>
                <span className="inline-flex items-center gap-1 text-mint-700"><BarChart3 className="h-4 w-4" /> Band Analytics</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 16. Pricing & Subscription Plans */}
      <section id="pricing" className="py-16 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <Badge tone="brand">Transparent Prepaid Plans</Badge>
              <h2 className="text-3xl font-extrabold text-slate-900">
                Flexible Study Passes Without Surprise Auto-Renewals
              </h2>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 p-1 bg-slate-50 self-start">
              {(['BDT', 'USD'] as const).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => dispatch(setCurrency(cur))}
                  className={cn(
                    'px-3.5 py-1.5 rounded-lg text-xs font-semibold',
                    currency === cur ? 'bg-slate-900 text-white' : 'text-slate-600'
                  )}
                >
                  {cur === 'BDT' ? 'BDT (৳ Bangladesh)' : 'USD ($ Global)'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {SAMPLE_SUBSCRIPTION_PLANS.map((plan) => (
              <Card
                key={plan.id}
                className={cn(
                  'flex flex-col justify-between',
                  plan.isPopular && 'border-brand-500 ring-2 ring-brand-500/20'
                )}
              >
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-900">{plan.name}</h3>
                    {plan.isPopular && <Badge tone="brand">Most Popular</Badge>}
                  </div>
                  <p className="text-2xl font-extrabold font-mono text-slate-900">
                    {currency === 'BDT'
                      ? plan.priceBdt === 0
                        ? '৳0'
                        : `৳${plan.priceBdt.toLocaleString()}`
                      : plan.priceUsd === 0
                        ? '$0'
                        : `$${plan.priceUsd}`}
                    <span className="text-xs font-sans font-normal text-slate-500">
                      {' '}/ {plan.billingCycleDays} days
                    </span>
                  </p>
                  <p className="text-xs text-slate-600">{plan.description}</p>
                  <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 text-mint-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <div className="p-5 pt-0">
                  <Link to="/register">
                    <Button
                      variant={plan.isPopular ? 'primary' : 'outline'}
                      className="w-full"
                    >
                      {plan.priceUsd === 0 ? 'Start Free' : 'Choose Plan'}
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 17. Testimonials */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <Badge tone="mint">Student Success Stories</Badge>
            <h2 className="text-3xl font-extrabold text-slate-900">
              Trusted by Self-Learners &amp; Coaching Cohorts
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                name: 'Mahmudul Hasan · Dhaka',
                score: 'Overall 8.0 (L 8.5 / R 8.0 / W 7.5 / S 7.5)',
                quote:
                  'The Question-Type Drills exposed my Matching Headings errors immediately, and the side-by-side Essay Rewriter helped raise my Writing by 1.5 bands.',
              },
              {
                name: 'Sadia Afrin · Chattogram',
                score: 'Overall 7.5 (Academic)',
                quote:
                  'Practicing in the computer-delivered split-screen interface made actual test day completely stress-free.',
              },
              {
                name: 'Rashed Karim · Sylhet',
                score: 'Overall 7.5 (General Training)',
                quote:
                  'Having both Bengali grammar notes and structured GT letter prompts in one place saved me hours every week.',
              },
            ].map((item) => (
              <Card key={item.name}>
                <CardContent className="p-5 space-y-3">
                  <Badge tone="brand">{item.score}</Badge>
                  <p className="text-sm text-slate-700 leading-relaxed">“{item.quote}”</p>
                  <p className="text-xs font-bold text-slate-900">{item.name}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 18. FAQ */}
      <section id="faq" className="py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="text-center space-y-2">
            <Badge tone="neutral">FAQ</Badge>
            <h2 className="text-3xl font-extrabold text-slate-900">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-slate-900"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={cn('h-4 w-4 text-slate-400 transition-transform', isOpen && 'rotate-180')}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
