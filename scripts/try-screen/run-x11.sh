#!/bin/bash
# The trial on X11, off-screen: an Xvfb of its own with two windows of known
# titles, and nothing of the session it is started from. The reports
# x11-one-screen and x11-two-monitors were made so:
#
#   scripts/try-screen/run-x11.sh 97 x11-one-screen -screen 0 1920x1080x24
#   MONITORS="left:1920x1080+0+0 right:1280x1024+1920+0" XM=+2200+300 \
#     scripts/try-screen/run-x11.sh 98 x11-two-monitors -screen 0 3200x1080x24
#
# $1: the display's number, $2: the report's name, then Xvfb's arguments.
# MONITORS: monitors for set-monitors.py; XM: where the second window lies.
# BIN: the trial (built by cargo build). Logs and the picture in .try-run/.
set -u
W=$(cd "$(dirname "$0")/../.." && pwd)
BIN=${BIN:-${CARGO_TARGET_DIR:-$W/scripts/try-screen/target}/debug/try-screen}
N=$1; NAME=$2; shift 2
RUN=$W/.try-run/$NAME; rm -rf "$RUN"; mkdir -p "$RUN"; chmod 700 "$RUN"
E=(env -i PATH=/usr/bin:/bin HOME="$RUN" XDG_RUNTIME_DIR="$RUN" DISPLAY=:$N XDG_SESSION_TYPE=x11)
# -noreset: else the server forgets the monitors when the last client leaves.
"${E[@]}" Xvfb :$N "$@" -nolisten tcp -noreset > "$RUN/xvfb.log" 2>&1 &
XPID=$!
for i in $(seq 50); do "${E[@]}" xprop -root > /dev/null 2>&1 && break; sleep 0.2; done
[ -n "${MONITORS:-}" ] && "${E[@]}" python3 -I "$W/scripts/try-screen/set-monitors.py" $MONITORS
"${E[@]}" xterm -T "Iliad.pdf - Okular" -geometry 80x24+100+100 -e sleep 60 &
P1=$!
"${E[@]}" xmessage -geometry "${XM:-+1200+600}" -title "Trial window two" "the second window" &
P2=$!
sleep 1.5
(cd "$RUN" && "${E[@]}" "$BIN" --report "$W/scripts/try-screen/reports/$NAME.json" --keep shot.png > "$RUN/out.txt" 2> "$RUN/err.txt")
echo "trial exit $?"
sed -i "s|$W|<worktree>|g" "$W/scripts/try-screen/reports/$NAME".*
kill $P1 $P2 $XPID 2>/dev/null
wait 2>/dev/null
