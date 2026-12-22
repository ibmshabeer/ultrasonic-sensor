import { AlertTriangle, CheckCircle2, Info, ShieldAlert, Clock } from 'lucide-react';
import type { DistanceReading, ProximityLevel } from '../types/sensor';
import {
  PROXIMITY_ZONES,
  distanceToGaugePercent,
  formatDistance,
} from '../utils/distance';

interface DistanceStatusPanelProps {
  current: DistanceReading | null;
  isLoading: boolean;
}

const ZONE_ICONS: Record<ProximityLevel, typeof AlertTriangle> = {
  'very-near': ShieldAlert,
  near: AlertTriangle,
  medium: Info,
  far: CheckCircle2,
};

export function DistanceStatusPanel({ current, isLoading }: DistanceStatusPanelProps) {
  const activeZone = current?.status ?? null;
  const ActiveIcon = activeZone ? ZONE_ICONS[activeZone.level] : Clock;
  const markerPercent = current ? distanceToGaugePercent(current.distance) : null;

  return (
    <section
      aria-label="Distance status indicator"
      className="animate-card-rise bg-[#FFD600] border-2 border-[#D50000] shadow-[4px_4px_0px_0px_#111111] p-5 sm:p-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-stretch gap-5 lg:gap-6">
        {/* Prominent Current Status Callout */}
        <div
          className={`flex flex-col justify-between p-5 border-2 lg:w-[360px] shrink-0 transition-colors duration-200 ${
            activeZone
              ? `${activeZone.bgClass} ${activeZone.textClass} ${activeZone.borderClass}`
              : 'bg-[#111111] text-[#FFD600] border-[#111111]'
          }`}
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs font-bold tracking-[0.08em] opacity-90">
              DISTANCE STATUS INDICATOR
            </span>
            <ActiveIcon className="w-6 h-6 shrink-0" aria-hidden="true" />
          </div>

          <div className="mt-4">
            <p className="font-display text-3xl sm:text-[2.15rem] font-extrabold leading-[1.05] tracking-[0.02em]">
              {activeZone
                ? activeZone.fullLabel
                : isLoading
                  ? 'READING SENSOR...'
                  : 'Waiting for sensor data'}
            </p>
            <p className="mt-2 text-sm font-medium opacity-95">
              {activeZone && current
                ? `${formatDistance(current.distance, 1)} cm · ${activeZone.guidance}`
                : 'Live proximity alert activates automatically when ThingSpeak returns a valid reading.'}
            </p>
          </div>
        </div>

        {/* Range Gauge + All 4 Threshold Zones */}
        <div className="flex-1 flex flex-col justify-between gap-5 min-w-0">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <h2 className="font-display text-xl font-bold tracking-[0.03em] text-[#111111]">
                ULTRASONIC PROXIMITY RANGE SCALE
              </h2>
              <span className="font-mono text-xs font-semibold text-[#111111]/80 tabular-nums">
                {current
                  ? `Active reading: ${formatDistance(current.distance, 1)} cm`
                  : 'No active reading'}
              </span>
            </div>

            {/* Color-segmented range bar with live pointer */}
            <div className="relative pt-6 pb-2">
              {markerPercent !== null && current && (
                <div
                  className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-transform duration-300 ease-out pointer-events-none"
                  style={{ left: `${markerPercent}%` }}
                >
                  <span className="font-mono text-[11px] font-bold bg-[#111111] text-[#FFD600] px-1.5 py-0.5 tabular-nums whitespace-nowrap">
                    {formatDistance(current.distance, 1)} cm
                  </span>
                  <span
                    className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[7px] border-t-[#111111]"
                    aria-hidden="true"
                  />
                </div>
              )}

              <div className="flex h-7 w-full border-2 border-[#111111] overflow-hidden">
                <div
                  className="bg-[#D50000] border-r-2 border-[#111111]"
                  style={{ width: '15%' }}
                  title="Less than 10 cm: RED – VERY NEAR"
                />
                <div
                  className="bg-[#EA580C] border-r-2 border-[#111111]"
                  style={{ width: '25%' }}
                  title="10 cm to 30 cm: ORANGE – NEAR"
                />
                <div
                  className="bg-[#FFD600] border-r-2 border-[#111111]"
                  style={{ width: '35%' }}
                  title="30 cm to 100 cm: YELLOW – MEDIUM DISTANCE"
                />
                <div
                  className="bg-[#15803D]"
                  style={{ width: '25%' }}
                  title="Greater than 100 cm: GREEN – FAR"
                />
              </div>

              <div className="relative mt-1.5 h-4 font-mono text-[11px] font-bold text-[#111111] tabular-nums">
                <span className="absolute left-0">0 cm</span>
                <span className="absolute -translate-x-1/2" style={{ left: '15%' }}>
                  10 cm
                </span>
                <span className="absolute -translate-x-1/2" style={{ left: '40%' }}>
                  30 cm
                </span>
                <span className="absolute -translate-x-1/2" style={{ left: '75%' }}>
                  100 cm
                </span>
                <span className="absolute right-0">200+ cm</span>
              </div>
            </div>
          </div>

          {/* Threshold legend row (text-first, accessible, non-hue-only) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
            {PROXIMITY_ZONES.map((zone) => {
              const isActive = activeZone?.level === zone.level;
              return (
                <div
                  key={zone.level}
                  className={`flex items-center gap-2.5 px-3 py-2 border-2 transition-colors ${
                    isActive
                      ? 'border-[#111111] bg-[#111111] text-[#FFD600]'
                      : 'border-[#111111]/25 bg-[#FFD600] text-[#111111]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 shrink-0 border border-[#111111]"
                    style={{ backgroundColor: zone.hex }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 leading-tight">
                    <div className="font-mono text-[11px] font-bold truncate">
                      {zone.colorName} – {zone.label}
                    </div>
                    <div
                      className={`text-[11px] ${
                        isActive ? 'text-[#FFD600]/85' : 'text-[#111111]/75'
                      }`}
                    >
                      {zone.rangeText}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
