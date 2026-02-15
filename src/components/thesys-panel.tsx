"use client";

import { useEffect, useRef } from "react";
import { C1Chat } from "@thesysai/genui-sdk";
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
  const observerRef = useRef<MutationObserver | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    onMetrics(metrics);
  }, [metrics, onMetrics]);

  useEffect(() => {
    if (!prompt || prompt === lastPrompt.current) return;
    lastPrompt.current = prompt;
    reset();
    startTimer();

    // Watch for DOM mutations to detect first render and completion
    if (observerRef.current) observerRef.current.disconnect();

    const observer = new MutationObserver(() => {
      markFirstRender();
      // Debounce: mark complete after mutations stop for 2 seconds
      clearTimeout((observer as unknown as { timer?: ReturnType<typeof setTimeout> }).timer);
      (observer as unknown as { timer?: ReturnType<typeof setTimeout> }).timer = setTimeout(() => {
        markComplete();
      }, 2000);
    });

    observerRef.current = observer;

    if (containerRef.current) {
      observer.observe(containerRef.current, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }

    return () => observer.disconnect();
  }, [prompt, startTimer, markFirstRender, markComplete, reset]);

  return (
    <div ref={containerRef} className="h-full w-full [&_.c1-chat]:h-full">
      <C1Chat apiUrl="/api/thesys" />
    </div>
  );
}
