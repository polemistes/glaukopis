# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = bilden av skärmen kunde inte läsas
# The rectangle marked held nothing of the screen.
core-cut-empty = ingenting av skärmen markerades
# The title of the small window that says the screen could not be read.
core-cut-title = Glaukopis skärmbild
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = Skärmen kan inte läsas på det här skrivbordet{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. Det behövs skrivbordets del av skärmdumpsportalen (som xdg-desktop-portal-gnome, -kde, -wlr eller -hyprland), eller programmet grim, på ett skrivbord som låter grim läsa skärmen.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = Skärmen kan inte läsas: Glaukopis startades inte på ett skrivbord.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = Skärmen kunde inte läsas: { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = Skärmen kunde inte läsas. På macOS måste Glaukopis få tillåtelse till Skärminspelning, under Integritet och säkerhet i Systeminställningar.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = skrivbordet avslutade frågan utan en bild
