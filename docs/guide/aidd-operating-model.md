# Harmonic Coding Operating Model

This guide explains the repository-native Harmonic Coding runtime. It is a
modified implementation of workflow patterns explored in the AIDD research,
but it is not a separate AIDD product or dependency. The runtime is a set of
instructions, skills, prompts, configuration, evidence rules, and evaluations.
It is not a separate server or CLI, and it does not replace the repository's
own test runner, CI, or hosting provider.

## Start here

Read these files in order:

1. `vision.md` for the purpose and durable constraints of Harmonic Coding.
2. [Workflow quick reference](../../.github/workflow-guide.md) for the bundle inventory and commands.
3. `.github/aidd-config.yml` for the machine-readable delivery contract.
4. `.github/skills/development-mode.md` for guided and automatic behavior.
5. `docs/guide/aidd-use-case-workflows.md` for task-specific recipes.

When applying the system to another repository, continue with
`docs/guide/new-project-guide.md`.

## What the runtime contains

| Surface | Responsibility |
| --- | --- |
| `AGENTS.md` | Cross-tool repository rules and read order |
| `.github/copilot-instructions.md` | Always-on Copilot routing and boundaries |
| `.github/instructions/` | Existing path-scoped repository rules |
| `.github/aidd-config.yml` | Canonical commands, paths, gates, modes, and delivery policy |
| `.github/skills/` | Detailed executable contracts for planning, testing, review, and delivery |
| `.github/prompts/` | User-facing entrypoints that invoke the skill contracts |
| `.github/aidd-map.md` | Inventory and navigation map for the Harmonic Coding workflow |
| `evidence/` | Per-ticket append-only delivery evidence in adopting projects |
| `ai-evals/` | Behavioral and structural workflow evaluations |
| `harmonic-custom/` | Harmonic Coding-specific wrappers and local overrides |
| `docs/guide/` | Human-readable operating and adoption documentation |

Existing `.github/instructions/`, workflow templates, and CI workflows remain
repository-specific extensions. The Harmonic Coding workflow does not replace
them.

Skill contracts are normalized through:

- `.github/skills/lifecycle-interface.md` for side effects, evidence,
  approvals, stops, dependencies, and delivery permissions;
- `.github/skills/planning-skill-interface.md` for shared planning ownership
  and lifecycle behavior;
- `.github/skills/workflow-interface.md` for domain-only inputs, outputs,
  risks, evidence, and no-delivery-side-effect boundaries.

Large skills keep only activation-critical behavior in `SKILL.md` and move
detailed schemas, control flow, templates, and examples into explicitly linked
`references/` files. Run
`python .github/skills/aidd-upskill/scripts/validate-skills.py .github/skills`
after changing the skill library.

## Canonical planning model

New planning work uses this hierarchy:

```text
objective -> scope -> capability -> phase -> feature -> ticket
```

- **Objective:** the durable outcome and reason for the work.
- **Scope:** the current delivery horizon, exclusions, dependencies, and risks.
- **Capability:** an ability the system or operation must provide.
- **Phase:** an ordered delivery stage with entry and exit conditions.
- **Feature:** one outcome slice inside one phase.
- **Ticket:** one coherent implementation and verification unit.

Every phase, feature, and ticket is a separate Markdown record in an `open/` or
`closed/` lifecycle directory in repositories that adopt the planning
artifacts. Stable IDs, parent links, indexes, and path history are preserved
when a record changes status. The same record moves between lifecycle
directories; it is not copied or deleted as an archive operation.

Existing projects may still have epics or another planning vocabulary. Use
`/adapt-planning-structure` before creating new records when the old structure
does not map cleanly to the canonical hierarchy.

## Development modes

The canonical setting is:

```yaml
delivery:
  development:
    mode: guided
```

Missing mode values default to `guided`.

### Guided mode

Guided mode is interactive:

1. the agent discovers and writes approved planning artifacts;
2. the agent establishes a protected baseline;
3. the agent implements one approved ticket with TDD or the strongest
   applicable evidence method;
4. the agent runs technical checks and an automated functionality test;
5. the agent gives the user a functionality-only validation handoff;
6. the user returns `PASS`, `FAIL`, `BLOCKED`, or approved `NOT APPLICABLE`;
7. the agent reviews the change and recommends the next delivery operation.

The user validates delivered behavior only. The user is not asked to run
smoke tests, unit tests, static analyzers, builds, migrations, security tools,
or diagnostics.

### Automatic mode

Project bootstrap asks for the mode once. After the foundational artifacts have
been written and read back successfully, automatic mode continues internally
through mapping, planning, implementation, testing, review, delivery, and
subsequent phases. It does not ask routine follow-up questions or wait for
human functionality confirmation.

Automatic mode records agent-run functionality evidence as
`automaticValidation`, never as `userValidation`. External blockers remain
real blockers: missing credentials, unavailable services, branch protection,
provider restrictions, missing tools, contradictory requirements, and merge
policy cannot be bypassed.

## Automatic validation profile

Automatic mode requires this exact profile for every validation decision:

```yaml
validator: rubber-duck
model: gpt-5.6-luna
reasoning_effort: high
scope: all-validation
```

The profile applies to planning verification, baseline checks, technical tests,
automated functionality, deterministic static analysis, review and
remediation, remote checks, delivery readiness, and lifecycle closeout.

Deterministic commands and analyzers remain authoritative for raw output,
findings, exit codes, and statuses. Rubber Duck orchestrates, inspects, and
classifies those results; it cannot turn an unavailable or failed required
check into a pass. Configuration declares the required profile but does not
prove that the runtime exposes it. If the runtime cannot provide a matching
validator capability, automatic work is blocked.

## Mode precedence

The base settings in `.github/aidd-config.yml` are resolved with the selected
mode override:

```yaml
delivery:
  mode_overrides:
    guided:
      # interactive approvals and human functionality validation
    automatic:
      # bootstrap-authorized routine continuation
```

Automatic mode disables guided-only routine approval and user-validation gates
through `delivery.mode_overrides.automatic`. It does not disable security,
credential, branch, provider, remote-check, merge-protection, or unavailable
tool gates.

## User-directed delivery override

Evidence-first delivery remains the autonomous default, but the user retains
final authority over ordinary commit and push timing. A direct instruction to
commit, stage and commit, push, or commit and push overrides incomplete
workflow evidence, review, validation, approval, ticket status, dedicated
branch policy, and clean-worktree preferences.

The agent first gives one concise warning naming the missing, failed, stale, or
bypassed gates. If the user has not already acknowledged those risks, the
agent asks for confirmation once. After confirmation it performs the requested
operation and records `userDirectiveOverride` evidence. Bypassed checks remain
missing or failed; they are never rewritten as passes, and the ticket does not
become complete merely because a commit or push exists.

An explicit "commit everything" request authorizes staging all current changes,
including untracked files, after the agent shows the path list and checks for
secret-bearing content. It does not authorize committing secrets, force
pushing, rewriting history, deleting data, or another destructive operation
unless the user names that exact operation. Missing credentials or remotes,
provider or branch-protection rejection, and Git states that make the requested
operation impossible remain actual blockers.

## Validation ownership

The agent owns all technical validation:

- protected baseline and regression checks;
- smoke, unit, integration, contract, migration, deployment, and security
  checks;
- formatting, linting, type-checking, builds, coverage, and static analysis;
- automated functionality tests through a supported system boundary;
- review, remediation, remote readiness, and delivery evidence.

Every acceptance outcome needs an executable automated functionality test. A
unit test, source inspection, manual narration, or user script is not a
substitute. The test should cross the repository's supported boundary, such as
an API, CLI, browser flow, worker, job, integration, migration, or deployment
check, and assert observable output plus relevant persisted or external state.

The user handoff contains only:

- setup that a user must perform;
- representative data;
- exact user actions;
- visible behavior;
- persisted or external effects the user can observe;
- user-observable failure behavior;
- cleanup;
- the required terminal result.

## Static analysis and review

`aidd-review` runs deterministic analysis before contextual review. The
configured suite can include:

- formatter and linter;
- type checker;
- complexity and duplication analysis;
- dependency-graph checks;
- security scanning;
- SonarQube-compatible analysis;
- optional churn or hotspot analysis.

Local analysis must match the configured pull-request pipeline in commands,
versions, rules, scope, thresholds, baseline, and exit policy. Raw reports are
preserved as evidence. Actionable introduced findings are routed through
`aidd-fix` one scoped finding at a time and the affected analyzer is rerun.

Review is not a silent auto-fix operation. Source changes belong to the fix
workflow; the review workflow classifies readiness and records the result.

## Evidence and lifecycle

Evidence is append-only and belongs to the active ticket or delivery context.
Each entry identifies:

- the requirement or protected flow;
- the command or repeatable steps;
- expected and observed behavior;
- status, artifacts, failures, fixes, blockers, and warnings;
- test identifier, boundary, assertions, and persisted effects for automated
  functionality;
- the exact automatic validation profile when automatic mode is active.

A ticket remains open or `verifying` while required evidence is missing,
failed, blocked, or awaiting guided user validation. Delivery readiness follows:

```text
technical verification
  -> automated functionality
  -> guided user validation | automatic validation
  -> review and remediation
  -> commit
  -> push
  -> pull request or configured local closeout
```

The same ordering applies to delegated waves: the integration owner aggregates
evidence and owns shared review and delivery operations.

The ordering above controls autonomous readiness and lifecycle closeout. It
does not prevent a confirmed user-directed commit or push checkpoint before
readiness; such an operation carries explicit bypass warnings and does not
advance missing gates.

## Configuration essentials

Start with `.github/aidd-config.yml`. Repository-specific commands override
generic recommendations. Empty command arrays mean "discover the command from
manifests, scripts, CI, or contribution guidance"; they do not mean "skip" and
do not mean "passed."

Important sections include:

- `delivery.artifacts` for planning, map, evidence, and index paths;
- `delivery.planning` for depth, IDs, statuses, and lifecycle rules;
- `delivery.development` for the selected mode and automatic profile;
- `delivery.mode_overrides` for mode-specific precedence;
- `delivery.commands` for repository-native checks;
- `delivery.static_analysis` for tools, baselines, parity, and remediation;
- `delivery.gates` for required technical, functionality, and remote gates;
- `delivery.version_control` for branch, commit, push, and review policy.

Never store credentials, tokens, cookies, private keys, or secret-bearing
arguments in the configuration or evidence.

## Extending the runtime

When adding a workflow:

1. define the behavior in a skill under `.github/skills/`;
2. add a focused README when the skill is user-facing;
3. add or update a prompt under `.github/prompts/`;
4. update the relevant guide and `.github/aidd-map.md`;
5. add a behavioral evaluation when the workflow has a gate or invariant;
6. preserve existing repository-specific instructions and CI;
7. run structural, YAML, link, and available repository-native checks.

Do not put project-specific commands or credentials into the reusable skill
contracts. Put project-specific values in the adopting repository's
`.github/aidd-config.yml`, manifests, CI, or contribution guidance.
