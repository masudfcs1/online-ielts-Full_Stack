import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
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
import { cn } from '@/utils/format';

type ConsoleTab = 'READING' | 'WRITING' | 'SPEAKING' | 'ANALYTICS';

export function HeroExamWorkbench() {
  const [activeTab, setActiveTab] = useState<ConsoleTab>('READING');
  const [selectedTfng, setSelectedTfng] = useState<'TRUE' | 'FALSE' | 'NOT GIVEN' | null>('FALSE');

  return (
    <div className="relative max-w-5xl mx-auto">
      {/* Subtle studio ambient aura behind the product console */}
      <div
        aria-hidden="true"
        className="absolute -inset-x-6 -top-6 -bottom-8 rounded-[32px] bg-gradient-to-b from-brand-500/[0.08] via-mint-500/[0.06] to-transparent blur-2xl pointer-events-none"
      />

      <div className="relative rounded-2xl bg-white shadow-[0_32px_90px_-24px_rgba(15,23,42,0.22)] ring-1 ring-slate-900/[0.08] overflow-hidden">
        {/* Top Browser / Application Bar */}
        <div className="px-4 sm:px-6 py-3 bg-[#090F1E] text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            </span>
            <span className="hidden sm:inline-block h-3.5 w-px bg-white/15" />
            <span className="text-[11px] font-mono text-slate-300 tracking-wide">
              LexisBand Studio · Academic Simulation #01
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] text-mint-300">
              <Clock className="h-3 w-3" /> 19:42
            </span>
            <span className="rounded-full bg-brand-600 px-3 py-1 font-mono text-[11px] font-semibold text-white">
              Est. Band 7.5
            </span>
          </div>
        </div>

        {/* Sub-Toolbar Tabs */}
        <div className="px-4 sm:px-6 py-2.5 bg-slate-50/90 border-b border-slate-200/70 flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-1"
            role="tablist"
            aria-label="Interactive workspace preview tabs"
          >
            {(
              [
                { id: 'READING', label: 'Split-Screen Reading', icon: BookOpen },
                { id: 'WRITING', label: 'AI Writing Grader', icon: PenTool },
                { id: 'SPEAKING', label: 'Speaking Studio', icon: Mic },
                { id: 'ANALYTICS', label: 'Band Telemetry', icon: BarChart3 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                    isActive
                      ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-900/10'
                      : 'text-slate-500 hover:text-slate-900'
                  )}
                >
                  <Icon className="h-3.5 w-3.5 text-brand-600" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <Link
            to="/demo"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800"
          >
            Launch Full Demo Hub <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Panoramic Workspace Body */}
        <div className="min-h-[360px] bg-white">
          <AnimatePresence mode="wait" initial={false}>
            {activeTab === 'READING' && (
              <motion.div
                key="reading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80"
              >
                {/* Left Pane: Passage */}
                <div className="lg:col-span-6 p-6 sm:p-8 bg-[#FCFCFA] space-y-4 text-left">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider font-semibold text-slate-500">
                      Passage 1 · Paragraphs A–B
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800 bg-amber-100/80 px-2.5 py-0.5 rounded-full">
                      <Highlighter className="h-3 w-3" /> Highlight Active
                    </span>
                  </div>

                  <h3 className="font-serif text-xl font-bold text-slate-950">
                    Can Vertical Forests Outperform Reflective Roofs?
                  </h3>

                  <div className="space-y-3 font-serif text-[14.5px] leading-relaxed text-slate-700">
                    <p>
                      <span className="font-sans font-bold text-xs text-brand-700 mr-2">A</span>
                      Across megacities in South Asia, urban planners once treated high-albedo white
                      roofs as a universal fix, yet field measurements show they{' '}
                      <mark className="rounded px-1 bg-amber-200/85 text-slate-950">
                        lose up to thirty percent of their cooling efficiency within two monsoon seasons
                      </mark>{' '}
                      due to soot accumulation.
                    </p>
                    <p>
                      <span className="font-sans font-bold text-xs text-brand-700 mr-2">B</span>
                      By contrast,{' '}
                      <span className="underline decoration-mint-500 decoration-2 underline-offset-4 font-medium text-slate-900">
                        evapotranspiration
                      </span>{' '}
                      from vegetated vertical facades lowers interior wall heat by up to 11°C.
                    </p>
                  </div>

                  <div className="pt-2 flex items-center gap-2 text-[11px] text-mint-800 bg-mint-50/90 px-3 py-2 rounded-lg">
                    <strong className="font-semibold">Glossary Chip:</strong>
                    <span>evapotranspiration · মাটি ও পাতার বাষ্পীভবন</span>
                  </div>
                </div>

                {/* Right Pane: Interactive Question + Navigator */}
                <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6 text-left">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand-700">
                        True / False / Not Given · Interactive Check
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">1 mark</span>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-start gap-2.5">
                        <span className="h-6 w-6 rounded-md bg-slate-950 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                          1
                        </span>
                        <p className="text-sm font-semibold text-slate-900 leading-snug">
                          Reflective white roofs maintain full cooling efficiency for five years in
                          humid coastal cities.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2 pl-8">
                        {(['TRUE', 'FALSE', 'NOT GIVEN'] as const).map((choice) => {
                          const picked = selectedTfng === choice;
                          return (
                            <button
                              key={choice}
                              type="button"
                              onClick={() => setSelectedTfng(choice)}
                              className={cn(
                                'px-4 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ring-1',
                                picked
                                  ? choice === 'FALSE'
                                    ? 'bg-mint-600 text-white ring-mint-600 shadow-xs'
                                    : 'bg-red-600 text-white ring-red-600'
                                  : 'bg-white text-slate-700 ring-slate-200 hover:ring-slate-400'
                              )}
                            >
                              {choice}
                            </button>
                          );
                        })}
                      </div>

                      {selectedTfng && (
                        <div
                          className={cn(
                            'ml-8 rounded-xl p-3 text-xs flex items-start gap-2',
                            selectedTfng === 'FALSE'
                              ? 'bg-mint-50 text-mint-900'
                              : 'bg-red-50 text-red-900'
                          )}
                        >
                          {selectedTfng === 'FALSE' ? (
                            <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                          )}
                          <span>
                            <strong>
                              {selectedTfng === 'FALSE'
                                ? 'Verified Answer: FALSE.'
                                : 'Re-check Paragraph A.'}
                            </strong>{' '}
                            Losing 30% cooling efficiency within two monsoons directly contradicts
                            retaining full efficiency for five years.
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Realistic Exam Question Palette */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <span
                          key={num}
                          className={cn(
                            'h-7 w-7 rounded-md font-mono text-xs font-bold flex items-center justify-center',
                            num === 1
                              ? 'bg-brand-600 text-white'
                              : num < 4
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-100 text-slate-500'
                          )}
                        >
                          {num}
                        </span>
                      ))}
                    </div>
                    <Link
                      to="/demo/reading"
                      className="text-xs font-semibold text-brand-700 hover:underline"
                    >
                      Open Full 8-Question Demo →
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'WRITING' && (
              <motion.div
                key="writing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 text-left"
              >
                <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider font-semibold text-slate-500">
                      Inline Candidate Draft vs AI Upgrade
                    </span>
                    <span className="font-mono text-xs text-slate-500">274 words · Target 250+</span>
                  </div>
                  <div className="space-y-3 text-sm leading-relaxed text-slate-700 bg-slate-50/70 rounded-xl p-5">
                    <p>
                      Many cities{' '}
                      <span className="line-through text-rose-700 bg-rose-100/70 px-1 rounded">
                        build big roads for cars
                      </span>{' '}
                      <span className="text-mint-800 bg-mint-100/80 px-1.5 py-0.5 rounded font-medium">
                        prioritize highway expansion
                      </span>{' '}
                      instead of funding public transport. Additionally,{' '}
                      <span className="line-through text-rose-700 bg-rose-100/70 px-1 rounded">
                        the amount of commuters have risen
                      </span>{' '}
                      <span className="text-mint-800 bg-mint-100/80 px-1.5 py-0.5 rounded font-medium">
                        the number of rail commuters has risen
                      </span>{' '}
                      since municipal transit subsidies began.
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-500 font-medium">Overall Estimate</p>
                      <p className="font-mono text-3xl font-extrabold text-slate-950">Band 7.5</p>
                    </div>
                    <span className="font-mono text-xs font-bold text-mint-700 bg-mint-50 px-3 py-1 rounded-full">
                      Upgraded to 8.5
                    </span>
                  </div>

                  <div className="space-y-3">
                    {[
                      { label: 'Task Response', score: 7.5 },
                      { label: 'Coherence & Cohesion', score: 7.5 },
                      { label: 'Lexical Resource', score: 8.0 },
                      { label: 'Grammatical Range', score: 7.0 },
                    ].map((c) => (
                      <div key={c.label} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-600 font-medium">{c.label}</span>
                          <span className="font-mono font-bold text-slate-950">
                            {c.score.toFixed(1)}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-brand-600"
                            style={{ width: `${(c.score / 9) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'SPEAKING' && (
              <motion.div
                key="speaking"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 text-left"
              >
                <div className="lg:col-span-6 p-6 sm:p-8 bg-amber-50/35 space-y-4">
                  <span className="font-mono text-[11px] uppercase tracking-wider font-bold text-amber-900">
                    Speaking Part 2 · Cue Card Prompt
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-950">
                    Describe a skill you learned online that proved useful
                  </h3>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                    <li>What the skill was and when you started it</li>
                    <li>How you practiced consistently each week</li>
                    <li>What initial challenge you overcame</li>
                    <li>Why it remains valuable today</li>
                  </ul>
                </div>

                <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900">Recorded Response · 01:48</span>
                      <span className="font-mono font-bold text-brand-700">Band 7.5 Est.</span>
                    </div>
                    <div className="flex items-center gap-1 h-10 bg-slate-50 rounded-xl px-3" aria-hidden="true">
                      {[20, 36, 26, 48, 64, 38, 56, 74, 44, 30, 58, 46, 68, 36, 24, 52, 60, 34, 42, 28, 48, 32].map(
                        (pct, idx) => (
                          <span
                            key={idx}
                            className="flex-1 rounded-full bg-brand-600/85"
                            style={{ height: `${Math.max(24, pct)}%` }}
                          />
                        )
                      )}
                    </div>
                    <p className="font-serif italic text-sm text-slate-700">
                      “Initially debugging syntax felt like a steep learning curve, yet practicing
                      twenty minutes nightly on real city datasets turned it into confidence.”
                    </p>
                  </div>
                  <Link to="/demo/speaking" className="text-xs font-semibold text-brand-700 hover:underline">
                    Record Your Voice in Speaking Studio →
                  </Link>
                </div>
              </motion.div>
            )}

            {activeTab === 'ANALYTICS' && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center text-left"
              >
                <div className="md:col-span-4 space-y-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider font-semibold text-brand-700">
                    Band Telemetry
                  </span>
                  <h3 className="text-3xl font-extrabold font-mono text-slate-950">7.5 Overall</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Computed from 14 completed sections, 32.5 practice hours, and weak-question
                    type diagnostics stored in PostgreSQL.
                  </p>
                </div>
                <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { skill: 'Listening', band: '8.0', acc: '88% accuracy' },
                    { skill: 'Reading', band: '7.5', acc: '82% accuracy' },
                    { skill: 'Writing', band: '7.0', acc: '+1.0 trend' },
                    { skill: 'Speaking', band: '7.5', acc: 'Part 2 & 3' },
                  ].map((s) => (
                    <div key={s.skill} className="rounded-xl bg-slate-50 p-4 space-y-1">
                      <p className="text-xs text-slate-500">{s.skill}</p>
                      <p className="font-mono text-2xl font-extrabold text-slate-950">{s.band}</p>
                      <p className="text-[11px] font-medium text-mint-700">{s.acc}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
