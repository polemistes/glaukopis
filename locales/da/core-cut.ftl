# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = billedet af skærmen kunne ikke læses
# The rectangle marked held nothing of the screen.
core-cut-empty = intet af skærmen blev markeret
# The title of the small window that says the screen could not be read.
core-cut-title = Glaukopis-skærmklip
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = Skærmen kan ikke læses på dette skrivebord{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. Det kræver skrivebordets del af skærmbilledportalen (som xdg-desktop-portal-gnome, -kde, -wlr eller -hyprland) eller programmet grim, på et skrivebord, der lader grim læse skærmen.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = Skærmen kan ikke læses: Glaukopis blev ikke startet på et skrivebord.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = Skærmen kunne ikke læses: { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = Skærmen kunne ikke læses. På macOS skal Glaukopis have tilladelse til Skærmoptagelse under Anonymitet og sikkerhed i Systemindstillinger.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = skrivebordet afsluttede forespørgslen uden et billede
