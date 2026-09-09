# Harmonic Coding Workflow Migration Record

This document records how the modified, repository-neutral Harmonic Coding
workflow was incorporated into the repository. The workflow builds on patterns
explored in the AIDD research, but Harmonic Coding is the product and the
adopter-facing name.

## Imported surfaces

The migration imported the completed bundle into:

- `.github/aidd-config.yml`
- `.github/aidd-map.md`
- `.github/skills/`
- the new and updated `.github/prompts/`
- `ai-evals/aidd-planning/`
- `ai-evals/aidd-lifecycle/`

The workflow includes planning lifecycle rules, verified artifact persistence,
TDD and automated functionality gates, agent-owned technical verification,
deterministic static analysis, review remediation, evidence, guided and
automatic development modes, and ordered delivery operations.

## Preserved repository-specific surfaces

The migration deliberately preserved:

- `.github/instructions/`
- `.github/workflow-templates/`
- `.github/workflows/`
- `harmonic-custom/`
- existing research and guide documents
- `ai-evals/workflow-contracts.json` and its report output

These files are local Harmonic Coding extensions or repository automation. They
remain authoritative for their own paths and are expected to complement the
reusable workflow contracts.

## Compatibility rules

The older Harmonic Coding planning vocabulary includes problem/users/success
and epics. The imported runtime uses:

```text
objective -> scope -> capability -> phase -> feature -> ticket
```

Existing epics and discovery records are not deleted. When new work is added,
link the existing records into the canonical hierarchy or use
`/adapt-planning-structure` to migrate them while preserving stable IDs and
history.

The existing `harmonic-custom/skills/` wrappers remain useful aliases. The
complete mode-aware contracts now live under `.github/skills/`; wrappers should
delegate to those contracts rather than reimplementing lifecycle behavior.

## Configuration ownership

`.github/aidd-config.yml` is the canonical machine-readable delivery contract.
Repository-specific commands, artifact paths, providers, gates, and static
analysis settings belong there or in the repository's manifests and CI.

The selected development mode is `delivery.development.mode`:

- `guided` is the default and waits for human functionality-only validation;
- `automatic` continues after verified bootstrap and requires the exact
  `rubber-duck / gpt-5.6-luna / high / all-validation` profile.

The runtime must separately expose the configured validator capability.
Configuration alone is not proof of availability.

## Maintenance checklist

When the workflow changes again:

1. update the relevant `.github/skills/` contract;
2. update its `.github/prompts/` entrypoint;
3. update `docs/guide/aidd-operating-model.md` or
   `docs/guide/aidd-use-case-workflows.md`;
4. update `.github/aidd-map.md` when the bundle inventory changes;
5. add or update an evaluation for new invariants;
6. run `tools/eval_workflows.py`;
7. run YAML, link, inventory, and repository-native checks;
8. review the final diff against `AGENTS.md` and `vision.md`.
