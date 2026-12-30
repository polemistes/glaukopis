# What the core says of notes brought into Snippets from other programs, in English.
# See locales/README.md.

## Looking at what is to be read.

# $name is the folder or the file chosen.
core-notes-nothing-found = В «{ $name }» нет заметок, которые читает Glaukopis: ни файлов Markdown или текста (.md, .markdown, .txt), ни экспорта Evernote (.enex), ни заметок Google Keep (.json), ни раздела OneNote (.one).
# $message says why Pandoc cannot be used.
core-notes-without-pandoc = Заметки, написанные в Markdown, читает Pandoc, и сейчас прочитать их нельзя: { $message }
core-notes-evernote-links = Экспорт Evernote не говорит, на какую заметку ведёт гиперссылка: слова таких гиперссылок сохранены, а связи между заметками — нет.
# $count is how many pages hold handwriting or drawings.
core-notes-onenote-ink = { $count ->
    [one] На { $count } странице есть рукописный текст или рисунки, которые не читаются.
    [few] На { $count } страницах есть рукописный текст или рисунки, которые не читаются.
    [many] На { $count } страницах есть рукописный текст или рисунки, которые не читаются.
   *[other] На { $count } страницы есть рукописный текст или рисунки, которые не читаются.
}

## Reading.

core-notes-stopped = Чтение заметок остановлено.
# $name is the note's name, or its file; $message says what went wrong.
core-notes-unreadable = Не удалось прочитать заметку «{ $name }»: { $message }
# $note is the note's name; $name the picture or file; $why one of the reasons below, or another.
core-notes-picture-left-out = В заметке «{ $note }» пропущено «{ $name }»: { $why }.
core-notes-file-unreadable = не удалось прочитать файл
core-notes-picture-outside = это лежит вне читаемой папки, а берутся только файлы из неё и вложенных в неё
core-notes-picture-not-found = этого нет в том, что читается
core-notes-too-large = Файл «{ $file }» больше, чем читает Glaukopis, и пропущен.
core-notes-evernote-unreadable = Не удалось прочитать «{ $file }» как экспорт Evernote: { $message }
# $file is a file of OneNote, or a page of one; $message says what went wrong.
core-notes-onenote-unreadable = Не удалось прочитать «{ $file }» как файл OneNote: { $message }
core-notes-onenote-broke = Не удалось прочитать «{ $file }» как файл OneNote: чтение прервалось.
core-notes-onenote-not-started = Не удалось прочитать файлы OneNote: не запустился процесс, в котором они читаются: { $message }
# $why is one of the two reasons below, or another.
core-notes-onenote-given-up = Чтение файлов OneNote прекращено: { $why }
core-notes-onenote-time = оно заняло слишком много времени
core-notes-onenote-memory = оно заняло больше памяти, чем разрешено
core-notes-onenote-not-stored = OneNote не сохранил это в файле
core-notes-encrypted = { $count ->
    [one] В { $count } заметке есть текст, который Evernote хранит зашифрованным. Этот текст пропущен.
    [few] В { $count } заметках есть текст, который Evernote хранит зашифрованным. Этот текст пропущен.
    [many] В { $count } заметках есть текст, который Evernote хранит зашифрованным. Этот текст пропущен.
   *[other] В { $count } заметки есть текст, который Evernote хранит зашифрованным. Этот текст пропущен.
}
