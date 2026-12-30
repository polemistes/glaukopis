# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Инструменты письма
editor-italic = Курсив
editor-bold = Полужирный
editor-small-capitals = Капитель
editor-superscript = Надстрочный
editor-subscript = Подстрочный
editor-struck = Зачёркнутый
editor-quotation = Цитата
editor-list = Список
editor-text = Текст
editor-numbered-list = Нумерованный список
editor-todo = Сделать
editor-caption = Подпись
editor-table-caption = Название таблицы
editor-verse = Стихи
editor-speaker = Говорящий
editor-direction = Ремарка

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Выделить эти абзацы
editor-run-to-text = Сделать текстом
editor-attribution = Автор цитаты
editor-epigraph = Эпиграф
editor-headword = Заглавное слово
editor-gloss = Толкование
editor-code = Код
editor-break = Разделитель
editor-draft = Черновая заметка
editor-foreign = Иностранные слова
editor-title-of-work = Название произведения
editor-term = Термин
editor-mention = Упоминание
editor-caption-number = Номер в подписи
editor-highlight = Подсветка
editor-underline = Подчёркнутый
editor-code-words = Код в строке
editor-scene = Заголовок сцены
editor-action = Действие
editor-character = Персонаж
editor-dialogue = Диалог
editor-parenthetical = Ремарка в скобках
editor-transition = Переход
editor-comment = Комментарий
editor-parallel = Два текста рядом
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = Скопированное не может здесь стоять
# The same of what was dragged there.
editor-dragged-cannot-stand = Перетащенное не может здесь стоять
editor-tab = Табуляция
editor-page-break = Разрыв страницы
editor-column-break = Разрыв колонки
editor-paragraph-kind = Вид абзаца
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Вид абзаца: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = Другие типы документов
editor-kinds-mixed = Разные
editor-kinds-make = Создать вид…
editor-kinds-change-own = Изменить свой вид…
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Оформление
editor-words-make = Создать вид слов…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Обычные слова
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Язык
editor-language-of-text = Язык самого текста
editor-language-other = Другой язык…
editor-language-other-title = Язык фрагмента
editor-language-tag = Метка языка
editor-language-no-tag = Это не метка языка: метка — это, например, «grc», «la» или «de-CH».
editor-language-unnamed = Язык, для которого у системы нет названия: метка сохраняется, как написана.
editor-language-suggested = Языки, которые часто цитируют
editor-own-kind-new = Свой вид
editor-own-kind-change = Изменить вид
editor-own-kind-name = Название
editor-own-kind-name-taken = Вид с таким названием уже есть.
editor-own-kind-based-on = На основе
editor-own-kind-look = Оформление
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = Начинается с
    .also = метка, номер, приставка, счётчик
editor-kind-key = Клавиши
    .also = сочетание клавиш, клавиатура
editor-kind-printed = Печатается
    .also = заметка, черновик, скрытый
editor-kind-as-written = Сохранять как написано
    .also = код, дословно, пробелы
editor-kind-menu = Меню «Вид абзаца»
editor-kind-words-menu = Меню «Вид слов»
editor-own-kind-create = Создать
editor-own-kind-delete-title = Удалить вид «{ $name }»?
editor-own-kind-delete-message = { $count ->
    [0] Текста этого вида нет.
    [one] Текст этого вида в { $count } элементе остаётся как есть, а в документах оформляется как обычный текст.
    [few] Текст этого вида в { $count } элементах остаётся как есть, а в документах оформляется как обычный текст.
    [many] Текст этого вида в { $count } элементах остаётся как есть, а в документах оформляется как обычный текст.
   *[other] Текст этого вида в { $count } элементах остаётся как есть, а в документах оформляется как обычный текст.
}

## Citing, notes, and what is put into the text.

editor-note = Сноска
editor-insert = Вставить
editor-insert-part = Часть
editor-spelling-checked = Орфография · проверяется при письме
editor-spelling-unchecked = Орфография · не проверяется
editor-equation = Уравнение
editor-table = Таблица…
editor-table-file = Таблица из файла…
editor-formula = Формула
editor-pointer = Перекрёстная ссылка…
editor-target = Цель перекрёстной ссылки
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = Номер
# Turned on, each press in the text puts the next number there.
editor-place-numbers = Ставить номера
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = Сделать номерами все такие…
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = Сделать номерами все такие
editor-like-numbering = Нумерация
editor-like-new = Новая
editor-like-belongs = Относится к
editor-like-found = { $count ->
    [one] Найден { $count }
    [few] Найдено { $count }
    [many] Найдено { $count }
   *[other] Найдено { $count }
}
# Ticks all that were found, or none of them.
editor-like-all = Все
editor-like-none = Ни одного
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = Не по порядку
editor-like-make = { $count ->
    [one] Сделать { $count } номер
    [few] Сделать { $count } номера
    [many] Сделать { $count } номеров
   *[other] Сделать { $count } номера
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name }: { $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = изображение

## Choosing a work to cite.

editor-picker = Выбор источника
editor-picker-placeholder = Сослаться: автор, название, год
editor-picker-search = Поиск источников
editor-picker-results = Источники
editor-picker-in-project = В этом документе
editor-picker-recent = Недавно добавленные
editor-picker-empty = У вас пока нет источников.
editor-picker-no-match = Среди ваших источников нет ничего с этими словами.
editor-picker-type = Введите слова, чтобы искать среди источников.
editor-picker-new = Новый источник…
editor-picker-import = Импорт…

## A citation, and each work in it.

editor-citation = Ссылка
editor-citation-add = Добавить работу
editor-citation-add-purpose = Добавить работу в ссылку
editor-citation-in-text = Автор в тексте: Nagy (1979)
editor-citation-remove = Убрать ссылку
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = Копировать ссылку
editor-citation-split = Разделить ссылку
editor-citation-split-hint = Слова до и после становятся текстом строки, а каждая работа — отдельной ссылкой со своей страницей и ничем больше
editor-citation-not-in-library = Этого источника у вас нет.
editor-citation-edit-reference = Изменить источник
editor-citation-before = До
editor-citation-after = После
editor-citation-locator-kind = Место
editor-citation-suppress-author = Без автора
editor-citation-remove-work = Убрать эту работу
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = Ссылка не может там стоять
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = Не удалось сохранить источник вместе с документом
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [источник не найден]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (ссылка)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Страница
editor-locator-chapter = Глава
editor-locator-section = Раздел
editor-locator-paragraph = Абзац
editor-locator-line = Строка
editor-locator-verse = Стих
editor-locator-book = Книга
editor-locator-volume = Том
editor-locator-part = Часть
editor-locator-column = Столбец
editor-locator-folio = Лист
editor-locator-figure = Рисунок
editor-locator-note = Примечание
editor-locator-number = Номер
editor-locator-sub-verbo = Sub verbo

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Сноска { $number }
editor-note-place = Размещение
editor-note-place-format = Как в типе документа
editor-note-place-foot = Внизу страницы
editor-note-place-end = В конце текста
editor-note-placeholder = Текст сноски

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Вид слов
editor-words-kind-now = Вид слов: { $kind }
editor-marks = Начертания
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = Ещё
editor-marks-shown = Непечатаемые знаки
editor-breaks = Разрывы и пробелы
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Клавиша Enter
editor-enter-paragraph = Новый абзац
editor-enter-line = Новая строка
editor-image = Изображение
# A name or a number that follows what it says: a menu of those there are.
editor-field = Поле

## The words beside a line, in the margin across from the numbers

editor-annotation = Помета
# In the right-click menu of the text.
editor-annotation-item = Помета…
# Its field, named by the margin that it stands in.
editor-annotation-right = Правое поле
editor-annotation-left = Левое поле

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Начинается там, где кончилась предыдущая строка

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = Начать здесь заново

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = Начало нумерации «{ $name }»
editor-numbering-stop = Конец нумерации «{ $name }»

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = Нет
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Жёлтый
editor-highlight-green = Зелёный
editor-highlight-blue = Синий
editor-highlight-pink = Розовый
editor-highlight-orange = Оранжевый
editor-highlight-purple = Фиолетовый
editor-highlight-grey = Серый
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Другие цвета…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Цвет подсветки

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = Язык документа
