# FINDINGS — OpenAIAgents-Vue

Open doc defects found implementing https://docs.copilotkit.ai/vue/openai-agents-python (Vue frontend + OpenAI Agents SDK Python backend).
Stack: @copilotkit/vue 1.93.1, @copilotkit/runtime 1.93.1 (npm latest, CI 2026-12-21), @ag-ui/client 1.0.6, vue 3.5.48, vite 8.4.4; openai-agents 0.28.0, ag-ui-openai-agents 0.2.0, fastapi 0.168.1, uvicorn 0.57.0; Python 3.13.15, Node 26.7.0, npm 12.0.2; Microsoft Windows 11 Pro. Docs: https://docs.copilotkit.ai/vue/openai-agents-python (snapshot 2026-11-29).

## Dev blockers

### [Quickstart](https://docs.copilotkit.ai/vue/openai-agents-python)
**#1 The Vue quickstart never connects an OpenAI Agents SDK agent.**
- **Doc:** the page (`/vue/openai-agents-python`) is the generic Vue quickstart: `server.ts` registers `default: new BuiltInAgent({ model: "openai:gpt-6-luna", ... })`. Its callout says "Already have an agent? Do not use BuiltInAgent ... use your framework's quickstart for the runtime wiring so it registers your agent instead": it sends readers to 'your framework's quickstart' (no link), which is this page, the sidebar's Quickstart for OpenAI Agents SDK in the Vue docs. No `HttpAgent`, no Python `Agent` / `ag_ui_openai_agents` endpoint anywhere on the page.
- **Result:** following the page gives a Vue chat that talks to CopilotKit's own BuiltInAgent (it replies), never to an OpenAI Agents SDK agent. **Confirmed by harness:** every other page runs on `my-copilot-app/server.openai.ts` (`HttpAgent` to the React quickstart's `main.py`: `OpenAIAgentsAgent` + `add_openai_agents_fastapi_endpoint`), which the reader would have to work out alone.

### [Agent Config](https://docs.copilotkit.ai/vue/openai-agents-python/agent-config)
**#5 No Vue frontend; the agent's `_common` module is only in the linked showcase repo.**
- **Doc:** "The page publishes its typed config with useAgentContext…"; the Code tab is React only (`@copilotkit/react-core/v2`, `use-agent-config.ts`); `agent_config.py` uses `model=MODEL, model_settings=chat_settings()` from `demo_agents._common`, which is not on the page (only in the linked showcase repo, `src/demo_agents/_common.py`).
- **Result:** nothing to build in Vue. **Confirmed by harness:** a Vue `useAgentContext` + stand-in `MODEL`/`chat_settings` replies.

### [State Rendering](https://docs.copilotkit.ai/vue/openai-agents-python/generative-ui/state-rendering)
**#6 The UI reads state keys the agent never writes.**
- **Doc:** `type ResearchState = { status?: string; draft?: string; completed?: number; total?: number };` vs the agent's `shared_state().update(document=document)`; the wrapped `shared_state_streaming_agent` is never shown.
- **Result:** after asking for a draft, the panel never shows the agent's state: it stays `Idle` with an empty bar and no draft (the agent can only ever write `document`).

### [Sub-agents](https://docs.copilotkit.ai/vue/openai-agents-python/multi-agent/subagents)
**#11 The delegation log, the page's main feature, has no frontend code.**
- **Doc:** subtitle "Decompose work across multiple specialized agents with a visible delegation log."; under "Rendering a live delegation log": "On the frontend, the delegation log is a reactive render of the `delegations` slot." No Vue code anywhere on the page; the Code tab frontend is React only (`page.tsx`, `delegation-log.tsx`).
- **Result:** the supervisor replies in chat, but no delegation log shows; a Vue reader has nothing to render it with (owner 2026-11-23: main feature, ❌).

### [Render agent state in your app](https://docs.copilotkit.ai/vue/openai-agents-python/shared-state/rendering-in-app)
**#26 Asking the agent to mark an item done never changes the canvas.**
**Doc:** "Ask the agent to mark the prototype item as done. The item's `data-done` changes to `true` on the canvas without a page reload." The page shows only the Vue canvas and no agent; it links Shared State.
**Result:** with the Shared State page's agent (HARNESS wiring, 8136), the agent can't mark the item done (CI 2026-12-07: "I can't update the project list directly here. The prototype item is still marked as not done."), and `data-done` on "Build a prototype" stays `false`. The Shared State agent only has a `set_notes` tool writing `notes`; no shown agent writes the canvas's `items`.

## Minor notes

- **#10** WebMCP: `searchOrders()` (the reader's own app function) is never defined; stubbed in the harness. The `webmcp: false` snippet under "Expose every tool" is an untitled `tsx` fence (no Vue wrapper, no imports); minor.
- **#11** Sub-agents (minor part): `demo_agents._common` (`MODEL`, `chat_settings`) is not on the page, only in the linked showcase repo.
- **#9** HITL Overview: `hitl.py` imports `demo_agents._common` (never shown), and its prompt names a `book_call` tool while the Vue tool is `schedule_meeting`. The page's `TimePickerCard.vue` now renders and booking completes.
- **#12** Prebuilt Components / Threads Drawer: `agent-id` "my-agent" / "support" that nothing registers. Prebuilt Components' new `useConfigureSuggestions` snippet showed no suggestion chips in the chat in two local probes (2026-11-24).
- **#13** Slots: two different snippets are both titled `SupportChat.vue`.
- **#14** Headless Threads: `server.ts` uses `agent` and `verifyAppSession` without defining them.
- **#15** VS Code Extension: `code --install-extension copilotkit.copilotkit` names an id not on the Marketplace (real: `copilotkit.copilotkit-vscode-extension`); "three sidebars" but two listed.
- **#16** Tool Rendering: `WeatherToolCard` reads `parameters.city`, the tool arg is `location` (empty heading); agent snippet uses undefined `SYSTEM_PROMPT`, `MODEL`, `chat_settings()`, `search_flights`, `get_stock_price`, `roll_d20`.
- **#17** MCP Apps: `agents: { default: agent }` uses an undefined `agent`; server URL is the `mcp.example.com` placeholder.
- **#20** Shared State: agent snippets use `MODEL`, `chat_settings`, `shared_state`, `RunContextWrapper`, `json` with no imports.
- **#21** State Streaming: `shared_state_streaming_agent` wrapped by `DocumentStreamingAgent` is never shown.
- **#22** Governed Actions: no agent shown; `handleApproval` calls `executeSideEffect`, never defined.
- **#27** Governed Actions: "The approval card shows the action, its reference, and its arguments", but the page's `GovernedActionCard.vue` renders only `summary` and the buttons.
- **#23** All pages: `runtime-url="/api/copilotkit"` 404s on Vite (no proxy shown).
- **#24** Shared State / State Streaming: the OpenAI Agents streaming sample is introduced as "The sample below is the LangChain (Python) version."; Sub-agents talks about "the Built-in Agent example" and "the LangGraph excerpt above".
- **#25** useInterrupt / Headless interrupts: the banner now says "Use `useHumanInTheLoop` on this framework", while the HITL Overview shows a `needs_approval=True` tool ending the run "with an interrupt for that call, which `useInterrupt` renders".

## Build-only
