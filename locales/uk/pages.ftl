# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = Сторінки
# A page, as it is told to those who cannot see it.
pages-page = Сторінка { $number }
# After the field with the number of the page in view: "12 of 340".
pages-of = з { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = Перейти до сторінки
pages-not-made = Не вдалося створити сторінки

## How the pages are shown.

pages-zoom = Масштаб
# The size of the pages against their size on paper.
pages-percent = { $percent } %
pages-larger = Збільшити
pages-smaller = Зменшити
pages-fit-width = За шириною
# As large as a page can be with all of it seen.
pages-whole = Уся сторінка
# One page under another, against two beside each other as in an open book.
pages-one = Одна сторінка
pages-two = Дві сторінки
# A switch over the pages: a thin line is shown round every box on them, also round one with nothing in it. On the screen alone; nothing of it is printed.
pages-borders = Показувати межі всіх блоків

## The pages in a window of their own, on a second screen say. It belongs to the
## window it was opened from, and shows the document that stands there.

# A button over the pages: they are shown in a window of their own, and no longer here.
pages-window = Відкрити в новому вікні
# A button in that window: it closes, and the pages are again where they were taken out, in the window it belongs to.
pages-window-back = Повернути до головного вікна
# The title of that window, $name the name of the document.
pages-window-title = Сторінки · { $name }
pages-window-failed = Не вдалося показати сторінки в окремому вікні

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
    [one] { $count } зауваження
    [few] { $count } зауваження
    [many] { $count } зауважень
   *[other] { $count } зауваження
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = Сторінка { $page }: зображення «{ $name }» відсутнє
# The same, of a picture that has no name.
pages-picture-gone-nameless = Сторінка { $page }: файл зображення відсутній
# A box on a page has more text than it has room for. The box is called by what it contains, or else by its name in the design of the page.
pages-too-much = Сторінка { $page }: у блоці «{ $box }» більше, ніж уміщується
# The same, of a box that has no name.
pages-too-much-nameless = Сторінка { $page }: в одному з блоків більше, ніж уміщується
# Before the pages are printed: from this page on the running text has no box on any page, and is not printed.
pages-no-box = Сторінка { $page }: звідси й далі для тексту немає блоку, і решта не друкується
# A font that the document is set in is neither on the computer nor in the document; $instead is the font the pages have in its place.
pages-font-gone = Шрифту «{ $font }» немає: замість нього використано { $instead }
# A font lacks some of the letters in the text. $letters are those letters, with spaces between them, $others the fonts they are printed in.
pages-font-letters = Шрифт «{ $font }» не має { $letters }: їх набрано шрифтом { $others }
# A button that opens a menu of fonts: all letters of the script, “Greek”, are to be set in the one that is chosen.
pages-font-for-script = Шрифт для письма: { $script }
# Who made the font has said in it that it must not be handed on. Its file is put in the document, as that of other fonts is, only where the writer says so: asked in a message, and at this line.
pages-font-restricted = Автор шрифту «{ $font }» позначив, що його не можна передавати іншим. Якщо зберегти шрифт у цьому документі, його файл дістане кожен, кому дано документ; можливо, у вас є на це дозвіл.
# The same, where the writer said that the document is to keep it all the same.
pages-font-restricted-kept = Автор шрифту «{ $font }» позначив, що його не можна передавати іншим: він зберігається в цьому документі, як ви сказали
# The writer said that the file of a font is not to be put in the document. On a computer where the font is not installed, the pages are set in another.
pages-font-left-out = Шрифт «{ $font }» не зберігається в цьому документі: де його не встановлено, використовується інший
# The file of a font is larger than 50 MB; it is put in the document all the same, until the writer leaves it out. $size is in megabytes.
pages-font-large = Шрифт «{ $font }» займає { $size } МБ: збережений у цьому документі, він робить документ настільки ж більшим
# The document is shared through a server ($host) that takes no file larger than $most megabytes, and the file of the font is larger: the others the document is shared with do not get it.
pages-font-server = Шрифт «{ $font }» займає { $size } МБ, а { $host } не приймає файлів, більших за { $most } МБ: інші його не отримають
# Buttons: the file of the font is to be put in the document, or not.
pages-font-keep = Зберігати
pages-font-leave-out = Не зберігати
pages-works-gone = { $count ->
    [one] { $count } цитовану працю не знайдено ні серед ваших джерел, ні в документі.
    [few] { $count } цитовані праці не знайдено ні серед ваших джерел, ні в документі.
    [many] { $count } цитованих праць не знайдено ні серед ваших джерел, ні в документі.
   *[other] { $count } цитованої праці не знайдено ні серед ваших джерел, ні в документі.
}

## What is taken of a page by clicking it. The panel beside the pages has the way in
## to it, "Page 3 > Text box > Paragraph > Line", and its name, and under that what it
## is like: "Size 10.5 pt". One word each, or two.

# The margins at the sides of a page, where no two pages face each other; else they are the inner and the outer.
pages-margin-left = Ліве поле
pages-margin-right = Праве поле
# The part of a page that the running text stands in.
pages-box-text = Текстовий блок
pages-box-image = Блок зображення
# One that waits for an element of the document.
pages-box-element = Блок елемента
# One with nothing in it.
pages-box = Блок
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = Привʼязка
# Over the pages, after Tie is pressed for a word: the next word pressed in another text is tied to it.
pages-tie-press = Клацніть слово в іншому тексті
# Gives up tying the word, after Tie was pressed.
pages-tie-give-up = Не привʼязувати
# In the panel of a tie: where its two words are to stand.
pages-tie-holds = Тримає
pages-tie-same = На тій самій сторінці
pages-tie-facing = На суміжних сторінках
# Said of a tie whose two words do not stand where it says, in its panel and in the list of what was adjusted: the other text has no box on the pages where one word stands, or another tie asks for what cannot be at the same time.
pages-tie-unheld = Не тримає
pages-tie-unheld-box = Інший текст не має блоку на цих сторінках.
pages-tie-unheld-ties = Інша привʼязка вимагає того, що водночас неможливе.
# The two pages that a tie's words stand on, in its panel.
pages-pages-two = Сторінки { $first } і { $second }
# What can be done with a line: the page ends after this line, and the text goes on on the next.
pages-page-ends = Сторінка закінчується тут
    .also = розрив сторінки, нова сторінка, наступна сторінка
# The first row of the panel for a paragraph: which kind it is of, as the menu over the text has them.
pages-kind = Вид
    .also = стиль, цитата, вірш, список
pages-thing-paragraph = Абзац
pages-thing-heading = Заголовок
pages-thing-note = Примітка
pages-thing-picture = Зображення
pages-thing-formula = Рівняння
pages-thing-table = Таблиця
# One of the fields of a table, with what is in it.
pages-cell = Клітинка
# How the number, the name, and the first paragraph after the name of every element of a level look, as the path calls them: $level is what the level is called, as Chapter.
pages-level-number = { $level }, номер
pages-level-name = { $level }, назва
pages-level-after = { $level }, перший абзац
pages-level-text = { $level }, текст
# The style that every name is based on, taken under All names in the panel Levels.
pages-all-names = Усі назви
pages-level-entry = { $level }, запис у змісті
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = Примітка на полях
# What the program makes, as it is called on the path: a line of the table of contents, with a name and the number of its page;
pages-made-contents = Запис у змісті
# one of the list of figures, and of that of tables;
pages-made-figure = Рисунок у списку
pages-made-table = Таблиця у списку
# a book or an article as it stands in the bibliography;
pages-made-work = Праця в бібліографії
# and the lines of the title page, and what else is made of the details of the document.
pages-made-title = Назва
pages-made-subtitle = Підзаголовок
pages-made-authors = Автори
pages-made-affiliation = Установа
pages-made-roles = Редактори й перекладачі
pages-made-date = Дата
pages-made-half-title = Авантитул
pages-made-keywords = Ключові слова
# A line of a paragraph.
pages-line = Рядок
pages-word = Слово
# The space between two words.
pages-space = Пробіл

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = Шрифт
# How large the letters, a page, a box or an image is.
pages-size = Розмір
pages-line-spacing = Міжрядковий інтервал
# Beside the size of a text that was made smaller to have room in its box: "Shrunk to 62 %".
pages-shrunk = Зменшено до
# How an element is numbered, at its name: after it stands an example, as "1.1" or "Chapter I".
pages-number = Номер
# It has no number.
pages-number-none = Немає
# Over the number of a name on the pages, which can be dragged off it to stand in a box by itself.
pages-number-off = Перетягніть номер геть від назви
# What can be done with the number of an element that stands in a box by itself: it stands with its name again.
pages-back-to-name = Назад до назви
    .also = номер, разом
# Of a page, a box, an image, a table, and of the space between two words.
pages-width = Ширина
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = Пробіли
pages-tight = Щільні
pages-normal = Звичайні
pages-open = Вільні
# Before what a box has in it: "Contains Notes". An element stands there by its name.
pages-carries = Містить
pages-carries-text = Текст
pages-carries-notes = Примітки
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = Назва
pages-carries-number = Номер сторінки
pages-carries-nothing = Нічого

## What a box contains, chosen in its panel: "Contains [The aurora]", from a
## list of the elements of the document; whether its name is printed as a
## heading; the style of its text.

# Of a box, in the list of what it can contain: the text that is not in a box of its own, which then goes on in this one.
pages-contains-text = Основний текст
# In the same list, first in it: an element is made for the box, and one goes to it to write.
pages-contains-new-text = Новий текст
# The same with an image, which is asked for.
pages-contains-new-image = Нове зображення…
pages-contains-find = Знайти елемент
pages-contains-none-found = Такого елемента немає
# Beside the name of an element, the page where it has a box: "p. 4", in the list of documents and in that of a box. $page: the number as the page has it.
pages-contains-on = с. { $page }
# The same where it goes on through boxes on several pages.
pages-contains-from-to = с. { $first }–{ $last }
# At a box with a text: whether the program adds pages like its own, with all that is on it, for as long as that has more to come: it does not, one after this page, or together with the page that faces it.
pages-add-pages = Додавати сторінки
    .also = повторювати, знову, кожна, більше сторінок, текстова сторінка
pages-add-pages-off = Ні
pages-add-pages-one = Цю сторінку
pages-add-pages-two = Обидві сторінки
# Where a page of the writer's own stands, or a box that one page alone has: with a place in the text, so that it moves on as more is written before it, or always as that page of the document.
pages-page-is = Сторінка
    .also = іде за текстом, нерухома, перемістити, лишається, текст
pages-page-follows = Іде за текстом
pages-page-stays = Завжди ця сторінка
# A switch, after the name of an element, as a chapter: the pages it stands on are its own, and not those of every element like it.
pages-own-pages = Власні сторінки
    .also = початок, перша, розділ, підрозділ
# The design of the first of them, by the name of the element.
pages-own-first = { $name }, перша сторінка
# Among what is said of the whole document: the element that what is written in a new box goes in, chosen from a list.
pages-new-texts-in = Місце нових текстів
    .also = куди, елементи, дерево, під, блоки
# In its place where none is chosen yet: it is asked the first time that something is made for a box.
pages-new-texts-unsaid = Не вибрано
# In the window that asks for it: an element that is made for them, whose name can be written over. The name that it has from the start is after that.
pages-new-texts-new = Новий елемент
pages-new-texts-name = Назва нового елемента
pages-loose-elements = Окремі елементи
# To put a box in the middle of its page.
pages-centre = По центру сторінки
    .also = посередині, горизонтально, вертикально, вирівняти
pages-centre-across = Горизонтально
pages-centre-down = Вертикально
# In a box on the pages that waits for something to be dragged into it, which is not printed.
pages-waits-image = Перетягніть сюди зображення
pages-waits-element = Перетягніть сюди елемент
pages-style-new = Новий стиль…
# Over the list of all styles: which kind of paragraph a paragraph is of where nothing else is said.
pages-ordinary = Звичайний абзац
    .also = типовий, стандартний, основний текст
pages-style-new-name = Назва нового стилю
pages-style-of-type = Стилі типу документа
# In the list of all styles of a document: the number or the sign before something ("Note, number", "List, bullet"), a paragraph that
# stands right after another ("Verse after Speaker"), and something so deep ("List, level 2"); and what words are set in.
pages-style-sign = { $style }, номер
pages-style-bullet = { $style }, маркер
pages-style-after = { $style } (після: { $after })
pages-style-depth = { $style }, рівень { $depth }
pages-style-lead = Перші слова
pages-style-endnote = Кінцева примітка
pages-style-notes-title = Заголовок над примітками
pages-style-notes-name = Заголовок серед приміток
pages-style-running = Колонтитули
# The line that a box prints itself where its text goes on on another page, or comes from one: "Continued on page 5".
pages-style-continued = Продовження
pages-style-note-call = Номер примітки в тексті
pages-style-todo-done = Завдання, виконане
# How the numbers of numberings look, in a margin and above, and in the text.
pages-style-number-margin = Номер на полях
pages-style-number-text = Номер у тексті
# The authors of an element as they stand in its entry in a contents.
pages-style-entry-authors = Автори у змісті

# $length: a number as the language writes it.
pages-mm = { $length } мм
pages-pt = { $length } пт
pages-mm-both = { $width } × { $height } мм

## Adjusting what is taken. After what is adjusted and how it is now stand two
## buttons, a minus and a plus with a word each, that ask for a little less or
## a little more: "Size 10.5 pt  - Smaller  + Larger".

# Of letters, of an image, and of the space between two words.
pages-smaller-it = Менше
pages-larger-it = Більше
# Of the spaces between the words of a line, and of how far apart the lines are.
pages-tighter = Щільніше
pages-looser = Вільніше

# A button with a pin: what is adjusted is kept as it is, whatever else is
# changed about it. Pressed, it says that it is so, and pressed again it is not.
pages-fix = Закріпити
pages-fixed = Закріплено
# A small button with an arrow back: takes away what was said here by hand, so
# that it is again as the document has it.
pages-let-go = Скинути

## A button at words that lead somewhere, as "Figure 2" or a line of the
## contents. Where they lead to an address of the web, the button says that.

pages-go-to-page = Перейти до сторінки { $number }
# The same, where it is on the page one is at.
pages-go-there = Перейти туди

## What is taken of a page, dragged: a box to another place or size, a picture
## out of its text to a place of its own, and how near text may come.

# Beside a box while it is dragged to another place: how far its left side is
# from the left margin, and its top from the top margin. $across and $down are
# lengths, as "12 mm".
pages-moving-place = { $across } зліва, { $down } згори
# Where an image, a table or an equation of a text stands: in line, where it was written, or on the page at the top of the text, at the bottom, or wherever it was let go.
pages-position = Розташування
    .also = перемістити, місце, привʼязати, нерухоме, внизу
pages-position-line = У тексті
pages-position-top = Угорі
pages-position-foot = Унизу
pages-position-free = Вільно
# Of one that is not in line, on which page it is: "On the page of [Text before]", the page that has the text before it, or the first of the text after it.
pages-page-of = На сторінці, де
pages-text-before = Текст перед ним
pages-text-after = Текст після нього
# The text goes round it; where it has a shape of its own, round that or round a square.
pages-text-round = Обтікає його
# Of a box: the text of another box is printed over it, or it hides that text.
pages-text-over = Друкується поверх нього
pages-text-under = Закритий ним

## Where an adjustment holds: a menu after a line, shown by the name of what is chosen.

# At this paragraph, line, word, space, image, table or column and no other.
pages-only-here = Лише тут
pages-only-this-page = Ця сторінка
# Of a box: on this page and on all like it that come after.
pages-from-here-on = Звідси й далі
# In an element and all that stands in it, $name: In “The tides”.
pages-in = В елементі «{ $name }»
# All of the same kind in the document. $style is what the kind is called in the lists of kinds: Every Byline.
pages-every = Усюди: { $style }
# The same of the kind that is called Text: all others have what they say nothing of from it.
pages-every-text = Увесь текст
# The same of a kind that is called as several already: All Foreign words.
pages-every-several = Усюди: { $style }
# The same of words that are given a mark, by the name of that: All words in Italic.
pages-every-word = Усі слова: { $style }
# The names of all elements of a level, their numbers, and their entries in the contents: Every Chapter heading.
pages-every-heading = Усі заголовки: { $level }
pages-every-number = Усі номери: { $level }
pages-every-entry = Усі записи у змісті: { $level }
# The same where the document has no levels: of every name, or of every one that is so deep, 1 being the first.
pages-every-any-heading = Усі заголовки
pages-every-any-heading-depth = Усі заголовки рівня { $depth }
pages-every-heading-number = Усі номери заголовків
pages-every-heading-number-depth = Усі номери заголовків рівня { $depth }
# Of a paragraph: all of its kind that stand right after such as it stands after; $style is what those are called: After Quotation.
pages-after = Після: { $style }
# The same after the heading of an element: of a level, After Chapter heading, or of any.
pages-after-heading = Після заголовка: { $level }
pages-after-any-heading = Після заголовка
# Of an image, a table and a formula: all of them in the document.
pages-all-images = Усі зображення
pages-all-tables = Усі таблиці
pages-all-formulas = Усі рівняння
pages-all-pages = Усі сторінки
# Where the document has pages of several designs: all of the same design as this one, by what that is called; and where it has no name.
pages-every-page-of = Усі сторінки з макетом «{ $design }»
pages-every-page = Усі такі сторінки
# Of a cell of a table: for its row, or its column.
pages-row-of-it = Рядок
pages-column-of-it = Стовпець
# What is said of the document itself.
pages-whole-document = Весь документ
# The button of the menu, told to those who cannot see it; $place is one of those above.
pages-holds = Де діє: { $place }

## Another document type is chosen, and what was adjusted for the whole
## document goes. The writer is asked first, and told what it was.

pages-type-title = Вибрати тип «{ $name }»?
# Before a list of what was adjusted, a line for each thing, as in pages-changed.
pages-type-goes = Разом із теперішнім типом документа зникне те, що ви підправили для всього документа:
# In that list, a line for each choice of the writer's own in the document (Page size, with A5 and A4).
pages-type-goes-choice = Вибір «{ $name }»
# After the list. Undo is Ctrl+Z.
pages-type-stays = Те, що ви підправили в одному елементі або в одному місці, залишається.
# Before a list, a line for each element, of what does nothing once another type is chosen: it was adjusted of something that only the old type has.
pages-type-idle = Те, що ви підправили в цих елементах, залишається з ними, але в новому типі документа ні на що не впливає:
# An element and what was adjusted in it: "The tides: Heading: Size".
pages-type-idle-in = { $name }: { $what }
# What an element is set as, which the other type has not. $part: what it is called, Interlude.
pages-type-idle-set-as = задано як: { $part }
pages-type-rest-stays = Решта того, що ви підправили в одному елементі або в одному місці, залишається.
pages-type-choose = Вибрати
# Over a list of what the writer has changed or added among what the type that is left brought, each with a tick.
pages-type-keep = Зберегти
# A thing and what was adjusted of it, $what a list: "Paragraph: Size, Line spacing".
pages-changed = { $of }: { $what }
# Last in such a list.
pages-changed-others = Інші зміни

## Add, at the end of the bar of the pages: a menu of what can be drawn on a page.

pages-add = Додати
pages-add-box = Текстовий блок
pages-add-picture = Зображення
# A line drawn on a page, whichever way.
pages-add-line = Лінія
# A box with a ground, square at first, which can be made round or cut to another shape.
pages-add-shape = Фігура
# A shape or a curved line of the writer's own, drawn point by point.
pages-add-freeform = Довільна фігура
# A box that waits for an image, or for an element, to be dragged into it; it prints nothing until then.
pages-add-image-frame = Блок зображення
pages-add-element-frame = Блок елемента
# The last entry of that menu: a page. Where it can be put in more places than one, these stand under it.
pages-add-page = Сторінка
# The title of the dialog in which the picture to be drawn on a page is chosen.
pages-add-picture-choose = Виберіть зображення

# A picture was drawn on a page that has no text of the document on it to put it into.

## The boxes that a text runs through.

# Of the boxes that the text of an element runs through, the one that is chosen: "Box 2 of 3".
pages-box-of = Блок { $number } з { $count }
# On the button beside that: the boxes are pressed in the order the text is to run through them.
pages-order = Порядок
# Beside "Box 2 of 3": takes the box before it in the order the text runs, or the one after.
pages-box-previous = Попередній
pages-box-next = Наступний
# A switch: a line is shown over the pages from each of these boxes to the next.
pages-between = Лінія між блоками
# Over the pages, after Go on in another box is pressed: the box is waited for.
pages-go-on-press = Клацніть блок або накресліть новий
# Over the pages, while the colour is waited for that is to be transparent in an image.
pages-pick-press = Клацніть колір у зображенні

## On which of its pages a box is that comes on many.

# Switches: no page before this one has the box; and no page after it.
pages-begins-here = Починається тут
    .also = перша, початок, з цієї сторінки
pages-ends-here = Закінчується тут
    .also = остання, кінець, до цієї сторінки
# How each is told of among what was adjusted on a page by hand. The box is not on that page and those after it, or not on that page alone.
pages-told-stops-here = Звідси й далі немає
pages-told-out-here = Немає на цій сторінці
# Of a box that was taken out of a page, in the list of what lies on it: has it there again.
pages-put-back = Повернути на місце
# Where an adjustment of a box holds: in every box that contains the element $name.
pages-all-boxes-of = Усі блоки елемента «{ $name }»
# While the order of the boxes is said anew: what to do, pressing them one after another.
pages-order-press = Клацайте блоки по порядку
# Takes away the order said by hand: the text runs through the pages in their order, and on a page through its boxes as they stand.
pages-order-pages = Порядок сторінок

## Two texts kept in step all through: chosen in the panel of a box of either, by three ways, each of which says first what it found.

# Before what the text of a box is in step with: "In step with [The speech]", or None; and over the list of the texts it can be in step with.
pages-in-step = Паралельний текст
    .also = узгоджено, поруч, тексти один навпроти одного
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = Паралельний текст: { $name }
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = { $one } і { $other }
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = Інші тексти
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = Жоден інший текст не має блоку.
# The first way: the two texts stand on the same pages where they have the same number at a place in the text.
pages-in-step-numbers = Там, де в обох той самий номер
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = Абзац за абзацом
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = Рівномірно між привʼязками
# What the first way found: how many numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] Спільних номерів немає
    [one] { $count } спільний номер
    [few] { $count } спільні номери
    [many] { $count } спільних номерів
   *[other] { $count } спільного номера
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
    [one] { $one } абзац
    [few] { $one } абзаци
    [many] { $one } абзаців
   *[other] { $one } абзацу
  } і { $other }
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] Привʼязок, зроблених вручну, немає
    [one] { $count } привʼязка, зроблена вручну
    [few] { $count } привʼязки, зроблені вручну
    [many] { $count } привʼязок, зроблених вручну
   *[other] { $count } привʼязки, зробленої вручну
  }
# The ways in a few words, where it is told how two texts are in step: "same numbers, paragraph by paragraph".
pages-in-step-short-numbers = ті самі номери
pages-in-step-short-paragraphs = абзац за абзацом
pages-in-step-short-evenly = рівномірно між привʼязками
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name }: { $ways }

## All pages of a document, small, chosen where the zoom is chosen: found, added, taken away and moved.

# In the menu of the zoom, and on its button while they are shown.
pages-all = Усі сторінки
# The field over the list of the pages: what is written is the number of a page, or words of the text it is on.
pages-all-find = Сторінка або текст
# Where words were found, the one gone to among them: "2 of 9".
pages-all-found = { $at } з { $count }
pages-all-not-found = Не знайдено
# Over the pages of the document that were laid out by hand, one by one.
pages-all-laid = Зверстано вручну
# Over the pages after those laid by hand, on which what has no box yet stands as ordinary text.
pages-all-rest = Ще не розміщено
# Beside "Laid by hand": which pages they are.
pages-all-page = сторінка { $page }
pages-all-from-to = сторінки { $first }–{ $last }
# Over the pages: all of them, only those on which something was adjusted by hand, or those with something to look at, as what no longer fits.
pages-all-all = Усі
pages-all-adjusted = Підправлені вручну
pages-all-look = Перевірити
pages-all-none-adjusted = Жодної сторінки не підправлено вручну.
pages-all-none-look = Немає нічого, що слід переглянути.
# The three dots at a page, which open its menu.
pages-all-menu = Більше
# The page is shown with what is said of its design, and other designs for it.
pages-all-design = Макет…

## The design of a page that is taken, in its panel: pressed, the designs of the document are shown as small pages to choose among.

# What a page is made by: its boxes, their places and how they look.
pages-design = Макет
# A page whose design is its own alone, laid by hand, and not one of those the document has.
pages-design-own = Власний
# The last of the small pages: a design of the document made of the page as it is.
pages-design-new = Новий макет
# The small pages, told to those who cannot see them.
pages-design-all = Макети
# Where the design chosen holds, told to those who cannot see it.
pages-design-holds = Де діє
# Where the design chosen holds: for the first page of every element of a level or an other part, $division by what the document calls it, "chapter".
pages-design-first-of-every = Перша сторінка кожного елемента: { $division }
# Over the field in which the writer names a design made of the page.
pages-design-of-page = Назва макета
pages-design-make = Створити макет
# In a box on a page that waits to be told what it contains; pressed, it is chosen.
pages-design-choose-element = Вибрати елемент

## What is told of a page: what was adjusted on it by hand, a box that is full, and what no longer fits.

# What an adjustment was made at, where it was said of a whole page.
pages-told-page = Сторінка
# An adjustment in the list of those of a page: what it was made at, and the words that stand there. "Line: “likely that he may fall in love…”"
pages-told-of = { $what }: «{ $words }»
# Of a box in the list: it was drawn on this page by hand.
pages-told-drawn = Накреслено на цій сторінці
# Of a picture placed on a page by hand, in the list of what was adjusted on it.
pages-told-placed = Розміщено на цій сторінці
# What was said of an adjustment: a setting was asked to be more, or less, than the design has it.
pages-told-more = { $setting }: більше
pages-told-less = { $setting }: менше
# What was said of a space: its width was fixed. $value is a length, "1.9 pt".
pages-told-fixed = Закріплено: { $value }
# What was said of an adjustment: a setting and what it was set to.
pages-told-set = { $setting }: { $value }
# The heading of the list of what was adjusted by hand on a page, or in the whole document.
pages-told-adjusted = Підправлено вручну
# The heading of those adjustments of the elements on a page that do nothing now, as the line or the paragraph they were asked of has other words, or the line another width.
pages-told-asleep = Зараз не діє
# Why one does nothing now.
pages-told-asleep-words = Відтоді змінилися слова.
pages-told-asleep-font = Відтоді змінився шрифт.
pages-told-asleep-size = Відтоді змінився розмір шрифту.
pages-told-asleep-width = Рядок тепер іншої ширини.
# Under the list of a page: how many adjustments by hand act on the pages of the whole document, and on how many pages. Pressed, they are all listed, by page.
pages-told-whole = Весь документ: { $count } на { $pages ->
    [one] { $pages } сторінці
    [few] { $pages } сторінках
    [many] { $pages } сторінках
   *[other] { $pages } сторінки
}
# Back from the whole document to the list of the page that is taken.
pages-told-this-page = Ця сторінка
# Beside a box that has more to carry than it has room for. $name is the element it contains.
pages-told-full-lines = Цей блок заповнено. { $count ->
    [one] { $count } рядок елемента «{ $name }» не вмістився й не друкується.
    [few] { $count } рядки елемента «{ $name }» не вмістилися й не друкуються.
    [many] { $count } рядків елемента «{ $name }» не вмістилися й не друкуються.
   *[other] { $count } рядка елемента «{ $name }» не вмістилося й не друкується.
}
pages-told-full-lines-plain = Цей блок заповнено. { $count ->
    [one] { $count } рядок не вмістився й не друкується.
    [few] { $count } рядки не вмістилися й не друкуються.
    [many] { $count } рядків не вмістилися й не друкуються.
   *[other] { $count } рядка не вмістилося й не друкується.
}
pages-told-full-others = Цей блок заповнено: { $count ->
    [one] { $count } зображення або таблиця в ньому не має місця й не друкується.
    [few] { $count } зображення або таблиці в ньому не мають місця й не друкуються.
    [many] { $count } зображень або таблиць у ньому не мають місця й не друкуються.
   *[other] { $count } зображення або таблиці в ньому не має місця й не друкується.
}
pages-told-full-wide = Цей блок заповнено: одне зі слів у ньому ширше за свій рядок.
pages-told-full = Цей блок заповнено.
# Beside where the running text would go on, where no page from here has a box for it.
pages-told-no-box = Звідси й далі для тексту немає блоку. Решта не друкується.
# Of the box that is chosen, how much of its text has no room and is not printed.
pages-left-over = { $count ->
    [one] { $count } рядок не вмістився
    [few] { $count } рядки не вмістилися
    [many] { $count } рядків не вмістилися
   *[other] { $count } рядка не вмістилося
}
pages-left-over-others = { $count ->
    [one] { $count } зображення або таблиця не вмістилися
    [few] { $count } зображення або таблиці не вмістилися
    [many] { $count } зображень або таблиць не вмістилися
   *[other] { $count } зображення або таблиці не вмістилося
}
# The ways to mend a box that is full, where what is in it cannot go on in another.
pages-told-larger = Збільшити блок
pages-told-smaller-text = Зменшити текст
# Leaves what is told as it is: the words go, and the mark stays.
pages-told-leave = Прибрати
# Beside a heading that something adjusted by hand has left alone at the foot of a page.
pages-told-heading = Заголовок «{ $name }» тепер стоїть сам, а його текст — на наступній сторінці.
# The same, of a paragraph that is to stand with the next and is no heading.
pages-told-with-next = Це має стояти разом із тим, що йде далі, а тепер стоїть окремо: те перейшло на наступну сторінку.
pages-told-foot = Унизу сторінки стоїть замало рядків цього абзацу, решта — на наступній.
pages-told-head = Угорі сторінки стоїть замало рядків цього абзацу, решта — на попередній.
pages-told-divided = Цей абзац не слід розривати, а тепер його поділено між двома сторінками.
pages-told-later = Зображення або таблиця, вставлені тут, не вмістилися й стоять на одній із наступних сторінок.
# Of a page that ends before what begins a new page, with fewer lines than may stand alone there.
pages-told-end = На цій сторінці, останній перед новою, залишилося замало рядків.
# Of something of the running text that has no room on any page and stands past its foot all the same; $what: table, picture, formula or text.
pages-told-past = { $what ->
    [table] Ця таблиця
    [picture] Це зображення
    [formula] Це рівняння
   *[text] Цей текст
} не вміщується на жодній сторінці й виступає за нижній край сторінки.
# Of a table turned on its side whose head and first row are higher than the page is wide.
pages-told-past-turned = Заголовок і перший рядок цієї повернутої на бік таблиці вищі, ніж сторінка завширшки, і виступають за її край.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
pages-told-past-wide = Це рівняння ширше за свій блок і виступає за його край.
# Of the text of one part that an image of another part, on the page that faces it, reaches over the fold; $page is that of the image.
pages-told-covered = Зображення на сторінці { $page } заходить за згин на цей текст.
# The ways to mend what no longer fits.
pages-told-heading-too = Перемістити й заголовок
pages-told-line-too = Перемістити й рядок
pages-told-all-next = Перемістити все на наступну сторінку
pages-told-picture-lower = Зменшити висоту зображення
pages-told-picture-smaller = Зменшити зображення

## Keep the pages, a switch at the end of the bar of the pages: where each page
## begins is kept as it is, and what is changed later is made up for nearby, by
## setting a paragraph a line shorter or longer where that does not make it look
## worse. Where it cannot, the pages after it move. While the pages are kept, a
## list beside them says what was done.

pages-keep = Зберігати поділ на сторінки
# The title of that list.
pages-kept-since = Відколи збережено поділ
# The words of a paragraph on a page were set a little closer together, so that it has one line less and the page ends where it did.
pages-kept-closer = Сторінка { $page }: абзац набрано ледь щільніше, на рядок менше
# The same, a little further apart, so that it has one line more.
pages-kept-wider = Сторінка { $page }: абзац набрано ледь ширше, на рядок більше
# The same two, done so that a line or two at the end of a chapter, or of what else ends before a new page, are not left alone at the top of the next page.
pages-kept-closer-end = Сторінка { $page }: абзац набрано ледь щільніше, на рядок менше, щоб на жодній останній сторінці не було замало рядків
pages-kept-wider-end = Сторінка { $page }: абзац набрано ледь ширше, на рядок більше, щоб на жодній останній сторінці не було замало рядків
# The same two, done so that the text of two pages that face each other ends at one height.
pages-kept-closer-even = Сторінка { $page }: абзац набрано ледь щільніше, на рядок менше, щоб суміжні сторінки закінчувалися на одній висоті
pages-kept-wider-even = Сторінка { $page }: абзац набрано ледь ширше, на рядок більше, щоб суміжні сторінки закінчувалися на одній висоті
# The pages could not be held where they were: they now begin elsewhere in the text.
pages-kept-moved = Сторінки { $first }–{ $last } зсунулися
pages-kept-moved-one = Сторінка { $page } зсунулася
pages-kept-still = Жодна сторінка не зсунулася

## The numbers of pages, said at the number of a page and from an element (sketches 32 and 32a).
pages-numbers = Номери сторінок
# In the menu of an element.
pages-numbers-of = Номери сторінок…
# Over what is said from an element.
pages-numbers-from-element = Номери сторінок від елемента «{ $name }»
pages-numbers-shown = Показувати
pages-numbers-counted = Рахувати
# The number of the page that is taken.
pages-numbers-this-page = Ця сторінка —
# Of an element.
pages-numbers-first-page = Його перша сторінка —
# The number that the first page has, among what goes with a document type.
pages-numbers-first = Перший номер
# How the numbers are written: 1, 2, 3 or i, ii, iii, or an example of one's own.
pages-numbers-written = Формат
pages-numbers-own = Ваш власний…
pages-numbers-holds = Де діє
pages-numbers-hold-page = Ця сторінка
pages-numbers-hold-on = Звідси й далі
pages-numbers-hold-in = В елементі «{ $name }»
# Every element of a level or an other part, by what the writer calls it.
pages-numbers-hold-every = Усюди: { $part }
pages-numbers-hold-levels = Від початку рівнів
pages-numbers-hold-all = Усі сторінки
pages-numbers-in-document = У цьому документі
# A place in the list of what is said: a page by its number.
pages-numbers-page = Сторінка { $page }
pages-numbers-not-shown = не показано
pages-numbers-not-counted = не раховано
pages-numbers-from = від { $from }
# The numbers that a place gives, and from which: “1, 2, 3, from 1”.
pages-numbers-shows-from = { $shows }, від { $from }
