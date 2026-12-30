# The documents: the list of them, and what is done with them.

home-join = Присоединиться к совместному документу
home-from-document = Импортировать документ…
home-new = Новый документ

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Ещё
home-search = Найти документ
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Искать в
home-search-last = Искать в последнем документе
home-search-none = Документа с таким названием нет.
home-list-none = Документов нет.

## Folders of documents

home-new-folder = Новая папка
home-folder-rename-title = Переименовать папку
home-folder-name-placeholder = Название папки
home-folder-name-missing = Дайте папке название.
home-menu-move = Переместить в папку
home-menu-out = Вне папок
home-folder-open-at-start = Развёрнута при запуске
home-folder-delete-title = Удалить папку «{ $name }»?
home-folder-delete-message = Папки и документы в ней сохраняются: они поднимаются туда, где была папка.
home-folder-delete-confirm = Удалить папку
home-folder-failed = Этого не удалось сделать с папкой
home-moved-to = «{ $name }» теперь в папке «{ $folder }»
home-moved-out = «{ $name }» теперь вне папок
home-move-failed = Не удалось переместить документ

## The pane at the left, which shows one of three lists

home-lists = Документы, источники и файлы
home-list-documents = Документы
home-list-references = Источники
home-list-files = Файлы
home-pane = Список документов
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = Список
home-pane-between = Между списком и режимом просмотра
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Сейчас он открыт
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Открыть рядом
home-enter-beside = Войти рядом
home-enter = Войти
home-open = Открыть
home-close = Закрыть
home-new-menu = Новый документ, папка, присоединиться или открыть
home-start-recent = Недавно открытые
home-fold = Свернуть
home-unfold = Развернуть
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = Не удалось прочитать
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Здесь пока ничего нет

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = Новый документ здесь
home-owl-new-folder = Новая папка здесь

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Документ из всех документов…
home-map-title = Документ из всех документов
home-map-about = Новый документ: папки как элементы, а под каждой папкой — документы в ней.
home-map-name-default = Документы
home-map-what = Что входит в документ
home-map-names = Только названия
home-map-names-hint = Элемент для каждого документа, с его описанием в качестве текста.
home-map-everything = Со всем содержимым
home-map-everything-hint = Под каждым документом все его элементы с названиями и текстами.
home-map-note = Ссылки сохраняют свои источники. Перекрёстная ссылка на изображение, таблицу или часть в новом документе ни на что не указывает, а комментарии остаются позади.
home-map-reading = Чтение «{ $name }»…
home-map-working = Создание документа…
home-map-make = Создать документ
home-map-failed = Не удалось создать документ

## When there are none yet

home-welcome = Добро пожаловать в Glaukopis
home-welcome-text = Программа для письма, которая идёт от мыслей
home-begin = Начать документ

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Ещё для { $name }
home-deleted-projects = { $count ->
    [one] { $count } удалённый документ
    [few] { $count } удалённых документа
    [many] { $count } удалённых документов
   *[other] { $count } удалённых документа
}

## The menu of a document

home-menu-rename = Переименовать…
home-menu-duplicate = Дублировать…
home-menu-history = Прежние версии…
home-menu-save-file = Экспортировать в файл…
home-menu-save-org = Экспортировать как Org…

## Naming a document

home-rename-title = Переименовать документ
home-duplicate-title = Дублировать документ
home-name = Название
home-name-placeholder = Название
home-name-missing = Дайте документу название.
home-create = Создать
home-duplicate = Дублировать
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, копия
home-failed = Не получилось.

## Deleting a document

home-delete-title = Удалить «{ $name }»?
home-delete-message = Документ перемещается в корзину Glaukopis, откуда его можно вернуть. Ваши источники не затрагиваются.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = Документ перемещается в корзину Glaukopis на ваших компьютерах, откуда его можно вернуть.
home-delete-owner = Документ перемещается в корзину Glaukopis, откуда его можно вернуть. Он остаётся на сервере и у тех, кому вы его открыли; чтобы убрать его с сервера, сначала откройте его и закройте доступ.
home-delete-member = Документ перемещается в корзину Glaukopis, откуда его можно вернуть. У остальных их копии остаются.
home-delete-confirm = Удалить документ
home-deleted = «{ $name }» перемещён в корзину
home-delete-failed = Не удалось удалить документ

## The trash

home-trash-title = Удалённые документы
home-trash-none = Их нет.
home-deleted-ago = Удалён { $ago }
home-restore = Вернуть
home-restored = «{ $name }» снова среди документов
home-restore-failed = Не удалось вернуть документ
home-purge = Удалить навсегда
home-purge-title = Удалить «{ $name }» навсегда?
home-purge-message = После этого содержимое документа вернуть будет нельзя. Ваши источники не затрагиваются.
home-purge-failed = Не удалось удалить документ

## Earlier versions of a document

home-history-title = Прежние версии
home-history-about = Документа «{ $name }». Версия открывается как отдельный документ; этот остаётся как есть.
home-history-none = Пока ни одной не сохранено. Версия сохраняется время от времени, пока вы работаете: часто для недавнего, реже для старого.
home-history-open = Открыть копию
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, на { $day }
home-history-unread = Не удалось прочитать прежние версии
home-history-open-failed = Не удалось открыть эту версию

## A document as one file

home-file-open = Импортировать файл Glaukopis…
home-file-open-title = Импортировать файл Glaukopis
# The kind of file, in the dialog that asks for one.
home-file-filter = Документ Glaukopis
home-file-save-title = Экспортировать документ в файл
home-file-saved = Документ «{ $name }» экспортирован в файл
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Экспортировать документ «{ $name }»
home-whence = Включить происхождение и метаданные
home-whence-export = Экспортировать
home-file-save-failed = Не удалось экспортировать документ в файл
home-file-open-failed = Не удалось импортировать файл документа
home-file-opened = Из файла создан документ «{ $name }»
home-file-opened-added = Из файла создан документ «{ $name }». { $count ->
    [one] К вашим источникам добавлена { $count } работа.
    [few] К вашим источникам добавлены { $count } работы.
    [many] К вашим источникам добавлено { $count } работ.
   *[other] К вашим источникам добавлены { $count } работы.
}
home-file-problems = { $count ->
    [one] { $count } работу не удалось добавить к вашим источникам. На неё ссылаются так, как она записана в файле.
    [few] { $count } работы не удалось добавить к вашим источникам. На них ссылаются так, как они записаны в файле.
    [many] { $count } работ не удалось добавить к вашим источникам. На них ссылаются так, как они записаны в файле.
   *[other] { $count } работы не удалось добавить к вашим источникам. На них ссылаются так, как они записаны в файле.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Цитируемые работы
home-file-references-about = Прежде чем создать документ «{ $name }»: эти работы есть среди ваших источников, но не такие, как в файле.
home-file-in-file = В файле
home-file-same-id = Отличается от вашего источника
home-file-merged = Среди ваших источников, объединена с этой
home-file-what-to-do = Действие
home-file-keep-library = Оставить вашу
home-file-take-file = Взять из файла
home-file-keep-both = Оставить обе
home-file-cite-library = Ссылаться на вашу
home-file-add-another = Добавить из файла как другую работу
home-file-same = { $count ->
    [one] { $count } работа есть среди ваших источников такая же, как в файле.
    [few] { $count } работы есть среди ваших источников такие же, как в файле.
    [many] { $count } работ есть среди ваших источников такие же, как в файле.
   *[other] { $count } работы есть среди ваших источников такие же, как в файле.
}
home-file-added = { $count ->
    [one] { $count } работы нет среди ваших источников; она будет к ним добавлена.
    [few] { $count } работ нет среди ваших источников; они будут к ним добавлены.
    [many] { $count } работ нет среди ваших источников; они будут к ним добавлены.
   *[other] { $count } работы нет среди ваших источников; они будут к ним добавлены.
}
home-file-make = Создать документ

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Импортировать файл Org…
home-org-open-title = Импортировать файл Org
# The kind of file, in the dialog that asks for one.
home-org-filter = Файл Org
home-org-open-failed = Не удалось импортировать файл Org
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
    [one] В нём { $count } непривязанная ссылка.
    [few] В нём { $count } непривязанные ссылки.
    [many] В нём { $count } непривязанных ссылок.
   *[other] В нём { $count } непривязанные ссылки.
}
home-org-save-title = Выберите папку, в которую экспортировать документ как Org
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = Заменить { $files }?
home-org-replace-message = В папке это уже есть и будет потеряно.
home-org-replace = Заменить
home-org-saved = Документ «{ $name }» экспортирован как Org
home-org-save-failed = Не удалось экспортировать документ как Org

## Changes of the home undone and done again
home-redo = Повторить
# What was undone, as the message of the change said it.
home-undone = Отменено: { $what }
home-undo-failed = Отменить это не удалось

## What a change of the home says, with a way back
home-renamed = «{ $old }» теперь называется «{ $name }»
home-project-made = Создан документ «{ $name }»
home-folder-made = Создана папка «{ $name }»
home-moved-many-to = { $count ->
    [one] В папку «{ $folder }» перемещён { $count } документ или папка
    [few] В папку «{ $folder }» перемещено { $count } документа и папки
    [many] В папку «{ $folder }» перемещено { $count } документов и папок
   *[other] В папку «{ $folder }» перемещено { $count } документа и папки
}
home-moved-many-out = { $count ->
    [one] Вне папок теперь { $count } документ или папка
    [few] Вне папок теперь { $count } документа и папки
    [many] Вне папок теперь { $count } документов и папок
   *[other] Вне папок теперь { $count } документа и папки
}
home-folder-deleted = Папка «{ $name }» удалена; то, что в ней было, поднялось выше
home-deleted-many = { $count ->
    [one] Удалено: { $count }
    [few] Удалено: { $count }
    [many] Удалено: { $count }
   *[other] Удалено: { $count }
}
home-not-in-trash = Этого документа больше нет в корзине.
home-folders-delete-title = { $count ->
    [one] Удалить { $count } папку?
    [few] Удалить { $count } папки?
    [many] Удалить { $count } папок?
   *[other] Удалить { $count } папки?
}
home-folders-delete-message = Папки и документы в них сохраняются: они поднимаются туда, где были эти папки.
home-folders-delete-confirm = Удалить папки
home-delete-many-title = { $count ->
    [one] Удалить { $count } документ?
    [few] Удалить { $count } документа?
    [many] Удалить { $count } документов?
   *[other] Удалить { $count } документа?
}
home-delete-many-message = Документы перемещаются в корзину Glaukopis, откуда их можно вернуть. Ваши источники не затрагиваются.
home-delete-many-message-phone = Документы перемещаются в корзину Glaukopis на ваших компьютерах, откуда их можно вернуть.
home-delete-many-shared = Документы перемещаются в корзину Glaukopis, откуда их можно вернуть. Те, что вы открыли другим, остаются на сервере и у остальных.
home-delete-many-confirm = Удалить документы

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Поделиться…

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Импортировать интеллект-карту…
home-mindmap-open-title = Импортировать интеллект-карту
home-mindmap-filter = Интеллект-карта (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = Не удалось импортировать интеллект-карту
home-menu-save-mindmap = Экспортировать как интеллект-карту…
home-mindmap-save-title = Экспортировать документ как интеллект-карту
home-mindmap-filter-freeplane = Freeplane и FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = Документ «{ $name }» экспортирован как интеллект-карта
home-mindmap-save-failed = Не удалось экспортировать документ как интеллект-карту
home-mindmap-not-a-map = «{ $name }» — не интеллект-карта Freeplane, FreeMind или XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = Кое-чему из интеллект-карты нет места в документе, и оно пропущено:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = Кое-чему из документа нет места в интеллект-карте, и оно пропущено:
home-mindmap-left-out-images = { $count ->
    [one] { $count } изображение
    [few] { $count } изображения
    [many] { $count } изображений
   *[other] { $count } изображения
}
home-mindmap-left-out-pictures = { $count ->
    [one] { $count } изображение в тексте; его подпись сохранена
    [few] { $count } изображения в текстах; их подписи сохранены
    [many] { $count } изображений в текстах; их подписи сохранены
   *[other] { $count } изображения в текстах; их подписи сохранены
}
home-mindmap-left-out-clouds = { $count ->
    [one] { $count } облако
    [few] { $count } облака
    [many] { $count } облаков
   *[other] { $count } облака
}
home-mindmap-left-out-summaries = { $count ->
    [one] { $count } сводка
    [few] { $count } сводки
    [many] { $count } сводок
   *[other] { $count } сводки
}
home-mindmap-left-out-boundaries = { $count ->
    [one] { $count } граница
    [few] { $count } границы
    [many] { $count } границ
   *[other] { $count } границы
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] { $count } гиперссылка на веб-страницу или файл
    [few] { $count } гиперссылки на веб-страницы или файлы
    [many] { $count } гиперссылок на веб-страницы или файлы
   *[other] { $count } гиперссылки на веб-страницы или файлы
}
home-mindmap-left-out-icons = { $count ->
    [one] { $count } значок или маркер, которого Glaukopis не знает
    [few] { $count } значка или маркера, которых Glaukopis не знает
    [many] { $count } значков или маркеров, которых Glaukopis не знает
   *[other] { $count } значка или маркера, которых Glaukopis не знает
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] { $count } атрибут, кроме Kind, Time и Left out
    [few] { $count } атрибута, кроме Kind, Time и Left out
    [many] { $count } атрибутов, кроме Kind, Time и Left out
   *[other] { $count } атрибута, кроме Kind, Time и Left out
}
home-mindmap-left-out-labels = { $count ->
    [one] { $count } метка после первой, которая стала частью
    [few] { $count } метки после первой, которая стала частью
    [many] { $count } меток после первой, которая стала частью
   *[other] { $count } метки после первой, которая стала частью
}
home-mindmap-left-out-times = { $count ->
    [one] { $count } время, которое не удалось прочитать
    [few] { $count } времени, которые не удалось прочитать
    [many] { $count } времён, которые не удалось прочитать
   *[other] { $count } времени, которые не удалось прочитать
}
home-mindmap-left-out-associations = { $count ->
    [one] { $count } связь с темой, которой там нет
    [few] { $count } связи с темами, которых там нет
    [many] { $count } связей с темами, которых там нет
   *[other] { $count } связи с темами, которых там нет
}
home-mindmap-left-out-references = { $count ->
    [one] { $count } отсылка к изображению, таблице или части, которой там не на что указывать
    [few] { $count } отсылки к изображениям, таблицам или частям, которым там не на что указывать
    [many] { $count } отсылок к изображениям, таблицам или частям, которым там не на что указывать
   *[other] { $count } отсылки к изображениям, таблицам или частям, которым там не на что указывать
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Избранное
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Сортировка
home-sort-name = По названию
home-sort-changed = По дате изменения
home-sort-a-z = От А до Я
home-sort-z-a = От Я до А
home-sort-newest = Сначала новые
home-sort-oldest = Сначала старые
home-favourite-add = Добавить в избранное
home-favourite-remove = Убрать из избранного

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = Новое окно
home-open-window = Открыть в новом окне

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = Переместить документ «{ $name }» в документ «{ $into }»?
home-into-message = Там он станет элементом, со всем, что под ним, и перестанет быть отдельным документом. Документ отправится в корзину, откуда его можно вернуть.
home-into-confirm = Переместить
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = Документ «{ $name }» нельзя переместить в другой документ
home-into-shared-message = Он совместный, и в нём пишут другие. Чтобы скопировать его, перетаскивайте, удерживая Ctrl.
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = «{ $name }» теперь в документе «{ $into }»
home-copied-into = «{ $name }»: копия создана в документе «{ $into }»
home-moved-many-into = { $count ->
    [one] { $count } элемент перемещён в документ «{ $into }»
    [few] { $count } элемента перемещены в документ «{ $into }»
    [many] { $count } элементов перемещены в документ «{ $into }»
   *[other] { $count } элемента перемещены в документ «{ $into }»
}
home-copied-many-into = { $count ->
    [one] { $count } элемент скопирован в документ «{ $into }»
    [few] { $count } элемента скопированы в документ «{ $into }»
    [many] { $count } элементов скопированы в документ «{ $into }»
   *[other] { $count } элемента скопированы в документ «{ $into }»
}

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = Входящие
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = Принимать сюда
# On the row of the folder that receives.
home-receives = Принимает
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = «{ $name }» теперь документ в папке «{ $folder }»
home-documents-of = { $count ->
    [one] В папке «{ $folder }» создан { $count } документ
    [few] В папке «{ $folder }» создано { $count } документа
    [many] В папке «{ $folder }» создано { $count } документов
   *[other] В папке «{ $folder }» создано { $count } документа
}
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = Добавить файлы…
# The title of the system's dialog in which the files are chosen.
home-add-files-title = Добавить файлы
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = Импортировать заметки…
