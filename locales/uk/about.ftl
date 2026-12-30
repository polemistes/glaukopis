# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Властивості документа
# The same window, of an element in the document: a chapter, an article.
about-window-element = Властивості
# In the menu of a document.
about-menu = Властивості документа…
# In the menu of an element in it.
about-menu-element = Властивості…
about-sections = Частини вікна

## The parts of the window, as they stand down its left.

about-section-details = Відомості
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = Нумерація
about-section-language = Мова
about-section-checklist = Контрольний список

## The details: what stands on the first page, and in the metadata of the files.

about-title = Назва
about-title-placeholder = Назва елемента
about-subtitle = Підзаголовок
about-name = Імʼя
about-affiliation = Установа
about-email = Електронна пошта
about-orcid = ORCID
about-date = Дата
about-keywords = Ключові слова
about-keywords-placeholder = Через кому
about-keywords-count = { $count ->
    [one] { $count } ключове слово
    [few] { $count } ключові слова
    [many] { $count } ключових слів
   *[other] { $count } ключового слова
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } з { $limit }
about-identifiers = Ідентифікатори
about-identifier-isbn = ISBN
about-identifier-edition = Видання
about-identifier-publisher = Видавець
about-identifier-place = Місце
about-identifier-doi = DOI
about-identifier-name = Назва іншого ідентифікатора
about-identifier-name-placeholder = Назва
# Beside a plus: adds the identifier named.
about-identifier-add = ідентифікатор

## The language.

about-language = Мова тексту

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Зауважень немає.
about-requirement-words = Кількість слів
about-requirement-anonymous = Для рецензування: учасників не надруковано.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Тип документа

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Джерело вимог: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Учасники
# Beside a plus, under the contributors: adds one.
about-add-contributor = Додати учасника
about-contributor-role = Роль учасника { $number }
about-role-author = Автор
about-role-editor = Редактор
about-role-translator = Перекладач
about-role-illustrator = Ілюстратор
# Any other role, which is then written in a field under it.
about-role-other = Інша
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Роль
# The same field, told to those who cannot see it.
about-contributor-called = Роль учасника { $number } вашими словами
about-contributor-name = Імʼя учасника { $number }
about-contributor-affiliation = Установа учасника { $number }
about-contributor-email = Електронна пошта учасника { $number }
about-contributor-orcid = ORCID учасника { $number }
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Анонімізувати
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = Імена учасників стоять у тексті тут:

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = Більше стилів…
about-words = { $count ->
    [one] { $count } слово
    [few] { $count } слова
    [many] { $count } слів
   *[other] { $count } слова
}
# The words of the text, and the most the template allows.
about-words-of = { $limit ->
    [one] { $count } з { $limit } слова
    [few] { $count } з { $limit } слів
    [many] { $count } з { $limit } слів
   *[other] { $count } з { $limit } слова
}
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
    [one] { $count } з { $limit } слова, разом із примітками
    [few] { $count } з { $limit } слів, разом із примітками
    [many] { $count } з { $limit } слів, разом із примітками
   *[other] { $count } з { $limit } слова, разом із примітками
}
about-limit-words = Обмеження слів
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Разом із примітками
about-limit-abstract-words = Обмеження слів в анотації
about-limit-keywords = Обмеження ключових слів
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Нотатка
about-section-style = Стиль цитування
about-style-change = Змінити цей стиль цитування…
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = Як у типі документа: { $name }
