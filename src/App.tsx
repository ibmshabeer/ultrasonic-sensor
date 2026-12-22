import { AlertCircle, RefreshCw } from 'lucide-react';
import { Header } from './components/Header';
import { ChannelInfoBar } from './components/ChannelInfoBar';
import { MetricCards } from './components/MetricCards';
import { DistanceStatusPanel } from './components/DistanceStatusPanel';
import { DistanceChart } from './components/DistanceChart';
import { ReadingsTable } from './components/ReadingsTable';
import { THINGSPEAK_CHANNEL_ID, useThingSpeak } from './hooks/useThingSpeak';

export default function App() {
  const {
    channel,
    readings,
    stats,
    connectionState,
    isFetching,
    errorMessage,
    lastSyncedAt,
    lastReadingAt,
    secondsUntilRefresh,
    refresh,
    updatePulseKey,
  } = useThingSpeak();

  const initialLoading = connectionState === 'loading';

  return (
    <div className="min-h-screen flex flex-col bg-engineering-grid text-[#111111]">
      <Header connectionState={connectionState} isFetching={isFetching} />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Graceful connection error alert */}
        {errorMessage && (
          <div
            role="alert"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#D50000] text-[#FFD600] border-2 border-[#111111] shadow-[4px_4px_0px_0px_#111111] px-4 py-3.5"
          >
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0 text-white" aria-hidden="true" />
              <div className="text-sm font-medium min-w-0">
                <strong className="font-mono font-bold mr-2">ThingSpeak Error:</strong>
                <span>{errorMessage}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={refresh}
              disabled={isFetching}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-mono font-bold bg-[#FFD600] text-[#111111] border-2 border-[#111111] hover:bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>RETRY</span>
            </button>
          </div>
        )}

        {/* ThingSpeak Channel Controls & Refresh Bar */}
        <ChannelInfoBar
          channel={channel}
          lastReadingAt={lastReadingAt}
          lastSyncedAt={lastSyncedAt}
          secondsUntilRefresh={secondsUntilRefresh}
          isFetching={isFetching}
          onRefresh={refresh}
          skippedCount={stats.skippedCount}
        />

        {/* Four Main Dashboard KPI Cards */}
        <MetricCards
          stats={stats}
          isLoading={initialLoading}
          updatePulseKey={updatePulseKey}
        />

        {/* Prominent Distance Status Indicator & Range Scale */}
        <DistanceStatusPanel current={stats.current} isLoading={initialLoading} />

        {/* Real-Time Line Chart */}
        <DistanceChart
          readings={readings}
          isLoading={initialLoading}
          errorMessage={errorMessage}
        />

        {/* Latest 20 Sensor Readings Table (Newest First) */}
        <ReadingsTable readings={readings} isLoading={initialLoading} />
      </main>

      <footer className="w-full bg-[#D50000] text-[#FFD600] border-t-4 border-[#111111] mt-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <p className="text-sm font-bold tracking-[0.02em]">
            Developed Using ESP32, HC-SR04 and ThingSpeak.
          </p>
          <p className="font-mono text-xs text-[#FFD600]/85 tabular-nums">
            Channel {THINGSPEAK_CHANNEL_ID} · Field 1 (Distance in cm) · 15s polling interval
          </p>
        </div>
      </footer>
    </div>
  );
}
