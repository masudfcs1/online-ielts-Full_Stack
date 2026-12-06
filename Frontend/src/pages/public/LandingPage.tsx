import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  CalendarDays,
  Check,
  CheckCircle2,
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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Progress,
  Separator,
  Slider,
} from '@/components/ui';
import { Hero3DStage } from '@/components/landing/Hero3DStage';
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
import { cn } from '@/lib/utils';

const FAQ_ITEMS = [
  {
    q: 'Does Exam Mode match computer-delivered IELTS?',
    a: 'Yes — split-screen passages, live countdown timer, highlights, flags & single-play Listening audio.',
  },
  {
    q: 'Are AI Writing and Speaking band estimates official IELTS scores?',
    a: 'No. They provide Cambridge-aligned feedback. Only official IELTS test centres issue certified scores.',
  },
  {
    q: 'Can I switch between Academic and General Training?',
    a: 'Yes — switch anytime across Reading, Writing Task 1, Full Mocks & personalized Study Plans.',
  },
  {
    q: 'How do prepaid BDT and USD plans work?',
    a: 'Fixed 30, 90, or 180-day passes for bKash, Nagad & cards with zero auto-renewal charges.',
  },
];

const AI_TUTOR_SAMPLES = [
  {
    prompt: 'FALSE vs NOT GIVEN?',
    replyEn:
      'FALSE contradicts the text directly. NOT GIVEN means that fact is never stated.',
    replyBn:
      'FALSE প্যাসেজের তথ্যের সরাসরি বিপরীত, আর NOT GIVEN মানে তথ্যটি প্যাসেজে উল্লেখই নেই।',
  },
  {
    prompt: 'Lift Cohesion to Band 7.5?',
    replyEn:
      'Focus each paragraph on one core argument and connect clauses naturally with noun references.',
    replyBn:
      'প্রতিটি প্যারাগ্রাফে একটি মূল যুক্তি রাখুন এবং স্বাভাবিক Reference শব্দ দিয়ে সংযোগ করুন।',
  },
];

const PLATFORM_PILLARS = [
  {
    icon: FileCheck2,
    metric: '18 Question Types',
    title: 'CBT Exam Simulation',
    detail: 'Timed 4-section mocks, split panes & flags.',
  },
  {
    icon: Sparkles,
    metric: '4 Official Criteria',
    title: 'Instant AI Grading',
    detail: 'Line-by-line essay fixes & speaking scores.',
  },
  {
    icon: Layers,
    metric: 'EN + বাংলা',
    title: 'Bilingual Study Coach',
    detail: 'Grammar quizzes, flashcards & 24/7 AI tutor.',
  },
  {
    icon: ShieldCheck,
    metric: 'BDT & USD Prepaid',
    title: 'Flexible Passes & CMS',
    detail: 'bKash / Nagad / Card & role-protected Admin.',
  },
];

const TESTIMONIALS = [
  {
    initials: 'MH',
    name: 'Mahmudul Hasan · Dhaka',
    score: 'Band 8.0 Overall',
    breakdown: 'L 8.5 · R 8.0 · W 7.5 · S 7.5',
    quote:
      'Matching Headings drills and sentence-level essay diffs lifted my Writing to Band 7.5.',
  },
  {
    initials: 'SA',
    name: 'Sadia Afrin · Chattogram',
    score: 'Band 7.5 Academic',
    breakdown: 'L 8.0 · R 7.5 · W 7.0 · S 7.5',
    quote:
      'Split-screen passage highlighting made actual exam-day navigation effortless.',
  },
  {
    initials: 'RK',
    name: 'Rashed Karim · Sylhet',
    score: 'Band 7.5 General Training',
    breakdown: 'L 8.0 · R 7.5 · W 7.5 · S 7.0',
    quote:
      'Bilingual Bengali notes and annotated GT letter models saved weeks of preparation.',
  },
];

/**
 * Interactive pointer-tilting 3D frame for the hero claymorphism IELTS artwork.
 * Falls back cleanly to a static architectural frame under reduced motion or touch.
 */
function HeroScholar3DFrame({ prefersReducedMotion }: { prefersReducedMotion: boolean | null }) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springConfig = { stiffness: 200, damping: 26, mass: 0.55 };
  const smoothX = useSpring(rawX, springConfig);
  const smoothY = useSpring(rawY, springConfig);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-6, 6]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    rawX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div
      style={{ perspective: '1100px' }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{
          transformStyle: 'preserve-3d',
          rotateX: prefersReducedMotion ? 0 : rotateX,
          rotateY: prefersReducedMotion ? 0 : rotateY,
        }}
        className="rounded-2xl border border-slate-200 bg-slate-50/90 p-2 sm:p-3 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.22)] will-change-transform"
      >
        <div
          style={{ transform: 'translateZ(18px)' }}
          className="relative overflow-hidden rounded-xl border border-slate-200/80 bg-white aspect-[4/3]"
        >
          <img
            src="/images/hero-ielts-cartoon-3d.jpg"
            alt="3D IELTS scholar preparing with headphones, essay notebook, and laptop workspace targeting Band 8.5"
            className="h-full w-full object-cover"
          />
        </div>

        <div
          style={{ transform: 'translateZ(28px)' }}
          className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs"
        >
          <div className="flex items-center gap-2 text-slate-700 font-medium">
            <span className="h-2 w-2 rounded-full bg-emerald-600 shrink-0" />
            <span>Academic &amp; General Training CBT</span>
          </div>
          <span className="font-mono text-[11px] font-semibold text-brand-700">
            Band 8.5 Readiness
          </span>
        </div>
      </motion.div>
    </div>
  );
}

export function LandingPage() {
  const dispatch = useAppDispatch();
  const currency = useAppSelector((state) => state.ui.currency);
  const prefersReducedMotion = useReducedMotion();
  const [modeTab, setModeTab] = useState<'PRACTICE' | 'EXAM'>('PRACTICE');
  const [trackTab, setTrackTab] = useState<'ACADEMIC' | 'GENERAL'>('ACADEMIC');
  const [studyTargetBand, setStudyTargetBand] = useState(7.5);
  const [selectedTutorIdx, setSelectedTutorIdx] = useState(0);
  const [vocabFlipped, setVocabFlipped] = useState(false);

  return (
    <div className="bg-background text-foreground overflow-x-hidden">
      {/* 1. Editorial Split Hero (Value Prop + 3D Scholar Artwork) + Live CBT Console */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20 space-y-12 lg:space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <Link
                to="/demo/mock-test"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-brand-700 hover:text-brand-800 transition-colors"
              >
                <span>2026 Computer-Delivered IELTS Workspace</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              <h1 className="text-[2.15rem] leading-[1.08] sm:text-[2.85rem] lg:text-[3.35rem] font-bold tracking-[-0.03em] text-slate-900">
                Computer-Delivered IELTS Prep, Built to Exam Standard.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Timed split-screen Reading, single-play Listening, criterion-level AI grading, and{' '}
                <span className="font-semibold text-slate-900">EN + বাংলা</span> coaching in one
                focused workspace.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to="/register" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto rounded-lg px-6 h-11 text-[15px]">
                    Start Free Practice
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/demo" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto rounded-lg px-5 h-11 text-[15px] border-slate-300 bg-white text-slate-900 hover:bg-slate-50"
                  >
                    <Play className="h-3.5 w-3.5 text-brand-700 fill-brand-700" />
                    Explore Demo Tests
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-slate-200 pt-5 max-w-lg">
                <div>
                  <p className="font-mono text-base sm:text-lg font-bold text-slate-900">18+</p>
                  <p className="text-xs text-slate-500 mt-0.5">CBT question types</p>
                </div>
                <div>
                  <p className="font-mono text-base sm:text-lg font-bold text-slate-900">
                    4 Criteria
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Essay &amp; speech scoring</p>
                </div>
                <div>
                  <p className="font-mono text-base sm:text-lg font-bold text-slate-900">
                    EN + বাংলা
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Bilingual study coach</p>
                </div>
              </div>
            </motion.div>

            <div className="lg:col-span-6">
              <HeroScholar3DFrame prefersReducedMotion={prefersReducedMotion} />
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2 pt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                Interactive CBT Exam Preview
              </p>
              <p className="text-xs text-slate-500">
                Switch workspaces or verify a live T/F/NG item directly in the console
              </p>
            </div>
            <Hero3DStage>
              <HeroExamWorkbench />
            </Hero3DStage>
          </div>
        </div>
      </section>

      {/* 2. Seamless Architectural Proof Strip */}
      <section className="bg-slate-50/75 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          {PLATFORM_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="py-6 sm:px-6 first:sm:pl-0 last:sm:pr-0 space-y-1.5">
                <div className="flex items-center gap-2 text-brand-700 font-mono text-[11px] font-semibold uppercase tracking-wider">
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.metric}</span>
                </div>
                <h2 className="text-sm font-bold text-slate-900">{item.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Interactive Four-Module Explorer */}
      <section id="modules" className="py-14 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
                Core IELTS Modules
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.025em] text-slate-900">
                Every Skill Workspace Built to Exam Standard
              </h2>
            </div>
            <Button
              asChild
              variant="outline"
              className="rounded-lg border-slate-300 bg-white px-4 text-slate-900 hover:bg-slate-50"
            >
              <Link to="/demo">
                Open Public Demo Hub <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <ModuleExplorer />
        </div>
      </section>

      {/* 4. Practice Mode vs Exam Mode & Track Comparison */}
      <section className="py-14 sm:py-20 bg-slate-50/75 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <Card className="lg:col-span-7 rounded-xl bg-white border-slate-200 shadow-none flex flex-col justify-between p-6 sm:p-8 gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
                  Engine Rules
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                  Practice Mode vs Exam Mode
                </h3>
              </div>

              <div className="inline-flex rounded-lg p-1 bg-slate-100 border border-slate-200">
                {(['PRACTICE', 'EXAM'] as const).map((tab) => (
                  <Button
                    key={tab}
                    type="button"
                    size="sm"
                    variant={modeTab === tab ? 'dark' : 'ghost'}
                    onClick={() => setModeTab(tab)}
                    className="rounded-md font-mono text-xs px-3.5"
                  >
                    {tab}
                  </Button>
                ))}
              </div>
            </div>

            {modeTab === 'PRACTICE' ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50/75 p-5 space-y-3 text-sm text-slate-700">
                <p className="flex gap-3 items-start">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  Flexible timer, color highlights &amp; session autosave.
                </p>
                <p className="flex gap-3 items-start">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  Instant EN + বাংলা vocabulary meanings in Reading.
                </p>
                <p className="flex gap-3 items-start">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  Speed controls, replays &amp; full Listening scripts.
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-5 space-y-3 text-sm text-slate-700">
                <p className="flex gap-3 items-start">
                  <Clock className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                  Strict exam countdown timer with automatic submit.
                </p>
                <p className="flex gap-3 items-start">
                  <Clock className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                  Single-play audio &amp; locked scripts during exam.
                </p>
                <p className="flex gap-3 items-start">
                  <Clock className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                  Answer keys hidden until full submission finishes.
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1 border-t border-slate-200">
              <span>Timed on server · Keys isolated</span>
              <Button asChild variant="link" size="sm" className="px-0 h-auto font-semibold">
                <Link to="/demo/reading">Try Reading Simulator →</Link>
              </Button>
            </div>
          </Card>

          <Card className="lg:col-span-5 rounded-xl bg-white border-slate-200 shadow-none flex flex-col justify-between p-6 sm:p-8 gap-6">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-xl font-bold text-slate-900">
                  Academic vs GT Track
                </CardTitle>
                <div className="inline-flex rounded-lg p-1 bg-slate-100 border border-slate-200">
                  {(['ACADEMIC', 'GENERAL'] as const).map((tab) => (
                    <Button
                      key={tab}
                      type="button"
                      size="sm"
                      variant={trackTab === tab ? 'default' : 'ghost'}
                      onClick={() => setTrackTab(tab)}
                      className="rounded-md text-xs px-3"
                    >
                      {tab === 'ACADEMIC' ? 'Academic' : 'General Training'}
                    </Button>
                  ))}
                </div>
              </div>

              {trackTab === 'ACADEMIC' ? (
                <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
                  <p>
                    Built for university admission: research passages plus Task 1 charts, maps &amp;
                    process diagrams.
                  </p>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-800">
                    Academic Mock #01 · 2025 Archive · 15 Drills
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
                  <p>
                    Built for global migration: workplace guides, schedules &amp; formal/semi-formal
                    Task 1 letters.
                  </p>
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
                    Workplace GT · Tool Archive · Letter Models
                  </div>
                </div>
              )}
            </div>

            <Button
              asChild
              variant="outline"
              className="w-full rounded-lg border-slate-300 text-slate-900 hover:bg-slate-50"
            >
              <Link to="/demo/mock-test">
                Preview Full Mock Interface <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </Card>
        </div>
      </section>

      {/* 5. Daylight Criterion Writing & Speaking Evaluation Studio */}
      <section className="py-14 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
              AI Writing &amp; Speaking Lab
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.025em] leading-[1.1] text-slate-900">
              Turn Band 6.0 Drafts into Band 8.5 Essays.
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Criterion-level scoring, inline grammar fixes &amp; spoken fluency feedback in seconds.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button asChild size="lg" className="rounded-lg px-5">
                <Link to="/demo/writing">Try Writing &amp; Rewriter Demo</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-lg px-5 border-slate-300 text-slate-900 hover:bg-slate-50"
              >
                <Link to="/demo/speaking">Try Speaking Studio</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8 space-y-6 shadow-none">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
                  Annotated Criterion Evaluation
                </span>
                <Badge variant="mint" className="font-mono">
                  Band {SAMPLE_WRITING_REWRITE.originalEstimatedBand.toFixed(1)} →{' '}
                  {SAMPLE_WRITING_REWRITE.rewrittenEstimatedBand.toFixed(1)}
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SAMPLE_WRITING_EVALUATION.criteria.map((c) => (
                  <div key={c.criterion} className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-700 font-medium">{c.label}</span>
                      <span className="font-mono font-bold text-slate-900">{c.band.toFixed(1)}</span>
                    </div>
                    <Progress
                      value={(c.band / 9) * 100}
                      className="h-1.5 bg-slate-200"
                      indicatorClassName="bg-brand-700"
                    />
                  </div>
                ))}
              </div>

              <div className="rounded-lg bg-white border border-slate-200 p-4 text-xs sm:text-sm leading-relaxed space-y-2">
                <p className="text-rose-700 line-through">
                  {SAMPLE_WRITING_EVALUATION.grammarMistakes[0].original}
                </p>
                <p className="text-emerald-700 font-medium">
                  ✓ {SAMPLE_WRITING_EVALUATION.grammarMistakes[0].correction}
                </p>
              </div>

              <p className="text-[11px] text-slate-500">
                {SAMPLE_WRITING_EVALUATION.isOfficialDisclaimer}
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* 6. Connected Study System (Trajectory, Radix Slider Planner, Tutor & Vocab) */}
      <section id="features" className="py-14 sm:py-20 bg-slate-50/75 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
              Study System
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.025em] text-slate-900">
              Diagnose Weaknesses. Hit Your Band.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
            <div className="lg:col-span-5">
              <BandTrajectoryCard />
            </div>

            <div className="lg:col-span-7 flex flex-col gap-6 lg:gap-7">
              <Card className="rounded-xl bg-white border-slate-200 shadow-none p-5 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-brand-700" />
                    <h3 className="text-base font-bold text-slate-900">
                      Personalized Target Study Plan
                    </h3>
                  </div>
                  <Badge variant="brand" className="font-mono">
                    Target Band {studyTargetBand.toFixed(1)}
                  </Badge>
                </div>

                <Slider
                  min={5.5}
                  max={9.0}
                  step={0.5}
                  value={[studyTargetBand]}
                  onValueChange={(vals) => setStudyTargetBand(vals[0] ?? 7.5)}
                  aria-label="Target Band Score"
                  className="py-2"
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3.5">
                    <p className="text-slate-500">Reading Drills</p>
                    <p className="font-mono font-bold text-slate-900 mt-1">
                      {studyTargetBand >= 7.5 ? '4 sessions / wk' : '3 sessions / wk'}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3.5">
                    <p className="text-slate-500">Timed Essays</p>
                    <p className="font-mono font-bold text-slate-900 mt-1">
                      {studyTargetBand >= 7.5 ? '4 essays / wk' : '2 essays / wk'}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3.5">
                    <p className="text-slate-500">Speaking &amp; Listening</p>
                    <p className="font-mono font-bold text-slate-900 mt-1">3 sessions / wk</p>
                  </div>
                </div>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 flex-1">
                <Card className="md:col-span-7 rounded-xl bg-white border-slate-200 shadow-none p-6 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <Bot className="h-4 w-4 text-emerald-600" /> EN + বাংলা AI Tutor
                    </span>
                    <span className="font-mono text-[11px] font-medium text-emerald-700">
                      24/7 Support
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {AI_TUTOR_SAMPLES.map((sample, idx) => (
                      <Button
                        key={sample.prompt}
                        type="button"
                        size="sm"
                        variant={selectedTutorIdx === idx ? 'dark' : 'secondary'}
                        onClick={() => setSelectedTutorIdx(idx)}
                        className="h-auto rounded-md py-1.5 px-2.5 text-[11px] font-semibold text-left whitespace-normal"
                      >
                        {sample.prompt}
                      </Button>
                    ))}
                  </div>

                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs space-y-2">
                    <p className="text-slate-800 leading-relaxed">
                      <strong>EN:</strong> {AI_TUTOR_SAMPLES[selectedTutorIdx].replyEn}
                    </p>
                    <Separator />
                    <p className="text-emerald-800 leading-relaxed">
                      <strong>বাংলা:</strong> {AI_TUTOR_SAMPLES[selectedTutorIdx].replyBn}
                    </p>
                  </div>
                </Card>

                <Card className="md:col-span-5 rounded-xl bg-white border-slate-200 shadow-none p-6 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <GraduationCap className="h-4 w-4 text-brand-700" /> Flashcard
                    </span>
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      onClick={() => setVocabFlipped((v) => !v)}
                      className="h-auto p-0 font-mono text-[11px] font-semibold"
                    >
                      {vocabFlipped ? 'Word' : 'Flip Card'}
                    </Button>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setVocabFlipped((v) => !v)}
                    className="h-auto flex-1 w-full text-left rounded-lg border-slate-200 bg-slate-50/75 p-4 flex flex-col items-stretch justify-between gap-2 hover:bg-slate-100/70 whitespace-normal font-normal"
                  >
                    {vocabFlipped ? (
                      <div className="space-y-1.5 text-xs">
                        <p className="font-semibold text-slate-900">
                          {SAMPLE_VOCABULARY[0].meaning}
                        </p>
                        <p className="text-emerald-800 font-medium">
                          বাংলা: {SAMPLE_VOCABULARY[0].bengaliTranslation}
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xl font-bold text-slate-900">
                            {SAMPLE_VOCABULARY[0].word}
                          </p>
                          <p className="font-mono text-[11px] text-slate-500">
                            {SAMPLE_VOCABULARY[0].phonetic}
                          </p>
                        </div>
                        <Volume2 className="h-4 w-4 text-brand-700 shrink-0 mt-1" />
                      </div>
                    )}
                    <p className="text-[10px] font-mono text-slate-500 pt-1.5 border-t border-slate-200 truncate">
                      {SAMPLE_GRAMMAR_LESSONS[0].title}
                    </p>
                  </Button>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Commercial Pricing Tiers */}
      <section id="pricing" className="py-14 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
                Prepaid Study Passes
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.025em] text-slate-900">
                Simple Plans in BDT &amp; USD.
              </h2>
            </div>

            <div className="inline-flex flex-wrap rounded-lg p-1 bg-slate-100 border border-slate-200 self-start">
              {(['BDT', 'USD'] as const).map((cur) => (
                <Button
                  key={cur}
                  type="button"
                  size="sm"
                  variant={currency === cur ? 'dark' : 'ghost'}
                  onClick={() => dispatch(setCurrency(cur))}
                  className="rounded-md font-mono text-xs px-3"
                >
                  {cur === 'BDT' ? 'BDT (৳ Bangladesh)' : 'USD ($ Global)'}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {SAMPLE_SUBSCRIPTION_PLANS.map((plan) => (
              <Card
                key={plan.id}
                className={cn(
                  'rounded-xl flex flex-col justify-between relative transition-colors duration-150 shadow-none',
                  plan.isPopular
                    ? 'border-brand-700 ring-1 ring-brand-700/20 bg-white'
                    : 'bg-slate-50/50 border-slate-200 hover:bg-white'
                )}
              >
                <CardHeader className="pb-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base font-bold text-slate-900">{plan.name}</CardTitle>
                    {plan.isPopular && (
                      <Badge variant="brand" className="font-mono text-[10px]">
                        Most Popular
                      </Badge>
                    )}
                  </div>
                  <CardDescription className="text-xs min-h-[34px] text-slate-600">
                    {plan.description}
                  </CardDescription>
                  <div className="pt-2">
                    <span className="text-3xl font-bold font-mono text-slate-900 tracking-tight">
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
                </CardHeader>

                <CardContent className="flex-1 pt-0">
                  <Separator className="mb-4" />
                  <ul className="space-y-2.5 text-xs text-slate-700">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter>
                  <Button
                    asChild
                    variant={plan.isPopular ? 'default' : 'outline'}
                    className={cn(
                      'w-full rounded-lg',
                      !plan.isPopular && 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'
                    )}
                  >
                    <Link to="/register">{plan.priceUsd === 0 ? 'Start Free' : 'Choose Plan'}</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Candidate Outcomes */}
      <section className="py-14 sm:py-20 bg-slate-50/75 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
              Candidate Results
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-900">
              Real Band Jumps Across Tracks.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <Card
                key={item.name}
                className="rounded-xl bg-white border-slate-200 shadow-none flex flex-col justify-between p-6 gap-6"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <span className="font-mono text-xs font-semibold text-brand-700">
                      {item.score}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {item.breakdown}
                    </span>
                  </div>
                  <blockquote className="text-[15px] text-slate-700 leading-relaxed">
                    “{item.quote}”
                  </blockquote>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarFallback className="rounded-lg bg-slate-100 text-slate-800 border border-slate-200 font-mono text-xs font-bold">
                      {item.initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-xs font-semibold text-slate-900">{item.name}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Radix Accordion FAQ + Daylight Architectural Conversion Banner */}
      <section id="faq" className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 sm:space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
                FAQ
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-900">
                Quick Answers
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Start free demos instantly or sign up to track your band progress.
              </p>
            </div>

            <div className="lg:col-span-8">
              <Accordion
                type="single"
                collapsible
                defaultValue="faq-0"
                className="border-t border-slate-200"
              >
                {FAQ_ITEMS.map((item, idx) => (
                  <AccordionItem key={item.q} value={`faq-${idx}`}>
                    <AccordionTrigger className="text-sm sm:text-base font-semibold text-slate-900 hover:no-underline hover:text-brand-700 py-5">
                      {item.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-slate-600 leading-relaxed max-w-2xl pb-5">
                      {item.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>

          <Card className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-10 lg:p-12 shadow-none">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-2.5 max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
                  Begin Free Today
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  Know Your Real Band Today.
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Launch timed Reading &amp; Listening simulations or explore Band 8.5 models now.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0 w-full sm:w-auto">
                <Button asChild size="lg" className="w-full sm:w-auto rounded-lg px-6 h-11 font-semibold">
                  <Link to="/register">Create Free Account</Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto rounded-lg px-5 h-11 bg-white border-slate-300 text-slate-900 hover:bg-slate-100"
                >
                  <Link to="/demo/reading">Try Reading Demo</Link>
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
