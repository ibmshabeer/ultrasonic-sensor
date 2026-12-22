import { ArrowDownRight, ArrowUpRight, Minus, Ruler, TrendingDown, TrendingUp, Activity } from 'lucide-react';
import type { DistanceStats } from '../types/sensor';
import { formatDistance } from '../utils/distance';

interface MetricCardsProps {
  stats: DistanceStats;
  isLoading: boolean;
  updatePulseKey: number;
}

export function MetricCards({ stats, isLoading, updatePulseKey }: MetricCardsProps) {
  const hasData = stats.validCount > 0 && stats.current !== null;

  const deltaElement = (() => {
    if (!hasData || stats.delta === null) {
      return hasData ? (
        <span className="text-xs font-medium text-[#111111]/75">
          Single reading available
        </span>
      ) : null;
    }

    const absDelta = Math.abs(stats.delta);
    if (absDelta < 0.05) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#111111]">
          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
          0.0 cm vs previous
        </span>
      );
    }

    const increased = stats.delta > 0;
    return (
      <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#111111]">
        {increased ? (
          <ArrowUpRight className="w-3.5 h-3.5 text-[#D50000]" aria-hidden="true" />
        ) : (
          <ArrowDownRight className="w-3.5 h-3.5 text-[#D50000]" aria-hidden="true" />
        )}
        {increased ? '+' : ''}
        {stats.delta.toFixed(1)} cm vs previous
      </span>
    );
  })();

  const cards = [
    {
      id: 'current',
      title: 'CURRENT DISTANCE',
      value: hasData ? formatDistance(stats.current?.distance, 1) : null,
      unit: 'cm',
      highlighted: true,
      icon: Ruler,
      footer: hasData ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#D50000]/35">
          {deltaElement}
          <span className="text-xs font-mono text-[#111111]/80 tabular-nums">
            {stats.current?.timeLabel}
          </span>
        </div>
      ) : (
        <div className="pt-3 border-t border-[#D50000]/35 text-xs font-medium text-[#111111]/80">
          {isLoading ? 'Fetching latest reading...' : 'Waiting for sensor data'}
        </div>
      ),
    },
    {
      id: 'min',
      title: 'MINIMUM DISTANCE',
      value: hasData ? formatDistance(stats.min?.distance, 1) : null,
      unit: 'cm',
      highlighted: false,
      icon: TrendingDown,
      footer: hasData ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#D50000]/35 text-xs text-[#111111]/80">
          <span className="font-medium">Closest recorded</span>
          <span className="font-mono tabular-nums">{stats.min?.timeLabel}</span>
        </div>
      ) : (
        <div className="pt-3 border-t border-[#D50000]/35 text-xs font-medium text-[#111111]/80">
          {isLoading ? 'Calculating...' : 'Waiting for sensor data'}
        </div>
      ),
    },
    {
      id: 'max',
      title: 'MAXIMUM DISTANCE',
      value: hasData ? formatDistance(stats.max?.distance, 1) : null,
      unit: 'cm',
      highlighted: false,
      icon: TrendingUp,
      footer: hasData ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#D50000]/35 text-xs text-[#111111]/80">
          <span className="font-medium">Farthest recorded</span>
          <span className="font-mono tabular-nums">{stats.max?.timeLabel}</span>
        </div>
      ) : (
        <div className="pt-3 border-t border-[#D50000]/35 text-xs font-medium text-[#111111]/80">
          {isLoading ? 'Calculating...' : 'Waiting for sensor data'}
        </div>
      ),
    },
    {
      id: 'avg',
      title: 'AVERAGE DISTANCE',
      value: hasData ? formatDistance(stats.average, 1) : null,
      unit: 'cm',
      highlighted: false,
      icon: Activity,
      footer: hasData ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#D50000]/35 text-xs text-[#111111]/80">
          <span className="font-medium">Mean across window</span>
          <span className="font-mono tabular-nums">
            {stats.validCount} {stats.validCount === 1 ? 'sample' : 'samples'}
          </span>
        </div>
      ) : (
        <div className="pt-3 border-t border-[#D50000]/35 text-xs font-medium text-[#111111]/80">
          {isLoading ? 'Calculating...' : 'Waiting for sensor data'}
        </div>
      ),
    },
  ];

  return (
    <section aria-label="Distance summary metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <article
            key={card.id}
            style={{ animationDelay: `${index * 60}ms` }}
            className={`animate-card-rise flex flex-col justify-between bg-[#FFD600] border-2 border-[#D50000] p-5 transition-transform duration-200 ease-out hover:-translate-y-0.5 ${
              card.highlighted
                ? 'shadow-[4px_4px_0px_0px_#D50000]'
                : 'shadow-[3px_3px_0px_0px_#111111]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-lg font-bold tracking-[0.04em] text-[#111111] leading-none">
                {card.title}
              </h2>
              <Icon
                className={`w-5 h-5 shrink-0 ${
                  card.highlighted ? 'text-[#D50000]' : 'text-[#111111]'
                }`}
                aria-hidden="true"
              />
            </div>

            <div className="my-5 flex items-baseline gap-2 min-h-[3.5rem]">
              {card.value !== null ? (
                <>
                  <span
                    key={`${card.id}-${updatePulseKey}`}
                    className={`animate-value-update font-mono font-bold tabular-nums tracking-tight leading-none ${
                      card.highlighted
                        ? 'text-[2.75rem] xl:text-[3.15rem] text-[#D50000]'
                        : 'text-[2.35rem] xl:text-[2.75rem] text-[#111111]'
                    }`}
                  >
                    {card.value}
                  </span>
                  <span
                    className={`font-mono text-base font-bold ${
                      card.highlighted ? 'text-[#D50000]/85' : 'text-[#111111]/75'
                    }`}
                  >
                    {card.unit}
                  </span>
                </>
              ) : (
                <span className="font-mono text-2xl font-bold text-[#111111]/45 tracking-tight">
                  {isLoading ? 'Loading...' : '—'}
                </span>
              )}
            </div>

            {card.footer}
          </article>
        );
      })}
    </section>
  );
}
