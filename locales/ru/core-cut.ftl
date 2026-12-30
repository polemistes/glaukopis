# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = не удалось прочитать изображение экрана
# The rectangle marked held nothing of the screen.
core-cut-empty = на экране ничего не отмечено
# The title of the small window that says the screen could not be read.
core-cut-title = Glaukopis: снимок экрана
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = В этой среде рабочего стола прочитать экран нельзя{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. Нужна её часть портала снимков экрана (например, xdg-desktop-portal-gnome, -kde, -wlr или -hyprland) либо программа grim — в среде, которая позволяет grim читать экран.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = Прочитать экран нельзя: Glaukopis запущен вне графической среды.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = Не удалось прочитать экран: { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = Не удалось прочитать экран. В macOS для Glaukopis нужно разрешить «Запись экрана» в разделе «Конфиденциальность и безопасность» Системных настроек.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = среда рабочего стола завершила запрос, не дав изображения
