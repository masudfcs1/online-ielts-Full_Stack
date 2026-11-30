import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BookOpen, Check, Headphones, Mic, PenTool, Play } from 'lucide-react';
import { Button } from '@/components/common';
import { cn } from '@/utils/format';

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
    visualType: 'reading' as const,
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
    visualType: 'listening' as const,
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
    visualType: 'writing' as const,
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
    visualType: 'speaking' as const,
    metaLabel: 'Parts 1, 2 & 3 · Audio Waveform',
  },
];

export function ModuleExplorer() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = MODULES[activeIdx];
  const CurrentIcon = current.icon;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      {/* Left: Crisp Architectural Selector List */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-2.5">
        {MODULES.map((mod, idx) => {
          const Icon = mod.icon;
          const isSelected = idx === activeIdx;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={cn(
                'w-full text-left p-5 rounded-2xl border transition-all flex items-start gap-4 relative',
                isSelected
                  ? 'bg-white border-brand-600/40 shadow-[0_12px_32px_-12px_rgba(37,99,235,0.18)] ring-1 ring-brand-600/20'
                  : 'bg-slate-50/70 border-slate-200/80 hover:bg-white hover:border-slate-300'
              )}
            >
              <div
                className={cn(
                  'h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-colors',
                  isSelected ? 'bg-brand-600 text-white' : 'bg-white border border-slate-200 text-slate-500'
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-slate-950">{mod.title}</span>
                  <span
                    className={cn(
                      'font-mono text-[11px] font-bold',
                      isSelected ? 'text-brand-600' : 'text-slate-400'
                    )}
                  >
                    {mod.num}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{mod.tagline}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right: Interactive UI Showcase Pane */}
      <div className="lg:col-span-7 flex">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="w-full rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card flex flex-col justify-between gap-6"
          >
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-xl bg-slate-950 text-white flex items-center justify-center">
                    <CurrentIcon className="h-5 w-5 text-mint-400" />
                  </div>
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-brand-700 font-semibold">
                      {current.metaLabel}
                    </span>
                    <h3 className="text-xl font-bold text-slate-950">{current.previewTitle}</h3>
                  </div>
                </div>
                <Link to={current.to}>
                  <Button size="sm" variant="primary" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    Launch Demo
                  </Button>
                </Link>
              </div>

              <ul className="space-y-2.5">
                {current.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <Check className="h-4 w-4 text-mint-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {/* Module-Specific Tactile Mini Preview */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-2.5">
                {current.visualType === 'reading' && (
                  <>
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                      <span>GLOSSARY CHIP · INLINE BILINGUAL AID</span>
                      <span className="text-mint-700 font-semibold">Paragraph ¶B</span>
                    </div>
                    <p className="font-serif text-sm text-slate-800 leading-relaxed">
                      “…<span className="bg-mint-100 text-mint-900 px-1.5 py-0.5 rounded font-sans font-semibold text-xs">evapotranspiration</span>{' '}
                      lowers interior wall heat by 11°C…” →{' '}
                      <span className="text-xs font-sans text-mint-800 font-medium">
                        বাংলা: বাষ্পীভবনের মাধ্যমে তাপমাত্রা হ্রাস
                      </span>
                    </p>
                  </>
                )}

                {current.visualType === 'listening' && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-2 font-semibold text-slate-900">
                        <span className="h-6 w-6 rounded-full bg-brand-600 text-white flex items-center justify-center">
                          <Play className="h-3 w-3 ml-0.5" />
                        </span>
                        Section 1 · Coordinator Dialogue
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">1.0x · British</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full w-2/3 bg-gradient-to-r from-brand-600 to-mint-500 rounded-full" />
                    </div>
                    <p className="text-xs text-slate-600 font-mono">
                      [00:29] “...refundable smartcard deposit is £15.” → Answer: <strong>15</strong>
                    </p>
                  </div>
                )}

                {current.visualType === 'writing' && (
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between font-mono text-slate-500">
                      <span>WORD COUNT: 274 / 250 MIN</span>
                      <span className="text-brand-700 font-semibold">TARGET: BAND 8.5</span>
                    </div>
                    <p className="text-red-700 line-through">
                      Governments should spend more money on buses and trains.
                    </p>
                    <p className="text-mint-800 font-semibold">
                      ✓ Municipal authorities should allocate greater capital to rapid transit corridors.
                    </p>
                  </div>
                )}

                {current.visualType === 'speaking' && (
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between font-mono text-slate-600">
                      <span>PART 2 CUE CARD MONOLOGUE</span>
                      <span className="text-mint-700 font-bold">FLUENCY 7.5 · PRONUNCIATION 7.5</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 pt-1">
                      {[
                        { label: 'Fluency', val: '7.5' },
                        { label: 'Lexical', val: '8.0' },
                        { label: 'Grammar', val: '7.0' },
                        { label: 'Pronun.', val: '7.5' },
                      ].map((m) => (
                        <div key={m.label} className="rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-center">
                          <span className="block text-[10px] text-slate-500">{m.label}</span>
                          <span className="font-mono font-bold text-slate-950">{m.val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs text-slate-500">
              <span>All 4 modules open cleanly with zero login required in Demo Hub:</span>
              <div className="flex flex-wrap gap-3 font-semibold">
                {MODULES.map((m) => (
                  <Link
                    key={m.id}
                    to={m.to}
                    className={cn(
                      'hover:text-brand-600 transition-colors',
                      m.id === current.id ? 'text-brand-700 underline underline-offset-4' : 'text-slate-600'
                    )}
                  >
                    {m.title.replace('IELTS ', '')}
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
