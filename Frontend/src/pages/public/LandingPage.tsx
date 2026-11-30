import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileCheck2,
  GraduationCap,
  Layers,
  Play,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks/redux';
import { setCurrency } from '@/app/store/uiSlice';
import { Button } from '@/components/common';
import { HeroExamWorkbench } from '@/components/landing/HeroExamWorkbench';
import { ModuleExplorer } from '@/components/landing/ModuleExplorer';
import { BandTrajectoryCard } from '@/components/landing/LandingVisualBento';
import {
  SAMPLE_GRAMMAR_LESSONS,
  SAMPLE_SUBSCRIPTION_PLANS,
  SAMPLE_VOCABULARY,
  SAMPLE_WRITING_EVALUATION,
  SAMPLE_WRITING_REWRITE,
} from '@/fixtures/publicDemoData';
import { cn } from '@/utils/format';

const FAQ_ITEMS = [
  {
    q: 'How closely does Exam Mode replicate computer-delivered IELTS?',
    a: 'Exam Mode mirrors official computer-delivered testing with a split-screen passage and question pane, synchronized countdown timer, text highlighting, candidate scratchpad, review flags, and strict single-play Listening audio rules.',
  },
  {
    q: 'Are AI Writing and Speaking band estimates official IELTS scores?',
    a: 'No. Our AI evaluation provides illustrative band estimates aligned with the four Cambridge IELTS marking descriptors to help you diagnose weaknesses quickly. Only official IELTS test centres issue certified scores.',
  },
  {
    q: 'Can I switch between Academic and General Training?',
    a: 'Yes. Both Academic and General Training tracks are supported across Reading, Writing Task 1 (Charts/Processes vs Formal & Semi-Formal Letters), Full Mock Tests, and Study Plans.',
  },
  {
    q: 'How do Bangladesh BDT prepaid passes and international USD plans work?',
    a: 'Prepaid BDT passes run for a fixed 30, 90, or 180 day term without surprise auto-renewal charges. Once payment gateways are enabled, checkout supports local BDT and international card currencies seamlessly.',
  },
];

const AI_TUTOR_SAMPLES = [
  {
    prompt: 'Why does NOT GIVEN differ from FALSE in Reading?',
    replyEn:
      'FALSE means the passage directly contradicts the statement (e.g., passage says "lost 30% efficiency", statement says "maintained full efficiency"). NOT GIVEN means that exact claim is neither confirmed nor denied.',
    replyBn:
      'FALSE মানে প্যাসেজের তথ্যের সাথে বিবৃতিটি সরাসরি সাংঘর্ষিক। আর NOT GIVEN মানে বিবৃতির তথ্যটি প্যাসেজে একেবারেই উল্লেখ নেই।',
  },
  {
    prompt: 'How do I raise Writing Task 2 Cohesion from 6.0 to 7.5?',
    replyEn:
      'Anchor every body paragraph around one central argument with a clear topic sentence, then link ideas using noun references ("this shift", "such subsidies") instead of repeating "Moreover" mechanically.',
    replyBn:
      'প্রতিটি বডি প্যারাগ্রাফে একটি মূল যুক্তি রাখুন এবং শুরুতে স্পষ্ট Topic Sentence লিখুন। অতিরিক্ত "Moreover/Furthermore" না বসিয়ে Pronoun ও Reference ব্যবহার করুন।',
  },
];

const CAPABILITY_STRIP = [
  {
    icon: FileCheck2,
    title: 'CBT Mock Engine',
    detail: 'Timed 4-section simulations with review flags & auto-scoring',
  },
  {
    icon: Layers,
    title: 'All 18 Formats',
    detail: 'Matching Headings, TFNG, YNNG, Flowcharts & Map Labelling',
  },
  {
    icon: Sparkles,
    title: '4-Criterion Rubrics',
    detail: 'Line-by-line Writing essays, rewrites & Speaking cue coaching',
  },
  {
    icon: ShieldCheck,
    title: 'EN + বাংলা Coaching',
    detail: 'Bilingual grammar guides, glossaries & dynamic Admin CMS',
  },
];

const TESTIMONIALS = [
  {
    initials: 'MH',
    name: 'Mahmudul Hasan · Dhaka',
    score: 'Overall 8.0',
    breakdown: 'L 8.5 · R 8.0 · W 7.5 · S 7.5',
    quote:
      'Isolating Matching Headings drills exposed my reading distractors quickly, and the side-by-side Essay Rewriter lifted my Task 2 lexical score cleanly.',
  },
  {
    initials: 'SA',
    name: 'Sadia Afrin · Chattogram',
    score: 'Overall 7.5',
    breakdown: 'Academic Track · L 8.0 · R 7.5',
    quote:
      'Practicing inside the computer-delivered split screen with passage highlights made test-day navigation feel completely natural.',
  },
  {
    initials: 'RK',
    name: 'Rashed Karim · Sylhet',
    score: 'Overall 7.5',
    breakdown: 'General Training · W 7.5 · S 7.5',
    quote:
      'Having bilingual Bengali grammar notes alongside annotated GT formal letter models in one focused platform saved hours every week.',
  },
];

export function LandingPage() {
  const dispatch = useAppDispatch();
  const currency = useAppSelector((state) => state.ui.currency);
  const [modeTab, setModeTab] = useState<'PRACTICE' | 'EXAM'>('PRACTICE');
  const [trackTab, setTrackTab] = useState<'ACADEMIC' | 'GENERAL'>('ACADEMIC');
  const [studyTargetBand, setStudyTargetBand] = useState(7.5);
  const [selectedTutorIdx, setSelectedTutorIdx] = useState(0);
  const [vocabFlipped, setVocabFlipped] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="bg-white text-slate-900 overflow-x-hidden">
      {/* 1. Flagship Atmospheric Hero + Interactive CBT Workbench */}
      <section className="relative bg-white hero-studio-glow border-b border-slate-200/80">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-editorial-dots opacity-70 pointer-events-none"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-200/90 bg-white/90 px-3.5 py-1.5 shadow-soft">
              <span className="h-2 w-2 rounded-full bg-mint-600 animate-pulse" />
              <span className="text-xs font-semibold text-slate-700">
                2026 Computer-Delivered Suite · Academic &amp; General Training
              </span>
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-[-0.035em] text-slate-950 leading-[1.06]">
                Reach IELTS{' '}
                <span className="relative inline-block text-brand-600">
                  Band 8.0+
                  <svg
                    viewBox="0 0 180 12"
                    fill="none"
                    aria-hidden="true"
                    className="absolute -bottom-1.5 left-0 w-full h-3 text-mint-500/80"
                  >
                    <path
                      d="M3 8.5C46 2.5 130 2.5 177 8.5"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>{' '}
                with Real Exam Simulation.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Master Reading, Listening, Writing, and Speaking inside an authentic CBT workspace—complete
                with all 18 question drills, <span className="text-slate-900 font-semibold">EN + বাংলা</span> notes,
                and rubric-aligned AI diagnostics.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link to="/register">
                <Button
                  size="lg"
                  variant="primary"
                  className="rounded-xl px-6 h-12 text-[15px] shadow-[0_12px_28px_-8px_rgba(37,99,235,0.45)]"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Start Free Practice
                </Button>
              </Link>
              <Link to="/demo">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-xl px-5 h-12 text-[15px] bg-white hover:bg-slate-50 border-slate-300"
                  leftIcon={<Play className="h-3.5 w-3.5 text-brand-600 fill-brand-600" />}
                >
                  Explore Demo Tests
                </Button>
              </Link>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-mint-600" /> Free demos without card
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-mint-600" /> Instant Band &amp; Explanation Reveal
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-mint-600" /> BDT &amp; USD Prepaid Passes
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroExamWorkbench />
          </div>
        </div>

        {/* Integrated Crisp Capability Strip at Base of Hero */}
        <div className="relative bg-white/85 backdrop-blur-md border-t border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CAPABILITY_STRIP.map((cap) => {
              const Icon = cap.icon;
              return (
                <div key={cap.title} className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-950">{cap.title}</p>
                    <p className="text-[11px] text-slate-600 leading-snug mt-0.5">{cap.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Interactive Four-Module Workspace Showcase */}
      <section id="modules" className="py-20 lg:py-24 bg-slate-50/60 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-brand-700 font-semibold">
                Four Core Skill Studios
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
                Inspect Every Interface Before Creating an Account
              </h2>
            </div>
            <Link to="/demo">
              <Button
                variant="outline"
                className="bg-white rounded-xl"
                rightIcon={<ArrowUpRight className="h-4 w-4" />}
              >
                Open Full Demo Hub
              </Button>
            </Link>
          </div>

          <ModuleExplorer />
        </div>
      </section>

      {/* 3. Asymmetric Controls Split: Practice vs Exam Mode + Academic vs GT */}
      <section className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-7">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-brand-700 font-semibold">
                  Adaptive Exam Engine
                </p>
                <h3 className="text-2xl font-extrabold text-slate-950 mt-0.5">
                  Practice Mode vs Exam Mode
                </h3>
              </div>

              <div className="inline-flex rounded-xl border border-slate-200 p-1 bg-white shadow-xs">
                {(['PRACTICE', 'EXAM'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setModeTab(tab)}
                    className={cn(
                      'px-4 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all',
                      modeTab === tab
                        ? 'bg-brand-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {modeTab === 'PRACTICE' ? (
              <div className="grid grid-cols-1 gap-3 bg-white rounded-xl border border-slate-200 p-5 text-sm text-slate-700">
                <p className="flex gap-2.5 items-start">
                  <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" />
                  Untimed or flexible pacing with pause, highlights &amp; draft autosave across sessions.
                </p>
                <p className="flex gap-2.5 items-start">
                  <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" />
                  Interactive vocabulary glossary (English &amp; বাংলা) inside Reading passages.
                </p>
                <p className="flex gap-2.5 items-start">
                  <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" />
                  Replayable Listening audio with speed controls and transcript study.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 bg-white rounded-xl border border-red-200 p-5 text-sm text-slate-700">
                <p className="flex gap-2.5 items-start">
                  <Clock className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                  Strict exam countdown timer with automatic section submission.
                </p>
                <p className="flex gap-2.5 items-start">
                  <Clock className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                  Single-play audio restriction and locked transcripts during active exam.
                </p>
                <p className="flex gap-2.5 items-start">
                  <Clock className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                  Answers &amp; explanations stay hidden until full submission completes.
                </p>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Backed by PostgreSQL attempt locking &amp; server expiry</span>
              <Link to="/demo/reading" className="font-semibold text-brand-700 hover:underline">
                Try Split-Screen Reading →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-soft flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xl font-extrabold text-slate-950">Academic vs GT Track</h3>
                <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
                  {(['ACADEMIC', 'GENERAL'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setTrackTab(tab)}
                      className={cn(
                        'px-3 py-1 rounded-md text-xs font-semibold transition-all',
                        trackTab === tab ? 'bg-slate-950 text-white' : 'text-slate-600'
                      )}
                    >
                      {tab === 'ACADEMIC' ? 'Academic' : 'General Training'}
                    </button>
                  ))}
                </div>
              </div>

              {trackTab === 'ACADEMIC' ? (
                <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
                  <p>
                    Designed for university admissions and global licensure. Pairs analytical
                    passages with Writing Task 1 bar charts, trends, and process diagrams plus Task
                    2 essays.
                  </p>
                  <div className="rounded-xl bg-brand-50/60 border border-brand-100 p-3 text-xs text-brand-900 font-medium">
                    Included: Full Academic Mock #01 · Archive 2025 · 15 Reading Drill Types
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
                  <p>
                    Engineered for skilled migration &amp; work visas. Features everyday handbooks,
                    notices, and schedules alongside Formal, Semi-formal, and Informal Task 1
                    letters.
                  </p>
                  <div className="rounded-xl bg-mint-50 border border-mint-100 p-3 text-xs text-mint-900 font-medium">
                    Included: Hybrid Workplace Handbook · Tool Library Archive · Letter Models
                  </div>
                </div>
              )}
            </div>

            <Link to="/demo/mock-test">
              <Button variant="outline" className="w-full rounded-xl" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                Preview Multi-Section Mock Exam
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Deep Oxford Dark AI Diagnostics & Essay Rewriter Showcase */}
      <section className="relative py-20 lg:py-24 bg-[#080F1E] text-white overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 bg-editorial-grid-dark opacity-90" />
        <div
          aria-hidden="true"
          className="absolute -top-24 right-0 h-80 w-80 rounded-full bg-brand-600/20 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 -left-16 h-72 w-72 rounded-full bg-mint-500/15 blur-3xl pointer-events-none"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-500/10 border border-mint-400/30 px-3 py-1 text-xs font-mono font-semibold text-mint-300">
              <Sparkles className="h-3.5 w-3.5" /> AI Writing &amp; Speaking Lab
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.1]">
              Precision Essay Scoring &amp; Side-by-Side Upgrades in Seconds
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Submit Writing Task 1/2 essays or Speaking cue cards to examine detailed 4-criterion
              estimates, targeted grammar fixes, and Band 8.5 vocabulary rewrites.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/demo/writing">
                <Button variant="mint" className="rounded-xl px-5 h-11">
                  Try Writing &amp; Rewriter Demo
                </Button>
              </Link>
              <Link to="/demo/speaking">
                <Button
                  variant="outline"
                  className="bg-white/5 text-white border-white/15 hover:bg-white/10 rounded-xl h-11"
                >
                  Try Speaking Studio
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-6 space-y-6 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    Cambridge 4-Criterion Breakdown
                  </p>
                  <p className="text-sm font-bold text-white mt-0.5">
                    Diagnostic Report &amp; Sentence Diff
                  </p>
                </div>
                <span className="font-mono text-base font-bold text-mint-300 bg-mint-500/15 border border-mint-400/30 px-3 py-1 rounded-lg">
                  {SAMPLE_WRITING_REWRITE.originalEstimatedBand.toFixed(1)} →{' '}
                  {SAMPLE_WRITING_REWRITE.rewrittenEstimatedBand.toFixed(1)}
                </span>
              </div>

              {/* Criterion Precision Bars */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {SAMPLE_WRITING_EVALUATION.criteria.map((c) => (
                  <div
                    key={c.criterion}
                    className="rounded-xl bg-slate-950/60 border border-white/10 p-3.5 space-y-2"
                  >
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300 font-medium truncate">{c.label}</span>
                      <span className="font-mono font-bold text-mint-300">{c.band.toFixed(1)}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-500 to-mint-400"
                        style={{ width: `${(c.band / 9) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Side-by-Side Correction Callout */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-rose-950/40 border border-rose-500/30 p-3.5 space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-rose-300 font-semibold">
                    Grammar Slip Detected
                  </span>
                  <p className="text-slate-300 line-through leading-relaxed">
                    {SAMPLE_WRITING_EVALUATION.grammarMistakes[0].original}
                  </p>
                </div>
                <div className="rounded-xl bg-mint-950/40 border border-mint-500/30 p-3.5 space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-mint-300 font-semibold">
                    Band 8 Correction
                  </span>
                  <p className="text-mint-200 font-medium leading-relaxed">
                    ✓ {SAMPLE_WRITING_EVALUATION.grammarMistakes[0].correction}
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-slate-400">
                {SAMPLE_WRITING_EVALUATION.isOfficialDisclaimer}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Flagship Learning Ecosystem Bento Grid */}
      <section id="features" className="py-20 lg:py-24 bg-slate-50/70 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-brand-700 font-semibold">
              Connected Learning System
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
              Analytics, Roadmaps, Bilingual Tutor &amp; Lexical Mastery
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Trajectory Curve Card */}
            <div className="lg:col-span-5 flex flex-col">
              <BandTrajectoryCard />
            </div>

            {/* Study Plan & Bilingual AI Tutor Column */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {/* Target Band Planner */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-brand-600" />
                    <h3 className="text-base font-extrabold text-slate-950">
                      Target Band Study Planner
                    </h3>
                  </div>
                  <span className="font-mono text-sm font-extrabold text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-lg">
                    Goal: Band {studyTargetBand.toFixed(1)}
                  </span>
                </div>

                <input
                  type="range"
                  min={5.5}
                  max={9.0}
                  step={0.5}
                  value={studyTargetBand}
                  onChange={(e) => setStudyTargetBand(Number(e.target.value))}
                  aria-label="Target Band Score"
                  className="w-full accent-brand-600 cursor-pointer"
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
                    <p className="text-slate-500">Reading Drills</p>
                    <p className="font-mono font-bold text-slate-950 mt-0.5">
                      {studyTargetBand >= 7.5 ? '4 sessions/wk' : '3 sessions/wk'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
                    <p className="text-slate-500">Timed Essays</p>
                    <p className="font-mono font-bold text-slate-950 mt-0.5">
                      {studyTargetBand >= 7.5 ? '4 tasks/wk' : '2 tasks/wk'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
                    <p className="text-slate-500">Speaking &amp; Listening</p>
                    <p className="font-mono font-bold text-slate-950 mt-0.5">3 sessions/wk</p>
                  </div>
                </div>
              </div>

              {/* Bilingual Tutor + Flashcard Split */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 flex-1">
                <div className="md:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-950">
                      <Bot className="h-4 w-4 text-mint-600" /> EN + বাংলা AI Tutor
                    </span>
                    <span className="text-[10px] font-mono text-mint-700 bg-mint-50 px-2 py-0.5 rounded-full font-semibold">
                      24/7 Coach
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {AI_TUTOR_SAMPLES.map((sample, idx) => (
                      <button
                        key={sample.prompt}
                        type="button"
                        onClick={() => setSelectedTutorIdx(idx)}
                        className={cn(
                          'px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-all text-left',
                          selectedTutorIdx === idx
                            ? 'bg-slate-950 text-white border-slate-950'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                        )}
                      >
                        {sample.prompt}
                      </button>
                    ))}
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs space-y-2">
                    <p className="text-slate-800 leading-relaxed">
                      <strong>EN:</strong> {AI_TUTOR_SAMPLES[selectedTutorIdx].replyEn}
                    </p>
                    <p className="text-mint-800 leading-relaxed border-t border-slate-200/70 pt-2">
                      <strong>বাংলা:</strong> {AI_TUTOR_SAMPLES[selectedTutorIdx].replyBn}
                    </p>
                  </div>
                </div>

                {/* Flip Vocabulary Card */}
                <div className="md:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-950">
                      <GraduationCap className="h-4 w-4 text-brand-600" /> Vocabulary
                    </span>
                    <button
                      type="button"
                      onClick={() => setVocabFlipped((v) => !v)}
                      className="text-[11px] font-mono font-semibold text-brand-700 hover:underline"
                    >
                      {vocabFlipped ? 'Word' : 'Flip Card'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setVocabFlipped((v) => !v)}
                    className="flex-1 w-full text-left rounded-xl bg-gradient-to-br from-brand-50/70 to-mint-50/50 border border-brand-200/70 p-4 flex flex-col justify-between gap-2 hover:border-brand-300 transition-colors"
                  >
                    {vocabFlipped ? (
                      <div className="space-y-1.5 text-xs">
                        <p className="font-semibold text-slate-900">
                          {SAMPLE_VOCABULARY[0].meaning}
                        </p>
                        <p className="text-mint-800 font-medium">
                          বাংলা: {SAMPLE_VOCABULARY[0].bengaliTranslation}
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-lg font-extrabold text-slate-950">
                            {SAMPLE_VOCABULARY[0].word}
                          </p>
                          <p className="font-mono text-[11px] text-slate-500">
                            {SAMPLE_VOCABULARY[0].phonetic}
                          </p>
                        </div>
                        <Volume2 className="h-4 w-4 text-brand-600 shrink-0 mt-1" />
                      </div>
                    )}
                    <p className="text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-200/60 truncate">
                      Grammar: {SAMPLE_GRAMMAR_LESSONS[0].title}
                    </p>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Transparent Prepaid Study Passes (BDT / USD) */}
      <section id="pricing" className="py-20 lg:py-24 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-brand-700 font-semibold">
                Flexible Study Passes
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
                Prepaid Plans Without Auto-Debit Surprises
              </h2>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 p-1 bg-slate-50 self-start">
              {(['BDT', 'USD'] as const).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => dispatch(setCurrency(cur))}
                  className={cn(
                    'px-4 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all',
                    currency === cur
                      ? 'bg-slate-950 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  )}
                >
                  {cur === 'BDT' ? 'BDT (৳ Bangladesh)' : 'USD ($ Global)'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {SAMPLE_SUBSCRIPTION_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={cn(
                  'rounded-2xl border p-6 flex flex-col justify-between transition-all relative',
                  plan.isPopular
                    ? 'bg-white border-brand-600 ring-2 ring-brand-600/15 shadow-[0_24px_48px_-16px_rgba(37,99,235,0.22)]'
                    : 'bg-slate-50/50 border-slate-200 hover:bg-white hover:shadow-card'
                )}
              >
                {plan.isPopular && (
                  <span className="absolute -top-3 left-6 rounded-full bg-brand-600 text-white px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider shadow-sm">
                    Most Popular
                  </span>
                )}

                <div className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-base font-extrabold text-slate-950">{plan.name}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed min-h-[34px]">
                      {plan.description}
                    </p>
                  </div>

                  <div className="pt-1">
                    <span className="text-3xl font-extrabold font-mono text-slate-950 tracking-tight">
                      {currency === 'BDT'
                        ? plan.priceBdt === 0
                          ? '৳0'
                          : `৳${plan.priceBdt.toLocaleString()}`
                        : plan.priceUsd === 0
                          ? '$0'
                          : `$${plan.priceUsd}`}
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      {' '}
                      / {plan.billingCycleDays}d
                    </span>
                  </div>

                  <ul className="space-y-2.5 text-xs text-slate-700 pt-4 border-t border-slate-200/80">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 text-mint-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6">
                  <Link to="/register">
                    <Button
                      variant={plan.isPopular ? 'primary' : 'outline'}
                      className={cn('w-full rounded-xl', !plan.isPopular && 'bg-white')}
                    >
                      {plan.priceUsd === 0 ? 'Start Free' : 'Choose Plan'}
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Candidate Outcomes */}
      <section className="py-20 bg-slate-50/60 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-brand-700 font-semibold">
              Student Stories
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-950">
              Trusted by Self-Learners &amp; Coaching Cohorts
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.name}
                className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-5 shadow-soft"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-full bg-brand-50 border border-brand-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-brand-700">
                    {item.score}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">{item.breakdown}</span>
                </div>

                <blockquote className="font-serif italic text-[15px] text-slate-800 leading-relaxed">
                  “{item.quote}”
                </blockquote>

                <figcaption className="flex items-center gap-3 pt-3 border-t border-slate-100">
                  <div className="h-9 w-9 rounded-full bg-slate-950 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    {item.initials}
                  </div>
                  <span className="text-xs font-bold text-slate-950">{item.name}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Two-Column FAQ + High-Contrast Closing Conversion Band */}
      <section id="faq" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-brand-700 font-semibold">
                FAQ
              </p>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950">
                Common Questions
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Explore interactive demos or create your student profile to start saving test
                telemetry immediately.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-slate-200 border-y border-slate-200">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full py-5 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-slate-950 hover:text-brand-700 transition-colors"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={cn(
                          'h-4 w-4 text-slate-400 shrink-0 transition-transform',
                          isOpen && 'rotate-180 text-brand-600'
                        )}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-5 text-sm text-slate-600 leading-relaxed max-w-2xl">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* High-Contrast Indigo/Oxford Final Callout Card */}
          <div className="relative rounded-3xl bg-gradient-to-br from-[#0B1324] via-brand-900 to-[#0B1324] text-white p-8 sm:p-12 overflow-hidden shadow-2xl">
            <div aria-hidden="true" className="absolute inset-0 bg-editorial-grid-dark opacity-70" />
            <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-2.5 max-w-xl">
                <p className="font-mono text-xs uppercase tracking-widest text-mint-300 font-semibold">
                  Begin Today · Free Account
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Benchmark Your Real IELTS Score Across All Four Skills
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Launch a full computer-delivered mock test, inspect all 18 question drills, or
                  compare your essays against annotated Band 8.5 model scripts.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link to="/register">
                  <Button size="lg" variant="mint" className="rounded-xl px-6 h-12 font-semibold">
                    Create Free Account
                  </Button>
                </Link>
                <Link to="/demo/reading">
                  <Button
                    size="lg"
                    variant="outline"
                    className="rounded-xl px-5 h-12 bg-white/10 text-white border-white/20 hover:bg-white/20"
                  >
                    Try Reading Demo
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
