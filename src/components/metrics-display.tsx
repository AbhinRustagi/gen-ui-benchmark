"use client";

import { Badge } from "@/components/ui/badge";
import type { Metrics } from "@/lib/metrics";

function formatMs(ms: number | null): string {
  if (ms === null) return "—";
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export function MetricsDisplay({ metrics }: { metrics: Metrics }) {
  return (
    <div className="flex gap-2">
      <Badge variant="outline" className="text-xs font-mono">
        TTFR: {formatMs(metrics.timeToFirstRender)}
      </Badge>
      <Badge variant="outline" className="text-xs font-mono">
        Total: {formatMs(metrics.totalTime)}
      </Badge>
    </div>
  );
}
