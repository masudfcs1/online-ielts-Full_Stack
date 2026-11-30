import { useState } from 'react';
import { Link } from 'react-router-dom';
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

  return (
    <div className="bg-background text-foreground overflow-x-hidden">
      {/* 1. Centered Flagship Hero + Panoramic shadcn CBT Console */}
      <section className="relative bg-gradient-to-b from-[#F4F7FF] via-background to-background pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-28 border-b border-border">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-editorial-dots opacity-60 pointer-events-none"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
          <div className="max-w-3xl mx-auto text-center space-y-5 sm:space-y-6">
            <Badge
              variant="outline"
              className="rounded-full bg-background/90 px-3.5 sm:px-4 py-1.5 shadow-soft text-[11px] sm:text-xs font-semibold text-foreground/80 whitespace-normal text-center leading-snug"
            >
              <span className="h-2 w-2 rounded-full bg-mint-600 animate-pulse shrink-0" />
              <span>2026 Computer-Delivered IELTS Suite · Academic &amp; General Training</span>
            </Badge>

            <h1 className="text-[2rem] leading-[1.08] sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.035em] text-foreground">
              Score <span className="text-primary">Band 8.0+</span> with Real Exam Simulation &amp;{' '}
              <span className="font-serif italic font-semibold text-foreground/80">
                AI Precision.
              </span>
            </h1>

            <p className="text-sm sm:text-lg lg:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              Practice inside a true split-screen CBT exam room across all 18 Reading &amp; Listening
              formats, sharpen essays with 4-criterion AI diagnostics, and master weak areas with{' '}
              <span className="text-foreground font-semibold">EN + বাংলা</span> coaching.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link to="/register" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full sm:w-auto rounded-full px-7 h-11 sm:h-12 text-[15px] shadow-[0_14px_30px_-8px_rgba(37,99,235,0.48)]"
                >
                  Start Free Practice
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/demo" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto rounded-full px-6 h-11 sm:h-12 text-[15px] bg-background shadow-soft"
                >
                  <Play className="h-3.5 w-3.5 text-primary fill-primary" />
                  Explore Demo Tests
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground pt-1">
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

          <HeroExamWorkbench />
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <Card className="lg:col-span-7 bg-muted/35 border-border/80 flex flex-col justify-between p-5 sm:p-7 lg:p-9 gap-6 sm:gap-7">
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
              <Card className="p-6 shadow-soft space-y-3.5 text-sm text-foreground/85">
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
              </Card>
            ) : (
              <Card className="p-6 shadow-soft border-destructive/25 space-y-3.5 text-sm text-foreground/85">
                <p className="flex gap-3 items-start">
                  <Clock className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                  Strict exam countdown timer with automatic section submission.
                </p>
                <p className="flex gap-3 items-start">
                  <Clock className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                  Single-play audio restriction and locked transcripts during active exam.
                </p>
                <p className="flex gap-3 items-start">
                  <Clock className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                  Answers &amp; explanations stay hidden until full submission completes.
                </p>
              </Card>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>Server-validated attempt timing &amp; answer-key isolation</span>
              <Button asChild variant="link" size="sm" className="px-0 h-auto font-semibold">
                <Link to="/demo/reading">Try Reading Simulator →</Link>
              </Button>
            </div>
          </Card>

          <Card className="lg:col-span-5 shadow-card border-border/80 flex flex-col justify-between p-5 sm:p-7 lg:p-9 gap-6 sm:gap-7">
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
                    Engineered for university degrees and medical/professional registration. Pairs
                    dense academic passages with Writing Task 1 charts, maps &amp; process diagrams.
                  </p>
                  <Badge
                    variant="brand"
                    className="w-full justify-start py-2.5 px-3.5 rounded-xl font-medium whitespace-normal text-left h-auto leading-snug"
                  >
                    Includes: Full Academic Mock #01 · Archive 2025 · 15 Reading Drills
                  </Badge>
                </div>
              ) : (
                <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                  <p>
                    Built for migration and international career visas. Features realistic workplace
                    safety handbooks and schedules plus Formal &amp; Semi-formal Task 1 letters.
                  </p>
                  <Badge
                    variant="mint"
                    className="w-full justify-start py-2.5 px-3.5 rounded-xl font-medium whitespace-normal text-left h-auto leading-snug"
                  >
                    Includes: Workplace Handbook GT · Tool Library Archive · Letter Models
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
      </section>

      {/* 5. Deep Obsidian AI Writing & Essay Rewriter Studio */}
      <section className="relative py-16 sm:py-20 lg:py-28 bg-[#070B14] text-white overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 bg-editorial-grid-dark opacity-90" />
        <div
          aria-hidden="true"
          className="absolute -top-32 right-0 h-96 w-96 rounded-full bg-primary/20 blur-3xl pointer-events-none"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <Badge className="bg-mint-500/15 text-mint-300 border-mint-500/30 font-mono">
              <Sparkles className="h-3.5 w-3.5" /> AI Writing &amp; Speaking Lab
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] leading-[1.08]">
              Pinpoint Every Grammar Slip &amp; Upgrade Essays to Band 8.5
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Submit Writing Task 1 or Task 2 drafts and receive criterion scores aligned to official
              Cambridge descriptors, inline sentence rewrites, and targeted vocabulary replacements.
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
              Complete Learning Suite
            </Badge>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.025em] text-foreground">
              Diagnostics, Study Roadmaps, Bilingual Tutor &amp; Vocabulary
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
                Transparent Plans With Local BDT &amp; Global USD Support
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
                  'flex flex-col justify-between relative transition-all',
                  plan.isPopular
                    ? 'border-primary ring-2 ring-primary/15 shadow-[0_24px_54px_-16px_rgba(37,99,235,0.22)]'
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
              Candidate Stories
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-foreground">
              Trusted Across Academic &amp; General Training Aspirants
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
            {TESTIMONIALS.map((item) => (
              <Card
                key={item.name}
                className="shadow-card border-border/80 flex flex-col justify-between p-5 sm:p-7 gap-5 sm:gap-6"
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
                Common Questions
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Launch public demo simulations freely or register an account to save mock history
                and personalized weekly plans.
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
                  Ready to Know Your Real IELTS Band?
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Open full computer-delivered Reading &amp; Listening simulations, explore all 18
                  question formats, and review annotated Band 8.5 Writing models.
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
