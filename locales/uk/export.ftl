# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = документ
export-title = Експорт
export-kind = Тип файлу
export-pdf-about = Таким, як друкується
export-docx-about = Те, чого просить більшість видавців і журналів
export-odt-about = Для LibreOffice Writer та інших
export-latex-about = Для набору LuaLaTeX або XeLaTeX
export-markdown-about = Простий текст, цитування як ключі
export-html = Вебсторінка
export-html-about = Один файл, щоб читати в браузері
export-epub = Електронна книжка
export-epub-about = EPUB, для читалок і програм, що їх читають; текст набирає читалка
export-biblatex = Зберегти цитування як команди BibLaTeX
export-biblatex-hint = Джерела записуються у файл .bib поруч зі створеним. Стиль цитування тоді — найближчий у BibLaTeX до вибраного.

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = Оформлення
export-as-design = Як у макеті
# Every style by its name, and nothing said of how it looks.
export-plain = Просте
export-page = Розмір і поля сторінки
export-as-pages = Як на сторінках
export-not-said = Не задавати
export-edges = Колонтитули
export-none = Немає
export-breaks = Розриви сторінок
export-columns = Колонки
export-columns-one = Одна
export-fields = Поля в тексті
export-as-fields = Як поля
export-as-words = Як слова
export-notes = Примітки на полях
export-as-footnotes = Як примітки внизу сторінки
export-in-frames = У рамках
# What boxes show on the pages that the text does not hold.
export-boxes = Блоки
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Поруч із текстом
# Each as paragraphs of the text.
export-boxes-text = У тексті
export-annotations = Анотації на полях
export-left-out = Не включати
export-in-line = У рядку
# The lines are counted by the program that opens the file.
export-counted-word = Номери рядків Word
export-counted-writer = Номери рядків Writer
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Місце в рядку
export-before = Перед
export-after = Після
export-set-off = Відділити
export-tab = Табуляція
export-spaces = { $count ->
    [one] { $count } пробіл
    [few] { $count } пробіли
    [many] { $count } пробілів
   *[other] { $count } пробілу
}
# The choices saved under a name, one for each who receives files.
export-set = Набір варіантів
export-set-none = Набори
export-set-save = Зберегти як…
export-set-name = Назва

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Експортувати як { $kind }
export-run = Експортувати…
export-working = Створення файлу…
export-failed = Не вдалося створити файл.
export-stop = Зупинити
export-stopped = Створення зупинено. Файл не записано.
# Under the name of the file that was made: another file made with it.
export-also = разом із { $file }
export-missing = { $count ->
    [one] { $count } цитовану працю не знайдено, і її позначено в тексті.
    [few] { $count } цитовані праці не знайдено, і їх позначено в тексті.
    [many] { $count } цитованих праць не знайдено, і їх позначено в тексті.
   *[other] { $count } цитованої праці не знайдено, і їх позначено в тексті.
}
export-show-in-folder = Показати в теці
export-open-failed = Не вдалося відкрити файл
export-folder-failed = Не вдалося відкрити теку
export-another = Експортувати ще
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Підготовка { $count } сторінки до друку…
    [few] Підготовка { $count } сторінок до друку…
    [many] Підготовка { $count } сторінок до друку…
   *[other] Підготовка { $count } сторінки до друку…
}
export-print-failed = Не вдалося надрукувати сторінки

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Призначення
# to be read on a screen and printed on one's own printer;
export-pdf-screen = Екран
# to be printed on a printing press, in its inks;
export-pdf-press = Друкарня
# to be kept in an archive, unchanged for years.
export-pdf-archive = Архів
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Друк
# Offset on coated paper, the usual in Europe.
export-press-coated = Крейдований папір
export-press-coated-older = Крейдований папір, давніший стандарт
export-press-uncoated = Некрейдований папір
export-press-uncoated-older = Некрейдований папір, давніший стандарт
export-press-yellowish = Некрейдований жовтуватий папір
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Рулонний офсет, крейдований папір
export-press-lightweight = Рулонний офсет, легкий крейдований папір
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Глибокий друк, журнальний папір
export-press-newsprint = Газетний папір
export-press-newsprint-america = Газетний папір, Північна Америка
export-press-coated-america = Крейдований папір, Північна Америка
export-press-web-america = Рулонний офсет, Північна Америка
export-press-web-america-lower = Рулонний офсет, нижчий ґатунок, Північна Америка
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = Разом із Glaukopis
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Додані
# A profile is the file in which a printer says how their press prints.
export-press-add = Додати профіль…
export-press-add-title = Додати профіль друку
# The kind of file in the dialog that asks for one.
export-press-filter = Колірні профілі
export-press-add-failed = Не вдалося додати профіль.
export-marks-cut = Мітки обрізу
export-marks-folds = Мітки згину
export-black-over = Чорне поверх інших фарб
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Виліт: { $mm } мм
export-past-none = Без вильоту
export-lacks-looking = Перегляд сторінок…
export-lacks-failed = Не вдалося переглянути сторінки.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [1] Сторінка { $pages }
    [one] Сторінки { $pages }
    [few] Сторінки { $pages }
    [many] Сторінки { $pages }
   *[other] Сторінки { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: роздільність зображення { $name } у точках на дюйм — { $dots }, а для друкарні потрібно { $asked }.
export-lack-not-sharp-nameless = { $pages }: роздільність зображення в точках на дюйм — { $dots }, а для друкарні потрібно { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: щось доходить до краю сторінки ({ $sides }), де немає вильоту.
export-lack-edge-nowhere = { $pages }: щось доходить до краю сторінки ({ $sides }), а сторінки не мають вильоту.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }: слова стоять ближче ніж за { $mm } мм від краю сторінки ({ $sides }), де її обрізають, і їх може бути зрізано.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Сторінка { $page }: блок елемента «{ $name }» показує не весь його текст.
export-short-element-things = Сторінка { $page }: блок елемента «{ $name }» показує не все, що в ньому є.
# $kind: what the box has: table, formula or picture.
export-short-figure = Сторінка { $page }: { $kind ->
    [table] таблиця
    [formula] формула
   *[picture] зображення
} в елементі «{ $name }» не вміщується у свій блок.
export-short-figure-nameless = Сторінка { $page }: { $kind ->
    [table] таблиця
    [formula] формула
   *[picture] зображення
} не вміщується у свій блок.
export-short-box = Сторінка { $page }: один із блоків показує не все, що в ньому є.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Сторінка { $page }: { $kind ->
    [table] таблиця
    [formula] формула
    [picture] зображення
   *[text] текст
} в елементі «{ $name }» виступає за нижній край сторінки.
export-short-past-nameless = Сторінка { $page }: { $kind ->
    [table] таблиця
    [formula] формула
    [picture] зображення
   *[text] текст
} виступає за нижній край сторінки.
export-short-past-turned = Сторінка { $page }: повернута на бік таблиця в елементі «{ $name }» виступає за бічний край сторінки.
export-short-past-turned-nameless = Сторінка { $page }: повернута на бік таблиця виступає за бічний край сторінки.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Сторінка { $page }: рівняння в елементі «{ $name }» ширше за свій блок і виступає за його край.
export-short-past-wide-nameless = Сторінка { $page }: рівняння ширше за свій блок і виступає за його край.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = Друкується не все
export-short-print = Усе одно друкувати
export-side-top = верхній
export-side-foot = нижній
export-side-left = лівий
export-side-right = правий
# The edge away from the spine, of a page that faces another.
export-side-outer = зовнішній

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = Брошура
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = Друкуйте з обох боків, із перевертанням за коротким краєм.
export-booklet-title = Надрукувати як брошуру
export-booklet-paper = Папір
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } мм
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = Зсунути внутрішні сторінки до згину
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = Для брошури, яку обрізають після зшивання.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Задати
export-booklet-weight = Щільність
export-booklet-thickness = Товщина
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = г/м²
export-booklet-setting = Верстання сторінок…
export-booklet-failed = Не вдалося зверстати сторінки.
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] { $pages } сторінка на { $sheets } аркуші
        [few] { $pages } сторінки на { $sheets } аркуші
        [many] { $pages } сторінок на { $sheets } аркуші
       *[other] { $pages } сторінки на { $sheets } аркуші
    }
    [few] { $pages ->
        [one] { $pages } сторінка на { $sheets } аркушах
        [few] { $pages } сторінки на { $sheets } аркушах
        [many] { $pages } сторінок на { $sheets } аркушах
       *[other] { $pages } сторінки на { $sheets } аркушах
    }
    [many] { $pages ->
        [one] { $pages } сторінка на { $sheets } аркушах
        [few] { $pages } сторінки на { $sheets } аркушах
        [many] { $pages } сторінок на { $sheets } аркушах
       *[other] { $pages } сторінки на { $sheets } аркушах
    }
   *[other] { $pages ->
        [one] { $pages } сторінка на { $sheets } аркуша
        [few] { $pages } сторінки на { $sheets } аркуша
        [many] { $pages } сторінок на { $sheets } аркуша
       *[other] { $pages } сторінки на { $sheets } аркуша
    }
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = Сторінки зменшено до { $percent } % їхнього розміру, щоб умістити на половині аркуша.
export-booklet-empty = { $count ->
    [one] { $count } порожня сторінка в кінці.
    [few] { $count } порожні сторінки в кінці.
    [many] { $count } порожніх сторінок у кінці.
   *[other] { $count } порожньої сторінки в кінці.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = Сторінки в самій середині зсунуто на { $mm } мм до згину.
export-booklet-printer = Принтер друкує
export-booklet-printer-both = З обох боків
export-booklet-printer-one = З одного боку
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = У діалозі принтера виберіть друк з обох боків, із перевертанням за коротким краєм.
export-booklet-fronts-first = Спершу друкуються лицьові боки аркушів, потім зворотні.
export-booklet-print = Друкувати…
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = Лицьові боки надруковано. Переверніть стос і знову покладіть його в принтер.
export-booklet-print-backs = Надрукувати зворотні боки…
