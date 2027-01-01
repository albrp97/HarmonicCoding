# Harmonic Coding Agent Instructions

Choose the relevant surface first. The Pi runtime and the older repository workflow bundle are independent. Never install either into a user's home or project just to run checks.

## EVA for Pi

For `pi/`, `scripts/`, `benchmarks/eva/` and their documentation, start with `README.md`, `docs/guide/pi.md` and the relevant section of `docs/eva-pi-development.md` or `benchmarks/eva/README.md`. These tasks do not require the separate planning and delivery workflow below.

- Protect existing sessions, branch-local evidence, explicit permissions, model choices and the optional nature of the dotfiles theme. No implicit delegation or privileged web access.
- Reproduce changed behavior offline, run the focused check and review the diff. Use a disposable HOME for installation tests. Do not send private histories to providers or start a paid evaluation without explicit authorization.
- Keep the installed six skills under `pi/agent/skills` separate from `.github/skills`. The latter are not Pi startup instructions. Keep visual-only work in EVANGELION_dotfiles.

## Repository workflow bundle only

The remainder of this file governs work on the original workflow bundle and its adoption in other projects.

### Read order

Before major work, read these in order:

1. `vision.md`
2. `README.md`
3. `docs/guide/aidd-operating-model.md` for the current runtime contract,
   modes, evidence, and validation ownership
4. `docs/guide/aidd-use-case-workflows.md` for practical workflow recipes
5. `docs/guide/new-project-guide.md` when the task is about applying Harmonic
   Coding to another repository
6. `docs/guide/delivery-workflows.md` when the task is about planning, setup,
   review, or implementation flow
7. `docs/guide/aidd-gap-closure-plan.md` for historical AIDD-alignment
   decisions

## Core operating rules

- Preserve the current planning stack: repository map, objective, problem/users/success, scope, capability map, epics, phases, tickets, reviews.
- Use the canonical delivery hierarchy `objective -> scope -> capability ->
  phase -> feature -> ticket` for new planning artifacts. Existing epics remain
  supported as a compatibility layer and must be linked to the canonical
  hierarchy rather than silently discarded.
- Do not jump straight to implementation when planning or setup artifacts are missing.
- Treat documentation, workflow prompts, and instruction files as production assets that must stay aligned.
- When a workflow changes, update the relevant guide and prompt file together.
- Do not mark work complete at "code written." Completion requires technical
  verification, an automated functionality test, mode-specific validation,
  review, and the configured delivery loop.
- Treat an explicit user instruction to commit or push as overriding missing
  workflow evidence, review, validation, approval, or lifecycle readiness
  after one concise warning and confirmation. Record bypassed gates rather
  than calling them passed. Secrets, destructive operations without exact
  authorization, missing credentials/remotes, and provider rejection remain
  real constraints.

## Repository context

- `docs/guide/` contains the main operational guides.
- `.github/prompts/` contains reusable workflow prompts.
- `.github/skills/` contains executable skill contracts and focused references.
- `.github/aidd-config.yml` is the machine-readable delivery configuration.
- `.github/aidd-map.md` inventories the Harmonic Coding workflow bundle.
- `.github/instructions/` contains path-scoped rules.
- `ai-evals/aidd-planning/` and `ai-evals/aidd-lifecycle/` contain behavioral
  workflow evaluations.
- `harmonic-custom/` contains the local override layer and reusable skill entrypoints.

## Task routing

- New project or repo-shaping task => use `docs/guide/new-project-guide.md`
- Runtime, mode, evidence, or validation question => use
  `docs/guide/aidd-operating-model.md`
- Typical workflow selection => use `docs/guide/aidd-use-case-workflows.md`
- Planning stack task => use the matching prompt or skill in `.github/`
- Setup / CI / branch / PR workflow task => use `.github/prompts/setup-project-workflow.prompt.md`
- Ticket delivery task => use `.github/prompts/implement-feature-workflow.prompt.md`
- Review / security / hotspot / PR-triage task => use the dedicated review workflows

## Review and repair rule

After a meaningful change:

1. compare the result against `vision.md`, the relevant prompt, and the relevant guide
2. fix blocking mismatches
3. only then move on

## Override layer

Read `harmonic-custom/AGENTS.md` after this file for repository-local overrides.
Use `harmonic-custom/config.yml` for workflow toggles.
Use `harmonic-custom/skills/index.md` to discover the reusable skill entrypoints.
