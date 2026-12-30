# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = документ
export-title = Экспорт
export-kind = Вид файла
export-docx-about = То, что просят большинство издательств и журналов
export-odt-about = Для LibreOffice Writer и других
export-latex-about = Для набора в LuaLaTeX или XeLaTeX
export-markdown-about = Простой текст, ссылки — ключами
export-html = Веб-страница
export-html-about = Один файл, для чтения в браузере
export-epub = Электронная книга
export-epub-about = EPUB, для читалок и приложений для чтения; текст набирает читалка
export-biblatex = Оставить ссылки командами BibLaTeX
export-biblatex-hint = Источники записываются в файл .bib рядом с документом. Стилем цитирования тогда служит ближайший к выбранному стиль BibLaTeX.

## What of the pages goes into a file for Word or Writer, a row for each thing.

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Экспортировать как { $kind }
export-run = Экспортировать…
export-working = Создание документа…
export-failed = Не удалось создать документ.
export-stop = Остановить
export-stopped = Создание остановлено. Файл не записан.
# Under the name of the file that was made: another file made with it.
export-also = вместе с { $file }
export-missing = { $count ->
    [one] { $count } цитируемая работа не найдена и отмечена в тексте.
    [few] { $count } цитируемые работы не найдены и отмечены в тексте.
    [many] { $count } цитируемых работ не найдены и отмечены в тексте.
   *[other] { $count } цитируемые работы не найдены и отмечены в тексте.
}
export-show-in-folder = Показать в папке
export-open-failed = Не удалось открыть файл
export-folder-failed = Не удалось открыть папку
export-another = Экспортировать ещё
