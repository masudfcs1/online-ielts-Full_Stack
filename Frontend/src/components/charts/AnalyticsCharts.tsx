import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export function BandTrendChart({
  data,
}: {
  data: Array<{
    date: string;
    overall: number;
    reading: number;
    listening: number;
    writing: number;
    speaking: number;
  }>;
}) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="bandFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} />
          <YAxis domain={[4, 9]} ticks={[4, 5, 6, 7, 8, 9]} tick={{ fontSize: 12, fill: '#64748b' }} />
          <Tooltip
            contentStyle={{
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              fontSize: '12px',
            }}
          />
          <Area
            type="monotone"
            dataKey="overall"
            name="Overall Band"
            stroke="#2563eb"
            strokeWidth={2.5}
            fill="url(#bandFill)"
          />
          <Area
            type="monotone"
            dataKey="reading"
            name="Reading"
            stroke="#0d9488"
            strokeWidth={1.75}
            fill="none"
          />
          <Area
            type="monotone"
            dataKey="writing"
            name="Writing"
            stroke="#d97706"
            strokeWidth={1.75}
            fill="none"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SkillComparisonRadar({
  skillBands,
}: {
  skillBands: { reading: number; listening: number; writing: number; speaking: number };
}) {
  const radarData = [
    { skill: 'Reading', band: skillBands.reading },
    { skill: 'Listening', band: skillBands.listening },
    { skill: 'Writing', band: skillBands.writing },
    { skill: 'Speaking', band: skillBands.speaking },
  ];

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={radarData}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis dataKey="skill" tick={{ fontSize: 12, fill: '#334155', fontWeight: 600 }} />
          <Radar
            name="Estimated Band"
            dataKey="band"
            stroke="#2563eb"
            fill="#2563eb"
            fillOpacity={0.25}
          />
          <Tooltip />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WeeklyActivityBarChart({
  data,
}: {
  data: Array<{ day: string; minutes: number; xp: number }>;
}) {
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} />
          <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
          <Tooltip
            contentStyle={{
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              fontSize: '12px',
            }}
          />
          <Bar dataKey="minutes" name="Study Minutes" fill="#0d9488" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
