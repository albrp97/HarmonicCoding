# EVA for Pi — usage guide

[Install or upgrade](../../README.md#install-eva-for-pi) · [Architecture](../eva-pi-memory.md) · [Verification and rollback](../eva-pi-development.md)

## Modes and memory

Use `/context` to select **Auto** (default), **○ Standard**, ** Coding** or
**✦ Research** for this conversation. Auto uses local intent rules, not a second
model. Short follow-ups retain the previous mode. `/context standard` uses
traditional compaction and stops background observation. It does not erase history.
`/review [target]` in Coding or Auto runs a read-only review of the target or the
current staged and unstaged changes. A normal implementation request can use the
same review guidance for a particular risk without a separate reviewer.

Coding and Research automatically catch up on eligible messages in the current
branch once over the engagement threshold (60K on Astra 272K). This includes
messages retained from Standard or before EVA was installed. On resume without
a saved mode or project preference, Auto looks at recent user requests. A prior
traditional summary is carried forward, not sent to the Observer. The Observer
receives visible text, tool calls/results (including browser and desktop) and
labelled images. It fills old omissions without resending covered entries. Standard
disables observation, not traditional summarization. Neither path filters credentials.

### Project defaults and skills

In a **trusted** project you can set a default for Auto. Merge this key into the
project’s `.pi/settings.json` without replacing its other settings:

```json
{
  "evaContext": { "mode": "coding" }
}
```

Use `coding`, `research` or `standard`. Reload Pi after editing. An explicit
`/context` choice takes precedence; `/context auto` returns to the project
preference or local intent detection. In Auto, `/review` selects Coding for
the review. A mode change submitted during a run is queued until the request
finishes. Switching modes does not change delegation permission.

EVA selects guidance per request rather than loading every skill into each
conversation. Use `/context status details` to see the last selection.

| Skill | When it helps |
|---|---|
| [Coding](../../pi/agent/skills/eva-coding/SKILL.md) | Inspect existing behavior, make a focused change and verify it. |
| [TDD](../../pi/agent/skills/eva-tdd/SKILL.md) | Reproduce a bug or specify changed behavior before implementing it. |
| [Project docs](../../pi/agent/skills/eva-project-docs/SKILL.md) | Find a prior decision or record a durable change in the appropriate guide. |
| [Review](../../pi/agent/skills/eva-review/SKILL.md) | Inspect a specific risk or run a read-only `/review`. |
| [Research](../../pi/agent/skills/eva-research/SKILL.md) | Compare sources and distinguish verified claims from estimates. |
| [Orchestration](../../pi/agent/skills/eva-orchestrate/SKILL.md) | Split independent work, specify inputs and check returned findings. |

### Reading `/context status`

This is a local snapshot, not a live meter or another model call. Run it again
to refresh. `/context status details` adds retention settings, the last event,
skills and tools. Both include a footer legend: `○` Standard, `` Coding,
`✦` Research, `↻` observation, `◇` reflection, `≡` checkpoint and `…` traditional
summary (including background backup). `!` marks warnings and `~` estimates.

- **Context** is the active conversation’s token usage. **Coverage** counts
  eligible entries observed, not tokens. A checkpoint requires a contiguous
  observed prefix and an intact recent tail.
- **Next batch** estimates pending tokens toward the next observation. When an
  EVA checkpoint is available, **Checkpoint** instead shows its estimated size
  against the combined budget: the earlier summary plus a separate allowance
  for new observations (20K Coding, 25K Research on Astra 272K).
- **Saved notes** (**Active notes** after reflection) estimates current note lines with citations at three
  characters per token, the same basis as eligible notes and checkpoint budgets. The reduction compares character counts with covered
  source text, not actual context savings. **Observer I/O** is separate: input
  (including cache) and output (including reasoning and formatting) reported for
  recorded batches since the last traditional compaction. Older records without
  the split show their combined count. Neither figure is added to active context.
- **Reflector** shows successful cycles since the last traditional cut and the
  estimated notes eligible outside the recent tail. It uses the Observer route
  only under pressure. **Reflect I/O** reports its usage separately. On Astra,
  reflection starts at ~16K Coding or ~20K Research and targets ~10K or ~12.5K
  respectively (three characters per token for checkpoint budgeting). The
  original evidence stays available via `eva_recall`; Standard does neither job.
  Backlogs are processed at the first safe batch boundary past the trigger.
  A rejected edit plan leaves the notes intact, shows the validation reason
  and lets observation continue. Reloading does not retry the same rejected
  slice on the same route. A traditional backup can prepare if the notes do not fit.

### Background compaction

In Codex chats, context management defaults to **Medium**, one tier below the active
conversation: **Astra → Sol, Sol → Terra, Terra → Luna, Luna → Luna**. This applies
only to the Observer, Reflector and traditional summaries. Switching
models updates defaults for new work without changing your chat effort. Explicit
`/subagents models` overrides persist; the Observer override includes reflection
but does not change the traditional summarizer.

The helper can prepare a summary while you work, independently of delegation.
With Astra's 272K window and default Pi settings:

| Mode | Background preparation | When context changes |
|---|---|---|
| Standard | From ~217K, without running the Observer | At Pi's normal threshold (~256K) or `/compact` |
| Coding | From 180K only if an EVA checkpoint is at risk | At a safe request boundary from 200K, or `/compact` |
| Research | From 190K only if an EVA checkpoint is at risk | At a safe request boundary from 210K, or `/compact` |

`/context status` shows whether a preventive summary is preparing or prepared.
The footer shows `↻` for observation, `◇` for reflection, `…` for traditional summarization and `≡`
for checkpoint assembly. A valid EVA checkpoint always wins. Otherwise plain
`/compact` or automatic compaction can reuse a prepared summary. Later messages
stay verbatim. Preparation alone does not shorten the conversation.

A fresh `/compact <instructions>`, overflow, or reaching the limit without a
safe summary can still pause the chat. If the helper is unavailable or fails,
EVA warns and falls back to Pi's default. Other providers keep their own routing.
Prepared summaries are temporary; `/reload` discards them. Applied checkpoints
and session-local observations remain in Pi's JSONL.

## Delegation and terminal controls

`/subagents auto` asks before launching an AI-proposed plan. Accepting one plan
is not blanket permission. A direct “use subagents” or “you can use subagents”
in a new message switches this conversation to `/subagents on`, including after
resume. Say “use subagents for this request only” for a one-off, or “work solo
this time” to skip a turn. `/subagents auto` clears standing permission.
`/subagents off` cancels active delegation and disables model-backed web lookup,
not memory; change it explicitly to re-enable. Existing conversations are not
opted in retroactively. Use `/subagents on` once to opt one in.

Web researchers default to Terra Medium; scouts and document analysts use Sol
Medium. Implementation and review workers inherit the conversation model and
effort (minimum Medium), except in Research where they use Sol Medium.
For Astra, Sol, Terra and Luna chats, these defaults and any model overrides
are capped at the chat tier. Luna chats therefore use Luna for every worker
and web search. Switching back up restores eligible saved preferences.
The parent collects findings before finishing and owns edits. For comparisons,
start with one researcher per option; use shared specialists only for genuinely
cross-cutting evidence.
Use `/subagents models` to choose role defaults or `/subagents status` to see
routes and activity. The parent applies edits; local workers cannot run a shell or
spawn agents. The [role table](../../README.md#all-five-task-roles) describes
what each worker can access and return.

## Live progress and interaction

The bottom-right panel shares space between **Todos** and **Workers** without
taking keyboard focus. It uses 42% of the terminal width (minimum 36 columns)
and up to 40% of its height, capped at 18 rows. Long entries wrap. If space is
tight, the current task and running or blocked workers take priority. The panel
hides below 76 columns or 16 rows and while you answer an EVA question or
approval. Hiding it does not cancel work.

### Task lists and reminders

Pi can start a list on its own. `/todo <request>` sends a request to the agent
and asks it to create the checklist before starting. During another run this
queues a follow-up. Bare `/todo` or `/todos` just displays the list.

| Command | Effect |
|---|---|
| `/todos` | Show all tasks in plan order, including IDs, priorities and finished items. **Esc** closes the list. |
| `/todos reminders` | Check whether Pi reminds the model to create or update a list. These are not desktop notifications. |
| `/todos reminders off` · `/todos reminders on` | Change reminders for this run without disabling the todo tools. Launch with `pi --no-todo-nudges` to start with reminders off. |
| `/todo-diagnose` | Compare the current list with the state reconstructed from this session branch. Reports differences without changing the list. |
| `/todos reset` | Clear this session’s list after confirmation in the terminal. This is not a way to stop a running worker. |

The heading counts completed tasks out of the total. The panel shows only
open items: `[•]` in progress and `[ ]` pending. Completed `[✓]` and cancelled
`[×]` items remain in the full list. Pi reconstructs the latest valid task state
on resume, branch changes and compaction. When a list looks wrong, run
`/todo-diagnose` before considering a reset.

### Worker activity

`queued` means an assignment hasn’t started, often because it needs another
result. `running` shows current activity, such as a file read or web lookup.
`blocked` means the worker couldn’t proceed; expand its result to check why.
`ready` means the result is available, not yet accepted. Accepted assignments
leave the panel. `/subagents status` shows elapsed seconds and reported tokens
for the current assignments. Missing usage is displayed as `unknown`, not zero.

### Questions and editable approvals

- **↑/↓** moves between choices. Select a numbered option with **1–9** or click it. For multiple choices, use **Space** to toggle and **Enter** to submit.
- **←/→**, **Page Up/Down** or the wheel over the prompt scrolls a long brief while the choices stay visible.
- **Other…** opens a text field. **Esc** backs out of that field; **Esc** on the choice list cancels. Cancellation never authorizes an action.
- A delegation plan lists each assignment’s ID, role, model, effort, dependencies and brief. Choose **Edit assignments** or **Configure models or effort**, then review the updated plan. Only **Accept** launches it. **Continue solo** leaves the task with the main agent.

## Sessions and workspace

In Fish, run `pi` to open the workspace, or `pi -r` to resume a saved conversation
when starting one. In other shells, run `eva-pi`.

Open the sidebar with **Left** at the start of the draft, **Ctrl+Alt+S** or
`/sessions`. Sessions are grouped by working directory and ordered by recent use.
The pulsing rail follows the highlight; `❯` marks the open conversation. Moving
dots show work in progress. **Bold names** mark unread answers. Moving the
highlight doesn’t clear them. With EVA-01 the highlight is lavender, the chevron
amber and the activity and unread indicators green.

Use the arrow keys to browse, **Enter** or a click to switch without interrupting
the previous run, **n** to start a new session, and **r** to rename.
**Right** or **Esc** closes the sidebar. If the composer has focus, press
**Right** at the end of the draft.

Use **t** or `/sessions parallel` to explicitly request a new parallel session
in tmux. `/sessions new` also opens a parallel session in the workspace; outside
tmux it starts a new session in place when idle.

`/reload` reloads every open conversation in this workspace.
Busy conversations reload after they finish answering. `/quit` stops active runs
and exits all Pi sessions in the workspace without deleting saved conversations.
To leave them running instead, press **Ctrl+B**, then **d**; run `pi` in Fish to return.

The workspace uses a private tmux server with its status bar hidden. In Fish,
`command pi` bypasses the workspace if you want inline image previews on
terminals where tmux doesn't support them. The optional [EVA-01 interface](../../README.md#live-progress-and-interaction)
adds clipboard image previews, paced scrolling, queued follow-ups with **Tab**
and expandable tool output. The workspace does not require the theme.

**Backspace** then **Enter** moves the selected session to its directory's
`.eva-trash` folder. Trashing the open session also starts a fresh one.
From the composer, use `/sessions trash-current` while idle. Pi refuses to
trash a session that is open in another window. The file in `.eva-trash` has
a unique prefix followed by its original filename.

When idle, use `/cd` to browse directories or `/cd <path>` to go directly to one. In the
picker, **Up/Down** select a folder, **Right** enters it, **Left** goes to its
parent, and **Enter** opens a fresh Pi session in the selected directory.

### Desktop notifications

Pi sends one **Your input is needed.** alert while waiting for an EVA decision
or delegation approval, including all edits to the same plan. A successful
final answer gets a separate **Your answer is ready.** alert. Aborted or failed
runs do not send that completion alert. Alerts are sent even when focused;
unread styling instead depends on whether the tmux conversation was visible.

The title uses the session name or up to 64 display cells of its first user
message. Use **r** in the sidebar before entering sensitive information. The
body omits the question and answer. Run `/sessions notify-test` to check the
sender without making a model request.

- **macOS:** install Homebrew’s `terminal-notifier`, then run `./scripts/install-pi-notifier.sh` from HarmonicCoding to create or rebuild `~/.local/share/eva/notifications/Pi.app`. Under System Settings → Notifications → Pi, allow notifications and set Show Previews to **When Unlocked** to see names. If alerts appear only in history, add **Pi** to the allowed apps for your active Focus.
- **Linux:** install `notify-send` from `libnotify` and check that your desktop notification service is running.

## Public search and browser control

Pi can choose to search the web or read a public page from a normal prompt.
Use `/search <question or URL>` to explicitly request a lookup. The
`codex_web` tool uses the installed Codex CLI and its existing ChatGPT login.
It uses the Researcher route (Terra Medium, or Luna Medium in a Luna chat) in an ephemeral
Codex turn and returns findings with source links. Only send public queries.
The Web row shows activity while the lookup runs. Expand it to see the lookup
and findings again.

`/search` also enables `search_page` for JavaScript and Playwright inspection.
It opens pages in a temporary headless Chrome profile that closes after the
request. Ordinary prompts can continue to use `codex_web` for lookups.

On macOS or Linux, `/browser` connects to your running Chrome so it can use
existing tabs and sign-ins. In Chrome 144 or later, open
`chrome://inspect/#remote-debugging`, enable remote debugging, and approve
Chrome's connection prompt when Pi connects. Bare `/browser` checks the
connection; `/browser <task>` grants Pi browser control for that request.
`/browser close` disconnects Pi without quitting Chrome. Disable remote debugging
in Chrome when you no longer need it. On macOS, if Chrome shows the server
running but Pi reports that access is blocked, allow **Google Chrome** access
for your terminal app (e.g. Ghostty) in **System Settings → Privacy & Security
→ Files & Folders**, then retry `/browser`.

Both modes require `agent-browser`. For the isolated `/search` browser, Pi
looks for Chrome in the macOS Applications folders, then checks
`~/.local/bin/google-chrome` and Chrome or Chromium on `PATH`.

Its JavaScript and Playwright actions run in the selected tab. JavaScript
evaluates directly in the page. A Playwright snippet is an async function
body with the `page` object ready to use, such as `return await page.title()`.
Both commands use the same local Playwright runtime installation:

```sh
npm install --prefix "$HOME/.local/share/eva/playwright" --ignore-scripts playwright-core@1.66.1
```

## Desktop control

Use `/desktop <task>` to work across desktop applications. Pi loads the tool
and instructions for the current OS for that request only. It reads app
accessibility trees and invokes named controls directly. Available actions
depend on what the app and OS expose.

On each Linux, macOS, or Windows computer where Pi runs, install the runtime
from a terminal where `$HOME` points to your home directory (Bash, Zsh, or
PowerShell), then run `/reload` in Pi:

```sh
npm install --prefix "$HOME/.local/share/eva/agent-desktop" --ignore-scripts agent-desktop@1.4.1
```

The command runs in the current graphical session. Grant Accessibility
permission on macOS if Pi reports that access is unavailable.
