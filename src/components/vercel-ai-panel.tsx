"use client";

import { useEffect, useRef } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import {
  Chart,
  DataTable,
  InfoCard,
  Dashboard,
} from "@/components/shared-components/chart";
import { useMetrics, type Metrics } from "@/lib/metrics";

interface VercelAIPanelProps {
  prompt: string | null;
  onMetrics: (metrics: Metrics) => void;
}

function ToolRenderer({
  toolName,
  input,
}: {
  toolName: string;
  input: Record<string, unknown>;
}) {
  switch (toolName) {
    case "chart":
      return (
        <Chart
          title={input.title as string}
          type={input.type as "bar" | "line" | "pie"}
          data={input.data as { name: string; value: number }[]}
        />
      );
    case "dataTable":
      return (
        <DataTable
          title={input.title as string}
          columns={input.columns as string[]}
          rows={input.rows as string[][]}
        />
      );
    case "infoCard":
      return (
        <InfoCard
          title={input.title as string}
          description={input.description as string}
          stats={input.stats as { label: string; value: string }[]}
        />
      );
    case "dashboard":
      return (
        <Dashboard
          title={input.title as string}
          stats={input.stats as { label: string; value: string }[]}
          chart={
            input.chart as {
              title: string;
              type: "bar" | "line" | "pie";
              data: { name: string; value: number }[];
            }
          }
        />
      );
    default:
      return (
        <div className="text-sm text-muted-foreground">
          Unknown tool: {toolName}
        </div>
      );
  }
}

export function VercelAIPanel({ prompt, onMetrics }: VercelAIPanelProps) {
  const { metrics, startTimer, markFirstRender, markComplete, reset } =
    useMetrics();
  const lastPrompt = useRef<string | null>(null);
  const firstRenderDone = useRef(false);

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/vercel-ai" }),
    onFinish: () => {
      markComplete();
    },
  });

  useEffect(() => {
    onMetrics(metrics);
  }, [metrics, onMetrics]);

  // Detect first render from status change
  useEffect(() => {
    if (status === "streaming" && !firstRenderDone.current) {
      firstRenderDone.current = true;
      markFirstRender();
    }
  }, [status, markFirstRender]);

  useEffect(() => {
    if (!prompt || prompt === lastPrompt.current) return;
    lastPrompt.current = prompt;
    firstRenderDone.current = false;
    reset();
    startTimer();
    sendMessage({ text: prompt });
  }, [prompt, sendMessage, reset, startTimer]);

  return (
    <div className="flex flex-col h-full overflow-y-auto p-4 space-y-4">
      {messages.length === 0 && (
        <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
          Send a prompt to see Vercel AI SDK&apos;s response
        </div>
      )}
      {messages.map((message) => (
        <div key={message.id} className="space-y-2">
          {message.role === "user" ? (
            <div className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
              {message.parts
                .filter((p) => p.type === "text")
                .map((p, i) => (
                  <p key={i}>{"text" in p ? p.text : ""}</p>
                ))}
            </div>
          ) : (
            <div className="space-y-3">
              {message.parts.map((part, i) => {
                if (part.type === "text" && "text" in part && part.text) {
                  return (
                    <p key={i} className="text-sm">
                      {part.text}
                    </p>
                  );
                }
                // Handle dynamic tool parts (tools not registered client-side)
                if (
                  part.type === "dynamic-tool" &&
                  "toolName" in part &&
                  "input" in part &&
                  part.input
                ) {
                  return (
                    <ToolRenderer
                      key={i}
                      toolName={part.toolName}
                      input={part.input as Record<string, unknown>}
                    />
                  );
                }
                // Handle typed tool parts (tool-chart, tool-dataTable, etc.)
                if (
                  part.type.startsWith("tool-") &&
                  "input" in part &&
                  part.input
                ) {
                  const toolName = part.type.replace("tool-", "");
                  return (
                    <ToolRenderer
                      key={i}
                      toolName={toolName}
                      input={part.input as Record<string, unknown>}
                    />
                  );
                }
                return null;
              })}
            </div>
          )}
        </div>
      ))}
      {status === "streaming" && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
          Generating...
        </div>
      )}
    </div>
  );
}
