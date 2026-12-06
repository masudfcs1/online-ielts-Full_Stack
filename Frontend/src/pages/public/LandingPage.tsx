import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  GraduationCap,
  Headphones,
  Layers,
  Mic,
  PenTool,
  Play,
  ShieldCheck,
  Sparkles,
  TrendingUp,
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
    metric: '4 IELTS Criteria',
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
    title: 'Flexible Study Passes',
    detail: 'Prepaid options for learners in Bangladesh and worldwide.',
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

function HeroStudySnapshot() {
  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
      <div
        aria-hidden="true"
        className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-blue-100 via-white to-teal-100 blur-2xl opacity-80"
      />
      <div className="relative rounded-[1.65rem] border border-slate-200 bg-white/95 p-3 shadow-[0_28px_80px_-38px_rgba(15,23,42,0.32)] backdrop-blur sm:p-4">
        <div className="flex items-center justify-between gap-3 px-2 pb-4 pt-1 sm:px-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-brand-700 ring-1 ring-blue-100">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Study workspace</p>
              <p className="mt-0.5 text-xs text-slate-500">A clear view of what to do next</p>
            </div>
          </div>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Preview
          </span>
        </div>

        <div className="rounded-2xl bg-slate-950 p-5 text-white sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Weekly study plan
              </p>
              <p className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
                Build a steady rhythm
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-right">
              <p className="font-mono text-lg font-bold">03 <span className="text-slate-500">/ 05</span></p>
              <p className="text-[10px] text-slate-400">sessions complete</p>
            </div>
          </div>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-3/5 rounded-full bg-gradient-to-r from-blue-400 to-teal-300" />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>Keep your practice consistent</span>
            <span className="font-mono">60%</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 p-1 pt-4 sm:gap-4 sm:p-2 sm:pt-4">
          {[
            { icon: BookOpen, label: 'Reading', detail: 'Matching headings', time: '18 min' },
            { icon: PenTool, label: 'Writing', detail: 'Task 2 feedback', time: '4 criteria' },
            { icon: Headphones, label: 'Listening', detail: 'Section practice', time: '1 play' },
            { icon: Mic, label: 'Speaking', detail: 'Part 2 response', time: '60 sec prep' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex min-w-0 items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 sm:gap-3 sm:p-3.5"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-brand-700 shadow-sm ring-1 ring-slate-200/80">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-slate-900">{item.label}</span>
                  <span className="mt-0.5 block truncate text-[11px] text-slate-500">{item.detail}</span>
                  <span className="mt-1.5 block font-mono text-[10px] font-medium text-slate-400">{item.time}</span>
                </span>
              </div>
            );
          })}
        </div>

        <div className="mx-1 mt-1 flex items-center gap-2 border-t border-slate-200 px-2 pt-3 text-xs text-slate-500 sm:mx-2 sm:px-1">
          <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
          <span>Progress, feedback and practice in one place</span>
        </div>
      </div>
      <div className="absolute -bottom-4 -right-2 hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-lg shadow-slate-900/10 sm:flex lg:-right-5">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <Check className="h-3.5 w-3.5" />
        </span>
        EN + বাংলা support
      </div>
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
      {/* 1. Clear value proposition with a live product preview */}
      <section className="relative isolate overflow-hidden border-b border-slate-200 bg-[#f7faff]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-editorial-dots opacity-30 [mask-image:radial-gradient(ellipse_at_top,black_40%,transparent_85%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-0 h-[32rem] w-[32rem] rounded-full bg-gradient-to-br from-blue-200/70 via-white to-teal-100/80 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl space-y-14 px-4 pb-14 pt-12 sm:px-6 sm:pb-16 sm:pt-16 lg:space-y-20 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6 lg:col-span-6 xl:col-span-6"
            >
              <Link
                to="/demo/mock-test"
                className="group inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/90 py-1 pl-1.5 pr-3.5 text-[11px] font-semibold text-slate-700 shadow-sm transition-colors hover:border-blue-300 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 sm:text-xs"
              >
                <Badge className="rounded-full border-0 bg-brand-700 px-2.5 py-1 font-mono text-[10px] uppercase text-white">
                  <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-teal-300" />
                  IELTS practice
                </Badge>
                <span>Academic &amp; General Training</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-brand-700" />
              </Link>

              <h1 className="max-w-2xl text-[2.45rem] font-bold leading-[1.04] tracking-[-0.045em] text-slate-950 sm:text-5xl lg:text-[3.6rem] xl:text-[3.9rem]">
                IELTS practice that feels like{' '}
                <span className="font-serif font-semibold italic tracking-[-0.035em] text-brand-700">
                  exam day.
                </span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Build confidence with timed computer-delivered practice, clear AI feedback, and{' '}
                <span className="font-semibold text-slate-900">EN + বাংলা</span> coaching across
                all four skills.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
                <Link to="/register" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="h-12 w-full rounded-xl bg-brand-700 px-6 text-[15px] shadow-[0_12px_24px_-12px_rgba(30,64,175,0.75)] transition-all hover:-translate-y-0.5 hover:bg-brand-800 hover:shadow-[0_16px_30px_-12px_rgba(30,64,175,0.65)] sm:w-auto"
                  >
                    Start Free Practice
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/demo" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 w-full rounded-xl border-slate-300 bg-white px-5 text-[15px] text-slate-800 shadow-sm transition-colors hover:border-slate-400 hover:bg-slate-50 sm:w-auto"
                  >
                    <Play className="h-3.5 w-3.5 fill-current text-brand-700" />
                    Explore Demo Tests
                  </Button>
                </Link>
              </div>

              <div className="grid max-w-xl grid-cols-3 divide-x divide-slate-200 border-t border-slate-200 pt-5">
                {[
                  { val: '18+', label: 'question types' },
                  { val: '4 skills', label: 'one practice space' },
                  { val: 'EN + বাংলা', label: 'bilingual support' },
                ].map((stat) => (
                  <div key={stat.label} className="px-3 first:pl-0 last:pr-0 sm:px-5">
                    <p className="font-mono text-base font-bold text-slate-900 sm:text-lg">
                      {stat.val}
                    </p>
                    <p className="mt-1 text-[10px] font-medium leading-snug text-slate-500 sm:text-xs">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-x-5 gap-y-2 text-[11px] font-medium text-slate-500 sm:text-xs">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Free public demos
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> BDT &amp; USD plans
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> No auto-renewal
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: prefersReducedMotion ? 0 : 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="lg:col-span-6 xl:col-span-6"
            >
              <HeroStudySnapshot />
            </motion.div>
          </div>

          <div className="space-y-5 border-t border-slate-200/80 pt-8 sm:pt-10">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-700">
                  Inside the workspace
                </p>
                <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  A closer look at your exam practice
                </h2>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-slate-500 sm:text-right sm:text-sm">
                Explore the reading, writing, speaking and progress tools before creating an
                account.
              </p>
            </div>
            <Hero3DStage>
              <HeroExamWorkbench />
            </Hero3DStage>
          </div>
        </div>
      </section>

      {/* 2. Seamless Architectural Proof Strip */}
      <section className="bg-border border-b border-border">
        <div className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border">
          {PLATFORM_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-background p-6 sm:p-7 space-y-2">
                <div className="flex items-center gap-2 text-primary font-mono text-xs font-bold uppercase tracking-wider">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.metric}</span>
                </div>
                <h2 className="text-sm font-extrabold text-foreground">{item.title}</h2>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.detail}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Interactive Four-Module Explorer */}
      <section id="modules" className="py-14 sm:py-20 lg:py-24 bg-muted/35 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2.5">
              <Badge variant="brand" className="font-mono uppercase tracking-wider">
                Core IELTS Modules
              </Badge>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.025em] text-foreground">
                Every Skill Workspace Built to Exam Standard
              </h2>
            </div>
            <Button asChild variant="outline" className="bg-background rounded-full px-5">
              <Link to="/demo">
                Open Public Demo Hub <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <ModuleExplorer />
        </div>
      </section>

      {/* 4. Practice Mode vs Exam Mode & Track Comparison */}
      <section className="py-14 sm:py-20 lg:py-24 bg-background border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
              A practice mode for every goal
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.025em] text-slate-900">
              Learn at your pace. Practise under exam conditions.
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Move from guided skill-building to timed full mocks whenever you’re ready.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            <Card className="lg:col-span-7 flex flex-col justify-between gap-6 rounded-2xl border-slate-200 bg-slate-50/80 p-5 shadow-sm sm:gap-7 sm:p-7 lg:p-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Badge variant="brand" className="font-mono mb-1.5">
                  Engine Rules
                </Badge>
                <h3 className="text-2xl font-extrabold text-foreground">
                  Practice Mode vs Exam Mode
                </h3>
              </div>

              <div className="inline-flex rounded-full p-1 bg-background border border-border shadow-soft">
                {(['PRACTICE', 'EXAM'] as const).map((tab) => (
                  <Button
                    key={tab}
                    type="button"
                    size="sm"
                    variant={modeTab === tab ? 'dark' : 'ghost'}
                    onClick={() => setModeTab(tab)}
                    className="rounded-full font-mono text-xs px-4"
                  >
                    {tab}
                  </Button>
                ))}
              </div>
            </div>

            {modeTab === 'PRACTICE' ? (
              <Card className="p-5 shadow-soft space-y-3 text-sm text-foreground/85">
                <p className="flex gap-3 items-start">
                  <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" />
                  Flexible timer, color highlights &amp; session autosave.
                </p>
                <p className="flex gap-3 items-start">
                  <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" />
                  Instant EN + বাংলা vocabulary meanings in Reading.
                </p>
                <p className="flex gap-3 items-start">
                  <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" />
                  Speed controls, replays &amp; full Listening scripts.
                </p>
              </Card>
            ) : (
              <Card className="p-5 shadow-soft border-destructive/25 space-y-3 text-sm text-foreground/85">
                <p className="flex gap-3 items-start">
                  <Clock className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                  Strict exam countdown timer with automatic submit.
                </p>
                <p className="flex gap-3 items-start">
                  <Clock className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                  Single-play audio &amp; locked scripts during exam.
                </p>
                <p className="flex gap-3 items-start">
                  <Clock className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                  Answer keys hidden until full submission finishes.
                </p>
              </Card>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>Timed on server · Keys isolated</span>
              <Button asChild variant="link" size="sm" className="px-0 h-auto font-semibold">
                <Link to="/demo/reading">Try Reading Simulator →</Link>
              </Button>
            </div>
          </Card>

            <Card className="lg:col-span-5 flex flex-col justify-between gap-6 rounded-2xl border-slate-200 bg-white p-5 shadow-sm sm:gap-7 sm:p-7 lg:p-9">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-xl font-extrabold">Academic vs GT Track</CardTitle>
                <div className="inline-flex rounded-full p-1 bg-muted">
                  {(['ACADEMIC', 'GENERAL'] as const).map((tab) => (
                    <Button
                      key={tab}
                      type="button"
                      size="sm"
                      variant={trackTab === tab ? 'default' : 'ghost'}
                      onClick={() => setTrackTab(tab)}
                      className="rounded-full text-xs px-3"
                    >
                      {tab === 'ACADEMIC' ? 'Academic' : 'General Training'}
                    </Button>
                  ))}
                </div>
              </div>

              {trackTab === 'ACADEMIC' ? (
                <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                  <p>
                    Built for university admission: research passages plus Task 1 charts, maps &amp;
                    process diagrams.
                  </p>
                  <Badge
                    variant="brand"
                    className="w-full justify-start py-2.5 px-3.5 rounded-xl font-medium whitespace-normal text-left h-auto leading-snug"
                  >
                    Academic Mock #01 · 15 Practice Drills
                  </Badge>
                </div>
              ) : (
                <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                  <p>
                    Built for global migration: workplace guides, schedules &amp; formal/semi-formal
                    Task 1 letters.
                  </p>
                  <Badge
                    variant="mint"
                    className="w-full justify-start py-2.5 px-3.5 rounded-xl font-medium whitespace-normal text-left h-auto leading-snug"
                  >
                    Workplace GT · Tool Archive · Letter Models
                  </Badge>
                </div>
              )}
            </div>

            <Button asChild variant="outline" className="w-full rounded-full">
              <Link to="/demo/mock-test">
                Preview Full Mock Interface <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </Card>
          </div>
        </div>
      </section>

      {/* 5. Deep Obsidian AI Writing & Essay Rewriter Studio */}
      <section className="relative py-16 sm:py-20 lg:py-28 bg-[#070B14] text-white overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 bg-editorial-grid-dark opacity-90" />
        <div
          aria-hidden="true"
          className="absolute -top-32 right-0 h-96 w-96 rounded-full bg-primary/20 blur-3xl pointer-events-none"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <Badge className="bg-mint-500/15 text-mint-300 border-mint-500/30 font-mono">
              <Sparkles className="h-3.5 w-3.5" /> AI Writing &amp; Speaking Lab
            </Badge>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.025em] leading-[1.08]">
              Get clear feedback on every draft.
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Review criterion-level estimates, language suggestions and speaking feedback to make
              your next practice more focused.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button asChild variant="mint" size="lg" className="rounded-full px-6">
                <Link to="/demo/writing">Try Writing &amp; Rewriter Demo</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="bg-white/5 text-white border-white/15 hover:bg-white/10 hover:text-white rounded-full px-5"
              >
                <Link to="/demo/speaking">Try Speaking Studio</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card className="bg-white/[0.04] backdrop-blur-xl border-white/10 text-white p-6 sm:p-8 space-y-6 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Annotated Criterion Evaluation
                </span>
                <Badge className="bg-mint-500/15 text-mint-300 border-mint-500/30 font-mono">
                  Band {SAMPLE_WRITING_REWRITE.originalEstimatedBand.toFixed(1)} →{' '}
                  {SAMPLE_WRITING_REWRITE.rewrittenEstimatedBand.toFixed(1)}
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SAMPLE_WRITING_EVALUATION.criteria.map((c) => (
                  <div key={c.criterion} className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300 font-medium">{c.label}</span>
                      <span className="font-mono font-bold text-white">{c.band.toFixed(1)}</span>
                    </div>
                    <Progress
                      value={(c.band / 9) * 100}
                      className="h-1.5 bg-white/10"
                      indicatorClassName="bg-gradient-to-r from-primary to-mint-500"
                    />
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-black/35 border border-white/10 p-4 text-xs sm:text-sm leading-relaxed space-y-2">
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
            </Card>
          </div>
        </div>
      </section>

      {/* 6. Connected Study System (Trajectory, Radix Slider Planner, Tutor & Vocab) */}
      <section id="features" className="py-14 sm:py-20 lg:py-24 bg-muted/35 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
          <div className="max-w-2xl space-y-2.5">
            <Badge variant="brand" className="font-mono uppercase tracking-wider">
              Study System
            </Badge>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.025em] text-foreground">
              Diagnose Weaknesses. Hit Your Band.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
            <div className="lg:col-span-5">
              <BandTrajectoryCard />
            </div>

            <div className="lg:col-span-7 flex flex-col gap-6 lg:gap-7">
              <Card className="shadow-card border-border/80 p-5 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-primary" />
                    <h3 className="text-base font-extrabold text-foreground">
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
                  <Card className="p-3.5 shadow-none bg-muted/40">
                    <p className="text-muted-foreground">Reading Drills</p>
                    <p className="font-mono font-bold text-foreground mt-1">
                      {studyTargetBand >= 7.5 ? '4 sessions / wk' : '3 sessions / wk'}
                    </p>
                  </Card>
                  <Card className="p-3.5 shadow-none bg-muted/40">
                    <p className="text-muted-foreground">Timed Essays</p>
                    <p className="font-mono font-bold text-foreground mt-1">
                      {studyTargetBand >= 7.5 ? '4 essays / wk' : '2 essays / wk'}
                    </p>
                  </Card>
                  <Card className="p-3.5 shadow-none bg-muted/40">
                    <p className="text-muted-foreground">Speaking &amp; Listening</p>
                    <p className="font-mono font-bold text-foreground mt-1">3 sessions / wk</p>
                  </Card>
                </div>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-7 flex-1">
                <Card className="md:col-span-7 shadow-card border-border/80 p-6 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-foreground">
                      <Bot className="h-4 w-4 text-mint-600" /> EN + বাংলা AI Tutor
                    </span>
                    <Badge variant="mint" className="font-mono">
                      24/7 Support
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {AI_TUTOR_SAMPLES.map((sample, idx) => (
                      <Button
                        key={sample.prompt}
                        type="button"
                        size="sm"
                        variant={selectedTutorIdx === idx ? 'dark' : 'secondary'}
                        onClick={() => setSelectedTutorIdx(idx)}
                        className="h-auto py-1.5 px-2.5 text-[11px] font-semibold text-left whitespace-normal"
                      >
                        {sample.prompt}
                      </Button>
                    ))}
                  </div>

                  <div className="rounded-xl bg-muted/50 border border-border/70 p-4 text-xs space-y-2">
                    <p className="text-foreground/90 leading-relaxed">
                      <strong>EN:</strong> {AI_TUTOR_SAMPLES[selectedTutorIdx].replyEn}
                    </p>
                    <Separator />
                    <p className="text-mint-800 leading-relaxed">
                      <strong>বাংলা:</strong> {AI_TUTOR_SAMPLES[selectedTutorIdx].replyBn}
                    </p>
                  </div>
                </Card>

                <Card className="md:col-span-5 shadow-card border-border/80 p-6 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-foreground">
                      <GraduationCap className="h-4 w-4 text-primary" /> Flashcard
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
                    className="h-auto flex-1 w-full text-left rounded-xl border-brand-200/70 bg-gradient-to-br from-brand-50/75 to-mint-50/60 p-4 flex flex-col items-stretch justify-between gap-2 hover:from-brand-50 whitespace-normal font-normal"
                  >
                    {vocabFlipped ? (
                      <div className="space-y-1.5 text-xs">
                        <p className="font-semibold text-foreground">
                          {SAMPLE_VOCABULARY[0].meaning}
                        </p>
                        <p className="text-mint-800 font-medium">
                          বাংলা: {SAMPLE_VOCABULARY[0].bengaliTranslation}
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xl font-extrabold text-foreground">
                            {SAMPLE_VOCABULARY[0].word}
                          </p>
                          <p className="font-mono text-[11px] text-muted-foreground">
                            {SAMPLE_VOCABULARY[0].phonetic}
                          </p>
                        </div>
                        <Volume2 className="h-4 w-4 text-primary shrink-0 mt-1" />
                      </div>
                    )}
                    <p className="text-[10px] font-mono text-muted-foreground pt-1.5 border-t border-border/70 truncate">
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
      <section id="pricing" className="py-14 sm:py-20 lg:py-24 bg-background border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2.5">
              <Badge variant="brand" className="font-mono uppercase tracking-wider">
                Prepaid Study Passes
              </Badge>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.025em] text-foreground">
                Simple Plans in BDT &amp; USD.
              </h2>
            </div>

            <div className="inline-flex flex-wrap rounded-full p-1 bg-muted self-start">
              {(['BDT', 'USD'] as const).map((cur) => (
                <Button
                  key={cur}
                  type="button"
                  size="sm"
                  variant={currency === cur ? 'dark' : 'ghost'}
                  onClick={() => dispatch(setCurrency(cur))}
                  className="rounded-full font-mono text-xs px-3 sm:px-4"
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
                  'flex flex-col justify-between relative transition-all duration-200 hover:-translate-y-0.5',
                  plan.isPopular
                    ? 'border-primary ring-2 ring-primary/15 shadow-[0_24px_54px_-16px_rgba(37,99,235,0.22)] bg-card'
                    : 'bg-muted/25 border-border/80 hover:bg-card hover:shadow-card'
                )}
              >
                {plan.isPopular && (
                  <Badge className="absolute -top-3 left-6 rounded-full shadow-sm font-mono uppercase tracking-wider text-[10px]">
                    Most Popular
                  </Badge>
                )}

                <CardHeader className="pb-4 space-y-2">
                  <CardTitle className="text-base font-extrabold">{plan.name}</CardTitle>
                  <CardDescription className="text-xs min-h-[34px]">
                    {plan.description}
                  </CardDescription>
                  <div className="pt-2">
                    <span className="text-3xl font-extrabold font-mono text-foreground tracking-tight">
                      {currency === 'BDT'
                        ? plan.priceBdt === 0
                          ? '৳0'
                          : `৳${plan.priceBdt.toLocaleString()}`
                        : plan.priceUsd === 0
                          ? '$0'
                          : `$${plan.priceUsd}`}
                    </span>
                    <span className="text-xs font-mono text-muted-foreground">
                      {' '}
                      / {plan.billingCycleDays}d
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 pt-0">
                  <Separator className="mb-4" />
                  <ul className="space-y-2.5 text-xs text-foreground/80">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 text-mint-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter>
                  <Button
                    asChild
                    variant={plan.isPopular ? 'default' : 'outline'}
                    className={cn('w-full rounded-full', !plan.isPopular && 'bg-background')}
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
      <section className="py-14 sm:py-20 lg:py-24 bg-muted/35 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
          <div className="max-w-2xl space-y-2">
            <Badge variant="mint" className="font-mono uppercase tracking-wider">
              Candidate Results
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-foreground">
              Real Band Jumps Across Tracks.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
            {TESTIMONIALS.map((item) => (
              <Card
                key={item.name}
                className="shadow-card border-border/80 flex flex-col justify-between p-5 sm:p-7 gap-5 sm:gap-6 hover:-translate-y-0.5 hover:border-primary/30 transition-all duration-200"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="brand" className="font-mono">
                      {item.score}
                    </Badge>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {item.breakdown}
                    </span>
                  </div>
                  <blockquote className="font-serif italic text-[15.5px] text-foreground/90 leading-relaxed">
                    “{item.quote}”
                  </blockquote>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-border">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-slate-950 text-white font-mono text-xs font-bold">
                      {item.initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-xs font-bold text-foreground">{item.name}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Radix Accordion FAQ + High-Contrast Conversion Card */}
      <section id="faq" className="py-14 sm:py-20 lg:py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 sm:space-y-20 lg:space-y-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4 space-y-3">
              <Badge variant="secondary" className="font-mono uppercase tracking-wider">
                FAQ
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-foreground">
                Quick Answers
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Start free demos instantly or sign up to track your band progress.
              </p>
            </div>

            <div className="lg:col-span-8">
              <Accordion
                type="single"
                collapsible
                defaultValue="faq-0"
                className="border-t border-border"
              >
                {FAQ_ITEMS.map((item, idx) => (
                  <AccordionItem key={item.q} value={`faq-${idx}`}>
                    <AccordionTrigger className="text-sm sm:text-base font-bold text-foreground hover:no-underline hover:text-primary py-5">
                      {item.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground leading-relaxed max-w-2xl pb-5">
                      {item.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>

          <Card className="relative rounded-3xl bg-gradient-to-br from-[#070B14] via-brand-900 to-[#0B1324] text-white border-0 p-6 sm:p-10 lg:p-14 overflow-hidden shadow-2xl">
            <div aria-hidden="true" className="absolute inset-0 bg-editorial-grid-dark opacity-70" />
            <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-xl">
                <Badge className="bg-mint-500/15 text-mint-300 border-mint-500/30 font-mono uppercase tracking-widest">
                  Begin Free Today
                </Badge>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
                  Know what to work on next.
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Launch timed Reading &amp; Listening simulations or explore Band 8.5 models now.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0 w-full sm:w-auto">
                <Button asChild size="lg" variant="mint" className="w-full sm:w-auto rounded-full px-7 h-11 sm:h-12 font-semibold">
                  <Link to="/register">Create Free Account</Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto rounded-full px-6 h-11 sm:h-12 bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white"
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
