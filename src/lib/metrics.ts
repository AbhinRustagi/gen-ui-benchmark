"use client";

import { useState, useCallback, useRef } from "react";

export interface Metrics {
  timeToFirstRender: number | null;
  totalTime: number | null;
}

export function useMetrics() {
  const [metrics, setMetrics] = useState<Metrics>({
    timeToFirstRender: null,
    totalTime: null,
  });
  const startTime = useRef<number | null>(null);
  const firstRenderMarked = useRef(false);

  const startTimer = useCallback(() => {
    startTime.current = performance.now();
    firstRenderMarked.current = false;
    setMetrics({ timeToFirstRender: null, totalTime: null });
  }, []);

  const markFirstRender = useCallback(() => {
    if (startTime.current !== null && !firstRenderMarked.current) {
      firstRenderMarked.current = true;
      const elapsed = performance.now() - startTime.current;
      setMetrics((prev) => ({ ...prev, timeToFirstRender: elapsed }));
    }
  }, []);

  const markComplete = useCallback(() => {
    if (startTime.current !== null) {
      const elapsed = performance.now() - startTime.current;
      setMetrics((prev) => ({ ...prev, totalTime: elapsed }));
    }
  }, []);

  const reset = useCallback(() => {
    startTime.current = null;
    firstRenderMarked.current = false;
    setMetrics({ timeToFirstRender: null, totalTime: null });
  }, []);

  return { metrics, startTimer, markFirstRender, markComplete, reset };
}
