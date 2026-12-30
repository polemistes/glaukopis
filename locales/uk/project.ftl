# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Не вдалося прочитати документи

## The view of a document

project-open-failed = Не вдалося відкрити документ
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Не вдалося відкрити документ.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Цей документ записала новіша версія Glaukopis. Оновіть Glaukopis, щоб відкрити його.
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = Цей документ такий, яким його записала давніша версія Glaukopis, і його не перетворено, тому відкрити його не можна. У ньому нічого не змінено.
# The same on a phone, which converts nothing.
project-earlier-phone = Цей документ записала давніша версія Glaukopis. Спершу відкрийте його на компʼютері.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Документи з давнішої версії
project-shaping-message = { $count ->
    [1] { $count } документ створено в давнішій версії Glaukopis. Зараз його буде перетворено для цієї версії, а таким, як був, він збережеться серед своїх давніших версій.
    [one] { $count } документ створено в давнішій версії Glaukopis. Зараз їх буде перетворено для цієї версії, а таким, як був, кожен збережеться серед своїх давніших версій.
    [few] { $count } документи створено в давнішій версії Glaukopis. Зараз їх буде перетворено для цієї версії, а таким, як був, кожен збережеться серед своїх давніших версій.
    [many] { $count } документів створено в давнішій версії Glaukopis. Зараз їх буде перетворено для цієї версії, а таким, як був, кожен збережеться серед своїх давніших версій.
   *[other] { $count } документа створено в давнішій версії Glaukopis. Зараз їх буде перетворено для цієї версії, а таким, як був, кожен збережеться серед своїх давніших версій.
}
project-shaping-convert = Перетворити
project-shaping-quit = Вийти
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = Перегляд документів
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = Перетворення документів: { $done } з { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = Очікування ваших інших компʼютерів, щоб нічого з надісланого ними не пропустити
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
    [one] { $count } документ не вдалося перетворити
    [few] { $count } документи не вдалося перетворити
    [many] { $count } документів не вдалося перетворити
   *[other] { $count } документа не вдалося перетворити
}
project-shaping-failed-message = { $count ->
    [1] Він зберігається таким, як був; нова спроба буде, коли його відкриють.
    [one] Вони зберігаються такими, як були; нова спроба буде, коли їх відкриють.
    [few] Вони зберігаються такими, як були; нова спроба буде, коли їх відкриють.
    [many] Вони зберігаються такими, як були; нова спроба буде, коли їх відкриють.
   *[other] Вони зберігаються такими, як були; нова спроба буде, коли їх відкриють.
}
project-shaping-go-on = Далі
project-fetching = Отримання документа
project-fetching-on-the-way = Він уже йде із сервера.
project-not-saved = Не збережено
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = Останні зміни в документі «{ $name }» не вдалося зберегти. Він залишається відкритим, доки їх не збережено.
project-redo = Повторити дію
project-view-this = Вигляд цього документа
project-diagram = Схема
project-text = Текст
project-one-at-a-time = По одному
project-side-by-side = Поділити вікно
# The menu of the Split view button: what the second side shows.
project-beside-this = Цей елемент, як схема й текст
project-beside-element = Інший елемент…
project-beside-project = Інший документ…
project-beside-element-title = Поруч: виберіть елемент
project-beside-show = Показати поруч
project-beside-title = Поруч: виберіть документ
project-close-side = Закрити цей бік
project-references = Джерела
project-pictures = Зображення
project-side-tabs = Що показує панель документа
project-between-maps = Між двома боками
project-between-pictures = Між боками й зображеннями
project-between-references = Між боками й панеллю документа

## When the sharing ends from the other side

project-unshared = Документ більше не спільний
project-unshared-this = Цей документ більше не спільний
project-left-out = Ви більше не серед співавторів
project-unshared-unfetched = Його не було отримано, тож на цьому компʼютері нічого з нього немає.
project-unshared-not-removed = Документ не було отримано, і його не вдалося прибрати зі списку документів
project-unshared-kept = Той, хто ним поділився, забрав його із сервера. Документ залишається у вас таким, як є тепер, і ви можете працювати над ним далі самі.
project-left-out-kept = Документ залишається у вас таким, як є тепер, і ви можете працювати над ним далі самі. Те, що інші напишуть після цього, до вас не дійде.
project-understood = Зрозуміло

## Files dropped on the document

project-drop-picture = Киньте зображення на елемент, якому воно належить
project-cited-in = { $count ->
    [one] { $count } джерело процитовано в елементі «{ $name }»
    [few] { $count } джерела процитовано в елементі «{ $name }»
    [many] { $count } джерел процитовано в елементі «{ $name }»
   *[other] { $count } джерела процитовано в елементі «{ $name }»
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] { $count } джерело процитовано в елементі
    [few] { $count } джерела процитовано в елементі
    [many] { $count } джерел процитовано в елементі
   *[other] { $count } джерела процитовано в елементі
}

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Без назви
project-where = Де ви
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Угору до «{ $name }» · Alt+Shift+стрілка вгору
# Up to the element over the one in view: the arrow before the path over a side, the item in the menu of the element in view, and the small round button by it in the diagram.
project-leave-map = Угору до «{ $name }»
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }, ви цим ділитеся
project-badge-joined = { $name }, ви приєдналися
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = Копіювати до документа «{ $name }»
project-move-to-project = Перемістити до документа «{ $name }»
project-document-into = Внести в нього файл…
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Звідки він узявся…
project-from-title = Звідки взявся елемент «{ $name }»
project-copied-to = Скопійовано до «{ $name }»
project-moved-to = Переміщено до «{ $name }»
project-other-projects = Інші документи
project-send-failed = Не вдалося записати в документ «{ $project }». Тут нічого не змінено.
project-send-no-element = Цього елемента в тому документі вже немає.

## What is done to elements, in the diagram and in the text

project-write-text = Писати його текст
project-associate = Повʼязати з…
project-leave-out = Не друкується
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = Лише в блоках
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Назва як заголовок
project-printed-usual = Як визначає документ
project-printed-yes = Показано
project-printed-no = Не показано
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Задати як
# Of the top of a project: a part is put in under it.
project-insert-part = Частина
project-set-as-stands = За своїм місцем
project-set-as-levels = Рівні
project-set-as-others = Інші частини
project-set-as-more = Більше…
project-set-as-own = Власна частина…
project-set-as-own-title = Власна частина
project-set-as-own-called = Назва
project-set-as-own-create = Створити
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Номер
project-number-usual = Як у документі
project-number-yes = З номером
project-number-no = Без номера
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Копіювати до
project-cut = Вирізати
project-join = Зʼєднати
project-joined = { $count ->
    [one] Зʼєднано { $count } елемент
    [few] Зʼєднано { $count } елементи
    [many] Зʼєднано { $count } елементів
   *[other] Зʼєднано { $count } елемента
}
project-cut-not-removed = Вирізане вставлено, але його не вдалося забрати з документа, звідки воно походить
project-copy = Копіювати
# Pasting what was copied under the element the menu is of.
project-paste-under = Вставити під ним
project-move-to = Перемістити до
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Вибрати куди…
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [1] Копіювати «{ $name }» до
    [one] Копіювати { $count } елемент до
    [few] Копіювати { $count } елементи до
    [many] Копіювати { $count } елементів до
   *[other] Копіювати { $count } елемента до
}
project-pick-move-title = { $count ->
    [1] Перемістити «{ $name }» до
    [one] Перемістити { $count } елемент до
    [few] Перемістити { $count } елементи до
    [many] Перемістити { $count } елементів до
   *[other] Перемістити { $count } елемента до
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Копіювати сюди
project-pick-move = Перемістити сюди
project-pick-find = Знайти елемент за назвою
project-pick-none = Жоден елемент не має такої назви
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = Елемент не можна помістити в нього самого чи в те, що під ним
project-tidy-branch = Упорядкувати цю гілку
project-place-automatically = Розмістити автоматично
project-itself-stays = Сам документ залишається
project-itself-stays-detail = Документ видаляють зі списку.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] «{ $name }» видалено
    [one] «{ $name }» видалено разом із { $under } елементом під ним
    [few] «{ $name }» видалено разом із { $under } елементами під ним
    [many] «{ $name }» видалено разом із { $under } елементами під ним
   *[other] «{ $name }» видалено разом із { $under } елементами під ним
}
project-deleted-many = { $count ->
    [one] Видалено { $count } елемент
    [few] Видалено { $count } елементи
    [many] Видалено { $count } елементів
   *[other] Видалено { $count } елемента
}

project-delete-busy-title = Тут хтось пише
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] працює
    [few] працюють
    [many] працюють
   *[other] працюють
} над тим, що буде видалено. Те, що там пишеться зараз, пропаде разом із ним, і повернути це не можна.
project-delete-busy-confirm = Усе одно видалити

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Елемент
project-name-placeholder = Назва
project-write-here = Пишіть тут. Наберіть @, щоб цитувати.
project-words = { $count ->
    [one] { $count } слово
    [few] { $count } слова
    [many] { $count } слів
   *[other] { $count } слова
}
project-read-on = Двічі клацніть, щоб читати далі
project-left-out-of-document = Не друкується

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Цитовані
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Використані
# The second choice of both lists.
project-all = Усі
project-nothing-found = Нічого не знайдено
project-edit-reference = Редагувати джерело…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Додати джерела
project-which-references = Які джерела
project-search-references = Шукати джерела
project-library-empty = Джерел ще немає
project-library-empty-hint = Додайте джерело або імпортуйте ті, що маєте.
project-no-references = Джерел ще немає
project-no-references-hint = Те, що ви цитуєте під час письма, перелічено тут. Щоб процитувати, виберіть «Цитувати» над текстом або наберіть @.
project-cited-in-heading = Цитується в
project-not-cited = Не цитується в цьому документі.
project-references-drag = Перетягніть джерело в текст, щоб процитувати його там, або на елемент, щоб процитувати в кінці його тексту.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } із цього документа немає серед ваших джерел.
    [few] { $count } із цього документа немає серед ваших джерел.
    [many] { $count } із цього документа немає серед ваших джерел.
   *[other] { $count } із цього документа немає серед ваших джерел.
}
project-open-picture = Відкрити…
project-put-into-text = Вставити в текст
project-add-pictures = Додати зображення з файлів
project-which-pictures = Які зображення
project-search-pictures = Шукати зображення
project-a-picture = Зображення
project-not-on-computer = Немає на цьому компʼютері
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Без опису
project-no-pictures = Зображень ще немає
project-no-pictures-hint = Тут перелічено зображення з текстів документа. Усі зображення з ваших файлів — під «Усі».
project-pictures-drag = Перетягніть зображення в текст, щоб вставити його там, або на елемент, щоб поставити його в кінці тексту елемента.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } із цього документа немає на цьому компʼютері.
    [few] { $count } із цього документа немає на цьому компʼютері.
    [many] { $count } із цього документа немає на цьому компʼютері.
   *[other] { $count } із цього документа немає на цьому компʼютері.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } елемент
    [few] { $count } елементи
    [many] { $count } елементів
   *[other] { $count } елемента
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } тут
project-link-placeholder = Слова
project-link-label = Слова звʼязку
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Стрілка
project-link-arrow-none = Немає
# An arrow that points at the element named.
project-link-arrow-to = До «{ $name }»
project-link-arrow-both = В обидва боки
project-link-colour = Колір
project-link-colour-none = Немає

## A copy and its original.
copy-title = Копія та її оригінал
copy-from = Скопійовано з «{ $name }»
copy-original-changed = Оригінал змінився, відколи його скопійовано або відколи це востаннє бачили.
copy-original-same = Оригінал такий, яким був, коли його скопійовано.
copy-original-unknown = Чи змінився оригінал, відколи його скопійовано, невідомо: копію зроблено раніше, ніж це почали зберігати.
copy-original-gone = Оригіналу більше немає.
copy-how-shown = Нижче закреслено те, що є лише в оригіналі, а позначено те, що є лише в цій копії.
copy-alike = Їхні назви й тексти однакові. Вони можуть різнитися тим, що не є словами: цитуваннями, зображеннями, накресленнями.
copy-only-original = Лише в оригіналі
copy-only-copy = Лише в цій копії
copy-go = Перейти до оригіналу
copy-seen = Залишити цю копію як є
copy-take = Узяти назву й текст оригіналу
copy-changed-mark = Оригінал змінився, відколи це скопійовано
copy-compare = Порівняти з оригіналом…
copy-copied-from = Скопійовано з «{ $name }»
copy-copied-from-changed = Скопійовано з «{ $name }»; відтоді оригінал змінився

## How far the writing of an element has come, as its writer says.
status = Стан
status-idea = Задум
status-draft = Чернетка
status-done = Готово
status-none = Без стану
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count ->
    [one] { $count } слово
    [few] { $count } слова
    [many] { $count } слів
   *[other] { $count } слова
}
status-count-idea = { $count ->
    [one] { $count } задум
    [few] { $count } задуми
    [many] { $count } задумів
   *[other] { $count } задуму
}
status-count-draft = { $count ->
    [one] { $count } чернетка
    [few] { $count } чернетки
    [many] { $count } чернеток
   *[other] { $count } чернетки
}
status-count-done = { $count } готово
# The words of the drafts and of what is done, in a document.
status-words-written = { $count ->
    [one] { $count } слово написано
    [few] { $count } слова написано
    [many] { $count } слів написано
   *[other] { $count } слова написано
}
status-progress = Стан роботи

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Решта шляху
project-switch-sides = Поміняти боки місцями

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Документ
project-badge-offline = сервер недосяжний
project-badge-refused = сервер не приймає останніх змін

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Друкувати…
project-bar-export = Експортувати…
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Надрукувати як брошуру…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Верстання сторінок…

## Fewer words, stage 2 (agent "chrome")

project-add-child = Додати дочірній елемент
project-add-sibling = Додати сусідній елемент
project-delete-promote = Видалити, а дочірні елементи підняти
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Видалити, а текст зберегти
project-delete-keep-all = Видалити, а текст і дочірні елементи зберегти
project-delete-with = Видалити разом із дочірніми елементами

## A file shown in a side of the window (2026-10-26).

project-show-file = Показати файл
# Where a work has several files: one item for each, by its name.
project-show-file-named = Показати «{ $name }»
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Документ з іншого боку

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Серед ваших файлів немає зображень
project-library-no-images-hint = Додайте зображення з файлів або киньте їх на текст.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Вкладки документа
project-beside-surface = Дошка

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Верстати звідси
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = Нові тексти сюди
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Верстати звідси
