# What the core says to the one who uses the application, in English.
# See locales/README.md.

## Errors, as they are shown after what was being done.

error-parse = не вдалося прочитати { $path }: { $message }
error-not-found = не знайдено: { $what }

## The programs the application works with: Pandoc, Typst, Tesseract.

program-missing = { $program } не встановлено або не вдалося знайти
# A program that is there, but older than what Glaukopis needs.
program-too-old = Встановлено { $program } { $version }. Glaukopis потребує { $program } { $least } або новішої версії.
program-failed = { $program } завершився з помилкою: { $message }
# What a program that failed without a word is said to have done: the status is "exit status: 1".
program-ended = він завершився з { $status }
program-stopped = { $program } зупинено.

## What was being done when the system said no, shown before what it said:
## "reading /home/…/library.bib: Permission denied".

io-reading = читання { $path }
io-writing = запис { $path }
io-creating = створення { $path }
io-creating-directory-in = створення теки в { $path }
io-creating-temporary-in = створення тимчасового файлу в { $path }
io-creating-temporary = створення тимчасової теки
io-opening = відкриття { $path }
io-removing = вилучення { $path }
io-copying = копіювання { $path }
io-flushing = скидання { $path } на диск
io-replacing = заміна { $path }
io-backing-up = резервне копіювання { $path }
io-setting-aside = відкладання { $path }
io-storing = збереження { $path }
io-no-directory = { $path } не має теки
# $most is in megabytes.
io-too-large = { $path } більший за { $most } МБ, а більших файлів програма не читає
io-not-an-archive = { $path } — не архів zip: { $error }

## A file of the application's own that could not be read: it is set aside,
## under its name with the time added, and the application goes on without
## it. Shown at the foot of the window.

# $path is where the file was; $aside the name it has now, in the same folder; $cause what was wrong with it.
core-set-aside = { $path } не вдалося прочитати, і файл відкладено як { $aside } в тій самій теці; Glaukopis працює далі без того, що в ньому було. Що не так: { $cause }

## The network.

network-timeout = { $host } не відповів вчасно
network-host-not-found = { $host } не знайдено; чи є звʼязок із мережею?
network-unreachable = { $host } недосяжний
network-nothing-there = на { $host } за цією адресою нічого немає
network-wait = { $host } просить зачекати, перш ніж питати знову
network-status = { $host } відповів помилкою ({ $status })
# $most is in megabytes.
network-too-large = { $host } відповів більшим обсягом, ніж приймає Glaukopis ({ $most } МБ)
network-tls = не вдалося безпечно зʼєднатися з { $host }: можливо, його сертифікату на цьому пристрої не довіряють або між ними щось заважає, наприклад проксі-сервер чи брандмауер
network-redirects = { $host } забагато разів переслав запит з однієї адреси на іншу
network-stalled = відповідь від { $host } перестала надходити
network-not-understood = { $host } відповів так, що зрозуміти не вдалося
# What else went wrong; what was said of it is in the log of the run.
network-failed = не вдалося звернутися до { $host }; чому — сказано в журналі роботи
# A way of asking, GET or POST, that the application does not use.
network-method = { $method } — не той спосіб запиту, що тут використовується

## When the application is opened a second time.

core-in-use-title = Glaukopis уже відкрито
core-in-use = Glaukopis уже відкрито, і програма працює в { $path }. Працювати там водночас може лише одна, щоб не перезаписувати написане іншою. Продовжуйте в тій, що вже відкрита.

## When the application cannot start: its data cannot be made or read.

core-start-failed-title = Glaukopis не вдалося запустити
# What went wrong is given after the colon, as "creating /home/…/library: Permission denied".
core-start-failed = Glaukopis не вдалося запустити. Що сталося: { $error }
# Said after core-start-failed, where the log of the run could be written.
core-start-failed-log = Більше про це — у журналі роботи, { $log }

## When something goes wrong inside Glaukopis itself.

# What the program said of itself is given after the colon, in English.
core-worker-panicked = Усередині Glaukopis сталася помилка, і те, що робилося, припинено: { $message }. Більше — у журналі роботи.

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

core-data-cannot-open-title = Не вдалося відкрити теку
core-data-cannot-open = Glaukopis тримає все в { $path }, а цю теку не вдалося відкрити: { $error }
core-data-usual = Використовувати звичайну теку
core-data-quit = Вийти
core-data-move-failed = Усе залишається в { $from }: не вдалося перемістити до { $to }. { $error }
# A file of the data folder that is not whole where it was copied to.
core-data-not-copied = { $path } скопійовано не повністю.
core-data-inside = { $to } лежить усередині { $from } або { $from } усередині неї.

# Said in place of the window where the data folder was written by a later version than this one. Glaukopis then ends, with nothing changed.
core-data-later = Теку даних записала новіша версія Glaukopis. Оновіть Glaukopis, щоб відкрити її.
