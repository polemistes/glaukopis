# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = Страницы
# A page, as it is told to those who cannot see it.
pages-page = Страница { $number }
# After the field with the number of the page in view: "12 of 340".
pages-of = из { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = Перейти к странице
pages-not-made = Не удалось сверстать страницы

## How the pages are shown.

pages-zoom = Масштаб
# The size of the pages against their size on paper.
pages-percent = { $percent } %
pages-larger = Увеличить
pages-smaller = Уменьшить
pages-fit-width = По ширине
# As large as a page can be with all of it seen.
pages-whole = Страница целиком
# One page under another, against two beside each other as in an open book.
pages-one = Одна страница
pages-two = Две страницы
# A switch over the pages: a thin line is shown round every box on them, also round one with nothing in it. On the screen alone; nothing of it is printed.
pages-borders = Показать границы всех блоков

## The pages in a window of their own, on a second screen say. It belongs to the
## window it was opened from, and shows the document that stands there.

# A button over the pages: they are shown in a window of their own, and no longer here.
pages-window = Открыть в новом окне
# A button in that window: it closes, and the pages are again where they were taken out, in the window it belongs to.
pages-window-back = Вернуть в главное окно
# The title of that window, $name the name of the document.
pages-window-title = Страницы · { $name }
pages-window-failed = Не удалось показать страницы в отдельном окне

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
    [one] { $count } замечание
    [few] { $count } замечания
    [many] { $count } замечаний
   *[other] { $count } замечания
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = Страница { $page }: изображения «{ $name }» нет
# The same, of a picture that has no name.
pages-picture-gone-nameless = Страница { $page }: файла изображения нет
# A box on a page has more text than it has room for. The box is called by what it contains, or else by its name in the design of the page.
pages-too-much = Страница { $page }: в блоке «{ $box }» больше, чем в нём помещается
# The same, of a box that has no name.
pages-too-much-nameless = Страница { $page }: в блоке больше, чем в нём помещается
# Before the pages are printed: from this page on the running text has no box on any page, and is not printed.
pages-no-box = Страница { $page }: отсюда у текста нет блока, и остальное не печатается
# A font that the document is set in is neither on the computer nor in the document; $instead is the font the pages have in its place.
pages-font-gone = Шрифта «{ $font }» нет: вместо него { $instead }
# A font lacks some of the letters in the text. $letters are those letters, with spaces between them, $others the fonts they are printed in.
pages-font-letters = В шрифте «{ $font }» нет { $letters }: они набраны другим — { $others }
# A button that opens a menu of fonts: all letters of the script, “Greek”, are to be set in the one that is chosen.
pages-font-for-script = Шрифт для письменности: { $script }
# Who made the font has said in it that it must not be handed on. Its file is put in the document, as that of other fonts is, only where the writer says so: asked in a message, and at this line.
pages-font-restricted = Создатель шрифта «{ $font }» отметил, что его нельзя передавать другим. Если хранить файл шрифта в этом документе, он попадёт ко всем, кому дадут документ; возможно, у вас есть на это разрешение.
# The same, where the writer said that the document is to keep it all the same.
pages-font-restricted-kept = Создатель шрифта «{ $font }» отметил, что его нельзя передавать другим: он хранится в этом документе, как вы сказали
# The writer said that the file of a font is not to be put in the document. On a computer where the font is not installed, the pages are set in another.
pages-font-left-out = Шрифт «{ $font }» не хранится в этом документе: там, где он не установлен, используется другой
# The file of a font is larger than 50 MB; it is put in the document all the same, until the writer leaves it out. $size is in megabytes.
pages-font-large = Шрифт «{ $font }» занимает { $size } МБ: если хранить его в этом документе, документ станет на столько же больше
# The document is shared through a server ($host) that takes no file larger than $most megabytes, and the file of the font is larger: the others the document is shared with do not get it.
pages-font-server = Шрифт «{ $font }» занимает { $size } МБ, а сервер { $host } не принимает файлы больше { $most } МБ: до остальных он не дойдёт
# Buttons: the file of the font is to be put in the document, or not.
pages-font-keep = Хранить
pages-font-leave-out = Не хранить
pages-works-gone = { $count ->
    [one] { $count } цитируемая работа не найдена ни среди ваших источников, ни в документе.
    [few] { $count } цитируемые работы не найдены ни среди ваших источников, ни в документе.
    [many] { $count } цитируемых работ не найдены ни среди ваших источников, ни в документе.
   *[other] { $count } цитируемые работы не найдены ни среди ваших источников, ни в документе.
}

## What is taken of a page by clicking it. The panel beside the pages has the way in
## to it, "Page 3 > Text box > Paragraph > Line", and its name, and under that what it
## is like: "Size 10.5 pt". One word each, or two.

# The margins at the sides of a page, where no two pages face each other; else they are the inner and the outer.
pages-margin-left = Левое поле
pages-margin-right = Правое поле
# The part of a page that the running text stands in.
pages-box-text = Текстовый блок
pages-box-image = Блок изображения
# One that waits for an element of the document.
pages-box-element = Блок элемента
# One with nothing in it.
pages-box = Блок
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = Привязка
# Over the pages, after Tie is pressed for a word: the next word pressed in another text is tied to it.
pages-tie-press = Щёлкните слово в другом тексте
# Gives up tying the word, after Tie was pressed.
pages-tie-give-up = Не привязывать
# In the panel of a tie: where its two words are to stand.
pages-tie-holds = Держит
pages-tie-same = На одной странице
pages-tie-facing = На страницах одного разворота
# Said of a tie whose two words do not stand where it says, in its panel and in the list of what was adjusted: the other text has no box on the pages where one word stands, or another tie asks for what cannot be at the same time.
pages-tie-unheld = Не держит
pages-tie-unheld-box = У другого текста нет блока на этих страницах.
pages-tie-unheld-ties = Другая привязка требует того, что с этим несовместимо.
# The two pages that a tie's words stand on, in its panel.
pages-pages-two = Страницы { $first } и { $second }
# What can be done with a line: the page ends after this line, and the text goes on on the next.
pages-page-ends = Страница кончается здесь
    .also = разрыв страницы, новая страница, следующая страница
# The first row of the panel for a paragraph: which kind it is of, as the menu over the text has them.
pages-kind = Вид
    .also = стиль, цитата, стихи, список
pages-thing-paragraph = Абзац
pages-thing-heading = Заголовок
pages-thing-note = Сноска
pages-thing-picture = Изображение
pages-thing-formula = Уравнение
pages-thing-table = Таблица
# One of the fields of a table, with what is in it.
pages-cell = Ячейка
# How the number, the name, and the first paragraph after the name of every element of a level look, as the path calls them: $level is what the level is called, as Chapter.
pages-level-number = { $level }, номер
pages-level-name = { $level }, название
pages-level-after = { $level }, первый абзац
pages-level-text = { $level }, текст
# The style that every name is based on, taken under All names in the panel Levels.
pages-all-names = Все названия
pages-level-entry = { $level }, строка содержания
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = Помета на полях
# What the program makes, as it is called on the path: a line of the table of contents, with a name and the number of its page;
pages-made-contents = Строка содержания
# one of the list of figures, and of that of tables;
pages-made-figure = Рисунок в списке
pages-made-table = Таблица в списке
# a book or an article as it stands in the bibliography;
pages-made-work = Работа в библиографии
# and the lines of the title page, and what else is made of the details of the document.
pages-made-title = Название
pages-made-subtitle = Подзаголовок
pages-made-authors = Авторы
pages-made-affiliation = Место работы
pages-made-roles = Редакторы и переводчики
pages-made-date = Дата
pages-made-half-title = Авантитул
pages-made-keywords = Ключевые слова
# A line of a paragraph.
pages-line = Строка
pages-word = Слово
# The space between two words.
pages-space = Пробел

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = Шрифт
# How large the letters, a page, a box or an image is.
pages-size = Размер
pages-line-spacing = Межстрочный интервал
# Beside the size of a text that was made smaller to have room in its box: "Shrunk to 62 %".
pages-shrunk = Уменьшено до
# How an element is numbered, at its name: after it stands an example, as "1.1" or "Chapter I".
pages-number = Номер
# It has no number.
pages-number-none = Нет
# Over the number of a name on the pages, which can be dragged off it to stand in a box by itself.
pages-number-off = Перетащите номер в сторону от названия
# What can be done with the number of an element that stands in a box by itself: it stands with its name again.
pages-back-to-name = Вернуть к названию
    .also = номер, вместе
# Of a page, a box, an image, a table, and of the space between two words.
pages-width = Ширина
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = Пробелы
pages-tight = Тесные
pages-normal = Обычные
pages-open = Свободные
# Before what a box has in it: "Contains Notes". An element stands there by its name.
pages-carries = Содержит
pages-carries-text = Текст
pages-carries-notes = Сноски
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = Название
pages-carries-number = Номер страницы
pages-carries-nothing = Ничего

## What a box contains, chosen in its panel: "Contains [The aurora]", from a
## list of the elements of the document; whether its name is printed as a
## heading; the style of its text.

# Of a box, in the list of what it can contain: the text that is not in a box of its own, which then goes on in this one.
pages-contains-text = Основной текст
# In the same list, first in it: an element is made for the box, and one goes to it to write.
pages-contains-new-text = Новый текст
# The same with an image, which is asked for.
pages-contains-new-image = Новое изображение…
pages-contains-find = Найти элемент
pages-contains-none-found = Такого элемента нет
# Beside the name of an element, the page where it has a box: "p. 4", in the list of documents and in that of a box. $page: the number as the page has it.
pages-contains-on = с. { $page }
# The same where it goes on through boxes on several pages.
pages-contains-from-to = с. { $first }–{ $last }
# At a box with a text: whether the program adds pages like its own, with all that is on it, for as long as that has more to come: it does not, one after this page, or together with the page that faces it.
pages-add-pages = Добавлять страницы
    .also = повторять, снова, каждая, больше страниц, страница текста
pages-add-pages-off = Нет
pages-add-pages-one = Как эта страница
pages-add-pages-two = Как обе страницы
# Where a page of the writer's own stands, or a box that one page alone has: with a place in the text, so that it moves on as more is written before it, or always as that page of the document.
pages-page-is = Страница
    .also = следует, закреплена, переместить, остаётся, текст
pages-page-follows = Следует за текстом
pages-page-stays = Всегда эта страница
# A switch, after the name of an element, as a chapter: the pages it stands on are its own, and not those of every element like it.
pages-own-pages = Свои страницы
    .also = начальная, первая, глава, раздел
# The design of the first of them, by the name of the element.
pages-own-first = { $name }, первая страница
# Among what is said of the whole document: the element that what is written in a new box goes in, chosen from a list.
pages-new-texts-in = Новые тексты — в
    .also = место, элементы, дерево, под, блоки
# In its place where none is chosen yet: it is asked the first time that something is made for a box.
pages-new-texts-unsaid = Не выбрано
# In the window that asks for it: an element that is made for them, whose name can be written over. The name that it has from the start is after that.
pages-new-texts-new = Новый элемент
pages-new-texts-name = Название нового элемента
pages-loose-elements = Отдельные элементы
# To put a box in the middle of its page.
pages-centre = По центру страницы
    .also = середина, по горизонтали, по вертикали, выровнять
pages-centre-across = По горизонтали
pages-centre-down = По вертикали
# In a box on the pages that waits for something to be dragged into it, which is not printed.
pages-waits-image = Перетащите сюда изображение
pages-waits-element = Перетащите сюда элемент
pages-style-new = Новый стиль…
# Over the list of all styles: which kind of paragraph a paragraph is of where nothing else is said.
pages-ordinary = Обычный абзац
    .also = по умолчанию, основной текст
pages-style-new-name = Название нового стиля
pages-style-of-type = Стили типа документа
# In the list of all styles of a document: the number or the sign before something ("Note, number", "List, bullet"), a paragraph that
# stands right after another ("Verse after Speaker"), and something so deep ("List, level 2"); and what words are set in.
pages-style-sign = { $style }, номер
pages-style-bullet = { $style }, маркер
pages-style-after = { $style } после { $after }
pages-style-depth = { $style }, уровень { $depth }
pages-style-lead = Первые слова
pages-style-endnote = Концевая сноска
pages-style-notes-title = Заголовок над сносками
pages-style-notes-name = Заголовок среди сносок
pages-style-running = Колонтитулы
# The line that a box prints itself where its text goes on on another page, or comes from one: "Continued on page 5".
pages-style-continued = Продолжение
pages-style-note-call = Номер сноски в тексте
pages-style-todo-done = Сделать, сделано
# How the numbers of numberings look, in a margin and above, and in the text.
pages-style-number-margin = Номер на полях
pages-style-number-text = Номер в тексте
# The authors of an element as they stand in its entry in a contents.
pages-style-entry-authors = Авторы в содержании

# $length: a number as the language writes it.
pages-mm = { $length } мм
pages-pt = { $length } пт
pages-mm-both = { $width } × { $height } мм

## Adjusting what is taken. After what is adjusted and how it is now stand two
## buttons, a minus and a plus with a word each, that ask for a little less or
## a little more: "Size 10.5 pt  - Smaller  + Larger".

# Of letters, of an image, and of the space between two words.
pages-smaller-it = Меньше
pages-larger-it = Больше
# Of the spaces between the words of a line, and of how far apart the lines are.
pages-tighter = Теснее
pages-looser = Свободнее

# A button with a pin: what is adjusted is kept as it is, whatever else is
# changed about it. Pressed, it says that it is so, and pressed again it is not.
pages-fix = Закрепить
pages-fixed = Закреплено
# A small button with an arrow back: takes away what was said here by hand, so
# that it is again as the document has it.
pages-let-go = Сбросить

## A button at words that lead somewhere, as "Figure 2" or a line of the
## contents. Where they lead to an address of the web, the button says that.

pages-go-to-page = Перейти к странице { $number }
# The same, where it is on the page one is at.
pages-go-there = Перейти туда

## What is taken of a page, dragged: a box to another place or size, a picture
## out of its text to a place of its own, and how near text may come.

# Beside a box while it is dragged to another place: how far its left side is
# from the left margin, and its top from the top margin. $across and $down are
# lengths, as "12 mm".
pages-moving-place = { $across } слева, { $down } сверху
# Where an image, a table or an equation of a text stands: in line, where it was written, or on the page at the top of the text, at the bottom, or wherever it was let go.
pages-position = Положение
    .also = переместить, место, привязка, закрепить, низ
pages-position-line = В строке
pages-position-top = Вверху
pages-position-foot = Внизу
pages-position-free = Свободно
# Of one that is not in line, on which page it is: "On the page of [Text before]", the page that has the text before it, or the first of the text after it.
pages-page-of = На странице, где
pages-text-before = Текст перед ним
pages-text-after = Текст после него
# The text goes round it; where it has a shape of its own, round that or round a square.
pages-text-round = Обтекает его
# Of a box: the text of another box is printed over it, or it hides that text.
pages-text-over = Печатается поверх него
pages-text-under = Закрыт им

## Where an adjustment holds: a menu after a line, shown by the name of what is chosen.

# At this paragraph, line, word, space, image, table or column and no other.
pages-only-here = Только здесь
pages-only-this-page = Эта страница
# Of a box: on this page and on all like it that come after.
pages-from-here-on = Отсюда и дальше
# In an element and all that stands in it, $name: In “The tides”.
pages-in = В «{ $name }»
# All of the same kind in the document. $style is what the kind is called in the lists of kinds: Every Byline.
pages-every = Везде: { $style }
# The same of the kind that is called Text: all others have what they say nothing of from it.
pages-every-text = Весь текст
# The same of a kind that is called as several already: All Foreign words.
pages-every-several = Везде: { $style }
# The same of words that are given a mark, by the name of that: All words in Italic.
pages-every-word = Все слова: { $style }
# The names of all elements of a level, their numbers, and their entries in the contents: Every Chapter heading.
pages-every-heading = Все заголовки: { $level }
pages-every-number = Все номера: { $level }
pages-every-entry = Все строки содержания: { $level }
# The same where the document has no levels: of every name, or of every one that is so deep, 1 being the first.
pages-every-any-heading = Все заголовки
pages-every-any-heading-depth = Все заголовки уровня { $depth }
pages-every-heading-number = Все номера заголовков
pages-every-heading-number-depth = Все номера заголовков уровня { $depth }
# Of a paragraph: all of its kind that stand right after such as it stands after; $style is what those are called: After Quotation.
pages-after = После: { $style }
# The same after the heading of an element: of a level, After Chapter heading, or of any.
pages-after-heading = После заголовка: { $level }
pages-after-any-heading = После заголовка
# Of an image, a table and a formula: all of them in the document.
pages-all-images = Все изображения
pages-all-tables = Все таблицы
pages-all-formulas = Все уравнения
pages-all-pages = Все страницы
# Where the document has pages of several designs: all of the same design as this one, by what that is called; and where it has no name.
pages-every-page-of = Все страницы с макетом «{ $design }»
pages-every-page = Все такие страницы
# Of a cell of a table: for its row, or its column.
pages-row-of-it = Строка
pages-column-of-it = Столбец
# What is said of the document itself.
pages-whole-document = Весь документ
# The button of the menu, told to those who cannot see it; $place is one of those above.
pages-holds = Относится к: { $place }

## Another document type is chosen, and what was adjusted for the whole
## document goes. The writer is asked first, and told what it was.

pages-type-title = Выбрать тип «{ $name }»?
# Before a list of what was adjusted, a line for each thing, as in pages-changed.
pages-type-goes = То, что вы подправили для всего документа, уходит вместе с прежним типом документа:
# In that list, a line for each choice of the writer's own in the document (Page size, with A5 and A4).
pages-type-goes-choice = Выбор «{ $name }»
# After the list. Undo is Ctrl+Z.
pages-type-stays = То, что вы подправили в одном элементе или в одном месте, остаётся.
# Before a list, a line for each element, of what does nothing once another type is chosen: it was adjusted of something that only the old type has.
pages-type-idle = То, что вы подправили в этих элементах, остаётся при них, но в новом типе документа ни на что не влияет:
# An element and what was adjusted in it: "The tides: Heading: Size".
pages-type-idle-in = { $name }: { $what }
# What an element is set as, which the other type has not. $part: what it is called, Interlude.
pages-type-idle-set-as = набирается как «{ $part }»
pages-type-rest-stays = Остальное, что вы подправили в одном элементе или в одном месте, остаётся.
pages-type-choose = Выбрать
# Over a list of what the writer has changed or added among what the type that is left brought, each with a tick.
pages-type-keep = Сохранить
# A thing and what was adjusted of it, $what a list: "Paragraph: Size, Line spacing".
pages-changed = { $of }: { $what }
# Last in such a list.
pages-changed-others = Другие изменения

## Add, at the end of the bar of the pages: a menu of what can be drawn on a page.

pages-add = Добавить
pages-add-box = Текстовый блок
pages-add-picture = Изображение
# A line drawn on a page, whichever way.
pages-add-line = Линия
# A box with a ground, square at first, which can be made round or cut to another shape.
pages-add-shape = Фигура
# A shape or a curved line of the writer's own, drawn point by point.
pages-add-freeform = Произвольная фигура
# A box that waits for an image, or for an element, to be dragged into it; it prints nothing until then.
pages-add-image-frame = Блок изображения
pages-add-element-frame = Блок элемента
# The last entry of that menu: a page. Where it can be put in more places than one, these stand under it.
pages-add-page = Страница
# The title of the dialog in which the picture to be drawn on a page is chosen.
pages-add-picture-choose = Выберите изображение

# A picture was drawn on a page that has no text of the document on it to put it into.

## The boxes that a text runs through.

# Of the boxes that the text of an element runs through, the one that is chosen: "Box 2 of 3".
pages-box-of = Блок { $number } из { $count }
# On the button beside that: the boxes are pressed in the order the text is to run through them.
pages-order = Порядок
# Beside "Box 2 of 3": takes the box before it in the order the text runs, or the one after.
pages-box-previous = Предыдущий
pages-box-next = Следующий
# A switch: a line is shown over the pages from each of these boxes to the next.
pages-between = Линия между блоками
# Over the pages, after Go on in another box is pressed: the box is waited for.
pages-go-on-press = Щёлкните блок или нарисуйте новый
# Over the pages, while the colour is waited for that is to be transparent in an image.
pages-pick-press = Щёлкните цвет в изображении

## On which of its pages a box is that comes on many.

# Switches: no page before this one has the box; and no page after it.
pages-begins-here = Начинается здесь
    .also = первая, начало, с этой страницы
pages-ends-here = Кончается здесь
    .also = последняя, конец, до этой страницы
# How each is told of among what was adjusted on a page by hand. The box is not on that page and those after it, or not on that page alone.
pages-told-stops-here = Отсюда и дальше — нет
pages-told-out-here = На этой странице нет
# Of a box that was taken out of a page, in the list of what lies on it: has it there again.
pages-put-back = Поставить обратно
# Where an adjustment of a box holds: in every box that contains the element $name.
pages-all-boxes-of = Все блоки с «{ $name }»
# While the order of the boxes is said anew: what to do, pressing them one after another.
pages-order-press = Щёлкните блоки по порядку
# Takes away the order said by hand: the text runs through the pages in their order, and on a page through its boxes as they stand.
pages-order-pages = По порядку страниц

## Two texts kept in step all through: chosen in the panel of a box of either, by three ways, each of which says first what it found.

# Before what the text of a box is in step with: "In step with [The speech]", or None; and over the list of the texts it can be in step with.
pages-in-step = Вровень с
    .also = параллельно, рядом, тексты на развороте
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = Вровень с «{ $name }»
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = { $one } и { $other }
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = Другие тексты
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = Больше ни у одного текста нет блока.
# The first way: the two texts stand on the same pages where they have the same number at a place in the text.
pages-in-step-numbers = Там, где у обоих один и тот же номер
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = Абзац за абзацем
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = Равномерно между привязками
# What the first way found: how many numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] Общих номеров нет
    [one] { $count } номер есть в обоих
    [few] { $count } номера есть в обоих
    [many] { $count } номеров есть в обоих
   *[other] { $count } номера есть в обоих
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
    [one] { $one } абзац
    [few] { $one } абзаца
    [many] { $one } абзацев
   *[other] { $one } абзаца
  } и { $other }
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] Привязок, сделанных вручную, нет
    [one] { $count } привязка сделана вручную
    [few] { $count } привязки сделаны вручную
    [many] { $count } привязок сделано вручную
   *[other] { $count } привязки сделаны вручную
  }
# The ways in a few words, where it is told how two texts are in step: "same numbers, paragraph by paragraph".
pages-in-step-short-numbers = одинаковые номера
pages-in-step-short-paragraphs = абзац за абзацем
pages-in-step-short-evenly = равномерно между привязками
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name }: { $ways }

## All pages of a document, small, chosen where the zoom is chosen: found, added, taken away and moved.

# In the menu of the zoom, and on its button while they are shown.
pages-all = Все страницы
# The field over the list of the pages: what is written is the number of a page, or words of the text it is on.
pages-all-find = Страница или текст
# Where words were found, the one gone to among them: "2 of 9".
pages-all-found = { $at } из { $count }
pages-all-not-found = Не найдено
# Over the pages of the document that were laid out by hand, one by one.
pages-all-laid = Свёрстано вручную
# Over the pages after those laid by hand, on which what has no box yet stands as ordinary text.
pages-all-rest = Ещё не размещено
# Beside "Laid by hand": which pages they are.
pages-all-page = страница { $page }
pages-all-from-to = страницы { $first }–{ $last }
# Over the pages: all of them, only those on which something was adjusted by hand, or those with something to look at, as what no longer fits.
pages-all-all = Все
pages-all-adjusted = Подправлено вручную
pages-all-look = Проверить
pages-all-none-adjusted = Ни одна страница не подправлена вручную.
pages-all-none-look = Проверять нечего.
# The three dots at a page, which open its menu.
pages-all-menu = Ещё
# The page is shown with what is said of its design, and other designs for it.
pages-all-design = Макет…

## The design of a page that is taken, in its panel: pressed, the designs of the document are shown as small pages to choose among.

# What a page is made by: its boxes, their places and how they look.
pages-design = Макет
# A page whose design is its own alone, laid by hand, and not one of those the document has.
pages-design-own = Свой
# The last of the small pages: a design of the document made of the page as it is.
pages-design-new = Новый макет
# The small pages, told to those who cannot see them.
pages-design-all = Макеты
# Where the design chosen holds, told to those who cannot see it.
pages-design-holds = Относится к
# Where the design chosen holds: for the first page of every element of a level or an other part, $division by what the document calls it, "chapter".
pages-design-first-of-every = Все первые страницы: { $division }
# Over the field in which the writer names a design made of the page.
pages-design-of-page = Название макета
pages-design-make = Создать макет
# In a box on a page that waits to be told what it contains; pressed, it is chosen.
pages-design-choose-element = Выбрать элемент

## What is told of a page: what was adjusted on it by hand, a box that is full, and what no longer fits.

# What an adjustment was made at, where it was said of a whole page.
pages-told-page = Страница
# An adjustment in the list of those of a page: what it was made at, and the words that stand there. "Line: “likely that he may fall in love…”"
pages-told-of = { $what }: «{ $words }»
# Of a box in the list: it was drawn on this page by hand.
pages-told-drawn = Нарисовано на этой странице
# Of a picture placed on a page by hand, in the list of what was adjusted on it.
pages-told-placed = Размещено на этой странице
# What was said of an adjustment: a setting was asked to be more, or less, than the design has it.
pages-told-more = { $setting }: больше
pages-told-less = { $setting }: меньше
# What was said of a space: its width was fixed. $value is a length, "1.9 pt".
pages-told-fixed = Закреплено: { $value }
# What was said of an adjustment: a setting and what it was set to.
pages-told-set = { $setting }: { $value }
# The heading of the list of what was adjusted by hand on a page, or in the whole document.
pages-told-adjusted = Подправлено вручную
# The heading of those adjustments of the elements on a page that do nothing now, as the line or the paragraph they were asked of has other words, or the line another width.
pages-told-asleep = Сейчас не действует
# Why one does nothing now.
pages-told-asleep-words = С тех пор изменились слова.
pages-told-asleep-font = С тех пор изменился шрифт.
pages-told-asleep-size = С тех пор изменился размер шрифта.
pages-told-asleep-width = Ширина строки теперь другая.
# Under the list of a page: how many adjustments by hand act on the pages of the whole document, and on how many pages. Pressed, they are all listed, by page.
pages-told-whole = Весь документ: { $count } { $pages ->
    [one] на { $pages } странице
    [few] на { $pages } страницах
    [many] на { $pages } страницах
   *[other] на { $pages } страницы
}
# Back from the whole document to the list of the page that is taken.
pages-told-this-page = Эта страница
# Beside a box that has more to carry than it has room for. $name is the element it contains.
pages-told-full-lines = Этот блок полон. { $count ->
    [one] { $count } строка из «{ $name }» не поместилась и не печатается.
    [few] { $count } строки из «{ $name }» не поместились и не печатаются.
    [many] { $count } строк из «{ $name }» не поместились и не печатаются.
   *[other] { $count } строки из «{ $name }» не поместились и не печатаются.
}
pages-told-full-lines-plain = Этот блок полон. { $count ->
    [one] { $count } строка не поместилась и не печатается.
    [few] { $count } строки не поместились и не печатаются.
    [many] { $count } строк не поместились и не печатаются.
   *[other] { $count } строки не поместились и не печатаются.
}
pages-told-full-others = Этот блок полон: { $count ->
    [1] изображению или таблице в нём не хватает места, и она не печатается.
    [one] { $count } изображению или таблице в нём не хватает места, и они не печатаются.
    [few] { $count } изображениям или таблицам в нём не хватает места, и они не печатаются.
    [many] { $count } изображениям или таблицам в нём не хватает места, и они не печатаются.
   *[other] { $count } изображения или таблицы в нём не хватает места, и они не печатаются.
}
pages-told-full-wide = Этот блок полон: слово в нём шире своей строки.
pages-told-full = Этот блок полон.
# Beside where the running text would go on, where no page from here has a box for it.
pages-told-no-box = Отсюда у текста нет блока. Остальное не печатается.
# Of the box that is chosen, how much of its text has no room and is not printed.
pages-left-over = { $count ->
    [one] { $count } строка не поместилась
    [few] { $count } строки не поместились
    [many] { $count } строк не поместились
   *[other] { $count } строки не поместились
}
pages-left-over-others = { $count ->
    [one] Не поместилось: { $count } изображение или таблица
    [few] Не поместилось: { $count } изображения или таблицы
    [many] Не поместилось: { $count } изображений или таблиц
   *[other] Не поместилось: { $count } изображения или таблицы
}
# The ways to mend a box that is full, where what is in it cannot go on in another.
pages-told-larger = Увеличить блок
pages-told-smaller-text = Уменьшить текст
# Leaves what is told as it is: the words go, and the mark stays.
pages-told-leave = Скрыть
# Beside a heading that something adjusted by hand has left alone at the foot of a page.
pages-told-heading = Заголовок «{ $name }» теперь стоит один, а его текст — на следующей странице.
# The same, of a paragraph that is to stand with the next and is no heading.
pages-told-with-next = Это должно стоять вместе с тем, что идёт следом, а теперь стоит одно: следующее оказалось на другой странице.
pages-told-foot = Внизу страницы стоит слишком мало строк этого абзаца, остальные — на следующей.
pages-told-head = Вверху страницы стоит слишком мало строк этого абзаца, остальные — на предыдущей.
pages-told-divided = Этот абзац не следует разрывать, а теперь он разделён между двумя страницами.
pages-told-later = Изображению или таблице, стоящим здесь, не хватило места: они на одной из следующих страниц.
# Of a page that ends before what begins a new page, with fewer lines than may stand alone there.
pages-told-end = На этой странице, последней перед новой, осталось слишком мало строк.
# Of something of the running text that has no room on any page and stands past its foot all the same; $what: table, picture, formula or text.
pages-told-past = { $what ->
    [table] Этой таблице нет места ни на одной странице, и она
    [picture] Этому изображению нет места ни на одной странице, и оно
    [formula] Этому уравнению нет места ни на одной странице, и оно
   *[text] Этому тексту нет места ни на одной странице, и он
} выходит за нижний край страницы.
# Of a table turned on its side whose head and first row are higher than the page is wide.
pages-told-past-turned = Заголовок и первая строка этой таблицы, повёрнутой набок, выше, чем ширина страницы, и выходят за её боковой край.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
pages-told-past-wide = Это уравнение шире своего блока и выходит за его край.
# Of the text of one part that an image of another part, on the page that faces it, reaches over the fold; $page is that of the image.
pages-told-covered = Изображение на странице { $page } заходит через сгиб на этот текст.
# The ways to mend what no longer fits.
pages-told-heading-too = Перенести и заголовок
pages-told-line-too = Перенести и эту строку
pages-told-all-next = Перенести всё на следующую страницу
pages-told-picture-lower = Уменьшить высоту изображения
pages-told-picture-smaller = Уменьшить изображение

## Keep the pages, a switch at the end of the bar of the pages: where each page
## begins is kept as it is, and what is changed later is made up for nearby, by
## setting a paragraph a line shorter or longer where that does not make it look
## worse. Where it cannot, the pages after it move. While the pages are kept, a
## list beside them says what was done.

pages-keep = Сохранять разрывы страниц
# The title of that list.
pages-kept-since = С тех пор, как разрывы сохраняются
# The words of a paragraph on a page were set a little closer together, so that it has one line less and the page ends where it did.
pages-kept-closer = Страница { $page }: абзац набран чуть теснее, на строку меньше
# The same, a little further apart, so that it has one line more.
pages-kept-wider = Страница { $page }: абзац набран чуть свободнее, на строку больше
# The same two, done so that a line or two at the end of a chapter, or of what else ends before a new page, are not left alone at the top of the next page.
pages-kept-closer-end = Страница { $page }: абзац набран чуть теснее, на строку меньше, чтобы на последней странице не осталось слишком мало строк
pages-kept-wider-end = Страница { $page }: абзац набран чуть свободнее, на строку больше, чтобы на последней странице не осталось слишком мало строк
# The same two, done so that the text of two pages that face each other ends at one height.
pages-kept-closer-even = Страница { $page }: абзац набран чуть теснее, на строку меньше, чтобы страницы разворота кончались на одной высоте
pages-kept-wider-even = Страница { $page }: абзац набран чуть свободнее, на строку больше, чтобы страницы разворота кончались на одной высоте
# The pages could not be held where they were: they now begin elsewhere in the text.
pages-kept-moved = Страницы { $first }–{ $last } сдвинулись
pages-kept-moved-one = Страница { $page } сдвинулась
pages-kept-still = Ни одна страница не сдвинулась

## The numbers of pages, said at the number of a page and from an element (sketches 32 and 32a).
pages-numbers = Номера страниц
# In the menu of an element.
pages-numbers-of = Номера страниц…
# Over what is said from an element.
pages-numbers-from-element = Номера страниц начиная с «{ $name }»
pages-numbers-shown = Показаны
pages-numbers-counted = Считаются
# The number of the page that is taken.
pages-numbers-this-page = Эта страница —
# Of an element.
pages-numbers-first-page = Его первая страница —
# The number that the first page has, among what goes with a document type.
pages-numbers-first = Первый номер
# How the numbers are written: 1, 2, 3 or i, ii, iii, or an example of one's own.
pages-numbers-written = Формат
pages-numbers-own = Свой…
pages-numbers-holds = Относится к
pages-numbers-hold-page = Эта страница
pages-numbers-hold-on = Отсюда и дальше
pages-numbers-hold-in = В «{ $name }»
# Every element of a level or an other part, by what the writer calls it.
pages-numbers-hold-every = Везде: { $part }
pages-numbers-hold-levels = Оттуда, где начинаются уровни
pages-numbers-hold-all = Все страницы
pages-numbers-in-document = В этом документе
# A place in the list of what is said: a page by its number.
pages-numbers-page = Страница { $page }
pages-numbers-not-shown = не показаны
pages-numbers-not-counted = не считаются
pages-numbers-from = с { $from }
# The numbers that a place gives, and from which: “1, 2, 3, from 1”.
pages-numbers-shows-from = { $shows }, с { $from }
