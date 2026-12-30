# The documents: the list of them, and what is done with them.

home-join = Приєднатися до спільного документа
home-from-document = Імпортувати документ…
home-new = Новий документ

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Більше
home-search = Знайти документ
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Шукати в
home-search-last = Шукати в останньому документі
home-search-none = Документа з такою назвою немає.
home-list-none = Документів немає.

## Folders of documents

home-new-folder = Нова тека
home-folder-rename-title = Перейменувати теку
home-folder-name-placeholder = Назва теки
home-folder-name-missing = Дайте теці назву.
home-menu-move = Перемістити до теки
home-menu-out = Поза теками
home-folder-open-at-start = Розгорнута після запуску
home-folder-delete-title = Видалити теку «{ $name }»?
home-folder-delete-message = Теки й документи в ній зберігаються: вони переходять туди, де була тека.
home-folder-delete-confirm = Видалити теку
home-folder-failed = Із текою цього зробити не вдалося
home-moved-to = «{ $name }» переміщено до теки «{ $folder }»
home-moved-out = «{ $name }» тепер поза теками
home-move-failed = Не вдалося перемістити документ

## The pane at the left, which shows one of three lists

home-lists = Документи, джерела й файли
home-list-documents = Документи
home-list-references = Джерела
home-list-files = Файли
home-pane = Список документів
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = Список
home-pane-between = Між списком і виглядом
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Зараз відкрито
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Відкрити поруч
home-enter-beside = Увійти поруч
home-enter = Увійти
home-open = Відкрити
home-close = Закрити
home-new-menu = Новий документ чи тека, приєднатися або відкрити
home-start-recent = Нещодавно відкриті
home-fold = Згорнути
home-unfold = Розгорнути
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = Не вдалося прочитати
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Тут іще нічого немає

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = Новий документ тут
home-owl-new-folder = Нова тека тут

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Документ з усіх документів…
home-map-title = Документ з усіх документів
home-map-about = Новий документ: теки як елементи, а під кожною текою — документи в ній.
home-map-name-default = Документи
home-map-what = Що містить документ
home-map-names = Лише назви
home-map-names-hint = Елемент для кожного документа, з його описом як текстом.
home-map-everything = З усім, що в них
home-map-everything-hint = Під кожним документом усі його елементи, з назвами й текстами.
home-map-note = Цитування зберігають свої джерела. Перехресне посилання на зображення, таблицю чи частину в новому документі ні на що не вказує, а коментарі залишаються на старому місці.
home-map-reading = Читання «{ $name }»…
home-map-working = Створення документа…
home-map-make = Створити документ
home-map-failed = Не вдалося створити документ

## When there are none yet

home-welcome = Ласкаво просимо до Glaukopis
home-welcome-text = Програма для письма, що йде від ідей
home-begin = Почати документ

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Більше для { $name }
home-deleted-projects = { $count ->
    [one] { $count } видалений документ
    [few] { $count } видалені документи
    [many] { $count } видалених документів
   *[other] { $count } видаленого документа
}

## The menu of a document

home-menu-rename = Перейменувати…
home-menu-duplicate = Дублювати…
home-menu-history = Давніші версії…
home-menu-save-file = Експортувати як файл…
home-menu-save-org = Експортувати як Org…

## Naming a document

home-rename-title = Перейменувати документ
home-duplicate-title = Дублювати документ
home-name = Назва
home-name-placeholder = Назва
home-name-missing = Дайте документу назву.
home-create = Створити
home-duplicate = Дублювати
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, копія
home-failed = Це не вдалося.

## Deleting a document

home-delete-title = Видалити «{ $name }»?
home-delete-message = Документ переміщується до кошика Glaukopis, звідки його можна повернути. Ваші джерела не зачіпаються.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = Документ переміщується до кошика Glaukopis на ваших компʼютерах, звідки його можна повернути.
home-delete-owner = Документ переміщується до кошика Glaukopis, звідки його можна повернути. Він залишається на сервері й у тих, з ким ви ним ділитеся; щоб забрати його із сервера, спершу відкрийте його й припиніть спільний доступ.
home-delete-member = Документ переміщується до кошика Glaukopis, звідки його можна повернути. В інших їхній залишається.
home-delete-confirm = Видалити документ
home-deleted = «{ $name }» переміщено до кошика
home-delete-failed = Не вдалося видалити документ

## The trash

home-trash-title = Видалені документи
home-trash-none = Їх немає.
home-deleted-ago = Видалено { $ago }
home-restore = Повернути
home-restored = «{ $name }» знову серед документів
home-restore-failed = Не вдалося повернути документ
home-purge = Вилучити назавжди
home-purge-title = Вилучити «{ $name }» назавжди?
home-purge-message = Після цього вміст документа повернути вже не можна. Ваші джерела не зачіпаються.
home-purge-failed = Не вдалося вилучити документ

## Earlier versions of a document

home-history-title = Давніші версії
home-history-about = Документ «{ $name }». Версія відкривається як окремий документ; цей залишається як є.
home-history-none = Жодної ще не збережено. Версія зберігається час від часу, поки ви працюєте: часто для недавнього, рідше для давнього.
home-history-open = Відкрити копію
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, станом на { $day }
home-history-unread = Не вдалося прочитати давніші версії
home-history-open-failed = Не вдалося відкрити цю версію

## A document as one file

home-file-open = Імпортувати файл Glaukopis…
home-file-open-title = Імпортувати файл Glaukopis
# The kind of file, in the dialog that asks for one.
home-file-filter = Документ Glaukopis
home-file-save-title = Експортувати документ як файл
home-file-saved = «{ $name }» експортовано як файл
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Експортувати «{ $name }»
home-whence = Включати походження й метадані
home-whence-export = Експортувати
home-file-save-failed = Не вдалося експортувати документ як файл
home-file-open-failed = Не вдалося імпортувати файл документа
home-file-opened = З файлу створено документ «{ $name }»
home-file-opened-added = З файлу створено документ «{ $name }». { $count ->
    [one] До ваших джерел додано { $count } працю.
    [few] До ваших джерел додано { $count } праці.
    [many] До ваших джерел додано { $count } праць.
   *[other] До ваших джерел додано { $count } праці.
}
home-file-problems = { $count ->
    [one] { $count } працю не вдалося внести до ваших джерел. Вона цитується такою, як була у файлі.
    [few] { $count } праці не вдалося внести до ваших джерел. Вони цитуються такими, як були у файлі.
    [many] { $count } праць не вдалося внести до ваших джерел. Вони цитуються такими, як були у файлі.
   *[other] { $count } праці не вдалося внести до ваших джерел. Вони цитуються такими, як були у файлі.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Цитовані праці
home-file-references-about = Перш ніж створити документ «{ $name }»: ці праці є серед ваших джерел, але не такі, як у файлі.
home-file-in-file = У файлі
home-file-same-id = Відрізняється від вашого джерела
home-file-merged = Є серед ваших джерел, обʼєднане із цим
home-file-what-to-do = Що зробити
home-file-keep-library = Залишити ваше
home-file-take-file = Узяти те, що у файлі
home-file-keep-both = Залишити обидва
home-file-cite-library = Цитувати ваше
home-file-add-another = Додати те, що у файлі, як іншу працю
home-file-same = { $count ->
    [one] { $count } праця є серед ваших джерел такою, як у файлі.
    [few] { $count } праці є серед ваших джерел такими, як у файлі.
    [many] { $count } праць є серед ваших джерел такими, як у файлі.
   *[other] { $count } праці є серед ваших джерел такими, як у файлі.
}
home-file-added = { $count ->
    [one] { $count } праці немає серед ваших джерел, і її буде до них додано.
    [few] { $count } праць немає серед ваших джерел, і їх буде до них додано.
    [many] { $count } праць немає серед ваших джерел, і їх буде до них додано.
   *[other] { $count } праці немає серед ваших джерел, і їх буде до них додано.
}
home-file-make = Створити документ

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Імпортувати файл Org…
home-org-open-title = Імпортувати файл Org
# The kind of file, in the dialog that asks for one.
home-org-filter = Файл Org
home-org-open-failed = Не вдалося імпортувати файл Org
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
    [one] У ньому є { $count } непривʼязане цитування.
    [few] У ньому є { $count } непривʼязані цитування.
    [many] У ньому є { $count } непривʼязаних цитувань.
   *[other] У ньому є { $count } непривʼязаного цитування.
}
home-org-save-title = Виберіть теку, до якої експортувати документ як Org
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = Замінити { $files }?
home-org-replace-message = У теці це вже є, і воно буде втрачене.
home-org-replace = Замінити
home-org-saved = «{ $name }» експортовано як Org
home-org-save-failed = Не вдалося експортувати документ як Org

## Changes of the home undone and done again
home-redo = Повторити дію
# What was undone, as the message of the change said it.
home-undone = Скасовано: { $what }
home-undo-failed = Скасувати це не вдалося

## What a change of the home says, with a way back
home-renamed = «{ $old }» тепер має назву «{ $name }»
home-project-made = Створено документ «{ $name }»
home-folder-made = Створено теку «{ $name }»
home-moved-many-to = { $count ->
    [one] Переміщено до теки «{ $folder }»: { $count }
    [few] Переміщено до теки «{ $folder }»: { $count }
    [many] Переміщено до теки «{ $folder }»: { $count }
   *[other] Переміщено до теки «{ $folder }»: { $count }
}
home-moved-many-out = { $count ->
    [one] Тепер поза теками: { $count }
    [few] Тепер поза теками: { $count }
    [many] Тепер поза теками: { $count }
   *[other] Тепер поза теками: { $count }
}
home-folder-deleted = Теку «{ $name }» видалено; те, що було в ній, піднялося на рівень вище
home-deleted-many = { $count ->
    [one] Видалено: { $count }
    [few] Видалено: { $count }
    [many] Видалено: { $count }
   *[other] Видалено: { $count }
}
home-not-in-trash = Документа вже немає в кошику.
home-folders-delete-title = { $count ->
    [one] Видалити { $count } теку?
    [few] Видалити { $count } теки?
    [many] Видалити { $count } тек?
   *[other] Видалити { $count } теки?
}
home-folders-delete-message = Теки й документи в них зберігаються: вони переходять туди, де були теки.
home-folders-delete-confirm = Видалити теки
home-delete-many-title = { $count ->
    [one] Видалити { $count } документ?
    [few] Видалити { $count } документи?
    [many] Видалити { $count } документів?
   *[other] Видалити { $count } документа?
}
home-delete-many-message = Документи переміщуються до кошика Glaukopis, звідки їх можна повернути. Ваші джерела не зачіпаються.
home-delete-many-message-phone = Документи переміщуються до кошика Glaukopis на ваших компʼютерах, звідки їх можна повернути.
home-delete-many-shared = Документи переміщуються до кошика Glaukopis, звідки їх можна повернути. Ті, якими ви ділитеся, залишаються на сервері й в інших.
home-delete-many-confirm = Видалити документи

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Поділитися…

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Імпортувати мапу думок…
home-mindmap-open-title = Імпортувати мапу думок
home-mindmap-filter = Мапа думок (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = Не вдалося імпортувати мапу думок
home-menu-save-mindmap = Експортувати як мапу думок…
home-mindmap-save-title = Експортувати документ як мапу думок
home-mindmap-filter-freeplane = Freeplane і FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = «{ $name }» експортовано як мапу думок
home-mindmap-save-failed = Не вдалося експортувати документ як мапу думок
home-mindmap-not-a-map = «{ $name }» — не мапа думок Freeplane, FreeMind або XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = Дещо з того, що містить мапа думок, не має місця в документі, і його пропущено:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = Дещо з того, що містить документ, не має місця в мапі думок, і його пропущено:
home-mindmap-left-out-images = { $count ->
    [one] { $count } зображення
    [few] { $count } зображення
    [many] { $count } зображень
   *[other] { $count } зображення
}
home-mindmap-left-out-pictures = { $count ->
    [one] { $count } зображення в тексті; його підпис збережено
    [few] { $count } зображення в текстах; їхні підписи збережено
    [many] { $count } зображень у текстах; їхні підписи збережено
   *[other] { $count } зображення в текстах; їхні підписи збережено
}
home-mindmap-left-out-clouds = { $count ->
    [one] { $count } хмарка
    [few] { $count } хмарки
    [many] { $count } хмарок
   *[other] { $count } хмарки
}
home-mindmap-left-out-summaries = { $count ->
    [one] { $count } підсумок
    [few] { $count } підсумки
    [many] { $count } підсумків
   *[other] { $count } підсумку
}
home-mindmap-left-out-boundaries = { $count ->
    [one] { $count } межа
    [few] { $count } межі
    [many] { $count } меж
   *[other] { $count } межі
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] { $count } гіперпосилання на вебсторінку або файл
    [few] { $count } гіперпосилання на вебсторінки або файли
    [many] { $count } гіперпосилань на вебсторінки або файли
   *[other] { $count } гіперпосилання на вебсторінки або файли
}
home-mindmap-left-out-icons = { $count ->
    [one] { $count } значок, якого Glaukopis не знає
    [few] { $count } значки, яких Glaukopis не знає
    [many] { $count } значків, яких Glaukopis не знає
   *[other] { $count } значка, яких Glaukopis не знає
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] { $count } атрибут, крім Kind, Time і Left out
    [few] { $count } атрибути, крім Kind, Time і Left out
    [many] { $count } атрибутів, крім Kind, Time і Left out
   *[other] { $count } атрибута, крім Kind, Time і Left out
}
home-mindmap-left-out-labels = { $count ->
    [one] { $count } мітка після першої, яка стала частиною
    [few] { $count } мітки після першої, яка стала частиною
    [many] { $count } міток після першої, яка стала частиною
   *[other] { $count } мітки після першої, яка стала частиною
}
home-mindmap-left-out-times = { $count ->
    [one] { $count } позначка часу, яку не вдалося прочитати
    [few] { $count } позначки часу, які не вдалося прочитати
    [many] { $count } позначок часу, які не вдалося прочитати
   *[other] { $count } позначки часу, які не вдалося прочитати
}
home-mindmap-left-out-associations = { $count ->
    [one] { $count } звʼязок із темою, якої там немає
    [few] { $count } звʼязки з темами, яких там немає
    [many] { $count } звʼязків із темами, яких там немає
   *[other] { $count } звʼязку з темами, яких там немає
}
home-mindmap-left-out-references = { $count ->
    [one] { $count } посилання на зображення, таблицю або частину, якому там немає на що вказувати
    [few] { $count } посилання на зображення, таблиці або частини, яким там немає на що вказувати
    [many] { $count } посилань на зображення, таблиці або частини, яким там немає на що вказувати
   *[other] { $count } посилання на зображення, таблиці або частини, яким там немає на що вказувати
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Вибране
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Сортувати
home-sort-name = За назвою
home-sort-changed = За датою зміни
home-sort-a-z = Від А до Я
home-sort-z-a = Від Я до А
home-sort-newest = Спершу найновіші
home-sort-oldest = Спершу найдавніші
home-favourite-add = Додати до вибраного
home-favourite-remove = Вилучити з вибраного

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = Нове вікно
home-open-window = Відкрити в новому вікні

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = Перемістити «{ $name }» у документ «{ $into }»?
home-into-message = Документ стане там елементом, з усім, що під ним, і більше не буде окремим документом. Він перейде до кошика, звідки його можна повернути.
home-into-confirm = Перемістити
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = Документ «{ $name }» не можна перемістити в інший
home-into-shared-message = Він спільний, і в ньому пишуть інші. Щоб скопіювати його, тримайте Ctrl під час перетягування.
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = «{ $name }» переміщено в документ «{ $into }»
home-copied-into = «{ $name }» скопійовано в документ «{ $into }»
home-moved-many-into = { $count ->
    [one] { $count } елемент переміщено в документ «{ $into }»
    [few] { $count } елементи переміщено в документ «{ $into }»
    [many] { $count } елементів переміщено в документ «{ $into }»
   *[other] { $count } елемента переміщено в документ «{ $into }»
}
home-copied-many-into = { $count ->
    [one] { $count } елемент скопійовано в документ «{ $into }»
    [few] { $count } елементи скопійовано в документ «{ $into }»
    [many] { $count } елементів скопійовано в документ «{ $into }»
   *[other] { $count } елемента скопійовано в документ «{ $into }»
}

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = Вхідні
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = Приймати сюди
# On the row of the folder that receives.
home-receives = Приймає
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = «{ $name }» тепер документ у теці «{ $folder }»
home-documents-of = { $count ->
    [one] У теці «{ $folder }» створено { $count } документ
    [few] У теці «{ $folder }» створено { $count } документи
    [many] У теці «{ $folder }» створено { $count } документів
   *[other] У теці «{ $folder }» створено { $count } документа
}
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = Додати файли…
# The title of the system's dialog in which the files are chosen.
home-add-files-title = Додати файли
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = Імпортувати нотатки…
