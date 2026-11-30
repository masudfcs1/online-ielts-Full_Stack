import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Highlighter,
  Mic,
  PenTool,
  Sparkles,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { cn } from '@/utils/format';

type WorkbenchTab = 'READING' | 'WRITING' | 'SPEAKING';

export function HeroExamWorkbench() {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('READING');
  const [selectedTfng, setSelectedTfng] = useState<'TRUE' | 'FALSE' | 'NOT GIVEN' | null>('FALSE');

  return (
    <div className="relative lg:pl-4 pb-6">
      {/* Subtle layered studio ambient backlight */}
      <div
        aria-hidden="true"
        className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-brand-600/12 via-mint-500/10 to-brand-400/10 blur-2xl pointer-events-none"
      />

      {/* Main MacBook / CBT Browser Chrome Window */}
      <div className="relative rounded-2xl border border-slate-200/90 bg-white shadow-[0_32px_80px_-20px_rgba(15,23,42,0.18)] overflow-hidden">
        {/* Top Bar */}
        <div className="px-4 py-3 bg-[#0B1324] text-white flex items-center justify-between gap-2 border-b border-slate-800/90">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            </span>
            <span className="hidden sm:inline-block ml-1 text-[11px] font-mono text-slate-300 tracking-wide">
              lexisband.cbt / exam-room
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-mint-300">
              <Clock className="h-3 w-3" /> 19:42 remaining
            </span>
            <span className="rounded-full bg-brand-500 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white">
              Band 7.5+
            </span>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="px-4 py-2.5 bg-slate-50/90 border-b border-slate-200/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1" role="tablist" aria-label="Simulator preview modes">
            {(
              [
                { id: 'READING', label: 'Reading CBT', icon: BookOpen },
                { id: 'WRITING', label: 'Writing Grader', icon: PenTool },
                { id: 'SPEAKING', label: 'Speaking Cue', icon: Mic },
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
                      ? 'bg-white text-slate-950 shadow-sm border border-slate-200/90'
                      : 'text-slate-500 hover:text-slate-800'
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
            className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 hover:text-brand-800"
          >
            Interactive Demos <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>

        {/* Dynamic Workbench Stage */}
        <div className="p-5 sm:p-6 min-h-[355px] flex flex-col justify-between bg-white">
          <AnimatePresence mode="wait" initial={false}>
            {activeTab === 'READING' && (
              <motion.div
                key="reading"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="space-y-4"
              >
                {/* Passage Excerpt */}
                <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-semibold uppercase tracking-wider text-slate-700">
                      Passage A · Urban Microclimates
                    </span>
                    <span className="inline-flex items-center gap-1 text-amber-800 font-medium bg-amber-100/70 px-2 py-0.5 rounded-full">
                      <Highlighter className="h-3 w-3" /> Evidence Marked
                    </span>
                  </div>
                  <p className="font-serif text-[14px] leading-relaxed text-slate-800">
                    “Urban planners once treated high-albedo white roofs as a universal fix, yet
                    field measurements reveal they{' '}
                    <mark className="rounded px-1 bg-amber-200/80 text-slate-950">
                      lose up to thirty percent of their cooling efficiency within two monsoon seasons
                    </mark>{' '}
                    due to dust accumulation.”
                  </p>
                </div>

                {/* Live Interactive TFNG Mini-Question */}
                <div className="rounded-xl border border-slate-200 p-4 space-y-3 bg-white">
                  <div className="flex items-start gap-2.5">
                    <span className="h-5 w-5 rounded-md bg-brand-600 text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <p className="text-xs sm:text-[13px] font-semibold text-slate-900 leading-snug">
                      Reflective white roofs maintain full cooling efficiency for five years in
                      humid coastal cities.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pl-7">
                    {(['TRUE', 'FALSE', 'NOT GIVEN'] as const).map((choice) => {
                      const picked = selectedTfng === choice;
                      return (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => setSelectedTfng(choice)}
                          className={cn(
                            'px-3.5 py-1.5 rounded-lg border text-[11px] font-mono font-semibold transition-all',
                            picked
                              ? choice === 'FALSE'
                                ? 'bg-mint-600 text-white border-mint-600 shadow-xs'
                                : 'bg-red-600 text-white border-red-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-brand-300'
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
                        'ml-7 rounded-lg px-3 py-2 text-[11px] flex items-start gap-2 border',
                        selectedTfng === 'FALSE'
                          ? 'bg-mint-50 border-mint-200 text-mint-900'
                          : 'bg-red-50 border-red-200 text-red-900'
                      )}
                    >
                      {selectedTfng === 'FALSE' ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-mint-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <span>
                        <strong>{selectedTfng === 'FALSE' ? 'Verified FALSE:' : 'Not quite:'}</strong>{' '}
                        Losing 30% within two monsoons directly contradicts maintaining 100% performance for five years.
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'WRITING' && (
              <motion.div
                key="writing"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-brand-700">
                      Task 2 Criterion Analysis
                    </p>
                    <p className="text-sm font-bold text-slate-900">
                      Public Transit Investment vs Highway Expansion
                    </p>
                  </div>
                  <span className="font-mono text-sm font-extrabold text-mint-700 bg-mint-50 border border-mint-200 px-2.5 py-1 rounded-lg">
                    5.5 → 8.5
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {[
                    { code: 'TR', score: '7.5' },
                    { code: 'CC', score: '7.5' },
                    { code: 'LR', score: '8.0' },
                    { code: 'GRA', score: '7.5' },
                  ].map((c) => (
                    <div
                      key={c.code}
                      className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-center"
                    >
                      <p className="text-[10px] font-semibold text-slate-500">{c.code}</p>
                      <p className="font-mono text-base font-extrabold text-slate-950">{c.score}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-slate-200 p-3.5 space-y-2 text-xs">
                  <p className="font-semibold text-slate-700">Lexical &amp; Cohesion Upgrade</p>
                  <p className="text-red-700 line-through bg-red-50/70 px-2.5 py-1.5 rounded-lg">
                    Cars make a lot of traffic jams and air pollution in big cities.
                  </p>
                  <p className="text-mint-800 font-medium bg-mint-50/90 px-2.5 py-1.5 rounded-lg border border-mint-200/70">
                    ✓ Private vehicle dependency exacerbates chronic congestion and urban emissions.
                  </p>
                </div>
              </motion.div>
            )}

            {activeTab === 'SPEAKING' && (
              <motion.div
                key="speaking"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="space-y-4"
              >
                <div className="rounded-xl border border-amber-200/90 bg-amber-50/55 p-4 space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-900">
                    Part 2 · Cue Card (2:00)
                  </span>
                  <p className="text-sm font-bold text-slate-900">
                    Describe a skill you learned online that proved useful in work or study
                  </p>
                  <ul className="text-xs text-slate-600 space-y-1 pl-4 list-disc">
                    <li>What the skill was and why you selected it</li>
                    <li>How consistently you practiced each week</li>
                    <li>Why it remains practical today</li>
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">Captured Audio · 01:48</span>
                    <span className="font-mono font-bold text-brand-700">Fluency 7.5 · Lexical 8.0</span>
                  </div>
                  <div className="flex items-center gap-1 h-8" aria-hidden="true">
                    {[18, 34, 24, 46, 60, 36, 52, 70, 42, 28, 54, 44, 62, 34, 22, 48, 56, 30, 40, 26].map(
                      (pct, idx) => (
                        <span
                          key={idx}
                          className="flex-1 rounded-full bg-brand-600/85"
                          style={{ height: `${Math.max(25, pct)}%` }}
                        />
                      )
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Idiomatic phrasing (“steep learning curve”) lifted Lexical score; emphasize final consonants on “projects”.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>All 18 IELTS Formats · Server-Enforced Exam Timer</span>
            <Link to="/demo/dashboard" className="font-semibold text-brand-700 hover:underline">
              Dashboard Demo →
            </Link>
          </div>
        </div>
      </div>

      {/* Floating Satellite Card — Bottom Left */}
      <div className="hidden sm:flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md px-4 py-3 shadow-[0_18px_40px_-12px_rgba(15,23,42,0.16)] absolute -bottom-2 -left-4">
        <div className="h-9 w-9 rounded-xl bg-mint-50 text-mint-700 flex items-center justify-center shrink-0">
          <TrendingUp className="h-4 w-4" />
        </div>
        <div>
          <p className="text-[11px] font-semibold text-slate-500 leading-tight">Candidate Gains</p>
          <p className="text-xs font-extrabold text-slate-950 font-mono">+1.5 Band Avg · 4 Wks</p>
        </div>
      </div>

      {/* Floating Satellite Badge — Right Side */}
      <div className="hidden xl:flex items-center gap-2 rounded-full border border-brand-200 bg-white/95 backdrop-blur-md px-3.5 py-2 shadow-card absolute top-24 -right-5">
        <Sparkles className="h-3.5 w-3.5 text-brand-600" />
        <span className="text-[11px] font-bold text-slate-900">EN + বাংলা AI Coach</span>
      </div>
    </div>
  );
}
