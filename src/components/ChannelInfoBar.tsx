import { RefreshCw, ExternalLink } from 'lucide-react';
import type { ThingSpeakChannel } from '../types/sensor';
import { formatTimestamp } from '../utils/distance';
import { THINGSPEAK_CHANNEL_ID, THINGSPEAK_RESULTS_LIMIT } from '../hooks/useThingSpeak';

interface ChannelInfoBarProps {
  channel: ThingSpeakChannel | null;
  lastReadingAt: Date | null;
  lastSyncedAt: Date | null;
  secondsUntilRefresh: number;
  isFetching: boolean;
  onRefresh: () => void;
  skippedCount: number;
}

export function ChannelInfoBar({
  channel,
  lastReadingAt,
  lastSyncedAt,
  secondsUntilRefresh,
  isFetching,
  onRefresh,
  skippedCount,
}: ChannelInfoBarProps) {
  const fieldLabel = channel?.field1?.trim() || 'Distance (cm)';
  const channelUrl = `https://thingspeak.com/channels/${THINGSPEAK_CHANNEL_ID}`;

  return (
    <section
      aria-label="ThingSpeak channel controls"
      className="animate-card-rise bg-[#FFD600] border-2 border-[#D50000] shadow-[3px_3px_0px_0px_#111111] p-4 sm:p-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Channel metadata (unboxed clean typographic separators) */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-semibold text-[#111111]">
            <span className="font-mono font-bold text-[#D50000]">
              CHANNEL {THINGSPEAK_CHANNEL_ID}
            </span>
            {channel?.name && (
              <>
                <span aria-hidden="true" className="text-[#D50000]/60">
                  ·
                </span>
                <span className="truncate max-w-[260px]">{channel.name}</span>
              </>
            )}
            <span aria-hidden="true" className="text-[#D50000]/60">
              ·
            </span>
            <span>Field 1: {fieldLabel}</span>
            <span aria-hidden="true" className="text-[#D50000]/60">
              ·
            </span>
            <span className="font-mono tabular-nums">
              Latest {THINGSPEAK_RESULTS_LIMIT} feeds
            </span>
            {typeof channel?.last_entry_id === 'number' && (
              <>
                <span aria-hidden="true" className="text-[#D50000]/60">
                  ·
                </span>
                <span className="font-mono tabular-nums">
                  Entry #{channel.last_entry_id}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#111111]/85 font-medium">
            <span>
              Last reading:{' '}
              <strong className="font-mono tabular-nums text-[#111111]">
                {lastReadingAt ? formatTimestamp(lastReadingAt) : 'Waiting for sensor data'}
              </strong>
            </span>
            <span aria-hidden="true" className="text-[#D50000]/60">
              ·
            </span>
            <span>
              Synced:{' '}
              <strong className="font-mono tabular-nums text-[#111111]">
                {formatTimestamp(lastSyncedAt)}
              </strong>
            </span>
            <span aria-hidden="true" className="text-[#D50000]/60">
              ·
            </span>
            <span className="font-mono tabular-nums">
              Auto-refresh in {secondsUntilRefresh}s
            </span>
            {skippedCount > 0 && (
              <>
                <span aria-hidden="true" className="text-[#D50000]/60">
                  ·
                </span>
                <span className="text-[#D50000] font-semibold">
                  {skippedCount} invalid {skippedCount === 1 ? 'feed' : 'feeds'} skipped
                </span>
              </>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-mono font-bold border-2 border-[#111111] bg-[#FFD600] text-[#111111] hover:bg-[#111111] hover:text-[#FFD600] transition-colors whitespace-nowrap shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>THINGSPEAK</span>
          </a>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-mono font-bold tracking-[0.06em] bg-[#D50000] text-[#FFD600] border-2 border-[#111111] hover:bg-[#B00000] active:translate-y-px disabled:opacity-75 disabled:cursor-wait transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw
              className={`w-4 h-4 shrink-0 ${isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isFetching ? 'REFRESHING...' : 'REFRESH'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
