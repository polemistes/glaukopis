# The documents: the list of them, and what is done with them.

home-join = Приєднатися до спільного проєкту
home-from-document = Проєкт із документа…
home-new = Новий проєкт

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Більше
home-search = Знайти проєкт
home-search-none = Проєкту з такою назвою немає.
home-list-none = Проєктів немає.

## Folders of documents

home-new-folder = Нова тека
home-folder-rename-title = Перейменувати теку
home-folder-name-placeholder = Що містить тека
home-folder-name-missing = Дайте теці назву.
home-menu-move = Перемістити до теки
home-menu-out = Поза теками
home-folder-delete-title = Видалити теку «{ $name }»?
home-folder-delete-message = Теки й проєкти в ній зберігаються: вони переходять туди, де була тека.
home-folder-delete-confirm = Видалити теку
home-folder-failed = Із текою цього зробити не вдалося
home-moved-to = «{ $name }» переміщено до { $folder }
home-moved-out = «{ $name }» тепер поза теками
home-move-failed = Не вдалося перемістити проєкт

## The pane at the left, which shows one of three lists

## The owl map: the documents drawn around the owl, the folders as plain labels

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Мапа проєктів…
home-map-title = Мапа проєктів
home-map-about = Новий проєкт з однією мапою: теки як елементи, а під кожною текою — проєкти в ній.
home-map-name-default = Проєкти
home-map-what = Що містить мапа
home-map-names = Лише назви
home-map-names-hint = Елемент для кожного проєкту, з його описом як текстом.
home-map-everything = З усім, що в них
home-map-everything-hint = Під кожним проєктом його мапи, а під кожною мапою всі її елементи, з назвами й текстами.
home-map-note = Цитування зберігають свої джерела. Посилання на рисунок чи частину в новому проєкті ні на що не вказує, а коментарі залишаються.
home-map-reading = Читання «{ $name }»…
home-map-working = Створення мапи…
home-map-make = Створити мапу
home-map-failed = Не вдалося створити мапу проєктів

## When there are none yet

home-welcome = Ласкаво просимо до Glaukopis
home-begin = Почати проєкт

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Більше для { $name }
home-deleted-projects = { $count ->
    [one] { $count } видалений проєкт
    [few] { $count } видалені проєкти
    [many] { $count } видалених проєктів
   *[other] { $count } видаленого проєкту
}

## The menu of a document

home-menu-rename = Перейменувати…
home-menu-duplicate = Дублювати…
home-menu-history = Давніші версії…

## Naming a document

home-rename-title = Перейменувати проєкт
home-duplicate-title = Дублювати проєкт
home-name = Назва
home-name-placeholder = Робоча назва книжки чи статті
home-name-missing = Дайте проєкту назву.
home-create = Створити
home-duplicate = Дублювати
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, копія
home-failed = Це не вдалося.

## Deleting a document

home-delete-title = Видалити «{ $name }»?
home-delete-message = Проєкт переміщується до кошика Glaukopis, звідки його можна повернути. Ваші джерела не зачіпаються.
home-delete-owner = Проєкт переміщується до кошика Glaukopis, звідки його можна повернути. Він залишається на сервері й у тих, з ким ви ним ділитеся; щоб забрати його із сервера, спершу відкрийте його й припиніть спільний доступ.
home-delete-member = Проєкт переміщується до кошика Glaukopis, звідки його можна повернути. В інших їхній залишається.
home-delete-confirm = Видалити проєкт
home-deleted = «{ $name }» переміщено до кошика
home-delete-failed = Не вдалося видалити проєкт

## The trash

home-trash-title = Видалені проєкти
home-trash-none = Їх немає.
home-deleted-ago = Видалено { $ago }
home-restore = Повернути
home-restored = «{ $name }» знову серед проєктів
home-restore-failed = Не вдалося повернути проєкт
home-purge = Вилучити назавжди
home-purge-title = Вилучити «{ $name }» назавжди?
home-purge-message = Після цього вміст проєкту повернути вже не можна. Ваші джерела не зачіпаються.
home-purge-failed = Не вдалося вилучити проєкт

## Earlier versions of a document

home-history-title = Давніші версії
home-history-about = Проєкту «{ $name }». Версія відкривається як окремий проєкт; цей залишається як є.
home-history-none = Жодної ще не збережено. Версія зберігається час від часу, поки ви працюєте: часто для недавнього, рідше для давнього.
home-history-open = Відкрити копію
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, станом на { $day }
home-history-unread = Не вдалося прочитати давніші версії
home-history-open-failed = Не вдалося відкрити цю версію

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
