import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  ConnectionState,
  DistanceReading,
  DistanceStats,
  ThingSpeakChannel,
  ThingSpeakResponse,
} from '../types/sensor';
import { computeDistanceStats, parseThingSpeakFeeds } from '../utils/distance';

export const THINGSPEAK_CHANNEL_ID = '3626927';
export const THINGSPEAK_RESULTS_LIMIT = 20;
export const AUTO_REFRESH_SECONDS = 15;

export interface UseThingSpeakResult {
  channel: ThingSpeakChannel | null;
  readings: DistanceReading[];
  stats: DistanceStats;
  connectionState: ConnectionState;
  isFetching: boolean;
  errorMessage: string | null;
  lastSyncedAt: Date | null;
  lastReadingAt: Date | null;
  secondsUntilRefresh: number;
  refresh: () => void;
  updatePulseKey: number;
}

export function useThingSpeak(): UseThingSpeakResult {
  const [channel, setChannel] = useState<ThingSpeakChannel | null>(null);
  const [readings, setReadings] = useState<DistanceReading[]>([]);
  const [skippedCount, setSkippedCount] = useState<number>(0);
  const [isFetching, setIsFetching] = useState<boolean>(true);
  const [hasCompletedFirstFetch, setHasCompletedFirstFetch] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState<number>(AUTO_REFRESH_SECONDS);
  const [updatePulseKey, setUpdatePulseKey] = useState<number>(0);

  const activeRequestRef = useRef<AbortController | null>(null);
  const lastEntryIdRef = useRef<number | null>(null);

  const fetchLatest = useCallback(async () => {
    if (activeRequestRef.current) {
      activeRequestRef.current.abort();
    }

    const controller = new AbortController();
    activeRequestRef.current = controller;
    setIsFetching(true);

    try {
      const response = await fetch(`/api/thingspeak?results=${THINGSPEAK_RESULTS_LIMIT}`, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      });

      const body = (await response.json().catch(() => null)) as
        | (ThingSpeakResponse & { error?: string })
        | null;

      if (!response.ok) {
        throw new Error(body?.error || `Unable to fetch readings (HTTP ${response.status}).`);
      }

      if (!body || typeof body !== 'object') {
        throw new Error('ThingSpeak returned an unexpected response.');
      }

      const parsed = parseThingSpeakFeeds(body.feeds);

      if (body.channel) {
        setChannel(body.channel);
      }

      setReadings(parsed.readings);
      setSkippedCount(parsed.skippedCount);
      setErrorMessage(null);
      setLastSyncedAt(new Date());

      const newestEntryId =
        parsed.readings.length > 0 ? parsed.readings[parsed.readings.length - 1].entryId : null;
      if (newestEntryId !== null && newestEntryId !== lastEntryIdRef.current) {
        lastEntryIdRef.current = newestEntryId;
        setUpdatePulseKey((prev) => prev + 1);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }

      const message =
        error instanceof TypeError
          ? 'Unable to reach the sensor proxy. Check your internet connection.'
          : error instanceof Error
            ? error.message
            : 'Unable to fetch sensor data from ThingSpeak.';

      setErrorMessage(message);
    } finally {
      if (activeRequestRef.current === controller) {
        activeRequestRef.current = null;
        setIsFetching(false);
        setHasCompletedFirstFetch(true);
        setSecondsUntilRefresh(AUTO_REFRESH_SECONDS);
      }
    }
  }, []);

  // Initial fetch and automatic 15-second refresh loop.
  useEffect(() => {
    void fetchLatest();

    const countdownId = window.setInterval(() => {
      setSecondsUntilRefresh((prev) => {
        if (prev <= 1) {
          void fetchLatest();
          return AUTO_REFRESH_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(countdownId);
      if (activeRequestRef.current) {
        activeRequestRef.current.abort();
      }
    };
  }, [fetchLatest]);

  const stats = useMemo(
    () => computeDistanceStats(readings, skippedCount),
    [readings, skippedCount]
  );

  const lastReadingAt = useMemo(() => {
    if (!stats.current) return null;
    const date = new Date(stats.current.createdAt);
    return Number.isNaN(date.getTime()) ? null : date;
  }, [stats.current]);

  const connectionState: ConnectionState = useMemo(() => {
    if (!hasCompletedFirstFetch && isFetching) return 'loading';
    if (errorMessage) return 'error';
    if (readings.length > 0) return 'live';
    return 'waiting';
  }, [errorMessage, hasCompletedFirstFetch, isFetching, readings.length]);

  const refresh = useCallback(() => {
    setSecondsUntilRefresh(AUTO_REFRESH_SECONDS);
    void fetchLatest();
  }, [fetchLatest]);

  return {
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
  };
}
