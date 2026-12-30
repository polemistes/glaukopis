# Searching: in the text of a document, in the edit box of an element, and
# through everything. See locales/README.md and docs/adr/0017.

## The bar over a text

search-find = Найти
search-replace-with = Заменить на
search-replace = Заменить
search-replace-all = Заменить все
search-previous = Предыдущее
search-next = Следующее
search-close = Закрыть поиск
search-show-replace = И заменить
search-hide-replace = Только найти
# Which of those found is shown: "3 of 17".
search-count = { $current } из { $count }
search-found = { $count ->
    [one] Найдено { $count }
    [few] Найдено { $count }
    [many] Найдено { $count }
   *[other] Найдено { $count }
}
search-nothing = Ничего не найдено
search-invalid = Не регулярное выражение
search-replaced = { $count ->
    [0] Ничего не заменено
    [one] Заменено { $count }
    [few] Заменено { $count }
    [many] Заменено { $count }
   *[other] Заменено { $count }
}

## The options

search-case = Учитывать регистр
search-whole-words = Только целые слова
search-accents = Не различать диакритику
search-accents-sign = é=e
# The hint of the option: in a regular expression, \n and \p stand for the two breaks of a text.
search-regex = Регулярное выражение: \n — разрыв строки внутри абзаца, \p — конец абзаца
search-selection = Только в выделенном тексте
search-selection-none = Сначала выделите текст, чтобы искать только в нём
search-labels = И в ссылках, формулах и перекрёстных ссылках
search-labels-outside = И в ссылках, формулах и перекрёстных ссылках

## The search through everything

search-everything-field = Поиск по документам
search-last-project = Последний документ
search-all-projects = Все документы
search-reading = Чтение { $name }…
search-no-projects = Нет документов, в которых искать.
search-more = { $count ->
    [one] и ещё { $count }
    [few] и ещё { $count }
    [many] и ещё { $count }
   *[other] и ещё { $count }
}
search-everything-found = { $count ->
    [one] Найдено { $count }
    [few] Найдено { $count }
    [many] Найдено { $count }
   *[other] Найдено { $count }
} { $projects ->
    [one] в { $projects } документе
    [few] в { $projects } документах
    [many] в { $projects } документах
   *[other] в { $projects } документа
}
# An association that has a name, with the elements at its ends and the sign of its arrow between: "Part 1 → Part 2", "Part 1 – Part 2" where it has none.
search-where-association = Связь { $ends }
search-where-note = Заметка о работе: { $work }
# Said before what was found in a note.
search-in-note = сноска
search-untitled = Без названия
search-could-not-read = Не удалось прочитать { $name }.
search-read-in-part = Документ «{ $name }» прочитан лишь частично, и поиск в нём идёт без { $count ->
    [one] { $count } изменения, которое
    [few] { $count } изменений, которые
    [many] { $count } изменений, которые
   *[other] { $count } изменения, которые
} не удалось прочитать.
