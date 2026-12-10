# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = the picture of the screen could not be read
# The rectangle marked held nothing of the screen.
core-cut-empty = nothing of the screen was marked
# The title of the small window that says the screen could not be read.
core-cut-title = Glaukopis image grab
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = The screen cannot be read on this desktop{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. It needs the desktop's piece of the screenshot portal (as xdg-desktop-portal-gnome, -kde, -wlr or -hyprland), or the program grim, on a desktop that lets grim read the screen.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = The screen cannot be read: Glaukopis was not started on a desktop.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = The screen could not be read: { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = The screen could not be read. On macOS, Glaukopis must be allowed Screen Recording, under Privacy & Security in System Settings.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = the desktop ended the asking without a picture
