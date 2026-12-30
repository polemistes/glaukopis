# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = no se pudo leer la imagen de la pantalla
# The rectangle marked held nothing of the screen.
core-cut-empty = no se marcó nada de la pantalla
# The title of the small window that says the screen could not be read.
core-cut-title = Captura de imagen de Glaukopis
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = La pantalla no se puede leer en este escritorio{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. Hace falta la pieza del escritorio para el portal de capturas (como xdg-desktop-portal-gnome, -kde, -wlr o -hyprland), o el programa grim, en un escritorio que deje a grim leer la pantalla.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = La pantalla no se puede leer: Glaukopis no se inició en un escritorio.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = No se pudo leer la pantalla: { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = No se pudo leer la pantalla. En macOS hay que permitir a Glaukopis la Grabación de pantalla, en Privacidad y seguridad de los Ajustes del Sistema.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = el escritorio terminó la petición sin dar una imagen
