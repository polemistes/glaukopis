# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = nie udało się odczytać obrazu ekranu
# The rectangle marked held nothing of the screen.
core-cut-empty = nie zaznaczono żadnej części ekranu
# The title of the small window that says the screen could not be read.
core-cut-title = Glaukopis: wycinek ekranu
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = Na tym pulpicie nie da się odczytać ekranu{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. Potrzebna jest należąca do pulpitu część portalu zrzutów ekranu (jak xdg-desktop-portal-gnome, -kde, -wlr lub -hyprland) albo program grim, na pulpicie, który pozwala mu odczytać ekran.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = Nie da się odczytać ekranu: Glaukopis nie został uruchomiony na pulpicie.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = Nie udało się odczytać ekranu: { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = Nie udało się odczytać ekranu. W systemie macOS trzeba zezwolić programowi Glaukopis na nagrywanie ekranu, w Ustawieniach systemowych, w części Prywatność i ochrona › Nagrywanie ekranu.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = pulpit zakończył pytanie, nie dając obrazu
