# KV Cache Inspector

KV Cache Inspector is a small web based visualization tool that helps explore KV cache behavior for large language models. It is primarily aimed at supporting research and paper writing, not production serving.

## Repository layout

- `web/` - React + TypeScript + Vite frontend
- `docs/` - project meta documentation
  - `task_plan.md` - high level task plan with phases and checkboxes
  - `findings.md` - technical findings, design decisions, and pitfalls
  - `progress.md` - chronological progress log
- `data/` - sample KV cache dump files for development and testing

## Status

The project is under active early development. The first goal is to set up the frontend skeleton and define a simple JSON schema for KV cache dumps.