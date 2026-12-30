# A file of the library shown in a side of the window: its pages, its bar, and what can go wrong.

viewer-file = Файл
# The page in view, of how many: "Page 3 of 271".
viewer-page-of = Сторінка { $page } з { $count }
# The number the page has in print, where it differs from its count: shown after the count, small.
viewer-printed = ({ $label })
viewer-go-to-page = Перейти до сторінки
viewer-fit-width = За шириною
viewer-zoom-percent = { $percent } %
viewer-not-drawn = Цю сторінку не вдалося відобразити: { $why }
viewer-not-found = Файлу вже немає серед ваших файлів.
viewer-locked = Файл вимагає пароля, і показати його не можна.
viewer-not-shown = Файл цього типу тут показати не можна: відкрийте його в іншій програмі.
viewer-loading = Відкриття файлу…
# The zoom of an image, fitted: all of it seen, however small that makes it.
viewer-fit-image = Умістити
# The field in which a zoom is written, in percent.
viewer-zoom-field = Масштаб, у відсотках
viewer-zoom-choose = Вибрати масштаб
viewer-files-menu = Файли
viewer-files-search = Знайти файл
viewer-tree-empty = Тут іще нічого немає

# A simple image editor (docs/plans/a-simple-image-editor.md): the button in the bar, the row under it, and what it says.
viewer-edit = Редагувати
viewer-edit-turn-left = Повернути ліворуч
viewer-edit-turn-right = Повернути праворуч
viewer-edit-flip-sideways = Віддзеркалити по горизонталі
viewer-edit-flip-over = Віддзеркалити по вертикалі
viewer-edit-crop = Обрізати
viewer-edit-brightness = Яскравість
viewer-edit-contrast = Контраст
viewer-edit-saturation = Насиченість кольору
# How much of a colour the image has, 100 being as it is.
viewer-edit-percent = { $percent } %
# Puts one slider back at 100 %.
viewer-edit-as-it-was = Скинути
viewer-edit-start-again = Почати заново
viewer-edit-keep = Зберегти як новий файл
# Where the image edited is the picture of an element, which the edited image takes the place of.
viewer-edit-keep-in-place = Зберегти
# The size the crop cuts to, of the size of the whole: "Cut to 800 × 600 of 1600 × 1200".
viewer-edit-cut-to = Обрізано до { $width } × { $height } з { $fullWidth } × { $fullHeight }
viewer-edit-leave-title = Вийти без збереження?
viewer-edit-leave = Вийти
viewer-edit-kept = Збережено як { $name }
viewer-edit-not-kept = Не вдалося зберегти відредаговане зображення
viewer-edit-not-opened = Не вдалося відкрити зображення для редагування
viewer-edit-too-large-title = Завелике для редагування
viewer-edit-too-large-message = Зображення більше за { $most } МБ, а більшим воно бути не може. Натомість можна зробити меншу копію й редагувати її.
viewer-edit-make-smaller = Зробити меншу копію

# Sources in tabs, bookmarks in a file (docs/plans/sources-in-tabs-bookmarks-and-the-scrolling-of-pages.md).
viewer-tabs = Вкладки
viewer-tab-add = Додати файл…
viewer-tab-add-title = Додати файли до вкладок
viewer-tab-menu = Меню вкладки
viewer-tab-close = Закрити вкладку
viewer-tab-close-others = Закрити інші вкладки
viewer-tab-again = Відкрити ще раз у новій вкладці
viewer-tab-in-library = Показати у «Файлах»
viewer-tab-gone = Уже немає серед ваших файлів
viewer-tabs-none = Файлів тут іще немає
# The tooltip of the document's name in the cell of a file side.
viewer-sources-of = Вкладки документа «{ $name }»
viewer-places = Закладки та зміст
viewer-bookmark-here = Додати закладку
viewer-bookmarks = Закладки
viewer-bookmarks-none = Закладок ще немає
# The default name of a bookmark, and the small page said beside one.
viewer-bookmark-page = Сторінка { $label }
viewer-bookmark-name = Назва закладки
viewer-bookmark-rename = Перейменувати
viewer-bookmark-remove = Вилучити
viewer-bookmark-not-kept = Не вдалося зберегти закладки
viewer-contents = Зміст
viewer-contents-none = Змісту немає

# The tabs opened, files by their references, a file read in the library (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
viewer-back = Назад

# Printing (docs/plans/printing.md, record 0075).
# The button in the bar of a file, and in the dialog of its pages, that prints.
viewer-print = Друкувати…
# The dialog that asks which pages of a PDF to print, before they are drawn.
viewer-print-pages = Які сторінки друкувати
viewer-print-all = { $count ->
    [one] Усі, { $count } сторінка
    [few] Усі, { $count } сторінки
    [many] Усі, { $count } сторінок
   *[other] Усі, { $count } сторінки
}
# "From [3] to [10]": the words around two fields of page numbers.
viewer-print-from = Від
viewer-print-to = до
# Told while the pages are drawn for printing, before the system's dialog opens.
viewer-print-drawing = { $count ->
    [one] Підготовка { $count } сторінки до друку…
    [few] Підготовка { $count } сторінок до друку…
    [many] Підготовка { $count } сторінок до друку…
   *[other] Підготовка { $count } сторінки до друку…
}
viewer-print-stop = Зупинити
viewer-print-failed = Не вдалося підготувати сторінки до друку

# The button in the bar: words selected are a new document in the Inbox; with none, a part of the page is marked with the pointer.
viewer-to-notebook = До Вхідних
# The pages while a part of one is being marked.
viewer-mark-part = Позначте частину сторінки
# The menu at the button, where the file belongs to more than one reference.
viewer-to-notebook-which = Яке джерело?

# An image split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
viewer-edit-split = Поділити
viewer-edit-split-line = Лінія поділу
viewer-edit-split-order = Порядок сторінок
viewer-edit-split-left-first = Спершу ліва сторінка
viewer-edit-split-right-first = Спершу права сторінка
viewer-edit-cut-away = Відрізати
viewer-edit-cut-none = Нічого
viewer-edit-cut-little = Трохи
viewer-edit-cut-more = Більше
viewer-edit-keep-split = Зберегти як два файли
# Where the image split is the picture of an element, which the two take the place of, each an element.
viewer-edit-keep-split-in-place = Зберегти як два зображення
viewer-edit-split-kept = Зображення поділено на два файли

# Straightening a crooked scan (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
viewer-edit-straighten = Вирівняти
viewer-edit-angle = { $degrees }°
viewer-edit-straighten-find = Знайти
viewer-edit-no-lines = Рядків тексту не знайдено

# One edit kept for all the pictures that stand under one element (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8): said where the element is not named (pictures-keep-all-under names it).
viewer-edit-keep-all = Зберегти для всіх
