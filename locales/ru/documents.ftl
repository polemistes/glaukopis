# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Документ для загрузки
documents-filter = Документы
documents-filter-all = Все файлы
documents-title-project = Проект из документа
documents-reading = Чтение { $file }…
documents-no-pandoc = Документы этого вида читает Pandoc, а он не установлен или не найден. Где он, можно указать в настройках.
documents-unread = Не удалось прочитать файл.
documents-title = Название
# What a document made of a file is called when the file has no title.
documents-untitled = Без названия

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

## What the file holds, under the number of each.

documents-parts = { $count ->
    [one] Часть
    [few] Части
    [many] Частей
   *[other] Части
}
documents-words = { $count ->
    [one] Слово
    [few] Слова
    [many] Слов
   *[other] Слова
}
documents-notes = { $count ->
    [one] Сноска
    [few] Сноски
    [many] Сносок
   *[other] Сноски
}
documents-figures = { $count ->
    [one] Рисунок
    [few] Рисунка
    [many] Рисунков
   *[other] Рисунка
}
documents-tables = { $count ->
    [one] Таблица
    [few] Таблицы
    [many] Таблиц
   *[other] Таблицы
}
documents-equations = { $count ->
    [one] Уравнение
    [few] Уравнения
    [many] Уравнений
   *[other] Уравнения
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = На работы из вашей библиотеки ссылаются { $cited ->
        [1] один раз
        [2] дважды
        [one] { $cited } раз
        [few] { $cited } раза
        [many] { $cited } раз
       *[other] { $cited } раза
    }.
documents-cited-not-in-library = На работы, которых нет в вашей библиотеке, ссылаются { $missing ->
        [1] один раз
        [2] дважды
        [one] { $missing } раз
        [few] { $missing } раза
        [many] { $missing } раз
       *[other] { $missing } раза
    }.
documents-cited-both = На работы из вашей библиотеки ссылаются { $cited ->
        [1] один раз
        [2] дважды
        [one] { $cited } раз
        [few] { $cited } раза
        [many] { $cited } раз
       *[other] { $cited } раза
    }, на работы, которых в ней нет, — { $missing ->
        [1] один раз
        [2] дважды
        [one] { $missing } раз
        [few] { $missing } раза
        [many] { $missing } раз
       *[other] { $missing } раза
    }.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] Найдена { $count } ссылка.
    [few] Найдены { $count } ссылки.
    [many] Найдено { $count } ссылок.
   *[other] Найдены { $count } ссылки.
}
documents-found-made = { $count ->
    [one] Найдена { $count } ссылка, сделанная программой, которая ведёт источники.
    [few] Найдены { $count } ссылки, все сделаны программой, которая ведёт источники.
    [many] Найдено { $count } ссылок, все сделаны программой, которая ведёт источники.
   *[other] Найдены { $count } ссылки, все сделаны программой, которая ведёт источники.
}
documents-found-some-made = { $count ->
    [one] Найдена { $count } ссылка, { $made } из них — от программы, которая ведёт источники.
    [few] Найдены { $count } ссылки, { $made } из них — от программы, которая ведёт источники.
    [many] Найдено { $count } ссылок, { $made } из них — от программы, которая ведёт источники.
   *[other] Найдены { $count } ссылки, { $made } из них — от программы, которая ведёт источники.
}
documents-at-once = Сразу сделать ссылками те, что сделаны Zotero на работы из вашей библиотеки
documents-go-through-project = Разобрать ссылки, когда проект будет создан

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Стоит знать
documents-making = Создание карты…
documents-make-project = Создать проект

## What an element inherits as a document
