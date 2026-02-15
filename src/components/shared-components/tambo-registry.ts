import { z } from "zod";
import { Chart, DataTable, InfoCard, Dashboard } from "./chart";

export const tamboComponents = [
  {
    name: "Chart",
    description:
      "Display a chart (bar, line, or pie) with labeled data points. Use for any data visualization request.",
    component: Chart,
    propsSchema: z.object({
      title: z.string().describe("Chart title"),
      type: z.enum(["bar", "line", "pie"]).describe("Chart type"),
      data: z
        .array(
          z.object({
            name: z.string().describe("Data point label"),
            value: z.number().describe("Data point value"),
          })
        )
        .describe("Data points"),
    }),
  },
  {
    name: "DataTable",
    description:
      "Display a data table with columns and rows. Use for comparison tables, listings, or tabular data.",
    component: DataTable,
    propsSchema: z.object({
      title: z.string().describe("Table title"),
      columns: z.array(z.string()).describe("Column headers"),
      rows: z
        .array(z.array(z.string()))
        .describe("Row data, each row is an array of cell values"),
    }),
  },
  {
    name: "InfoCard",
    description:
      "Display an information card with a title, description, and key stats. Use for summaries, profiles, or overview cards.",
    component: InfoCard,
    propsSchema: z.object({
      title: z.string().describe("Card title"),
      description: z.string().describe("Card description"),
      stats: z
        .array(
          z.object({
            label: z.string().describe("Stat label"),
            value: z.string().describe("Stat value"),
          })
        )
        .describe("Key statistics"),
    }),
  },
  {
    name: "Dashboard",
    description:
      "Display a dashboard with stat cards and a chart. Use for overviews, dashboards, and multi-metric displays.",
    component: Dashboard,
    propsSchema: z.object({
      title: z.string().describe("Dashboard title"),
      stats: z
        .array(
          z.object({
            label: z.string().describe("Metric label"),
            value: z.string().describe("Metric value"),
          })
        )
        .describe("Key metrics"),
      chart: z.object({
        title: z.string().describe("Chart title"),
        type: z.enum(["bar", "line", "pie"]).describe("Chart type"),
        data: z
          .array(
            z.object({
              name: z.string(),
              value: z.number(),
            })
          )
          .describe("Chart data points"),
      }),
    }),
  },
];
