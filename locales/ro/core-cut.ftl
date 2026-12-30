# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = imaginea ecranului nu s-a putut citi
# The rectangle marked held nothing of the screen.
core-cut-empty = nu s-a marcat nimic de pe ecran
# The title of the small window that says the screen could not be read.
core-cut-title = Decuparea de pe ecran în Glaukopis
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = Ecranul nu se poate citi pe acest spațiu de lucru{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. Este nevoie de piesa spațiului de lucru pentru portalul de capturi de ecran (precum xdg-desktop-portal-gnome, -kde, -wlr sau -hyprland), sau de programul grim, pe un spațiu de lucru care îl lasă pe grim să citească ecranul.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = Ecranul nu se poate citi: Glaukopis nu a fost pornit într-un spațiu de lucru grafic.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = Ecranul nu s-a putut citi: { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = Ecranul nu s-a putut citi. Pe macOS, lui Glaukopis trebuie să i se permită înregistrarea ecranului, la Intimitate și securitate din Configurări sistem.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = spațiul de lucru a încheiat cererea fără o imagine
