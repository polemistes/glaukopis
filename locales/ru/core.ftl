# What the core says to the one who uses the application, in English.
# See locales/README.md.

## Errors, as they are shown after what was being done.

error-parse = не удалось прочитать { $path }: { $message }
error-not-found = не найдено: { $what }

## The programs the application works with: Pandoc, Typst, Tesseract.

program-missing = { $program } не установлен или не найден
# A program that is there, but older than what Glaukopis needs.
program-too-old = Установлен { $program } { $version }. Glaukopis нужен { $program } { $least } или новее.
program-failed = { $program } завершился с ошибкой: { $message }
# What a program that failed without a word is said to have done: the status is "exit status: 1".
program-ended = завершился ({ $status })
program-stopped = { $program } был остановлен.

## What was being done when the system said no, shown before what it said:
## "reading /home/…/library.bib: Permission denied".

io-reading = чтение { $path }
io-writing = запись { $path }
io-creating = создание { $path }
io-creating-directory-in = создание папки в { $path }
io-creating-temporary-in = создание временного файла в { $path }
io-creating-temporary = создание временной папки
io-opening = открытие { $path }
io-removing = удаление { $path }
io-copying = копирование { $path }
io-flushing = запись { $path } на диск
io-replacing = замена { $path }
io-backing-up = резервная копия { $path }
io-setting-aside = откладывание { $path }
io-storing = сохранение { $path } в хранилище
io-no-directory = у { $path } нет папки
# $most is in megabytes.
io-too-large = { $path } больше { $most } МБ, а это предел того, что читается
io-not-an-archive = { $path } — не архив zip: { $error }

## A file of the application's own that could not be read: it is set aside,
## under its name with the time added, and the application goes on without
## it. Shown at the foot of the window.

# $path is where the file was; $aside the name it has now, in the same folder; $cause what was wrong with it.
core-set-aside = { $path } не удалось прочитать; файл отложен как { $aside } в той же папке, а Glaukopis работает дальше без того, что в нём было. Что не так: { $cause }

## The network.

network-timeout = { $host } не ответил вовремя
network-host-not-found = { $host } не найден; есть ли подключение к сети?
network-unreachable = { $host } недоступен
network-nothing-there = у { $host } по этому адресу ничего нет
network-wait = { $host } просит подождать, прежде чем спрашивать снова
network-status = { $host } ответил ошибкой ({ $status })
# $most is in megabytes.
network-too-large = { $host } ответил больше, чем принимает Glaukopis ({ $most } МБ)
network-tls = не удалось установить защищённое соединение с { $host }: возможно, этому сертификату не доверяют на этом устройстве или мешает что-то между ними, например прокси или межсетевой экран
network-redirects = { $host } слишком много раз пересылал запрос с одного адреса на другой
network-stalled = ответ от { $host } перестал приходить
network-not-understood = { $host } ответил так, что понять это не удалось
# What else went wrong; what was said of it is in the log of the run.
network-failed = не удалось обратиться к { $host }; почему — сказано в журнале работы
# A way of asking, GET or POST, that the application does not use.
network-method = { $method } — не тот способ запроса, который здесь используется

## When the application is opened a second time.

core-in-use-title = Glaukopis уже открыт
core-in-use = Glaukopis уже открыт и работает в { $path }. Работать там может только один, иначе каждый будет писать поверх написанного другим. Продолжайте в том, который открыт.

## When the application cannot start: its data cannot be made or read.

core-start-failed-title = Glaukopis не запустился
# What went wrong is given after the colon, as "creating /home/…/library: Permission denied".
core-start-failed = Glaukopis не запустился. Что случилось: { $error }
# Said after core-start-failed, where the log of the run could be written.
core-start-failed-log = Подробнее о том, что произошло, — в журнале работы, { $log }

## When something goes wrong inside Glaukopis itself.

# What the program said of itself is given after the colon, in English.
core-worker-panicked = Внутри Glaukopis что-то пошло не так, и начатое прекращено: { $message }. Подробнее — в журнале работы.

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

core-data-cannot-open-title = Не удалось открыть папку
core-data-cannot-open = Glaukopis хранит всё в { $path }, а открыть эту папку не удалось: { $error }
core-data-usual = Использовать обычную папку
core-data-quit = Выйти
core-data-move-failed = Всё остаётся в { $from }: переместить в { $to } не удалось. { $error }
# A file of the data folder that is not whole where it was copied to.
core-data-not-copied = { $path }: скопировано не целиком.
core-data-inside = { $to } лежит внутри { $from } или { $from } внутри неё.

# Said in place of the window where the data folder was written by a later version than this one. Glaukopis then ends, with nothing changed.
core-data-later = Папка данных записана более поздней версией Glaukopis. Обновите Glaukopis, чтобы открыть её.
