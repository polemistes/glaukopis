# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = l'immagine dello schermo non si è potuta leggere
# The rectangle marked held nothing of the screen.
core-cut-empty = non è stato segnato nulla dello schermo
# The title of the small window that says the screen could not be read.
core-cut-title = Cattura immagine di Glaukopis
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = Lo schermo non si può leggere su questo desktop{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. Serve la parte del portale per le schermate propria del desktop (come xdg-desktop-portal-gnome, -kde, -wlr o -hyprland), o il programma grim, su un desktop che lascia a grim leggere lo schermo.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = Lo schermo non si può leggere: Glaukopis non è stato avviato su un desktop.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = Lo schermo non si è potuto leggere: { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = Lo schermo non si è potuto leggere. Su macOS a Glaukopis va permessa la Registrazione schermo, in Privacy e sicurezza nelle Impostazioni di Sistema.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = il desktop ha chiuso la richiesta senza un'immagine
