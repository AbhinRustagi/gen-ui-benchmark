"use client";

import { useState, useEffect, useRef } from "react";
import { generateUI } from "@/app/actions";
import { useMetrics, type Metrics } from "@/lib/metrics";

interface VercelAIPanelProps {
  prompt: string | null;
  onMetrics: (metrics: Metrics) => void;
}

export function VercelAIPanel({ prompt, onMetrics }: VercelAIPanelProps) {
  const [component, setComponent] = useState<React.ReactNode>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { metrics, startTimer, markFirstRender, markComplete, reset } =
    useMetrics();
  const lastPrompt = useRef<string | null>(null);

  useEffect(() => {
    onMetrics(metrics);
  }, [metrics, onMetrics]);

  useEffect(() => {
    if (!prompt || prompt === lastPrompt.current) return;
    lastPrompt.current = prompt;

    async function run() {
      reset();
      startTimer();
      setLoading(true);
      setError(null);
      setComponent(null);

      try {
        const result = await generateUI(prompt!);
        markFirstRender();
        setComponent(result);
        markComplete();
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
        markComplete();
      } finally {
        setLoading(false);
      }
    }

    run();
  }, [prompt, startTimer, markFirstRender, markComplete, reset]);

  return (
    <div className="flex flex-col h-full overflow-y-auto p-4">
      {!prompt && !component && (
        <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
          Send a prompt to see Vercel AI SDK&apos;s response
        </div>
      )}
      {loading && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
          Generating...
        </div>
      )}
      {error && (
        <div className="text-sm text-red-400 bg-red-950/30 rounded-lg p-3">
          {error}
        </div>
      )}
      {component && <div className="space-y-4">{component}</div>}
    </div>
  );
}
