export interface ThingSpeakChannel {
  id: number;
  name?: string;
  description?: string;
  field1?: string;
  created_at?: string;
  updated_at?: string;
  last_entry_id?: number;
}

export interface ThingSpeakFeed {
  created_at: string;
  entry_id: number;
  field1?: string | null;
}

export interface ThingSpeakResponse {
  channel?: ThingSpeakChannel;
  feeds?: ThingSpeakFeed[];
}

export type ProximityLevel = 'very-near' | 'near' | 'medium' | 'far';

export interface ProximityZone {
  level: ProximityLevel;
  colorName: string;
  label: string;
  fullLabel: string;
  rangeText: string;
  guidance: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  hex: string;
}

export interface DistanceReading {
  entryId: number;
  createdAt: string;
  timestamp: number;
  dateLabel: string;
  timeLabel: string;
  axisTimeLabel: string;
  distance: number;
  status: ProximityZone;
}

export interface DistanceStats {
  current: DistanceReading | null;
  previous: DistanceReading | null;
  delta: number | null;
  min: DistanceReading | null;
  max: DistanceReading | null;
  average: number | null;
  validCount: number;
  skippedCount: number;
}

export type ConnectionState = 'loading' | 'live' | 'waiting' | 'error';
