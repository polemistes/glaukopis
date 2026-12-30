## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = сторінки документа
core-pages-stopped = Сторінки більше не створюються.
core-pages-time = Створення сторінок тривало довше, ніж дозволено, і його зупинено.
core-pages-memory = Створення сторінок зайняло більше памʼяті, ніж дозволено, і його зупинено.
# $message: why, as the system or the program said it, in English.
core-pages-ended = Не вдалося створити сторінки: { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = Не вдалося створити сторінки: не вдалося запустити процес, який їх створює.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = Оформлення не вдалося прочитати, і використано типове: { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = Одну зі змін оформлення документа не вдалося прочитати, і її пропущено: { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] { $count } посилання на сторінку в тексті вказує на те, що не стоїть на жодній сторінці. Його набрано як ?.
    [few] { $count } посилання на сторінки в тексті вказують на те, що не стоїть на жодній сторінці. Їх набрано як ?.
    [many] { $count } посилань на сторінки в тексті вказують на те, що не стоїть на жодній сторінці. Їх набрано як ?.
   *[other] { $count } посилання на сторінки в тексті вказують на те, що не стоїть на жодній сторінці. Їх набрано як ?.
}
# Where a PDF was asked for.
core-pages-none = Документ не має сторінок.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = Не вдалося прочитати профіль друку «{ $name }»: { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = «{ $name }» — не профіль друку.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = Профіль друку «{ $name }» має версію { $version }, новішу, ніж дозволено в PDF для друкарні: щонайбільше 4.2.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Без назви
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] Не вдалося створити PDF/A: літер «{ $letters }» немає в жодному з наявних шрифтів.
   *[other] Не вдалося створити PDF/A: літер «{ $letters }» на сторінці { $page } немає в жодному з наявних шрифтів.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = Не вдалося створити PDF/A: ліцензія шрифту «{ $font }» не дозволяє вкладати його у файл.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] Не вдалося створити PDF/A: одне із зображень має градієнт, що повторюється або йде по колу, чого в такому файлі бути не може.
   *[other] Не вдалося створити PDF/A: зображення на сторінці { $page } має градієнт, що повторюється або йде по колу, чого в такому файлі бути не може.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = Не вдалося створити PDF/A: плашкову фарбу «{ $name }» задано двома способами.
core-pages-archive-too-large = Не вдалося створити PDF/A: документ більший, ніж може бути такий файл.
core-pages-archive-not-made = Із цього документа не вдалося створити PDF/A.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = «{ $name }» завеликий, щоб бути профілем друку.
