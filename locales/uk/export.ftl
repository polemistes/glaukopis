# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = документ
export-title = Експорт
export-kind = Вид файлу
export-docx-about = Те, чого просить більшість видавців і журналів
export-odt-about = Для LibreOffice Writer та інших
export-latex-about = Для набору LuaLaTeX або XeLaTeX
export-markdown-about = Простий текст, цитування як ключі
export-html = Вебсторінка
export-html-about = Один файл, щоб читати в браузері
export-epub = Електронна книжка
export-epub-about = EPUB, для читалок і програм, що їх читають; текст набирає читалка
export-biblatex = Зберегти цитування як команди BibLaTeX
export-biblatex-hint = Джерела записуються у файл .bib поруч із документом. Стиль цитування тоді — найближчий у BibLaTeX до вибраного.

## What of the pages goes into a file for Word or Writer, a row for each thing.

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Експортувати як { $kind }
export-run = Експортувати…
export-working = Створення документа…
export-failed = Не вдалося створити документ.
export-stop = Зупинити
export-stopped = Створення зупинено. Файл не записано.
# Under the name of the file that was made: another file made with it.
export-also = разом із { $file }
export-missing = { $count ->
    [one] { $count } цитовану працю не знайдено, і її позначено в тексті.
    [few] { $count } цитовані праці не знайдено, і їх позначено в тексті.
    [many] { $count } цитованих праць не знайдено, і їх позначено в тексті.
   *[other] { $count } цитованої праці не знайдено, і їх позначено в тексті.
}
export-show-in-folder = Показати в теці
export-open-failed = Не вдалося відкрити файл
export-folder-failed = Не вдалося відкрити теку
export-another = Експортувати ще
