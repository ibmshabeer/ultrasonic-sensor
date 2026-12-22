import { Radio, WifiOff, Loader2, Clock } from 'lucide-react';
import type { ConnectionState } from '../types/sensor';

interface HeaderProps {
  connectionState: ConnectionState;
  isFetching: boolean;
}

const CONNECTION_META: Record<
  ConnectionState,
  { label: string; dotClass: string; showBlink: boolean }
> = {
  live: {
    label: 'LIVE FEED ACTIVE',
    dotClass: 'bg-[#FFD600]',
    showBlink: true,
  },
  loading: {
    label: 'CONNECTING',
    dotClass: 'bg-[#FFD600]',
    showBlink: false,
  },
  waiting: {
    label: 'WAITING FOR SENSOR DATA',
    dotClass: 'bg-[#FFD600]/70',
    showBlink: false,
  },
  error: {
    label: 'CONNECTION ERROR',
    dotClass: 'bg-white',
    showBlink: false,
  },
};

export function Header({ connectionState, isFetching }: HeaderProps) {
  const status = CONNECTION_META[connectionState];

  return (
    <header className="w-full bg-[#D50000] text-[#FFD600] border-b-4 border-[#111111]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className="shrink-0 mt-0.5 w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center bg-[#FFD600] text-[#D50000] border-2 border-[#111111]"
            aria-hidden="true"
          >
            <Radio className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.5]" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-[1.75rem] sm:text-[2.25rem] lg:text-[2.5rem] font-extrabold leading-[1.02] tracking-[0.015em] text-[#FFD600] text-balance">
              SMART ULTRASONIC DISTANCE MONITORING SYSTEM
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#FFD600]/92 tracking-[0.02em]">
              Real-Time IoT Monitoring Using ESP32, HC-SR04 and ThingSpeak
            </p>
          </div>
        </div>

        <div className="flex items-center md:justify-end shrink-0">
          <div
            className="inline-flex items-center gap-2.5 px-3.5 py-2 border-2 border-[#FFD600] bg-[#B00000] text-[#FFD600] whitespace-nowrap shrink-0"
            role="status"
            aria-live="polite"
          >
            {isFetching && connectionState === 'loading' ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
            ) : connectionState === 'error' ? (
              <WifiOff className="w-4 h-4 shrink-0 text-white" aria-hidden="true" />
            ) : connectionState === 'waiting' ? (
              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${status.dotClass} ${
                  status.showBlink ? 'animate-live-blink' : ''
                }`}
                aria-hidden="true"
              />
            )}
            <span className="font-mono text-xs font-bold tracking-[0.06em]">
              {isFetching && connectionState !== 'loading' ? 'SYNCING...' : status.label}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
