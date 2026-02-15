"use client";

import { useEffect, useRef } from "react";
import {
  TamboProvider,
  useTambo,
  useTamboThreadInput,
  ComponentRenderer,
} from "@tambo-ai/react";
import type { TamboComponentContent } from "@tambo-ai/react";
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
  const { messages, isStreaming, currentThreadId } = useTambo();
  const { value, setValue, submit } = useTamboThreadInput();
  const { metrics, startTimer, markFirstRender, markComplete, reset } =
    useMetrics();
  const lastPrompt = useRef<string | null>(null);
  const wasStreaming = useRef(false);
  const pendingSubmit = useRef(false);

  useEffect(() => {
    onMetrics(metrics);
  }, [metrics, onMetrics]);

  useEffect(() => {
    if (!prompt || prompt === lastPrompt.current) return;
    lastPrompt.current = prompt;
    reset();
    startTimer();
    setValue(prompt);
    pendingSubmit.current = true;
  }, [prompt, setValue, reset, startTimer]);

  // Wait for React state to flush before submitting
  useEffect(() => {
    if (pendingSubmit.current && value === lastPrompt.current) {
      pendingSubmit.current = false;
      submit();
    }
  }, [value, submit]);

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
              {message.content
                .filter(
                  (block): block is { type: "text"; text: string } =>
                    "type" in block && block.type === "text"
                )
                .map((block, i) => (
                  <p key={i}>{block.text}</p>
                ))}
            </div>
          ) : (
            <div className="space-y-3">
              {message.content.map((block, i) => {
                if ("type" in block && block.type === "text") {
                  return (
                    <p key={i} className="text-sm">
                      {(block as { text: string }).text}
                    </p>
                  );
                }
                if ("type" in block && block.type === "component") {
                  const componentBlock = block as TamboComponentContent;
                  return (
                    <ComponentRenderer
                      key={componentBlock.id ?? i}
                      content={componentBlock}
                      threadId={currentThreadId}
                      messageId={message.id}
                      fallback={
                        <div className="text-sm text-muted-foreground">
                          Unknown component: {componentBlock.name}
                        </div>
                      }
                    />
                  );
                }
                return null;
              })}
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
