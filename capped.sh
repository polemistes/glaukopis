#!/bin/sh
# Runs a command as a systemd unit of its own with a cap on its memory, out of
# the scope of the editor or the terminal it was started from: a build that
# runs out of memory there takes the whole scope down with it. What the
# command writes goes to run-<name>.log, whose last line is `exit <code>`,
# and the code is this script's own too.
#
#   ./capped.sh <name> <command> [arguments…]   the command as it is given
#   ./capped.sh <name> '<a line of shell>'      one argument is a line for sh
#
# CAPPED_MEMORY is the cap (6G, 900M); where nothing is said it is half of the
# machine's memory. Above four fifths of it the unit is slowed down before it
# is stopped. Cargo gets one compiler for every 2 GB of the cap, never more
# than there are processors, unless CARGO_BUILD_JOBS says how many. Nothing
# else of the environment goes with the command: give it by `env NAME=… `.
#
# The cap does not know what else the machine holds. Read MemAvailable in
# /proc/meminfo first, and give less where little is free.
set -eu

if [ $# -lt 2 ]; then
  echo "usage: [CAPPED_MEMORY=6G] ./capped.sh <name> <command> [arguments…]" >&2
  exit 2
fi
name="$1"
shift
log="run-$name.log"

total_kb=$(awk '/^MemTotal:/ { print $2 }' /proc/meminfo)
max=$(numfmt --from=iec "${CAPPED_MEMORY:-$((total_kb / 2))K}")
high=$((max / 5 * 4))

jobs="${CARGO_BUILD_JOBS:-}"
if [ -z "$jobs" ]; then
  jobs=$((max / 2147483648))
  processors=$(nproc)
  [ "$jobs" -ge 1 ] || jobs=1
  [ "$jobs" -le "$processors" ] || jobs=$processors
fi

[ $# -gt 1 ] || set -- /bin/sh -c "$1"

echo "capped at $(LC_ALL=C numfmt --to=iec "$max"), CARGO_BUILD_JOBS=$jobs; output in $log" >&2

code=0
# shellcheck disable=SC2016  # the line is for the shell inside the unit
systemd-run --user --unit="glaukopis-$name-$(date +%s%N)" --collect --wait -q \
  -p MemoryHigh="$high" -p MemoryMax="$max" -p MemorySwapMax=0 -p OOMPolicy=stop \
  --working-directory="$PWD" --setenv=PATH="$PATH" --setenv=HOME="$HOME" \
  --setenv=CARGO_BUILD_JOBS="$jobs" \
  /bin/sh -c 'log="$1"; shift; "$@" > "$log" 2>&1; code=$?; echo "exit $code" >> "$log"; exit $code' \
  capped "$log" "$@" || code=$?

# A unit stopped from outside, as when it ran out of its memory, wrote no last line.
case "$(tail -n 1 "$log" 2>/dev/null)" in
  "exit "*) ;;
  *) echo "stopped before its end ($code): out of memory, where nothing else says why" >> "$log" ;;
esac
tail -n 1 "$log"
exit "$code"
