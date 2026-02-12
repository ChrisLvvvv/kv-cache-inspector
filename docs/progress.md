# KV Cache Inspector - Progress Log

This file records what was done in chronological order.

## 2026-02-11

- Removed all previous contents of the repository to start fresh.
- Created `docs/`, `data/`, and `web/` directories as the new project structure.
- Added initial versions of `task_plan.md`, `findings.md`, and `progress.md`.
- Wrote a minimal `README.md` describing the purpose and layout of the project.

## 2026-02-12

- Initialized the React + TypeScript + Vite frontend in `web/` and verified it runs with `npm run dev`.
- Removed the default Vite template content.
- Built a minimal page skeleton with `main.tsx`, `App.tsx`, and base styles in `styles.css`.

## 2026-02-12 (Data model v0)

- Added `data/samples/demo-kv-cache.json` as the first sample KV cache dump.
- Defined initial KV cache TypeScript types in `web/src/types/kv-cache.ts`.
- Created parser contract and placeholder-based parser entry in `web/src/utils/kvCacheParser.ts`.
