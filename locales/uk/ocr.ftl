# Text read from PDFs and pictures by Tesseract: in the dialog of files
# brought in, in the files of a reference, in the store of pictures, and in
# the settings. See locales/README.md.

## Reading

ocr-filter = PDF та зображення
ocr-no-tesseract = Tesseract, який читає текст у зображеннях, не встановлено або не вдалося знайти. Встановіть його менеджером пакунків вашої системи разом із даними мов, які ви читаєте (на Arch: tesseract і tesseract-data-ukr, tesseract-data-eng тощо), або вкажіть у налаштуваннях, де він є.
ocr-failed = Не вдалося прочитати текст.
ocr-looking = Розгляд { $file }…
ocr-about-picture = Текст читається із зображення.
# Where the pages of a PDF are pictures of too few dots to the inch to be read well.
ocr-low-resolution = Сторінки — це зображення з роздільністю { $dpi } dpi: цього замало, щоб добре прочитати літери, що б ви не вибрали.
ocr-low-resolution-text = Повторне читання не поліпшить тексту, який уже є в PDF.

ocr-trying = Читання сторінки { $page }…
ocr-tried-nothing = На сторінці { $label } тексту не прочитано.
ocr-tried-blocks = { $count ->
    [one] Показати { $count } блок тексту
    [few] Показати { $count } блоки тексту
    [many] Показати { $count } блоків тексту
   *[other] Показати { $count } блоку тексту
}
ocr-tried-blocks-hint = Блоки тексту, які знайшов Tesseract, пронумеровано в порядку, у якому він їх читає. Дві колонки, узяті за одну, або примітки, узяті в текст, читаються в хибному порядку: інша верстка може їх розділити.

ocr-read = Прочитати текст
ocr-read-pages = { $count ->
    [one] Прочитати { $count } сторінку
    [few] Прочитати { $count } сторінки
    [many] Прочитати { $count } сторінок
   *[other] Прочитати { $count } сторінки
}
ocr-read-text-pages = Узяти сторінки, що мають текст
ocr-take-text = Узяти текст
ocr-reading = Читання { $file }…
ocr-reading-pages = Прочитано сторінок: { $done } з { $total }
ocr-reading-hint = Сторінка потребує кількох секунд.

## How the text is read: what to try when a reading goes badly

ocr-how-dpi = Роздільність (dpi)
ocr-how-layout = Верстка сторінки
ocr-how-layout-auto = Автоматично
ocr-how-layout-column = Одна колонка
ocr-how-layout-block = Один блок тексту
ocr-how-layout-sparse = Розріджений текст
ocr-how-contrast = Чорно-біле
ocr-how-hint = Що спробувати, коли читання йде погано: вищу роздільність для дрібного друку, одну колонку там, де колонки плутаються, один блок тексту для єдиного абзацу, і чорно-біле для блідого або нерівного друку.

## The languages of the text

ocr-languages = Мови тексту
ocr-languages-hint = Найімовірніша перша. Кожна додаткова сповільнює читання, і не завжди поліпшує його.
ocr-language-add = Додати мову…
ocr-language-remove = Прибрати { $language }
# A script rather than a language: "Latin script".
ocr-language-script = Письмо { $script }
ocr-language-fraktur = { $language }, фрактура
ocr-language-old = { $language }, давніша
ocr-language-vertical = { $language }, вертикальне письмо

## A PDF of the library made searchable

ocr-searchable-button = Зробити придатним для пошуку…
ocr-searchable-title = Зробити PDF придатним для пошуку
ocr-searchable-damaged = PDF не вдалося розібрати, щоб змінити: можливо, він пошкоджений. Його текст усе ж можна внести в документ як елементи.
ocr-searchable-make = Зробити придатним для пошуку
ocr-searchable-done = { $count ->
    [one] PDF придатний для пошуку: прочитано { $count } сторінку
    [few] PDF придатний для пошуку: прочитано { $count } сторінки
    [many] PDF придатний для пошуку: прочитано { $count } сторінок
   *[other] PDF придатний для пошуку: прочитано { $count } сторінки
}
ocr-searchable-failed = { $count ->
    [one] { $count } сторінку не вдалося прочитати.
    [few] { $count } сторінки не вдалося прочитати.
    [many] { $count } сторінок не вдалося прочитати.
   *[other] { $count } сторінки не вдалося прочитати.
}
ocr-searchable-poorly = { $count ->
    [one] { $count } сторінку прочитано погано: { $pages }.
    [few] { $count } сторінки прочитано погано: { $pages }.
    [many] { $count } сторінок прочитано погано: { $pages }.
   *[other] { $count } сторінки прочитано погано: { $pages }.
} Спробуйте для якоїсь сторінки іншу мову або модель фрактури, якщо це готичне письмо.

## A PDF of the library read into a document, as a tree of elements

ocr-map-title = Імпортувати його текст
ocr-map-into = У документ
ocr-map-new-project = Новий документ, названий за ним
ocr-map-make = Імпортувати
ocr-map-making = Імпортування…
ocr-map-failed = Не вдалося створити елементи.

## The text of a picture of the store

ocr-picture-title = Текст у зображенні
ocr-picture-empty = У зображенні не знайдено тексту.
ocr-picture-copy = Копіювати
ocr-picture-copied = Текст скопійовано
ocr-picture-copy-failed = Не вдалося скопіювати текст
ocr-picture-map = Зробити з нього елемент

## Tesseract in the settings

ocr-settings-looking = Пошук…
ocr-settings-missing = Не знайдено. Потрібен, щоб читати текст зі сканів і зображень. Встановіть tesseract менеджером пакунків вашої системи разом із даними мов, які ви читаєте (на Arch: tesseract-data-ukr для української, tesseract-data-eng для англійської, tesseract-data-grc для давньогрецької…), або вкажіть нижче, де він є.
# The Tesseract found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
ocr-settings-needs-newer-system = Знайдений Tesseract потребує macOS { $least } або новішої. Він потрібен лише для того, щоб читати текст у сканах і зображеннях.
ocr-settings-by-itself = Знайдено автоматично
ocr-settings-where = Де Tesseract
ocr-settings-look-failed = Не вдалося пошукати Tesseract
ocr-settings-title = Оптичне розпізнавання символів (OCR)
ocr-settings-has-none = Він не має даних жодної мови: імпортуйте мову нижче або встановіть її менеджером пакунків вашої системи, наприклад tesseract-data-ukr.
ocr-settings-first = Типові мови OCR
ocr-settings-how = Типові параметри OCR
ocr-settings-languages = Мови OCR
ocr-settings-languages-hint = Для OCR Glaukopis використовує Tesseract. Імпортовані тут мовні файли використовуватимуться замість тих, які, можливо, встановлено у вашій системі.
ocr-source-system = Система
ocr-source-imported = Імпортовано
ocr-settings-not-found = Tesseract не знайдено. Вкажіть, де він є, у розділі «Програми» нижче.

## What becomes of the text a PDF has (the same in every dialog that reads one).

ocr-text-title = Текст PDF

## What is found of the text a PDF has, and what can be done with it (ADR 0044).

ocr-text-scheme-greek-names = Грецьке письмо збережено як назви гліфів, і з них можна зробити грецькі літери. Шрифти: { $fonts }.
ocr-text-scheme-expert-names = Капітель і мінускульні цифри збережено за назвами, і з них можна зробити літери й цифри. Шрифти: { $fonts }.
ocr-text-scheme-beta-code = Грецьке письмо записано в Beta Code, і з нього можна зробити грецькі літери.
ocr-text-page = Сторінка { $label }
ocr-text-page-none = На цій сторінці немає тексту: він читається з її зображення.
ocr-text-rest-failed = Наступних сторінок не вдалося прочитати.
ocr-searchable-make-readable = Зробити читним
ocr-searchable-readable-done = { $count ->
    [one] Текст PDF тепер читний: літери повернуто { $count } шрифту
    [few] Текст PDF тепер читний: літери повернуто { $count } шрифтам
    [many] Текст PDF тепер читний: літери повернуто { $count } шрифтам
   *[other] Текст PDF тепер читний: літери повернуто { $count } шрифту
}

## The shape of the pages, and scripts whose letters look alike (ADR 0045).

ocr-shape = Зберегти будову сторінок
ocr-shape-hint = Заголовки, рядки, збережені як рядки, номери на полях, а колонтитули пропущено. Якщо вимкнено, сторінки стають простими абзацами.
# How a PDF read with its shape kept becomes elements: the PDF's own tree, or an element for each page.
ocr-structure = Елементи
ocr-structure-headings = За його заголовками
ocr-page-marks = Позначити, де починається кожна сторінка
ocr-page-marks-hint = Номер сторінки там, де вона починалася.
# What is made of a PDF that was read, asked after the reading: the same reading made anew.
ocr-made-title = Структура
ocr-made-headings = { $count ->
    [0] Заголовків не знайдено
    [one] За { $count } заголовком
    [few] За { $count } заголовками
    [many] За { $count } заголовками
   *[other] За { $count } заголовка
}
ocr-made-pages = { $count ->
    [one] За { $count } сторінкою
    [few] За { $count } сторінками
    [many] За { $count } сторінками
   *[other] За { $count } сторінки
}
ocr-made-failed = Не вдалося створити елементи заново
# The outline shown before a PDF read by its headings is made into elements.
ocr-outline-title = Попередній перегляд
ocr-outline-all = Показати всі { $count }

# The styles of text that recur beside the body, shown after the reading, for the writer to say what each is.
ocr-styles-title = Знайдені стилі
ocr-styles-about = { $count ->
    [one] Поряд з основним текстом повторюється { $count } стиль. Вкажіть, що це, або залиште його як текст.
    [few] Поряд з основним текстом повторюються { $count } стилі. Вкажіть, що є що, або залиште їх як текст.
    [many] Поряд з основним текстом повторюються { $count } стилів. Вкажіть, що є що, або залиште їх як текст.
   *[other] Поряд з основним текстом повторюються { $count } стилю. Вкажіть, що є що, або залиште їх як текст.
}
# How often a style found occurs: "12 times on 9 pages".
ocr-styles-often = { $count ->
    [one] { $count } раз
    [few] { $count } рази
    [many] { $count } разів
   *[other] { $count } разу
} на { $pages ->
    [one] { $pages } сторінці
    [few] { $pages } сторінках
    [many] { $pages } сторінках
   *[other] { $pages } сторінки
}
ocr-styles-own = Власний вид…
ocr-styles-own-name = Назва виду
# The first guess of the name of a kind of your own: the look of the style in words, put together as "{ $look } text", "Smaller italic text", "Indented text", or for lines kept as lines, "{ $look } lines kept", "Lines kept". $kept is yes for lines kept, where a language bends the words of the look by it.
ocr-style-guess = { $kept ->
    [yes] { $look } рядки
   *[other] { $look } текст
}
ocr-style-indented = { $kept ->
    [yes] зміщені
   *[other] зміщений
}
ocr-style-smaller = { $kept ->
    [yes] менші
   *[other] менший
}
ocr-style-larger = { $kept ->
    [yes] більші
   *[other] більший
}
ocr-style-bold = { $kept ->
    [yes] жирні
   *[other] жирний
}
ocr-style-italic = { $kept ->
    [yes] курсивні
   *[other] курсивний
}
# A style that differs from the body only by its font.
ocr-style-family = Текст шрифтом { $family }
ocr-style-other = Інший текст
# A script among the languages chosen, as it stands in the warning below: "the Greek script is read together with the Latin".
ocr-script = { $script ->
    [Greek] грецьке
    [Cyrillic] кириличне
   *[Latin] латинське
}
# $alike: the letters that look alike, in pairs, the first script's first: "ϲ c, ο o, ν v".
ocr-languages-scripts-alike = Два письма читаються разом, { $a } і { $b }: літери, схожі в обох ({ $alike }), часто читаються як літери іншого, і цілі слова виходять хибними. Щоб читати лише одне письмо, приберіть інші.

## The strip of the pages of a PDF, drawn small, to choose a page from.

ocr-strip = Сторінки
ocr-strip-page = Сторінка { $number }
# A page that could not be drawn, where nothing more is said of why.
ocr-strip-page-failed = Не відображено
# $from and $to: the first and the last of the pages, counted from one, that were to be drawn together.
ocr-strip-failed = Сторінки { $from }–{ $to } не вдалося відобразити.

# The panes of the workbench: the picture of the page in view, the text the
# PDF has for it, what Tesseract read of it with the page's trials, and the
# column of the reading settings beside them. The panes' titles and their
# lines on a page without text are ocr-text-page, ocr-text-title and
# ocr-text-page-none above; the blocks drawn on the picture, ocr-tried-blocks.

ocr-settings-heading = Параметри OCR
# The button under the reading settings: the page in view is read with them.
ocr-settings-try = Спробувати сторінку { $page }
# A trial's settings said in a line, where no language was chosen: Tesseract then reads English.
ocr-settings-said-no-language = англійська (типово)
# A trial's settings said in a line, where the page was made black and white before it was read.
ocr-settings-said-contrast = Ч/Б
# How large the picture of the page is shown: the whole page in the pane, or its own size, or twice that.
ocr-picture-size = Розмір зображення
ocr-picture-fit = Умістити
ocr-picture-actual = 100 %
ocr-picture-double = 200 %
# The alternative text of the picture of the page in view.
ocr-picture-alt = Сторінка { $label }
ocr-pane-translated = Розшифрувати назви гліфів
ocr-pane-sound = Читається як текст
ocr-pane-poor = Нечитний текст
ocr-pane-tesseract = Текст OCR
ocr-pane-try-hint = Натисніть «Спробувати сторінку { $page }», щоб прочитати цю сторінку з параметрами поруч.
# How sure Tesseract was of a page tried, in one line: "Page 40: Low confidence (73%) · 89 of 251 words unsure". Low is under 80, good up to 89, high from 90.
ocr-tried-page = Сторінка { $label }:
ocr-confidence-low = Низька певність ({ $confidence } %)
ocr-confidence-good = Добра певність ({ $confidence } %)
ocr-confidence-high = Висока певність ({ $confidence } %)
ocr-tried-unsure = { $unsure ->
    [0] непевних слів немає
   *[other] непевних слів: { $unsure } з { $words }
}
ocr-tried-low-hint = Менше 80 %: спробуйте іншу мову, модель фрактури для готичного письма або іншу верстку.
# The tooltip of a word Tesseract was unsure of.
ocr-pane-unsure-word = Прочитано з певністю { $confidence } %
# Said after the line over the settings, where the pages selected are read in different ways: a change holds for all of them.
ocr-settings-scope-differ = (читаються по-різному)
# Over the list of the page's trials, each said by the settings it was read with.
ocr-trials = Спроби
ocr-trial-confidence = { $confidence } %
ocr-trial-nothing = Нічого не прочитано
ocr-trial-use = Узяти ці параметри

# The pages of the workbench

# The line over the strip of pages says what each page gets: the text the PDF has, or what Tesseract reads.
ocr-pages-said-pdf = { $pages ->
    [1] Для сторінки береться текст, який має PDF.
    [one] Для всіх сторінок ({ $pages }) береться текст, який має PDF.
    [few] Для всіх сторінок ({ $pages }) береться текст, який має PDF.
    [many] Для всіх сторінок ({ $pages }) береться текст, який має PDF.
   *[other] Для всіх сторінок ({ $pages }) береться текст, який має PDF.
}
ocr-pages-said-read = { $pages ->
    [1] Сторінку читає Tesseract.
    [one] Усі сторінки ({ $pages }) читає Tesseract.
    [few] Усі сторінки ({ $pages }) читає Tesseract.
    [many] Усі сторінки ({ $pages }) читає Tesseract.
   *[other] Усі сторінки ({ $pages }) читає Tesseract.
}
ocr-pages-said-both = { $pdf ->
    [one] Для { $pdf } сторінки береться текст, який має PDF;
    [few] Для { $pdf } сторінок береться текст, який має PDF;
    [many] Для { $pdf } сторінок береться текст, який має PDF;
   *[other] Для { $pdf } сторінки береться текст, який має PDF;
} { $read ->
    [one] { $read } читає Tesseract.
    [few] { $read } читає Tesseract.
    [many] { $read } читає Tesseract.
   *[other] { $read } читає Tesseract.
}
# Where Tesseract is not installed, and pages are to be read.
ocr-pages-said-unreadable = { $pages ->
    [1] Сторінку не можна прочитати: Tesseract не встановлено.
    [one] Жодної сторінки ({ $pages }) не можна прочитати: Tesseract не встановлено.
    [few] Жодної сторінки ({ $pages }) не можна прочитати: Tesseract не встановлено.
    [many] Жодної сторінки ({ $pages }) не можна прочитати: Tesseract не встановлено.
   *[other] Жодної сторінки ({ $pages }) не можна прочитати: Tesseract не встановлено.
}
ocr-pages-said-both-unreadable = { $pdf ->
    [one] Для { $pdf } сторінки береться текст, який має PDF;
    [few] Для { $pdf } сторінок береться текст, який має PDF;
    [many] Для { $pdf } сторінок береться текст, який має PDF;
   *[other] Для { $pdf } сторінки береться текст, який має PDF;
} { $read ->
    [one] { $read } не можна прочитати без Tesseract.
    [few] { $read } не можна прочитати без Tesseract.
    [many] { $read } не можна прочитати без Tesseract.
   *[other] { $read } не можна прочитати без Tesseract.
}
ocr-pages-said-picture = Текст читається із зображення.
ocr-pages-said-picture-unreadable = Текст зображення не можна прочитати без Tesseract.
# What the actions beside it hold for: every page, or those selected ($pages: "pages 39–120", as ocr-pages-selection says them).
ocr-pages-scope-all = { $pages ->
    [1] Для сторінки
    [one] Для всіх сторінок ({ $pages })
    [few] Для всіх сторінок ({ $pages })
    [many] Для всіх сторінок ({ $pages })
   *[other] Для всіх сторінок ({ $pages })
}
ocr-pages-scope = Для вибраного: { $pages }
# Pages selected, as they stand in a sentence: "page 280", "pages 3–5, 9".
ocr-pages-selection = { $count ->
    [1] сторінка { $pages }
    [one] сторінки { $pages }
    [few] сторінки { $pages }
    [many] сторінки { $pages }
   *[other] сторінки { $pages }
}
ocr-pages-all = Усі сторінки
ocr-pages-pdf = Текст PDF
ocr-pages-pdf-hint = Для цих сторінок береться текст, який має PDF. Сторінки без тексту все одно читаються.
ocr-pages-read = Читати через Tesseract
ocr-pages-read-hint = Ці сторінки читаються заново з їхніх зображень, хай який текст вони мають.
ocr-pages-decide = Вирішувати за якістю тексту
ocr-pages-decide-hint = Сторінка за сторінкою: текст, що читається як текст, береться; такий, що не читається, і сторінки без тексту читаються заново.

# The mark in the corner of a page in the strip, saying what it gets.
ocr-strip-source-pdf = PDF
ocr-strip-source-read = Читати
ocr-strip-source-pdf-hint = Береться текст, який має PDF.
ocr-strip-source-read-hint = Читає Tesseract.
ocr-strip-poor = Нечитний текст
# The band over a stretch of pages read alike: its languages, the resolution where it is not 300, the layout where it is told, and black and white.
ocr-strip-band-none = англійська (типово)
ocr-strip-band-dpi = { $dpi } dpi
# Black and white, in short.
ocr-strip-band-contrast = Ч/Б
ocr-strip-band-hint = { $count ->
    [1] Сторінка { $from }: { $said }
    [one] Сторінки { $from }–{ $to }: { $said }
    [few] Сторінки { $from }–{ $to }: { $said }
    [many] Сторінки { $from }–{ $to }: { $said }
   *[other] Сторінки { $from }–{ $to }: { $said }
}

# The summary of a reading, as the dialog opens: what the file is, said in parts joined by commas.
ocr-summary-pages = { $pages ->
    [one] { $pages } сторінка
    [few] { $pages } сторінки
    [many] { $pages } сторінок
   *[other] { $pages } сторінки
}
ocr-summary-scanned = скановано з роздільністю { $dpi } dpi
ocr-summary-no-text = { $pages ->
    [one] без власного тексту
    [few] без власного тексту
    [many] без власного тексту
   *[other] без власного тексту
}
ocr-summary-text-all = { $pages ->
    [1] із власним текстом
    [one] усі з власним текстом
    [few] усі з власним текстом
    [many] усі з власним текстом
   *[other] усі з власним текстом
}
ocr-summary-text-some = { $with ->
    [one] { $with } з них із власним текстом
    [few] { $with } з них із власним текстом
    [many] { $with } з них із власним текстом
   *[other] { $with } з них із власним текстом
}
ocr-summary-poor = { $poor ->
    [one] { $poor } з них не читається як текст
    [few] { $poor } з них не читаються як текст
    [many] { $poor } з них не читаються як текст
   *[other] { $poor } з них не читаються як текст
}
ocr-summary-poor-all = який не читається як текст
# Over the choice of what every page takes.
ocr-summary-whole = Звідки текст
ocr-summary-mixed = Вибрано сторінка за сторінкою. Вибір тут знову діятиме для кожної сторінки.
# Under the reading settings, where no page is to be read with Tesseract.
ocr-summary-idle = Жодної сторінки не читає Tesseract.
ocr-summary-pages-open = Переглянути сторінки й спробувати…
ocr-summary-picture-open = Спробувати…
ocr-summary-back = Назад до підсумку

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Tesseract's Fraktur model, among the languages of the text: named for the type it reads, then for the language it was trained on.
ocr-language-fraktur-german = Фрактура (готичне письмо), німецька
# Glaukopis's own Fraktur model: Tesseract's, taught æ, ø and å on Norwegian books; it reads Danish as well.
ocr-language-fraktur-norwegian = Фрактура (готичне письмо), норвезька й данська
# Under the languages of the text, where a model of Gothic type is installed and neither Norwegian nor Danish is chosen.
ocr-languages-fraktur-hint = Книжки, набрані готичним письмом, як часто норвезькі, данські, шведські та німецькі приблизно до 1900 року, читаються з мовою «Фрактура (готичне письмо), німецька»: її вибирають першою або єдиною, хай якою мовою написано книжку. Вона не знає æ, ø та å; норвезькі й данські книжки читаються з мовою «Фрактура (готичне письмо), норвезька й данська», яка їх знає.
# The same, where Norwegian or Danish is chosen.
ocr-languages-fraktur-hint-dan = Норвезькі й данські книжки, набрані готичним письмом, яких приблизно до 1900 року було багато, читаються з мовою «Фрактура (готичне письмо), норвезька й данська»: її вибирають першою або єдиною, хай які мови поруч із нею. Вона знає æ, ø та å, а німецька — ні.
