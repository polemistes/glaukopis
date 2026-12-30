# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Свойства документа
# The same window, of an element in the document: a chapter, an article.
about-window-element = Свойства
# In the menu of a document.
about-menu = Свойства документа…
# In the menu of an element in it.
about-menu-element = Свойства…
about-sections = Части окна

## The parts of the window, as they stand down its left.

about-section-details = Сведения
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = Нумерация
about-section-language = Язык
about-section-checklist = Проверка

## The details: what stands on the first page, and in the metadata of the files.

about-title = Название
about-title-placeholder = Название элемента
about-subtitle = Подзаголовок
about-name = Имя
about-affiliation = Место работы
about-email = Эл. почта
about-orcid = ORCID
about-date = Дата
about-keywords = Ключевые слова
about-keywords-placeholder = Через запятую
about-keywords-count = { $count ->
    [one] { $count } ключевое слово
    [few] { $count } ключевых слова
    [many] { $count } ключевых слов
   *[other] { $count } ключевого слова
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } из { $limit }
about-identifiers = Идентификаторы
about-identifier-isbn = ISBN
about-identifier-edition = Издание
about-identifier-publisher = Издательство
about-identifier-place = Место
about-identifier-doi = DOI
about-identifier-name = Название другого идентификатора
about-identifier-name-placeholder = Название
# Beside a plus: adds the identifier named.
about-identifier-add = идентификатор

## The language.

about-language = Язык текста

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Замечаний нет.
about-requirement-words = Число слов
about-requirement-anonymous = Для рецензирования: участники не печатаются.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Тип документа

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Источник: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Участники
# Beside a plus, under the contributors: adds one.
about-add-contributor = Добавить участника
about-contributor-role = Роль участника { $number }
about-role-author = Автор
about-role-editor = Редактор
about-role-translator = Переводчик
about-role-illustrator = Иллюстратор
# Any other role, which is then written in a field under it.
about-role-other = Другая
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Роль
# The same field, told to those who cannot see it.
about-contributor-called = Роль участника { $number } своими словами
about-contributor-name = Имя участника { $number }
about-contributor-affiliation = Место работы участника { $number }
about-contributor-email = Эл. почта участника { $number }
about-contributor-orcid = ORCID участника { $number }
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Сделать анонимным
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = Имена участников есть в тексте:

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = Другие стили…
about-words = { $count ->
    [one] { $count } слово
    [few] { $count } слова
    [many] { $count } слов
   *[other] { $count } слова
}
# The words of the text, and the most the template allows.
about-words-of = { $limit ->
    [one] { $count } из { $limit } слова
    [few] { $count } из { $limit } слов
    [many] { $count } из { $limit } слов
   *[other] { $count } из { $limit } слова
}
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
    [one] { $count } из { $limit } слова, включая сноски
    [few] { $count } из { $limit } слов, включая сноски
    [many] { $count } из { $limit } слов, включая сноски
   *[other] { $count } из { $limit } слова, включая сноски
}
about-limit-words = Предел слов
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Включая сноски
about-limit-abstract-words = Предел слов в аннотации
about-limit-keywords = Предел ключевых слов
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Заметка
about-section-style = Стиль цитирования
about-style-change = Изменить этот стиль цитирования…
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = Как в типе документа: { $name }
