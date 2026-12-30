# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Не удалось прочитать документы

## The view of a document

project-open-failed = Не удалось открыть документ
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Не удалось открыть документ.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Этот документ записан более поздней версией Glaukopis. Обновите Glaukopis, чтобы открыть его.
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = Этот документ остаётся таким, каким его записала прежняя версия Glaukopis: он не преобразован, поэтому открыть его нельзя. В нём ничего не изменено.
# The same on a phone, which converts nothing.
project-earlier-phone = Этот документ записан прежней версией Glaukopis. Сначала откройте его на компьютере.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Документы прежней версии
project-shaping-message = { $count ->
    [1] Один документ создан прежней версией Glaukopis. Сейчас он будет преобразован для этой версии, а каким он был, сохранится среди его прежних версий.
    [one] { $count } документ создан прежней версией Glaukopis. Сейчас они будут преобразованы для этой версии, а какими они были, сохранится среди прежних версий каждого.
    [few] { $count } документа созданы прежней версией Glaukopis. Сейчас они будут преобразованы для этой версии, а какими они были, сохранится среди прежних версий каждого.
    [many] { $count } документов созданы прежней версией Glaukopis. Сейчас они будут преобразованы для этой версии, а какими они были, сохранится среди прежних версий каждого.
   *[other] { $count } документа созданы прежней версией Glaukopis. Сейчас они будут преобразованы для этой версии, а какими они были, сохранится среди прежних версий каждого.
}
project-shaping-convert = Преобразовать
project-shaping-quit = Выйти
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = Просмотр документов
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = Преобразование документов: { $done } из { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = Ожидание других ваших компьютеров, чтобы ничего из присланного ими не пропало
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
    [one] Не удалось преобразовать { $count } документ
    [few] Не удалось преобразовать { $count } документа
    [many] Не удалось преобразовать { $count } документов
   *[other] Не удалось преобразовать { $count } документа
}
project-shaping-failed-message = { $count ->
    [1] Он сохраняется таким, каким был; новая попытка будет, когда его откроют.
    [one] Они сохраняются такими, какими были; новая попытка с каждым будет, когда его откроют.
    [few] Они сохраняются такими, какими были; новая попытка с каждым будет, когда его откроют.
    [many] Они сохраняются такими, какими были; новая попытка с каждым будет, когда его откроют.
   *[other] Они сохраняются такими, какими были; новая попытка с каждым будет, когда его откроют.
}
project-shaping-go-on = Продолжить
project-fetching = Получение документа
project-fetching-on-the-way = Он идёт с сервера.
project-not-saved = Не сохранено
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = Не удалось сохранить последние изменения в документе «{ $name }». Он останется открытым, пока они не сохранятся.
project-redo = Повторить
project-view-this = Режим этого документа
project-diagram = Схема
project-text = Текст
project-one-at-a-time = По одной
project-side-by-side = Разделить окно
# The menu of the Split view button: what the second side shows.
project-beside-this = Этот элемент, схемой и текстом
project-beside-element = Другой элемент…
project-beside-project = Другой документ…
project-beside-element-title = Рядом: выберите элемент
project-beside-show = Показать рядом
project-beside-title = Рядом: выберите документ
project-close-side = Закрыть сторону
project-references = Источники
project-pictures = Изображения
project-side-tabs = Что показывает панель документа
project-between-maps = Между двумя сторонами
project-between-pictures = Между сторонами и изображениями
project-between-references = Между сторонами и панелью документа

## When the sharing ends from the other side

project-unshared = Документ больше не совместный
project-unshared-this = Этот документ больше не совместный
project-left-out = Вы больше не среди участников
project-unshared-unfetched = Он не был получен, так что на этом компьютере от него ничего нет.
project-unshared-not-removed = Документ не был получен, и убрать его из списка документов не удалось
project-unshared-kept = Тот, кто им поделился, убрал его с сервера. Документ остаётся у вас таким, какой он сейчас, и вы можете работать над ним дальше сами.
project-left-out-kept = Документ остаётся у вас таким, какой он сейчас, и вы можете работать над ним дальше сами. То, что остальные напишут после этого, до вас не дойдёт.
project-understood = Понятно

## Files dropped on the document

project-drop-picture = Перетащите изображение на элемент, к которому оно относится
project-cited-in = { $count ->
    [one] { $count } источник цитируется в «{ $name }»
    [few] { $count } источника цитируются в «{ $name }»
    [many] { $count } источников цитируются в «{ $name }»
   *[other] { $count } источника цитируются в «{ $name }»
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] { $count } источник цитируется в элементе
    [few] { $count } источника цитируются в элементе
    [many] { $count } источников цитируются в элементе
   *[other] { $count } источника цитируются в элементе
}

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Без названия
project-where = Где вы сейчас
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Выше, к элементу «{ $name }» · Alt+Shift+стрелка вверх
# Up to the element over the one in view: the arrow before the path over a side, the item in the menu of the element in view, and the small round button by it in the diagram.
project-leave-map = Выше, к элементу «{ $name }»
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }, вы им делитесь
project-badge-joined = { $name }, вы присоединились
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = Копировать в документ «{ $name }»
project-move-to-project = Переместить в документ «{ $name }»
project-document-into = Загрузить в него файл…
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Откуда он…
project-from-title = Откуда элемент «{ $name }»
project-copied-to = Скопировано в «{ $name }»
project-moved-to = Перемещено в «{ $name }»
project-other-projects = Другие документы
project-send-failed = Не удалось записать в документ «{ $project }». Здесь ничего не изменено.
project-send-no-element = Этого элемента в том документе больше нет.

## What is done to elements, in the diagram and in the text

project-write-text = Писать его текст
project-associate = Связать с…
project-leave-out = Не печатается
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = Только в блоках
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Название как заголовок
project-printed-usual = Как в документе
project-printed-yes = Показано
project-printed-no = Не показано
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Набирать как
# Of the top of a project: a part is put in under it.
project-insert-part = Часть
project-set-as-stands = По месту, где стоит
project-set-as-levels = Уровни
project-set-as-others = Другие части
project-set-as-more = Ещё…
project-set-as-own = Своя часть…
project-set-as-own-title = Своя часть
project-set-as-own-called = Название
project-set-as-own-create = Создать
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Номер
project-number-usual = Как в документе
project-number-yes = С номером
project-number-no = Без номера
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Копировать в
project-cut = Вырезать
project-join = Соединить
project-joined = { $count ->
    [one] Соединён { $count } элемент
    [few] Соединены { $count } элемента
    [many] Соединено { $count } элементов
   *[other] Соединены { $count } элемента
}
project-cut-not-removed = Вырезанное вставлено, но убрать его из документа, откуда оно взято, не удалось
project-copy = Копировать
# Pasting what was copied under the element the menu is of.
project-paste-under = Вставить под него
project-move-to = Переместить в
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Выбрать место…
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [1] Куда копировать элемент «{ $name }»
    [one] Куда копировать { $count } элемент
    [few] Куда копировать { $count } элемента
    [many] Куда копировать { $count } элементов
   *[other] Куда копировать { $count } элемента
}
project-pick-move-title = { $count ->
    [1] Куда переместить элемент «{ $name }»
    [one] Куда переместить { $count } элемент
    [few] Куда переместить { $count } элемента
    [many] Куда переместить { $count } элементов
   *[other] Куда переместить { $count } элемента
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Копировать сюда
project-pick-move = Переместить сюда
project-pick-find = Найти элемент по названию
project-pick-none = Элемента с таким названием нет
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = Элемент нельзя поместить в него самого или в то, что под ним
project-tidy-branch = Упорядочить эту ветвь
project-place-automatically = Разместить автоматически
project-itself-stays = Сам документ остаётся
project-itself-stays-detail = Удалить документ можно из списка.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] «{ $name }» удалён
    [one] «{ $name }» удалён вместе с { $under } элементом под ним
    [few] «{ $name }» удалён вместе с { $under } элементами под ним
    [many] «{ $name }» удалён вместе с { $under } элементами под ним
   *[other] «{ $name }» удалён вместе с { $under } элементами под ним
}
project-deleted-many = { $count ->
    [one] Удалён { $count } элемент
    [few] Удалены { $count } элемента
    [many] Удалено { $count } элементов
   *[other] Удалены { $count } элемента
}

project-delete-busy-title = Здесь кто-то пишет
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] работает
    [few] работают
    [many] работают
   *[other] работают
} в том, что будет удалено. То, что там сейчас пишется, пропадёт вместе с ним, и вернуть это будет нельзя.
project-delete-busy-confirm = Всё равно удалить

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Элемент
project-name-placeholder = Название
project-write-here = Пишите здесь. Введите @, чтобы сослаться.
project-words = { $count ->
    [one] { $count } слово
    [few] { $count } слова
    [many] { $count } слов
   *[other] { $count } слова
}
project-read-on = Двойной щелчок — читать дальше
project-left-out-of-document = Не печатается

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Цитируемые
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Использованные
# The second choice of both lists.
project-all = Все
project-nothing-found = Ничего не найдено
project-edit-reference = Изменить источник…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Добавить источники
project-which-references = Какие источники
project-search-references = Поиск источников
project-library-empty = Источников пока нет
project-library-empty-hint = Добавьте источник или импортируйте те, что у вас есть.
project-no-references = Источников пока нет
project-no-references-hint = То, на что вы ссылаетесь при письме, перечислено здесь. Чтобы сослаться, выберите «Сослаться» над текстом или введите @.
project-cited-in-heading = Цитируется в
project-not-cited = В этом документе не цитируется.
project-references-drag = Перетащите источник в текст, чтобы сослаться на него там, или на элемент, чтобы сослаться в конце его текста.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } из этого документа нет среди ваших источников.
    [few] { $count } из этого документа нет среди ваших источников.
    [many] { $count } из этого документа нет среди ваших источников.
   *[other] { $count } из этого документа нет среди ваших источников.
}
project-open-picture = Открыть…
project-put-into-text = Вставить в текст
project-add-pictures = Добавить изображения из файлов
project-which-pictures = Какие изображения
project-search-pictures = Поиск изображений
project-a-picture = Изображение
project-not-on-computer = Нет на этом компьютере
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Без описания
project-no-pictures = Изображений пока нет
project-no-pictures-hint = Здесь перечислены изображения из текстов документа. Все изображения среди ваших файлов — под «Все».
project-pictures-drag = Перетащите изображение в текст, чтобы поставить его там, или на элемент, чтобы поставить его в конце его текста.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } из этого документа нет на этом компьютере.
    [few] { $count } из этого документа нет на этом компьютере.
    [many] { $count } из этого документа нет на этом компьютере.
   *[other] { $count } из этого документа нет на этом компьютере.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } элемент
    [few] { $count } элемента
    [many] { $count } элементов
   *[other] { $count } элемента
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } здесь
project-link-placeholder = Слова
project-link-label = Слова связи
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Стрелка
project-link-arrow-none = Нет
# An arrow that points at the element named.
project-link-arrow-to = К элементу «{ $name }»
project-link-arrow-both = В обе стороны
project-link-colour = Цвет
project-link-colour-none = Нет

## A copy and its original.
copy-title = Копия и оригинал
copy-from = Скопировано из «{ $name }»
copy-original-changed = Оригинал изменился с тех пор, как был скопирован, или с тех пор, как это видели в последний раз.
copy-original-same = Оригинал таков, каким был при копировании.
copy-original-unknown = Изменился ли оригинал с тех пор, как был скопирован, неизвестно: копия сделана до того, как это стали сохранять.
copy-original-gone = Оригинала больше нет.
copy-how-shown = Ниже зачёркнуто то, что есть только в оригинале, и отмечено то, что есть только в этой копии.
copy-alike = Их названия и тексты совпадают. Они могут различаться в том, что не слова: ссылки, изображения, начертания.
copy-only-original = Только в оригинале
copy-only-copy = Только в этой копии
copy-go = Перейти к оригиналу
copy-seen = Оставить эту копию как есть
copy-take = Взять название и текст оригинала
copy-changed-mark = Оригинал изменился с тех пор, как это было скопировано
copy-compare = Сравнить с оригиналом…
copy-copied-from = Скопировано из «{ $name }»
copy-copied-from-changed = Скопировано из «{ $name }», где с тех пор есть изменения

## How far the writing of an element has come, as its writer says.
status = Статус
status-idea = Замысел
status-draft = Черновик
status-done = Готово
status-none = Без статуса
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count ->
    [one] { $count } слово
    [few] { $count } слова
    [many] { $count } слов
   *[other] { $count } слова
}
status-count-idea = { $count ->
    [one] { $count } замысел
    [few] { $count } замысла
    [many] { $count } замыслов
   *[other] { $count } замысла
}
status-count-draft = { $count ->
    [one] { $count } черновик
    [few] { $count } черновика
    [many] { $count } черновиков
   *[other] { $count } черновика
}
status-count-done = { $count } готово
# The words of the drafts and of what is done, in a document.
status-words-written = { $count ->
    [one] { $count } слово написано
    [few] { $count } слова написано
    [many] { $count } слов написано
   *[other] { $count } слова написано
}
status-progress = Ход работы

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Остальной путь
project-switch-sides = Поменять стороны местами

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Документ
project-badge-offline = сервер недоступен
project-badge-refused = сервер не принимает последние изменения

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Напечатать…
project-bar-export = Экспортировать…
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Напечатать брошюрой…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Вёрстка страниц…

## Fewer words, stage 2 (agent "chrome")

project-add-child = Добавить дочерний элемент
project-add-sibling = Добавить соседний элемент
project-delete-promote = Удалить, подняв подэлементы
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Удалить, сохранив текст
project-delete-keep-all = Удалить, сохранив текст и подэлементы
project-delete-with = Удалить вместе с подэлементами

## A file shown in a side of the window (2026-10-26).

project-show-file = Показать файл
# Where a work has several files: one item for each, by its name.
project-show-file-named = Показать файл «{ $name }»
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Документ другой стороны

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Среди ваших файлов нет изображений
project-library-no-images-hint = Добавьте изображения из файлов или перетащите их в текст.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Вкладки документа
project-beside-surface = Доска

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Верстать отсюда
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = Новые тексты — сюда
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Верстать отсюда
