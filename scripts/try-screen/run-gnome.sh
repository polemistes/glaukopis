#!/bin/bash
# The trial on GNOME's Wayland, off-screen, as the workflow try-screen runs
# it on Ubuntu: gnome-shell --headless with a virtual monitor (or mutter
# where gnome-shell will not start) on a bus of its own, the portal started
# by that bus with GNOME's piece of it. The trial is asked plainly, then
# again after screenshots were allowed in the permission store to
# org.glaukopis.Glaukopis, then to the empty id, and last interactively.
#
#   scripts/try-screen/run-gnome.sh <folder for the reports and logs>
#
# BIN: the trial (built by cargo build).
set -u
OUT=$(realpath -m "$1"); mkdir -p "$OUT"
W=$(cd "$(dirname "$0")/../.." && pwd)
BIN=${BIN:-${CARGO_TARGET_DIR:-$W/scripts/try-screen/target}/debug/try-screen}
RT=$(mktemp -d); chmod 700 "$RT"
H=$(mktemp -d)

cat > "$RT/inner.sh" <<EOF
#!/bin/bash
# Inside the bus of its own.
gnome-shell --headless --wayland --no-x11 --virtual-monitor 1920x1080 > "$OUT/compositor.log" 2>&1 &
COMPOSITOR=\$!
for i in \$(seq 100); do [ -S "$RT/wayland-0" ] && break; sleep 0.2; done
if ! [ -S "$RT/wayland-0" ]; then
  echo "gnome-shell gave no socket; mutter instead" >> "$OUT/compositor.log"
  kill \$COMPOSITOR 2>/dev/null
  mutter --headless --wayland --no-x11 --virtual-monitor 1920x1080 >> "$OUT/compositor.log" 2>&1 &
  COMPOSITOR=\$!
  for i in \$(seq 100); do [ -S "$RT/wayland-0" ] && break; sleep 0.2; done
fi
ls -la "$RT" >> "$OUT/compositor.log"
sleep 3
gdbus call --session -d org.freedesktop.portal.Desktop -o /org/freedesktop/portal/desktop \\
  -m org.freedesktop.DBus.Peer.Ping > /dev/null
sleep 4
cd "$OUT"
trial() {
  echo "=== \$1" >> "$OUT/bus.log"
  "$BIN" --report "$OUT/report-\$1.json" --keep "shot-\$1.png" "\${@:2}" > /dev/null 2>&1
}
grant() {
  # As busctl --user call org.freedesktop.impl.portal.PermissionStore ...
  # SetPermission sbssas screenshot true screenshot <id> 1 yes, on this bus.
  gdbus call --session -d org.freedesktop.impl.portal.PermissionStore \\
    -o /org/freedesktop/impl/portal/PermissionStore \\
    -m org.freedesktop.impl.portal.PermissionStore.SetPermission \\
    screenshot true screenshot "\$1" "['yes']" >> "$OUT/bus.log" 2>&1
}
trial plain
grant org.glaukopis.Glaukopis
trial granted-app-id
grant ""
trial granted-empty-id
trial interactive --interactive
kill \$COMPOSITOR 2>/dev/null
wait 2>/dev/null
EOF
chmod +x "$RT/inner.sh"

# Appended to, since the trial's steps mark their place in it too.
: > "$OUT/bus.log"
env -i PATH=/usr/bin:/bin HOME="$H" XDG_RUNTIME_DIR="$RT" \
  XDG_CURRENT_DESKTOP=GNOME XDG_SESSION_TYPE=wayland WAYLAND_DISPLAY=wayland-0 \
  XDG_DATA_DIRS=/usr/local/share:/usr/share LANG=C.UTF-8 G_MESSAGES_DEBUG=all \
  dbus-run-session -- "$RT/inner.sh" >> "$OUT/bus.log" 2>&1

# What the portal took the trial for, from its own log while it was asked,
# after each report.
for report in "$OUT"/report-*.json; do
  [ -f "$report" ] || continue
  name=$(grep -o '"unique_name": "[^"]*"' "$report" | cut -d'"' -f4)
  [ -n "$name" ] || continue
  step=${report##*/report-}; step=${step%.json}
  { echo; echo "The portal's log of $name, while it was asked:"
    awk -v s="=== $step" '$0 == s { on = 1; next } /^=== / { on = 0 } on' "$OUT/bus.log" |
      grep -E "XdpAppInfo.* for $name\$|app id|ermission|Calling Screenshot|access dialog|creenshot" |
      sed 's/^.*xdg-desktop-portal[^:]*: [0-9:.]*: //'
  } >> "${report%.json}.txt"
done
cat "$OUT"/report-*.txt
rm -rf "$RT" "$H"
