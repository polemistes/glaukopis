# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = näytön kuvaa ei voitu lukea
# The rectangle marked held nothing of the screen.
core-cut-empty = näytöstä ei merkitty mitään
# The title of the small window that says the screen could not be read.
core-cut-title = Glaukopiin kuvankaappaus
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = Näyttöä ei voi lukea tällä työpöydällä{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. Siihen tarvitaan työpöydän oma osa kuvankaappausportaalista (kuten xdg-desktop-portal-gnome, -kde, -wlr tai -hyprland) tai ohjelma grim työpöydällä, joka antaa sen lukea näyttöä.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = Näyttöä ei voi lukea: Glaukopista ei käynnistetty työpöydällä.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = Näyttöä ei voitu lukea: { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = Näyttöä ei voitu lukea. macOS:ssä Glaukopiille on sallittava näytön tallennus Järjestelmäasetusten kohdassa Tietosuoja ja suojaus.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = työpöytä päätti pyynnön ilman kuvaa
