# Workflow Eval Report

- Pass ratio: `1.00`

| Check | Result | Detail |
|---|---|---|
| root instructions exist | PASS | AGENTS.md exists |
| copilot instructions exist | PASS | .github/copilot-instructions.md exists |
| AIDD configuration exists | PASS | .github/aidd-config.yml exists |
| AIDD skill contracts exist | PASS | 53 matches for .github/skills/*/SKILL.md (min 20) |
| shared skill interfaces exist | PASS | All required strings found in .github/skills/lifecycle-interface.md |
| skill validator exists | PASS | .github/skills/aidd-upskill/scripts/validate-skills.py exists |
| skill authoring eval exists | PASS | ai-evals/aidd-lifecycle/skill-authoring-contract.sudo exists |
| instruction files exist | PASS | 5 matches for .github/instructions/*.instructions.md (min 5) |
| custom skills exist | PASS | 16 matches for harmonic-custom/skills/*/SKILL.md (min 10) |
| new project guide is linked from README | PASS | All required strings found in README.md |
| AIDD operating documentation is linked from README | PASS | All required strings found in README.md |
| automatic validation profile is configured | PASS | All required strings found in .github/aidd-config.yml |
| canonical planning hierarchy is documented | PASS | All required strings found in docs/guide/aidd-operating-model.md |
| delivery workflows mention prompt usage and skills | PASS | All required strings found in docs/guide/delivery-workflows.md |
| gap plan includes final documentation phase | PASS | All required strings found in docs/guide/aidd-gap-closure-plan.md |
