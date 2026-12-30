# What the core says of the library of references, in English.
# See locales/README.md.

## The authors of a reference, as the lists show them.

core-library-two-names = { $first } і { $second }
core-library-three-names = { $first }, { $second } і { $third }
core-library-et-al = { $first } та ін.
# The names of the editors, where a work has editors and no authors.
core-library-edited = { $count ->
    [one] { $names } (ред.)
    [few] { $names } (ред.)
    [many] { $names } (ред.)
   *[other] { $names } (ред.)
}

## Reading the library, and a reference as it is typed.

# A fault in the file of the library, and the line it is on.
core-library-line = рядок { $line }: { $message }
core-library-line-sentence = Рядок { $line }: { $message }.
core-library-key-changed = ключ «{ $from }» змінено на «{ $to }»
core-library-no-entry = Тут немає запису. Запис починається з @ і свого типу, як-от @book{"{"}ключ, …{"}"}.
core-library-many-entries = { $count ->
    [one] Тут { $count } запис; очікується один.
    [few] Тут { $count } записи; очікується один.
    [many] Тут { $count } записів; очікується один.
   *[other] Тут { $count } запису; очікується один.
}

## Changing a reference.

core-library-bad-key = «{ $key }» не може бути ключем цитування.
core-library-key-letters = Ключ цитування може містити лише літери, цифри та - _ : . Спробуйте «{ $key }».
core-library-key-taken = Ключ цитування «{ $key }» уже використовується.
core-library-no-type = Джерело не має типу публікації.
core-library-not-a-type = «{ $kind }» — не тип публікації.
core-library-merge-itself = Запис не можна обʼєднати із самим собою.

## What was not found, shown after "not found: ".

core-library-the-reference = джерело
core-library-the-stored-file = збережений файл { $path }
core-library-the-file = файл { $path }
core-library-file-is-program = «{ $name }» — програма або скрипт. Glaukopis не запускає програм, тому цей файл не відкривається.
core-library-the-collection = колекція
core-library-the-collection-to-put-in = колекція, куди його покласти
core-library-the-collection-to-move-to = колекція, куди його перемістити

## Collections.

core-library-collection-needs-name = Колекції потрібна назва.
core-library-collection-exists = Тут уже є колекція з назвою «{ $name }».
core-library-collection-in-itself = Колекцію не можна вкласти в саму себе.

## The files of references.

core-library-not-in-library = «{ $path }» — не шлях серед файлів
core-library-not-a-file = { $path } — не файл

## The files of the library and their folders.

core-library-the-file-of-library = файл
core-library-the-folder = тека
core-library-needs-name = Потрібна назва.
core-library-name-too-long = Ця назва задовга.
core-library-folder-in-itself = Теку не можна вкласти в саму себе.
# Why a file was not given to the reference chosen for it, when files are gone through.
core-library-assign-file-gone = Один файл не додано до його джерела: серед ваших файлів його вже немає.
core-library-assign-reference-gone = Файл «{ $name }» не додано до його джерела: цього джерела у вас уже немає.
core-library-assign-stored-gone = Файл «{ $name }» не додано до його джерела: його вже немає там, де він зберігався, { $path }.
# The library file has bytes that are not UTF-8, as an editor that saves in Latin-1 writes them; $aside is the name of the copy kept in the same folder.
core-library-not-utf8 = { $path } має літери не в UTF-8, як їх записує редактор, що зберігає в іншому кодуванні. Вони читаються як � і так і будуть записані; файл, яким він був, збережено як { $aside } в тій самій теці.

# One place for files (ADR 0070).
# A file of a kind that has no thumbnail, or one that could not be read for it; the interface shows the kind's icon instead.
core-library-no-small = файл цього типу не показується мініатюрою
# An image of the old store of pictures whose file was not there when it was taken into the library.
core-library-picture-missing = «{ $name }» не додано до файлів: його файл відсутній.
# An image of the old store of pictures whose file does not hold what its name says.
core-library-picture-not-itself = «{ $name }» не додано до файлів: його файл уже не те зображення, яким був.
# Bookmarks in a file (sources in tabs, 2026-10-29).
core-library-too-many-bookmarks = { $most ->
    [one] Файл зберігає щонайбільше { $most } закладку.
    [few] Файл зберігає щонайбільше { $most } закладки.
    [many] Файл зберігає щонайбільше { $most } закладок.
   *[other] Файл зберігає щонайбільше { $most } закладки.
}
core-library-bookmark-no-place = Закладка має бути на сторінці файлу.
