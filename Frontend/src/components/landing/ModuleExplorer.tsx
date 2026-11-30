import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, Headphones, Mic, PenTool, Play } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Progress,
  Separator,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui';

const MODULES = [
  {
    id: 'reading',
    num: '01',
    title: 'IELTS Reading',
    tagline: 'Split-screen passages, 15 formats & instant Bengali glossary',
    to: '/demo/reading',
    icon: BookOpen,
    previewTitle: 'Academic & General Training Passages',
    highlights: [
      'Highlight text in yellow, mint, or rose cleanly during passage analysis',
      'Inline vocabulary definitions in English & বাংলা during Practice Mode',
      'Click paragraph jump pills on results review to verify exact evidence lines',
    ],
    metaLabel: '15 Question Formats · CBT Split View',
  },
  {
    id: 'listening',
    num: '02',
    title: 'IELTS Listening',
    tagline: 'Sections 1–4 with accent profiles, maps & distractor traps',
    to: '/demo/listening',
    icon: Headphones,
    previewTitle: 'Audio Player & Synchronized Transcripts',
    highlights: [
      'Form Completion, Note Completion, Map Labelling & Multiple Selection',
      'Replay & speed controls in Practice Mode vs strict single-play in Exam Mode',
      'Speaker-labeled study transcripts unlock immediately after submission',
    ],
    metaLabel: 'Sections 1–4 · Distractor Training',
  },
  {
    id: 'writing',
    num: '03',
    title: 'IELTS Writing',
    tagline: 'Rich-text studio, 4-criterion rubric & Band 8.5 essay rewriter',
    to: '/demo/writing',
    icon: PenTool,
    previewTitle: 'Task 1 Charts/Letters & Task 2 Essay Studio',
    highlights: [
      'Live word counter, optional countdown timer & PostgreSQL draft autosave',
      'Annotated Band 8.0–8.5 Model Answers built right inside the prompt drawer',
      'Line-by-line grammar corrections and vocabulary upgrade diffs',
    ],
    metaLabel: 'Academic & GT Task 1 + Task 2',
  },
  {
    id: 'speaking',
    num: '04',
    title: 'IELTS Speaking',
    tagline: 'Parts 1–3 cue cards, live mic waveform & AI examiner follow-ups',
    to: '/demo/speaking',
    icon: Mic,
    previewTitle: 'Interactive Cue Card & Examiner Flow',
    highlights: [
      '60-second preparation timer & 2-minute Cue Card recording capture',
      'Expandable Band 8.5 sample spoken responses with topic vocabulary',
      'Interactive Part 3 two-way follow-up prompts with AI Examiner mode',
    ],
    metaLabel: 'Parts 1, 2 & 3 · Audio Waveform',
  },
] as const;

export function ModuleExplorer() {
  return (
    <Tabs defaultValue="reading" className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
      <TabsList className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-col h-auto w-full items-stretch justify-start bg-transparent p-0 gap-3">
        {MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <TabsTrigger
              key={mod.id}
              value={mod.id}
              className="group w-full h-auto justify-start items-start text-left p-4 sm:p-5 rounded-2xl border border-border/80 bg-card/85 shadow-none transition-all data-[state=active]:bg-card data-[state=active]:border-primary/50 data-[state=active]:ring-1 data-[state=active]:ring-primary/20 data-[state=active]:shadow-[0_14px_34px_-14px_rgba(37,99,235,0.22)] flex gap-3.5 whitespace-normal"
            >
              <div className="h-10 w-10 rounded-xl bg-muted text-primary group-data-[state=active]:bg-primary group-data-[state=active]:text-primary-foreground transition-colors flex items-center justify-center shrink-0">
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-foreground">{mod.title}</span>
                  <span className="font-mono text-[11px] font-bold text-muted-foreground shrink-0">
                    {mod.num}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed font-normal">
                  {mod.tagline}
                </p>
              </div>
            </TabsTrigger>
          );
        })}
      </TabsList>

      <div className="lg:col-span-7 min-w-0">
        {MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <TabsContent
              key={mod.id}
              value={mod.id}
              className="m-0 w-full h-full data-[state=active]:flex data-[state=inactive]:hidden"
            >
              <Card className="w-full h-full flex flex-col justify-between shadow-card border-border/80">
                <CardHeader className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60">
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <div className="h-11 w-11 rounded-xl bg-slate-950 text-white flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5 text-mint-400" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-primary font-semibold block">
                        {mod.metaLabel}
                      </span>
                      <CardTitle className="text-lg sm:text-xl font-bold mt-0.5 leading-snug">
                        {mod.previewTitle}
                      </CardTitle>
                    </div>
                  </div>
                  <Button asChild size="sm" className="w-full sm:w-auto shrink-0">
                    <Link to={mod.to}>
                      Launch Demo <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </CardHeader>

                <CardContent className="p-5 sm:p-6 space-y-5 flex-1">
                  <ul className="space-y-2.5">
                    {mod.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-foreground/85">
                        <Check className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <Card className="bg-muted/40 border-border/80 shadow-none p-4 space-y-2.5">
                    {mod.id === 'reading' && (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground">
                          <span>GLOSSARY CHIP · INLINE BILINGUAL AID</span>
                          <Badge variant="mint" className="font-mono">
                            Paragraph ¶B
                          </Badge>
                        </div>
                        <p className="font-serif text-sm text-foreground/90 leading-relaxed">
                          “…<Badge variant="mint" className="mx-1 font-sans">evapotranspiration</Badge>{' '}
                          lowers interior wall heat by 11°C…” →{' '}
                          <span className="text-xs font-sans text-mint-800 font-medium">
                            বাংলা: বাষ্পীভবনের মাধ্যমে তাপমাত্রা হ্রাস
                          </span>
                        </p>
                      </>
                    )}

                    {mod.id === 'listening' && (
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-2 font-semibold text-foreground">
                            <span className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                              <Play className="h-3 w-3 ml-0.5" />
                            </span>
                            Section 1 · Coordinator Dialogue
                          </span>
                          <Badge variant="secondary" className="font-mono">
                            1.0x · British
                          </Badge>
                        </div>
                        <Progress value={68} className="h-2" />
                        <p className="text-xs text-muted-foreground font-mono">
                          [00:29] “...refundable smartcard deposit is £15.” → Answer: <strong>15</strong>
                        </p>
                      </div>
                    )}

                    {mod.id === 'writing' && (
                      <div className="space-y-2 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-muted-foreground">
                          <span>WORD COUNT: 274 / 250 MIN</span>
                          <Badge variant="brand" className="font-mono">
                            TARGET: BAND 8.5
                          </Badge>
                        </div>
                        <p className="text-destructive line-through">
                          Governments should spend more money on buses and trains.
                        </p>
                        <p className="text-mint-800 font-semibold">
                          ✓ Municipal authorities should allocate greater capital to rapid transit corridors.
                        </p>
                      </div>
                    )}

                    {mod.id === 'speaking' && (
                      <div className="space-y-2 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-muted-foreground">
                          <span>PART 2 CUE CARD MONOLOGUE</span>
                          <span className="text-mint-700 font-bold">
                            FLUENCY 7.5 · PRONUNCIATION 7.5
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                          {[
                            { label: 'Fluency', val: '7.5' },
                            { label: 'Lexical', val: '8.0' },
                            { label: 'Grammar', val: '7.0' },
                            { label: 'Pronun.', val: '7.5' },
                          ].map((m) => (
                            <Card key={m.label} className="p-2 text-center shadow-none">
                              <span className="block text-[10px] text-muted-foreground">
                                {m.label}
                              </span>
                              <span className="font-mono font-bold text-foreground">{m.val}</span>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}
                  </Card>
                </CardContent>

                <Separator />

                <CardFooter className="py-4 px-5 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span>Open any public sample directly:</span>
                  <div className="flex flex-wrap gap-3 font-semibold">
                    {MODULES.map((m) => (
                      <Link
                        key={m.id}
                        to={m.to}
                        className="text-foreground/80 hover:text-primary transition-colors"
                      >
                        {m.title.replace('IELTS ', '')}
                      </Link>
                    ))}
                  </div>
                </CardFooter>
              </Card>
            </TabsContent>
          );
        })}
      </div>
    </Tabs>
  );
}
