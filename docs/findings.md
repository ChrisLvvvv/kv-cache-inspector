# KV Cache Inspector - Findings

This file records important technical findings, design decisions, and pitfalls.

## 2026-02-11

- Topic: Repository layout  
  - Decision: Use `web/` for the React frontend, `docs/` for meta documentation, and `data/` for sample KV cache dumps.  
  - Rationale: Keeps the project structure simple and makes it easy for tools and AI to understand where things live.

- Topic: Project scope  
  - Decision: The first version is a frontend only app that reads KV cache dumps as JSON files and renders visualizations in the browser.  
  - Rationale: Avoids backend complexity and focuses on research oriented visualization first.