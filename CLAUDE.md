# Gen UI Benchmark

## What This Is

A public-facing Next.js app that compares three generative UI approaches side by side:
- **Thesys C1** — API middleware that generates UI markup, rendered by `@thesysai/genui-sdk`
- **Tambo** — Client-side SDK where you register React components + Zod schemas
- **Vercel AI SDK** — `streamText` with tool calls, client renders shared components

## Architecture

- `src/app/api/thesys/route.ts` — Proxies to Thesys C1 API (keeps API key server-side)
- `src/app/api/vercel-ai/route.ts` — Uses AI SDK `streamText` with tool definitions
- `src/components/shared-components/` — Shared Chart, DataTable, InfoCard, Dashboard components used by both Tambo and Vercel AI SDK
- `src/components/shared-components/tambo-registry.ts` — Wraps shared components for Tambo's registration format
- `src/components/*-panel.tsx` — One panel per library
- `src/components/benchmark-shell.tsx` — Main layout orchestrating all three panels
- `src/lib/metrics.ts` — `useMetrics()` hook for timing
- `src/lib/prompts.ts` — Preset benchmark prompts

## Environment Variables

- `THESYS_API_KEY` — server-side only
- `NEXT_PUBLIC_TAMBO_API_KEY` — client-side (Tambo designed for this)
- `OPENAI_API_KEY` — server-side only (used by Vercel AI SDK)

## Dependencies

Uses `.npmrc` with `legacy-peer-deps=true` due to conflicts between Zod v3 (Thesys/Crayon) and Zod v4 (AI SDK v6).
