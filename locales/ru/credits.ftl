# The credits of Glaukopis: what it is built on and comes with, with their
# licences, in the window that a button in the About section of the
# settings opens. The names of the projects and their licences are not
# translated: they are in src/lib/settings/credits.ts.

credits-button = Авторы и лицензии…
credits-title = Авторы и лицензии
credits-own-licence = Glaukopis — свободная программа под лицензией GNU General Public License версии 3 или новее (GPL-3.0-or-later). Она сделана на основе работы перечисленных ниже проектов, на условиях лицензий, которые они дают.
# Before the authors of a project, where its licence asks for them to be named.
credits-by = Авторы: { $who }
# What a name stands for, when it is a link: "Opens { $url }".
credits-open = Открывает { $url }

## The groups

credits-group-built-on = На чём построена
credits-group-copied = Код, включённый в неё
credits-group-fonts = Шрифты
credits-group-data = Стили, словари и другие данные
credits-group-programs = Программы, с которыми она работает, если они установлены
credits-group-icons = Значки
credits-group-owl = Сова
credits-group-lookup = Где ищутся источники
credits-lookup-about = DOI — на doi.org, в Crossref и DataCite; книги — в каталогах K10plus, норвежских научных библиотек, Deutsche Nationalbibliothek и Библиотеки Конгресса; препринты — на arXiv; медицинская литература — в PubMed. Туда отправляется только то, что вы вводите в поиск.

## What each is to Glaukopis

credits-what-tauri = Каркас приложения: его окно и связь между интерфейсом и всем остальным.
credits-what-tauri-plugins = Окна для выбора файлов и папок, открытие файлов и адресов в других программах и новое окно, когда Glaukopis запускают ещё раз.
credits-what-webkitgtk = Веб-движок, которым показывается интерфейс в Linux. Это часть системы, а не Glaukopis.
credits-what-gtk = Что происходит с окном и страницей в Linux, для журнала.
credits-what-zbus = Системное окно для выбора программы, в которой открыть файл, и чтение экрана через портал рабочего стола, в Linux.
credits-what-x11-dl = Чтение экрана, чтобы вырезать его часть, в Linux с X11.
credits-what-core-graphics = Расположение экранов, чтобы вырезать часть экрана, в macOS.
credits-what-core-foundation = Чтение окон на экране, чтобы вырезать его часть, в macOS.
credits-what-svelte = На нём написан интерфейс.
credits-what-prosemirror = Редактор текстов.
credits-what-yjs = Хранит документы так, что изменения можно отменять и передавать другим по мере того, как они делаются.
credits-what-y-prosemirror = Соединяет редактор текстов с тем, что хранит документ.
credits-what-y-protocols = Как изменения совместного документа идут на сервер и с сервера.
credits-what-lib0 = Небольшие средства, на которых построен Yjs и с помощью которых интерфейс записывает то, что отправляет на сервер.
credits-what-yrs = Хранит совместные документы на сервере, который поставляется с Glaukopis.
credits-what-fractional-indexing = Хранит порядок элементов и частей, когда их одновременно перемещают несколько человек.
credits-what-fluent-js = Слова интерфейса на всех языках.
credits-what-fluent-rs = Слова ядра на всех языках и проверка собственных слов.
credits-what-pluralrules = Какая форма слова идёт с числом в каждом языке.
credits-what-unic-langid = Читает названия языков.
credits-what-sys-locale = Узнаёт язык системы.
credits-what-typst = Даёт буквы нужных шрифтов и набирает формулы.
credits-what-krilla = Записывает файлы PDF.
credits-what-comemo = Помнит, что уже вычислил Typst, чтобы страницы верстались заново быстро.
credits-what-moxcms = Превращает цвета документа в краски печатной машины.
# The licence asks for the words about the Independent JPEG Group as they stand.
credits-what-jpeg-encoder = Записывает фотографии в красках печатной машины. Эта программа частично основана на работе Independent JPEG Group (This software is based in part on the work of the Independent JPEG Group).
credits-what-hayro = Рисует страницы файлов PDF, чтобы прочитать их текст и показать их, и читает изображения PDF, который уменьшают.
credits-what-fax = Записывает чёрно-белые изображения как факс, чтобы файлы PDF стали меньше.
credits-what-lopdf = Читает и записывает файлы PDF — для текста, который есть в PDF, и для текста, который кладётся поверх скана.
credits-what-flate2 = Распаковывает то, что в файлах PDF упаковано, но лишь до предела, чтобы маленький файл не заполнил всю память.
credits-what-pdf-text-part = Читает шрифты и таблицы символов файлов PDF для кода pdf-extract, включённого в Glaukopis.
credits-what-image = Читает и записывает изображения.
credits-what-rusqlite = Читает базу данных Zotero, чтобы импортировать её источники.
credits-what-sqlite = База данных, в которой Zotero хранит источники; читается через rusqlite. В Windows и macOS встроена, в Linux — системная.
credits-what-roxmltree = Читает XML: стили цитирования, файлы Word и то, что присылают каталоги.
credits-what-zip = Читает и записывает файлы Word и OpenDocument, документы в файлах и языковые пакеты.
credits-what-calamine = Читает электронные таблицы, из которых загружают таблицы.
credits-what-kamadak-exif = Читает, когда и где сделана фотография.
credits-what-img-parts = Убирает из изображения то, что его файл говорит о себе, для анонимных документов.
credits-what-onenote-parser = Читает файлы самого OneNote, из которых загружают заметки.
credits-what-typed-path = Передаёт средству чтения файлов OneNote путь к файлу.
credits-what-encoding-rs = Читает текст в кодировках старых файлов.
credits-what-spellbook = Проверяет орфографию по словарям Hunspell.
credits-what-icu = Знает, что такое каждый символ, чтобы находить слова и места, где может кончиться строка.
credits-what-unicode-segmentation = Отделяет слова текста друг от друга, чтобы переносить их.
credits-what-hypher = Знает, где можно переносить слова на многих языках.
credits-what-ttf-parser = Читает, что шрифт говорит о себе.
credits-what-resvg = Рисует изображения SVG, чтобы найти их контуры.
credits-what-unicode-normalization = Приводит буквы с диакритикой к одному виду, чтобы их можно было находить и сравнивать.
credits-what-strsim = Насколько похожи два имени или названия, чтобы находить дубликаты.
credits-what-ureq = Обращается к сервисам, где ищутся источники, и к серверу языковых пакетов.
credits-what-sha2 = Различает файлы по содержимому и находит файлы заметок, загруженных из Evernote.
credits-what-base64 = Передаёт изображения и файлы в виде текста.
credits-what-serde = Читает и записывает данные Glaukopis как JSON.
credits-what-uuid = Даёт каждой хранимой вещи собственное имя.
credits-what-time = Даты и время.
credits-what-tempfile = Надёжно записывает файлы — через файл рядом с ними.
credits-what-tracing = Журнал того, что делает приложение.
credits-what-thiserror = Ошибки сервера, который поставляется с Glaukopis.
credits-what-tokio = Обеспечивает работу сервера, который поставляется с Glaukopis, для совместных документов.
credits-what-axum = Отвечает тем, кто подключается к серверу, который поставляется с Glaukopis.
credits-what-futures = Работает с тем, что сервер получает и отправляет, по мере поступления.
credits-what-clap = Читает, с какими параметрами запущен сервер, который поставляется с Glaukopis.
credits-what-getrandom = Создаёт токены и коды приглашений сервера, который поставляется с Glaukopis.
credits-what-libc = Держит чтение PDF, в отдельном процессе, в пределах времени и памяти, в Linux и macOS.
credits-what-windows-sys = Держит чтение PDF, в отдельном процессе, в пределах времени и памяти и читает экран, чтобы вырезать его часть, в Windows.
credits-what-pdf-extract = Читает текст файлов PDF. Включён в Glaukopis как pdf-text и изменён так, что даёт имена глифов.
credits-what-literata = Шрифт текстов в интерфейсе и один из шрифтов для страниц документов.
credits-what-inter = Шрифт интерфейса и один из шрифтов для страниц документов.
credits-what-stix = Шрифт математики в интерфейсе и один из шрифтов для формул в документах.
credits-what-font = Шрифт для страниц документов.
credits-what-font-widths = Шрифты для страниц документов, буква в букву той же ширины, что Times New Roman, Arial и Courier New.
credits-what-font-formulas = Шрифт формул в документах.
credits-what-foxit = Шрифты, которые заменяют четырнадцать стандартных шрифтов PDF, когда рисуются файлы PDF и когда набираются изображения в PDF.
credits-what-colord-profiles = Профили печатных машин, которые говорят, как печатает каждая.
credits-what-csl-styles = Стили цитирования, которые поставляются с Glaukopis, и те, что скачиваются из хранилища.
credits-what-csl-locales = Слова ссылок на каждом языке: «страница», «глава» и тому подобное.
credits-what-hyphenation-grc = Где можно переносить слова древнегреческого языка в конце строки.
credits-what-hyphenation-ro = Где можно переносить слова румынского языка в конце строки.
credits-what-ordboka = Слова словарей норвежского языка, букмола и нюнорска, которые поставляются с Glaukopis.
credits-what-ordbank = Формы слов в словарях норвежского языка и слова, которых нет в Bokmålsordboka и Nynorskordboka.
credits-what-spell-norwegian = Правила словарей норвежского языка.
credits-what-spelling-en-us = Словарь американского английского, с сервера языковых пакетов.
credits-what-spelling-en-gb = Словарь британского английского, с сервера языковых пакетов.
credits-what-spelling-sv = Словарь шведского языка, с сервера языковых пакетов.
credits-what-spelling-da = Словарь датского языка, с сервера языковых пакетов.
credits-what-spelling-de = Словарь немецкого языка, с сервера языковых пакетов.
credits-what-spelling-fr = Словарь французского языка, с сервера языковых пакетов.
credits-what-spelling-it = Словарь итальянского языка, с сервера языковых пакетов.
credits-what-tessdata = То, чем Tesseract читает каждый язык, с сервера языковых пакетов.
credits-what-pandoc = Загружает файлы из Word и других форматов и создаёт документы в Word, OpenDocument, LaTeX, HTML и EPUB.
credits-what-tesseract = Читает текст на сканах и изображениях.
credits-what-poppler = Рисует страницы файлов PDF, которые иначе нарисовать не удаётся, чтобы прочитать их текст.
credits-what-latex = Создаёт файлы PDF из LaTeX, в который превращается документ, с помощью LuaLaTeX, XeLaTeX или pdfLaTeX.
credits-what-lucide = Значки интерфейса.
credits-what-feather = Некоторые значки Lucide нарисованы по образцу значков Feather.
credits-name-owl = Сова Glaukopis
credits-what-owl = Знак и значок Glaukopis: сова Афины, нарисованная Robert Emil Berge по фотографии афинской тетрадрахмы. Кто использует рисунок, называет его автором рисунка, а Classical Numismatic Group, Inc. (http://www.cngcoins.com) — источником того, с чего он нарисован.
credits-what-owl-photo = Фотография, по которой нарисована сова: афинская тетрадрахма 454–404 гг. до н. э., Classical Numismatic Group, Inc. (http://www.cngcoins.com).
