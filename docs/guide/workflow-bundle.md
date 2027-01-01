# Harmonic Coding — repository workflow bundle

This is the original planning and delivery catalog. Paths in examples are relative to the repository root. For the independent Pi extensions, use the [current installation guide](../../README.md#install-eva-for-pi).

<p align="center">
  <img src="../../harmonic-coding-banner.svg" alt="Harmonic Coding" width="100%">
</p>

> **Human-Directed AI-assisted software development** for planning, building,
> reviewing, and shipping software in a controlled, durable, and repeatable way.

Harmonic Coding is a **repo-based operating model for Human-Directed
AI-assisted software development**. It was created to solve a simple problem:
most AI coding work is too session-based, too fragile, and too dependent on
whatever the model happens to remember in the current chat.

The project exists to make that work **durable, structured, and repeatable**. Instead of relying on one-off prompts, Harmonic Coding puts the operating logic inside the repository itself through instructions, planning flows, delivery workflows, review loops, reusable skills, and validation checks.

In practice, it helps a project go from **understanding the objective**, to **breaking work into epics/phases/tickets**, to **setting up delivery and CI expectations**, to **implementing features**, to **reviewing, testing, repairing, and merging work** with a consistent process.

**Harmonic Coding is the product name and the operating model.** The workflow
implemented in this repository is Harmonic Coding's modified, repository-native
version of patterns explored in the AIDD research. AIDD is implementation
lineage and historical context, not a separate framework that adopters need to
introduce or use.

## Skills and workflows included

The runtime already includes a usable operating set of **skills** and **workflow prompts**.

### Current skill entrypoints

- planning bootstrap
- pre-implementation checklist
- setup delivery workflow
- implement ticket
- planning review and backlog shaping
- PR, security, and hotspot review
- PR comment triage
- user-test creation and execution
- markdown pipeline execution
- runtime pilot workflows

### Current workflow families

- planning workflows
- setup / CI / branch / PR workflows
- feature delivery workflows
- review and security workflows
- user-testing workflows
- runtime and documentation operations

The detailed catalog lives later in this README and in:

- `harmonic-custom/skills/index.md`
- `docs/guide/delivery-workflows.md`

## Feature set and target outcome

### What the repo already has

| Feature area | What exists in the repo |
|---|---|
| instruction stack | root `AGENTS.md`, Copilot instructions, and path-scoped instruction files |
| project intent | `vision.md` for purpose, constraints, and success criteria |
| workflow prompt library | planning, setup, implementation, review, security, user-test, pipeline, and pilot prompts |
| skill entrypoints | local `harmonic-custom/skills/` wrappers for the main workflows |
| planning system | workflows for repo map, objective, problem, scope, capabilities, epics, phases, tickets, backlog shaping, phase feedback, and change control |
| delivery system | setup-delivery workflow, pre-implementation checklist, and ticket implementation workflow |
| review system | PR review, security review, hotspot review, and PR comment triage |
| user validation system | workflows to create user-test scripts and run user-test passes |
| documentation system | setup, onboarding, workflow, security, hotspot, and broader operating guides |
| workflow templates | reusable GitHub workflow templates in `.github/workflow-templates/` |
| eval scaffolding | workflow contract spec, eval script, generated reports, and CI workflow checks |
| override layer | `harmonic-custom/` config and local operating overrides for repo-specific behavior |
| research base | research and synthesis docs that explain where the runtime came from |

### What Harmonic Coding is trying to achieve

- turn AI-assisted coding into a **repeatable repo operating system**
- let a new project go from **idea -> planning -> implementation -> validation -> PR -> merge** with a consistent workflow
- make planning durable so the agent works from repo memory instead of only from chat context
- make feature work stricter through checklists, reviews, repair loops, and user-test passes
- make setup of CI/CD, review, and delivery expectations part of the operating model, not an afterthought
- keep the system **portable** so the runtime can be copied into a fresh repository and used quickly
- keep the system **inspectable** because the rules, prompts, skills, and guides all live in versioned files
- keep the system **lightweight** with contract-style evals instead of heavy overengineered orchestration

---

## What it is

Harmonic Coding combines:

1. **context engineering** — instructions, source-of-truth files, and stable repo context
2. **planning discipline** — repository map, objective, scope, capability map, epics, phases, tickets, and review gates
3. **delivery workflows** — setup, implementation, PR review, security review, user-testing, and repair loops
4. **runtime structure** — local skills, prompt entrypoints, path-scoped rules, and workflow eval scaffolding

It is designed for repos that want to:

- shape the project before coding
- keep AI work aligned with scope
- avoid weak planning and random implementation jumps
- preserve a durable operating model across sessions

---

## What it is not

Harmonic Coding is **not**:

- a single prompt
- a model-specific plugin
- a packaged CLI product
- a replacement for engineering judgment

It is a **repo-centered workflow system** that you can use directly, copy into another repository, or adapt into stricter tooling later.

---

## Current runtime status

This repository already includes the runtime baseline.

### Runtime layer

- `AGENTS.md`
- `.github/copilot-instructions.md`
- `.github/aidd-config.yml`
- `.github/aidd-map.md`
- `.github/skills/`
- `.github/instructions/*.instructions.md`
- `harmonic-custom/AGENTS.md`
- `harmonic-custom/config.yml`
- `harmonic-custom/skills/`

### Workflow layer

- `.github/prompts/*.prompt.md`

### Guide layer

- `docs/guide/*.md`

### Eval layer

- `ai-evals/workflow-contracts.json`
- `ai-evals/aidd-planning/*.sudo`
- `ai-evals/aidd-lifecycle/*.sudo`
- `tools/eval_workflows.py`
- `.github/workflows/workflow-evals.yml`

### Current Harmonic Coding workflow contract

The repository now includes Harmonic Coding's modified, repository-neutral
delivery workflow. Its canonical planning hierarchy is:

```text
objective -> scope -> capability -> phase -> feature -> ticket
```

The runtime supports:

- verified project bootstrap and repository mapping;
- guided development with human functionality-only validation;
- automatic development after bootstrap with no routine waiting;
- mandatory automated functionality tests for every acceptance outcome;
- deterministic static analysis before review;
- append-only evidence and lifecycle-aware planning records;
- ordered `commit -> push -> PR` delivery handoffs;
- exact automatic validation through
  `rubber-duck / gpt-5.6-luna / high / all-validation`.

The machine-readable Harmonic Coding contract is `.github/aidd-config.yml`. The
human-readable contract is
[`docs/guide/aidd-operating-model.md`](../guide/aidd-operating-model.md).
The `aidd-` prefixes remain in some filenames for compatibility with the
existing skill and evaluation surfaces; they do not change the product name.

---

## How it works

Harmonic Coding works in layers.

| Layer | Purpose |
|---|---|
| `vision.md` | stable purpose, constraints, and success criteria |
| `AGENTS.md` | cross-tool runtime rules |
| `.github/copilot-instructions.md` | Copilot-specific always-on instructions |
| `.github/instructions/` | path-scoped detail |
| `.github/aidd-config.yml` | canonical commands, paths, gates, modes, and delivery policy |
| `.github/skills/` | detailed planning, testing, review, evidence, and delivery contracts |
| `.github/prompts/` | reusable workflow bodies |
| `.github/aidd-map.md` | bundle inventory and navigation map |
| `harmonic-custom/skills/` | stable skill entrypoints that load those workflows |
| `docs/guide/` | explanations, onboarding, and operating sequences |
| `ai-evals/` | workflow contract checks |

The normal sequence is:

1. load the instructions
2. orient through the guides
3. resolve the development mode
4. run the planning stack
5. set up validation and delivery workflow
6. implement one ticket at a time
7. review, test, repair, and deliver only after the configured gates pass

---

## How to use it on a new project

If you want to apply Harmonic Coding to a repository, start here:

1. **Read:** `docs/guide/new-project-guide.md`
2. **Set up the baseline files:** `vision.md`, `AGENTS.md`, `.github/copilot-instructions.md`, `.github/instructions/`, `.github/prompts/`, `docs/planning/`, `docs/specs/`, `harmonic-custom/`
3. **Run the planning stack:** repository map -> objective -> problem/users/success -> scope -> capability map -> epics -> phases -> tickets
4. **Run the planning reviews**
5. **Run the setup / CI / delivery workflow**
6. **Run the pre-implementation readiness check**
7. **Only then implement tickets**

If you want the short practical sequence, use:

- `docs/guide/new-project-guide.md`

If you want the detailed workflow catalog, use:

- `docs/guide/delivery-workflows.md`

If you need a task-specific recipe, use:

- `docs/guide/aidd-use-case-workflows.md`

For the current Harmonic Coding operating model, use:

- `docs/guide/aidd-operating-model.md`

For practical Harmonic Coding task recipes and typical end-to-end flows, use:

- `docs/guide/aidd-use-case-workflows.md`

---

## Start here

| Need | Read first |
|---|---|
| **New Project Guide** | [`docs/guide/new-project-guide.md`](../guide/new-project-guide.md) |
| strict onboarding for a new repo | [`docs/guide/new-project-guide.md`](../guide/new-project-guide.md) |
| full workflow catalog | [`docs/guide/delivery-workflows.md`](../guide/delivery-workflows.md) |
| repo baseline and setup files | [`docs/guide/setup-guide.md`](../guide/setup-guide.md) |
| Harmonic Coding operating model | [`docs/guide/aidd-operating-model.md`](../guide/aidd-operating-model.md) |
| typical Harmonic Coding use cases | [`docs/guide/aidd-use-case-workflows.md`](../guide/aidd-use-case-workflows.md) |
| Harmonic Coding workflow migration record | [`docs/guide/aidd-bundle-migration.md`](../guide/aidd-bundle-migration.md) |
| workflow/tool selection | [`docs/guide/developer-guide.md`](../guide/developer-guide.md) |
| broader operating reference | [`docs/guide/ultimate-guide.md`](../guide/ultimate-guide.md) |
| deeper spec-driven operating model | [`docs/guide/advanced-playbook.md`](../guide/advanced-playbook.md) |
| workflow research and historical lineage | [`docs/guide/aidd-gap-closure-plan.md`](../guide/aidd-gap-closure-plan.md) |

---

## Available workflow families

The current repo includes workflow prompts for:

### Planning

- repository map
- objective
- problem / users / success
- scope
- capability map
- epics
- phases
- tickets
- planning-layer review
- backlog grooming
- phase feedback
- change control
- pre-implementation checklist

### Delivery

- setup / CI / branch / PR baseline
- ticket implementation
- evidence and delivery readiness
- commit, push, and PR handoffs

### Review

- PR review
- security review
- hotspot review
- PR comment triage
- deterministic static analysis and remediation

### Validation

- create user-test scripts
- run user-test workflow
- workflow contract evals
- automated functionality tests
- guided versus automatic validation

### Runtime operations

- run markdown pipeline
- pilot the runtime on real work

---

## Available skill entrypoints

The local skill layer currently exposes:

- `planning-bootstrap`
- `preimplementation-checklist`
- `setup-delivery-workflow`
- `implement-ticket`
- `planning-layer-review`
- `groom-backlog`
- `phase-feedback`
- `change-control`
- `review-pr`
- `review-security`
- `review-hotspots`
- `triage-pr-comments`
- `create-user-test-scripts`
- `run-user-test`
- `run-markdown-pipeline`
- `pilot-runtime`

See:

- `harmonic-custom/skills/index.md`

---

## Important guides

### Core guides

- [`docs/guide/new-project-guide.md`](../guide/new-project-guide.md)
- [`docs/guide/delivery-workflows.md`](../guide/delivery-workflows.md)
- [`docs/guide/setup-guide.md`](../guide/setup-guide.md)
- [`docs/guide/developer-guide.md`](../guide/developer-guide.md)
- [`docs/guide/security-rules.md`](../guide/security-rules.md)
- [`docs/guide/hotspot-review-guide.md`](../guide/hotspot-review-guide.md)

### Reference and background

- [`docs/guide/ultimate-guide.md`](../guide/ultimate-guide.md)
- [`docs/guide/advanced-playbook.md`](../guide/advanced-playbook.md)
- [`docs/guide/aidd-gap-closure-plan.md`](../guide/aidd-gap-closure-plan.md)

---

## Research library

The repo still includes the research base that informed the runtime:

### Spec-driven and context engineering

- [`docs/research/01-spec-driven-development.md`](../research/01-spec-driven-development.md)
- [`docs/research/02-context-engineering.md`](../research/02-context-engineering.md)
- [`docs/research/03-automation-patterns.md`](../research/03-automation-patterns.md)
- [`docs/research/04-token-economics.md`](../research/04-token-economics.md)
- [`docs/research/00-transcript-intelligence.md`](../research/00-transcript-intelligence.md)

### Workflow research and synthesis

- [`docs/research/05-aidd-framework.md`](../research/05-aidd-framework.md)
- [`docs/research/06-synthesis.md`](../research/06-synthesis.md)
- [`docs/guide/aidd-guide.md`](../guide/aidd-guide.md)

### Tool integration and orchestration

- [`docs/research/07-tool-integration.md`](../research/07-tool-integration.md)
- [`docs/research/08-aider.md`](../research/08-aider.md)
- [`docs/research/09-autogen.md`](../research/09-autogen.md)
- [`docs/research/10-crewai.md`](../research/10-crewai.md)
- [`docs/research/11-langgraph.md`](../research/11-langgraph.md)
- [`docs/research/12-pydantic-ai.md`](../research/12-pydantic-ai.md)
- [`docs/research/13-agno.md`](../research/13-agno.md)
- [`docs/research/14-openhands-swe-agent.md`](../research/14-openhands-swe-agent.md)

---

## Repo layout

| Path | Purpose |
|---|---|
| `AGENTS.md` | cross-tool runtime rules |
| `vision.md` | project purpose and constraints |
| `.github/prompts/` | reusable workflow prompts |
| `.github/instructions/` | path-scoped rules |
| `harmonic-custom/` | local overrides and skill entrypoints |
| `docs/guide/` | practical operating guides |
| `docs/research/` | background research and comparisons |
| `ai-evals/` | workflow contract checks |
| `tools/` | small runtime support utilities |

---

## Current state

The workflow-alignment work has been incorporated into Harmonic Coding.

That means the repo now contains:

- the instruction stack
- the local override layer
- the workflow prompts
- the executable skill contracts
- the canonical Harmonic Coding configuration and evidence rules
- the skill entrypoints
- the review and user-testing workflow set
- deterministic static-analysis and review-remediation guidance
- guided and automatic development modes
- automatic-validation profile enforcement
- the workflow eval scaffolding
- the onboarding and setup documentation

The gap plan remains useful as a **historical and architectural record**, but the runtime itself is already present.

---

## Contributors

- [@albrp97](https://github.com/albrp97)
