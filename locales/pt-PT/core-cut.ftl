# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = não foi possível ler a imagem do ecrã
# The rectangle marked held nothing of the screen.
core-cut-empty = nada do ecrã foi marcado
# The title of the small window that says the screen could not be read.
core-cut-title = Captura de imagem do Glaukopis
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = Não é possível ler o ecrã neste ambiente de trabalho{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. É precisa a parte dele no portal das capturas de ecrã (como xdg-desktop-portal-gnome, -kde, -wlr ou -hyprland), ou o programa grim, num ambiente de trabalho que o deixe ler o ecrã.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = Não é possível ler o ecrã: o Glaukopis não foi iniciado num ambiente de trabalho.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = Não foi possível ler o ecrã: { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = Não foi possível ler o ecrã. No macOS, é preciso autorizar ao Glaukopis a Gravação de ecrã, em Privacidade e segurança, nas Definições do Sistema.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = o ambiente de trabalho terminou o pedido sem uma imagem
