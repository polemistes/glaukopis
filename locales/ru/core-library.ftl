# What the core says of the library of references, in English.
# See locales/README.md.

## The authors of a reference, as the lists show them.

core-library-two-names = { $first } и { $second }
core-library-three-names = { $first }, { $second } и { $third }
core-library-et-al = { $first } и др.
# The names of the editors, where a work has editors and no authors.
core-library-edited = { $count ->
    [one] { $names } (ред.)
    [few] { $names } (ред.)
    [many] { $names } (ред.)
   *[other] { $names } (ред.)
}

## Reading the library, and a reference as it is typed.

# A fault in the file of the library, and the line it is on.
core-library-line = строка { $line }: { $message }
core-library-line-sentence = Строка { $line }: { $message }.
core-library-key-changed = ключ «{ $from }» изменён на «{ $to }»
core-library-no-entry = Здесь нет записи. Запись начинается с @ и типа, например @book{"{"}key, …{"}"}.
core-library-many-entries = { $count ->
    [one] Здесь { $count } запись, а ожидается одна.
    [few] Здесь { $count } записи, а ожидается одна.
    [many] Здесь { $count } записей, а ожидается одна.
   *[other] Здесь { $count } записи, а ожидается одна.
}

## Changing a reference.

core-library-bad-key = «{ $key }» не годится как ключ цитирования.
core-library-key-letters = В ключе цитирования могут быть только буквы, цифры и знаки - _ : . Попробуйте «{ $key }».
core-library-key-taken = Ключ цитирования «{ $key }» уже занят.
core-library-no-type = У источника нет типа публикации.
core-library-not-a-type = «{ $kind }» — не тип публикации.
core-library-merge-itself = Запись нельзя объединить с ней самой.

## What was not found, shown after "not found: ".

core-library-the-reference = источник
core-library-the-stored-file = сохранённый файл { $path }
core-library-the-file = файл { $path }
core-library-file-is-program = «{ $name }» — программа или сценарий. Glaukopis не запускает программ, и файл не открывается.
core-library-the-collection = коллекция
core-library-the-collection-to-put-in = коллекция, в которую положить
core-library-the-collection-to-move-to = коллекция, в которую перенести

## Collections.

core-library-collection-needs-name = Коллекции нужно название.
core-library-collection-exists = Коллекция с названием «{ $name }» здесь уже есть.
core-library-collection-in-itself = Коллекцию нельзя поместить внутрь неё самой.

## The files of references.

core-library-not-in-library = «{ $path }» — не путь среди файлов
core-library-not-a-file = { $path } — не файл

## The files of the library and their folders.

core-library-the-file-of-library = файл
core-library-the-folder = папка
core-library-needs-name = Нужно название.
core-library-name-too-long = Это название слишком длинное.
core-library-folder-in-itself = Папку нельзя поместить в неё саму.
# Why a file was not given to the reference chosen for it, when files are gone through.
core-library-assign-file-gone = Один файл не отнесён к своему источнику: его больше нет среди ваших файлов.
core-library-assign-reference-gone = Файл «{ $name }» не отнесён к своему источнику: этого источника у вас больше нет.
core-library-assign-stored-gone = Файл «{ $name }» не отнесён к своему источнику: его больше нет там, где он хранился, { $path }.
# The library file has bytes that are not UTF-8, as an editor that saves in Latin-1 writes them; $aside is the name of the copy kept in the same folder.
core-library-not-utf8 = В { $path } есть буквы не в UTF-8, какие записывает редактор, сохраняющий в другой кодировке. Они читаются как � и так и будут записаны; прежний файл сохранён как { $aside } в той же папке.

# One place for files (ADR 0070).
# A file of a kind that has no thumbnail, or one that could not be read for it; the interface shows the kind's icon instead.
core-library-no-small = для файлов этого типа эскизов нет
# An image of the old store of pictures whose file was not there when it was taken into the library.
core-library-picture-missing = Изображение «{ $name }» не добавлено к файлам: его файла нет.
# An image of the old store of pictures whose file does not hold what its name says.
core-library-picture-not-itself = Изображение «{ $name }» не добавлено к файлам: в его файле не то изображение, что было.
# Bookmarks in a file (sources in tabs, 2026-10-29).
core-library-too-many-bookmarks = В файле может быть не больше { $most } закладок.
core-library-bookmark-no-place = Закладка должна быть на какой-либо странице файла.
