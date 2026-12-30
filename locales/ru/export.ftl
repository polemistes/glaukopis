# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = документ
export-title = Экспорт
export-kind = Вид файла
export-pdf-about = Так, как печатается
export-docx-about = То, что просят большинство издательств и журналов
export-odt-about = Для LibreOffice Writer и других
export-latex-about = Для набора в LuaLaTeX или XeLaTeX
export-markdown-about = Простой текст, ссылки — ключами
export-html = Веб-страница
export-html-about = Один файл, для чтения в браузере
export-epub = Электронная книга
export-epub-about = EPUB, для читалок и приложений для чтения; текст набирает читалка
export-biblatex = Оставить ссылки командами BibLaTeX
export-biblatex-hint = Источники записываются в файл .bib рядом с документом. Стилем цитирования тогда служит ближайший к выбранному стиль BibLaTeX.

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = Оформление
export-as-design = Как в макете
# Every style by its name, and nothing said of how it looks.
export-plain = Простое
export-page = Размер страницы и поля
export-as-pages = Как на страницах
export-not-said = Не указывать
export-edges = Колонтитулы
export-none = Нет
export-breaks = Разрывы страниц
export-columns = Колонки
export-columns-one = Одна
export-fields = Поля в тексте
export-as-fields = Полями
export-as-words = Словами
export-notes = Сноски на полях
export-as-footnotes = Сносками внизу
export-in-frames = В рамках
# What boxes show on the pages that the text does not hold.
export-boxes = Блоки
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Рядом с текстом
# Each as paragraphs of the text.
export-boxes-text = В тексте
export-annotations = Пометы
export-left-out = Пропустить
export-in-line = В строке
# The lines are counted by the program that opens the file.
export-counted-word = Номера строк Word
export-counted-writer = Номера строк Writer
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Место в строке
export-before = До
export-after = После
export-set-off = Отделить
export-tab = Табуляцией
export-spaces = { $count ->
    [one] { $count } пробелом
    [few] { $count } пробелами
    [many] { $count } пробелами
   *[other] { $count } пробела
}
# The choices saved under a name, one for each who receives files.
export-set = Набор параметров
export-set-none = Наборы
export-set-save = Сохранить как…
export-set-name = Название

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Экспортировать как { $kind }
export-run = Экспортировать…
export-working = Создание документа…
export-failed = Не удалось создать документ.
export-stop = Остановить
export-stopped = Создание остановлено. Файл не записан.
# Under the name of the file that was made: another file made with it.
export-also = вместе с { $file }
export-missing = { $count ->
    [one] { $count } цитируемая работа не найдена и отмечена в тексте.
    [few] { $count } цитируемые работы не найдены и отмечены в тексте.
    [many] { $count } цитируемых работ не найдены и отмечены в тексте.
   *[other] { $count } цитируемые работы не найдены и отмечены в тексте.
}
export-show-in-folder = Показать в папке
export-open-failed = Не удалось открыть файл
export-folder-failed = Не удалось открыть папку
export-another = Экспортировать ещё
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Подготовка к печати: { $count } страница…
    [few] Подготовка к печати: { $count } страницы…
    [many] Подготовка к печати: { $count } страниц…
   *[other] Подготовка к печати: { $count } страницы…
}
export-print-failed = Не удалось напечатать страницы

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Для чего
# to be read on a screen and printed on one's own printer;
export-pdf-screen = Для экрана
# to be printed on a printing press, in its inks;
export-pdf-press = Для типографии
# to be kept in an archive, unchanged for years.
export-pdf-archive = Для архива
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Печать
# Offset on coated paper, the usual in Europe.
export-press-coated = Мелованная бумага
export-press-coated-older = Мелованная бумага, прежний стандарт
export-press-uncoated = Немелованная бумага
export-press-uncoated-older = Немелованная бумага, прежний стандарт
export-press-yellowish = Немелованная желтоватая бумага
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Рулонный офсет, мелованная бумага
export-press-lightweight = Рулонный офсет, лёгкая мелованная бумага
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Глубокая печать, журнальная бумага
export-press-newsprint = Газетная бумага
export-press-newsprint-america = Газетная бумага, Северная Америка
export-press-coated-america = Мелованная бумага, Северная Америка
export-press-web-america = Рулонный офсет, Северная Америка
export-press-web-america-lower = Рулонный офсет, бумага ниже сортом, Северная Америка
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = Из Glaukopis
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Добавленные
# A profile is the file in which a printer says how their press prints.
export-press-add = Добавить профиль…
export-press-add-title = Добавить профиль печати
# The kind of file in the dialog that asks for one.
export-press-filter = Цветовые профили
export-press-add-failed = Не удалось добавить профиль.
export-marks-cut = Метки обреза
export-marks-folds = Метки сгиба
export-black-over = Чёрный наложением
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Вылет: { $mm } мм
export-past-none = Без вылета
export-lacks-looking = Просмотр страниц…
export-lacks-failed = Не удалось просмотреть страницы.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] { $count ->
        [1] Страница { $pages }
       *[other] Страницы { $pages }
    }
    [few] Страницы { $pages }
    [many] Страницы { $pages }
   *[other] Страницы { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: у изображения { $name } { $dots } точек на дюйм, а для типографии нужно { $asked }.
export-lack-not-sharp-nameless = { $pages }: у изображения { $dots } точек на дюйм, а для типографии нужно { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: что-то доходит до края страницы ({ $sides }), а вылета там нет.
export-lack-edge-nowhere = { $pages }: что-то доходит до края страницы ({ $sides }), а у страниц нет вылета.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }: слова стоят ближе { $mm } мм к краю, по которому режется страница ({ $sides }), и могут быть обрезаны.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Страница { $page }: блок элемента «{ $name }» показывает не весь его текст.
export-short-element-things = Страница { $page }: блок элемента «{ $name }» показывает не всё, что в нём есть.
# $kind: what the box has: table, formula or picture.
export-short-figure = Страница { $page }: { $kind ->
    [table] таблица
    [formula] формула
   *[picture] изображение
} из «{ $name }» не помещается в свой блок.
export-short-figure-nameless = Страница { $page }: { $kind ->
    [table] таблица
    [formula] формула
   *[picture] изображение
} не помещается в свой блок.
export-short-box = Страница { $page }: блок показывает не всё, что в нём есть.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Страница { $page }: { $kind ->
    [table] таблица
    [formula] формула
    [picture] изображение
   *[text] текст
} из «{ $name }» выходит за нижний край страницы.
export-short-past-nameless = Страница { $page }: { $kind ->
    [table] таблица
    [formula] формула
    [picture] изображение
   *[text] текст
} выходит за нижний край страницы.
export-short-past-turned = Страница { $page }: таблица из «{ $name }», повёрнутая набок, выходит за боковой край страницы.
export-short-past-turned-nameless = Страница { $page }: таблица, повёрнутая набок, выходит за боковой край страницы.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Страница { $page }: уравнение из «{ $name }» шире своего блока и выходит за его край.
export-short-past-wide-nameless = Страница { $page }: уравнение шире своего блока и выходит за его край.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = Напечатается не всё
export-short-print = Всё равно напечатать
export-side-top = верх
export-side-foot = низ
export-side-left = левая сторона
export-side-right = правая сторона
# The edge away from the spine, of a page that faces another.
export-side-outer = внешняя сторона

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = Для брошюры
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = Печатайте на обеих сторонах, с переворотом по короткому краю.
export-booklet-title = Напечатать брошюрой
export-booklet-paper = Бумага
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } мм
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = Сдвинуть внутренние страницы к сгибу
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = Для брошюры, которую обрезают после скрепления.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Указать
export-booklet-weight = Плотность
export-booklet-thickness = Толщину
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = г/м²
export-booklet-setting = Вёрстка страниц…
export-booklet-failed = Не удалось сверстать страницы.
# What the booklet comes to.
export-booklet-sheets = { $pages ->
    [one] { $pages } страница
    [few] { $pages } страницы
    [many] { $pages } страниц
   *[other] { $pages } страницы
} { $sheets ->
    [one] на { $sheets } листе
    [few] на { $sheets } листах
    [many] на { $sheets } листах
   *[other] на { $sheets } листа
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = Страницы уменьшены до { $percent } % своего размера, чтобы поместиться на половине листа.
export-booklet-empty = { $count ->
    [one] { $count } пустая страница в конце.
    [few] { $count } пустые страницы в конце.
    [many] { $count } пустых страниц в конце.
   *[other] { $count } пустой страницы в конце.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = Самые внутренние страницы сдвинуты к сгибу на { $mm } мм.
export-booklet-printer = Принтер печатает
export-booklet-printer-both = На обеих сторонах
export-booklet-printer-one = На одной стороне
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = В окне принтера выберите печать на обеих сторонах, с переворотом по короткому краю.
export-booklet-fronts-first = Сначала печатаются лицевые стороны листов, потом оборотные.
export-booklet-print = Напечатать…
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = Лицевые стороны напечатаны. Переверните стопку и снова вложите её в принтер.
export-booklet-print-backs = Напечатать оборотные…
