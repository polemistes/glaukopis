# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Письмо
editor-italic = Курсив
editor-bold = Жирний
editor-small-capitals = Капітель
editor-superscript = Верхній індекс
editor-subscript = Нижній індекс
editor-struck = Закреслений
editor-quotation = Цитата
editor-list = Список
editor-text = Текст
editor-numbered-list = Нумерований список
editor-todo = Завдання
editor-caption = Підпис
editor-table-caption = Підпис таблиці
editor-verse = Вірш
editor-speaker = Мовець
editor-direction = Ремарка

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Виділити ці абзаци
editor-run-to-text = Зробити текстом
editor-attribution = Авторство
editor-epigraph = Епіграф
editor-headword = Заголовне слово
editor-gloss = Тлумачення
editor-code = Код
editor-break = Розділювач
editor-draft = Чернеткова нотатка
editor-foreign = Іншомовні слова
editor-title-of-work = Назва твору
editor-term = Термін
editor-mention = Згадка
editor-caption-number = Номер підпису
editor-highlight = Підсвічування
editor-underline = Підкреслений
editor-code-words = Код у рядку
editor-scene = Заголовок сцени
editor-action = Дія
editor-character = Персонаж
editor-dialogue = Діалог
editor-parenthetical = Ремарка в дужках
editor-transition = Перехід
editor-comment = Коментар
editor-parallel = Два тексти поруч
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = Скопійоване тут стояти не може
# The same of what was dragged there.
editor-dragged-cannot-stand = Перетягнуте тут стояти не може
editor-tab = Табуляція
editor-page-break = Розрив сторінки
editor-column-break = Розрив колонки
editor-paragraph-kind = Вид абзацу
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Вид абзацу: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = Інші типи документа
editor-kinds-mixed = Різні
editor-kinds-make = Створити вид…
editor-kinds-change-own = Змінити власний вид…
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Оформлення
editor-words-make = Створити вид слів…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Прості слова
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Мова
editor-language-of-text = Власна мова тексту
editor-language-other = Інша мова…
editor-language-other-title = Мова уривка
editor-language-tag = Тег мови
editor-language-no-tag = Це не тег мови: тег має вигляд «grc», «la» або «de-CH».
editor-language-unnamed = Мова, для якої система не має назви: тег зберігається, як написано.
editor-language-suggested = Мови, які часто цитують
editor-own-kind-new = Власний вид
editor-own-kind-change = Змінити вид
editor-own-kind-name = Назва
editor-own-kind-name-taken = Вид із такою назвою вже є.
editor-own-kind-based-on = На основі
editor-own-kind-look = Оформлення
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = Починається з
    .also = назва, номер, префікс, лічильник
editor-kind-key = Клавіша
    .also = комбінація, клавіатура
editor-kind-printed = Друкується
    .also = нотатка, чернетка, приховано
editor-kind-as-written = Зберігати, як написано
    .also = код, дослівно, пробіли
editor-kind-menu = Меню «Вид абзацу»
editor-kind-words-menu = Меню «Вид слів»
editor-own-kind-create = Створити
editor-own-kind-delete-title = Видалити вид «{ $name }»?
editor-own-kind-delete-message = { $count ->
    [0] Жодного тексту цього виду немає.
    [one] Те, що є цього виду в { $count } елементі, залишається як є і набирається в документах як текст.
    [few] Те, що є цього виду у { $count } елементах, залишається як є і набирається в документах як текст.
    [many] Те, що є цього виду у { $count } елементах, залишається як є і набирається в документах як текст.
   *[other] Те, що є цього виду у { $count } елементах, залишається як є і набирається в документах як текст.
}

## Citing, notes, and what is put into the text.

editor-note = Примітка
editor-insert = Вставити
editor-insert-part = Частина
editor-spelling-checked = Правопис · перевіряється під час письма
editor-spelling-unchecked = Правопис · не перевіряється
editor-equation = Рівняння
editor-table = Таблиця…
editor-table-file = Таблиця з файлу…
editor-formula = Формула
editor-pointer = Перехресне посилання…
editor-target = Ціль перехресного посилання
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = Номер
# Turned on, each press in the text puts the next number there.
editor-place-numbers = Розставляти номери
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = Зробити номерами все подібне…
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = Зробити номерами все подібне
editor-like-numbering = Нумерація
editor-like-new = Нова
editor-like-belongs = Належить до
editor-like-found = { $count ->
    [one] Знайдено { $count }
    [few] Знайдено { $count }
    [many] Знайдено { $count }
   *[other] Знайдено { $count }
}
# Ticks all that were found, or none of them.
editor-like-all = Усі
editor-like-none = Жодного
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = Не по порядку
editor-like-make = { $count ->
    [one] Зробити { $count } номер
    [few] Зробити { $count } номери
    [many] Зробити { $count } номерів
   *[other] Зробити { $count } номера
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name }: { $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = зображення

## Choosing a work to cite.

editor-picker = Виберіть джерело
editor-picker-placeholder = Цитувати: автор, назва, рік
editor-picker-search = Шукати джерела
editor-picker-results = Джерела
editor-picker-in-project = У цьому документі
editor-picker-recent = Нещодавно додані
editor-picker-empty = У вас іще немає джерел.
editor-picker-no-match = Жодне з ваших джерел не містить цих слів.
editor-picker-type = Почніть писати, щоб шукати серед джерел.
editor-picker-new = Нове джерело…
editor-picker-import = Імпортувати…

## A citation, and each work in it.

editor-citation = Цитування
editor-citation-add = Додати працю
editor-citation-add-purpose = Додати працю до цитування
editor-citation-in-text = Автор у тексті: Nagy (1979)
editor-citation-remove = Вилучити цитування
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = Копіювати цитування
editor-citation-split = Розділити цитування
editor-citation-split-hint = Слова перед і після стають текстом рядка, а кожна праця — окремим цитуванням, зі своєю сторінкою й нічим більше
editor-citation-not-in-library = Цього джерела у вас немає.
editor-citation-edit-reference = Редагувати джерело
editor-citation-before = Перед
editor-citation-after = Після
editor-citation-locator-kind = Місце в джерелі
editor-citation-suppress-author = Не подавати автора
editor-citation-remove-work = Вилучити цю працю
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = Цитування там стояти не може
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = Не вдалося зберегти джерело разом із документом
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [джерело не знайдено]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (цитування)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Сторінка
editor-locator-chapter = Розділ
editor-locator-section = Параграф
editor-locator-paragraph = Абзац
editor-locator-line = Рядок
editor-locator-verse = Вірш
editor-locator-book = Книга
editor-locator-volume = Том
editor-locator-part = Частина
editor-locator-column = Стовпець
editor-locator-folio = Аркуш
editor-locator-figure = Рисунок
editor-locator-note = Примітка
editor-locator-number = Номер
editor-locator-sub-verbo = Sub verbo

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Примітка { $number }
editor-note-place = Розміщення
editor-note-place-format = Як у типі документа
editor-note-place-foot = Унизу сторінки
editor-note-place-end = У кінці тексту
editor-note-placeholder = Текст примітки

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Вид слів
editor-words-kind-now = Вид слів: { $kind }
editor-marks = Накреслення
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = Більше
editor-marks-shown = Недруковані знаки
editor-breaks = Розриви й пробіли
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Клавіша Enter
editor-enter-paragraph = Розрив абзацу
editor-enter-line = Розрив рядка
editor-image = Зображення
# A name or a number that follows what it says: a menu of those there are.
editor-field = Поле

## The words beside a line, in the margin across from the numbers

editor-annotation = Анотація на полях
# In the right-click menu of the text.
editor-annotation-item = Анотація на полях…
# Its field, named by the margin that it stands in.
editor-annotation-right = Праве поле
editor-annotation-left = Ліве поле

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Починається там, де закінчився попередній рядок

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = Почати тут заново

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = Початок: { $name }
editor-numbering-stop = Кінець: { $name }

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = Немає
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Жовтий
editor-highlight-green = Зелений
editor-highlight-blue = Синій
editor-highlight-pink = Рожевий
editor-highlight-orange = Оранжевий
editor-highlight-purple = Фіолетовий
editor-highlight-grey = Сірий
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Більше кольорів…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Колір підсвічування

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = Мова документа
