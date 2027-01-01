# Harmonic Coding

This repository develops EVA for Pi. These instructions apply to contributors, not to projects that install EVA.

## Where to work

- `pi/agent/extensions/`: Pi commands, tools and UI. Shared context, model routing and worker logic live in `eva-shared/`.
- `pi/agent/skills/`: six on-demand skills. Skills provide guidance; enforce permissions in code.
- `pi/workspace/`: Fish launcher and private tmux workspace for macOS and Linux.
- `scripts/`: installers and offline regression checks. Keep the optional EVA-01 presentation in [EVANGELION_dotfiles](https://github.com/albrp97/EVANGELION_dotfiles).
- `benchmarks/eva/`: memory evaluation harness, methods and results. Keep experimental strategies out of the installed runtime.

## Changes and verification

- Inspect the affected implementation and nearby tests. Reproduce changed behavior with a focused offline check before editing. Review the diff and report what was verified.
- Preserve the selected chat model and effort, explicit permissions, independent sessions and existing user files. Workers return findings or proposed patches; the main agent owns edits and verification.
- Keep memory on the current session branch. Preserve original evidence, source IDs, tool-call/result boundaries and recent messages. Use traditional compaction when a checkpoint is unsafe.
- Never install into a real user home for testing. Use disposable session data and fake inference. Do not send private histories to providers or start paid evaluations without explicit authorization.
- Update [installation instructions](README.md#install-eva-for-pi) or the [Pi guide](docs/guide/pi.md) when commands or setup change. Record durable design decisions in the relevant existing document.

Run the checks relevant to the change from the repository root:

| Change | Command |
|---|---|
| Installer or packaged files | `./scripts/test-install-pi.sh` |
| Pi runtime, skills or workspace | `node scripts/test-eva-pi.mjs` |
| Benchmark harness | `node --test benchmarks/eva/test.mjs` |

See [test prerequisites](README.md#offline-development-checks) and [development notes](docs/eva-pi-development.md).
