# Harmonic Coding

## EVA for Pi

Make long-running, human-directed engineering work easier to resume and verify. Keep recent evidence available, carry forward decisions with their sources, and let independent tasks run without giving workers ownership of edits or approvals. Research needs attributable evidence; writing may need no observation at all.

Maintain a standalone runtime for Pi on macOS and Linux, independent of any desktop theme, repository workflow or hosted memory service. Measure useful retention, correctness, time and spend separately. Treat experimental filtering and benchmark-only adaptations as distinct from shipped features. Success includes being able to install, upgrade and test without overwriting user sessions or requiring a particular model subscription.

## Repository workflow bundle — original purpose

Harmonic Coding exists to turn AI-assisted software engineering into a repeatable delivery system. It packages the research, workflows, and operating guidance needed to shape repositories, plan work, run implementation loops, and keep AI coding disciplined instead of ad hoc.

## Primary Users

- engineers who want a strict workflow for using AI in real software delivery
- repo owners who need reusable planning, setup, review, and implementation procedures
- teams comparing or combining spec-driven and other repository operating models

## Goals

1. Provide a durable workflow system that starts before coding and continues through PR repair.
2. Preserve strong upfront planning instead of letting AI invent scope during implementation.
3. Make the workflows reusable across repositories through stable instructions, prompts, and guides.
4. Separate agent-owned technical verification from human functionality
   validation so delivery decisions are evidence-based.
5. Support both guided development and verified automatic development without
   weakening security, branch, provider, or merge protections.

## Non-Goals

- replace project-specific product discovery with generic assumptions
- force one orchestration tool or model provider on every repository
- optimize for fast first-pass output at the cost of correctness or maintainability

## Constraints

- the framework should stay tool-agnostic enough to work with Copilot-first workflows
- the workflow stack should stay lean and avoid overlapping layers without clear value
- repository guidance must remain documentation-backed and reviewable
- automatic validation must use a declared, runtime-available validator profile
  rather than an implicit fallback

## Success Criteria

- a new repository can be shaped with a clear ordered workflow before implementation begins
- implementation follows documented ticket, testing, review, and PR loops
- repo-level instructions and workflow assets are discoverable without reconstructing the system from scattered docs
- adopters can understand the planning hierarchy, validation ownership, and
  delivery sequence from the repository documentation alone
