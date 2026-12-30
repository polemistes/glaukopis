# Snippets, which was the notebook: what is collected outside all documents, each thing a snippet (record 0101).

## What is said of it, and of what arrives

notebook-title = Вирізки
# Said where what waits to be taken in could not be made documents.
notebook-unreadable = Не вдалося прочитати те, що надійшло
# Said under notebook-unreadable of a text written in the window Quick document, by an earlier version or a later one: no document is made of it, and it is tried again at the next start.
notebook-note-unreadable = Швидкий документ містить щось, чого ця версія Glaukopis прочитати не може. Його збережено, і нічого в ньому не змінено.
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Вирізки записала новіша версія Glaukopis. Оновіть Glaukopis, щоб відкрити їх.
notebook-redo = Повторити дію
notebook-name = Назва
notebook-write = Пишіть або вставте те, що знайшли
# What came from outside has arrived: from the plugin for Firefox, the window a thing is written in by itself, a cut of the screen, a phone.
notebook-arrived = Додано до Вхідних
notebook-arrived-from = Додано до Вхідних: { $title }
notebook-arrived-many = { $count ->
    [one] До Вхідних додано { $count } річ
    [few] До Вхідних додано { $count } речі
    [many] До Вхідних додано { $count } речей
   *[other] До Вхідних додано { $count } речі
}

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Відкрити { $name }
notebook-file-not-here = Файлу немає на цьому пристрої

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Деякі файли не вдалося додати

# Words selected in a file read in Glaukopis, or a part of a page marked, could not be made a document in the Inbox.
notebook-from-file-not-added = Не вдалося додати до Вхідних

## Sources

# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° пн. ш.
notebook-source-south = { $degrees }° пд. ш.
notebook-source-east = { $degrees }° сх. д.
notebook-source-west = { $degrees }° зх. д.

notebook-source-reference = Джерело
notebook-source-url = Адреса
notebook-source-page-title = Назва
notebook-source-place = Місце
notebook-source-words = Походження
notebook-source-file-name = Назва
notebook-source-file-changed = Остання зміна
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Знято
notebook-source-file-where = Де
notebook-source-element-project = Документ
notebook-source-element = Елемент
notebook-source-copied = Скопійовано

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Звідки
notebook-about = Відомості
# Of a web page: the day it was read.
notebook-source-read = Прочитано
# The way a snippet came: one of notebook-way-….
notebook-about-way = Спосіб
# Of a snippet imported from another program: the program.
notebook-about-program = Програма
notebook-about-device = Пристрій
notebook-about-writer = Хто зібрав
# Of a thing shared on a phone: the app it came from.
notebook-about-app = Застосунок
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Вікно
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
notebook-about-camera = Камера
# Of an image: its width and height in pixels.
notebook-about-pixels = Розмір
# Of a photograph: which way the camera was held.
notebook-about-turned = Повернуто
notebook-about-caption = Підпис
notebook-way-written = Написано тут
notebook-way-pasted = Вставлено
notebook-way-file = Файл
notebook-way-selection = Виділене у Firefox
notebook-way-area = Частина сторінки у Firefox
notebook-way-image = Зображення у Firefox
notebook-way-page = Сторінка у Firefox
notebook-way-window = Швидкий документ
notebook-way-shared = Надіслано на телефоні
notebook-way-camera = Камера телефона
notebook-way-screen = Вирізано з екрана
notebook-way-read = Прочитано у файлі
notebook-way-import = Імпортовано

## Folders and tags (the folders are the boxes of the code: record 0159)

## The words read in pictures, and what is made of them

# Words read in the images of snippets, kept for finding.
notebook-read-text = Прочитати текст
notebook-reading = { $count ->
    [1] Читання { $name }…
    [one] Читання { $name } ({ $done } з { $count })…
    [few] Читання { $name } ({ $done } з { $count })…
    [many] Читання { $name } ({ $done } з { $count })…
   *[other] Читання { $name } ({ $done } з { $count })…
}
notebook-reading-stop = Зупинити
notebook-read-done = { $count ->
    [one] Прочитано текст { $count } зображення
    [few] Прочитано текст { $count } зображень
    [many] Прочитано текст { $count } зображень
   *[other] Прочитано текст { $count } зображення
}
notebook-read-failed = Не вдалося прочитати текст: { $name }
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = Перетворити на текст
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (текст)
notebook-made-text-none = У цих зображеннях не прочитано жодного слова
notebook-make-pdf = Створити PDF
notebook-making-pdf = { $count ->
    [1] Створення PDF: { $name }…
    [one] Створення PDF: { $name } ({ $done } з { $count })…
    [few] Створення PDF: { $name } ({ $done } з { $count })…
    [many] Створення PDF: { $name } ({ $done } з { $count })…
   *[other] Створення PDF: { $name } ({ $done } з { $count })…
}
notebook-pdf-made = { $count ->
    [one] Створено PDF, { $count } сторінка
    [few] Створено PDF, { $count } сторінки
    [many] Створено PDF, { $count } сторінок
   *[other] Створено PDF, { $count } сторінки
}
notebook-pdf-without-words = Під його сторінками немає слів: Tesseract, який їх читає, не встановлено.
notebook-pdf-failed-pages = { $count ->
    [one] Слів на { $count } сторінці не вдалося прочитати.
    [few] Слів на { $count } сторінках не вдалося прочитати.
    [many] Слів на { $count } сторінках не вдалося прочитати.
   *[other] Слів на { $count } сторінки не вдалося прочитати.
}
notebook-pdf-failed = Не вдалося створити PDF: { $name }

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Вилучити метадані
notebook-without-details-nothing = Метаданих, які можна вилучити, немає
notebook-without-details-failed = Не вдалося вилучити метадані

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are documents (notebook-import-done).
notebook-import-title = Імпортувати нотатки
notebook-import-folder = Тека…
notebook-import-file = Файл…
notebook-import-programs = Тека з Obsidian, Joplin, Notion, Bear, Google Keep або OneNote чи з файлами Markdown і тексту; файл з Evernote (.enex) або OneNote (.one) чи один файл Markdown.
notebook-import-choose-folder = Виберіть теку з нотатками
notebook-import-choose-file = Виберіть файл із нотатками
notebook-import-filter = Нотатки
notebook-import-kind = { $kind ->
    [obsidian] Нотатки з Obsidian
    [joplin] Нотатки з Joplin
    [notion] Нотатки з Notion
    [bear] Нотатки з Bear
    [evernote] Нотатки з Evernote
    [keep] Нотатки з Google Keep
    [onenote] Нотатки з OneNote
   *[markdown] Файли Markdown і тексту
}
notebook-import-count = { $count ->
    [one] { $count } нотатка
    [few] { $count } нотатки
    [many] { $count } нотаток
   *[other] { $count } нотатки
}
notebook-import-files = { $count ->
    [0] без зображень і файлів
    [one] { $count } зображення або файл
    [few] { $count } зображення й файли
    [many] { $count } зображень і файлів
   *[other] { $count } зображення або файлу
}
notebook-import-none = Нотаток тут не знайдено.
notebook-import-to-know = Зауваги
notebook-import-unread = Це не вдалося прочитати як нотатки.
notebook-import-do = Імпортувати
notebook-import-reading = Читання { $done } з { $count }: { $name }
# While a document is made of each note that was read.
notebook-import-making = Створення документів…
notebook-import-stop = Зупинити
notebook-import-done = { $count ->
    [one] До теки «{ $folder }» імпортовано { $count } документ
    [few] До теки «{ $folder }» імпортовано { $count } документи
    [many] До теки «{ $folder }» імпортовано { $count } документів
   *[other] До теки «{ $folder }» імпортовано { $count } документа
}
notebook-import-nothing = Не знайдено нічого, що можна імпортувати
notebook-import-problems = { $count ->
    [one] Не вдалося прочитати { $count }: { $first }
    [few] Не вдалося прочитати { $count }: { $first }
    [many] Не вдалося прочитати { $count }: { $first }
   *[other] Не вдалося прочитати { $count }: { $first }
}

## The files of what was taken in, put among the library's

notebook-pane-picture-not-moved = Не вдалося покласти { $name } до файлів

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

# The title of the window.
notebook-note-window-title = Швидкий документ
notebook-note-window-placeholder = Напишіть швидкий документ
notebook-note-window-send = До Вхідних
notebook-note-window-add-file = Додати файл…
# A button in the row of the window: takes away everything written in it, so that it is empty. Undo brings it back.
notebook-note-window-clear = Очистити
notebook-note-window-not-sent = Не вдалося покласти до Вхідних
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = Надіслано до Вхідних

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] { $count } файл покладено до «Файлів»
    [few] { $count } файли покладено до «Файлів»
    [many] { $count } файлів покладено до «Файлів»
   *[other] { $count } файлу покладено до «Файлів»
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = Не вдалося покласти { $name } до «Файлів»

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Автор
# When the page was published, as the page wrote it.
notebook-about-published = Опубліковано
# The name of the website.
notebook-about-site = Сайт
notebook-about-language = Мова
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Адреса слів
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Адреса зображення

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-inbox = Сторінки до Вхідних…
notebook-pages-title = Сторінки «{ $name }» до Вхідних
# Under the title of the dialog.
notebook-pages-beside = Створюється документ, у якому кожна сторінка — елемент.
notebook-pages-range = Сторінки
notebook-pages-counting = Підрахунок сторінок…
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [one] Усі, { $count } сторінка
    [few] Усі, { $count } сторінки
    [many] Усі, { $count } сторінок
   *[other] Усі, { $count } сторінки
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = Від
notebook-pages-to = до
notebook-pages-resolution = Роздільність (dpi)
# Under the resolution.
notebook-pages-scans = Відскановані сторінки зберігають своє первісне зображення.
notebook-pages-go = Створити документ
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Створення зображень сторінок «{ $name }»…
notebook-pages-progress = Створення зображень сторінок «{ $name }», сторінка { $done } з { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Сторінка { $number }
# The message when the document is made.
notebook-pages-made = { $count ->
    [one] Створено документ із { $count } сторінки
    [few] Створено документ із { $count } сторінок
    [many] Створено документ із { $count } сторінок
   *[other] Створено документ із { $count } сторінки
}
notebook-pages-left-out = { $count ->
    [one] { $count } сторінку не вдалося відобразити.
    [few] { $count } сторінки не вдалося відобразити.
    [many] { $count } сторінок не вдалося відобразити.
   *[other] { $count } сторінки не вдалося відобразити.
}
notebook-pages-failed = Не вдалося зробити зі сторінок «{ $name }» документ

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Редагувати
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = Зображення відредаговано

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = Зображення поділено на два

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = Поділити сторінки…
notebook-split-pages-title = Поділити сторінки «{ $name }»
notebook-split-pages-title-selected = Поділити сторінки виділених зображень
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = виділені зображення
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = Поділити { $split } з { $count }
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] { $count } непевне
    [few] { $count } непевні
    [many] { $count } непевних
   *[other] { $count } непевного
}
notebook-split-pages-not-sure = Непевно, де згин
notebook-split-pages-alike = Те саме місце для всіх
notebook-split-pages-order = Порядок сторінок
notebook-split-pages-left-first = Спершу ліва сторінка
notebook-split-pages-right-first = Спершу права сторінка
notebook-split-pages-cut-away = Відрізати
notebook-split-pages-cut-none = Нічого
notebook-split-pages-cut-little = Трохи
notebook-split-pages-cut-more = Більше
notebook-split-pages-go = Поділити
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Поділити це зображення
notebook-split-pages-large = Показати великим
notebook-split-pages-back = Назад до всіх зображень
notebook-split-pages-previous = Попереднє зображення
notebook-split-pages-next = Наступне зображення
notebook-split-pages-images = Зображення
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = Пошук згинів, «{ $name }», зображення { $done } з { $count }
notebook-split-working = Поділ сторінок, «{ $name }», зображення { $done } з { $count }
notebook-split-failed = Не вдалося поділити сторінки «{ $name }»
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (сторінки)
notebook-split-pages-stack = Сторінки
notebook-split-left-whole = { $count ->
    [one] { $count } зображення не вдалося поділити, і воно залишається цілим.
    [few] { $count } зображення не вдалося поділити, і вони залишаються цілими.
    [many] { $count } зображень не вдалося поділити, і вони залишаються цілими.
   *[other] { $count } зображення не вдалося поділити, і вони залишаються цілими.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Вирівняти кожну сторінку

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = Редагування зображень «{ $name }», зображення { $done } з { $count }
notebook-edit-all-failed = Не вдалося відредагувати зображення «{ $name }»
notebook-edit-all-done = { $count ->
    [one] Відредаговано { $count } зображення
    [few] Відредаговано { $count } зображення
    [many] Відредаговано { $count } зображень
   *[other] Відредаговано { $count } зображення
}
notebook-edit-all-left = { $count ->
    [one] { $count } зображення не вдалося відредагувати, і воно таке, як було.
    [few] { $count } зображення не вдалося відредагувати, і вони такі, як були.
    [many] { $count } зображень не вдалося відредагувати, і вони такі, як були.
   *[other] { $count } зображення не вдалося відредагувати, і вони такі, як були.
}

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = «Вирізки» стають «Вхідними»
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [1] Те, що приходить ззовні, тепер стає документом у теці «Вхідні». З єдиного, що є у «Вирізках», там буде створено документ.
    [one] Те, що приходить ззовні, тепер стає документом у теці «Вхідні». Із { $count } вирізки або стосу у «Вирізках» там буде створено документи: з вирізки — документ, зі стосу — документ, у якому його вирізки є елементами.
    [few] Те, що приходить ззовні, тепер стає документом у теці «Вхідні». Із { $count } вирізок і стосів у «Вирізках» там буде створено документи: з вирізки — документ, зі стосу — документ, у якому його вирізки є елементами.
    [many] Те, що приходить ззовні, тепер стає документом у теці «Вхідні». Із { $count } вирізок і стосів у «Вирізках» там буде створено документи: з вирізки — документ, зі стосу — документ, у якому його вирізки є елементами.
   *[other] Те, що приходить ззовні, тепер стає документом у теці «Вхідні». Із { $count } вирізки або стосу у «Вирізках» там буде створено документи: з вирізки — документ, зі стосу — документ, у якому його вирізки є елементами.
}
notebook-converting-not-kept = Їхні теги, початкові тексти, звʼязки між вирізками й те, де вони лежали на дошці, не зберігаються. Кожен текст, зображення й походження зберігаються.
notebook-converting-looking = Читання «Вирізок»
notebook-converting-waiting = Очікування ваших інших компʼютерів, щоб нічого не перетворити двічі
notebook-converting-go-on = Перетворити, не чекаючи
notebook-converting-going = Перетворення «Вирізок»: { $done } з { $count }
# Said after the converting, over a list of the names of the snippets and stacks that could not be made documents.
notebook-converting-failed-title = { $count ->
    [one] { $count } річ у «Вирізках» не вдалося перетворити
    [few] { $count } речі у «Вирізках» не вдалося перетворити
    [many] { $count } речей у «Вирізках» не вдалося перетворити
   *[other] { $count } речі у «Вирізках» не вдалося перетворити
}
notebook-converting-failed-message = «Вирізки» залишаються на цьому компʼютері такими, як були.
