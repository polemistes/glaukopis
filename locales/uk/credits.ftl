# The credits of Glaukopis: what it is built on and comes with, with their
# licences, in the window that a button in the About section of the
# settings opens. The names of the projects and their licences are not
# translated: they are in src/lib/settings/credits.ts.

credits-button = Подяки й ліцензії…
credits-title = Подяки й ліцензії
credits-own-licence = Glaukopis — вільна програма за Загальною публічною ліцензією GNU версії 3 або новішої (GPL-3.0-or-later). Її створено з працею перелічених нижче проєктів, за ліцензіями, які вони дають.
# Before the authors of a project, where its licence asks for them to be named.
credits-by = Автори: { $who }
# What a name stands for, when it is a link: "Opens { $url }".
credits-open = Відкриває { $url }

## The groups

credits-group-built-on = На чому її побудовано
credits-group-copied = Код, узятий до неї
credits-group-fonts = Шрифти
credits-group-data = Стилі, словники та інші дані
credits-group-programs = Програми, з якими вона працює, якщо їх установлено
credits-group-icons = Значки
credits-group-owl = Сова
credits-group-lookup = Де шукаються відомості про джерела
credits-lookup-about = DOI — на doi.org, у Crossref і DataCite; книжки — у каталогах K10plus, норвезьких академічних бібліотек, Німецької національної бібліотеки та Бібліотеки Конгресу; препринти — на arXiv; медична література — у PubMed. Туди надсилається лише те, що ви вводите в пошук відомостей.

## What each is to Glaukopis

credits-what-tauri = Каркас програми: її вікно та звʼязок між інтерфейсом і рештою.
credits-what-tauri-plugins = Вікна для вибору файлів і тек, відкриття файлів та адрес в інших програмах і нове вікно, коли Glaukopis запускають знову.
credits-what-webkitgtk = Веброзглядач системи, у якому показується інтерфейс, у Linux. Це частина системи, а не Glaukopis.
credits-what-gtk = Що стається з вікном і сторінкою в Linux, для журналу роботи.
credits-what-zbus = Вікно системи для вибору програми, у якій відкрити файл, і зчитування екрана через портал стільниці, у Linux.
credits-what-x11-dl = Зчитування екрана, щоб вирізати його частину, у Linux із X11.
credits-what-core-graphics = Розташування дисплеїв, щоб вирізати частину екрана, у macOS.
credits-what-core-foundation = Зчитування вікон на екрані, щоб вирізати його частину, у macOS.
credits-what-svelte = Ним написано інтерфейс.
credits-what-prosemirror = Редактор текстів.
credits-what-yjs = Зберігає документи так, що зміни можна скасовувати й ділитися ними з іншими, щойно їх зроблено.
credits-what-y-prosemirror = Поєднує редактор текстів із тим, що зберігає документ.
credits-what-y-protocols = Спосіб, яким зміни спільного документа надходять на сервер і з нього.
credits-what-lib0 = Невеликі інструменти, на яких побудовано Yjs і якими інтерфейс записує те, що надсилає на сервер.
credits-what-yrs = Зберігає спільні документи на сервері, що йде разом із Glaukopis.
credits-what-fractional-indexing = Тримає порядок елементів і частин, коли їх водночас переміщують кілька людей.
credits-what-fluent-js = Слова інтерфейсу, кожною мовою.
credits-what-fluent-rs = Слова ядра, кожною мовою, і перевірка власних слів.
credits-what-pluralrules = Яка форма слова йде з числом, у кожній мові.
credits-what-unic-langid = Читає назви мов.
credits-what-sys-locale = Зʼясовує мову системи.
credits-what-typst = Дає літери в їхніх шрифтах і набирає формули.
credits-what-krilla = Записує файли PDF.
credits-what-comemo = Памʼятає те, що Typst уже обчислив, щоб сторінки швидко верстати знову.
credits-what-moxcms = Перетворює кольори документа на фарби друкарні.
# The licence asks for the words about the Independent JPEG Group as they stand.
credits-what-jpeg-encoder = Записує світлини у фарбах друкарні. This software is based in part on the work of the Independent JPEG Group.
credits-what-hayro = Малює сторінки файлів PDF, щоб читати їхній текст і показувати їх, і читає зображення PDF, який зменшують.
credits-what-fax = Записує чорно-білі зображення у форматі факсу, щоб зменшити файли PDF.
credits-what-lopdf = Читає й записує файли PDF: текст, який має PDF, і текст, покладений поверх скану.
credits-what-flate2 = Розпаковує те, що файли PDF містять стисненим, але лише до певної межі, щоб малий файл не міг заповнити памʼять.
credits-what-pdf-text-part = Читає шрифти й таблиці символів файлів PDF для коду pdf-extract, узятого до Glaukopis.
credits-what-image = Читає й записує зображення.
credits-what-rusqlite = Читає базу даних Zotero, щоб імпортувати її джерела.
credits-what-sqlite = База даних, у якій Zotero тримає свої джерела; читається через rusqlite. У Windows і macOS вбудовано; у Linux — та, що в системі.
credits-what-roxmltree = Читає XML: стилі цитування, файли Word і те, що надсилають каталоги.
credits-what-zip = Читає й записує файли Word та OpenDocument, документи як файли й мовні пакунки.
credits-what-calamine = Читає електронні таблиці, коли вносять таблиці.
credits-what-kamadak-exif = Читає, коли й де зроблено світлину.
credits-what-img-parts = Вилучає із зображення те, що його файл каже про себе, для анонімізованих документів.
credits-what-onenote-parser = Читає власні файли OneNote, коли з нього вносять нотатки.
credits-what-typed-path = Передає читачеві файлів OneNote шлях до файлу.
credits-what-encoding-rs = Читає текст у кодуваннях, які мають давніші файли.
credits-what-spellbook = Перевіряє правопис за словниками Hunspell.
credits-what-icu = Знає, чим є кожен символ, щоб знаходити слова, і де може закінчуватися рядок.
credits-what-unicode-segmentation = Розрізняє слова тексту, щоб їх переносити.
credits-what-hypher = Знає, де можна переносити слова, у багатьох мовах.
credits-what-ttf-parser = Читає те, що шрифт каже про себе.
credits-what-resvg = Малює зображення SVG, щоб знайти їхні контури.
credits-what-unicode-normalization = Зводить літери з діакритикою до однієї форми, щоб їх знаходити й порівнювати.
credits-what-strsim = Наскільки схожі два імені чи дві назви, щоб знаходити дублікати.
credits-what-ureq = Звертається до служб, де шукаються відомості про джерела, і до сервера мовних пакунків.
credits-what-sha2 = Розрізняє файли за їхнім вмістом і знаходить файли нотаток, внесених з Evernote.
credits-what-base64 = Передає зображення й файли як текст.
credits-what-serde = Читає й записує дані Glaukopis як JSON.
credits-what-uuid = Дає всьому, що зберігається, власну назву.
credits-what-time = Дати й час.
credits-what-tempfile = Безпечно записує файли, через файл поруч із ними.
credits-what-tracing = Журнал того, що робить програма.
credits-what-thiserror = Помилки сервера, що йде разом із Glaukopis.
credits-what-tokio = Виконує сервер, що йде разом із Glaukopis, для спільних документів.
credits-what-axum = Відповідає тим, хто зʼєднується із сервером, що йде разом із Glaukopis.
credits-what-futures = Працює з тим, що серверу надсилають і що він надсилає, у міру надходження.
credits-what-clap = Читає, з чим запущено сервер, що йде разом із Glaukopis.
credits-what-getrandom = Створює токени й коди запрошення сервера, що йде разом із Glaukopis.
credits-what-libc = Утримує читання PDF, в окремому процесі, у межах часу й памʼяті, у Linux та macOS.
credits-what-windows-sys = Утримує читання PDF, в окремому процесі, у межах часу й памʼяті та зчитує екран, щоб вирізати його частину, у Windows.
credits-what-pdf-extract = Читає текст файлів PDF. Узято до Glaukopis як pdf-text і змінено так, щоб він давав назви гліфів.
credits-what-literata = Шрифт текстів в інтерфейсі та один зі шрифтів для сторінок документів.
credits-what-inter = Шрифт інтерфейсу та один зі шрифтів для сторінок документів.
credits-what-stix = Шрифт математики в інтерфейсі та один зі шрифтів для формул документів.
credits-what-font = Шрифт для сторінок документів.
credits-what-font-widths = Шрифти для сторінок документів, літера за літерою такі ж завширшки, як Times New Roman, Arial і Courier New.
credits-what-font-formulas = Шрифт формул у документах.
credits-what-foxit = Шрифти, що замінюють чотирнадцять стандартних шрифтів PDF, коли малюються файли PDF і коли верстаються зображення у PDF.
credits-what-colord-profiles = Профілі друку, які кажуть, як друкує кожна друкарська машина.
credits-what-csl-styles = Стилі цитування, що йдуть разом із Glaukopis, і ті, що отримуються зі сховища.
credits-what-csl-locales = Слова цитувань кожною мовою: «сторінка», «розділ» тощо.
credits-what-hyphenation-grc = Де можна переносити в кінці рядка слова давньогрецької мови.
credits-what-hyphenation-ro = Де можна переносити в кінці рядка слова румунської мови.
credits-what-ordboka = Слова словників норвезьких букмола й нюношка, які йдуть разом із Glaukopis.
credits-what-ordbank = Словозміна слів у словниках норвезької та слова, яких немає в Bokmålsordboka й Nynorskordboka.
credits-what-spell-norwegian = Правила словників норвезької.
credits-what-spelling-en-us = Словник американської англійської, із сервера мовних пакунків.
credits-what-spelling-en-gb = Словник британської англійської, із сервера мовних пакунків.
credits-what-spelling-sv = Словник шведської, із сервера мовних пакунків.
credits-what-spelling-da = Словник данської, із сервера мовних пакунків.
credits-what-spelling-de = Словник німецької, із сервера мовних пакунків.
credits-what-spelling-fr = Словник французької, із сервера мовних пакунків.
credits-what-spelling-it = Словник італійської, із сервера мовних пакунків.
credits-what-tessdata = Те, з чим Tesseract читає кожну мову, із сервера мовних пакунків.
credits-what-pandoc = Вносить файли з Word та інших форматів і створює документи як Word, OpenDocument, LaTeX, HTML та EPUB.
credits-what-tesseract = Читає текст сканів і зображень.
credits-what-poppler = Малює сторінки файлів PDF, які інакше не намалювати, щоб прочитати їхній текст.
credits-what-latex = Створює файли PDF із LaTeX, яким зроблено документ, за допомогою LuaLaTeX, XeLaTeX або pdfLaTeX.
credits-what-lucide = Значки інтерфейсу.
credits-what-feather = Деякі значки Lucide намальовано за значками Feather.
credits-name-owl = Сова Glaukopis
credits-what-owl = Знак і значок Glaukopis: сова Афіни, яку намалював Robert Emil Berge за світлиною афінської тетрадрахми. Хто вживає малюнок, називає його тим, хто його намалював, а Classical Numismatic Group, Inc. (http://www.cngcoins.com) — джерелом того, за чим його намальовано.
credits-what-owl-photo = Світлина, за якою намальовано сову: афінська тетрадрахма 454–404 рр. до н. е., Classical Numismatic Group, Inc. (http://www.cngcoins.com).
