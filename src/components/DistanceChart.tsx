import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LineChart as LineChartIcon, Clock } from 'lucide-react';
import type { DistanceReading } from '../types/sensor';
import { formatDistance } from '../utils/distance';

interface DistanceChartProps {
  readings: DistanceReading[];
  isLoading: boolean;
  errorMessage: string | null;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: DistanceReading }>;
}

function ChartTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const reading = payload[0].payload;

  return (
    <div className="bg-[#111111] text-[#FFD600] border-2 border-[#D50000] px-3.5 py-2.5 shadow-[3px_3px_0px_0px_#D50000]">
      <div className="font-mono text-lg font-bold tabular-nums leading-tight">
        {formatDistance(reading.distance, 2)} cm
      </div>
      <div className="mt-1 font-mono text-[11px] text-[#FFD600]/90 tabular-nums">
        {reading.dateLabel} · {reading.timeLabel}
      </div>
      <div className="mt-1.5 pt-1.5 border-t border-[#FFD600]/25 flex items-center justify-between gap-4 text-[11px] font-mono">
        <span className="font-bold">{reading.status.fullLabel}</span>
        {reading.entryId > 0 && (
          <span className="text-[#FFD600]/70">#{reading.entryId}</span>
        )}
      </div>
    </div>
  );
}

export function DistanceChart({ readings, isLoading, errorMessage }: DistanceChartProps) {
  const hasData = readings.length > 0;
  const maxDistance = hasData ? Math.max(...readings.map((item) => item.distance)) : 0;
  const yDomainMax = Math.max(40, Math.ceil((maxDistance * 1.15) / 10) * 10);

  return (
    <section
      aria-label="Real-time distance graph"
      className="animate-card-rise bg-[#FFD600] border-2 border-[#D50000] shadow-[4px_4px_0px_0px_#111111] p-5 sm:p-6 flex flex-col"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b-2 border-[#D50000]/30">
        <div className="flex items-center gap-2.5">
          <LineChartIcon className="w-5 h-5 text-[#D50000] shrink-0" aria-hidden="true" />
          <h2 className="font-display text-2xl font-extrabold tracking-[0.025em] text-[#111111] leading-none">
            REAL-TIME DISTANCE GRAPH
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs font-semibold text-[#111111]/85 tabular-nums">
          <span>X: Time</span>
          <span aria-hidden="true" className="text-[#D50000]/60">
            ·
          </span>
          <span>Y: Distance (cm)</span>
          <span aria-hidden="true" className="text-[#D50000]/60">
            ·
          </span>
          <span>
            {hasData
              ? `Showing ${readings.length} ${readings.length === 1 ? 'reading' : 'readings'}`
              : 'Up to 20 readings'}
          </span>
        </div>
      </div>

      <div className="mt-5 w-full h-[320px] sm:h-[360px] bg-[#FFD600] border-2 border-[#111111] relative">
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={readings}
              margin={{ top: 24, right: 24, left: 6, bottom: 20 }}
            >
              <CartesianGrid
                stroke="rgba(17, 17, 17, 0.16)"
                strokeDasharray="4 4"
                vertical={true}
              />
              <XAxis
                dataKey="axisTimeLabel"
                stroke="#111111"
                tick={{ fill: '#111111', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 }}
                tickLine={{ stroke: '#111111' }}
                axisLine={{ stroke: '#111111', strokeWidth: 2 }}
                minTickGap={22}
                label={{
                  value: 'Time',
                  position: 'insideBottomRight',
                  offset: -10,
                  fill: '#111111',
                  fontSize: 11,
                  fontFamily: 'JetBrains Mono, monospace',
                  fontWeight: 700,
                }}
              />
              <YAxis
                stroke="#111111"
                domain={[0, yDomainMax]}
                tick={{ fill: '#111111', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 }}
                tickLine={{ stroke: '#111111' }}
                axisLine={{ stroke: '#111111', strokeWidth: 2 }}
                width={52}
                label={{
                  value: 'Distance (cm)',
                  angle: -90,
                  position: 'insideLeft',
                  offset: 12,
                  fill: '#111111',
                  fontSize: 11,
                  fontFamily: 'JetBrains Mono, monospace',
                  fontWeight: 700,
                  style: { textAnchor: 'middle' },
                }}
              />
              <ReferenceLine
                y={10}
                stroke="#D50000"
                strokeDasharray="5 4"
                strokeOpacity={0.55}
                label={{
                  value: '10 cm',
                  position: 'insideTopRight',
                  fill: '#D50000',
                  fontSize: 10,
                  fontFamily: 'JetBrains Mono, monospace',
                  fontWeight: 700,
                }}
              />
              {yDomainMax >= 35 && (
                <ReferenceLine
                  y={30}
                  stroke="#EA580C"
                  strokeDasharray="5 4"
                  strokeOpacity={0.6}
                  label={{
                    value: '30 cm',
                    position: 'insideTopRight',
                    fill: '#B45309',
                    fontSize: 10,
                    fontFamily: 'JetBrains Mono, monospace',
                    fontWeight: 700,
                  }}
                />
              )}
              {yDomainMax >= 105 && (
                <ReferenceLine
                  y={100}
                  stroke="#15803D"
                  strokeDasharray="5 4"
                  strokeOpacity={0.65}
                  label={{
                    value: '100 cm',
                    position: 'insideTopRight',
                    fill: '#15803D',
                    fontSize: 10,
                    fontFamily: 'JetBrains Mono, monospace',
                    fontWeight: 700,
                  }}
                />
              )}
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ stroke: '#111111', strokeWidth: 1.5, strokeDasharray: '3 3' }}
              />
              <Line
                type="monotone"
                dataKey="distance"
                stroke="#D50000"
                strokeWidth={3.5}
                dot={{
                  r: 5,
                  fill: '#FFD600',
                  stroke: '#D50000',
                  strokeWidth: 2.5,
                }}
                activeDot={{
                  r: 7,
                  fill: '#D50000',
                  stroke: '#FFD600',
                  strokeWidth: 2.5,
                }}
                isAnimationActive={true}
                animationDuration={450}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center">
            <div className="w-12 h-12 flex items-center justify-center border-2 border-[#D50000] bg-[#FFD600] text-[#D50000] mb-3">
              <Clock className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="font-display text-2xl font-bold text-[#111111] tracking-[0.02em]">
              {isLoading ? 'Loading sensor readings...' : 'Waiting for sensor data'}
            </p>
            <p className="mt-1.5 max-w-md text-sm text-[#111111]/80 font-medium">
              {errorMessage
                ? errorMessage
                : 'No valid distance readings have been received from ThingSpeak channel 3626927 yet. The live chart will render automatically when data arrives.'}
            </p>
          </div>
        )}
      </div>

      {/* Concise chart legend */}
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-mono font-semibold text-[#111111]">
        <span className="inline-flex items-center gap-2">
          <span className="inline-flex items-center" aria-hidden="true">
            <span className="w-5 h-[3px] bg-[#D50000]" />
            <span className="w-2.5 h-2.5 -ml-3.5 rounded-full bg-[#FFD600] border-2 border-[#D50000]" />
          </span>
          Distance (cm)
        </span>
        <span className="inline-flex items-center gap-1.5 text-[#111111]/75">
          <span className="w-4 border-t-2 border-dashed border-[#D50000]" aria-hidden="true" />
          10 cm (Very Near)
        </span>
        <span className="inline-flex items-center gap-1.5 text-[#111111]/75">
          <span className="w-4 border-t-2 border-dashed border-[#EA580C]" aria-hidden="true" />
          30 cm (Near)
        </span>
        <span className="inline-flex items-center gap-1.5 text-[#111111]/75">
          <span className="w-4 border-t-2 border-dashed border-[#15803D]" aria-hidden="true" />
          100 cm (Far)
        </span>
      </div>
    </section>
  );
}
