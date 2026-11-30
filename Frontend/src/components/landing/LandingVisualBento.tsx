import { Link } from 'react-router-dom';
import { ArrowUpRight, TrendingUp } from 'lucide-react';

export function BandTrajectoryCard() {
  const milestones = [
    { wk: 'Wk 1', band: 5.5, x: 18, y: 112 },
    { wk: 'Wk 3', band: 6.5, x: 112, y: 82 },
    { wk: 'Wk 6', band: 7.5, x: 206, y: 46 },
    { wk: 'Wk 8', band: 8.0, x: 300, y: 22 },
  ];

  const questionMastery = [
    { name: 'Summary Completion', pct: 89, color: 'bg-mint-500' },
    { name: 'True / False / Not Given', pct: 78, color: 'bg-brand-600' },
    { name: 'Matching Headings', pct: 68, color: 'bg-amber-500' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft flex flex-col justify-between gap-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-semibold text-brand-700">
            <TrendingUp className="h-3.5 w-3.5" /> Diagnostic Trajectory
          </span>
          <h3 className="text-lg font-extrabold text-slate-950 mt-0.5">
            Track Real Band Gains Across Formats
          </h3>
        </div>
        <Link
          to="/demo/results"
          className="text-xs font-semibold text-brand-700 hover:underline inline-flex items-center gap-0.5 shrink-0"
        >
          Sample Report <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Precision SVG Line Trajectory */}
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
        <svg viewBox="0 0 320 132" className="w-full h-32 overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="bandFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Subtle Horizontal Guide Lines */}
          {[32, 64, 96].map((y) => (
            <line
              key={y}
              x1="10"
              x2="310"
              y1={y}
              y2={y}
              stroke="#e2e8f0"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
          ))}
          <path
            d="M 18 112 C 62 104, 82 90, 112 82 C 154 70, 174 56, 206 46 C 248 34, 270 26, 300 22 L 300 124 L 18 124 Z"
            fill="url(#bandFill)"
          />
          <path
            d="M 18 112 C 62 104, 82 90, 112 82 C 154 70, 174 56, 206 46 C 248 34, 270 26, 300 22"
            fill="none"
            stroke="#2563eb"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {milestones.map((m) => (
            <g key={m.wk}>
              <circle cx={m.x} cy={m.y} r="5" fill="#ffffff" stroke="#2563eb" strokeWidth="2.5" />
              <text
                x={m.x}
                y={m.y - 10}
                textAnchor="middle"
                className="fill-slate-900 font-mono text-[10px] font-bold"
              >
                {m.band.toFixed(1)}
              </text>
              <text
                x={m.x}
                y={128}
                textAnchor="middle"
                className="fill-slate-500 font-mono text-[9px]"
              >
                {m.wk}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Accuracy Meter Strip */}
      <div className="space-y-2.5">
        {questionMastery.map((q) => (
          <div key={q.name} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700">{q.name}</span>
              <span className="font-mono font-bold text-slate-900">{q.pct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div className={`h-full rounded-full ${q.color}`} style={{ width: `${q.pct}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
