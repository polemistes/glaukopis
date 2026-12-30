## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = страницы документа
core-pages-stopped = Страницы больше не верстаются.
core-pages-time = Вёрстка страниц заняла больше времени, чем разрешено, и была остановлена.
core-pages-memory = Вёрстка страниц заняла больше памяти, чем разрешено, и была остановлена.
# $message: why, as the system or the program said it, in English.
core-pages-ended = Не удалось сверстать страницы: { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = Не удалось сверстать страницы: не запустился процесс, который их верстает.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = Не удалось прочитать макет, и используется макет по умолчанию: { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = Не удалось прочитать изменение в оформлении документа, и оно пропущено: { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] { $count } ссылка на страницу в тексте указывает на то, чего нет ни на одной странице. Она набрана как ?.
    [few] { $count } ссылки на страницы в тексте указывают на то, чего нет ни на одной странице. Они набраны как ?.
    [many] { $count } ссылок на страницы в тексте указывают на то, чего нет ни на одной странице. Они набраны как ?.
   *[other] { $count } ссылки на страницы в тексте указывают на то, чего нет ни на одной странице. Они набраны как ?.
}
# Where a PDF was asked for.
core-pages-none = В документе нет страниц.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = Не удалось прочитать профиль печати «{ $name }»: { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = «{ $name }» — не профиль печати.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = Версия профиля печати «{ $name }» — { $version }; это новее, чем может быть в PDF для типографии: не выше 4.2.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Без названия
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] Не удаётся создать PDF/A: букв «{ $letters }» нет ни в одном из имеющихся шрифтов.
   *[other] Не удаётся создать PDF/A: букв «{ $letters }» на странице { $page } нет ни в одном из имеющихся шрифтов.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = Не удаётся создать PDF/A: лицензия шрифта «{ $font }» не позволяет поместить его в файл.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] Не удаётся создать PDF/A: в изображении есть повторяющийся или круговой градиент, а в таком файле его быть не может.
   *[other] Не удаётся создать PDF/A: в изображении на странице { $page } есть повторяющийся или круговой градиент, а в таком файле его быть не может.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = Не удаётся создать PDF/A: плашечный цвет «{ $name }» определён двояко.
core-pages-archive-too-large = Не удаётся создать PDF/A: документ больше, чем может быть такой файл.
core-pages-archive-not-made = Не удалось создать PDF/A из этого документа.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = Файл «{ $name }» слишком велик для профиля печати.
