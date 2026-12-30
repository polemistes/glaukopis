# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = biletet av skjermen kunne ikkje lesast
# The rectangle marked held nothing of the screen.
core-cut-empty = ingenting av skjermen vart merkt
# The title of the small window that says the screen could not be read.
core-cut-title = Glaukopis biletfangst
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = Skjermen kan ikkje lesast på dette skrivebordet{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. Det trengst den delen av skjermbiletportalen som høyrer til skrivebordet (som xdg-desktop-portal-gnome, -kde, -wlr eller -hyprland), eller programmet grim, på eit skrivebord som lèt grim lese skjermen.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = Skjermen kan ikkje lesast: Glaukopis vart ikkje starta på eit skrivebord.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = Skjermen kunne ikkje lesast: { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = Skjermen kunne ikkje lesast. På macOS må Glaukopis få lov til skjermopptak, under Personvern og sikkerhet i Systeminnstillinger.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = skrivebordet avslutta førespurnaden utan å gi noko bilete
