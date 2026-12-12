#!/bin/sh
# Says how this tree stands to the repository on GitHub: what GitHub has that
# is not here, what is here and not pushed, what is changed and not committed.
# Glaukopis is developed on two computers that meet only there
# (docs/two-computers.md), and a session of Claude Code is told this as it
# begins (.claude/settings.json), so that the first thing it knows is whether
# the other computer has pushed. It changes nothing but what a fetch changes,
# and says so where GitHub was not reached instead of failing.

cd "$(git rev-parse --show-toplevel 2>/dev/null)" || exit 0
git rev-parse --verify --quiet origin/main >/dev/null || exit 0
# The branch this one follows on GitHub: main, or that of a branch kept by itself.
up=$(git rev-parse --abbrev-ref --symbolic-full-name '@{upstream}' 2>/dev/null || echo origin/main)

reached=yes
GIT_TERMINAL_PROMPT=0 GIT_SSH_COMMAND="${GIT_SSH_COMMAND:-ssh} -o BatchMode=yes -o ConnectTimeout=8" \
  timeout 20 git fetch --quiet --prune origin 2>/dev/null || reached=no

branch=$(git symbolic-ref --quiet --short HEAD || echo "no branch")
behind=$(git rev-list --count HEAD..$up)
ahead=$(git rev-list --count $up..HEAD)
changed=$(git status --porcelain --untracked-files=no | wc -l)

echo "How this tree stands to GitHub (docs/two-computers.md), on $branch at $(git rev-parse --short HEAD):"
if [ "$reached" = no ]; then
  echo "- GitHub was not reached. What follows is as of the last fetch: fetch again before anything is changed."
fi
if [ "$behind" -gt 0 ]; then
  echo "- $up has $behind commit(s) that are not here. Take them before anything is changed (git pull --rebase):"
  git log --format='    %h %<(110,trunc)%s' -n 8 HEAD..$up
fi
if [ "$ahead" -gt 0 ]; then
  echo "- $ahead commit(s) here are not on $up, and do not exist for the other computer until they are pushed:"
  git log --format='    %h %<(110,trunc)%s' -n 8 $up..HEAD
fi
if [ "$changed" -gt 0 ]; then
  echo "- $changed tracked file(s) are changed and not committed."
fi
if [ "$behind" -eq 0 ] && [ "$ahead" -eq 0 ] && [ "$changed" -eq 0 ]; then
  echo "- The same as $up, and nothing uncommitted."
fi
exit 0
