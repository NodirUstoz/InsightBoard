/**
 * Hook for auto-refreshing data at configurable intervals.
 * Used by dashboard widgets to periodically fetch fresh data.
 */

import { useEffect, useRef, useCallback, useState } from "react";

interface UseAutoRefreshOptions {
  intervalSeconds: number;
  enabled?: boolean;
  onRefresh: () => Promise<void> | void;
  onError?: (error: Error) => void;
}

interface UseAutoRefreshReturn {
  isRefreshing: boolean;
  lastRefreshedAt: Date | null;
  refresh: () => Promise<void>;
  pause: () => void;
  resume: () => void;
  isPaused: boolean;
}

export function useAutoRefresh({
  intervalSeconds,
  enabled = true,
  onRefresh,
  onError,
}: UseAutoRefreshOptions): UseAutoRefreshReturn {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onRefreshRef = useRef(onRefresh);
  const onErrorRef = useRef(onError);

  // Keep refs updated without triggering re-renders
  useEffect(() => {
    onRefreshRef.current = onRefresh;
  }, [onRefresh]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await onRefreshRef.current();
      setLastRefreshedAt(new Date());
    } catch (error) {
      if (onErrorRef.current) {
        onErrorRef.current(error as Error);
      }
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const pause = useCallback(() => {
    setIsPaused(true);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const resume = useCallback(() => {
    setIsPaused(false);
  }, []);

  useEffect(() => {
    if (!enabled || isPaused || intervalSeconds <= 0) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      refresh();
    }, intervalSeconds * 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [enabled, isPaused, intervalSeconds, refresh]);

  return { isRefreshing, lastRefreshedAt, refresh, pause, resume, isPaused };
}
