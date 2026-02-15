"use server";

import { streamUI } from "ai/rsc";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import {
  Chart,
  DataTable,
  InfoCard,
  Dashboard,
} from "@/components/shared-components/chart";

export async function generateUI(prompt: string) {
  const result = await streamUI({
    model: openai("gpt-4o"),
    system:
      "You are a UI generator. Based on the user's request, choose the most appropriate tool to render a component. Always use a tool — never respond with just text.",
    prompt,
    text: ({ content }) => <div className="prose dark:prose-invert">{content}</div>,
    tools: {
      chart: {
        description:
          "Display a chart (bar, line, or pie) with labeled data points. Use for any data visualization request.",
        parameters: z.object({
          title: z.string().describe("Chart title"),
          type: z.enum(["bar", "line", "pie"]).describe("Chart type"),
          data: z
            .array(
              z.object({
                name: z.string(),
                value: z.number(),
              })
            )
            .describe("Data points with name and value"),
        }),
        generate: async function* ({ title, type, data }) {
          yield <div className="animate-pulse h-64 bg-muted rounded" />;
          return <Chart title={title} type={type} data={data} />;
        },
      },
      dataTable: {
        description:
          "Display a sortable data table with columns and rows. Use for comparison tables, listings, or tabular data.",
        parameters: z.object({
          title: z.string().describe("Table title"),
          columns: z.array(z.string()).describe("Column headers"),
          rows: z
            .array(z.array(z.string()))
            .describe("Row data, each row is an array of cell values"),
        }),
        generate: async function* ({ title, columns, rows }) {
          yield <div className="animate-pulse h-64 bg-muted rounded" />;
          return <DataTable title={title} columns={columns} rows={rows} />;
        },
      },
      infoCard: {
        description:
          "Display an information card with a title, description, and key stats. Use for summaries, profiles, or overview cards.",
        parameters: z.object({
          title: z.string().describe("Card title"),
          description: z.string().describe("Card description"),
          stats: z
            .array(
              z.object({
                label: z.string(),
                value: z.string(),
              })
            )
            .describe("Key statistics or metrics"),
        }),
        generate: async function* ({ title, description, stats }) {
          yield <div className="animate-pulse h-48 bg-muted rounded" />;
          return (
            <InfoCard title={title} description={description} stats={stats} />
          );
        },
      },
      dashboard: {
        description:
          "Display a dashboard with multiple stat cards and a chart. Use for overviews, dashboards, and multi-metric displays.",
        parameters: z.object({
          title: z.string().describe("Dashboard title"),
          stats: z
            .array(
              z.object({
                label: z.string(),
                value: z.string(),
              })
            )
            .describe("Key metrics displayed as cards"),
          chart: z
            .object({
              title: z.string(),
              type: z.enum(["bar", "line", "pie"]),
              data: z.array(
                z.object({
                  name: z.string(),
                  value: z.number(),
                })
              ),
            })
            .describe("Chart displayed in the dashboard"),
        }),
        generate: async function* ({ title, stats, chart }) {
          yield <div className="animate-pulse h-96 bg-muted rounded" />;
          return <Dashboard title={title} stats={stats} chart={chart} />;
        },
      },
    },
  });

  return result.value;
}
