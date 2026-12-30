# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Файл, який внести
documents-filter = Текстові файли
documents-filter-all = Усі файли
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = Імпортувати в елемент «{ $name }»
documents-title-element = Імпортувати в цей елемент
documents-title-project = Імпортувати документ
documents-reading = Читання { $file }…
documents-no-pandoc = Файли цього виду читає Pandoc, який не встановлено або не вдалося знайти. Де він, можна вказати в налаштуваннях.
documents-unread = Не вдалося прочитати файл.
documents-title = Назва
# What a document made of a file is called when the file has no title.
documents-untitled = Без назви

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Тип документа
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Заголовок { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = Пропустити номери ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = без назви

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
    [one] Зображення
    [few] Зображення
    [many] Зображень
   *[other] Зображення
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

documents-cited-in-library = Праці з ваших джерел цитуються { $cited ->
        [1] один раз
        [2] двічі
        [one] { $cited } раз
        [few] { $cited } рази
        [many] { $cited } разів
       *[other] { $cited } разу
    }.
documents-cited-not-in-library = Праці, яких немає серед ваших джерел, цитуються { $missing ->
        [1] один раз
        [2] двічі
        [one] { $missing } раз
        [few] { $missing } рази
        [many] { $missing } разів
       *[other] { $missing } разу
    }.
documents-cited-both = Праці з ваших джерел цитуються { $cited ->
        [1] один раз
        [2] двічі
        [one] { $cited } раз
        [few] { $cited } рази
        [many] { $cited } разів
       *[other] { $cited } разу
    }, праці, яких серед них немає, — { $missing ->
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
    [one] Знайдено { $count } цитування, зроблене менеджером бібліографії.
    [few] Знайдено { $count } цитування, усі зроблені менеджером бібліографії.
    [many] Знайдено { $count } цитувань, усі зроблені менеджером бібліографії.
   *[other] Знайдено { $count } цитування, усі зроблені менеджером бібліографії.
}
documents-found-some-made = { $count ->
    [one] Знайдено { $count } цитування, { $made } з них зроблено менеджером бібліографії.
    [few] Знайдено { $count } цитування, { $made } з них зроблено менеджером бібліографії.
    [many] Знайдено { $count } цитувань, { $made } з них зроблено менеджером бібліографії.
   *[other] Знайдено { $count } цитування, { $made } з них зроблено менеджером бібліографії.
}
documents-at-once = Перетворити цитування Zotero з праць, які є серед ваших джерел
documents-go-through-element = Переглянути цитування, коли файл буде внесено
documents-go-through-project = Переглянути цитування, коли документ буде створено

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Зауваги
documents-making = Внесення файлу…
documents-make-element = Імпортувати
documents-make-project = Створити документ
documents-failed = Не вдалося внести файл.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Звідки: { $name }
