import type {
  DistanceReading,
  DistanceStats,
  ProximityZone,
  ThingSpeakFeed,
} from '../types/sensor';

export const PROXIMITY_ZONES: readonly ProximityZone[] = [
  {
    level: 'very-near',
    colorName: 'RED',
    label: 'VERY NEAR',
    fullLabel: 'RED – VERY NEAR',
    rangeText: 'Less than 10 cm',
    guidance: 'Object detected within immediate proximity threshold.',
    bgClass: 'bg-[#D50000]',
    textClass: 'text-[#FFD600]',
    borderClass: 'border-[#111111]',
    hex: '#D50000',
  },
  {
    level: 'near',
    colorName: 'ORANGE',
    label: 'NEAR',
    fullLabel: 'ORANGE – NEAR',
    rangeText: '10 cm to 30 cm',
    guidance: 'Target is in the close approach zone.',
    bgClass: 'bg-[#EA580C]',
    textClass: 'text-white',
    borderClass: 'border-[#111111]',
    hex: '#EA580C',
  },
  {
    level: 'medium',
    colorName: 'YELLOW',
    label: 'MEDIUM DISTANCE',
    fullLabel: 'YELLOW – MEDIUM DISTANCE',
    rangeText: '30 cm to 100 cm',
    guidance: 'Target is at moderate operating range.',
    bgClass: 'bg-[#FFD600]',
    textClass: 'text-[#111111]',
    borderClass: 'border-[#111111]',
    hex: '#FFD600',
  },
  {
    level: 'far',
    colorName: 'GREEN',
    label: 'FAR',
    fullLabel: 'GREEN – FAR',
    rangeText: 'Greater than 100 cm',
    guidance: 'Clear path; target is beyond standard close range.',
    bgClass: 'bg-[#15803D]',
    textClass: 'text-white',
    borderClass: 'border-[#111111]',
    hex: '#15803D',
  },
] as const;

/**
 * Classifies a numeric distance measurement (cm) into one of the four
 * configured proximity zones.
 */
export function classifyDistance(distanceCm: number): ProximityZone {
  if (distanceCm < 10) return PROXIMITY_ZONES[0];
  if (distanceCm < 30) return PROXIMITY_ZONES[1];
  if (distanceCm <= 100) return PROXIMITY_ZONES[2];
  return PROXIMITY_ZONES[3];
}

/**
 * Parses a raw ThingSpeak field1 value safely.
 * Returns null if the reading is missing, empty, non-numeric, infinite, or negative.
 */
export function parseDistanceValue(raw: string | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  const trimmed = String(raw).trim();
  if (trimmed === '') return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}

export function formatDistance(value: number | null | undefined, decimals = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return value.toFixed(decimals);
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

export function formatTime(date: Date, includeSeconds = true): string {
  return date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: includeSeconds ? '2-digit' : undefined,
    hour12: false,
  });
}

export function formatTimestamp(date: Date | null): string {
  if (!date || Number.isNaN(date.getTime())) return 'Not yet synced';
  return `${formatDate(date)} · ${formatTime(date, true)}`;
}

/**
 * Transforms raw ThingSpeak feeds into validated, chronologically sorted
 * DistanceReading objects while tracking how many invalid entries were skipped.
 */
export function parseThingSpeakFeeds(feeds: ThingSpeakFeed[] | undefined): {
  readings: DistanceReading[];
  skippedCount: number;
} {
  if (!Array.isArray(feeds) || feeds.length === 0) {
    return { readings: [], skippedCount: 0 };
  }

  const readings: DistanceReading[] = [];
  let skippedCount = 0;

  for (const feed of feeds) {
    const distance = parseDistanceValue(feed?.field1);
    const parsedDate = new Date(feed?.created_at ?? '');

    if (distance === null || Number.isNaN(parsedDate.getTime())) {
      skippedCount += 1;
      continue;
    }

    readings.push({
      entryId: Number(feed.entry_id) || 0,
      createdAt: feed.created_at,
      timestamp: parsedDate.getTime(),
      dateLabel: formatDate(parsedDate),
      timeLabel: formatTime(parsedDate, true),
      axisTimeLabel: formatTime(parsedDate, true),
      distance,
      status: classifyDistance(distance),
    });
  }

  readings.sort((a, b) => a.timestamp - b.timestamp || a.entryId - b.entryId);
  return { readings, skippedCount };
}

/**
 * Computes summary statistics from valid chronological sensor readings.
 */
export function computeDistanceStats(
  readings: DistanceReading[],
  skippedCount: number
): DistanceStats {
  if (readings.length === 0) {
    return {
      current: null,
      previous: null,
      delta: null,
      min: null,
      max: null,
      average: null,
      validCount: 0,
      skippedCount,
    };
  }

  const current = readings[readings.length - 1];
  const previous = readings.length > 1 ? readings[readings.length - 2] : null;
  const delta = previous ? current.distance - previous.distance : null;

  let min = readings[0];
  let max = readings[0];
  let sum = 0;

  for (const item of readings) {
    if (item.distance < min.distance) min = item;
    if (item.distance > max.distance) max = item;
    sum += item.distance;
  }

  return {
    current,
    previous,
    delta,
    min,
    max,
    average: sum / readings.length,
    validCount: readings.length,
    skippedCount,
  };
}

/**
 * Maps a distance measurement (0–150+ cm) onto a percentage along the visual
 * ultrasonic range gauge so the 10 cm, 30 cm, and 100 cm marks stay clear.
 * Segments: 0–10 cm (15%), 10–30 cm (25%), 30–100 cm (35%), 100–200+ cm (25%).
 */
export function distanceToGaugePercent(distanceCm: number): number {
  const clamped = Math.max(0, distanceCm);
  if (clamped < 10) return (clamped / 10) * 15;
  if (clamped < 30) return 15 + ((clamped - 10) / 20) * 25;
  if (clamped <= 100) return 40 + ((clamped - 30) / 70) * 35;
  const farRatio = Math.min(1, (clamped - 100) / 100);
  return 75 + farRatio * 25;
}

/**
 * Generates and downloads a CSV file from the currently loaded sensor readings
 * (newest reading first).
 */
export function downloadReadingsCsv(readings: DistanceReading[], channelId: string): void {
  const newestFirst = [...readings].reverse();
  const header = ['Serial Number', 'Entry ID', 'Date', 'Time', 'Distance (cm)', 'Status'];
  const rows = newestFirst.map((reading, index) => [
    String(index + 1),
    String(reading.entryId),
    `"${reading.dateLabel.replace(/"/g, '""')}"`,
    reading.timeLabel,
    reading.distance.toFixed(2),
    `"${reading.status.fullLabel.replace(/"/g, '""')}"`,
  ]);

  const csvContent = [header.join(','), ...rows.map((row) => row.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ultrasonic-channel-${channelId}-readings.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
