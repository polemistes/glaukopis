# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Файл для загрузки
documents-filter = Текстовые файлы
documents-filter-all = Все файлы
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = Импорт в элемент «{ $name }»
documents-title-element = Импорт в этот элемент
documents-title-project = Импорт документа
documents-reading = Чтение { $file }…
documents-no-pandoc = Файлы этого рода читает Pandoc, а он не установлен или не найден. Где он, можно указать в настройках.
documents-unread = Не удалось прочитать файл.
documents-title = Название
# What a document made of a file is called when the file has no title.
documents-untitled = Без названия

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Тип документа
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Заголовок { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = Убрать номера ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = без названия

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
    [one] Изображение
    [few] Изображения
    [many] Изображений
   *[other] Изображения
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

documents-cited-in-library = На работы из ваших источников ссылаются { $cited ->
        [1] один раз
        [2] дважды
        [one] { $cited } раз
        [few] { $cited } раза
        [many] { $cited } раз
       *[other] { $cited } раза
    }.
documents-cited-not-in-library = На работы, которых нет среди ваших источников, ссылаются { $missing ->
        [1] один раз
        [2] дважды
        [one] { $missing } раз
        [few] { $missing } раза
        [many] { $missing } раз
       *[other] { $missing } раза
    }.
documents-cited-both = На работы из ваших источников ссылаются { $cited ->
        [1] один раз
        [2] дважды
        [one] { $cited } раз
        [few] { $cited } раза
        [many] { $cited } раз
       *[other] { $cited } раза
    }, на работы, которых среди них нет, — { $missing ->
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
    [one] Найдена { $count } ссылка, сделанная библиографическим менеджером.
    [few] Найдены { $count } ссылки, все сделаны библиографическим менеджером.
    [many] Найдено { $count } ссылок, все сделаны библиографическим менеджером.
   *[other] Найдены { $count } ссылки, все сделаны библиографическим менеджером.
}
documents-found-some-made = { $count ->
    [one] Найдена { $count } ссылка, { $made } из них — от библиографического менеджера.
    [few] Найдены { $count } ссылки, { $made } из них — от библиографического менеджера.
    [many] Найдено { $count } ссылок, { $made } из них — от библиографического менеджера.
   *[other] Найдены { $count } ссылки, { $made } из них — от библиографического менеджера.
}
documents-at-once = Преобразовать ссылки Zotero на работы из ваших источников
documents-go-through-element = Разобрать ссылки, когда файл будет загружен
documents-go-through-project = Разобрать ссылки, когда документ будет создан

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Замечания
documents-making = Загрузка файла…
documents-make-element = Импортировать
documents-make-project = Создать документ
documents-failed = Не удалось загрузить файл.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Из элемента «{ $name }»
