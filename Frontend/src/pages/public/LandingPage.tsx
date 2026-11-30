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
    a: 'Prepaid BDT passes (designed for bKash, Nagad & local card gateways once activated) run for a fixed 30, 90, or 180 day term without surprise auto-renewal charges.',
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

const PLATFORM_PILLARS = [
  {
    icon: FileCheck2,
    metric: '18 Question Types',
    title: 'True Computer-Delivered Simulation',
    detail: 'Timed 4-section mocks, split-pane highlighters, notepad & server-enforced exam mode.',
  },
  {
    icon: Sparkles,
    metric: '4 Official Criteria',
    title: 'Criterion-Level AI Grading',
    detail: 'Detailed Writing Task 1/2 essays, inline sentence diffs & Speaking Part 1–3 feedback.',
  },
  {
    icon: Layers,
    metric: 'EN + বাংলা',
    title: 'Bilingual Study Suite',
    detail: 'Grammar lessons, high-band vocabulary flashcards & 24/7 AI Tutor in English and Bengali.',
  },
  {
    icon: ShieldCheck,
    metric: 'BDT & USD Prepaid',
    title: 'Local Payments & Full CMS',
    detail: 'bKash / Nagad / Card pass support alongside a dynamic role-protected Admin question CMS.',
  },
];

const TESTIMONIALS = [
  {
    initials: 'MH',
    name: 'Mahmudul Hasan · Dhaka',
    score: 'Band 8.0 Overall',
    breakdown: 'L 8.5 · R 8.0 · W 7.5 · S 7.5',
    quote:
      'Isolating Matching Headings drills exposed my reading distractors quickly, and the side-by-side Essay Rewriter lifted my Task 2 lexical score cleanly.',
  },
  {
    initials: 'SA',
    name: 'Sadia Afrin · Chattogram',
    score: 'Band 7.5 Academic',
    breakdown: 'L 8.0 · R 7.5 · W 7.0 · S 7.5',
    quote:
      'Practicing inside the computer-delivered split screen with passage highlights made test-day navigation feel completely natural.',
  },
  {
    initials: 'RK',
    name: 'Rashed Karim · Sylhet',
    score: 'Band 7.5 General Training',
    breakdown: 'L 8.0 · R 7.5 · W 7.5 · S 7.0',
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
      {/* 1. Centered Flagship Hero + Panoramic Interactive Console */}
      <section className="relative bg-gradient-to-b from-[#F4F7FF] via-white to-white pt-14 pb-20 lg:pt-20 lg:pb-28 border-b border-slate-200/70">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-editorial-dots opacity-60 pointer-events-none"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Centered Authoritative Headline Block */}
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 shadow-soft ring-1 ring-slate-900/[0.08]">
              <span className="h-2 w-2 rounded-full bg-mint-600 animate-pulse" />
              <span className="text-xs font-semibold text-slate-700">
                2026 Computer-Delivered IELTS Suite · Academic &amp; General Training
              </span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-[-0.04em] text-slate-950 leading-[1.03]">
              Score <span className="text-brand-600">Band 8.0+</span> with Real Exam Simulation &amp;{' '}
              <span className="font-serif italic font-semibold text-slate-800">
                AI Precision.
              </span>
            </h1>

            <p className="text-base sm:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto">
              Practice inside a true split-screen CBT exam room across all 18 Reading &amp; Listening
              formats, sharpen essays with 4-criterion AI diagnostics, and master weak areas with{' '}
              <span className="text-slate-900 font-semibold">EN + বাংলা</span> coaching.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-1">
              <Link to="/register">
                <Button
                  size="lg"
                  variant="primary"
                  className="rounded-full px-7 h-12 text-[15px] shadow-[0_14px_30px_-8px_rgba(37,99,235,0.48)]"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Start Free Practice
                </Button>
              </Link>
              <Link to="/demo">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full px-6 h-12 text-[15px] bg-white hover:bg-slate-50 border-slate-300 shadow-soft"
                  leftIcon={<Play className="h-3.5 w-3.5 text-brand-600 fill-brand-600" />}
                >
                  Explore Demo Tests
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-xs font-medium text-slate-500 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-mint-600" /> Try live sample exams with zero
                signup
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-mint-600" /> Built for bKash, Nagad &amp; USD
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-mint-600" /> Zero forced auto-renewal
              </span>
            </div>
          </div>

          {/* Full-Bleed Panoramic Product Showcase Console */}
          <HeroExamWorkbench />
        </div>
      </section>

      {/* 2. Seamless Architectural Proof Strip (Zero Card Borders) */}
      <section className="bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80">
          {PLATFORM_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="py-8 sm:px-6 first:pl-0 last:pr-0 space-y-2">
                <div className="flex items-center gap-2 text-brand-700 font-mono text-xs font-bold uppercase tracking-wider">
                  <Icon className="h-4 w-4" />
                  <span>{item.metric}</span>
                </div>
                <h2 className="text-sm font-extrabold text-slate-950">{item.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Interactive Four-Module Explorer */}
      <section id="modules" className="py-24 bg-[#F8FAFC] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2.5">
              <span className="text-xs font-mono font-semibold uppercase tracking-widest text-brand-700">
                Core IELTS Modules
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] text-slate-950">
                Every Skill Workspace Built to Exam Standard
              </h2>
            </div>
            <Link to="/demo">
              <Button
                variant="outline"
                className="bg-white rounded-full px-5"
                rightIcon={<ArrowUpRight className="h-4 w-4" />}
              >
                Open Public Demo Hub
              </Button>
            </Link>
          </div>

          <ModuleExplorer />
        </div>
      </section>

      {/* 4. Practice Mode vs Exam Mode & Track Comparison */}
      <section className="py-24 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 rounded-2xl bg-[#F8FAFC] p-7 sm:p-9 ring-1 ring-slate-900/[0.05] flex flex-col justify-between gap-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-brand-700">
                  Engine Rules
                </span>
                <h3 className="text-2xl font-extrabold text-slate-950 mt-0.5">
                  Practice Mode vs Exam Mode
                </h3>
              </div>

              <div className="inline-flex rounded-full p-1 bg-white shadow-soft ring-1 ring-slate-900/[0.06]">
                {(['PRACTICE', 'EXAM'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setModeTab(tab)}
                    className={cn(
                      'px-4 py-1.5 rounded-full text-xs font-mono font-semibold transition-all',
                      modeTab === tab
                        ? 'bg-slate-950 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {modeTab === 'PRACTICE' ? (
              <div className="space-y-3.5 bg-white rounded-xl p-6 shadow-soft text-sm text-slate-700">
                <p className="flex gap-3 items-start">
                  <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" />
                  Untimed or flexible pacing with pause, highlighting &amp; autosave across sessions.
                </p>
                <p className="flex gap-3 items-start">
                  <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" />
                  Interactive vocabulary glossary (English &amp; বাংলা) inside Reading passages.
                </p>
                <p className="flex gap-3 items-start">
                  <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" />
                  Replayable Listening audio with playback speed controls and full study transcripts.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5 bg-white rounded-xl p-6 shadow-soft ring-1 ring-red-500/15 text-sm text-slate-700">
                <p className="flex gap-3 items-start">
                  <Clock className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                  Strict exam countdown timer with automatic section submission.
                </p>
                <p className="flex gap-3 items-start">
                  <Clock className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                  Single-play audio restriction and locked transcripts during active exam.
                </p>
                <p className="flex gap-3 items-start">
                  <Clock className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                  Answers &amp; explanations stay hidden until full submission completes.
                </p>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Server-validated attempt timing &amp; answer-key isolation</span>
              <Link to="/demo/reading" className="font-semibold text-brand-700 hover:underline">
                Try Reading Simulator →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-white p-7 sm:p-9 shadow-[0_2px_24px_-6px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.06] flex flex-col justify-between gap-7">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xl font-extrabold text-slate-950">Academic vs GT Track</h3>
                <div className="inline-flex rounded-full p-1 bg-slate-100">
                  {(['ACADEMIC', 'GENERAL'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setTrackTab(tab)}
                      className={cn(
                        'px-3 py-1 rounded-full text-xs font-semibold transition-all',
                        trackTab === tab ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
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
                    Engineered for university degrees and medical/professional registration. Pairs
                    dense academic passages with Writing Task 1 charts, maps &amp; process diagrams.
                  </p>
                  <p className="rounded-xl bg-brand-50/70 px-4 py-3 text-xs font-medium text-brand-900">
                    Includes: Full Academic Mock #01 · Archive 2025 · 15 Reading Drill Types
                  </p>
                </div>
              ) : (
                <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
                  <p>
                    Built for migration and international career visas. Features realistic workplace
                    safety handbooks and schedules plus Formal &amp; Semi-formal Task 1 letters.
                  </p>
                  <p className="rounded-xl bg-mint-50 px-4 py-3 text-xs font-medium text-mint-900">
                    Includes: Workplace Handbook GT · Tool Library Archive · Letter Models
                  </p>
                </div>
              )}
            </div>

            <Link to="/demo/mock-test">
              <Button
                variant="outline"
                className="w-full rounded-full"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                Preview Full Mock Interface
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Deep Obsidian AI Writing & Essay Rewriter Studio */}
      <section className="relative py-24 lg:py-28 bg-[#070B14] text-white overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 bg-editorial-grid-dark opacity-90" />
        <div
          aria-hidden="true"
          className="absolute -top-32 right-0 h-96 w-96 rounded-full bg-brand-600/20 blur-3xl pointer-events-none"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-mint-300">
              <Sparkles className="h-3.5 w-3.5" /> AI Writing &amp; Speaking Lab
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] leading-[1.08]">
              Pinpoint Every Grammar Slip &amp; Upgrade Essays to Band 8.5
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Submit Writing Task 1 or Task 2 drafts and receive criterion scores aligned to official
              Cambridge descriptors, inline sentence rewrites, and targeted vocabulary replacements.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/demo/writing">
                <Button variant="mint" className="rounded-full px-6 h-11 font-semibold">
                  Try Writing &amp; Rewriter Demo
                </Button>
              </Link>
              <Link to="/demo/speaking">
                <Button
                  variant="outline"
                  className="bg-white/5 text-white border-white/15 hover:bg-white/10 rounded-full px-5 h-11"
                >
                  Try Speaking Studio
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-white/[0.04] backdrop-blur-xl ring-1 ring-white/10 p-6 sm:p-8 space-y-6 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Annotated Criterion Evaluation
                </span>
                <span className="font-mono text-sm font-bold text-mint-300 bg-mint-500/15 px-3 py-1 rounded-full">
                  Band {SAMPLE_WRITING_REWRITE.originalEstimatedBand.toFixed(1)} →{' '}
                  {SAMPLE_WRITING_REWRITE.rewrittenEstimatedBand.toFixed(1)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SAMPLE_WRITING_EVALUATION.criteria.map((c) => (
                  <div key={c.criterion} className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300 font-medium">{c.label}</span>
                      <span className="font-mono font-bold text-white">{c.band.toFixed(1)}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-500 to-mint-400"
                        style={{ width: `${(c.band / 9) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-black/35 p-4 text-xs sm:text-sm leading-relaxed space-y-2">
                <p className="text-rose-300 line-through">
                  {SAMPLE_WRITING_EVALUATION.grammarMistakes[0].original}
                </p>
                <p className="text-mint-300 font-medium">
                  ✓ {SAMPLE_WRITING_EVALUATION.grammarMistakes[0].correction}
                </p>
              </div>

              <p className="text-[11px] text-slate-400">
                {SAMPLE_WRITING_EVALUATION.isOfficialDisclaimer}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Connected Study System (Trajectory, Planner, EN + বাংলা Tutor, Flashcard) */}
      <section id="features" className="py-24 bg-[#F8FAFC] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2.5">
            <span className="text-xs font-mono font-semibold uppercase tracking-widest text-brand-700">
              Complete Learning Suite
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] text-slate-950">
              Diagnostics, Study Roadmaps, Bilingual Tutor &amp; Vocabulary
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
            <div className="lg:col-span-5">
              <BandTrajectoryCard />
            </div>

            <div className="lg:col-span-7 flex flex-col gap-7">
              {/* Target Band Planner */}
              <div className="rounded-2xl bg-white p-7 shadow-[0_2px_24px_-6px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.05] space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-brand-600" />
                    <h3 className="text-base font-extrabold text-slate-950">
                      Personalized Target Study Plan
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-extrabold text-brand-700 bg-brand-50 px-3 py-1 rounded-full">
                    Target Band {studyTargetBand.toFixed(1)}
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
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <p className="text-slate-500">Reading Drills</p>
                    <p className="font-mono font-bold text-slate-950 mt-1">
                      {studyTargetBand >= 7.5 ? '4 sessions / wk' : '3 sessions / wk'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <p className="text-slate-500">Timed Essays</p>
                    <p className="font-mono font-bold text-slate-950 mt-1">
                      {studyTargetBand >= 7.5 ? '4 essays / wk' : '2 essays / wk'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <p className="text-slate-500">Speaking &amp; Listening</p>
                    <p className="font-mono font-bold text-slate-950 mt-1">3 sessions / wk</p>
                  </div>
                </div>
              </div>

              {/* Bilingual Tutor + Interactive Vocab Flip */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-7 flex-1">
                <div className="md:col-span-7 rounded-2xl bg-white p-6 shadow-[0_2px_24px_-6px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.05] flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-950">
                      <Bot className="h-4 w-4 text-mint-600" /> EN + বাংলা AI Tutor
                    </span>
                    <span className="text-[10px] font-mono text-mint-700 bg-mint-50 px-2.5 py-0.5 rounded-full font-semibold">
                      24/7 Support
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {AI_TUTOR_SAMPLES.map((sample, idx) => (
                      <button
                        key={sample.prompt}
                        type="button"
                        onClick={() => setSelectedTutorIdx(idx)}
                        className={cn(
                          'px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all text-left',
                          selectedTutorIdx === idx
                            ? 'bg-slate-950 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                        )}
                      >
                        {sample.prompt}
                      </button>
                    ))}
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4 text-xs space-y-2">
                    <p className="text-slate-800 leading-relaxed">
                      <strong>EN:</strong> {AI_TUTOR_SAMPLES[selectedTutorIdx].replyEn}
                    </p>
                    <p className="text-mint-800 leading-relaxed border-t border-slate-200/70 pt-2">
                      <strong>বাংলা:</strong> {AI_TUTOR_SAMPLES[selectedTutorIdx].replyBn}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-5 rounded-2xl bg-white p-6 shadow-[0_2px_24px_-6px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.05] flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-950">
                      <GraduationCap className="h-4 w-4 text-brand-600" /> Flashcard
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
                    className="flex-1 w-full text-left rounded-xl bg-gradient-to-br from-brand-50/75 to-mint-50/60 p-4 flex flex-col justify-between gap-2 hover:from-brand-50 transition-colors"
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
                          <p className="text-xl font-extrabold text-slate-950">
                            {SAMPLE_VOCABULARY[0].word}
                          </p>
                          <p className="font-mono text-[11px] text-slate-500">
                            {SAMPLE_VOCABULARY[0].phonetic}
                          </p>
                        </div>
                        <Volume2 className="h-4 w-4 text-brand-600 shrink-0 mt-1" />
                      </div>
                    )}
                    <p className="text-[10px] font-mono text-slate-500 pt-1.5 border-t border-slate-200/70 truncate">
                      {SAMPLE_GRAMMAR_LESSONS[0].title}
                    </p>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Commercial Pricing Tiers */}
      <section id="pricing" className="py-24 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2.5">
              <span className="text-xs font-mono font-semibold uppercase tracking-widest text-brand-700">
                Prepaid Study Passes
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] text-slate-950">
                Transparent Plans With Local BDT &amp; Global USD Support
              </h2>
            </div>

            <div className="inline-flex rounded-full p-1 bg-slate-100 self-start">
              {(['BDT', 'USD'] as const).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => dispatch(setCurrency(cur))}
                  className={cn(
                    'px-4 py-1.5 rounded-full text-xs font-mono font-semibold transition-all',
                    currency === cur ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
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
                  'rounded-2xl p-7 flex flex-col justify-between transition-all relative',
                  plan.isPopular
                    ? 'bg-white ring-2 ring-brand-600 shadow-[0_24px_54px_-16px_rgba(37,99,235,0.24)]'
                    : 'bg-[#F8FAFC] ring-1 ring-slate-900/[0.06] hover:bg-white hover:shadow-card'
                )}
              >
                {plan.isPopular && (
                  <span className="absolute -top-3 left-7 rounded-full bg-brand-600 text-white px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider shadow-sm">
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

                  <ul className="space-y-2.5 text-xs text-slate-700 pt-4 border-t border-slate-200/70">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 text-mint-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-7">
                  <Link to="/register">
                    <Button
                      variant={plan.isPopular ? 'primary' : 'outline'}
                      className={cn('w-full rounded-full', !plan.isPopular && 'bg-white')}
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

      {/* 8. Verified Candidate Outcomes */}
      <section className="py-24 bg-[#F8FAFC] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-mono font-semibold uppercase tracking-widest text-brand-700">
              Candidate Stories
            </span>
            <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-slate-950">
              Trusted Across Academic &amp; General Training Aspirants
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.name}
                className="rounded-2xl bg-white p-7 shadow-[0_2px_24px_-6px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.05] flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 font-mono text-[11px] font-bold text-brand-700">
                      {item.score}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">{item.breakdown}</span>
                  </div>
                  <blockquote className="font-serif italic text-[15.5px] text-slate-800 leading-relaxed">
                    “{item.quote}”
                  </blockquote>
                </div>

                <figcaption className="flex items-center gap-3 pt-4 border-t border-slate-100">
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

      {/* 9. Two-Column Editorial FAQ + Deep Indigo Conversion Card */}
      <section id="faq" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 space-y-3">
              <span className="text-xs font-mono font-semibold uppercase tracking-widest text-brand-700">
                FAQ
              </span>
              <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-slate-950">
                Common Questions
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Launch public demo simulations freely or register an account to save mock history
                and personalized weekly plans.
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

          <div className="relative rounded-3xl bg-gradient-to-br from-[#070B14] via-brand-900 to-[#0B1324] text-white p-9 sm:p-14 overflow-hidden shadow-2xl">
            <div aria-hidden="true" className="absolute inset-0 bg-editorial-grid-dark opacity-70" />
            <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-xl">
                <span className="font-mono text-xs uppercase tracking-widest text-mint-300 font-semibold">
                  Begin Free Today
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                  Ready to Know Your Real IELTS Band?
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Open full computer-delivered Reading &amp; Listening simulations, explore all 18
                  question formats, and review annotated Band 8.5 Writing models.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link to="/register">
                  <Button size="lg" variant="mint" className="rounded-full px-7 h-12 font-semibold">
                    Create Free Account
                  </Button>
                </Link>
                <Link to="/demo/reading">
                  <Button
                    size="lg"
                    variant="outline"
                    className="rounded-full px-6 h-12 bg-white/10 text-white border-white/20 hover:bg-white/20"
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
