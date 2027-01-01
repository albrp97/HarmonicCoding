#!/usr/bin/env bash
# Copy only the versioned runtime surfaces. Never mirror or prune the agent directory.
set -euo pipefail
[[ $# == 0 ]] || { echo "Usage: $0" >&2; exit 2; }
root=$(cd "$(dirname "$0")/../pi" && pwd)
: "${HOME:?Set HOME to the installation home}"
backup=''
stage=''
trap 'if [[ -n "$stage" ]]; then rm -f "$stage"; fi' EXIT

copy() {
  local src="$1" rel="$2" target="$HOME/$2"
  if [[ -d "$target" ]]; then echo "Expected a file: $target" >&2; exit 1; fi
  if [[ -f "$target" && ! -L "$target" ]] && cmp -s "$src" "$target" &&
     { [[ ! -x "$src" ]] || [[ -x "$target" ]]; }; then return; fi
  if [[ -e "$target" || -L "$target" ]]; then
    if [[ -z "$backup" ]]; then
      base="$HOME/.local/state/harmonic-coding/backups"
      mkdir -p "$base"
      backup=$(mktemp -d "$base/$(date +%Y%m%d-%H%M%S).XXXXXX")
      echo "Previous files: $backup"
    fi
    mkdir -p "$backup/$(dirname "$rel")"
    cp -Pp "$target" "$backup/$rel"
  fi
  mkdir -p "$(dirname "$target")"
  stage=$(mktemp "$target.tmp.XXXXXX")
  cp -p "$src" "$stage"
  mv -f "$stage" "$target"
  stage=''
}

cd "$root/agent"
for path in assets/pi.png extensions/eva-*.ts extensions/eva-shared/*.{ts,cjs} \
    extensions/pi-todo/{LICENSE,package.json,src/*.ts,src/commands/*.ts,src/tools/*.ts} skills/eva-*/SKILL.md; do
  copy "$path" ".pi/agent/$path"
done
copy "$root/workspace/eva-pi" .local/bin/eva-pi
copy "$root/workspace/pi-workspace.tmux.conf" .config/eva/pi-workspace.tmux.conf
copy "$root/workspace/pi.fish" .config/fish/functions/pi.fish
echo 'Installed Harmonic Coding for Pi. Run /reload in Pi. On macOS, run scripts/install-pi-notifier.sh for desktop alerts.'
