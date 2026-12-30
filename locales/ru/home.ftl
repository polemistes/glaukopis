# The documents: the list of them, and what is done with them.

home-join = Присоединиться к совместному проекту
home-from-document = Проект из документа…
home-new = Новый проект

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Ещё
home-search = Найти проект
home-search-none = Проекта с таким названием нет.
home-list-none = Проектов нет.

## Folders of documents

home-new-folder = Новая папка
home-folder-rename-title = Переименовать папку
home-folder-name-placeholder = Что лежит в папке
home-folder-name-missing = Дайте папке название.
home-menu-move = Переместить в папку
home-menu-out = Вне папок
home-folder-delete-title = Удалить папку «{ $name }»?
home-folder-delete-message = Папки и проекты в ней сохраняются: они поднимаются туда, где была папка.
home-folder-delete-confirm = Удалить папку
home-folder-failed = Этого не удалось сделать с папкой
home-moved-to = «{ $name }» перемещён в { $folder }
home-moved-out = «{ $name }» теперь вне папок
home-move-failed = Не удалось переместить проект

## The pane at the left, which shows one of three lists

## The owl map: the documents drawn around the owl, the folders as plain labels

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Карта проектов…
home-map-title = Карта проектов
home-map-about = Новый проект с одной картой: папки как элементы, а под каждой папкой — проекты в ней.
home-map-name-default = Проекты
home-map-what = Что входит в карту
home-map-names = Только названия
home-map-names-hint = Элемент для каждого проекта, с его описанием в качестве текста.
home-map-everything = Со всем содержимым
home-map-everything-hint = Под каждым проектом его карты, а под каждой картой все её элементы с названиями и текстами.
home-map-note = Ссылки сохраняют свои источники. Перекрёстная ссылка на рисунок или часть в новом проекте ни на что не указывает, а комментарии остаются позади.
home-map-reading = Чтение «{ $name }»…
home-map-working = Создание карты…
home-map-make = Создать карту
home-map-failed = Не удалось создать карту проектов

## When there are none yet

home-welcome = Добро пожаловать в Glaukopis
home-begin = Начать проект

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Ещё для { $name }
home-deleted-projects = { $count ->
    [one] { $count } удалённый проект
    [few] { $count } удалённых проекта
    [many] { $count } удалённых проектов
   *[other] { $count } удалённых проекта
}

## The menu of a document

home-menu-rename = Переименовать…
home-menu-duplicate = Дублировать…
home-menu-history = Прежние версии…

## Naming a document

home-rename-title = Переименовать проект
home-duplicate-title = Дублировать проект
home-name = Название
home-name-placeholder = Рабочее название книги или статьи
home-name-missing = Дайте проекту название.
home-create = Создать
home-duplicate = Дублировать
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, копия
home-failed = Не получилось.

## Deleting a document

home-delete-title = Удалить «{ $name }»?
home-delete-message = Проект перемещается в корзину Glaukopis, откуда его можно вернуть. Ваши источники не затрагиваются.
home-delete-owner = Проект перемещается в корзину Glaukopis, откуда его можно вернуть. Он остаётся на сервере и у тех, кому вы его открыли; чтобы убрать его с сервера, сначала откройте его и закройте доступ.
home-delete-member = Проект перемещается в корзину Glaukopis, откуда его можно вернуть. У остальных их копии остаются.
home-delete-confirm = Удалить проект
home-deleted = «{ $name }» перемещён в корзину
home-delete-failed = Не удалось удалить проект

## The trash

home-trash-title = Удалённые проекты
home-trash-none = Их нет.
home-deleted-ago = Удалён { $ago }
home-restore = Вернуть
home-restored = «{ $name }» снова среди проектов
home-restore-failed = Не удалось вернуть проект
home-purge = Удалить навсегда
home-purge-title = Удалить «{ $name }» навсегда?
home-purge-message = После этого содержимое проекта вернуть будет нельзя. Ваши источники не затрагиваются.
home-purge-failed = Не удалось удалить проект

## Earlier versions of a document

home-history-title = Прежние версии
home-history-about = Проекта «{ $name }». Версия открывается как отдельный проект; этот остаётся как есть.
home-history-none = Пока ни одной не сохранено. Версия сохраняется время от времени, пока вы работаете: часто для недавнего, реже для старого.
home-history-open = Открыть копию
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, на { $day }
home-history-unread = Не удалось прочитать прежние версии
home-history-open-failed = Не удалось открыть эту версию

## A document as one file

## A document as Org: its readable copy in a folder, and a new document made of an Org file

## Changes of the home undone and done again

## What a change of the home says, with a way back

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

## A document, or elements of one, dropped on the row of another document or of one of its elements

## The Inbox: the folder that is always there, in which what comes from outside is put as documents
