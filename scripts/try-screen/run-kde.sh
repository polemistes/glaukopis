#!/bin/bash
# The trial on KDE's Wayland, off-screen: kwin_wayland --virtual on a bus of
# its own (dbus-run-session), with the portal and KDE's piece of it started
# inside, and nothing of the session it is started from. Every folder of the
# environment is under .try-run/ of the checkout.
#
#   scripts/try-screen/run-kde.sh <name> <none|desktop|restricted> [more arguments of the trial]
#
# desktop: a desktop file of org.glaukopis.Glaukopis in the environment's
# XDG_DATA_HOME; restricted: the same with X-KDE-DBUS-Restricted-Interfaces.
# GRANT: the id to which screenshots are allowed in the permission store
# before the trial (set and empty: the empty id).
# EXTRA: a command run in the environment before the trial (extra.log).
# QT_LOGGING_RULES: passed to KDE's programs, for their own words.
# UNIT: run inside a systemd scope of this name (the portal may take the
# program's id from its unit). BIN: the trial (built by cargo build).
set -u
W=$(cd "$(dirname "$0")/../.." && pwd)
BIN=${BIN:-${CARGO_TARGET_DIR:-$W/scripts/try-screen/target}/debug/try-screen}
NAME=$1; DESKTOP=$2; shift 2
RUN=$W/.try-run/$NAME
# The runtime folder holds the compositor's socket, whose path may be no
# longer than 107 bytes: a short one at the root of the checkout.
RT=$W/.rt/$NAME
rm -rf "$RUN" "$RT"; mkdir -p "$RUN"/{home,config,data/applications,cache,state} "$RT"; chmod 700 "$RT"
case "$DESKTOP" in
  desktop|restricted)
    {
      echo "[Desktop Entry]"
      echo "Type=Application"
      echo "Name=Glaukopis"
      echo "Exec=$BIN"
      [ "$DESKTOP" = restricted ] && echo "X-KDE-DBUS-Restricted-Interfaces=org.kde.KWin.ScreenShot2"
    } > "$RUN/data/applications/org.glaukopis.Glaukopis.desktop" ;;
esac

cat > "$RUN/inner.sh" <<EOF
#!/bin/bash
# Inside the bus of its own.
echo "bus: \$DBUS_SESSION_BUS_ADDRESS"
kwin_wayland --virtual --width 1920 --height 1080 --socket w0 > "$RUN/kwin.log" 2>&1 &
KWIN=\$!
for i in \$(seq 50); do [ -S "$RT/w0" ] && break; sleep 0.2; done
sleep 2
# The portal is started by the bus as it is asked for, and KDE's piece of
# it by the portal; what they say goes to the bus's log.
gdbus call --session -d org.freedesktop.portal.Desktop -o /org/freedesktop/portal/desktop \\
  -m org.freedesktop.DBus.Peer.Ping > /dev/null
sleep 4
if [ -n "${GRANT+set}" ]; then
  # Screenshots allowed beforehand to the id given, as GNOME keeps the answer.
  gdbus call --session -d org.freedesktop.impl.portal.PermissionStore \\
    -o /org/freedesktop/impl/portal/PermissionStore \\
    -m org.freedesktop.impl.portal.PermissionStore.SetPermission \\
    screenshot true screenshot "${GRANT:-}" "['yes']"
fi
${EXTRA:+( $EXTRA ) > "$RUN/extra.log" 2>&1}
cd "$RUN"
"$BIN" --report "$RUN/report.json" --keep shot.png $* > "$RUN/out.txt" 2> "$RUN/err.txt"
echo "trial exit \$?"
kill \$KWIN 2>/dev/null
wait 2>/dev/null
EOF
chmod +x "$RUN/inner.sh"

E=(env -i PATH=/usr/bin:/bin HOME="$RUN/home" XDG_RUNTIME_DIR="$RT"
  XDG_CONFIG_HOME="$RUN/config" XDG_DATA_HOME="$RUN/data" XDG_CACHE_HOME="$RUN/cache"
  XDG_STATE_HOME="$RUN/state" XDG_DATA_DIRS=/usr/local/share:/usr/share XDG_CONFIG_DIRS=/etc/xdg
  XDG_CURRENT_DESKTOP=KDE XDG_SESSION_TYPE=wayland WAYLAND_DISPLAY=w0
  QT_QPA_PLATFORM=wayland LANG=C.UTF-8 G_MESSAGES_DEBUG=all QT_LOGGING_RULES="${QT_LOGGING_RULES:-}"
  QT_FORCE_STDERR_LOGGING=1)
if [ -n "${UNIT:-}" ]; then
  systemd-run --user --scope -q --unit="$UNIT" -p MemoryMax=3G -- "${E[@]}" dbus-run-session -- "$RUN/inner.sh" > "$RUN/bus.log" 2>&1
else
  "${E[@]}" dbus-run-session -- "$RUN/inner.sh" > "$RUN/bus.log" 2>&1
fi
# Whatever of the environment outlived its bus is ended, by its PID.
for e in /proc/[0-9]*/environ; do
  if { tr '\0' '\n' < "$e"; } 2>/dev/null | grep -qx "XDG_RUNTIME_DIR=$RT"; then
    pid=${e#/proc/}; pid=${pid%/environ}
    echo "left over: $pid $(tr '\0' ' ' < /proc/$pid/cmdline)"; kill "$pid"
  fi
done
# What the portal took the trial for, from its own log.
name=$(grep -o '"unique_name": "[^"]*"' "$RUN/report.json" | cut -d'"' -f4)
if [ -n "$name" ]; then
  { echo; echo "The portal's log of $name:"
    grep -E "XdpAppInfo.* for $name\$|permission|Calling Screenshot|access dialog" "$RUN/bus.log" | sed 's/^.*xdg-desktop-portal[^:]*: [0-9:.]*: //'
  } >> "$RUN/report.txt"
fi
sed -i "s|$W|<worktree>|g" "$RUN/report.json" "$RUN/report.txt" 2>/dev/null
cat "$RUN/report.txt"
rm -rf "$RT"
