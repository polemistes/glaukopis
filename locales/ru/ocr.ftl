# Text read from PDFs and pictures by Tesseract: in the dialog of files
# brought in, in the files of a reference, in the store of pictures, and in
# the settings. See locales/README.md.

## Reading

ocr-filter = PDF и изображения
ocr-no-tesseract = Tesseract, который читает текст на изображениях, не установлен или не найден. Установите его менеджером пакетов вашей системы вместе с данными языков, которые вы читаете (в Arch: tesseract и tesseract-data-eng, tesseract-data-rus и так далее), или укажите в настройках, где он.
ocr-failed = Не удалось прочитать текст.
ocr-looking = Просмотр { $file }…
ocr-about-picture = Текст читается с изображения.
# Where the pages of a PDF are pictures of too few dots to the inch to be read well.
ocr-low-resolution = Страницы — изображения с разрешением { $dpi } точек на дюйм: этого слишком мало, чтобы хорошо прочитать буквы, что бы вы ни выбрали.
ocr-low-resolution-text = Повторное чтение не улучшит текст, который уже есть в PDF.

ocr-trying = Чтение страницы { $page }…
ocr-tried-nothing = На странице { $label } текста не прочитано.
ocr-tried-blocks = { $count ->
    [1] Показать блок текста
    [one] Показать { $count } блок текста
    [few] Показать { $count } блока текста
    [many] Показать { $count } блоков текста
   *[other] Показать { $count } блока текста
}
ocr-tried-blocks-hint = Блоки текста, которые нашёл Tesseract, пронумерованы в том порядке, в каком он их читает. Две колонки, принятые за одну, или сноски, попавшие в текст, читаются не в том порядке: другая разметка страницы может их разделить.

ocr-read = Прочитать текст
ocr-read-pages = { $count ->
    [one] Прочитать { $count } страницу
    [few] Прочитать { $count } страницы
    [many] Прочитать { $count } страниц
   *[other] Прочитать { $count } страницы
}
ocr-read-text-pages = Взять страницы с текстом
ocr-take-text = Взять текст
ocr-reading = Чтение { $file }…
ocr-reading-pages = Прочитано страниц: { $done } из { $total }
ocr-reading-hint = Страница занимает несколько секунд.

## How the text is read: what to try when a reading goes badly

ocr-how-dpi = Разрешение (точек на дюйм)
ocr-how-layout = Разметка страницы
ocr-how-layout-auto = Автоматически
ocr-how-layout-column = Одна колонка
ocr-how-layout-block = Один блок текста
ocr-how-layout-sparse = Разреженный текст
ocr-how-contrast = Чёрно-белое
ocr-how-hint = Что попробовать, когда чтение идёт плохо: разрешение повыше для мелкого шрифта, одну колонку, когда колонки перепутаны, один блок текста для отдельного абзаца и чёрно-белое для бледной или неровной печати.

## The languages of the text

ocr-languages = Языки текста
ocr-languages-hint = Сначала самый вероятный. Каждый лишний замедляет чтение и не всегда улучшает его.
ocr-language-add = Добавить язык…
ocr-language-remove = Убрать { $language }
# A script rather than a language: "Latin script".
ocr-language-script = Письмо { $script }
ocr-language-fraktur = { $language }, фрактура
ocr-language-old = { $language }, старый
ocr-language-vertical = { $language }, вертикально

## A PDF of the library made searchable

ocr-searchable-button = Добавить текстовый слой…
ocr-searchable-title = Добавить в PDF текстовый слой
ocr-searchable-damaged = PDF не удалось разобрать для изменения: возможно, он повреждён. Его текст всё же можно загрузить в документ элементами.
ocr-searchable-make = Добавить текстовый слой
ocr-searchable-done = { $count ->
    [one] В PDF есть текстовый слой: прочитана { $count } страница
    [few] В PDF есть текстовый слой: прочитаны { $count } страницы
    [many] В PDF есть текстовый слой: прочитано { $count } страниц
   *[other] В PDF есть текстовый слой: прочитаны { $count } страницы
}
ocr-searchable-failed = { $count ->
    [one] { $count } страницу не удалось прочитать.
    [few] { $count } страницы не удалось прочитать.
    [many] { $count } страниц не удалось прочитать.
   *[other] { $count } страницы не удалось прочитать.
}
ocr-searchable-poorly = { $count ->
    [one] Плохо прочитана { $count } страница: { $pages }.
    [few] Плохо прочитаны { $count } страницы: { $pages }.
    [many] Плохо прочитано { $count } страниц: { $pages }.
   *[other] Плохо прочитаны { $count } страницы: { $pages }.
} Попробуйте страницу с другим языком или с моделью фрактуры, если это готический шрифт.

## A PDF of the library read into a document, as a tree of elements

ocr-map-title = Импортировать его текст
ocr-map-into = В документ
ocr-map-new-project = Новый документ с тем же названием
ocr-map-make = Импортировать
ocr-map-making = Импорт…
ocr-map-failed = Не удалось создать элементы.

## The text of a picture of the store

ocr-picture-title = Текст на изображении
ocr-picture-empty = Текст на изображении не найден.
ocr-picture-copy = Копировать
ocr-picture-copied = Текст скопирован
ocr-picture-copy-failed = Не удалось скопировать текст
ocr-picture-map = Сделать из него элемент

## Tesseract in the settings

ocr-settings-looking = Поиск…
ocr-settings-missing = Не найден. Нужен, чтобы читать текст со сканов и изображений. Установите tesseract менеджером пакетов вашей системы вместе с данными языков, которые вы читаете (в Arch: tesseract-data-eng для английского, tesseract-data-rus для русского, tesseract-data-grc для древнегреческого, …), или укажите ниже, где он.
# The Tesseract found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
ocr-settings-needs-newer-system = Найденному Tesseract нужна macOS { $least } или новее. Он нужен только для того, чтобы читать текст на сканах и изображениях.
ocr-settings-by-itself = Найден автоматически
ocr-settings-where = Расположение Tesseract
ocr-settings-look-failed = Не удалось поискать Tesseract
ocr-settings-title = Оптическое распознавание символов (OCR)
ocr-settings-has-none = У него нет данных ни одного языка: импортируйте данные хотя бы одного ниже или установите их менеджером пакетов вашей системы, например tesseract-data-eng.
ocr-settings-first = Языки OCR по умолчанию
ocr-settings-how = Параметры OCR по умолчанию
ocr-settings-languages = Языки OCR
ocr-settings-languages-hint = Для OCR Glaukopis использует Tesseract. Языковые файлы, импортированные здесь, используются вместо тех, что могут быть установлены в системе.
ocr-source-system = Системный
ocr-source-imported = Импортированный
ocr-settings-not-found = Tesseract не найден. Укажите ниже, в разделе «Программы», где он.

## What becomes of the text a PDF has (the same in every dialog that reads one).

ocr-text-title = Текст PDF

## What is found of the text a PDF has, and what can be done with it (ADR 0044).

ocr-text-scheme-greek-names = Греческий текст записан именами глифов шрифтов { $fonts }, и его можно превратить в греческие буквы.
ocr-text-scheme-expert-names = Капитель и минускульные цифры шрифтов { $fonts } записаны именами, и их можно превратить в буквы и цифры.
ocr-text-scheme-beta-code = Греческий текст записан в Beta Code, и его можно превратить в греческие буквы.
ocr-text-page = Страница { $label }
ocr-text-page-none = На этой странице нет текста: он читается с её изображения.
ocr-text-rest-failed = Страницы после этих не удалось прочитать.
ocr-searchable-make-readable = Сделать читаемым
ocr-searchable-readable-done = { $count ->
    [one] Текст PDF теперь читается: буквы получил { $count } шрифт
    [few] Текст PDF теперь читается: буквы получили { $count } шрифта
    [many] Текст PDF теперь читается: буквы получили { $count } шрифтов
   *[other] Текст PDF теперь читается: буквы получили { $count } шрифта
}

## The shape of the pages, and scripts whose letters look alike (ADR 0045).

ocr-shape = Сохранять вид страниц
ocr-shape-hint = Заголовки, строки, которые остаются строками, номера на полях, а колонтитулы пропущены. Если отключить, страницы становятся простыми абзацами.
# How a PDF read with its shape kept becomes elements: the PDF's own tree, or an element for each page.
ocr-structure = Элементы
ocr-structure-headings = По заголовкам
ocr-page-marks = Отмечать, где начинается каждая страница
ocr-page-marks-hint = Номер страницы там, где она началась.
# What is made of a PDF that was read, asked after the reading: the same reading made anew.
ocr-made-title = Структура
ocr-made-headings = { $count ->
    [0] Заголовков не найдено
    [one] По заголовкам ({ $count })
    [few] По заголовкам ({ $count })
    [many] По заголовкам ({ $count })
   *[other] По заголовкам ({ $count })
}
ocr-made-pages = { $count ->
    [one] По страницам ({ $count })
    [few] По страницам ({ $count })
    [many] По страницам ({ $count })
   *[other] По страницам ({ $count })
}
ocr-made-failed = Не удалось создать элементы заново
# The outline shown before a PDF read by its headings is made into elements.
ocr-outline-title = Предпросмотр
ocr-outline-all = Показать все { $count }

# The styles of text that recur beside the body, shown after the reading, for the writer to say what each is.
ocr-styles-title = Найденные стили
ocr-styles-about = { $count ->
    [1] Кроме основного текста, повторяется ещё один стиль. Скажите, что это, или оставьте его текстом.
    [one] Кроме основного текста, повторяется ещё { $count } стиль. Скажите о каждом, что это, или оставьте их текстом.
    [few] Кроме основного текста, повторяются ещё { $count } стиля. Скажите о каждом, что это, или оставьте их текстом.
    [many] Кроме основного текста, повторяются ещё { $count } стилей. Скажите о каждом, что это, или оставьте их текстом.
   *[other] Кроме основного текста, повторяются ещё { $count } стиля. Скажите о каждом, что это, или оставьте их текстом.
}
# How often a style found occurs: "12 times on 9 pages".
ocr-styles-often = { $count ->
    [one] { $count } раз
    [few] { $count } раза
    [many] { $count } раз
   *[other] { $count } раза
} { $pages ->
    [one] на { $pages } странице
    [few] на { $pages } страницах
    [many] на { $pages } страницах
   *[other] на { $pages } страницы
}
ocr-styles-own = Свой вид…
ocr-styles-own-name = Название вида
# The first guess of the name of a kind of your own: the look of the style in words, put together as "{ $look } text", "Smaller italic text", "Indented text", or for lines kept as lines, "{ $look } lines kept", "Lines kept". $kept is yes for lines kept, where a language bends the words of the look by it.
ocr-style-guess = { $kept ->
    [yes] { $look } строки как есть
   *[other] { $look } текст
}
ocr-style-indented = { $kept ->
    [yes] втянутые
   *[other] втянутый
}
ocr-style-smaller = { $kept ->
    [yes] мелкие
   *[other] мелкий
}
ocr-style-larger = { $kept ->
    [yes] крупные
   *[other] крупный
}
ocr-style-bold = { $kept ->
    [yes] полужирные
   *[other] полужирный
}
ocr-style-italic = { $kept ->
    [yes] курсивные
   *[other] курсивный
}
# A style that differs from the body only by its font.
ocr-style-family = Текст шрифтом { $family }
ocr-style-other = Другой текст
# A script among the languages chosen, as it stands in the warning below: "the Greek script is read together with the Latin".
ocr-script = { $script ->
    [Greek] греческое письмо
    [Cyrillic] кириллица
   *[Latin] латиница
}
# $alike: the letters that look alike, in pairs, the first script's first: "ϲ c, ο o, ν v".
ocr-languages-scripts-alike = Вместе читаются { $a } и { $b }: буквы, которые в них похожи ({ $alike }), часто принимаются одна за другую, и целые слова выходят неверными. Чтобы читалось только одно письмо, уберите остальные.

## The strip of the pages of a PDF, drawn small, to choose a page from.

ocr-strip = Страницы
ocr-strip-page = Страница { $number }
# A page that could not be drawn, where nothing more is said of why.
ocr-strip-page-failed = Не отрисована
# $from and $to: the first and the last of the pages, counted from one, that were to be drawn together.
ocr-strip-failed = Страницы { $from }–{ $to } не удалось отрисовать.

# The panes of the workbench: the picture of the page in view, the text the
# PDF has for it, what Tesseract read of it with the page's trials, and the
# column of the reading settings beside them. The panes' titles and their
# lines on a page without text are ocr-text-page, ocr-text-title and
# ocr-text-page-none above; the blocks drawn on the picture, ocr-tried-blocks.

ocr-settings-heading = Параметры OCR
# The button under the reading settings: the page in view is read with them.
ocr-settings-try = Попробовать страницу { $page }
# A trial's settings said in a line, where no language was chosen: Tesseract then reads English.
ocr-settings-said-no-language = Английский (по умолчанию)
# A trial's settings said in a line, where the page was made black and white before it was read.
ocr-settings-said-contrast = Ч/Б
# How large the picture of the page is shown: the whole page in the pane, or its own size, or twice that.
ocr-picture-size = Размер изображения
ocr-picture-fit = Целиком
ocr-picture-actual = 100 %
ocr-picture-double = 200 %
# The alternative text of the picture of the page in view.
ocr-picture-alt = Страница { $label }
ocr-pane-translated = Расшифровать имена глифов
ocr-pane-sound = Читается как текст
ocr-pane-poor = Нечитаемый текст
ocr-pane-tesseract = Текст OCR
ocr-pane-try-hint = Нажмите «Попробовать страницу { $page }», чтобы прочитать эту страницу с параметрами, указанными рядом.
# How sure Tesseract was of a page tried, in one line: "Page 40: Low confidence (73%) · 89 of 251 words unsure". Low is under 80, good up to 89, high from 90.
ocr-tried-page = Страница { $label }:
ocr-confidence-low = Низкая уверенность ({ $confidence } %)
ocr-confidence-good = Хорошая уверенность ({ $confidence } %)
ocr-confidence-high = Высокая уверенность ({ $confidence } %)
ocr-tried-unsure = { $unsure ->
    [0] сомнительных слов нет
   *[other] сомнительных слов: { $unsure } из { $words }
}
ocr-tried-low-hint = Ниже 80 %: попробуйте другой язык, модель фрактуры для готического шрифта или другую разметку страницы.
# The tooltip of a word Tesseract was unsure of.
ocr-pane-unsure-word = Прочитано с уверенностью { $confidence } %
# Said after the line over the settings, where the pages selected are read in different ways: a change holds for all of them.
ocr-settings-scope-differ = (читаются по-разному)
# Over the list of the page's trials, each said by the settings it was read with.
ocr-trials = Проверено с
ocr-trial-confidence = { $confidence } %
ocr-trial-nothing = Ничего не прочитано
ocr-trial-use = Использовать эти параметры

# The pages of the workbench

# The line over the strip of pages says what each page gets: the text the PDF has, or what Tesseract reads.
ocr-pages-said-pdf = { $pages ->
    [1] Для страницы берётся текст, который есть в PDF.
    [one] Для { $pages } страницы берётся текст, который есть в PDF.
    [few] Для всех { $pages } страниц берётся текст, который есть в PDF.
    [many] Для всех { $pages } страниц берётся текст, который есть в PDF.
   *[other] Для { $pages } страницы берётся текст, который есть в PDF.
}
ocr-pages-said-read = { $pages ->
    [1] Страницу читает Tesseract.
    [one] Tesseract читает { $pages } страницу.
    [few] Tesseract читает все { $pages } страницы.
    [many] Tesseract читает все { $pages } страниц.
   *[other] Tesseract читает { $pages } страницы.
}
ocr-pages-said-both = { $pdf ->
    [one] Для { $pdf } страницы берётся текст, который есть в PDF;
    [few] Для { $pdf } страниц берётся текст, который есть в PDF;
    [many] Для { $pdf } страниц берётся текст, который есть в PDF;
   *[other] Для { $pdf } страницы берётся текст, который есть в PDF;
} { $read ->
    [one] { $read } читает Tesseract.
    [few] { $read } читает Tesseract.
    [many] { $read } читает Tesseract.
   *[other] { $read } читает Tesseract.
}
# Where Tesseract is not installed, and pages are to be read.
ocr-pages-said-unreadable = { $pages ->
    [1] Страницу нельзя прочитать: Tesseract не установлен.
    [one] Ни одну из страниц ({ $pages }) нельзя прочитать: Tesseract не установлен.
    [few] Ни одну из страниц ({ $pages }) нельзя прочитать: Tesseract не установлен.
    [many] Ни одну из страниц ({ $pages }) нельзя прочитать: Tesseract не установлен.
   *[other] Ни одну из страниц ({ $pages }) нельзя прочитать: Tesseract не установлен.
}
ocr-pages-said-both-unreadable = { $pdf ->
    [one] Для { $pdf } страницы берётся текст, который есть в PDF;
    [few] Для { $pdf } страниц берётся текст, который есть в PDF;
    [many] Для { $pdf } страниц берётся текст, который есть в PDF;
   *[other] Для { $pdf } страницы берётся текст, который есть в PDF;
} { $read ->
    [one] { $read } без Tesseract прочитать нельзя.
    [few] { $read } без Tesseract прочитать нельзя.
    [many] { $read } без Tesseract прочитать нельзя.
   *[other] { $read } без Tesseract прочитать нельзя.
}
ocr-pages-said-picture = Текст читается с изображения.
ocr-pages-said-picture-unreadable = Без Tesseract текст с изображения прочитать нельзя.
# What the actions beside it hold for: every page, or those selected ($pages: "pages 39–120", as ocr-pages-selection says them).
ocr-pages-scope-all = { $pages ->
    [1] Для страницы
    [one] Для { $pages } страницы
    [few] Для всех { $pages } страниц
    [many] Для всех { $pages } страниц
   *[other] Для { $pages } страницы
}
ocr-pages-scope = Для { $pages }
# Pages selected, as they stand in a sentence: "page 280", "pages 3–5, 9".
ocr-pages-selection = { $count ->
    [1] страницы { $pages }
    [one] страниц { $pages }
    [few] страниц { $pages }
    [many] страниц { $pages }
   *[other] страниц { $pages }
}
ocr-pages-all = Все страницы
ocr-pages-pdf = Текст из PDF
ocr-pages-pdf-hint = Для этих страниц берётся текст, который есть в PDF. Страницы без текста всё равно читаются.
ocr-pages-read = Читать с Tesseract
ocr-pages-read-hint = Эти страницы читаются заново с их изображений, какой бы текст в них ни был.
ocr-pages-decide = Решать по качеству текста
ocr-pages-decide-hint = Страница за страницей: текст, который читается как текст, берётся; текст, который так не читается, и страницы без текста читаются заново.

# The mark in the corner of a page in the strip, saying what it gets.
ocr-strip-source-pdf = PDF
ocr-strip-source-read = Чтение
ocr-strip-source-pdf-hint = Берётся текст, который есть в PDF.
ocr-strip-source-read-hint = Читает Tesseract.
ocr-strip-poor = Нечитаемый текст
# The band over a stretch of pages read alike: its languages, the resolution where it is not 300, the layout where it is told, and black and white.
ocr-strip-band-none = Английский (по умолчанию)
ocr-strip-band-dpi = { $dpi } dpi
# Black and white, in short.
ocr-strip-band-contrast = Ч/Б
ocr-strip-band-hint = { $count ->
    [1] Страница { $from }: { $said }
    [one] Страницы { $from }–{ $to }: { $said }
    [few] Страницы { $from }–{ $to }: { $said }
    [many] Страницы { $from }–{ $to }: { $said }
   *[other] Страницы { $from }–{ $to }: { $said }
}

# The summary of a reading, as the dialog opens: what the file is, said in parts joined by commas.
ocr-summary-pages = { $pages ->
    [one] { $pages } страница
    [few] { $pages } страницы
    [many] { $pages } страниц
   *[other] { $pages } страницы
}
ocr-summary-scanned = скан, { $dpi } точек на дюйм
ocr-summary-no-text = { $pages ->
    [one] без собственного текста
    [few] без собственного текста
    [many] без собственного текста
   *[other] без собственного текста
}
ocr-summary-text-all = { $pages ->
    [1] с собственным текстом
    [one] все с собственным текстом
    [few] все с собственным текстом
    [many] все с собственным текстом
   *[other] все с собственным текстом
}
ocr-summary-text-some = { $with ->
    [one] { $with } из них с собственным текстом
    [few] { $with } из них с собственным текстом
    [many] { $with } из них с собственным текстом
   *[other] { $with } из них с собственным текстом
}
ocr-summary-poor = { $poor ->
    [one] { $poor } из них не читается как текст
    [few] { $poor } из них не читаются как текст
    [many] { $poor } из них не читаются как текст
   *[other] { $poor } из них не читаются как текст
}
ocr-summary-poor-all = который не читается как текст
# Over the choice of what every page takes.
ocr-summary-whole = Откуда брать текст
ocr-summary-mixed = Выбрано для каждой страницы отдельно. Выбор здесь снова относится ко всем страницам.
# Under the reading settings, where no page is to be read with Tesseract.
ocr-summary-idle = Tesseract не читает ни одной страницы.
ocr-summary-pages-open = Посмотреть страницы и попробовать…
ocr-summary-picture-open = Попробовать…
ocr-summary-back = Назад к сводке

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Tesseract's Fraktur model, among the languages of the text: named for the type it reads, then for the language it was trained on.
ocr-language-fraktur-german = Фрактура (готический шрифт), немецкий
# Glaukopis's own Fraktur model: Tesseract's, taught æ, ø and å on Norwegian books; it reads Danish as well.
ocr-language-fraktur-norwegian = Фрактура (готический шрифт), норвежский и датский
# Under the languages of the text, where a model of Gothic type is installed and neither Norwegian nor Danish is chosen.
ocr-languages-fraktur-hint = Книги, набранные готическим шрифтом, как часто бывало с норвежскими, датскими, шведскими и немецкими примерно до 1900 года, читаются языком «Фрактура (готический шрифт), немецкий», выбранным первым или единственным, на каком бы языке они ни были. Он не знает æ, ø и å; норвежские и датские книги читаются языком «Фрактура (готический шрифт), норвежский и датский», который их знает.
# The same, where Norwegian or Danish is chosen.
ocr-languages-fraktur-hint-dan = Норвежские и датские книги, набранные готическим шрифтом, как многие примерно до 1900 года, читаются языком «Фрактура (готический шрифт), норвежский и датский», выбранным первым или единственным, какие бы языки ни стояли рядом: он знает æ, ø и å, а немецкий — нет.
