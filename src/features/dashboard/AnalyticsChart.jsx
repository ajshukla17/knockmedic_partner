import {
  ResponsiveContainer, AreaChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';
import { shortDate } from './money';
import SkeletonCard from './SkeletonCard';

const RANGES = [7, 30, 90];

export default function AnalyticsChart({ title, series = [], areas = [], rightLine, range, onRangeChange, loading }) {
  const hasData = series.some(
    (p) => areas.some((a) => Number(p[a.key]) > 0) || (rightLine && p[rightLine.key] != null)
  );

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-navy">{title}</h2>
        <div className="flex rounded-lg bg-surface-secondary p-0.5 ring-1 ring-border">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onRangeChange(r)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                range === r
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-text-tertiary hover:text-navy'
              }`}
            >
              {r}d
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <SkeletonCard className="h-64" />
      ) : (
        <div className="relative h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <defs>
                {areas.map((a) => (
                  <linearGradient key={a.key} id={`grad-${a.key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={a.color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={a.color} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="date"
                tickFormatter={shortDate}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                minTickGap={24}
                stroke="#e2e8f0"
              />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} stroke="#e2e8f0" allowDecimals={false} />
              {rightLine && (
                <YAxis
                  yAxisId="r"
                  orientation="right"
                  domain={rightLine.domain || [0, 'auto']}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  stroke="#e2e8f0"
                />
              )}
              <Tooltip
                labelFormatter={shortDate}
                contentStyle={{
                  background: '#fff', border: '1px solid #e2e8f0',
                  borderRadius: 12, color: '#0f172a', fontSize: 12,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12, color: '#475569' }} />
              {areas.map((a) => (
                <Area
                  key={a.key}
                  type="monotone"
                  dataKey={a.key}
                  name={a.label}
                  stroke={a.color}
                  fill={`url(#grad-${a.key})`}
                  strokeWidth={2}
                />
              ))}
              {rightLine && (
                <Line
                  yAxisId="r"
                  type="monotone"
                  dataKey={rightLine.key}
                  name={rightLine.label}
                  stroke={rightLine.color}
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
              )}
            </AreaChart>
          </ResponsiveContainer>

          {!hasData && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <p className="rounded-lg bg-white/90 px-4 py-2 text-sm text-text-tertiary shadow-sm ring-1 ring-border">
                No activity in this period yet
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
