"use client";

import { useState, useCallback, useMemo } from "react";
import { PromptBar } from "./prompt-bar";
import { ThesysPanel } from "./thesys-panel";
import { TamboPanel } from "./tambo-panel";
import { VercelAIPanel } from "./vercel-ai-panel";
import { MetricsDisplay } from "./metrics-display";
import { Button } from "@/components/ui/button";
import type { Metrics } from "@/lib/metrics";
import { RotateCcw } from "lucide-react";

const EMPTY_METRICS: Metrics = { timeToFirstRender: null, totalTime: null };

type PanelId = "thesys" | "tambo" | "vercel";

const panels: { id: PanelId; name: string; url: string }[] = [
  { id: "thesys", name: "Thesys C1", url: "https://thesys.dev" },
  { id: "tambo", name: "Tambo", url: "https://tambo.co" },
  { id: "vercel", name: "Vercel AI SDK", url: "https://ai-sdk.dev" },
];

export function BenchmarkShell() {
  const [prompt, setPrompt] = useState<string | null>(null);
  const [metricsMap, setMetricsMap] = useState<Record<PanelId, Metrics>>({
    thesys: EMPTY_METRICS,
    tambo: EMPTY_METRICS,
    vercel: EMPTY_METRICS,
  });
  const [runCount, setRunCount] = useState(0);

  const handleSubmit = useCallback((newPrompt: string) => {
    setMetricsMap({
      thesys: EMPTY_METRICS,
      tambo: EMPTY_METRICS,
      vercel: EMPTY_METRICS,
    });
    setPrompt(newPrompt);
    setRunCount((c) => c + 1);
  }, []);

  const metricsCallbacks = useMemo(
    () => ({
      thesys: (metrics: Metrics) =>
        setMetricsMap((prev) => ({ ...prev, thesys: metrics })),
      tambo: (metrics: Metrics) =>
        setMetricsMap((prev) => ({ ...prev, tambo: metrics })),
      vercel: (metrics: Metrics) =>
        setMetricsMap((prev) => ({ ...prev, vercel: metrics })),
    }),
    [],
  );

  const handleReset = useCallback(() => {
    setPrompt(null);
    setMetricsMap({
      thesys: EMPTY_METRICS,
      tambo: EMPTY_METRICS,
      vercel: EMPTY_METRICS,
    });
    setRunCount((c) => c + 1);
  }, []);

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="border-b border-border px-6 py-4 shrink-0">
        <div className="max-w-[1800px] mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                Gen UI Benchmark
              </h1>
              <p className="text-sm text-muted-foreground">
                Compare generative UI libraries side by side
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="text-xs"
            >
              <RotateCcw className="h-3 w-3 mr-1" />
              Reset
            </Button>
          </div>
          <PromptBar onSubmit={handleSubmit} />
        </div>
      </header>

      {/* Panels */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 min-h-0">
        {panels.map((panel) => (
          <div
            key={`${panel.id}-${runCount}`}
            className="flex flex-col border-r border-border last:border-r-0 min-h-0"
          >
            {/* Panel header */}
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-card/50 shrink-0">
              <a
                href={panel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium hover:underline"
              >
                {panel.name}
              </a>
              <MetricsDisplay metrics={metricsMap[panel.id]} />
            </div>
            {/* Panel content */}
            <div className="flex-1 overflow-hidden">
              {panel.id === "thesys" && (
                <ThesysPanel
                  prompt={prompt}
                  onMetrics={metricsCallbacks.thesys}
                />
              )}
              {panel.id === "tambo" && (
                <TamboPanel
                  prompt={prompt}
                  onMetrics={metricsCallbacks.tambo}
                />
              )}
              {panel.id === "vercel" && (
                <VercelAIPanel
                  prompt={prompt}
                  onMetrics={metricsCallbacks.vercel}
                />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <footer className="border-t border-border px-6 py-3 text-center text-xs text-muted-foreground shrink-0">
        <span>Built to compare </span>
        <a
          href="https://thesys.dev"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground"
        >
          Thesys
        </a>
        {", "}
        <a
          href="https://tambo.co"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground"
        >
          Tambo
        </a>
        {", and "}
        <a
          href="https://ai-sdk.dev"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground"
        >
          Vercel AI SDK
        </a>
      </footer>
    </div>
  );
}
