import { Download, Table as TableIcon, Clock } from 'lucide-react';
import type { DistanceReading } from '../types/sensor';
import { downloadReadingsCsv, formatDistance } from '../utils/distance';
import { THINGSPEAK_CHANNEL_ID } from '../hooks/useThingSpeak';

interface ReadingsTableProps {
  readings: DistanceReading[];
  isLoading: boolean;
}

export function ReadingsTable({ readings, isLoading }: ReadingsTableProps) {
  // Display newest reading first as requested.
  const newestFirst = [...readings].reverse();
  const hasData = newestFirst.length > 0;

  return (
    <section
      aria-label="Latest 20 sensor readings table"
      className="animate-card-rise bg-[#FFD600] border-2 border-[#D50000] shadow-[4px_4px_0px_0px_#111111] p-5 sm:p-6 flex flex-col"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b-2 border-[#D50000]/30">
        <div className="flex items-center gap-2.5">
          <TableIcon className="w-5 h-5 text-[#D50000] shrink-0" aria-hidden="true" />
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-[0.025em] text-[#111111] leading-none">
              RECENT SENSOR READINGS
            </h2>
            <p className="mt-1 text-xs font-medium text-[#111111]/80">
              Latest 20 measurements from ThingSpeak · Newest reading first
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => downloadReadingsCsv(readings, THINGSPEAK_CHANNEL_ID)}
          disabled={!hasData}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold tracking-[0.05em] bg-[#D50000] text-[#FFD600] border-2 border-[#111111] hover:bg-[#B00000] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>EXPORT CSV</span>
        </button>
      </div>

      <div className="mt-4 overflow-x-auto border-2 border-[#111111]">
        {hasData ? (
          <table className="w-full border-collapse text-left min-w-[540px]">
            <thead>
              <tr className="bg-[#D50000] text-[#FFD600] font-mono text-xs font-bold tracking-[0.05em]">
                <th scope="col" className="px-4 py-3 border-b-2 border-[#111111] w-28">
                  Serial No.
                </th>
                <th scope="col" className="px-4 py-3 border-b-2 border-[#111111]">
                  Date
                </th>
                <th scope="col" className="px-4 py-3 border-b-2 border-[#111111]">
                  Time
                </th>
                <th scope="col" className="px-4 py-3 border-b-2 border-[#111111] text-right">
                  Distance (cm)
                </th>
                <th scope="col" className="px-4 py-3 border-b-2 border-[#111111] text-right">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#111111]/25">
              {newestFirst.map((reading, index) => {
                const isLatest = index === 0;
                return (
                  <tr
                    key={`${reading.entryId}-${reading.timestamp}`}
                    className={`transition-colors ${
                      isLatest
                        ? 'bg-[#FFE44D] font-semibold'
                        : index % 2 === 0
                          ? 'bg-[#FFD600]'
                          : 'bg-[#F5CC00]'
                    } hover:bg-[#FFF07C]`}
                  >
                    <td className="px-4 py-2.5 font-mono text-sm tabular-nums text-[#111111]">
                      {index + 1}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-sm tabular-nums text-[#111111]">
                      {reading.dateLabel}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-sm tabular-nums text-[#111111]">
                      {reading.timeLabel}
                    </td>
                    <td
                      className={`px-4 py-2.5 font-mono text-sm tabular-nums text-right font-bold ${
                        isLatest ? 'text-[#D50000]' : 'text-[#111111]'
                      }`}
                    >
                      {formatDistance(reading.distance, 2)}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-right font-bold text-[#111111] whitespace-nowrap">
                      {reading.status.fullLabel}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="py-14 px-6 flex flex-col items-center justify-center text-center bg-[#FFD600]">
            <Clock className="w-7 h-7 text-[#D50000] mb-2.5" aria-hidden="true" />
            <p className="font-display text-xl font-bold text-[#111111]">
              {isLoading ? 'Loading readings table...' : 'Waiting for sensor data'}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#111111]/80 font-medium max-w-md">
              Sensor measurements will appear here newest-first once received from ThingSpeak.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
