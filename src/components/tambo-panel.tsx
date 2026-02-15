"use client";

import { useEffect, useRef } from "react";
import { TamboProvider, useTambo, useTamboThreadInput } from "@tambo-ai/react";
import { tamboComponents } from "@/components/shared-components/tambo-registry";
import { useMetrics, type Metrics } from "@/lib/metrics";

interface TamboPanelProps {
  prompt: string | null;
  onMetrics: (metrics: Metrics) => void;
}

function TamboChat({
  prompt,
  onMetrics,
}: {
  prompt: string | null;
  onMetrics: (metrics: Metrics) => void;
}) {
  const { messages, isStreaming } = useTambo();
  const { setValue, submit } = useTamboThreadInput();
  const { metrics, startTimer, markFirstRender, markComplete, reset } =
    useMetrics();
  const lastPrompt = useRef<string | null>(null);
  const wasStreaming = useRef(false);

  useEffect(() => {
    onMetrics(metrics);
  }, [metrics, onMetrics]);

  useEffect(() => {
    if (!prompt || prompt === lastPrompt.current) return;
    lastPrompt.current = prompt;
    reset();
    startTimer();
    setValue(prompt);
    // Small delay to ensure value is set before submitting
    setTimeout(() => submit(), 100);
  }, [prompt, setValue, submit, reset, startTimer]);

  useEffect(() => {
    if (isStreaming && !wasStreaming.current) {
      markFirstRender();
    }
    if (!isStreaming && wasStreaming.current) {
      markComplete();
    }
    wasStreaming.current = isStreaming;
  }, [isStreaming, markFirstRender, markComplete]);

  return (
    <div className="flex flex-col h-full overflow-y-auto space-y-4 p-4">
      {messages.length === 0 && (
        <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
          Send a prompt to see Tambo&apos;s response
        </div>
      )}
      {messages.map((message) => (
        <div key={message.id} className="space-y-2">
          {message.role === "user" ? (
            <div className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
              {Array.isArray(message.content)
                ? message.content
                    .filter(
                      (part): part is { type: "text"; text: string } =>
                        typeof part === "object" &&
                        part !== null &&
                        "type" in part &&
                        part.type === "text"
                    )
                    .map((part, i) => <p key={i}>{part.text}</p>)
                : String(message.content)}
            </div>
          ) : (
            <div className="space-y-2">
              {Array.isArray(message.content)
                ? message.content
                    .filter(
                      (part): part is { type: "text"; text: string } =>
                        typeof part === "object" &&
                        part !== null &&
                        "type" in part &&
                        part.type === "text"
                    )
                    .map((part, i) => (
                      <p key={i} className="text-sm">
                        {part.text}
                      </p>
                    ))
                : message.content && (
                    <p className="text-sm">{String(message.content)}</p>
                  )}
              {message.renderedComponent}
            </div>
          )}
        </div>
      ))}
      {isStreaming && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
          Generating...
        </div>
      )}
    </div>
  );
}

export function TamboPanel({ prompt, onMetrics }: TamboPanelProps) {
  return (
    <TamboProvider
      apiKey={process.env.NEXT_PUBLIC_TAMBO_API_KEY!}
      userKey="benchmark-user"
      components={tamboComponents}
    >
      <TamboChat prompt={prompt} onMetrics={onMetrics} />
    </TamboProvider>
  );
}
