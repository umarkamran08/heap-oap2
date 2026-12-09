# heap-oap2: OpenAI Agents SDK (Python) + vue

<!-- GENERATED from registry.json by 2-shared/qa-kit/registry.py. Do not edit: change the registry entry. -->

Docs QA harness for CopilotKit + OpenAI Agents SDK (Python) (vue): https://docs.copilotkit.ai/vue/openai-agents-python. One route per doc page, doc code verbatim, one clip per page. The goal is to show doc defects; fixes that hide one are banned. Overview: [README.md](README.md).

## Rules

`.qa/` is the vendored copy of the shared tooling and rules (written by the sync script; never edit it here). Only the core is always loaded; open the pack for the job at hand.

@.qa/rules/CORE.md

- Building or changing a page, probing, findings: [.qa/rules/packs/build.md](.qa/rules/packs/build.md)
- Recorder actions, evidence, Notepad note: [.qa/rules/packs/clip.md](.qa/rules/packs/clip.md)
- Narration: [.qa/rules/packs/voice.md](.qa/rules/packs/voice.md)
- Doc drift and versions: [.qa/rules/packs/drift.md](.qa/rules/packs/drift.md)
- Report rows: [.qa/rules/packs/report.md](.qa/rules/packs/report.md)
- Reviewing clips: [.qa/rules/packs/review.md](.qa/rules/packs/review.md)

## This repo

- GitHub: `umarkamran08/heap-oap2` (branch `main`).
- Ports (never 3000 / 8000):
  - **5130**: frontend (Vite)
  - **8130**: runtime (my-copilot-app/server.openai.ts, one runtime per path prefix)
  - **8131**: agent for the guide pages (backend/main.py)
  - **8132**: page agents
  - **8134**: page agents
  - **8135**: the Vue quickstart's own server.ts (quickstart route only)
  - **8136**: page agents
- Keys: `OPENAI_API_KEY`, `CPK_INTELLIGENCE_API_KEY`. Names in `.env.example`; values in gitignored env files locally and GitHub secrets in CI. Never print or commit them.
- The doc's ports 5173 / 8200 / 8000 are overridden. Page agents take 8132–8139; the runtime is one CopilotRuntime per path prefix (`/<page>/api/copilotkit`).
- The Vue quickstart has no Vue steps or Python agent (FINDINGS #1): the runtime's `HttpAgent`s (`default`, `openai_agent`) and the agents behind them are harness wiring; the finding stands.
- Env files: `backend/.env` (`OPENAI_API_KEY`), `my-copilot-app/.env.intelligence` (`CPK_INTELLIGENCE_API_KEY`).
- `vite` dev never type-checks: `vue-tsc` / `vite build` errors are build-only findings.
- Start everything: `bash start-all.sh`. Recorder: `autorecorder/` (`npm run record -- --pages=<id>`, `doctor`); `autorecorder/core/` is generated, never edited here.
- `assignment.json` is the single record per page: status, findings, clip and Loom link, and for a finding clip its doc evidence, Notepad note and level (`finding`).
