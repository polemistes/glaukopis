#!/bin/sh
# Runs a command as a systemd unit of its own with a cap on its memory, out of
# the scope of the editor or the terminal it was started from: a build that
# runs out of memory there takes the whole scope down with it. What the
# command writes goes to run-<name>.log, whose last line is `exit <code>`,
# and the code is this script's own too. Before that line it says the most
# memory the command took, and whether it was stopped at its cap: a command
# stopped there ends as if it had failed of itself, as a compiler with an error.
# The memory is what the processes themselves took, looked at every second; the
# files that the system keeps at hand for them are not counted, since it lets go
# of those where the memory is needed.
# A cap is given by what a command needs, never lowered below that because
# little is free: then wait.
#
# Once a minute it says on the screen what goes on: the last line of the log, or
# what is waited for, which is memory or another build that holds the folder.
#
#   ./capped.sh <name> <command> [arguments…]   the command as it is given
#   ./capped.sh <name> '<a line of shell>'      one argument is a line for sh
#
# CAPPED_MEMORY is the cap (6G, 900M); where nothing is said it is half of the
# machine's memory. Cargo gets one compiler for every 5 GB of the cap, which is
# what one that builds the core takes, never more than there are processors,
# unless CARGO_BUILD_JOBS says how many.
# It gets the processors when others do not want them: a fifth of what any other
# program gets, since others work on the computer too. CAPPED_WEIGHT says
# otherwise, 100 being as others have it, for what is measured by the clock, as
# the scripts of e2e/.
# Nothing else of the environment goes with the command: give it by
# `env NAME=… `.
#
# A unit is never slowed down at its cap: it is stopped there, and says so.
# And a unit that has waited for memory more than half of the time for five
# minutes is stopped too, with the reason as the last line of its log: such a
# unit, at its cap or on a machine whose memory is full, crawls for hours and
# does nothing (2026-12-15: a run of the tests stood seven hours so).
#
# A unit waits its turn until the memory that is free covers its cap and
# 2 GB more, counting what the capped units running may still take: one begun
# in the last five minutes at its whole cap, since it has not grown yet; an
# older one at what it takes. A cap is what the command needs, never less
# because little is free.
set -eu

if [ $# -lt 2 ]; then
  echo "usage: [CAPPED_MEMORY=6G] ./capped.sh <name> <command> [arguments…]" >&2
  exit 2
fi
name="$1"
shift
log="run-$name.log"

total_kb=$(awk '/^MemTotal:/ { print $2 }' /proc/meminfo)
free_kb=$(awk '/^MemAvailable:/ { print $2 }' /proc/meminfo)
max=$(numfmt --from=iec "${CAPPED_MEMORY:-$((total_kb / 2))K}")

jobs="${CARGO_BUILD_JOBS:-}"
if [ -z "$jobs" ]; then
  jobs=$((max / 5368709120))
  processors=$(nproc)
  [ "$jobs" -ge 1 ] || jobs=1
  [ "$jobs" -le "$processors" ] || jobs=$processors
fi

[ $# -gt 1 ] || set -- /bin/sh -c "$1"

iec() { LC_ALL=C numfmt --to=iec "$1"; }
echo "capped at $(iec "$max"), CARGO_BUILD_JOBS=$jobs; output in $log" >&2
if [ $((free_kb * 1024)) -lt "$max" ]; then
  echo "only $(iec $((free_kb * 1024))) of memory is free, less than the cap: it may be stopped for waiting on memory" >&2
fi
others=$(systemctl --user list-units --no-legend --state=active 'glaukopis-*' 2>/dev/null | awk '{ print $1 }' | sed 's/-[0-9]*\.service$//; s/^glaukopis-//' | xargs)
[ -z "$others" ] || echo "capped units running beside it: $others" >&2

unit="glaukopis-$name-$(date +%s%N)"

# A unit begins where the memory that is free covers its cap and CAPPED_MARGIN more (2 GB), else it waits its turn.
# What is free is what the machine has free, less what the capped units begun in the last five minutes may still
# take up to their caps, since a build grows slowly: so two begun one after the other do not both count the same
# memory. What older units take is in what is taken already. Caps are not added up: a unit rarely takes its cap, and
# a cap is to stop a command that runs away, not to keep room (the owner, 2026-12-16, when builds waited for room
# with 11 GB free). One looks at a time, under a lock, and lets it go when its unit is there.
margin=$(numfmt --from=iec "${CAPPED_MARGIN:-2G}")
lock="${XDG_RUNTIME_DIR:-/tmp}/glaukopis-capped.lock"
young() {
  now=$(date +%s)
  systemctl --user list-units --no-legend --state=active 'glaukopis-*' 2>/dev/null | awk '{ print $1 }' |
    while read -r other; do
      for property in MemoryMax MemoryCurrent ActiveEnterTimestamp; do
        systemctl --user show "$other" -p "$property" --value --timestamp=unix 2>/dev/null
      done | tr -d '@' | xargs
    done |
    awk -v now="$now" '$1 ~ /^[0-9]+$/ && $3 ~ /^[0-9]+$/ && now - $3 < 300 {
      current = ($2 ~ /^[0-9]+$/) ? $2 : 0; if ($1 > current) sum += $1 - current } END { print sum + 0 }'
}
exec 9> "$lock"
waited=0
while :; do
  flock 9
  coming=$(young)
  free=$(awk '/^MemAvailable:/ { print $2 * 1024 }' /proc/meminfo)
  if [ $((free - coming)) -ge $((max + margin)) ]; then
    break
  fi
  if [ "$max" -gt $((total_kb * 1024)) ]; then
    echo "its cap of $(iec "$max") is more than the machine has" >&2
    exit 2
  fi
  flock -u 9
  if [ $((waited % 60)) -eq 0 ]; then
    echo "$((waited / 60)) min: waits for memory: $(iec "$free") is free, of which units begun just now may take $(iec "$coming"); it needs $(iec $((max + margin)))" >&2
  fi
  sleep 20
  waited=$((waited + 20))
done
stall="${CAPPED_STALL:-50}"

# Who holds the folder that a Cargo of the unit waits for: the name of its unit where it is a capped one, else its command.
holder() {
  lslocks -rn -o PID,BLOCKER 2>/dev/null | while read -r pid blocker; do
    [ -n "$blocker" ] && [ "$blocker" != 0 ] && grep -qx "$pid" "$group/cgroup.procs" 2>/dev/null || continue
    of=$(sed -n 's/.*\/glaukopis-\(.*\)-[0-9]*\.service.*/\1/p' "/proc/$blocker/cgroup" 2>/dev/null)
    [ -n "$of" ] || of=$(tr '\0' ' ' < "/proc/$blocker/cmdline" 2>/dev/null | cut -c1-80)
    echo ": ${of:-unknown} (process $blocker)"
    break
  done
}

# What goes on in the unit, on the screen: the last line of its log, and since when where it is an old one; or what it waits for.
say_what_goes_on() {
  line=$(tail -n 1 "$log" 2>/dev/null | tr '\r' '\n' | tail -n 1 | sed "s/$(printf '\033')\[[0-9;]*[A-Za-z]//g; s/^ *//" | cut -c1-160)
  quiet=$((($(date +%s) - $(stat -c %Y "$log" 2>/dev/null || date +%s)) / 60))
  if [ -z "$line" ]; then line="nothing said yet"; elif [ "$quiet" -gt 0 ]; then line="$line (said $quiet min ago)"; fi
  case "$line" in
    "Blocking waiting for file lock on "*) line="waits for another build that holds the ${line#Blocking waiting for file lock on }$(holder)" ;;
  esac
  [ "${stood:-0}" -le "$stall" ] || line="waits for memory $stood % of the time; $line"
  echo "$minutes min: $line; $(iec "$taken") taken" >&2
}

# Looks at the unit every second for the memory its processes take, whose most goes into a file. Every minute it says what
# goes on, and looks at the share of the last minute in which everything of the unit waited for memory; five minutes over
# half of it, and the unit is stopped. A unit that waits for something else, as Cargo for the lock of a folder, is let be.
watch() {
  over=0 seconds=0 minutes=0 taken=0 at_most=0
  group=$(systemctl --user show "$unit" -p ControlGroup --value 2>/dev/null)
  [ -n "$group" ] || return 0
  group="/sys/fs/cgroup$group"
  while sleep 1; do
    [ -r "$group/memory.stat" ] || continue
    now=0
    # What is no file: the memory of the processes, and what they hold in /tmp.
    while read -r what bytes; do
      case "$what" in anon | shmem) now=$((now + bytes)) ;; esac
    done 2>/dev/null < "$group/memory.stat" || true
    taken=$now
    if [ "$taken" -gt "$at_most" ]; then
      at_most=$taken
      echo "$at_most" > "$most"
    fi
    seconds=$((seconds + 1))
    [ "$seconds" -ge 60 ] || continue
    seconds=0
    minutes=$((minutes + 1))
    stood=$(awk '/^full/ { sub("avg60=", "", $3); print int($3) }' "$group/memory.pressure" 2>/dev/null || true)
    say_what_goes_on
    if [ "${stood:-0}" -gt "$stall" ]; then over=$((over + 1)); else over=0; fi
    if [ "$over" -ge 5 ]; then
      free=$(awk '/^MemAvailable:/ { print $2 * 1024 }' /proc/meminfo)
      echo "stopped: it waited for memory $stood % of the time for five minutes, under a cap of $(iec "$max") with $(iec "$free") free on the machine; give it fewer jobs, or free memory" >> "$log"
      systemctl --user stop "$unit"
      return
    fi
  done
}

code=0
# What systemd says of the unit as it ends, and the most memory its processes took.
ended="$log.unit"
most="$log.most"
rm -f "$most"
# shellcheck disable=SC2016  # the line is for the shell inside the unit
systemd-run --user --unit="$unit" --collect --wait \
  -p MemoryMax="$max" -p MemorySwapMax=0 -p OOMPolicy=stop \
  -p CPUWeight="${CAPPED_WEIGHT:-20}" \
  --working-directory="$PWD" --setenv=PATH="$PATH" --setenv=HOME="$HOME" \
  --setenv=CARGO_BUILD_JOBS="$jobs" \
  /bin/sh -c 'log="$1"; shift; "$@" > "$log" 2>&1; code=$?; echo "exit $code" >> "$log"; exit $code' \
  capped "$log" "$@" > "$ended" 2>&1 9>&- &
running=$!
# The lock is let go when the unit is there, so that the next counts its cap.
for _ in 1 2 3 4 5 6 7 8 9 10; do
  systemctl --user is-active -q "$unit" 2>/dev/null && break
  sleep 0.5
done
flock -u 9
exec 9>&-
watch &
watching=$!
wait "$running" || code=$?
kill "$watching" 2>/dev/null || true

# A unit that came to its cap is stopped there, and what was in it ends as if it had failed of itself, as a compiler
# with an error (2026-12-16: the tests of the core were taken to have failed so, again and again): say so, and how much
# it took, so that the next cap is given by what the command needs and not by what happens to be free.
result=$(sed -n 's/.*Finished with result: *//p' "$ended" 2>/dev/null | tail -n 1)
peak=$(cat "$most" 2>/dev/null || true)
rm -f "$ended" "$most"
said=""
[ -z "$peak" ] || said="memory at most $(iec "$peak") under a cap of $(iec "$max")"
if [ "$result" = "oom-kill" ]; then
  said="${said:+$said
}stopped at its cap of $(iec "$max"): it needs more than that; wait for memory to be free rather than give it less"
fi
# Before the last line, which is to stay `exit <code>` where the command came to its end.
if [ -n "$said" ]; then
  last=$(tail -n 1 "$log" 2>/dev/null || true)
  case "$last" in
    "exit "*) { sed '$d' "$log"; echo "$said"; echo "$last"; } > "$log.new" && mv "$log.new" "$log" ;;
    *) echo "$said" >> "$log" ;;
  esac
fi

# A unit stopped from outside, as when it ran out of its memory, wrote no last line of its own.
case "$(tail -n 1 "$log" 2>/dev/null)" in
  "exit 137") echo "killed: it came to its cap of $(iec "$max"); give it fewer jobs, or more memory" >> "$log" ;;
  "exit "* | "stopped: "*) ;;
  *) echo "stopped before its end ($code): out of memory, where nothing else says why" >> "$log" ;;
esac
tail -n 1 "$log"
exit "$code"
