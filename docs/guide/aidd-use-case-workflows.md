# Harmonic Coding Use-Case Workflows

This guide is a practical command map for Harmonic Coding's modified workflow.
The `aidd-` names used by some prompts and skills are compatibility names for
internal implementation surfaces, not the product name. Use the shortest
workflow that satisfies the change. Do not create a full planning hierarchy for
an isolated typo unless the repository already requires one.

## Prompt and skill convention

The files in `.github/prompts/` are entrypoints. The detailed behavior lives in
the corresponding `.github/skills/` contract. If a prompt and a skill appear
to disagree, the skill, `.github/aidd-config.yml`, and repository-specific
instructions determine the effective behavior; update both files when fixing
the disagreement.

## Workflow 1: bootstrap a new project

Use this when a repository is new or lacks trustworthy project context.

```text
/project-bootstrap
  -> /planning-bootstrap
  -> /create-repository-map
  -> /discover
  -> /create-capability-map
  -> /create-phases
  -> /create-features
  -> /create-tickets
  -> /review-planning-layer
```

The bootstrap step creates or updates only approved foundational artifacts and
reads every written path back. It must not print a proposed file and claim that
the file was saved. In guided mode, approvals remain interactive. In automatic
mode, the user chooses automatic development during bootstrap; verified writes
then authorize routine downstream continuation.

Use `docs/guide/new-project-guide.md` for the repository-adoption checklist.

## Workflow 2: adopt Harmonic Coding in an existing project

Use this when the project already has code, tests, CI, and planning documents.

1. Read the existing root instructions, README, CI, manifests, and planning
   artifacts.
2. Run `/planning-bootstrap status` to inspect rather than overwrite.
3. Run `/adapt-planning-structure` if lifecycle directories, IDs, or parent
   links do not match the canonical model.
4. Configure `.github/aidd-config.yml` with repository-native commands and
   artifact paths.
5. Preserve existing `.github/instructions/`, workflow templates, and CI.
6. Run `/create-repository-map` and `/review-planning-layer`.
7. Continue with the active phase instead of recreating completed work.

Missing tools are recorded as `blocked` or `skippedWithReason` according to
policy. They are never silently treated as passes.

## Workflow 3: plan a feature

Use this when the desired outcome is known but the work is not ready to code.

```text
/discover
  -> /create-capability-map
  -> /create-phases
  -> /create-features
  -> /create-tickets
  -> /groom-backlog
  -> /review-planning-layer
```

For a small change, use one ticket with the smallest sufficient planning depth.
For cross-cutting work, preserve the full objective-to-ticket traceability.
Every ticket must include scope, non-goals, dependencies, risks, affected
surfaces, acceptance outcomes, an executable automated functionality test per
outcome, evidence path, and definition of done.

## Workflow 4: implement one ticket in guided mode

Use this for normal interactive delivery:

```text
/run-preimplementation-checklist
  -> /execute
  -> /run-test
  -> /user-test
  -> /review
  -> /commit
  -> /push
  -> /aidd-pr
```

`/execute` establishes the baseline, follows TDD or the strongest applicable
evidence method, runs technical checks, and runs automated functionality. It
then gives the user a functionality-only handoff. The user returns a terminal
functional result; the user does not run technical commands.

`/review` runs deterministic static analysis before contextual review. Fix
actionable introduced findings through `/aidd-fix`, then rerun the affected
checks and review.

`/commit`, `/push`, and `/aidd-pr` are separate operations. Do not commit
unreviewed work, push before a successful local commit, or create a PR from an
unpublished branch during autonomous delivery. If the user explicitly asks to
commit or push before readiness, warn once about every bypassed gate, confirm
when the risk was not already acknowledged, perform the requested operation,
and record `userDirectiveOverride` evidence without treating the ticket as
validated or complete.

## Workflow 5: run automatic development

Select `automatic` during `/project-bootstrap`. After the foundational files
are written and verified, the orchestrator continues:

```text
mapping
  -> planning
  -> ticket readiness
  -> TDD or strongest evidence method
  -> technical checks
  -> automated functionality
  -> Rubber Duck validation
  -> review and remediation
  -> commit
  -> push
  -> PR or local closeout
  -> next ticket, feature, or phase
```

Automatic mode does not wait for routine user input. It must stop on real
blockers and record them precisely. Every validation decision uses:

```text
rubber-duck / gpt-5.6-luna / high / all-validation
```

The agent must never write automatic evidence as `userValidation`. A runtime
that cannot provide the required validator capability blocks automatic
validation before readiness is claimed.

## Workflow 6: fix a bug or review finding

Use `/aidd-fix` when the problem is already known.

1. confirm the ticket scope and protected behavior;
2. establish the protected baseline;
3. write a failing regression test for code behavior;
4. define the automated functionality test for every affected acceptance
   outcome;
5. make the smallest fix;
6. run technical checks and automated functionality;
7. complete guided or automatic validation;
8. run `/review`;
9. route to delivery only after readiness passes.

Unrelated findings become follow-up work or change-control items. Do not
silently expand the bug-fix scope.

## Workflow 7: review existing work or a pull request

Use `/review` for local readiness and `/aidd-pr` for provider lifecycle.

```text
/review
  -> /aidd-fix (when findings are actionable)
  -> /commit
  -> /push
  -> /aidd-pr
```

`/aidd-pr` checks branch publication, required checks, approvals,
conversations, conflicts, linked work, mergeability, and mode-appropriate
validation evidence. It paginates provider results and keeps newly fixed
review threads open for reviewer verification.

## Workflow 8: change planning after discovery

Use `/groom-backlog` for routine ordering, missing metadata, and small
corrections. Use `/replan-when-necessary` when evidence changes the objective,
scope, dependencies, architecture, or phase ordering.

Material changes require a durable decision, updated parent and child links,
updated indexes, and a new validation plan. Do not use routine grooming to
hide a material scope change.

## Workflow 9: parallel work

Use `/aidd-parallel` only for genuinely independent work.

1. create a file-ownership matrix;
2. identify dependency waves;
3. reserve shared planning, configuration, and evidence files for the
   integration owner;
4. dispatch disjoint tickets;
5. aggregate technical and automated functionality evidence;
6. run the shared review gate;
7. let the integration owner perform commit, push, PR, and closeout.

Automatic mode removes routine approval waits but does not remove ownership,
dependency, branch, provider, or evidence rules.

## Workflow 10: run an explicit markdown pipeline

Use `/aidd-pipeline` when a ticket or document contains an explicit ordered
list of steps. Require a section titled `Pipeline`, `Steps`, `Tickets`, or
`Commands`, or require the caller to identify the executable list. Do not
interpret the first list in a policy document as work by default.

The pipeline carries phase, feature, ticket, scope, gates, and evidence into
each step, executes one step at a time by default, and stops on failures or
blockers.

## Workflow 11: close a phase

After all features and tickets are terminal:

```text
/phase-feedback
  -> review exit conditions
  -> record lessons and drift
  -> /replan-when-necessary when material
  -> select the next ready phase
```

Automatic mode routes to the next ready phase after terminal closeout. Guided
mode preserves the configured handoff and approval gates.

## Common blockers

Stop and report a blocker when:

- a required parent artifact is missing or blocked;
- an authorized write cannot be performed or read back;
- the baseline, required test, or functionality automation cannot run;
- a required analyzer or service is unavailable;
- local analysis does not match PR configuration;
- required automatic validator capability is unavailable or mismatched;
- the branch, remote, provider, credential, or merge policy is ambiguous;
- a guided user validation result is missing, failed, or blocked;
- evidence is missing, non-terminal, or not linked to an acceptance outcome.

Do not turn an unavailable check into a pass and do not ask the user to run
agent-owned technical diagnostics.

For commit and push only, missing workflow evidence, review, validation,
approval, ticket status, or internal branch convention is a warning rather
than a blocker when the user explicitly directs the operation and confirms the
override. Secret exposure, an unrequested destructive operation, missing
credentials or remote, provider rejection, or an impossible Git state still
blocks the exact operation.

## Completion checklist

Before declaring a ticket done, confirm:

- planning ancestry and scope are current;
- baseline and implementation evidence are recorded;
- every acceptance outcome has an automated functionality result;
- guided mode has the user's functionality result, or automatic mode has
  terminal `automaticValidation` with the exact profile;
- deterministic static analysis and local/PR parity are terminal;
- introduced findings are fixed or explicitly classified;
- review is terminal;
- commit, push, PR, merge, or local closeout follows repository policy;
- the planning record, index, evidence, and lifecycle path are synchronized.
