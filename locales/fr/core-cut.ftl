# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = l’image de l’écran n’a pas pu être lue
# The rectangle marked held nothing of the screen.
core-cut-empty = rien de l’écran n’a été marqué
# The title of the small window that says the screen could not be read.
core-cut-title = Image de l’écran pour Glaukopis
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = L’écran ne peut pas être lu sur ce bureau{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. Il faut la partie du portail de capture d’écran propre au bureau (comme xdg-desktop-portal-gnome, -kde, -wlr ou -hyprland), ou le programme grim, sur un bureau qui laisse grim lire l’écran.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = L’écran ne peut pas être lu : Glaukopis n’a pas été lancé sur un bureau.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = L’écran n’a pas pu être lu : { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = L’écran n’a pas pu être lu. Sur macOS, Glaukopis doit avoir l’autorisation d’enregistrer l’écran, sous Confidentialité et sécurité dans Réglages Système.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = le bureau a mis fin à la demande sans donner d’image
