# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = bildet av skjermen kunne ikke leses
# The rectangle marked held nothing of the screen.
core-cut-empty = ingenting av skjermen ble merket
# The title of the small window that says the screen could not be read.
core-cut-title = Glaukopis bildefangst
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = Skjermen kan ikke leses på dette skrivebordet{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. Det trengs skrivebordets del av skjermbildeportalen (som xdg-desktop-portal-gnome, -kde, -wlr eller -hyprland), eller programmet grim, på et skrivebord som lar grim lese skjermen.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = Skjermen kan ikke leses: Glaukopis ble ikke startet på et skrivebord.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = Skjermen kunne ikke leses: { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = Skjermen kunne ikke leses. På macOS må Glaukopis få lov til skjermopptak, under Personvern og sikkerhet i Systeminnstillinger.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = skrivebordet avsluttet forespørselen uten å gi noe bilde
