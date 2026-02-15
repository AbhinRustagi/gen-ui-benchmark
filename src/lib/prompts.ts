export interface PresetPrompt {
  label: string;
  prompt: string;
}

export const presetPrompts: PresetPrompt[] = [
  {
    label: "Sales Dashboard",
    prompt:
      "Show me a sales dashboard for Q1 2025 with revenue, orders, average order value, and conversion rate. Include a bar chart of monthly revenue.",
  },
  {
    label: "Feedback Form",
    prompt:
      "Create a user feedback form with fields for name, email, rating (1-5), and comments.",
  },
  {
    label: "Cloud Comparison",
    prompt:
      "Show a comparison table of AWS, Azure, and GCP with columns for compute pricing, storage pricing, free tier, and global regions.",
  },
  {
    label: "Weather Card",
    prompt:
      "Display a weather forecast card for New York City showing temperature, humidity, wind speed, and conditions.",
  },
  {
    label: "Market Share Pie",
    prompt:
      "Show a pie chart of browser market share: Chrome 65%, Safari 18%, Firefox 3%, Edge 5%, Others 9%.",
  },
  {
    label: "Project Timeline",
    prompt:
      "Show a project timeline table with 6 phases: Research, Design, Development, Testing, Staging, and Launch — with start date, end date, status, and owner columns.",
  },
];
