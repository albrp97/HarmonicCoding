# Harmonic Coding

![Harmonic Coding: five harmonic waves and their combined signal. Human-directed AI development.](./harmonic-coding-banner.svg)

**Harmonic Coding is a collection of tools, skills and workflows for human-directed, AI-powered software development.** It’s built primarily for [Pi](https://pi.dev/), a terminal coding agent.

The developer sets the scope, chooses the main model, controls delegation and defines the acceptance criteria. The main agent implements changes, runs checks and reports results. The goal is to balance software quality and model cost by selecting the skills, context and model needed for each task.

**EVA for Pi** is the runtime. Its custom context manager, **EVA memory**, is based on [Observational Memory](https://mastra.ai/docs/memory/observational-memory). It preserves decisions and their sources across context compaction within a conversation branch.

[Install](#install-eva-for-pi) · [EVA memory](#eva-memory) · [Context modes](#context-modes) · [Dashboard](#context-dashboard) · [Skills](#skills-and-workflows) · [Subagents](#subagents) · [Tools](#tools) · [Workspace](#workspace) · [Benchmarks](#benchmarks) · [Pareto chart](#pareto-frontier) · [Documentation](#documentation)

## Components

| Component | Purpose |
|---|---|
| [EVA memory](pi/agent/extensions/eva-shared/memory.ts) | Background observations, bounded notes, context checkpoints and retrieval of original evidence. |
| [Skills](pi/agent/skills/) | Six sets of task-specific instructions for implementation, testing, documentation, review, research and delegation. |
| [Subagents](pi/agent/extensions/eva-shared/workers.ts) | Five specialist roles with separate model settings, explicit permissions and task dependencies. |
| [Tools](pi/agent/extensions/) | Diff review, web research, browser and desktop control, task tracking and interactive decisions. |
| [Workspace](pi/workspace/) | Independent Pi sessions in one terminal, live progress and native notifications. |

## Install EVA for Pi

**Requirements:** macOS or Linux, Git and Pi with a configured model provider. Tested with Pi **1.12.0**. The multi-session workspace also requires `tmux`.

<details>
<summary>Install Pi 1.12.0 with npm</summary>

Requires Node.js 22.19 or newer. Check `pi --version` first if Pi is already installed.

```sh
npm install -g --ignore-scripts @earendil-works/pi-coding-agent@1.12.0
pi
```

Configure a provider and select a model in Pi before installing EVA.

</details>

**Data access:** EVA installs executable extensions for the current user. Memory helpers can send visible messages, tool calls, results and images to the configured provider. Neither observation nor traditional compaction automatically redacts credentials.

```sh
git clone https://github.com/albrp97/HarmonicCoding.git
cd HarmonicCoding
./scripts/install-pi.sh
```

The [installer](scripts/install-pi.sh) copies the extensions, skills and notification icon to `~/.pi/agent/`, plus the launcher, Fish function and tmux configuration. It backs up replaced files under `~/.local/state/harmonic-coding/backups/` and preserves settings, sign-ins, sessions, themes and unrelated extensions.

| Action | Command |
|---|---|
| Start or reattach to the workspace | `pi` in a new interactive Fish shell, or `eva-pi` with `~/.local/bin` on `PATH` |
| Start a single session | `command pi` in Fish, or `pi` in another shell |
| Verify the installation in Pi | `/context status details` and `/subagents status` |
| Upgrade | Update the checkout, rerun `./scripts/install-pi.sh`, then `/reload` in Pi. Restart the workspace for launcher or tmux changes. |

The [EVA-01 theme](https://github.com/albrp97/EVANGELION_dotfiles) is optional. Its `--pi-only` installer updates presentation only. Existing dotfiles users should install the runtime from this repository. [Rollback instructions](docs/eva-pi-development.md#rollback)

## EVA memory

EVA manages the active context window while retaining the original session history in Pi’s JSONL files. Memory is local to the current conversation branch. It requires no vector database, cross-session index or separate memory service.

### Context modes

Run **`/context`** in Pi to open the mode picker. Its title shows the selection and the effective mode, for example `auto → coding`. **Auto** is the default selector. **Standard**, **Coding** and **Research** are the three operating modes. You can also set one directly:

| Command | When to use it | What changes |
|---|---|---|
| `/context auto` | Work that changes between tasks | Use the trusted project default if set. Otherwise infer the mode locally from the request, without a model call. Short follow-ups retain the previous mode. |
| `/context standard` | Writing, translation or general conversation | Use traditional compaction. The Observer and Reflector stop, and `eva_recall` is unavailable. History is preserved. |
| `/context coding` | Implementation, debugging, tests and review | Track requirements, affected files, decisions and their rationale, failed attempts, verification and pending work. Load coding guidance and select testing, review or project documentation guidance as needed. |
| `/context research` | Comparing sources or investigating a question | Distinguish evidence from inference. Preserve sources, dates, units, conflicting findings and open questions. Keep more recent text and notes. Authorized workers run in the background by default. |

A direct choice overrides the project default for this conversation and survives resume. If a request is running, Pi queues the change until it finishes. Switching modes neither changes the chat model nor grants delegation permission. Coding and Research can catch up on eligible messages retained from Standard once observation starts.

**Project default:** merge `"evaContext": { "mode": "coding" }` into a trusted project’s `.pi/settings.json`, then `/reload`. Valid values are `standard`, `coding` and `research`. `/context auto` clears the conversation override. In Auto, `/review` selects Coding for the read-only review. [Project settings and skill selection](docs/guide/pi.md#project-defaults-and-skills)

### Context dashboard

| Command | What it shows |
|---|---|
| `/context status` | Effective mode and why it was chosen, queued changes, delegation setting, context usage, memory activity, compaction target and backup state. |
| `/context status details` | The same snapshot plus pending batch size, retention and reflection budgets, the last memory event, and skills and tools selected for the last request. |

Both commands read local state without calling a model. Run either again to refresh.

- **Context** measures tokens in the active window. **Coverage** counts eligible entries observed, not tokens. A gap in older entries can prevent a checkpoint even with high coverage.
- **Next batch** estimates how much text is waiting for observation. **Checkpoint** shows the estimated size of a ready checkpoint against its budget. **Compaction** tells you whether a traditional backup is idle, preparing or prepared. Preparing a backup does not shorten the conversation.
- **Saved notes** or **Active notes** estimates note size. The reduction compares characters with the source, not tokens saved in the active window. **Observer I/O** and **Reflect I/O** report separate model usage. A rejected reflection leaves the existing notes intact.

Footer indicators: `↻` observing · `◇` reflecting · `≡` assembling a checkpoint · `…` traditional summary · `!` warning · `~` estimate. [Dashboard field reference](docs/guide/pi.md#reading-context-status)

### Architecture

```mermaid
flowchart LR
    H[Session branch] -->|Eligible entries| O[Observer]
    O --> N[Notes with source IDs]
    N -->|Near budget| R[Reflector]
    R -->|Validated edits| N
    N --> C[Checkpoint]
    H -->|Recent messages verbatim| C
    C --> P[Active context]
    H -->|Fallback| S[Traditional summary]
    S --> P
    P -.->|eva_recall| H
```

1. **Observation:** A background model converts eligible batches into notes linked to the original session entries.
2. **Reflection:** As notes approach their budget, the Reflector proposes revisions. Invalid, stale or oversized results leave the existing notes intact.
3. **Compaction:** At a safe boundary, EVA assembles a checkpoint locally from validated notes, any prior summary and recent messages kept verbatim. Incomplete coverage or an oversized checkpoint triggers traditional summarization instead.
4. **Recall:** `eva_recall` retrieves up to five eligible original excerpts by entry ID or literal text in Coding and Research. Lookup requires no model call.

### Compaction by mode

Default token targets for a **272K** Codex window with Pi’s default compaction settings. Coding and Research start observing at **60K** in **20K** batches. The Reflector starts at 80% of the note budget and targets 50%.

| Mode | Prepare backup from | Compact from | Recent text target | Note budget | Reflect trigger → target |
|---|---:|---:|---:|---:|---:|
| Standard | ~217K | ~256K | Pi default | — | — |
| Coding | 180K | 200K | 40K | 20K | 16K → 10K |
| Research | 190K | 210K | 50K | 25K | 20K → 12.5K |

In Coding and Research, EVA prepares a traditional backup only if a checkpoint is at risk. Automatic compaction waits for a safe boundary. Use **`/compact`** to compact now: a valid checkpoint takes priority, then a safe prepared summary. **`/compact <instructions>`** requests a fresh traditional summary. Custom instructions, overflow or a missing safe summary can pause the session.

[Memory design](docs/eva-pi-memory.md) · [Thresholds and fallback](docs/guide/pi.md#background-compaction) · [Model routing](#model-routing)

## Skills and workflows

EVA loads relevant skills per request. Skills provide instructions; they do not grant tool permissions.

| Skill | Workflow |
|---|---|
| [Coding](pi/agent/skills/eva-coding/SKILL.md) | Inspect existing behavior, make a focused change and verify the diff. |
| [Test-driven development](pi/agent/skills/eva-tdd/SKILL.md) | Establish a baseline, reproduce the failure, implement the fix and rerun the check. |
| [Project documentation](pi/agent/skills/eva-project-docs/SKILL.md) | Recover prior decisions and record durable changes in the relevant project guide. |
| [Review](pi/agent/skills/eva-review/SKILL.md) | Identify regressions, triggers and impact. `/review` also enforces read-only tool access. |
| [Research](pi/agent/skills/eva-research/SKILL.md) | Compare sources and distinguish verified findings from estimates and unknowns. |
| [Orchestration](pi/agent/skills/eva-orchestrate/SKILL.md) | Split independent tasks, declare dependencies and verify returned findings. |

## Subagents

Subagents are temporary workers within a request. Each receives a brief and declared prerequisite results, not the full conversation. The main agent owns edits, tests, verification and the final response.

### All five task roles

| Role | Access | Output |
|---|---|---|
| Scout | Project reads | Code paths, symbols, tests and supporting evidence |
| Analyst | Project reads | Comparisons, discrepancies and open questions |
| Researcher | Public web via Codex CLI | Sourced findings and links |
| Implementer | Project reads | Proposed patch and test plan, without applying changes |
| Reviewer | Project reads | Regressions with locations, triggers and impact |

Local workers cannot run a shell, access the network, edit files or spawn workers. These are tool restrictions, not an OS sandbox. Researchers receive public inputs only and cannot depend on local worker output.

### Delegation controls

| Command | Effect |
|---|---|
| `/subagents auto` | Ask before launching a proposed plan. Edit assignments, models or effort, approve that plan only, or continue solo. |
| `/subagents on` | Allow delegation for this conversation, including after resume. |
| `/subagents off` | Cancel active workers and disable delegation and model-backed web lookup. Memory remains independent. |
| `/subagents status` | Show effective routes, activity, elapsed time and reported token usage. |
| `/subagents models` | Configure per-role model and reasoning preferences. |

In Auto, a direct instruction to use subagents grants standing permission unless limited to **this request only**. Cancelling an approval never grants permission.

`eva_workers` runs independent assignments in parallel. Dependent work starts when its inputs are ready; failed prerequisites block dependents. Research mode defaults to background execution. The main agent collects results, verifies them and either accepts them or requests a correction.

### Model routing

EVA preserves the main model and its reasoning effort. On supported Codex tiers, context helpers default to one tier below the chat model, with Luna as the floor. Worker defaults depend on the role. The active chat tier caps both defaults and saved overrides.

| Role or operation | Astra chat | Sol chat | Terra chat | Luna chat |
|---|---|---|---|---|
| Scout, Analyst | Sol | Sol | Terra | Luna |
| Researcher, `codex_web` | Terra | Terra | Terra | Luna |
| Implementer, Reviewer outside Research | Astra | Sol | Terra | Luna |
| Implementer, Reviewer in Research | Sol | Sol | Terra | Luna |
| Observer, Reflector | Sol | Terra | Luna | Luna |
| Traditional summaries, background and foreground | Sol | Terra | Luna | Luna |

Default effort is **Medium**. Outside Research, Implementer and Reviewer inherit the chat effort with a Medium minimum. An Observer override also applies to reflection, not traditional summaries. For non-Codex providers, configure the Observer explicitly to enable observation. [Routing policy](pi/agent/extensions/eva-shared/policy.ts)

## Tools

| Command or operation | Agent tool | Access and limits |
|---|---|---|
| Public lookup or `/search <question>` | `codex_web` | Public queries with source links through the Codex CLI and existing login. |
| `/search <URL and task>` | `search_page` | JavaScript or Playwright in a temporary headless Chrome profile, separate from signed-in tabs. |
| `/browser <task>` | `browser` | Request-only control of running Chrome, including signed-in tabs, navigation, forms and page scripts. |
| `/desktop <task>` | `desktop` | Request-only access to graphical applications, accessibility controls and requested screenshots, subject to OS permissions. |
| `/review [target]` | `eva_diff` | Read-only review of local changes or a specified commit. No shell, writes or worker dispatch. |
| Original evidence | `eva_recall` | Eligible entries on the current session branch. |
| Interactive decisions | `eva_decide` | Single or multiple selections and a custom answer. |
| `/todo <request>` or `/todos` | `todo_write`, `todo_update`, `todo_read` | Session checklist and progress panel. |
| Delegation | `eva_workers` | Submit assignments, collect results and accept verified work. |

Browser automation requires `agent-browser`, Chrome and local Playwright. `/browser` checks the connection; `/browser close` disconnects without quitting Chrome. Desktop control requires `agent-desktop`. [Browser setup](docs/guide/pi.md#public-search-and-browser-control) · [Desktop setup](docs/guide/pi.md#desktop-control)

## Workspace

The optional private tmux workspace keeps conversations running independently in one terminal. Switching sessions or detaching does not interrupt active runs. Sessions share the filesystem; use separate Git worktrees for overlapping edits.

| Command or shortcut | Action |
|---|---|
| `/sessions` or **Ctrl+Alt+S** | Open the session list, grouped by directory and ordered by recent use. |
| **n**, **Enter**, **r** | Create, open or rename a conversation. |
| **Backspace**, then **Enter** | Move a saved session to `.eva-trash`. Removing the current session starts a replacement. |
| `/cd` or `/cd <path>` | Select a directory or start a fresh session there while idle. |
| **Ctrl+B**, then **d** | Detach without stopping work. Reattach with `pi` in Fish or `eva-pi`. |
| `/reload` | Reload extensions across the workspace. Busy sessions reload after their current answers. |
| `/quit` | Stop active runs and close the workspace without deleting saved conversations. |

Moving dots indicate activity. Bold session names mark unread answers until opened. The chevron identifies the current session.

### Live progress and interaction

- **Todos:** `/todo <request>` requests a tracked task. `/todos` shows the full list, including completed and cancelled items. Pi restores the checklist from the current branch on resume. `/todos reminders on` and `/todos reminders off` control model reminders. `/todo-diagnose` compares live and restored state.
- **Workers:** The shared panel prioritizes running and blocked tasks. `ready` means the main agent still needs to check the result. Long entries wrap; the panel hides during input and in small terminals.
- **Decisions:** Arrow keys, number keys and clicks select options. **Space** toggles multiple selections, **Other** accepts custom text and **Esc** cancels. Long questions and approval plans scroll independently of the actions.
- **Optional interface:** The [EVA-01 presentation layer](https://github.com/albrp97/EVANGELION_dotfiles/blob/main/docs/guides/theme-system.md#pi-cli) adds screenshot paste and thumbnails, paced scrolling, clickable links, follow-up queuing, expandable tool output and a model, context and quota footer.

[Panel controls and reminders](docs/guide/pi.md#live-progress-and-interaction) · [Session controls](docs/guide/pi.md#sessions-and-workspace)

### Desktop notifications

EVA sends one native alert per question or delegation approval and a separate alert for each successful final answer, even when focused. Editing an approval does not repeat the alert. Failed or aborted runs do not trigger completion alerts.

The body omits question and answer text. The title uses the session name or an excerpt of the first message for unnamed sessions. Rename private sessions with **r**.

- **macOS:** Install Homebrew’s `terminal-notifier`, run `./scripts/install-pi-notifier.sh` and allow notifications for **Pi**.
- **Linux:** Install `notify-send` from `libnotify`.
- **Test:** Run `/sessions notify-test`. [Notification troubleshooting](docs/guide/pi.md#desktop-notifications)

## Benchmarks

Four memory strategies ran on the **same 139 scored cases per strategy**, using GPT-6 Luna Medium for all roles and a 272K context window. These are adapted experiments, not official leaderboard scores. The strategies are benchmark configurations, not `/context` modes.

- **A · Default Pi:** traditional compaction in Pi 1.12.0.
- **B · Original OM:** the [pinned upstream Observational Memory implementation](https://github.com/amosblomqvist/pi-observational-memory/tree/78a1efcfdd46332253fb289724f05b26dfc7769e), including its worker tool loops.
- **C · EVA:** the installed default for observational memory. The Observer receives unfiltered tool results. EVA assembles checkpoints locally and falls back to traditional summaries when needed.
- **D · EVA Filtered:** experimental. Filters tool results only in the Observer’s input, leaving original evidence unchanged. It is not an installed mode.

### Benchmarks tested

| Benchmark | Cases per strategy | What the test measures |
|---|---:|---|
| [LongMemEval-S](benchmarks/eva/results.md#1-longmemeval-s--conversational-continuity) | 125 histories | Conversational recall after one forced compaction. Answer F1 measures text overlap with a held-out answer. |
| [SWE-bench Verified](benchmarks/eva/results.md#2-swe-bench-verified--autonomous-coding-without-forced-pressure) | 5 issues | Autonomous repairs in isolated Docker environments. The primary score grades source changes without candidate tests. No strategy compacted. |
| [LongSWE-Bench](benchmarks/eva/results.md#3-longswe-bench--coding-after-long-repository-context) | 5 issues | Hidden-test acceptance after reading 418K–483K tokens of repository context per issue. Agents could reread files. |
| [Compact-Bench E2](benchmarks/eva/results.md#4-compact-bench-e2--literal-retention-of-coding-details) | 4 histories | Mean share of visible details retained verbatim in the summary **and** recent messages. Each history has equal weight. |

| Result | A · Pi | B · Original OM | C · EVA | D · Filtered |
|---|---:|---:|---:|---:|
| LongMemEval-S · answer F1 | 10.31% | **50.67%** | 46.75% | 44.18% |
| SWE-bench Verified · source-only acceptance | 3/5 | 3/5 | 3/5 | **4/5** |
| LongSWE-Bench · strict acceptance | **4/5** | **4/5** | **4/5** | **4/5** |
| Compact-Bench E2 · mean visible retention | 10.19% | 45.90% | **47.27%** | 46.11% |
| Compact-Bench E2 · summary only | 1.37% | **15.59%** | 8.78% | 12.01% |
| Total tokens | **19.85M** | 68.56M | 33.03M | 31.71M |
| Model requests | **499** | 5,028 | 912 | 905 |
| Estimated cost of scored calls | **$2.0555** | $7.6434 | $4.1346 | $3.9799 |

Across all four benchmarks, EVA used **51.8% fewer tokens** and **81.9% fewer requests** than Original OM, at **45.9% lower estimated cost**. Original OM scored higher on conversational recall and summary-only retention. Default Pi was cheapest and matched all three alternatives on long coding tasks.

### Pareto frontier

![Cost versus efficacy. Across 139 cases, Pi and EVA Filtered form the frontier. Excluding the five short coding tasks, all four strategies are on the frontier.](benchmarks/eva/pareto.svg)

**Read the chart:** lower cost is left, higher efficacy is up. The steps show the best observed index within each budget. For each benchmark, the best primary result scores 100 and other results are proportional to it. The index averages those scores equally, while cost sums the scored calls. The index is not an accuracy percentage. The [full analysis](benchmarks/eva/results.md#5-global-efficacy-efficiency-and-cost) also checks tokens and requests; the same strategies remain on each frontier.

- **All 139 cases:** Pi and EVA Filtered form the frontier. Filtered’s lead depends on one additional short coding solve. Its filter never ran on those tasks, so the difference cannot be attributed to filtering.
- **134 memory-sensitive cases:** removing short SWE from both cost and efficacy puts all four strategies on the frontier. Moving from Filtered to EVA adds **$0.1554** for **2.52 index points**. Moving from EVA to Original OM adds **$3.4565** for **1.61 points**.

**Why EVA remains the default:** it came close to Original OM on the memory-sensitive index at a lower cost. Filtered saved more, but on the longest Compact-Bench history it retained **291,242 tokens** against a **272K** window. That history was excluded for every strategy after this overflow and a Default Pi retry.

<details>
<summary>Test coverage, exclusions and limitations</summary>

- LongMemEval-S used 125 of 500 simulated, human-edited histories. EVA used 106 checkpoints and 19 traditional fallbacks. There were no tool results for the filter to change.
- The two five-issue coding samples share one issue. On LongSWE-Bench, filtering cut Observer input by 72.1%, but higher main-agent spend limited the net saving to 6.5%.
- Compact-Bench measures literal retention, not task completion. EVA’s longer verbatim tail accounts for much of its advantage over summary-only results.
- QASPER was tested only with Default Pi and EVA and is excluded from both four-strategy comparisons.
- No live Reflector calls occurred. These runs do not measure reflection quality, production model routing or interactive latency. Costs are API estimates for matched scored calls, not invoices.

</details>

[Full results and failure analysis](benchmarks/eva/results.md) · [Pinned datasets](benchmarks/eva/results.md#source-records) · [Methods and replay harness](benchmarks/eva/README.md)

## Documentation

- [Pi commands, configuration and troubleshooting](docs/guide/pi.md)
- [EVA memory design](docs/eva-pi-memory.md) · [Research and implementation references](docs/eva-pi-memory-research.md)
- [Development, verification and rollback](docs/eva-pi-development.md) · [Contribution guidelines](AGENTS.md)

### Offline development checks

```sh
./scripts/test-install-pi.sh
node scripts/test-eva-pi.mjs
node --test benchmarks/eva/test.mjs
```

Tests use disposable data and fake inference. Set `PI_NODE_MODULES` if Pi’s `node_modules` directory differs from `~/.pi/agent/install/releases/1.12.0/node_modules`. The optional upstream integration requires a pinned checkout. Installation and startup never run paid evaluations.

## Credits

- [Pi](https://pi.dev/) — extension API, session tree and native compaction.
- [Mastra Observational Memory](https://mastra.ai/docs/memory/observational-memory) — Observer and Reflector design.
- [Eero Alvar’s Pi walkthrough](https://youtu.be/iKwPaB5TUdI?t=560) and [Amos Blomqvist’s Pi configuration](https://github.com/amosblomqvist/pi-config) — references for [observational memory](https://github.com/amosblomqvist/pi-observational-memory) and [subagents](https://github.com/amosblomqvist/pi-subagents).
- [Pi Todo](https://github.com/QuangThai/pi-todo) — basis of the bundled task panel. [License](pi/agent/extensions/pi-todo/LICENSE)
