# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = Файлы
files-all = Все файлы
files-file = Файл
files-unread = Не удалось прочитать файлы
files-count = { $count ->
    [one] { $count } файл
    [few] { $count } файла
    [many] { $count } файлов
   *[other] { $count } файла
}
files-shown-of = { $shown } из { $count ->
    [one] { $count } файла
    [few] { $count } файлов
    [many] { $count } файлов
   *[other] { $count } файла
}
files-selected-of = Выделено { $selected } из { $count }
files-selected = { $count ->
    [one] Выделен { $count } файл
    [few] Выделены { $count } файла
    [many] Выделено { $count } файлов
   *[other] Выделены { $count } файла
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = Тип файла
files-kind-pdf = PDF
files-kind-picture = Изображение
files-kind-document = Текстовый файл
files-kind-font = Шрифт
files-kind-other = Другой файл

## Taking in.

files-add = Добавить файлы…
files-add-title = Добавить файлы
files-add-folder = Добавить папку…
files-add-folder-title = Добавить папку
files-more = Другие способы добавить
files-taking-in = { $count ->
    [1] Добавление файла…
    [one] Добавление { $count } файла и папки…
    [few] Добавление { $count } файлов и папок…
    [many] Добавление { $count } файлов и папок…
   *[other] Добавление { $count } файла и папки…
}
files-taking-in-progress = Добавление { $done } из { $count }: { $name }
files-taken-in = { $count ->
    [one] Добавлен { $count } файл
    [few] Добавлено { $count } файла
    [many] Добавлено { $count } файлов
   *[other] Добавлено { $count } файла
}
files-same = { $count } уже там
files-folders-made = { $count ->
    [one] создана { $count } папка
    [few] созданы { $count } папки
    [many] создано { $count } папок
   *[other] созданы { $count } папки
}
files-problems = { $count ->
    [one] { $count } не удалось прочитать
    [few] { $count } не удалось прочитать
    [many] { $count } не удалось прочитать
   *[other] { $count } не удалось прочитать
}
files-taken-none = Ничего не добавлено
files-take-in-failed = Не удалось добавить файлы

## Empty, searched and filtered.

files-empty = Файлов пока нет
files-empty-text = Добавьте файлы или папку или перетащите их сюда. Хранятся файлы любого типа, а папка сохраняет папки, которые в ней.
files-folder-empty = В этой папке ничего нет
files-folder-empty-text = Перетащите сюда файлы с компьютера или из другой папки.
files-search = Поиск файлов
files-search-in = Поиск в «{ $name }»
files-search-clear = Очистить поиск
files-nothing-found = Ничего не найдено
files-nothing-found-text = Этих слов нет ни в названии файлов, ни в их источниках.
files-nothing-passes = Ни один файл здесь не проходит через фильтры.
files-filters = Фильтр
files-filters-on = { $count ->
    [one] Фильтр: включён { $count }
    [few] Фильтр: включено { $count }
    [many] Фильтр: включено { $count }
   *[other] Фильтр: включено { $count }
}
files-filter-kind = Тип
files-filter-all = Все типы
files-filter-pdf = PDF
files-filter-picture = Изображения
files-filter-document = Текстовые файлы
files-filter-font = Шрифты
files-filter-other = Другие файлы
files-filter-unassigned = Только без источника
files-filter-search-all = Искать во всех папках
# A row of a type over the folders, with no file of it.
files-type-empty = Файлов этого типа нет
files-filter-clear = Сбросить фильтры
files-sort = Сортировка
files-sort-name = По названию
files-sort-reference = По источнику
files-sort-added = По дате добавления
files-sort-size = По размеру
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = От А до Я
files-sort-z-a = От Я до А
files-sort-newest = Сначала новые
files-sort-oldest = Сначала старые
files-sort-largest = Сначала большие
files-sort-smallest = Сначала маленькие
files-sort-pdfs-first = Сначала PDF
files-sort-others-first = Сначала другие файлы

## The list.

files-no-reference = Без источника
files-missing = отсутствует
files-reveal = Показать в файловом менеджере
files-move = Переместить…
files-move-to = Переместить в
files-move-failed = Не удалось переместить файл
files-at-top = Верхний уровень

## Folders.

files-folders = Папки
files-folders-hint = Папки держат файлы в порядке: у каждого файла одно место. Добавленная папка сохраняет папки, которые в ней.
files-folder-new = Новая папка
files-folder-new-in = Новая папка в «{ $name }»
files-folder-new-inside = Новая папка внутри
files-folder-name = Название папки
files-folder-name-failed = Не удалось назвать папку
files-folder-move-to = Переместить в
files-folder-to-top = На верхний уровень
files-folder-move-failed = Не удалось переместить папку
files-folder-expand = Раскрыть
files-folder-collapse = Закрыть
files-folder-delete = Удалить папку
files-folder-delete-title = Удалить папку «{ $name }»?
files-folder-delete-empty = Папка пуста.
files-folder-delete-subfolders = { $count ->
    [1] В папке есть вложенная папка. Что с ней сделать?
    [one] В папке { $count } вложенная папка. Что с ними сделать?
    [few] В папке { $count } вложенные папки. Что с ними сделать?
    [many] В папке { $count } вложенных папок. Что с ними сделать?
   *[other] В папке { $count } вложенные папки. Что с ними сделать?
}
files-folder-move-up = Поднять на уровень выше
files-folder-delete-all-under = Удалить все папки под этой
files-folder-delete-files = { $count ->
    [1] В папке один файл. Что с ним сделать?
    [one] В папке { $count } файл. Что с ними сделать?
    [few] В папке { $count } файла. Что с ними сделать?
    [many] В папке { $count } файлов. Что с ними сделать?
   *[other] В папке { $count } файла. Что с ними сделать?
}
files-folder-delete-files-under = { $count ->
    [1] В папке и вложенных в неё один файл. Что с ним сделать?
    [one] В папке и вложенных в неё { $count } файл. Что с ними сделать?
    [few] В папке и вложенных в неё { $count } файла. Что с ними сделать?
    [many] В папке и вложенных в неё { $count } файлов. Что с ними сделать?
   *[other] В папке и вложенных в неё { $count } файла. Что с ними сделать?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [1] Один из них относится к источнику, который его лишится.
    [one] { $count } из них относится к источникам, которые их лишатся.
    [few] { $count } из них относятся к источникам, которые их лишатся.
    [many] { $count } из них относятся к источникам, которые их лишатся.
   *[other] { $count } из них относятся к источникам, которые их лишатся.
}
files-folder-files-to-parent = Поместить в папку уровнем выше
files-folder-files-delete = Удалить
files-folder-delete-failed = Не удалось удалить папку

## The pane of a file.

files-name = Название
files-references = Источники
files-unassigned = Без источника: файл не относится ни к одному.
files-assign = Отнести к источнику…
files-assign-title = Отнести файл «{ $name }» к источнику
files-assign-failed = Не удалось отнести файл к источнику
files-unassign = Забрать у источника «{ $name }»
files-unassign-failed = Не удалось забрать файл у источника
files-about = Сведения о файле
files-size = Размер файла
files-pages = Страницы
# $text is one of the three below.
files-pdf-pages = { $count ->
    [one] { $count } страница · { $text }
    [few] { $count } страницы · { $text }
    [many] { $count } страниц · { $text }
   *[other] { $count } страницы · { $text }
}
files-pdf-has-text = есть текст
files-pdf-no-text = нет текста
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = не удалось прочитать: { $reason }
files-pdf-some-text = { $count ->
    [one] { $count } страница без текста
    [few] { $count } страницы без текста
    [many] { $count } страниц без текста
   *[other] { $count } страницы без текста
}
files-added = Добавлен
files-origin = Откуда
files-searchable = Добавить текстовый слой…
files-read-into = Импортировать его текст…
files-read-text = Прочитать текст…
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Копия без метаданных
files-without-details-done = Сохранено как «{ $name }»
files-without-details-nothing = Метаданных, которые можно убрать, нет
files-without-details-failed = Не удалось убрать метаданные
files-bring-in = Загрузить в виде элементов…
files-rename-failed = Не удалось переименовать файл

## Removing.

files-remove = Удалить
files-remove-title = Удалить файл «{ $name }»?
files-remove-message = Файл будет удалён.
files-remove-message-assigned = { $count ->
    [1] Файл относится к источнику: { $names }. Источник его лишится, а сам файл будет удалён.
    [one] Файл относится к { $count } источнику: { $names }. Они его лишатся, а сам файл будет удалён.
    [few] Файл относится к { $count } источникам: { $names }. Они его лишатся, а сам файл будет удалён.
    [many] Файл относится к { $count } источникам: { $names }. Они его лишатся, а сам файл будет удалён.
   *[other] Файл относится к { $count } источника: { $names }. Они его лишатся, а сам файл будет удалён.
}
files-remove-many-title = { $count ->
    [one] Удалить { $count } файл?
    [few] Удалить { $count } файла?
    [many] Удалить { $count } файлов?
   *[other] Удалить { $count } файла?
}
files-remove-many-message = Файлы будут удалены.
files-remove-many-assigned = { $count ->
    [1] Один из них относится к источнику, который его лишится. Файлы будут удалены.
    [one] { $count } из них относится к источникам, которые их лишатся. Файлы будут удалены.
    [few] { $count } из них относятся к источникам, которые их лишатся. Файлы будут удалены.
    [many] { $count } из них относятся к источникам, которые их лишатся. Файлы будут удалены.
   *[other] { $count } из них относятся к источникам, которые их лишатся. Файлы будут удалены.
}
files-remove-failed = Не удалось удалить файл
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] После этого останется пустой { $count } папка.
    [few] После этого останутся пустыми { $count } папки.
    [many] После этого останутся пустыми { $count } папок.
   *[other] После этого останутся пустыми { $count } папки.
}
files-remove-with-folders = Удалить вместе с пустыми папками
files-remove-keep-folders = Удалить, оставив папки
files-removing = { $count ->
    [one] Удаление { $count } файла…
    [few] Удаление { $count } файлов…
    [many] Удаление { $count } файлов…
   *[other] Удаление { $count } файла…
}
files-removed = { $count ->
    [0] Файлы не удалены
    [one] Удалён { $count } файл
    [few] Удалены { $count } файла
    [many] Удалено { $count } файлов
   *[other] Удалены { $count } файла
}
files-removed-folders = { $count ->
    [one] с ними { $count } пустая папка
    [few] с ними { $count } пустые папки
    [many] с ними { $count } пустых папок
   *[other] с ними { $count } пустые папки
}
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = Удалить вместе с файлами

## Choosing a reference.

files-choose-reference = Выберите источник
files-choose-search = Поиск по автору, названию или году
files-choose-references = Источники
files-choose-none = Ни в одном источнике нет этих слов.
files-choose-empty = Источников у вас пока нет.
files-choose-more = … и ещё { $count }: их можно найти поиском
files-choose-files = Файлы
files-choose-files-search = Поиск по названию или по работе, к которой относится файл
files-choose-files-none = Подходящих файлов нет
files-choose-add = { $count ->
    [0] Добавить файлы
    [one] Добавить { $count } файл
    [few] Добавить { $count } файла
    [many] Добавить { $count } файлов
   *[other] Добавить { $count } файла
}
files-added-to = { $count ->
    [one] { $count } файл добавлен к «{ $title }»
    [few] { $count } файла добавлены к «{ $title }»
    [many] { $count } файлов добавлены к «{ $title }»
   *[other] { $count } файла добавлены к «{ $title }»
}
files-choose-new = Новый источник…
files-choose = Выбрать

## Nothing selected.

files-none-selected = Файл не выделен
files-none-selected-text = Выделите файл, чтобы увидеть сведения о нём.
# $name is the folder in view, or “All files”.
files-tally = { $name }: { $count ->
    [one] { $count } файл
    [few] { $count } файла
    [many] { $count } файлов
   *[other] { $count } файла
}, { $unassigned } без источника

## The going-through: files given to their references.

files-go-through-head = Отнести файлы к источникам…
files-go-through-chosen = { $count ->
    [1] Разобрать его…
    [one] Разобрать выделенные ({ $count })…
    [few] Разобрать выделенные ({ $count })…
    [many] Разобрать выделенные ({ $count })…
   *[other] Разобрать выделенные ({ $count })…
}
files-go-through-nothing = Здесь каждый файл относится к источнику
files-folder-go-through = Разобрать файлы без источника…
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] { $count } файл здесь не относится ни к одному источнику.
    [few] { $count } файла здесь не относятся ни к одному источнику.
    [many] { $count } файлов здесь не относятся ни к одному источнику.
   *[other] { $count } файла здесь не относятся ни к одному источнику.
}
files-unassigned-go = Разобрать их…
files-unassigned-hide = Скрыть
files-going-title = Отнести файлы к источникам
files-going-subtitle = { $count ->
    [one] { $count } файл
    [few] { $count } файла
    [many] { $count } файлов
   *[other] { $count } файла
}
files-going-finding = { $count ->
    [1] Определяется, что это за файл…
    [one] Определяется, что это за файлы: { $count }…
    [few] Определяется, что это за файлы: { $count }…
    [many] Определяется, что это за файлы: { $count }…
   *[other] Определяется, что это за файлы: { $count }…
}
files-going-progress = { $done } из { $count }: { $name }
files-going-finding-hint = В каждом файле ищутся идентификатор и название, читается его имя, а первая страница сравнивается с вашими источниками. Найденное хранится, пока приложение открыто.
files-going-stop = Остановить
files-going-failed = Не удалось определить, что это за файлы
files-going-all-certain = { $count ->
    [1] Найденный наверняка:
    [one] Все найденные наверняка, { $count }:
    [few] Все найденные наверняка, { $count }:
    [many] Все найденные наверняка, { $count }:
   *[other] Все найденные наверняка, { $count }:
}
files-going-all-probable = { $count ->
    [1] Найденный предположительно:
    [one] Все найденные предположительно, { $count }:
    [few] Все найденные предположительно, { $count }:
    [many] Все найденные предположительно, { $count }:
   *[other] Все найденные предположительно, { $count }:
}
files-going-all-new = { $count ->
    [1] Новый, из сервисов:
    [one] Все новые, из сервисов, { $count }:
    [few] Все новые, из сервисов, { $count }:
    [many] Все новые, из сервисов, { $count }:
   *[other] Все новые, из сервисов, { $count }:
}
files-going-all-nothing = { $count ->
    [1] Тот, для которого ничего не найдено:
    [one] Те, для которых ничего не найдено, { $count }:
    [few] Те, для которых ничего не найдено, { $count }:
    [many] Те, для которых ничего не найдено, { $count }:
   *[other] Те, для которых ничего не найдено, { $count }:
}
files-going-this-new = Новый источник
files-going-show-all = Показать все { $count }
files-going-what = Источник для { $name }
files-going-this = Этот
files-going-other = Другой…
files-going-new = Новый источник…
files-going-later = Позже
files-going-certain = наверняка
files-going-probable = предположительно
files-going-which = Предложенный источник
# $origin is where the description comes from: a service, or the file.
files-going-lookup = Новый источник · из { $origin }
files-going-nothing = Ничего не найдено
files-going-chosen = Выбран
files-going-made-here = Создан здесь
files-going-none = Ни один из файлов не удалось разобрать.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] { $count } файл не просмотрен. Он остаётся как есть, до другого раза.
    [few] { $count } файла не просмотрены. Они остаются как есть, до другого раза.
    [many] { $count } файлов не просмотрены. Они остаются как есть, до другого раза.
   *[other] { $count } файла не просмотрены. Они остаются как есть, до другого раза.
}
files-going-counts = { $assign } отнести, { $later } на потом
files-going-done = { $count ->
    [0] Относить нечего
    [1] Отнести файл к его источнику
    [one] Отнести { $count } файл к их источникам
    [few] Отнести { $count } файла к их источникам
    [many] Отнести { $count } файлов к их источникам
   *[other] Отнести { $count } файла к их источникам
}
files-going-applying = Отнесение файлов к их источникам…
files-going-source = Файлы
files-going-assigned = { $count ->
    [0] Ни один файл не отнесён
    [one] Отнесён { $count } файл
    [few] Отнесены { $count } файла
    [many] Отнесено { $count } файлов
   *[other] Отнесены { $count } файла
}
files-going-made = { $count ->
    [one] { $count } новый источник
    [few] { $count } новых источника
    [many] { $count } новых источников
   *[other] { $count } новых источника
}
files-going-later-count = { $count } оставлено на потом
files-going-undo = Отменить
files-going-undone = { $count ->
    [0] Ни один файл не возвращён
    [one] Возвращён { $count } файл
    [few] Возвращены { $count } файла
    [many] Возвращено { $count } файлов
   *[other] Возвращены { $count } файла
}
files-going-undone-made = { $count ->
    [one] удалён { $count } новый источник
    [few] удалены { $count } новых источника
    [many] удалено { $count } новых источников
   *[other] удалены { $count } новых источника
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [one] Отменить: { $count } файл отнесён к источнику
    [few] Отменить: { $count } файла отнесены к источникам
    [many] Отменить: { $count } файлов отнесены к источникам
   *[other] Отменить: { $count } файла отнесены к источникам
}

## Exporting.

files-export-folder-title = Выберите папку для экспорта
files-export-title = { $count ->
    [one] Экспортировать { $count } файл
    [few] Экспортировать { $count } файла
    [many] Экспортировать { $count } файлов
   *[other] Экспортировать { $count } файла
}
files-export-all-what = Все файлы записываются в папку, которую вы сейчас выберете, под названием своего источника — «Автор год - Название» — или под своим, если источника нет; ваши папки становятся папками в ней.
files-export-folder-what = Файлы папки записываются в ту, которую вы сейчас выберете, под названиями своих источников или под своими, если источника нет; вложенные папки становятся папками в ней.
files-export-files-what = { $count ->
    [1] Файл записывается в папку, которую вы сейчас выберете, под названием своего источника или под своим, если источника нет.
    [one] Файлы записываются в папку, которую вы сейчас выберете, под названиями своих источников или под своими, если источника нет.
    [few] Файлы записываются в папку, которую вы сейчас выберете, под названиями своих источников или под своими, если источника нет.
    [many] Файлы записываются в папку, которую вы сейчас выберете, под названиями своих источников или под своими, если источника нет.
   *[other] Файлы записываются в папку, которую вы сейчас выберете, под названиями своих источников или под своими, если источника нет.
}
files-export-bib = Вместе с references.bib
files-export-bib-hint = Работы, к которым относятся файлы, с указанием, где записаны их файлы, чтобы Zotero или JabRef могли прочитать всю папку.
files-export-go = Выбрать папку…
files-exporting = { $count ->
    [1] Экспорт файла…
    [one] Экспорт { $count } файла…
    [few] Экспорт { $count } файлов…
    [many] Экспорт { $count } файлов…
   *[other] Экспорт { $count } файла…
}
files-exporting-progress = Экспорт { $done } из { $count }: { $name }
files-exported = { $count ->
    [0] Ни один файл не экспортирован
    [one] Экспортирован { $count } файл
    [few] Экспортированы { $count } файла
    [many] Экспортировано { $count } файлов
   *[other] Экспортированы { $count } файла
}
files-exported-folders = { $count ->
    [one] { $count } папка
    [few] { $count } папки
    [many] { $count } папок
   *[other] { $count } папки
}
files-exported-bib = вместе с references.bib
files-exported-stopped = остановлено, осталось { $count }
files-exported-show = Показать
files-export-failed = Не удалось экспортировать файлы
files-reveal-failed = Не удалось показать папку
files-export = Экспортировать…
files-export-chosen = Экспортировать выделенные ({ $count })…
files-export-all = Экспортировать все файлы…

## A file shown in a side of the window (2026-10-26).

files-show = Добавить во вкладки документа…
files-open-elsewhere = Открыть в другой программе

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = Просмотр
files-rename = Переименовать
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Щёлкните дважды или нажмите F2, чтобы переименовать
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = Открыть в { $program }
files-open-with = Открыть с помощью…
# The title of the window in which the program is chosen as a file.
files-open-with-title = Чем открыть файл «{ $name }»
# What the window offers to choose, on macOS.
files-open-with-programs = Программы
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Другая программа…
files-open-with-system = По умолчанию в системе

# One place for files: images are files of the library (ADR 0070).
files-add-images = Добавить изображения…
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [1] «{ $name }» теперь среди файлов
    [one] { $count } изображение теперь среди файлов
    [few] { $count } изображения теперь среди файлов
    [many] { $count } изображений теперь среди файлов
   *[other] { $count } изображения теперь среди файлов
}

# One place for files, the view (ADR 0070).
files-view = Просмотр
files-as-list = Списком
files-as-grid = Эскизами
files-size-small = Мелкие
files-size-medium = Средние
files-size-large = Крупные
files-include-subfolders = Включая вложенные папки
files-sort-kind = По типу
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Используется в
files-used-figure = Изображение в документе «{ $project }»
files-used-figures = { $count ->
    [one] Изображение в { $count } документе
    [few] Изображение в { $count } документах
    [many] Изображение в { $count } документах
   *[other] Изображение в { $count } документа
}
files-used-font = Шрифт в документе «{ $project }»
files-used-fonts = { $count ->
    [one] Шрифт в { $count } документе
    [few] Шрифт в { $count } документах
    [many] Шрифт в { $count } документах
   *[other] Шрифт в { $count } документа
}
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = Профиль печати в документе «{ $project }»
files-used-profiles = { $count ->
    [one] Профиль печати в { $count } документе
    [few] Профиль печати в { $count } документах
    [many] Профиль печати в { $count } документах
   *[other] Профиль печати в { $count } документа
}
files-used-nowhere = Пока не используется
files-pixels-label = Разрешение
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Описание
files-preview-none = Для файлов этого типа предпросмотра нет
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Создан из
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] Это изображение в { $count } документе; на его месте не будет ничего.
    [few] Это изображение в { $count } документах; на его месте не будет ничего.
    [many] Это изображение в { $count } документах; на его месте не будет ничего.
   *[other] Это изображение в { $count } документа; на его месте не будет ничего.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] Этим шрифтом набран { $count } документ; там, где шрифт не установлен, он будет выглядеть иначе.
    [few] Этим шрифтом набраны { $count } документа; там, где шрифт не установлен, они будут выглядеть иначе.
    [many] Этим шрифтом набрано { $count } документов; там, где шрифт не установлен, они будут выглядеть иначе.
   *[other] Этим шрифтом набраны { $count } документа; там, где шрифт не установлен, они будут выглядеть иначе.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] Это профиль печати, для которого экспортируется { $count } документ; без него это невозможно.
    [few] Это профиль печати, для которого экспортируются { $count } документа; без него это невозможно.
    [many] Это профиль печати, для которого экспортируется { $count } документов; без него это невозможно.
   *[other] Это профиль печати, для которого экспортируются { $count } документа; без него это невозможно.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Среди них изображения в { $count } документе; на их месте не будет ничего.
    [few] Среди них изображения в { $count } документах; на их месте не будет ничего.
    [many] Среди них изображения в { $count } документах; на их месте не будет ничего.
   *[other] Среди них изображения в { $count } документа; на их месте не будет ничего.
}
files-remove-many-used-font = { $count ->
    [one] Среди них есть шрифты, которыми набран { $count } документ; там, где они не установлены, он будет выглядеть иначе.
    [few] Среди них есть шрифты, которыми набраны { $count } документа; там, где они не установлены, документы будут выглядеть иначе.
    [many] Среди них есть шрифты, которыми набрано { $count } документов; там, где они не установлены, документы будут выглядеть иначе.
   *[other] Среди них есть шрифты, которыми набраны { $count } документа; там, где они не установлены, документы будут выглядеть иначе.
}
files-remove-many-used-profile = { $count ->
    [one] Среди них профили печати, для которых экспортируется { $count } документ; без них это невозможно.
    [few] Среди них профили печати, для которых экспортируются { $count } документа; без них это невозможно.
    [many] Среди них профили печати, для которых экспортируется { $count } документов; без них это невозможно.
   *[other] Среди них профили печати, для которых экспортируются { $count } документа; без них это невозможно.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Копии, созданные из него

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = Нет документа, к которому можно добавить
files-added-to-tabs = Добавлено во вкладки документа «{ $project }»
files-already-in-tabs = Уже во вкладках документа «{ $project }»
files-show-tabs = Показать
files-name-by-reference = Назвать по источнику
files-name-by-references = Назвать по источникам
files-named = { $count ->
    [one] { $count } файл назван по источнику
    [few] { $count } файла названы по источникам
    [many] { $count } файлов названы по источникам
   *[other] { $count } файла названы по источникам
}
files-named-kept = { $count ->
    [one] { $count } файл без источника сохранил своё название
    [few] { $count } файла без источника сохранили свои названия
    [many] { $count } файлов без источника сохранили свои названия
   *[other] { $count } файла без источника сохранили свои названия
}
files-named-none = Названия и так были по источникам

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Копировать
files-copy-chosen = Копировать выделенные ({ $count })
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [1] Копировать изображение
    [one] Копировать { $count } изображение
    [few] Копировать { $count } изображения
    [many] Копировать { $count } изображений
   *[other] Копировать { $count } изображения
}
files-copied = { $count ->
    [1] Скопировано
    [one] Скопирован { $count } файл
    [few] Скопированы { $count } файла
    [many] Скопировано { $count } файлов
   *[other] Скопированы { $count } файла
}
files-copy-failed = Не удалось скопировать файл

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Уменьшить…
files-smaller-title = Уменьшить файл «{ $name }»
# Under the title of the dialog.
files-smaller-beside = Рядом с ним создаётся новый файл.
files-smaller-resolution = Разрешение (точек на дюйм)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Без изменений
# How good the JPEG of each image is made.
files-smaller-quality = Качество
files-smaller-high = Высокое
files-smaller-medium = Среднее
files-smaller-low = Низкое
files-smaller-colour = Цвет
files-smaller-grey = Серый
files-smaller-black-white = Чёрно-белый
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = Примерно { $before } → { $after }
files-smaller-trying = Проверка…
files-smaller-no-images = В нём нет изображений.
files-smaller-none = Уменьшить ничего не получится.
files-smaller-go = Уменьшить
# In the line at the foot of the window, while it is made.
files-smaller-working = Уменьшается файл «{ $name }»…
files-smaller-progress = Уменьшается файл «{ $name }», изображение { $done } из { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Уменьшено: { $before } → { $after }
files-smaller-left = { $count ->
    [one] { $count } изображение осталось как было
    [few] { $count } изображения остались как были
    [many] { $count } изображений остались как были
   *[other] { $count } изображения остались как были
}
files-smaller-nothing = В файле «{ $name }» нечего уменьшить
files-smaller-failed = Не удалось уменьшить файл «{ $name }»

## The reference of one file, and the services searched by title (record 0156).

files-find = Найти его источник…
files-find-title = Источник файла «{ $name }»
files-find-finding = Поиск источника…
files-find-read = Прочитано в файле
files-find-read-title = Название
files-find-read-people = Люди
files-find-read-year = Год
files-find-read-number = Номер
files-find-read-nothing = В нём ничего не удалось прочитать.
files-find-proposals = Предложения
files-find-words = Искать
files-find-search = Найти
files-find-stop = Остановить
files-find-this = Этот
files-find-other = Другой источник…
files-find-new = Новый источник
files-find-given = Отнесён к источнику: { $reference }
files-find-failed = Не удалось найти источник
files-find-give-failed = Не удалось отнести файл к источнику
files-proposed-searched = Новый источник · из { $source }, по названию
files-proposed-words = Новый источник · из { $source }, по словам поиска
files-proposed-sent = Искали: { $words }
files-going-search-titles = Искать по названию, если номер не найден
files-going-searching = Поиск по названию…

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Убрать лишнее из файла…
# The same, for several PDFs at once.
files-unclutter-many = Убрать лишнее из файлов…
files-without-title = Копия файла «{ $name }» без…
# Under the title of the window.
files-without-beside = Рядом с ним создаётся новый файл.
files-without-reading = Чтение…
files-without-nothing = В нём нет ничего, что можно убрать.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Комментарии и пометки
files-without-kind-repeated = Повторяющиеся изображения
files-without-kind-links = Гиперссылки
files-without-kind-bookmarks = Закладки
files-without-kind-attached = Вложенные файлы
files-without-kind-forms = Формы
files-without-kind-scripts = Сценарии
files-without-kind-thumbnails = Эскизы
files-without-kind-about = Метаданные
files-without-kind-programs = Данные программ
files-without-kind-unseen = Скрытый текстовый слой
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] { $count } комментарий
    [few] { $count } комментария
    [many] { $count } комментариев
   *[other] { $count } комментария
}
files-without-count-links = { $count ->
    [one] { $count } гиперссылка
    [few] { $count } гиперссылки
    [many] { $count } гиперссылок
   *[other] { $count } гиперссылки
}
files-without-count-bookmarks = { $count ->
    [one] { $count } закладка
    [few] { $count } закладки
    [many] { $count } закладок
   *[other] { $count } закладки
}
files-without-count-attached = { $count ->
    [one] { $count } файл
    [few] { $count } файла
    [many] { $count } файлов
   *[other] { $count } файла
}
files-without-count-forms = { $count ->
    [one] { $count } поле
    [few] { $count } поля
    [many] { $count } полей
   *[other] { $count } поля
}
files-without-count-scripts = { $count ->
    [one] { $count } сценарий
    [few] { $count } сценария
    [many] { $count } сценариев
   *[other] { $count } сценария
}
files-without-count-thumbnails = { $count ->
    [one] на { $count } странице
    [few] на { $count } страницах
    [many] на { $count } страницах
   *[other] на { $count } страницы
}
files-without-count-programs = { $count ->
    [one] в { $count } месте
    [few] в { $count } местах
    [many] в { $count } местах
   *[other] в { $count } места
}
files-without-count-unseen = { $count ->
    [one] на { $count } странице
    [few] на { $count } страницах
    [many] на { $count } страницах
   *[other] на { $count } страницы
}
# Of a picture repeated: on how many pages it is drawn.
files-without-on-pages = { $count ->
    [one] на { $count } странице
    [few] на { $count } страницах
    [many] на { $count } страницах
   *[other] на { $count } страницы
}
# What stands for a picture repeated: its size in pixels.
files-without-picture-alt = Изображение { $width } × { $height }
files-without-signed = PDF подписан; копия — нет.
files-without-filled = Заполненные значения убираются вместе с формами.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = Примерно { $before } → { $after }
files-without-go = Создать копию
# In the line at the foot of the window, while it is made.
files-without-working = Создаётся копия файла «{ $name }»…
files-without-progress = Создаётся копия файла «{ $name }», страница { $done } из { $count }
# The message when it is made: the size before, and the size after.
files-without-made = Копия создана: { $before } → { $after }
files-without-failed = Не удалось создать копию файла «{ $name }»

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Каждый новый файл создаётся рядом со своим PDF. Ни один не удаляется.
files-many-stop = Остановить
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Остановлено после { $done } из { $count }
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] { $count } файл не удалось прочитать
    [few] { $count } файла не удалось прочитать
    [many] { $count } файлов не удалось прочитать
   *[other] { $count } файла не удалось прочитать
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] Удалён { $count } созданный файл
    [few] Удалены { $count } созданных файла
    [many] Удалено { $count } созданных файлов
   *[other] Удалены { $count } созданных файла
}
files-many-undo-failed = Не удалось удалить созданные файлы
files-smaller-many-title = Уменьшить файлы PDF ({ $count })
# While what each comes to is found, one file after another.
files-smaller-many-trying = Проверка { $done } из { $count }: { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → примерно { $after }
files-smaller-many-no-images = Без изображений
files-smaller-many-not-tried = Не проверен
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [one] { $count } файл, где выиграть почти нечего
    [few] { $count } файла, где выиграть почти нечего
    [many] { $count } файлов, где выиграть почти нечего
   *[other] { $count } файла, где выиграть почти нечего
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [one] { $count } файл, { $before } → примерно { $after }
    [few] { $count } файла, { $before } → примерно { $after }
    [many] { $count } файлов, { $before } → примерно { $after }
   *[other] { $count } файла, { $before } → примерно { $after }
}
files-smaller-many-go = Уменьшить ({ $count })
files-smaller-many-unread = Не удалось определить, какими станут файлы
# In the line at the foot of the window, while they are made.
files-smaller-many-working = Уменьшаются файлы PDF ({ $count })…
files-smaller-many-progress = Уменьшение { $done } из { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] Уменьшен { $count } файл: { $before } → { $after }
    [few] Уменьшены { $count } файла: { $before } → { $after }
    [many] Уменьшено { $count } файлов: { $before } → { $after }
   *[other] Уменьшены { $count } файла: { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] { $count } не стал меньше, и нового файла для него нет
    [few] { $count } не стали меньше, и новых файлов для них нет
    [many] { $count } не стали меньше, и новых файлов для них нет
   *[other] { $count } не стали меньше, и новых файлов для них нет
}
files-smaller-many-not-made = { $count ->
    [one] { $count } не удалось уменьшить
    [few] { $count } не удалось уменьшить
    [many] { $count } не удалось уменьшить
   *[other] { $count } не удалось уменьшить
}
files-smaller-many-nothing = Ничего не удалось уменьшить
files-smaller-many-failed = Не удалось уменьшить файлы
files-without-many-title = Копии файлов PDF ({ $count }) без…
# While what each file holds is read, one file after another.
files-without-many-reading = Чтение { $done } из { $count }: { $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [one] в { $count } файле
    [few] в { $count } файлах
    [many] в { $count } файлах
   *[other] в { $count } файла
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [one] ещё { $count } файл
    [few] ещё { $count } файла
    [many] ещё { $count } файлов
   *[other] ещё { $count } файла
}
files-without-many-signed = { $count ->
    [one] { $count } файл подписан; его копия — нет.
    [few] { $count } файла подписаны; их копии — нет.
    [many] { $count } файлов подписаны; их копии — нет.
   *[other] { $count } файла подписаны; их копии — нет.
}
files-without-many-filled = { $count ->
    [one] Заполненное уходит вместе с формой, в { $count } файле.
    [few] Заполненное уходит вместе с формой, в { $count } файлах.
    [many] Заполненное уходит вместе с формой, в { $count } файлах.
   *[other] Заполненное уходит вместе с формой, в { $count } файла.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] { $count } файл, { $before } → примерно { $after }
    [few] { $count } файла, { $before } → примерно { $after }
    [many] { $count } файлов, { $before } → примерно { $after }
   *[other] { $count } файла, { $before } → примерно { $after }
}
files-without-many-go = Создать копии ({ $count })
files-without-many-unread = Не удалось прочитать, что есть в файлах
# In the line at the foot of the window, while they are made.
files-without-many-working = { $count ->
    [one] Создаётся { $count } копия…
    [few] Создаются { $count } копии…
    [many] Создаётся { $count } копий…
   *[other] Создаются { $count } копии…
}
files-without-many-progress = Создаётся копия { $done } из { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] Создана { $count } копия: { $before } → { $after }
    [few] Созданы { $count } копии: { $before } → { $after }
    [many] Создано { $count } копий: { $before } → { $after }
   *[other] Созданы { $count } копии: { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] { $count } копию не удалось создать
    [few] { $count } копии не удалось создать
    [many] { $count } копий не удалось создать
   *[other] { $count } копии не удалось создать
}
files-without-many-nothing = Ни одной копии не удалось создать
files-without-many-failed = Не удалось создать копии

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Папка
files-column-name = Имя файла
files-column-size = Размер
files-column-reference = Источник
files-column-added = Дата добавления
files-column-kind = Тип
files-columns = Столбцы
files-sort-folder = По папке

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Показать, что в нём
files-thing-hide = Скрыть, что в нём
files-thing-show-page = Показать на странице
files-thing-page = Страница { $page }
files-thing-more = { $count ->
    [one] и ещё { $count }
    [few] и ещё { $count }
    [many] и ещё { $count }
   *[other] и ещё { $count }
}
files-thing-none = Ничего из этого не удалось прочитать.
files-thing-untitled = Без названия
files-thing-empty = Пусто
# The kinds of comments and markings.
files-thing-note = Заметка
files-thing-highlight = Подсветка
files-thing-underline = Подчёркивание
files-thing-struckOut = Зачёркивание
files-thing-text = Текст на странице
files-thing-line = Линия
files-thing-shape = Фигура
files-thing-drawing = Рисунок от руки
files-thing-stamp = Штамп
files-thing-marking = Пометка
# Where a link leads.
files-thing-to-page = К странице { $page }
files-thing-to-named = К месту «{ $name }» в файле
files-thing-to-file = К файлу { $name }
files-thing-to-nowhere = Цель неизвестна
# Where a script runs.
files-thing-runs-opening = Когда файл открывается
files-thing-runs-name = По имени «{ $name }»
files-thing-runs-field = У поля «{ $name }»
files-thing-runs-page = Когда страница { $page } открывается или закрывается
files-thing-runs-marking = У пометки на странице { $page }
files-thing-runs-document = Когда файл закрывают, сохраняют или печатают
files-thing-runs-other = В другом месте файла
