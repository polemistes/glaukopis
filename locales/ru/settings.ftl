# The settings.

settings-title = Настройки
settings-error-system = Не удалось прочитать кое-что о приложении
settings-error-read = Не удалось прочитать настройки
settings-error-save = Не удалось сохранить настройки
settings-error-fonts = Не удалось перечислить шрифты этого компьютера
settings-error-templates = Не удалось перечислить типы документов
# A damaged file of settings was renamed and left beside where it was; $path is where it is now.
settings-set-aside = Не удалось прочитать настройки, и они отложены как { $path }; используются настройки по умолчанию
settings-set-aside-person = Не удалось прочитать настройки, и они отложены как { $path }; используются настройки по умолчанию, а в истории документов это устройство считается новым участником

## Appearance

settings-appearance = Внешний вид
settings-theme = Цвета
settings-theme-system = Как в системе
settings-theme-light = Светлая
settings-theme-dark = Тёмная
# A theme of pastel colours, warm and soft.
settings-theme-mellow = Мягкая
settings-theme-own = Своя
settings-own = Свои цвета
settings-own-paper = Бумага
settings-own-ink = Чернила
settings-own-accent = Акцент
settings-own-gold = Второй акцент
settings-own-begin = Начать с
# The contrast of the ink and of the accent on the paper, as WCAG counts it; 4.5 and 3 are what reads well.
settings-own-weak = Трудно читать: контраст чернил на бумаге { $ink } к 1, акцента — { $accent } к 1; хорошо читаются 4,5 и 3 или больше.
settings-text-size = Размер текста в редакторе
settings-editor-font = Шрифт редактора
settings-editor-font-default = Как в интерфейсе (Literata)
# How the text of a document shows how deep each element stands: on the screen only.
# How the text editor shows how deep each element stands: on the screen only.
settings-text-depth = Структура документа
settings-text-depth-numbers = Номера
settings-text-depth-dots = Точки
settings-text-depth-indent = Отступы
# Whether the number a heading will print stands before its name in the text view and the diagram: the outline has it always.
settings-heading-numbers = Номера заголовков
settings-heading-numbers-printed = Как печатаются в документе
# Every box of the diagram numbered from the element in view, whatever the look prints (record 0083).
settings-heading-numbers-tree = У каждого элемента
settings-heading-numbers-hidden = Скрыты
settings-heading-numbers-text = В режиме текста
settings-heading-numbers-diagram = В схеме
settings-interface-size = Размер интерфейса
# A line of text in the size chosen, which shows the face of the letters; a
# line of Homer's Greek follows it.
# A sentence with every letter of the language's alphabet (a pangram), set in
# the size and the font chosen; where no good pangram is known, the alphabet.
settings-sample = Съешь же ещё этих мягких французских булок, да выпей чаю.
# The three levels of the sample of the document structure, the sample sentence under the third.
settings-sample-heading = Заголовок
settings-sample-subheading = Подзаголовок
settings-sample-third = Третий уровень

## New documents

settings-new-documents = Новые документы

## You

settings-you = Сведения о вас
settings-first-name = Имя
settings-last-name = Фамилия
settings-organization = Организация
settings-email = Эл. почта
settings-orcid = ORCID
settings-orcid-problem = ORCID iD — это четыре группы по четыре цифры: 0000-0002-1825-0097.
settings-contact-problem = Это не похоже на адрес.
# Whether one's mark of how far one has read in the chat of a shared document is shown to the others.
settings-chat-read = Показывать остальным прочитанное мной в чате
settings-chat-read-on = Вкл.
settings-chat-read-off = Выкл.

## Programs: Pandoc and Typst

settings-programs = Программы
settings-pandoc-need = Нужен для ссылок и формул и для любого экспорта, кроме PDF.
settings-looking = Поиск…
# "need" is what the program is needed for: settings-pandoc-need.
settings-program-missing = Не найден. { $need } Установите его менеджером пакетов вашей системы или укажите ниже, где он.
settings-program-old = Старее, чем нужно Glaukopis: нужен { $least } или новее.
# The program found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
settings-program-needs-newer-system = Найденной программе { $program } нужна macOS { $least } или новее.
# The field for the path to a program, and the title of the dialog that chooses it.
settings-program-where = Расположение { $program }
settings-program-found-by-itself = Найден автоматически
settings-look-again = Поискать снова
settings-error-programs = Не удалось поискать программы

## About

settings-about = О программе
settings-licence = Свободная программа под лицензией GNU General Public License версии 3 или новее. Поставляется без гарантий.
settings-data = Папка данных
# Whether Glaukopis asks at its start, on Windows and macOS, whether a newer version is out (record 0099).
settings-new-versions = Сообщать о выходе новой версии
settings-new-versions-on = Вкл.
settings-new-versions-off = Выкл.
# $version is the newer version, such as 0.2.12.
settings-new-version-out = Вышла новая версия: Glaukopis { $version }.
# The button that opens the web page of the installers.
settings-download-page = Страница загрузки

## Language

settings-language = Язык
settings-language-interface = Интерфейс
settings-language-system = Как в системе ({ $language })
settings-language-texts = Язык новых текстов
# The words of the language chosen for the interface could not be read; it stays in the one it was in.
settings-language-error-load = Не удалось загрузить слова языка: { $language }

## The log of the runs.

settings-logs = Журнал

## The settings in plain words, stage 1: the defaults of new documents, and the look chips.

# Whether a new document opens in its diagram or in its text; the choices are the names of the two views.
settings-default-view = Режим новых документов по умолчанию
settings-default-type = Тип документа по умолчанию

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

settings-data-change = Изменить…
settings-data-move = Переместить всё в «{ $path }»
settings-data-use = Использовать то, что есть в «{ $path }»
settings-data-use-note = То, что сейчас в «{ $path }», остаётся там и не используется.
settings-data-not-empty = Папка не пуста.
settings-data-restart = Glaukopis закроется и запустится снова.
settings-data-move-button = Переместить
settings-data-use-button = Использовать
settings-data-copying = { $count ->
    [one] Копирование… { $done } из { $count } файла
    [few] Копирование… { $done } из { $count } файлов
    [many] Копирование… { $done } из { $count } файлов
   *[other] Копирование… { $done } из { $count } файла
}
settings-data-failed = Не удалось изменить папку

# The Inbox: what the names of documents made of what comes without a name begin with, what the images cut out are kept as, and Firefox told of the helper of the plugin (record 0102).
settings-inbox = Входящие
settings-inbox-prefix = Названия начинаются с
# What the images Glaukopis cuts out of a page or a picture are kept as: PNG or JPEG, and for JPEG how good it is.
settings-inbox-images = Формат изображений
settings-inbox-quality = Качество

settings-firefox-set-up = Firefox настроен
settings-firefox-not-set-up = Firefox не настроен
settings-firefox-other = Firefox настроен для другой установки Glaukopis
settings-firefox-set-up-button = Настроить
settings-firefox-remove = Убрать
settings-firefox-unread = Не удалось узнать, настроен ли Firefox
settings-firefox-not-set-up-error = Не удалось настроить Firefox
settings-firefox-not-removed = Не удалось убрать настройку для Firefox
