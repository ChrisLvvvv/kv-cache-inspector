# KV Cache Inspector - Task Plan

## Phase 0 - Repository and tooling
- [x] Initialize `kv-cache-inspector` repository
- [x] Configure Git and GitHub on the Mac mini
- [x] Create base folders: `docs/`, `web/`, `data/`
- [ ] Add basic project README

## Phase 1 - Frontend setup
- [x] Scaffold React + TypeScript + Vite app in `web/`
- [x] Install dependencies and verify local dev server (`npm run dev`)
- [x] Replace default template with a minimal app shell
- [x] Configure basic project structure under `web/src`
- [x] Add a simple home page with placeholder text

## Phase 2 - Data model and sample data
- [x] Define an initial JSON schema for KV cache dumps
- [x] Add sample KV cache JSON files under `data/samples/`
- [x] Implement TypeScript types for the schema in `web/`

## Phase 3 - Basic visualizations
- [ ] Implement file selection or sample selection
- [ ] Show a basic summary of KV cache data (layers, heads, sizes)
- [ ] Implement a simple per layer or per head view

## Phase 4 - Polish and documentation
- [ ] Improve styling and layout
- [ ] Document usage and setup steps in `README.md`
- [ ] Record limitations and future ideas in `docs/findings.md`
