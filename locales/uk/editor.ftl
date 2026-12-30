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
editor-verse = Вірш
editor-speaker = Мовець
editor-direction = Ремарка

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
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
editor-paragraph-kind = Вид абзацу
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Вид абзацу: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.
editor-kinds-make = Створити вид…
editor-kinds-change-own = Змінити власний вид…
editor-words-make = Створити вид слів…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Прості слова
editor-own-kind-new = Власний вид
editor-own-kind-change = Змінити вид
editor-own-kind-name = Назва
editor-own-kind-name-taken = Вид із такою назвою вже є.
editor-own-kind-based-on = На основі
editor-own-kind-look = Чим відрізняється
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
editor-equation = Рівняння
editor-table = Таблиця…
editor-table-file = Таблиця з файлу…
editor-formula = Формула
editor-pointer = Посилання…
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = зображення

## Choosing a work to cite.

editor-picker = Виберіть джерело
editor-picker-placeholder = Цитувати: автор, назва, рік
editor-picker-search = Шукати джерела
editor-picker-results = Джерела
editor-picker-in-project = У цьому проєкті
editor-picker-recent = Нещодавно додані
editor-picker-empty = Ваша бібліотека порожня.
editor-picker-no-match = Ніщо у вашій бібліотеці не містить цих слів.
editor-picker-type = Почніть писати, щоб шукати в бібліотеці.
editor-picker-new = Нове джерело…
editor-picker-import = Імпортувати…

## A citation, and each work in it.

editor-citation = Цитування
editor-citation-add = Додати працю
editor-citation-add-purpose = Додати працю до цитування
editor-citation-in-text = Автор у тексті: Nagy (1979)
editor-citation-remove = Вилучити цитування
editor-citation-split = Відділити слова від цитування
editor-citation-split-hint = Слова перед і після стають текстом рядка, а кожна праця — окремим цитуванням, зі своєю сторінкою й нічим більше
editor-citation-not-in-library = Цього джерела немає у вашій бібліотеці.
editor-citation-edit-reference = Редагувати джерело
editor-citation-before = Перед
editor-citation-after = Після
editor-citation-locator-kind = Вид місця
editor-citation-suppress-author = Автора названо в моєму реченні: подати лише рік
editor-citation-remove-work = Вилучити цю працю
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
editor-note-place = Де стоїть примітка
editor-note-place-foot = Унизу сторінки
editor-note-place-end = У кінці тексту
editor-note-placeholder = Текст примітки

## Stage 3 of the sides, the panes and the bars (agent "bars")

## The words beside a line, in the margin across from the numbers

## Where a line begins, and the step (stage 4 of the contributors and the lines)

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
