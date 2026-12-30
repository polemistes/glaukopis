# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = das Bild des Bildschirms konnte nicht gelesen werden
# The rectangle marked held nothing of the screen.
core-cut-empty = nichts vom Bildschirm wurde markiert
# The title of the small window that says the screen could not be read.
core-cut-title = Glaukopis-Bildschirmausschnitt
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = Der Bildschirm kann auf diesem Desktop{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    } nicht gelesen werden. Dafür braucht es das Stück des Desktops für das Screenshot-Portal (wie xdg-desktop-portal-gnome, -kde, -wlr oder -hyprland) oder das Programm grim, auf einem Desktop, der grim den Bildschirm lesen lässt.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = Der Bildschirm kann nicht gelesen werden: Glaukopis wurde nicht auf einem Desktop gestartet.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = Der Bildschirm konnte nicht gelesen werden: { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = Der Bildschirm konnte nicht gelesen werden. Unter macOS muss Glaukopis die Bildschirmaufnahme erlaubt sein, unter „Datenschutz & Sicherheit“ in den Systemeinstellungen.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = der Desktop hat die Anfrage beendet, ohne ein Bild zu liefern
