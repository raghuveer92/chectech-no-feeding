import { useState, useEffect } from 'react';
import { formatDurationSeconds } from '../utils/formatters';

/**
 * Custom React hook that tracks active starvation duration client-side.
 * Updates every 1000ms using unresolvedStartTime without triggering network requests.
 *
 * @param status Worker current status ('WORKING' | 'PARTIAL_WORKING' | 'NO_FEEDING' | 'OFFLINE')
 * @param unresolvedStartTime ISO-8601 timestamp when worker entered NO_FEEDING
 * @returns Formatted duration string e.g. "00:12:34" or "-"
 */
export function useNoFeedingDuration(
  status: string,
  unresolvedStartTime?: string | null
): string {
  const [elapsedSeconds, setElapsedSeconds] = useState<number | null>(null);

  useEffect(() => {
    if (status !== 'NO_FEEDING' || !unresolvedStartTime) {
      setElapsedSeconds(null);
      return;
    }

    const startMs = new Date(unresolvedStartTime).getTime();
    if (isNaN(startMs)) {
      setElapsedSeconds(null);
      return;
    }

    const updateTimer = () => {
      const nowMs = Date.now();
      const diffSec = Math.max(0, Math.floor((nowMs - startMs) / 1000));
      setElapsedSeconds(diffSec);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [status, unresolvedStartTime]);

  if (status !== 'NO_FEEDING' || !unresolvedStartTime || elapsedSeconds === null) {
    return '-';
  }

  return formatDurationSeconds(elapsedSeconds);
}
