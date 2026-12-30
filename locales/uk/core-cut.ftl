# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = не вдалося прочитати зображення екрана
# The rectangle marked held nothing of the screen.
core-cut-empty = на екрані нічого не позначено
# The title of the small window that says the screen could not be read.
core-cut-title = Glaukopis: захоплення зображення
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = На цій стільниці зчитати екран не можна{ $desktop ->
        [none] {""}
       *[other] {" "}({ $desktop })
    }. Для цього потрібна її частина порталу знімків екрана (як-от xdg-desktop-portal-gnome, -kde, -wlr або -hyprland) або програма grim на стільниці, яка дозволяє їй зчитувати екран.
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = Не вдалося зчитати екран: Glaukopis запущено не на стільниці.
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = Не вдалося зчитати екран: { $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = Не вдалося зчитати екран. У macOS для Glaukopis має бути дозволено запис екрана: розділ «Приватність і безпека» в системних параметрах.
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = стільниця завершила запит без зображення
