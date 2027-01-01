#!/usr/bin/env bash
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
sandbox=$(mktemp -d)
trap 'rm -rf "$sandbox"' EXIT
export HOME="$sandbox/home"
agent="$HOME/.pi/agent"
mkdir -p "$agent/extensions" "$agent/sessions"
printf 'unchanged' > "$agent/sessions/sentinel"
install_pi() { bash "$root/scripts/install-pi.sh"; }
install_pi
[[ ! -e "$agent/settings.json" && ! -e "$agent/themes" && ! -e "$agent/extensions/eva-01.ts" ]]
[[ -x "$HOME/.local/bin/eva-pi" && -f "$HOME/.config/fish/functions/pi.fish" && -f "$HOME/.config/eva/pi-workspace.tmux.conf" ]]
[[ -f "$agent/extensions/pi-todo/LICENSE" && -f "$agent/assets/pi.png" ]]
[[ -f "$agent/extensions/eva-shared/playwright-runner.cjs" && -f "$agent/skills/eva-tdd/SKILL.md" ]]
[[ ! -e "$agent/AGENTS.md" && ! -e "$agent/benchmarks" ]]
printf 'visuals' > "$agent/extensions/eva-01.ts"
printf '{"theme":"custom"}' > "$agent/settings.json"
printf 'previous' > "$agent/extensions/eva-intelligence.ts"
install_pi
cmp "$root/pi/agent/extensions/eva-intelligence.ts" "$agent/extensions/eva-intelligence.ts"
[[ $(<"$agent/settings.json") == '{"theme":"custom"}' && $(<"$agent/extensions/eva-01.ts") == 'visuals' ]]
[[ $(<"$agent/sessions/sentinel") == 'unchanged' ]]
[[ $(<"$(find "$HOME/.local/state/harmonic-coding/backups" -name eva-intelligence.ts -print -quit)") == 'previous' ]]
install_pi
[[ $(find "$HOME/.local/state/harmonic-coding/backups" -name eva-intelligence.ts | wc -l) -eq 1 ]]
echo 'PASS standalone Pi runtime, non-destructive upgrade and idempotent install'
