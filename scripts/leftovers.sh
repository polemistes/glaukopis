#!/bin/sh
# What sessions of Claude Code left in the temporary folder, taken away as a
# session begins, and how the machine stands for a build: run by
# .claude/settings.json, and what it says is told to the session.
#
# On the first computer /tmp is held in memory, and what sessions leave there
# (their scratchpads, the copies of programs their helpers made) took memory
# from the builds until they stood still (2026-12-15). A session's folder is
# taken away where neither it nor its session's transcript was written in
# for twelve hours and nothing holds a file of it open, as a command waiting in the background
# does; the folders of sessions at work, also those waiting for their turn, stay.
#
#   scripts/leftovers.sh            take away, and say how things stand
#   scripts/leftovers.sh --dry-run  say only what would be taken away
set -u

dry=false
[ "${1:-}" = "--dry-run" ] && dry=true

project="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/.." && pwd)}"
slug=$(printf '%s' "$project" | tr '/.' '--')
left="/tmp/claude-$(id -u)/$slug"
transcripts="$HOME/.claude/projects/$slug"

taken=0
size=0
if [ -d "$left" ]; then
  for dir in "$left"/*/; do
    [ -d "$dir" ] || continue
    id=$(basename "$dir")
    case "$id" in *-*-*-*-*) ;; *) continue ;; esac
    [ -n "$(find "$transcripts/$id.jsonl" -mmin -720 2>/dev/null)" ] && continue
    [ -n "$(find "$dir" -mmin -720 -print -quit 2>/dev/null)" ] && continue
    [ -n "$(find "$dir" -type f -exec fuser {} + 2>/dev/null)" ] && continue
    kb=$(du -sk -- "$dir" | cut -f1)
    if $dry; then
      echo "would take away $id ($((kb / 1024)) MB)"
    else
      rm -rf -- "$dir"
    fi
    taken=$((taken + 1))
    size=$((size + kb))
  done
fi

free=$(awk '/^MemAvailable:/ { printf "%.1f", $2 / 1048576 }' /proc/meminfo)
swap=$(awk '/^SwapTotal:/ { t = $2 } /^SwapFree:/ { f = $2 } END { if (t > 0) printf "%d", (t - f) * 100 / t; else print "no" }' /proc/meminfo)
held=$(df -h /tmp 2>/dev/null | awk 'NR == 2 { print $3 }')
units=$(systemctl --user list-units --no-legend --state=active 'glaukopis-*' 2>/dev/null | awk '{ print $1 }' | sed 's/-[0-9]*\.service$//; s/^glaukopis-//' | xargs)

said="Memory: $free GB free, swap ${swap}% used, /tmp holds ${held:-?}; capped units running: ${units:-none}."
if [ "$taken" -gt 0 ]; then
  if $dry; then
    said="$said $taken folders of sessions that are over would be taken away from /tmp ($((size / 1024)) MB)."
  else
    said="$said Took away $taken folders that sessions which are over left in /tmp ($((size / 1024)) MB)."
  fi
fi
echo "$said"
