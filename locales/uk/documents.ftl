# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Документ, який внести
documents-filter = Документи
documents-filter-all = Усі файли
documents-title-project = Проєкт із документа
documents-reading = Читання { $file }…
documents-no-pandoc = Документи цього виду читає Pandoc, який не встановлено або не вдалося знайти. Де він, можна вказати в налаштуваннях.
documents-unread = Не вдалося прочитати файл.
documents-title = Назва
# What a document made of a file is called when the file has no title.
documents-untitled = Без назви

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

## What the file holds, under the number of each.

documents-parts = { $count ->
    [one] Частина
    [few] Частини
    [many] Частин
   *[other] Частини
}
documents-words = { $count ->
    [one] Слово
    [few] Слова
    [many] Слів
   *[other] Слова
}
documents-notes = { $count ->
    [one] Примітка
    [few] Примітки
    [many] Приміток
   *[other] Примітки
}
documents-figures = { $count ->
    [one] Рисунок
    [few] Рисунки
    [many] Рисунків
   *[other] Рисунка
}
documents-tables = { $count ->
    [one] Таблиця
    [few] Таблиці
    [many] Таблиць
   *[other] Таблиці
}
documents-equations = { $count ->
    [one] Рівняння
    [few] Рівняння
    [many] Рівнянь
   *[other] Рівняння
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = Праці з вашої бібліотеки цитуються { $cited ->
        [1] один раз
        [2] двічі
        [one] { $cited } раз
        [few] { $cited } рази
        [many] { $cited } разів
       *[other] { $cited } разу
    }.
documents-cited-not-in-library = Праці, яких немає у вашій бібліотеці, цитуються { $missing ->
        [1] один раз
        [2] двічі
        [one] { $missing } раз
        [few] { $missing } рази
        [many] { $missing } разів
       *[other] { $missing } разу
    }.
documents-cited-both = Праці з вашої бібліотеки цитуються { $cited ->
        [1] один раз
        [2] двічі
        [one] { $cited } раз
        [few] { $cited } рази
        [many] { $cited } разів
       *[other] { $cited } разу
    }, праці, яких у ній немає, — { $missing ->
        [1] один раз
        [2] двічі
        [one] { $missing } раз
        [few] { $missing } рази
        [many] { $missing } разів
       *[other] { $missing } разу
    }.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] Знайдено { $count } цитування.
    [few] Знайдено { $count } цитування.
    [many] Знайдено { $count } цитувань.
   *[other] Знайдено { $count } цитування.
}
documents-found-made = { $count ->
    [one] Знайдено { $count } цитування, зроблене програмою, що веде бібліографію.
    [few] Знайдено { $count } цитування, усі зроблені програмою, що веде бібліографію.
    [many] Знайдено { $count } цитувань, усі зроблені програмою, що веде бібліографію.
   *[other] Знайдено { $count } цитування, усі зроблені програмою, що веде бібліографію.
}
documents-found-some-made = { $count ->
    [one] Знайдено { $count } цитування, { $made } з них зроблено програмою, що веде бібліографію.
    [few] Знайдено { $count } цитування, { $made } з них зроблено програмою, що веде бібліографію.
    [many] Знайдено { $count } цитувань, { $made } з них зроблено програмою, що веде бібліографію.
   *[other] Знайдено { $count } цитування, { $made } з них зроблено програмою, що веде бібліографію.
}
documents-at-once = Одразу зробити цитуваннями ті, що Zotero зробив із праць, які є у вашій бібліотеці
documents-go-through-project = Переглянути цитування, коли проєкт буде створено

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Варто знати
documents-making = Створення мапи…
documents-make-project = Створити проєкт

## What an element inherits as a document
