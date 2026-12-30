# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = obrázek obrazovky nelze přečíst
# The rectangle marked held nothing of the screen.
core-cut-empty = nebylo označeno nic z obrazovky
# The title of the small window that says the screen could not be read.
core-cut-title = Výřez obrazovky Glaukopis
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = Na této pracovní ploše nelze číst obrazovku{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. Potřebuje k tomu součást portálu pro snímky obrazovky od této plochy (například xdg-desktop-portal-gnome, -kde, -wlr nebo -hyprland), nebo program grim na ploše, která mu dovoluje obrazovku číst.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = Obrazovku nelze číst: Glaukopis nebyla spuštěna na pracovní ploše.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = Obrazovku nelze přečíst: { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = Obrazovku nelze přečíst. Na macOS musí mít Glaukopis povoleno Nahrávání obrazovky, v Nastavení systému v části Soukromí a zabezpečení.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = pracovní plocha dotaz ukončila bez obrázku
