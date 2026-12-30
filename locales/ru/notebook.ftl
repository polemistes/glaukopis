# Snippets, which was the notebook: what is collected outside all documents, each thing a snippet (record 0101).

## What is said of it, and of what arrives

notebook-title = Вырезки
# Said where what waits to be taken in could not be made documents.
notebook-unreadable = Не удалось прочитать то, что пришло
# Said under notebook-unreadable of a text written in the window Quick document, by an earlier version or a later one: no document is made of it, and it is tried again at the next start.
notebook-note-unreadable = В быстром документе есть то, что эта версия Glaukopis не может прочитать. Он сохраняется, и в нём ничего не изменено.
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Вырезки записаны более поздней версией Glaukopis. Обновите Glaukopis, чтобы открыть их.
notebook-redo = Повторить
notebook-name = Название
notebook-write = Напишите или вставьте то, что нашли
# What came from outside has arrived: from the plugin for Firefox, the window a thing is written in by itself, a cut of the screen, a phone.
notebook-arrived = Добавлено во Входящие
notebook-arrived-from = Добавлено во Входящие: { $title }
notebook-arrived-many = { $count ->
    [one] Добавлено во Входящие: { $count }
    [few] Добавлено во Входящие: { $count }
    [many] Добавлено во Входящие: { $count }
   *[other] Добавлено во Входящие: { $count }
}

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Открыть файл { $name }
notebook-file-not-here = Этого файла нет на этом устройстве

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Некоторые файлы не удалось добавить

# Words selected in a file read in Glaukopis, or a part of a page marked, could not be made a document in the Inbox.
notebook-from-file-not-added = Не удалось добавить во Входящие

## Sources

# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° с. ш.
notebook-source-south = { $degrees }° ю. ш.
notebook-source-east = { $degrees }° в. д.
notebook-source-west = { $degrees }° з. д.

notebook-source-reference = Источник
notebook-source-url = Адрес
notebook-source-page-title = Название
notebook-source-place = Место
notebook-source-words = Откуда
notebook-source-file-name = Название
notebook-source-file-changed = Изменён
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Снято
notebook-source-file-where = Где
notebook-source-element-project = Документ
notebook-source-element = Элемент
notebook-source-copied = Скопировано

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Откуда
notebook-about = Сведения
# Of a web page: the day it was read.
notebook-source-read = Прочитано
# The way a snippet came: one of notebook-way-….
notebook-about-way = Как пришло
# Of a snippet imported from another program: the program.
notebook-about-program = Программа
notebook-about-device = Устройство
notebook-about-writer = Кто собрал
# Of a thing shared on a phone: the app it came from.
notebook-about-app = Приложение
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Окно
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
notebook-about-camera = Камера
# Of an image: its width and height in pixels.
notebook-about-pixels = Размер
# Of a photograph: which way the camera was held.
notebook-about-turned = Поворот
notebook-about-caption = Подпись
notebook-way-written = Написано здесь
notebook-way-pasted = Вставлено
notebook-way-file = Файл
notebook-way-selection = Выделенное в Firefox
notebook-way-area = Часть страницы в Firefox
notebook-way-image = Изображение в Firefox
notebook-way-page = Страница в Firefox
notebook-way-window = Быстрый документ
notebook-way-shared = Отправлено с телефона
notebook-way-camera = Камера телефона
notebook-way-screen = Вырезано с экрана
notebook-way-read = Прочитано в файле
notebook-way-import = Импортировано

## Folders and tags (the folders are the boxes of the code: record 0159)

## The words read in pictures, and what is made of them

# Words read in the images of snippets, kept for finding.
notebook-read-text = Прочитать текст
notebook-reading = { $count ->
    [1] Чтение { $name }…
    [one] Чтение { $name } ({ $done } из { $count })…
    [few] Чтение { $name } ({ $done } из { $count })…
    [many] Чтение { $name } ({ $done } из { $count })…
   *[other] Чтение { $name } ({ $done } из { $count })…
}
notebook-reading-stop = Остановить
notebook-read-done = { $count ->
    [1] Текст изображения прочитан
    [one] Прочитан текст { $count } изображения
    [few] Прочитан текст { $count } изображений
    [many] Прочитан текст { $count } изображений
   *[other] Прочитан текст { $count } изображения
}
notebook-read-failed = Не удалось прочитать текст в «{ $name }»
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = Преобразовать в текст
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (текст)
notebook-made-text-none = В этих изображениях слов не прочитано
notebook-make-pdf = Создать PDF
notebook-making-pdf = { $count ->
    [1] Создаётся PDF: { $name }…
    [one] Создаётся PDF: { $name } ({ $done } из { $count })…
    [few] Создаётся PDF: { $name } ({ $done } из { $count })…
    [many] Создаётся PDF: { $name } ({ $done } из { $count })…
   *[other] Создаётся PDF: { $name } ({ $done } из { $count })…
}
notebook-pdf-made = { $count ->
    [one] Создан PDF, { $count } страница
    [few] Создан PDF, { $count } страницы
    [many] Создан PDF, { $count } страниц
   *[other] Создан PDF, { $count } страницы
}
notebook-pdf-without-words = Под его страницами нет слов: Tesseract, который их читает, не установлен.
notebook-pdf-failed-pages = { $count ->
    [one] Слова на { $count } странице не удалось прочитать.
    [few] Слова на { $count } страницах не удалось прочитать.
    [many] Слова на { $count } страницах не удалось прочитать.
   *[other] Слова на { $count } страницы не удалось прочитать.
}
notebook-pdf-failed = Не удалось создать PDF из «{ $name }»

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Убрать метаданные
notebook-without-details-nothing = Метаданных, которые можно убрать, нет
notebook-without-details-failed = Не удалось убрать метаданные

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are documents (notebook-import-done).
notebook-import-title = Импорт заметок
notebook-import-folder = Папка…
notebook-import-file = Файл…
notebook-import-programs = Папка из Obsidian, Joplin, Notion, Bear, Google Keep или OneNote либо с файлами Markdown и текстом; файл из Evernote (.enex) или OneNote (.one) либо один файл Markdown.
notebook-import-choose-folder = Выберите папку с заметками
notebook-import-choose-file = Выберите файл с заметками
notebook-import-filter = Заметки
notebook-import-kind = { $kind ->
    [obsidian] Заметки из Obsidian
    [joplin] Заметки из Joplin
    [notion] Заметки из Notion
    [bear] Заметки из Bear
    [evernote] Заметки из Evernote
    [keep] Заметки из Google Keep
    [onenote] Заметки из OneNote
   *[markdown] Файлы Markdown и текст
}
notebook-import-count = { $count ->
    [one] { $count } заметка
    [few] { $count } заметки
    [many] { $count } заметок
   *[other] { $count } заметки
}
notebook-import-files = { $count ->
    [0] без изображений и файлов
    [one] { $count } изображение или файл
    [few] { $count } изображения и файла
    [many] { $count } изображений и файлов
   *[other] { $count } изображения и файла
}
notebook-import-none = Заметок здесь не найдено.
notebook-import-to-know = Замечания
notebook-import-unread = Не удалось прочитать это как заметки.
notebook-import-do = Импортировать
notebook-import-reading = Чтение { $done } из { $count }: { $name }
# While a document is made of each note that was read.
notebook-import-making = Создание документов…
notebook-import-stop = Остановить
notebook-import-done = { $count ->
    [one] В папку «{ $folder }» импортирован { $count } документ
    [few] В папку «{ $folder }» импортировано { $count } документа
    [many] В папку «{ $folder }» импортировано { $count } документов
   *[other] В папку «{ $folder }» импортировано { $count } документа
}
notebook-import-nothing = Импортировать нечего
notebook-import-problems = { $count ->
    [one] Не удалось прочитать { $count }: { $first }
    [few] Не удалось прочитать { $count }: { $first }
    [many] Не удалось прочитать { $count }: { $first }
   *[other] Не удалось прочитать { $count }: { $first }
}

## The files of what was taken in, put among the library's

notebook-pane-picture-not-moved = Не удалось поместить «{ $name }» среди файлов

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

# The title of the window.
notebook-note-window-title = Быстрый документ
notebook-note-window-placeholder = Написать быстрый документ
notebook-note-window-send = Во Входящие
notebook-note-window-add-file = Добавить файл…
# A button in the row of the window: takes away everything written in it, so that it is empty. Undo brings it back.
notebook-note-window-clear = Очистить
notebook-note-window-not-sent = Не удалось поместить во Входящие
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = Отправлено во Входящие

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [1] Помещено в «Файлы»
    [one] { $count } файл помещён в «Файлы»
    [few] { $count } файла помещены в «Файлы»
    [many] { $count } файлов помещены в «Файлы»
   *[other] { $count } файла помещены в «Файлы»
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = Не удалось поместить «{ $name }» в «Файлы»

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Автор
# When the page was published, as the page wrote it.
notebook-about-published = Опубликовано
# The name of the website.
notebook-about-site = Сайт
notebook-about-language = Язык
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Адрес этих слов
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Адрес изображения

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-inbox = Страницы во Входящие…
notebook-pages-title = Страницы файла «{ $name }» — во Входящие
# Under the title of the dialog.
notebook-pages-beside = Создаётся документ, где каждая страница — элемент.
notebook-pages-range = Страницы
notebook-pages-counting = Подсчёт страниц…
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [1] Все, одна страница
    [one] Все, { $count } страница
    [few] Все, { $count } страницы
    [many] Все, { $count } страниц
   *[other] Все, { $count } страницы
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = С
notebook-pages-to = по
notebook-pages-resolution = Разрешение (точек на дюйм)
# Under the resolution.
notebook-pages-scans = Отсканированные страницы сохраняют исходное изображение.
notebook-pages-go = Создать документ
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Страницы файла «{ $name }» превращаются в изображения…
notebook-pages-progress = Страницы файла «{ $name }» превращаются в изображения, страница { $done } из { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Страница { $number }
# The message when the document is made.
notebook-pages-made = { $count ->
    [one] Создан документ, { $count } страница
    [few] Создан документ, { $count } страницы
    [many] Создан документ, { $count } страниц
   *[other] Создан документ, { $count } страницы
}
notebook-pages-left-out = { $count ->
    [one] { $count } страницу не удалось отрисовать.
    [few] { $count } страницы не удалось отрисовать.
    [many] { $count } страниц не удалось отрисовать.
   *[other] { $count } страницы не удалось отрисовать.
}
notebook-pages-failed = Не удалось сделать документ из страниц файла «{ $name }»

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Изменить
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = Изображение изменено

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = Изображение разделено надвое

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = Разделить страницы…
notebook-split-pages-title = Разделить страницы из «{ $name }»
notebook-split-pages-title-selected = Разделить страницы выделенных изображений
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = выделенные изображения
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = Разделить { $split } из { $count }
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] { $count } под вопросом
    [few] { $count } под вопросом
    [many] { $count } под вопросом
   *[other] { $count } под вопросом
}
notebook-split-pages-not-sure = Неясно, где сгиб
notebook-split-pages-alike = Одно место для всех
notebook-split-pages-order = Порядок страниц
notebook-split-pages-left-first = Сначала левая страница
notebook-split-pages-right-first = Сначала правая страница
notebook-split-pages-cut-away = Срезать у линии
notebook-split-pages-cut-none = Ничего
notebook-split-pages-cut-little = Немного
notebook-split-pages-cut-more = Больше
notebook-split-pages-go = Разделить
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Разделить это изображение
notebook-split-pages-large = Показать крупно
notebook-split-pages-back = Назад ко всем изображениям
notebook-split-pages-previous = Предыдущее изображение
notebook-split-pages-next = Следующее изображение
notebook-split-pages-images = Изображения
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = Поиск сгибов в «{ $name }», изображение { $done } из { $count }
notebook-split-working = Разделяются страницы из «{ $name }», изображение { $done } из { $count }
notebook-split-failed = Не удалось разделить страницы из «{ $name }»
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (страницы)
notebook-split-pages-stack = Страницы
notebook-split-left-whole = { $count ->
    [one] { $count } изображение не удалось разделить, и оно лежит там целиком.
    [few] { $count } изображения не удалось разделить, и они лежат там целиком.
    [many] { $count } изображений не удалось разделить, и они лежат там целиком.
   *[other] { $count } изображения не удалось разделить, и они лежат там целиком.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Выровнять каждую страницу

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = Изменяются изображения из «{ $name }», изображение { $done } из { $count }
notebook-edit-all-failed = Не удалось изменить изображения из «{ $name }»
notebook-edit-all-done = { $count ->
    [one] Изменено { $count } изображение
    [few] Изменено { $count } изображения
    [many] Изменено { $count } изображений
   *[other] Изменено { $count } изображения
}
notebook-edit-all-left = { $count ->
    [one] { $count } изображение не удалось изменить, и оно осталось как было.
    [few] { $count } изображения не удалось изменить, и они остались как были.
    [many] { $count } изображений не удалось изменить, и они остались как были.
   *[other] { $count } изображения не удалось изменить, и они остались как были.
}

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = Вырезки становятся Входящими
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [1] То, что приходит извне, теперь документ в папке «Входящие». Единственное, что есть в «Вырезках», станет там документом.
    [one] То, что приходит извне, теперь документ в папке «Входящие». Вырезки и стопки (всего { $count }) станут там документами: каждая вырезка — отдельным документом, каждая стопка — документом, в котором её вырезки — элементы.
    [few] То, что приходит извне, теперь документ в папке «Входящие». Вырезки и стопки (всего { $count }) станут там документами: каждая вырезка — отдельным документом, каждая стопка — документом, в котором её вырезки — элементы.
    [many] То, что приходит извне, теперь документ в папке «Входящие». Вырезки и стопки (всего { $count }) станут там документами: каждая вырезка — отдельным документом, каждая стопка — документом, в котором её вырезки — элементы.
   *[other] То, что приходит извне, теперь документ в папке «Входящие». Вырезки и стопки (всего { $count }) станут там документами: каждая вырезка — отдельным документом, каждая стопка — документом, в котором её вырезки — элементы.
}
notebook-converting-not-kept = Их метки, начальные тексты, связи между вырезками и то, где они лежали на доске, не сохраняются. Каждый текст, изображение и сведения о том, откуда они, сохраняются.
notebook-converting-looking = Чтение вырезок
notebook-converting-waiting = Ожидание других ваших компьютеров, чтобы ничего не преобразовалось дважды
notebook-converting-go-on = Преобразовать не дожидаясь
notebook-converting-going = Преобразование вырезок: { $done } из { $count }
# Said after the converting, over a list of the names of the snippets and stacks that could not be made documents.
notebook-converting-failed-title = { $count ->
    [one] Не удалось преобразовать { $count } из вырезок
    [few] Не удалось преобразовать { $count } из вырезок
    [many] Не удалось преобразовать { $count } из вырезок
   *[other] Не удалось преобразовать { $count } из вырезок
}
notebook-converting-failed-message = Вырезки остаются на этом компьютере такими, какими были.
