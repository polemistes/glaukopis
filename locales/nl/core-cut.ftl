# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = de afbeelding van het scherm kon niet worden gelezen
# The rectangle marked held nothing of the screen.
core-cut-empty = er is niets van het scherm gemarkeerd
# The title of the small window that says the screen could not be read.
core-cut-title = Schermuitsnede van Glaukopis
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = Op deze desktop kan het scherm niet worden gelezen{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. Daarvoor is het deel van de desktop voor de screenshot-portal nodig (zoals xdg-desktop-portal-gnome, -kde, -wlr of -hyprland), of het programma grim, op een desktop die grim het scherm laat lezen.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = Het scherm kan niet worden gelezen: Glaukopis is niet op een desktop gestart.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = Het scherm kon niet worden gelezen: { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = Het scherm kon niet worden gelezen. Op macOS moet Glaukopis toestemming hebben voor Schermopname, onder Privacy en beveiliging in Systeeminstellingen.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = de desktop beëindigde de vraag zonder afbeelding
