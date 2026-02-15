"use client";

import { useEffect, useRef, useState } from "react";
import { C1Component, ThemeProvider } from "@thesysai/genui-sdk";
import "@crayonai/react-ui/styles/index.css";
import { useMetrics, type Metrics } from "@/lib/metrics";

interface ThesysPanelProps {
  prompt: string | null;
  onMetrics: (metrics: Metrics) => void;
}

export function ThesysPanel({ prompt, onMetrics }: ThesysPanelProps) {
  const { metrics, startTimer, markFirstRender, markComplete, reset } =
    useMetrics();
  const lastPrompt = useRef<string | null>(null);
  const [response, setResponse] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const firstChunkReceived = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const threadIdRef = useRef(crypto.randomUUID());

  useEffect(() => {
    onMetrics(metrics);
  }, [metrics, onMetrics]);

  useEffect(() => {
    if (!prompt || prompt === lastPrompt.current) return;
    lastPrompt.current = prompt;

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    reset();
    startTimer();
    setResponse("");
    setIsStreaming(true);
    firstChunkReceived.current = false;

    (async () => {
      try {
        const res = await fetch("/api/thesys", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: { id: crypto.randomUUID(), role: "user", content: prompt },
            threadId: threadIdRef.current,
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          setIsStreaming(false);
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;

          const text = decoder.decode(value, { stream: true });
          accumulated += text;

          if (!firstChunkReceived.current) {
            firstChunkReceived.current = true;
            markFirstRender();
          }

          setResponse(accumulated);
        }

        markComplete();
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error("Thesys API error:", err);
        }
      } finally {
        setIsStreaming(false);
      }
    })();
    // Abort is managed by abortRef at the top of the effect, not by cleanup.
    // Cleanup abort would kill the request on React strict mode double-mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prompt]);

  return (
    <div className="h-full w-full overflow-y-auto p-4">
      {!response && !isStreaming && (
        <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
          Send a prompt to see Thesys C1&apos;s response
        </div>
      )}
      {(response || isStreaming) && (
        <>
          <div className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3 mb-4">
            {prompt}
          </div>
          <ThemeProvider mode="dark">
            <C1Component c1Response={response} isStreaming={isStreaming} />
          </ThemeProvider>
        </>
      )}
      {isStreaming && !response && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
          Generating...
        </div>
      )}
    </div>
  );
}
