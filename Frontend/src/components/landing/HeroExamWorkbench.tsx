import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Highlighter,
  Mic,
  PenTool,
  XCircle,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Progress,
  Separator,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui';
import { cn } from '@/lib/utils';

export function HeroExamWorkbench() {
  const [selectedTfng, setSelectedTfng] = useState<'TRUE' | 'FALSE' | 'NOT GIVEN' | null>('FALSE');

  return (
    <div className="relative max-w-5xl mx-auto">
      <div
        aria-hidden="true"
        className="absolute -inset-x-6 -top-6 -bottom-10 rounded-[36px] bg-gradient-to-b from-primary/15 via-mint-500/10 to-transparent blur-2xl pointer-events-none"
      />

      <Card className="relative overflow-hidden rounded-2xl border border-border/90 ring-1 ring-slate-950/5 bg-card shadow-[0_38px_100px_-24px_rgba(15,23,42,0.24)]">
        {/* Top Application Window Chrome */}
        <div className="px-4 sm:px-6 py-3 bg-[#090F1E] text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/85" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-300/85" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/85" />
            </span>
            <Separator orientation="vertical" className="hidden sm:inline-block h-3.5 bg-white/15" />
            <span className="text-[11px] font-mono text-slate-300 tracking-wide">
              ScholarBand CBT · Academic Mock #01
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 text-[10px] font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Auto-save active
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Badge className="bg-white/10 text-mint-300 border-white/10 font-mono text-[11px]">
              <Clock className="h-3 w-3" /> 19:42
            </Badge>
            <Badge className="bg-primary text-primary-foreground font-mono text-[11px]">
              Est. Band 7.5
            </Badge>
          </div>
        </div>

        <Tabs defaultValue="reading" className="w-full">
          {/* Sub-Toolbar Tabs */}
          <div className="px-4 sm:px-6 py-2.5 bg-muted/50 border-b border-border/80 flex flex-wrap items-center justify-between gap-3">
            <TabsList className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto h-auto bg-muted p-1">
              <TabsTrigger value="reading" className="text-[11px] sm:text-xs font-semibold py-2 sm:py-1 whitespace-normal sm:whitespace-nowrap">
                <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>Split-Screen Reading</span>
              </TabsTrigger>
              <TabsTrigger value="writing" className="text-[11px] sm:text-xs font-semibold py-2 sm:py-1 whitespace-normal sm:whitespace-nowrap">
                <PenTool className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>AI Writing Grader</span>
              </TabsTrigger>
              <TabsTrigger value="speaking" className="text-[11px] sm:text-xs font-semibold py-2 sm:py-1 whitespace-normal sm:whitespace-nowrap">
                <Mic className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>Speaking Studio</span>
              </TabsTrigger>
              <TabsTrigger value="analytics" className="text-[11px] sm:text-xs font-semibold py-2 sm:py-1 whitespace-normal sm:whitespace-nowrap">
                <BarChart3 className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>Band Telemetry</span>
              </TabsTrigger>
            </TabsList>

            <Button asChild variant="link" size="sm" className="px-0 h-auto text-xs font-semibold">
              <Link to="/demo">
                Launch Full Demo Hub <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <div className="min-h-[360px] bg-card">
            <TabsContent value="reading" className="m-0">
              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border">
                {/* Left Pane: Passage */}
                <div className="lg:col-span-6 p-4 sm:p-6 lg:p-8 bg-muted/20 space-y-4 text-left">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">
                      Passage 1 · Paragraphs A–B
                    </span>
                    <Badge variant="amber" className="rounded-full">
                      <Highlighter className="h-3 w-3" /> Highlight Active
                    </Badge>
                  </div>

                  <h3 className="font-serif text-lg sm:text-xl font-bold text-foreground">
                    Can Vertical Forests Outperform Reflective Roofs?
                  </h3>

                  <div className="space-y-3 font-serif text-[14.5px] leading-relaxed text-foreground/85">
                    <p>
                      <span className="font-sans font-bold text-xs text-primary mr-2">A</span>
                      High-albedo white roofs{' '}
                      <mark className="rounded px-1 bg-amber-200/85 text-foreground">
                        lose 30% cooling efficiency within two monsoon seasons
                      </mark>{' '}
                      due to urban soot.
                    </p>
                    <p>
                      <span className="font-sans font-bold text-xs text-primary mr-2">B</span>
                      By contrast,{' '}
                      <span className="underline decoration-mint-500 decoration-2 underline-offset-4 font-medium text-foreground">
                        evapotranspiration
                      </span>{' '}
                      from green facades cools interior walls by up to 11°C.
                    </p>
                  </div>

                  <div className="pt-1">
                    <Badge variant="mint" className="py-1.5 px-3 rounded-lg font-normal whitespace-normal text-left leading-relaxed">
                      <span>
                        <strong className="font-semibold mr-1">Glossary:</strong>
                        evapotranspiration · মাটি ও পাতার বাষ্পীভবন
                      </span>
                    </Badge>
                  </div>
                </div>

                {/* Right Pane: Interactive Question + Navigator */}
                <div className="lg:col-span-6 p-4 sm:p-6 lg:p-8 flex flex-col justify-between gap-6 text-left">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
                        True / False / Not Given · Live Check
                      </span>
                      <Badge variant="secondary" className="font-mono">
                        1 mark
                      </Badge>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-start gap-2.5">
                        <span className="h-6 w-6 rounded-md bg-slate-950 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                          1
                        </span>
                        <p className="text-sm font-semibold text-foreground leading-snug">
                          Reflective white roofs maintain full cooling efficiency for five years in
                          humid coastal cities.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2 pl-0 sm:pl-8">
                        {(['TRUE', 'FALSE', 'NOT GIVEN'] as const).map((choice) => {
                          const picked = selectedTfng === choice;
                          return (
                            <Button
                              key={choice}
                              type="button"
                              size="sm"
                              variant={
                                picked ? (choice === 'FALSE' ? 'mint' : 'destructive') : 'outline'
                              }
                              onClick={() => setSelectedTfng(choice)}
                              className="font-mono text-xs"
                            >
                              {choice}
                            </Button>
                          );
                        })}
                      </div>

                      {selectedTfng && (
                        <div
                          className={cn(
                            'ml-0 sm:ml-8 rounded-lg p-3 text-xs flex items-start gap-2 border',
                            selectedTfng === 'FALSE'
                              ? 'bg-mint-50 border-mint-200 text-mint-900'
                              : 'bg-destructive/10 border-destructive/20 text-destructive'
                          )}
                        >
                          {selectedTfng === 'FALSE' ? (
                            <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                          )}
                          <span>
                            <strong>
                              {selectedTfng === 'FALSE'
                                ? 'Verified: FALSE.'
                                : 'Re-check Paragraph A.'}
                            </strong>{' '}
                            30% cooling loss in two monsoons contradicts retaining full efficiency
                            for five years.
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <span
                          key={num}
                          className={cn(
                            'h-7 w-7 rounded-md font-mono text-xs font-bold flex items-center justify-center',
                            num === 1
                              ? 'bg-primary text-primary-foreground'
                              : num < 4
                                ? 'bg-slate-900 text-white'
                                : 'bg-muted text-muted-foreground'
                          )}
                        >
                          {num}
                        </span>
                      ))}
                    </div>
                    <Button asChild variant="link" size="sm" className="px-0 text-xs font-semibold">
                      <Link to="/demo/reading">Open Full 8-Question Demo →</Link>
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="writing" className="m-0">
              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border text-left">
                <div className="lg:col-span-7 p-4 sm:p-6 lg:p-8 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">
                      Inline Candidate Draft vs AI Upgrade
                    </span>
                    <Badge variant="secondary" className="font-mono">
                      274 words · Target 250+
                    </Badge>
                  </div>
                  <div className="space-y-3 text-sm leading-relaxed text-foreground/85 bg-muted/40 border border-border rounded-xl p-5">
                    <p>
                      Many cities{' '}
                      <span className="line-through text-destructive bg-destructive/10 px-1 rounded">
                        build big roads for cars
                      </span>{' '}
                      <span className="text-mint-800 bg-mint-100/80 px-1.5 py-0.5 rounded font-medium">
                        prioritize highway expansion
                      </span>{' '}
                      instead of funding public transport. Additionally,{' '}
                      <span className="line-through text-destructive bg-destructive/10 px-1 rounded">
                        the amount of commuters have risen
                      </span>{' '}
                      <span className="text-mint-800 bg-mint-100/80 px-1.5 py-0.5 rounded font-medium">
                        the number of rail commuters has risen
                      </span>{' '}
                      since municipal transit subsidies began.
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-5 p-4 sm:p-6 lg:p-8 flex flex-col justify-between gap-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium">Overall Estimate</p>
                      <p className="font-mono text-3xl font-extrabold text-foreground">Band 7.5</p>
                    </div>
                    <Badge variant="mint" className="font-mono">
                      Upgraded to 8.5
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    {[
                      { label: 'Task Response', score: 7.5 },
                      { label: 'Coherence & Cohesion', score: 7.5 },
                      { label: 'Lexical Resource', score: 8.0 },
                      { label: 'Grammatical Range', score: 7.0 },
                    ].map((c) => (
                      <div key={c.label} className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground font-medium">{c.label}</span>
                          <span className="font-mono font-bold text-foreground">
                            {c.score.toFixed(1)}
                          </span>
                        </div>
                        <Progress value={(c.score / 9) * 100} className="h-1.5" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="speaking" className="m-0">
              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border text-left">
                <div className="lg:col-span-6 p-4 sm:p-6 lg:p-8 bg-amber-50/40 space-y-4">
                  <Badge variant="amber" className="font-mono">
                    Speaking Part 2 · Cue Card Prompt
                  </Badge>
                  <h3 className="text-lg font-extrabold text-foreground">
                    Describe a skill you learned online that proved useful
                  </h3>
                  <ul className="space-y-1.5 text-sm text-muted-foreground list-disc pl-5">
                    <li>What the skill was and when you started it</li>
                    <li>How you practiced consistently each week</li>
                    <li>What initial challenge you overcame</li>
                    <li>Why it remains valuable today</li>
                  </ul>
                </div>

                <div className="lg:col-span-6 p-4 sm:p-6 lg:p-8 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-foreground">Recorded Response · 01:48</span>
                      <Badge variant="brand" className="font-mono">
                        Band 7.5 Est.
                      </Badge>
                    </div>
                    <div
                      className="flex items-center gap-1 h-10 bg-muted rounded-xl px-3"
                      aria-hidden="true"
                    >
                      {[20, 36, 26, 48, 64, 38, 56, 74, 44, 30, 58, 46, 68, 36, 24, 52, 60, 34, 42, 28, 48, 32].map(
                        (pct, idx) => (
                          <span
                            key={idx}
                            className="flex-1 rounded-full bg-primary/85"
                            style={{ height: `${Math.max(24, pct)}%` }}
                          />
                        )
                      )}
                    </div>
                    <p className="font-serif italic text-sm text-muted-foreground">
                      “Initially debugging syntax felt like a steep learning curve, yet practicing
                      twenty minutes nightly on real city datasets turned it into confidence.”
                    </p>
                  </div>
                  <Button asChild variant="link" size="sm" className="px-0 self-start">
                    <Link to="/demo/speaking">Record Your Voice in Speaking Studio →</Link>
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="analytics" className="m-0">
              <div className="p-5 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center text-left">
                <div className="md:col-span-4 space-y-2">
                  <Badge variant="brand" className="font-mono">
                    Band Telemetry
                  </Badge>
                  <h3 className="text-3xl font-extrabold font-mono text-foreground">7.5 Overall</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    14 completed sections · 32.5 hrs study · Live weak-type diagnostics.
                  </p>
                </div>
                <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { skill: 'Listening', band: '8.0', acc: '88% accuracy' },
                    { skill: 'Reading', band: '7.5', acc: '82% accuracy' },
                    { skill: 'Writing', band: '7.0', acc: '+1.0 trend' },
                    { skill: 'Speaking', band: '7.5', acc: 'Part 2 & 3' },
                  ].map((s) => (
                    <Card key={s.skill} className="p-4 shadow-none bg-muted/40 space-y-1">
                      <p className="text-xs text-muted-foreground">{s.skill}</p>
                      <p className="font-mono text-2xl font-extrabold text-foreground">{s.band}</p>
                      <p className="text-[11px] font-medium text-mint-700">{s.acc}</p>
                    </Card>
                  ))}
                </div>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </Card>
    </div>
  );
}
