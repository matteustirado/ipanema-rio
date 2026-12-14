import { useEffect, useState } from 'react';
import { getRioDateParts } from '../utils/rioTime';

export function useRioClock() {
  const [snapshot, setSnapshot] = useState(() => {
    const now = new Date();
    return { now, ...getRioDateParts(now) };
  });

  useEffect(() => {
    let timeoutId = null;

    const scheduleNextTick = () => {
      const now = new Date();
      const msUntilNextMinute =
        (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 50;

      timeoutId = window.setTimeout(() => {
        const nextNow = new Date();
        setSnapshot({ now: nextNow, ...getRioDateParts(nextNow) });
        scheduleNextTick();
      }, Math.max(500, msUntilNextMinute));
    };

    scheduleNextTick();

    return () => {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, []);

  return snapshot;
}