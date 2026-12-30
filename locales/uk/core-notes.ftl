# What the core says of notes brought into Snippets from other programs, in English.
# See locales/README.md.

## Looking at what is to be read.

# $name is the folder or the file chosen.
core-notes-nothing-found = У «{ $name }» немає нотаток, які читає Glaukopis: ні файлів Markdown чи тексту (.md, .markdown, .txt), ні експорту Evernote (.enex), ні нотаток Google Keep (.json), ні розділів OneNote (.one).
# $message says why Pandoc cannot be used.
core-notes-without-pandoc = Нотатки, написані в Markdown, читає Pandoc, і зараз їх прочитати не можна: { $message }
core-notes-evernote-links = Експорт Evernote не каже, до якої нотатки веде гіперпосилання: слова таких гіперпосилань збережено, а звʼязки між нотатками — ні.
# $count is how many pages hold handwriting or drawings.
core-notes-onenote-ink = { $count ->
    [one] { $count } сторінка містить рукописний текст або малюнки, які не читаються.
    [few] { $count } сторінки містять рукописний текст або малюнки, які не читаються.
    [many] { $count } сторінок містять рукописний текст або малюнки, які не читаються.
   *[other] { $count } сторінки містять рукописний текст або малюнки, які не читаються.
}

## Reading.

core-notes-stopped = Читання нотаток зупинено.
# $name is the note's name, or its file; $message says what went wrong.
core-notes-unreadable = Не вдалося прочитати нотатку «{ $name }»: { $message }
# $note is the note's name; $name the picture or file; $why one of the reasons below, or another.
core-notes-picture-left-out = У нотатці «{ $note }» пропущено «{ $name }»: { $why }.
core-notes-file-unreadable = файл не вдалося прочитати
core-notes-picture-outside = він лежить поза текою, яку читають, а беруться лише файли із цієї теки й нижче
core-notes-picture-not-found = його не знайдено в тому, що читається
core-notes-too-large = «{ $file }» більший, ніж читає Glaukopis, і його пропущено.
core-notes-evernote-unreadable = «{ $file }» не вдалося прочитати як експорт Evernote: { $message }
# $file is a file of OneNote, or a page of one; $message says what went wrong.
core-notes-onenote-unreadable = «{ $file }» не вдалося прочитати як файл OneNote: { $message }
core-notes-onenote-broke = «{ $file }» не вдалося прочитати як файл OneNote: читання обірвалося.
core-notes-onenote-not-started = Файли OneNote не вдалося прочитати, бо не вдалося запустити процес, у якому їх читати: { $message }
# $why is one of the two reasons below, or another.
core-notes-onenote-given-up = Читання файлів OneNote припинено: { $why }
core-notes-onenote-time = воно тривало задовго
core-notes-onenote-memory = воно зайняло більше памʼяті, ніж дозволено
core-notes-onenote-not-stored = OneNote не зберіг цього у файлі
core-notes-encrypted = { $count ->
    [one] { $count } нотатка містить текст, який Evernote тримає зашифрованим. Цей текст пропущено.
    [few] { $count } нотатки містять текст, який Evernote тримає зашифрованим. Цей текст пропущено.
    [many] { $count } нотаток містять текст, який Evernote тримає зашифрованим. Цей текст пропущено.
   *[other] { $count } нотатки містять текст, який Evernote тримає зашифрованим. Цей текст пропущено.
}
