# Searching: in the text of a document, in the edit box of an element, and
# through everything. See locales/README.md and docs/adr/0017.

## The bar over a text

search-find = Знайти
search-replace-with = Замінити на
search-replace = Замінити
search-replace-all = Замінити всі
search-previous = Попереднє
search-next = Наступне
search-close = Закрити пошук
search-show-replace = Також замінити
search-hide-replace = Лише знайти
# Which of those found is shown: "3 of 17".
search-count = { $current } з { $count }
search-found = { $count ->
    [one] Знайдено { $count }
    [few] Знайдено { $count }
    [many] Знайдено { $count }
   *[other] Знайдено { $count }
}
search-nothing = Нічого не знайдено
search-invalid = Це не регулярний вираз
search-replaced = { $count ->
    [0] Нічого не замінено
    [one] Замінено { $count }
    [few] Замінено { $count }
    [many] Замінено { $count }
   *[other] Замінено { $count }
}

## The options

search-case = Зважати на регістр
search-whole-words = Лише цілі слова
search-accents = Не зважати на діакритику
search-accents-sign = é=e
# The hint of the option: in a regular expression, \n and \p stand for the two breaks of a text.
search-regex = Регулярний вираз: \n — розрив рядка в межах абзацу, \p — розрив абзацу
search-selection = Лише у виділеному тексті
search-selection-none = Спершу виділіть текст, щоб шукати лише в ньому
search-labels = Також цитування, формули й перехресні посилання
search-labels-outside = Також цитування, формули й перехресні посилання

## The search through everything

search-everything-field = Шукати в документах
search-last-project = Останній документ
search-all-projects = Усі документи
search-reading = Читання «{ $name }»…
search-no-projects = Немає документів, у яких шукати.
search-more = { $count ->
    [one] і ще { $count }
    [few] і ще { $count }
    [many] і ще { $count }
   *[other] і ще { $count }
}
search-everything-found = { $count ->
    [one] Знайдено { $count }
    [few] Знайдено { $count }
    [many] Знайдено { $count }
   *[other] Знайдено { $count }
} { $projects ->
    [one] в { $projects } документі
    [few] у { $projects } документах
    [many] у { $projects } документах
   *[other] у { $projects } документа
}
# An association that has a name, with the elements at its ends and the sign of its arrow between: "Part 1 → Part 2", "Part 1 – Part 2" where it has none.
search-where-association = Звʼязок { $ends }
search-where-note = Нотатка до праці { $work }
# Said before what was found in a note.
search-in-note = примітка
search-untitled = Без назви
search-could-not-read = Не вдалося прочитати «{ $name }».
search-read-in-part = «{ $name }» прочитано лише частково, і пошук ведеться без { $count ->
    [one] { $count } зміни, якої
    [few] { $count } змін, яких
    [many] { $count } змін, яких
   *[other] { $count } зміни, яких
} не вдалося прочитати.
