# The settings.

settings-title = Налаштування
settings-error-system = Щось про програму не вдалося прочитати
settings-error-read = Не вдалося прочитати налаштування
settings-error-save = Не вдалося зберегти налаштування
settings-error-fonts = Не вдалося скласти список шрифтів цього компʼютера
settings-error-templates = Не вдалося скласти список типів документа
# A damaged file of settings was renamed and left beside where it was; $path is where it is now.
settings-set-aside = Налаштування не вдалося прочитати, і їх відкладено як { $path }; використовуються типові
settings-set-aside-person = Налаштування не вдалося прочитати, і їх відкладено як { $path }; використовуються типові, а цей пристрій тепер — нова особа в історії документів

## Appearance

settings-appearance = Зовнішній вигляд
settings-theme = Кольори
settings-theme-system = Як у системі
settings-theme-light = Світлі
settings-theme-dark = Темні
# A theme of pastel colours, warm and soft.
settings-theme-mellow = Мʼякі
settings-theme-own = Власні
settings-own = Власні кольори
settings-own-paper = Папір
settings-own-ink = Чорнило
settings-own-accent = Акцент
settings-own-gold = Другий акцент
settings-own-begin = Почати з
# The contrast of the ink and of the accent on the paper, as WCAG counts it; 4.5 and 3 are what reads well.
settings-own-weak = Важко читати: контраст чорнила на папері — { $ink } до 1, а акценту — { $accent } до 1; добре читається від 4,5 і від 3.
settings-text-size = Розмір тексту в редакторі
settings-editor-font = Шрифт редактора
settings-editor-font-default = Як в інтерфейсі (Literata)
# How the text of a document shows how deep each element stands: on the screen only.
# How the text editor shows how deep each element stands: on the screen only.
settings-text-depth = Структура документа
settings-text-depth-numbers = Номери
settings-text-depth-dots = Крапки
settings-text-depth-indent = Відступи
# Whether the number a heading will print stands before its name in the text view and the diagram: the outline has it always.
settings-heading-numbers = Номери заголовків
settings-heading-numbers-printed = Як у друку документа
# Every box of the diagram numbered from the element in view, whatever the look prints (record 0083).
settings-heading-numbers-tree = Кожного елемента
settings-heading-numbers-hidden = Приховані
settings-heading-numbers-text = У тексті
settings-heading-numbers-diagram = У схемі
settings-interface-size = Розмір інтерфейсу
# A line of text in the size chosen, which shows the face of the letters; a
# line of Homer's Greek follows it.
# A sentence with every letter of the language's alphabet (a pangram), set in
# the size and the font chosen; where no good pangram is known, the alphabet.
settings-sample = Жебракують філософи при ґанку церкви в Гадячі, ще й шатро їхнє пʼяне знаємо.
# The three levels of the sample of the document structure, the sample sentence under the third.
settings-sample-heading = Заголовок
settings-sample-subheading = Підзаголовок
settings-sample-third = Третій рівень

## New documents

settings-new-documents = Нові документи

## You

settings-you = Відомості про вас
settings-first-name = Імʼя
settings-last-name = Прізвище
settings-organization = Організація
settings-email = Електронна пошта
settings-orcid = ORCID
settings-orcid-problem = ORCID iD — це чотири групи по чотири цифри: 0000-0002-1825-0097.
settings-contact-problem = Це не схоже на адресу.
# Whether one's mark of how far one has read in the chat of a shared document is shown to the others.
settings-chat-read = Показувати іншим, які повідомлення чату мною прочитано
settings-chat-read-on = Увімкнено
settings-chat-read-off = Вимкнено

## Programs: Pandoc and Typst

settings-programs = Програми
settings-pandoc-need = Потрібен для цитувань і формул та для кожного експорту, крім PDF.
settings-looking = Пошук…
# "need" is what the program is needed for: settings-pandoc-need.
settings-program-missing = Не знайдено. { $need } Встановіть його менеджером пакунків вашої системи або вкажіть нижче, де він є.
settings-program-old = Старіша, ніж потрібно Glaukopis: { $least } або новіша.
# The program found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
settings-program-needs-newer-system = Знайдена програма { $program } потребує macOS { $least } або новішої.
# The field for the path to a program, and the title of the dialog that chooses it.
settings-program-where = Де { $program }
settings-program-found-by-itself = Знайдено автоматично
settings-look-again = Шукати знову
settings-error-programs = Не вдалося пошукати програми

## About

settings-about = Про програму
settings-licence = Вільна програма за Загальною публічною ліцензією GNU (GPL) версії 3 або новішої. Без жодних гарантій.
settings-data = Тека даних
# Whether Glaukopis asks at its start, on Windows and macOS, whether a newer version is out (record 0099).
settings-new-versions = Повідомляти, коли вийде нова версія
settings-new-versions-on = Увімкнено
settings-new-versions-off = Вимкнено
# $version is the newer version, such as 0.2.12.
settings-new-version-out = Вийшла версія Glaukopis { $version }.
# The button that opens the web page of the installers.
settings-download-page = Сторінка завантаження

## Language

settings-language = Мова
settings-language-interface = Інтерфейс
settings-language-system = Як у системі ({ $language })
settings-language-texts = Мова нових текстів
# The words of the language chosen for the interface could not be read; it stays in the one it was in.
settings-language-error-load = Не вдалося завантажити слова цієї мови: { $language }

## The log of the runs.

settings-logs = Журнал роботи

## The settings in plain words, stage 1: the defaults of new documents, and the look chips.

# Whether a new document opens in its diagram or in its text; the choices are the names of the two views.
settings-default-view = Типовий вигляд нових документів
settings-default-type = Типовий тип документа

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

settings-data-change = Змінити…
settings-data-move = Перемістити все до «{ $path }»
settings-data-use = Використовувати те, що є в «{ $path }»
settings-data-use-note = Те, що зараз є в «{ $path }», залишається там, але не використовується.
settings-data-not-empty = Тека не порожня.
settings-data-restart = Glaukopis закриється і запуститься знову.
settings-data-move-button = Перемістити
settings-data-use-button = Використовувати
settings-data-copying = Копіювання… файлів: { $done } з { $count }
settings-data-failed = Не вдалося змінити теку

# The Inbox: what the names of documents made of what comes without a name begin with, what the images cut out are kept as, and Firefox told of the helper of the plugin (record 0102).
settings-inbox = Вхідні
settings-inbox-prefix = Назви починаються з
# What the images Glaukopis cuts out of a page or a picture are kept as: PNG or JPEG, and for JPEG how good it is.
settings-inbox-images = Формат зображень
settings-inbox-quality = Якість

settings-firefox-set-up = Firefox налаштовано
settings-firefox-not-set-up = Firefox не налаштовано
settings-firefox-other = Firefox налаштовано для іншої встановленої копії Glaukopis
settings-firefox-set-up-button = Налаштувати
settings-firefox-remove = Вилучити
settings-firefox-unread = Не вдалося прочитати, чи налаштовано Firefox
settings-firefox-not-set-up-error = Не вдалося налаштувати Firefox
settings-firefox-not-removed = Не вдалося вилучити налаштування для Firefox
