# Harmonic Coding

**Human-directed, AI-assisted software development.**

![Harmonic Coding: five harmonic waves and their combined signal. Human-directed AI development.](./harmonic-coding-banner.svg)

[Install](#install-eva-for-pi) · [How it works](#how-it-works) · [Workspace](#uninterrupted-work) · [Live progress](#live-progress-and-interaction) · [Subagents](#subagents) · [Tools](#tools) · [Architecture](#architecture) · [Benchmarks](#benchmarks) · [Inspiration](#inspiration) · [Docs](#documentation)

A coding agent can reread a file. It’s much harder to reconstruct **why you rejected the obvious fix three hours ago**.

In Harmonic Coding, you define the outcome, the constraints and what counts as proof. The agent investigates, proposes changes, implements them and reports what it actually verified. The hard part is keeping those decisions connected to the code as the work outgrows the model’s context window.

**EVA** is how we put that approach into practice in [Pi](https://pi.dev/), a terminal coding agent. It adds working memory for long sessions, specialist workers you can direct, and a workspace where you can switch conversations without stopping a running task. It runs on macOS and Linux, with your existing Pi model and theme.

Already have a coding agent? The [repository workflow bundle](#repository-workflow-bundle) packages the planning, review and delivery practices separately. Neither installation requires the other.

## How it works

Consider a small change from EVA’s own development:

> Notify me when an agent needs my input, even if the terminal is focused. Show the session name, never the question. Editing an approval should not send a second alert.

“Send a notification” is the easy part. The important decision is **what counts as a new request for input**. A redraw, an edited plan and a new question can all look like the same UI event.

1. **Set the boundary.** You decide what the user should experience. In this example, a single wait for input should produce one alert, regardless of how often the UI redraws.
2. **Make it testable.** In Coding mode, EVA loads guidance for inspecting the existing implementation and writing a focused regression test. Here, a fake notification sender captures the actual arguments without interrupting anyone’s desktop.
3. **Delegate selectively.** If tracing the UI and investigating platform behavior are independent jobs, you can approve or edit a proposed split. Local workers return findings or proposed patches. The main agent owns the edits and verification.
4. **Keep the reason with the change.** A future turn can recover the original privacy requirement from the same conversation branch. A durable rule that future maintainers need belongs in the tests or project guide.

You can inspect the [notification implementation](pi/agent/extensions/eva-sessions.ts), the [input picker](pi/agent/extensions/eva-shared/decision.ts) and the [regression test](scripts/test-eva-pi.mjs). The distinction matters: a prompt can ask for discretion; a test can catch a private question leaking into an alert.

## Uninterrupted work

You start a long test run in **Checkout**. While it runs, you switch to **API migration** to research a dependency. Checkout needs a decision. A desktop alert tells you which conversation is waiting, without pulling focus away from the sentence you’re typing.

A **session** is a conversation you can leave and resume. A **subagent** is a temporary assignment inside one request. The [private tmux workspace](pi/workspace/) keeps sessions running independently in one terminal. It doesn’t isolate the filesystem: use separate worktrees if two sessions will edit the same files.

| What you want to do | In the workspace |
|---|---|
| Switch without stopping a run | Open `/sessions` or press **Ctrl+Alt+S**. Press **n** for a new conversation, **Enter** to switch, **r** to rename. |
| Find the right conversation | Sessions are grouped by directory and ordered by recent use. When idle, `/cd` opens a directory picker; `/cd <path>` starts a fresh session there. |
| See what needs attention | Moving dots mean work is in progress. Bold names mark unread answers until opened. The chevron marks the current conversation. Colors follow your theme. |
| Clear a conversation from the list | **Backspace**, then **Enter**, moves the saved session to `.eva-trash` beside its session file. Trashing the current session also starts a fresh one. |
| Leave everything running | Press **Ctrl+B**, then **d** to detach. Run `pi` in Fish or `eva-pi` to reattach on the same machine. |
| Reload extensions | `/reload` applies across the workspace. Busy sessions reload after finishing their answers. |
| Stop for the day | `/quit` stops active runs and closes the workspace. Saved conversations remain available. |

With [desktop alerts configured](#desktop-notifications), you can keep typing in the foreground session. A named notification tells you when another session needs input or has finished. The alert doesn’t replace your terminal prompt.

**Long conversations can keep moving, too.** EVA prepares notes and, when needed, a backup summary in the background. Preparing a summary doesn’t shorten the conversation. A safe checkpoint can be assembled without a new model call. Custom `/compact` instructions, overflow or a missing safe handoff can still cause a pause. [See the timing and fallback rules](docs/guide/pi.md#background-compaction).

## Live progress and interaction

**What’s left to do? Who’s working on it? Does anyone need me?** EVA keeps those answers in a corner of the terminal instead of asking you to scroll through tool output.

For example, during a login regression investigation, the panel might look like this:

```text
Todos 1/3
 └ [•] Compare the callback with the SDK migration guide
   [ ] Verify the fix against the failing test

Workers 1/2 ready
  callback · ready · sol · scout
  sdk · running · terra · researcher
    Search · OAuth callback migration guide
```

**Todos track the plan.** EVA can start a checklist for multi-step work, or you can request one with `/todo Investigate the login regression and verify the fix`. The panel shows open work in order and highlights the current step. `/todos` reopens the full list, including completed and cancelled items. On resume, Pi restores the list from the current conversation branch.

**Workers report activity.** `ready` means a result is waiting for the main agent to check it, not that the task is done. Expand the worker result to inspect the steps and findings. `/subagents status` shows the model, elapsed time and reported token usage. The panel wraps long entries, prioritizes active or blocked work and hides while you answer a question or when the terminal is too small.

**Decisions stay with you.** Use the arrow keys, numbers or a click to choose. **Space** toggles multiple selections when offered. **Other…** accepts a custom answer. For delegation, read each brief and its dependencies, edit the assignment, change its model or effort, or continue solo. Cancelling never grants permission.

**Memory has its own dashboard.** `/context status` is a local snapshot, not another model call. It separates tokens currently in context from entries observed, and shows checkpoint readiness, Observer and Reflector activity, and backup preparation. `/context status details` adds budgets, the last event and the skills and tools selected for the last request.

[Panel controls and reminders](docs/guide/pi.md#live-progress-and-interaction) · [Read the context dashboard](docs/guide/pi.md#reading-context-status)

<details>
<summary>Optional EVA-01 interface: screenshots, follow-ups and expandable tool output</summary>

The [EVA-01 presentation layer](https://github.com/albrp97/EVANGELION_dotfiles/blob/main/docs/guides/theme-system.md#pi-cli) adds paced scrolling, clickable links, a transparent composer and a compact footer. **Ctrl+V** pastes a screenshot; supported terminals show a thumbnail. While Pi is working, **Tab** queues your draft as a follow-up unless autocomplete is open.

Open **Worked for…** to revisit a completed turn, or **Show details** to inspect a diff or shell output. Folding changes only the display. The footer shows model, reasoning level, context use and output speed. When Codex quota data is available, its two percentages show the five-hour and weekly allowances remaining.

Install the theme separately with `./scripts/install-dotfiles.sh --pi-only` from **EVANGELION_dotfiles**. The task panel, decisions, notifications and memory work without it.

</details>

## Subagents

Give the main agent an outcome, not a staffing plan. For example:

> Use subagents for this request only. Find out why our login callback fails after the SDK upgrade. Compare our implementation with the public migration guide. Propose a fix, but don’t edit anything yet.

A **Scout** can trace the local callback while a **Researcher** checks the public SDK guide. An **Implementer** can use both results to propose a patch. The main agent checks the proposal against the repository and brings it back to you. In this example, even a correct patch stays unapplied.

### All five task roles

| Role | Assignment | Access | Returns |
|---|---|---|---|
| Scout (`scout`) | Trace a code path or locate relevant tests | Project reads | File paths, symbols and evidence |
| Analyst (`analyst`) | Compare specifications, reports or local artifacts | Project reads | Findings, discrepancies and open questions |
| Researcher (`researcher`) | Investigate a public question or URL | Public web via Codex CLI | Sourced findings and links |
| Implementer (`implementer`) | Design a focused change | Project reads | Proposed patch and test-first checks, never direct edits |
| Reviewer (`reviewer`) | Look for regressions in a proposed change | Project reads | Locations, triggers and impact |

Each worker gets a brief and any declared prerequisite results, not a copy of the full chat. Local workers have read-only project tools, no shell and no way to spawn workers. These are tool restrictions, not an OS sandbox. The Researcher must receive only public inputs; it cannot depend on a local worker’s output.

### From approval to an answer

1. **Approve the scope.** With `/subagents auto`, EVA presents one editable plan when the agent proposes delegation. Change assignments, models or effort, accept the plan, or continue solo. Approval covers that plan only.
2. **Run independent work together.** The `eva_workers` tool starts independent assignments in parallel. A dependent assignment starts when its own inputs are ready. If a prerequisite fails, its dependents are marked blocked. The task panel shows progress.
3. **Collect and check.** Research mode defaults to background work, so the main agent can continue and collect selected results when needed. It reviews findings, accepts them or requests a targeted correction. The main agent owns edits, tests and the final answer.

Use `/subagents on` for standing permission in this conversation. Saying “use subagents” without a time limit also grants it in Auto, including after resume. Say **“for this request only”** for a one-off. `/subagents auto` restores ask-first behavior. `/subagents off` cancels active workers and disables model-backed web lookup, not memory.

<details>
<summary><strong>Complete model defaults by chat tier, including memory helpers</strong></summary>

Read down the column for the active Codex chat model. Defaults use **Medium** effort except where marked **inherit**, which preserves the chat effort with a Medium floor. Your main conversation’s effort never changes.

| Role or operation | Astra chat | Sol chat | Terra chat | Luna chat |
|---|---|---|---|---|
| Scout | Sol | Sol | Terra | Luna |
| Analyst | Sol | Sol | Terra | Luna |
| Researcher and `codex_web` | Terra | Terra | Terra | Luna |
| Implementer outside Research · inherit | Astra | Sol | Terra | Luna |
| Reviewer outside Research · inherit | Astra | Sol | Terra | Luna |
| Implementer in Research | Sol | Sol | Terra | Luna |
| Reviewer in Research | Sol | Sol | Terra | Luna |
| Observer | Sol | Terra | Luna | Luna |
| Reflector | Sol | Terra | Luna | Luna |
| Traditional summary, background or foreground | Sol | Terra | Luna | Luna |

The last three rows are **context helpers**, not assignable subagents. The Observer records notes, the Reflector revises them under pressure, and the traditional summarizer provides a fallback. Checkpoint assembly and original-message lookup are local operations.

Inspect effective routes with `/subagents status`. Change role preferences using `/subagents models`. An Observer override also changes reflection, not traditional summaries. The named Codex tiers cap defaults and overrides at the active chat tier; switching down doesn’t erase a saved preference. With another provider, configure an Observer explicitly if you want observation. [Routing code](pi/agent/extensions/eva-shared/policy.ts) · [Worker lifecycle](pi/agent/extensions/eva-shared/workers.ts)

</details>

## Tools

**Choose the least access the task needs.** Looking up documentation, inspecting a public page and operating a signed-in tab are three different requests. Slash commands are what you type; the names in the middle column are the tools the agent can use.

| Your request | Tool | What it can access |
|---|---|---|
| Ask a public question or use `/search <question>` | `codex_web` | An isolated Codex CLI lookup with source links. Uses the Researcher model and your existing Codex login. Send public information only. |
| `/search <URL and task>` | `search_page` | JavaScript or Playwright in a temporary headless Chrome profile. The profile closes after the request, separate from your signed-in tabs. |
| `/browser <task>` | `browser` | Your running Chrome, including existing tabs and sign-ins. Can navigate, click, fill forms and run page scripts for that request. |
| `/desktop <task>` | `desktop` | Applications in your graphical session. Can inspect accessibility trees, operate named controls and capture requested screenshots, subject to OS permissions. |
| `/review [target]` | `eva_diff` and read-only tools | Working tree, staged changes or a specified commit. No shell, writes or worker dispatch during review. |
| Ask what you decided earlier | `eva_recall` | Up to five matching excerpts from eligible originals on this branch, by ID or literal text, in Coding or Research. |
| Ask for a choice before proceeding | `eva_decide` | An interactive picker with an editable **Other** option. **Esc** cancels; it never grants permission. |
| `/todo <request>` or `/todos` | `todo_write`, `todo_update`, `todo_read` | The current task list and progress panel. |

For example, `/search Check the public release notes for breaking changes` needs no signed-in tab. `/browser Inspect the failed build in my open CI tab and report the first failing step` uses your real browser session. Bare `/browser` checks the connection; `/browser close` disconnects without quitting Chrome.

Browser automation requires `agent-browser`, Chrome and the local Playwright runtime. Desktop control uses `agent-desktop`. These are optional and installed separately. [Search and Chrome setup](docs/guide/pi.md#public-search-and-browser-control) · [Desktop setup](docs/guide/pi.md#desktop-control)

## Architecture

EVA makes two separate decisions: **who should do this work**, and **what evidence will the next turn need**? Turning off delegation doesn’t turn off memory.

```mermaid
flowchart TD
    U[You: goal and constraints] --> P[Pi: main agent]
    P --> T[Project tools and tests]
    P -->|Authorized task| W[Isolated workers]
    W -->|Findings and proposals| P
    T -->|Results| P
    P --> H[Current session branch]
    H -->|Eligible history| O[Observer]
    O --> N[Notes with source IDs]
    N -->|Under pressure| R[Reflector]
    R -->|Validated edits| N
    N --> C[Checkpoint]
    H -->|Recent messages verbatim| C
    C --> F[Next turn]
    H -->|Traditional summary if needed| F
    F -.->|Recall original evidence| H
```

### How a decision survives compaction

When a conversation gets too long, Pi normally summarizes older messages to make room. EVA can prepare for that moment while you work.

- **Observe.** In Coding and Research, a background model turns eligible batches into notes linked to the original session entries. For a 272K context window, observation starts around 60K tokens.
- **Reflect.** When older notes approach their budget, a second pass proposes edits. Invalid or stale proposals leave the existing notes intact.
- **Compact.** At a safe boundary, local code assembles a checkpoint from validated notes and recent messages kept verbatim. If coverage is incomplete or the checkpoint doesn’t fit, EVA can fall back to traditional summarization.
- **Recall.** The agent can use `eva_recall` to inspect eligible originals on the current branch. A note is a way back to evidence, not a replacement for it.

The active context has a budget. The original conversation stays in Pi’s session history. There’s no vector database, global index or automatic search through unrelated conversations.

### The task determines the policy

| Mode | Designed for | What changes |
|---|---|---|
| **Coding** | Implementing a feature, debugging, reviewing a diff | Keeps track of constraints, attempted fixes and verification. Loads relevant engineering skills on demand. |
| **Research** | Comparing sources and investigating uncertain claims | Prioritizes attribution, dates, units and conflicting evidence. |
| **Standard** | Writing, translation and general conversation | Uses traditional compaction without the Observer or Reflector. |

**Auto** uses a [trusted project preference](docs/guide/pi.md#project-defaults-and-skills) or selects a mode locally from the task. You can override it with `/context`. A change requested mid-run takes effect after the current request. Mode selection is independent of permission to delegate.

EVA loads [six small skills](pi/agent/skills/) as needed: coding, test-driven development, project documentation, focused review, research and orchestration. A skill supplies guidance, not a new process or permission. For example, `/review` restricts the available tools as well as loading review guidance.

[Architecture and budgets](docs/eva-pi-memory.md) · [Model routing](docs/eva-pi-memory.md#model-routing) · [Memory implementation](pi/agent/extensions/eva-shared/memory.ts) · [Worker implementation](pi/agent/extensions/eva-shared/workers.ts)

## Benchmarks

**Does remembering more help a coding agent solve more issues?** On our five long-context coding tasks, default Pi and EVA solved the same four issues. Default Pi cost an estimated **$0.49** against **$1.13** for EVA. On conversational recall, the result looked very different.

We compared three memory strategies on **139 matched cases each**, using GPT-6 Luna at Medium effort for every role and a 272K context window. Default Pi uses traditional compaction. [Original OM](https://github.com/amosblomqvist/pi-observational-memory/tree/78a1efcfdd46332253fb289724f05b26dfc7769e) is the upstream Observational Memory implementation. The EVA column uses the unfiltered memory strategy, with the same model as the other two for a fair comparison.

| Workload and measure | Default Pi | Original OM | EVA |
|---|---:|---:|---:|
| LongMemEval-S · answer F1 after a forced cut, 125 histories | 10.31% | **50.67%** | 46.75% |
| SWE-bench Verified · accepted source-only patches, 5 issues | 3/5 | 3/5 | 3/5 |
| LongSWE-Bench · accepted repairs after long repository reads, 5 issues | 4/5 | 4/5 | 4/5 |
| Compact-Bench E2 · mean literal detail retention, summary + recent messages, 4 histories | 10.19% | 45.90% | **47.27%** |
| **Total tokens** | **19.85M** | 68.56M | 33.03M |
| **Model requests** | **499** | 5,028 | 912 |
| **Estimated cost of scored calls** | **$2.06** | $7.64 | $4.13 |

EVA used **51.8% fewer tokens and 81.9% fewer requests** than Original OM, at **45.9% lower estimated cost**. Original OM scored higher on conversational recall and preserved more detail in the summary alone. EVA’s longer verbatim history helped its combined retention score.

The question we’re testing next is **what can the agent recover cheaply?** A source file may still be one read away. A decision made in conversation might exist nowhere else.

<details>
<summary>What these numbers do and don’t establish</summary>

- These are adapted experiments, not official leaderboard scores or measurements of interactive latency. The two small coding samples share one issue. The short sample never triggered compaction.
- LongMemEval-S uses simulated, human-edited histories. F1 measures answer text overlap. Compact-Bench measures literal details, not whether an agent could use them to finish a task.
- The longest Compact-Bench history was excluded from every strategy’s matched totals after a Pi retry and an oversized result from a fourth, experimental filtering strategy. The [full report](benchmarks/eva/results.md) includes that strategy and the failure analysis.
- EVA used 106 checkpoints and 19 traditional fallbacks on LongMemEval-S. No live Reflector call occurred in these runs. The results don’t establish the benefit of reflection or production model routing.
- Costs are API estimates for matched, scored calls, excluding interrupted work. They are not invoices.

</details>

[Full results and trade-offs](benchmarks/eva/results.md) · [Methods and replay harness](benchmarks/eva/README.md) · [Research behind the design](docs/eva-pi-memory-research.md)

## Install EVA for Pi

**Requirements:** macOS or Linux, Git and [Pi](https://pi.dev/) with a configured model provider. EVA is tested against Pi **1.12.0**. Install `tmux` if you want parallel conversations in one terminal. The [EVA-01 visual theme](https://github.com/albrp97/EVANGELION_dotfiles) is optional.

<details>
<summary>New to Pi? Install the tested version with npm</summary>

With Node.js 22.19 or newer:

```sh
npm install -g --ignore-scripts @earendil-works/pi-coding-agent@1.12.0
pi
```

Configure your provider and select a model in Pi before adding EVA. If you already have Pi, check `pi --version` rather than installing a second copy.

</details>

**Before installing:** EVA adds executable extensions to your user-wide Pi setup. Memory helpers can send visible messages, tool results and images to your configured provider. There is no automatic credential redaction. `/context standard` disables observation and reflection, not traditional summaries. `/subagents off` disables delegation and model-backed web search, not memory.

```sh
git clone https://github.com/albrp97/HarmonicCoding.git
cd HarmonicCoding
./scripts/install-pi.sh
```

Open a new interactive Fish shell and run `pi`. In another shell, run `eva-pi` with `~/.local/bin` on `PATH` for the workspace, or `pi` for a single session. In Fish, `command pi` bypasses tmux. Already running Pi? Use `/reload` to load the extensions. Start a new workspace for launcher or tmux configuration changes.

### Check your first session

Run `/context status details` to inspect the active mode, coverage, tools and skills without making a model request. Use `/subagents status` to check worker permissions and routes. In a project, try `/context coding` followed by `/review` for a read-only review of your current changes. `/context auto` restores automatic selection.

### Desktop notifications

A session named **Checkout** sends `Pi — Checkout` with **“Your input is needed.”** for a question or delegation approval, and **“Your answer is ready.”** for a successful final answer. Alerts also fire when focused. Editing a plan doesn’t repeat the alert; an aborted run doesn’t send a completion alert.

The body never quotes the question. **Use `r` to name private sessions**: an unnamed session may show an excerpt of its first message in the title.

- **macOS:** install Homebrew’s `terminal-notifier`, run `./scripts/install-pi-notifier.sh` from this checkout and allow notifications for **Pi**.
- **Linux:** install `notify-send` from `libnotify`.

Run `/sessions notify-test` to check delivery. [Notification permissions and troubleshooting](docs/guide/pi.md#desktop-notifications)

<details>
<summary>Upgrades and rollback</summary>

The [installer](scripts/install-pi.sh) copies [extensions, six skills and the notification icon](pi/agent/) into `~/.pi/agent/`, plus the [workspace launcher, tmux configuration and Fish function](pi/workspace/). Changed files are backed up under `~/.local/state/harmonic-coding/backups/`. It does not prune unrelated extensions, reset settings or replace saved sessions and sign-ins.

If you previously installed EVA through EVANGELION_dotfiles, run `./scripts/install-pi.sh` from HarmonicCoding and `/reload` in Pi. This also removes the old sidebar dependency on the EVA-01 theme. The old `--pi-only` command now updates only the presentation layer. Either install order works. See [rollback instructions](docs/eva-pi-development.md#rollback).

</details>

## Inspiration

Harmonic Coding began as a [collection of planning and delivery practices](docs/guide/workflow-bundle.md). Building EVA brought the same question down to the scale of a single conversation: how do we keep the agent’s work aligned with the human’s intent as the evidence changes?

- **[Pi](https://pi.dev/)** provides the extension hooks, tools, session tree and native compaction that make this possible without maintaining a separate agent fork.
- **[Mastra’s Observational Memory](https://mastra.ai/docs/memory/observational-memory)** inspired the separation between recording observations and periodically revising them.
- **[Eero Alvar’s Pi walkthrough](https://youtu.be/iKwPaB5TUdI?t=560)** led us to [Amos Blomqvist’s Pi configuration](https://github.com/amosblomqvist/pi-config), [observational memory](https://github.com/amosblomqvist/pi-observational-memory) and [subagents](https://github.com/amosblomqvist/pi-subagents). EVA borrows the idea of preparing memory before a cut, while keeping evidence on the current branch and edits with the main agent.
- **[Pi Todo](https://github.com/QuangThai/pi-todo)** is the basis of the bundled task panel. Its [license](pi/agent/extensions/pi-todo/LICENSE) ships with the extension.

## Documentation

| If you want to… | Start here |
|---|---|
| Use EVA day to day | [Commands, controls and notifications](docs/guide/pi.md) |
| Understand a memory decision | [Design rationale](docs/eva-pi-memory.md) · [Research review](docs/eva-pi-memory-research.md) |
| Modify the runtime | [Implementation and verification](docs/eva-pi-development.md) · [Contribution boundaries](AGENTS.md) |
| Evaluate a different strategy | [Benchmark harness](benchmarks/eva/README.md) · [Results and limitations](benchmarks/eva/results.md) |

### Offline development checks

```sh
./scripts/test-install-pi.sh
node scripts/test-eva-pi.mjs
node --test benchmarks/eva/test.mjs
```

The checks use disposable data and fake inference. Set `PI_NODE_MODULES` to your Pi installation’s `node_modules` directory if it differs from `~/.pi/agent/install/releases/1.12.0/node_modules`. The optional upstream integration needs a separate pinned checkout. Paid evaluations never run on install or startup.

### Repository workflow bundle

For teams that want planning, implementation, review and delivery conventions in the repository itself, start with the [New Project Guide](./docs/guide/new-project-guide.md). The bundle’s guided and automatic modes, ticket lifecycle and `all-validation` profile are independent of EVA’s conversation modes. The Pi installer does not add them to your projects.

[Quick reference](.github/workflow-guide.md) · [Operating model](./docs/guide/aidd-operating-model.md) · [Use-case workflows](./docs/guide/aidd-use-case-workflows.md) · [Full catalog](docs/guide/workflow-bundle.md)
