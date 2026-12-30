# A file of the library shown in a side of the window: its pages, its bar, and what can go wrong.

viewer-file = Файл
# The page in view, of how many: "Page 3 of 271".
viewer-page-of = Страница { $page } из { $count }
# The number the page has in print, where it differs from its count: shown after the count, small.
viewer-printed = ({ $label })
viewer-go-to-page = Перейти к странице
viewer-fit-width = По ширине
viewer-zoom-percent = { $percent } %
viewer-not-drawn = Не удалось показать эту страницу: { $why }
viewer-not-found = Этого файла больше нет среди ваших файлов.
viewer-locked = Файл требует пароль, и показать его нельзя.
viewer-not-shown = Файл этого типа здесь показать нельзя: откройте его в другой программе.
viewer-loading = Файл открывается…
# The zoom of an image, fitted: all of it seen, however small that makes it.
viewer-fit-image = Целиком
# The field in which a zoom is written, in percent.
viewer-zoom-field = Масштаб в процентах
viewer-zoom-choose = Выбрать масштаб
viewer-files-menu = Файлы
viewer-files-search = Найти файл
viewer-tree-empty = Здесь пока ничего нет

# A simple image editor (docs/plans/a-simple-image-editor.md): the button in the bar, the row under it, and what it says.
viewer-edit = Изменить
viewer-edit-turn-left = Повернуть влево
viewer-edit-turn-right = Повернуть вправо
viewer-edit-flip-sideways = Отразить слева направо
viewer-edit-flip-over = Отразить сверху вниз
viewer-edit-crop = Обрезать
viewer-edit-brightness = Яркость
viewer-edit-contrast = Контраст
viewer-edit-saturation = Насыщенность
# How much of a colour the image has, 100 being as it is.
viewer-edit-percent = { $percent } %
# Puts one slider back at 100 %.
viewer-edit-as-it-was = Сбросить
viewer-edit-start-again = Начать заново
viewer-edit-keep = Сохранить как новый файл
# Where the image edited is the picture of an element, which the edited image takes the place of.
viewer-edit-keep-in-place = Сохранить
# The size the crop cuts to, of the size of the whole: "Cut to 800 × 600 of 1600 × 1200".
viewer-edit-cut-to = Обрезано до { $width } × { $height } из { $fullWidth } × { $fullHeight }
viewer-edit-leave-title = Выйти без сохранения?
viewer-edit-leave = Выйти
viewer-edit-kept = Сохранено как «{ $name }»
viewer-edit-not-kept = Не удалось сохранить изменённое изображение
viewer-edit-not-opened = Не удалось открыть изображение для правки
viewer-edit-too-large-title = Слишком велико для правки
viewer-edit-too-large-message = Изображение больше { $most } МБ, а это предел для изображения. Можно создать копию поменьше и править её.
viewer-edit-make-smaller = Создать копию поменьше

# Sources in tabs, bookmarks in a file (docs/plans/sources-in-tabs-bookmarks-and-the-scrolling-of-pages.md).
viewer-tabs = Вкладки
viewer-tab-add = Добавить файл…
viewer-tab-add-title = Добавить файлы во вкладки
viewer-tab-menu = Меню вкладки
viewer-tab-close = Закрыть вкладку
viewer-tab-close-others = Закрыть остальные вкладки
viewer-tab-again = Открыть ещё раз в новой вкладке
viewer-tab-in-library = Показать в «Файлах»
viewer-tab-gone = Больше нет среди ваших файлов
viewer-tabs-none = Файлов здесь пока нет
# The tooltip of the document's name in the cell of a file side.
viewer-sources-of = Вкладки документа «{ $name }»
viewer-places = Закладки и содержание
viewer-bookmark-here = Добавить закладку
viewer-bookmarks = Закладки
viewer-bookmarks-none = Закладок пока нет
# The default name of a bookmark, and the small page said beside one.
viewer-bookmark-page = Страница { $label }
viewer-bookmark-name = Название закладки
viewer-bookmark-rename = Переименовать
viewer-bookmark-remove = Убрать
viewer-bookmark-not-kept = Не удалось сохранить закладки
viewer-contents = Содержание
viewer-contents-none = Содержания нет

# The tabs opened, files by their references, a file read in the library (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
viewer-back = Назад

# Printing (docs/plans/printing.md, record 0075).
# The button in the bar of a file, and in the dialog of its pages, that prints.
viewer-print = Напечатать…
# The dialog that asks which pages of a PDF to print, before they are drawn.
viewer-print-pages = Какие страницы печатать
viewer-print-all = { $count ->
    [1] Единственную
    [one] Все { $count } страницу
    [few] Все { $count } страницы
    [many] Все { $count } страниц
   *[other] Все { $count } страницы
}
# "From [3] to [10]": the words around two fields of page numbers.
viewer-print-from = С
viewer-print-to = по
# Told while the pages are drawn for printing, before the system's dialog opens.
viewer-print-drawing = { $count ->
    [one] Подготовка к печати: { $count } страница…
    [few] Подготовка к печати: { $count } страницы…
    [many] Подготовка к печати: { $count } страниц…
   *[other] Подготовка к печати: { $count } страницы…
}
viewer-print-stop = Остановить
viewer-print-failed = Не удалось подготовить страницы к печати

# The button in the bar: words selected are a new document in the Inbox; with none, a part of the page is marked with the pointer.
viewer-to-notebook = Во Входящие
# The pages while a part of one is being marked.
viewer-mark-part = Отметьте часть страницы
# The menu at the button, where the file belongs to more than one reference.
viewer-to-notebook-which = Какой источник?

# An image split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
viewer-edit-split = Разделить
viewer-edit-split-line = Линия разделения
viewer-edit-split-order = Порядок страниц
viewer-edit-split-left-first = Сначала левая страница
viewer-edit-split-right-first = Сначала правая страница
viewer-edit-cut-away = Срезать у линии
viewer-edit-cut-none = Ничего
viewer-edit-cut-little = Немного
viewer-edit-cut-more = Больше
viewer-edit-keep-split = Сохранить двумя файлами
# Where the image split is the picture of an element, which the two take the place of, each an element.
viewer-edit-keep-split-in-place = Сохранить двумя изображениями
viewer-edit-split-kept = Изображение разделено на два файла

# Straightening a crooked scan (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
viewer-edit-straighten = Выровнять
viewer-edit-angle = { $degrees }°
viewer-edit-straighten-find = Найти
viewer-edit-no-lines = Строк текста не найдено

# One edit kept for all the pictures that stand under one element (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8): said where the element is not named (pictures-keep-all-under names it).
viewer-edit-keep-all = Сохранить для всех
