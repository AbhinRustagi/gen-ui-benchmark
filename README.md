# Gen UI Benchmark

This project was bootstrapped using AI-assisted code generation to quickly evaluate generative UI frameworks. The focus of this experiment was on architecture, testing different approaches, and drawing insights from each framework’s behavior.

Compare generative UI libraries side by side. Send the same prompt to three different approaches and see how they render, how fast they respond, and what they produce.

## The Contenders

| Library                             | Approach                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------ |
| [Thesys C1](https://thesys.dev)     | API middleware generates UI markup, SDK renders it                       |
| [Tambo](https://tambo.co)           | Register React components with Zod schemas, AI picks and streams props   |
| [Vercel AI SDK](https://ai-sdk.dev) | `streamText` with tool calls, client renders components from tool output |

## Setup

```bash
npm install
cp .env.local.example .env.local
```

Add your API keys to `.env.local`:

- `THESYS_API_KEY` — from [thesys.dev](https://thesys.dev)
- `NEXT_PUBLIC_TAMBO_API_KEY` — from [tambo.co](https://tambo.co)
- `OPENAI_API_KEY` — from [platform.openai.com](https://platform.openai.com)

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How It Works

- Type a prompt or click a preset (sales dashboard, comparison table, pie chart, etc.)
- All three panels receive the same prompt simultaneously
- Each panel shows time-to-first-render (TTFR) and total render time
- Thesys generates its own UI from scratch; Tambo and Vercel AI SDK render the same shared React components (Chart, DataTable, InfoCard, Dashboard) so you can compare apples to apples on those two

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/gen-ui-benchmark&env=THESYS_API_KEY,NEXT_PUBLIC_TAMBO_API_KEY,OPENAI_API_KEY)

## Tech Stack

- Next.js 15 (App Router)
- Tailwind CSS v4 + shadcn/ui
- Recharts
- TypeScript
