import { streamText, convertToModelMessages } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";

export async function POST(request: Request) {
  const { messages: uiMessages } = await request.json();
  const messages = await convertToModelMessages(uiMessages);

  const result = streamText({
    model: openai("gpt-4o"),
    system:
      "You are a UI generator. Based on the user's request, choose the most appropriate tool to render a component. Always use a tool — never respond with just text.",
    messages,
    tools: {
      chart: {
        description:
          "Display a chart (bar, line, or pie) with labeled data points. Use for any data visualization request.",
        inputSchema: z.object({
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
      },
      dataTable: {
        description:
          "Display a data table with columns and rows. Use for comparison tables, listings, or tabular data.",
        inputSchema: z.object({
          title: z.string().describe("Table title"),
          columns: z.array(z.string()).describe("Column headers"),
          rows: z
            .array(z.array(z.string()))
            .describe("Row data, each row is an array of cell values"),
        }),
      },
      infoCard: {
        description:
          "Display an information card with a title, description, and key stats. Use for summaries, profiles, or overview cards.",
        inputSchema: z.object({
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
      },
      dashboard: {
        description:
          "Display a dashboard with stat cards and a chart. Use for overviews, dashboards, and multi-metric displays.",
        inputSchema: z.object({
          title: z.string().describe("Dashboard title"),
          stats: z
            .array(
              z.object({
                label: z.string(),
                value: z.string(),
              })
            )
            .describe("Key metrics displayed as cards"),
          chart: z.object({
            title: z.string(),
            type: z.enum(["bar", "line", "pie"]),
            data: z.array(
              z.object({
                name: z.string(),
                value: z.number(),
              })
            ),
          }),
        }),
      },
    },
  });

  return result.toUIMessageStreamResponse();
}
