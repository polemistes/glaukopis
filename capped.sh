#!/bin/sh
# Runs a command as a systemd unit of its own with a cap on its memory, out of
# the scope of the editor or the terminal it was started from: a build that
# runs out of memory there takes the whole scope down with it. What the
# command writes goes to run-<name>.log, whose last line is `exit <code>`,
# and the code is this script's own too. Before that line it says the most
# memory the command took, and whether it was stopped at its cap: a command
# stopped there ends as if it had failed of itself, as a compiler with an error.
# A cap is given by what a command needs, never lowered below that because
# little is free: then wait. The tests of the core need some 6 GB with one
# compiler, in the last step of building them.
#
#   ./capped.sh <name> <command> [arguments…]   the command as it is given
#   ./capped.sh <name> '<a line of shell>'      one argument is a line for sh
#
# CAPPED_MEMORY is the cap (6G, 900M); where nothing is said it is half of the
# machine's memory. Cargo gets one compiler for every 2 GB of the cap, never
# more than there are processors, unless CARGO_BUILD_JOBS says how many.
# Nothing else of the environment goes with the command: give it by
# `env NAME=… `.
#
# A unit is never slowed down at its cap: it is stopped there, and says so.
# And a unit that has waited for memory more than half of the time for five
# minutes is stopped too, with the reason as the last line of its log: such a
# unit, at its cap or on a machine whose memory is full, crawls for hours and
# does nothing (2026-12-15: a run of the tests stood seven hours so).
#
# The cap does not know what else the machine holds: what is free and which
# other capped units run is said as it begins. Give less where little is free,
# and wait for another unit rather than run beside it.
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
  jobs=$((max / 2147483648))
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
stall="${CAPPED_STALL:-50}"

# The share of the last minute in which everything of the unit waited for memory, every minute; five minutes over
# half of it, and the unit is stopped. A unit that waits for something else, as Cargo for the lock of a folder, is let be.
watch() {
  over=0
  while sleep 60; do
    group=$(systemctl --user show "$unit" -p ControlGroup --value 2>/dev/null) || continue
    pressure="/sys/fs/cgroup$group/memory.pressure"
    [ -n "$group" ] && [ -r "$pressure" ] || continue
    waited=$(awk '/^full/ { sub("avg60=", "", $3); print int($3) }' "$pressure")
    if [ "${waited:-0}" -gt "$stall" ]; then over=$((over + 1)); else over=0; fi
    if [ "$over" -ge 5 ]; then
      free=$(awk '/^MemAvailable:/ { print $2 * 1024 }' /proc/meminfo)
      echo "stopped: it waited for memory ${waited} % of the time for five minutes, under a cap of $(iec "$max") with $(iec "$free") free on the machine; give it fewer jobs, or free memory" >> "$log"
      systemctl --user stop "$unit"
      return
    fi
  done
}

code=0
# What systemd says of the unit as it ends: how it ended, and the most memory it took.
ended="$log.unit"
# shellcheck disable=SC2016  # the line is for the shell inside the unit
systemd-run --user --unit="$unit" --collect --wait \
  -p MemoryMax="$max" -p MemorySwapMax=0 -p OOMPolicy=stop \
  --working-directory="$PWD" --setenv=PATH="$PATH" --setenv=HOME="$HOME" \
  --setenv=CARGO_BUILD_JOBS="$jobs" \
  /bin/sh -c 'log="$1"; shift; "$@" > "$log" 2>&1; code=$?; echo "exit $code" >> "$log"; exit $code' \
  capped "$log" "$@" > "$ended" 2>&1 &
running=$!
watch &
watching=$!
wait "$running" || code=$?
kill "$watching" 2>/dev/null || true

# A unit that came to its cap is stopped there, and what was in it ends as if it had failed of itself, as a compiler
# with an error (2026-12-16: the tests of the core were taken to have failed so, again and again): say so, and how much
# it took, so that the next cap is given by what the command needs and not by what happens to be free.
result=$(sed -n 's/.*Finished with result: *//p' "$ended" 2>/dev/null | tail -n 1)
peak=$(sed -n 's/.*Memory peak: *\([^ ]*\).*/\1/p' "$ended" 2>/dev/null | tail -n 1)
rm -f "$ended"
said=""
[ -z "$peak" ] || said="memory at most $peak under a cap of $(iec "$max")"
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
