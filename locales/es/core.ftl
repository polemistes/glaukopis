# What the core says to the one who uses the application, in English.
# See locales/README.md.

## Errors, as they are shown after what was being done.

error-parse = no se pudo leer { $path }: { $message }
error-not-found = no se encontró: { $what }

## The programs the application works with: Pandoc, Typst, Tesseract.

program-missing = { $program } no está instalado o no se encontró
# A program that is there, but older than what Glaukopis needs.
program-too-old = Está instalado { $program } { $version }. Glaukopis necesita { $program } { $least } o más reciente.
program-failed = { $program } falló: { $message }
# What a program that failed without a word is said to have done: the status is "exit status: 1".
program-ended = terminó con { $status }
program-stopped = Se detuvo { $program }.

## What was being done when the system said no, shown before what it said:
## "reading /home/…/library.bib: Permission denied".

io-reading = al leer { $path }
io-writing = al escribir { $path }
io-creating = al crear { $path }
io-creating-directory-in = al crear una carpeta en { $path }
io-creating-temporary-in = al crear un archivo temporal en { $path }
io-creating-temporary = al crear una carpeta temporal
io-opening = al abrir { $path }
io-removing = al eliminar { $path }
io-copying = al copiar { $path }
io-flushing = al terminar de escribir { $path }
io-replacing = al reemplazar { $path }
io-backing-up = al hacer una copia de seguridad de { $path }
io-setting-aside = al apartar { $path }
io-storing = al almacenar { $path }
io-no-directory = { $path } no está dentro de ninguna carpeta
# $most is in megabytes.
io-too-large = { $path } supera los { $most } MB, que es lo más que se lee
io-not-an-archive = { $path } no es un archivo comprimido zip: { $error }

## A file of the application's own that could not be read: it is set aside,
## under its name with the time added, and the application goes on without
## it. Shown at the foot of the window.

# $path is where the file was; $aside the name it has now, in the same folder; $cause what was wrong with it.
core-set-aside = No se pudo leer { $path }, y se ha apartado como { $aside } en la misma carpeta; Glaukopis sigue sin lo que contenía. Lo que fallaba: { $cause }

## The network.

network-timeout = { $host } no respondió a tiempo
network-host-not-found = no se encontró { $host }; ¿hay conexión a la red?
network-unreachable = no se pudo conectar con { $host }
network-nothing-there = { $host } no tiene nada en esa dirección
network-wait = { $host } pide esperar antes de volver a preguntar
network-status = { $host } respondió con un error ({ $status })
# $most is in megabytes.
network-too-large = { $host } respondió con más de lo que Glaukopis acepta ({ $most } MB)
network-tls = no se pudo establecer una conexión segura con { $host }: puede que este dispositivo no confíe en su certificado, o que algo entre ambos, como un proxy o un cortafuegos, lo impida
network-redirects = { $host } remitió la petición de una dirección a otra demasiadas veces
network-stalled = la respuesta de { $host } dejó de llegar
network-not-understood = { $host } respondió de un modo que no se pudo entender
# What else went wrong; what was said of it is in the log of the run.
network-failed = no se pudo consultar a { $host }; el registro de la sesión dice por qué
# A way of asking, GET or POST, that the application does not use.
network-method = { $method } no es una forma de preguntar que se use aquí

## When the application is opened a second time.

core-in-use-title = Glaukopis ya está abierto
core-in-use = Glaukopis ya está abierto y trabajando en { $path }. Solo uno puede trabajar ahí a la vez, para que ninguno escriba encima de lo que el otro ha escrito. Siga en el que ya está abierto.

## When the application cannot start: its data cannot be made or read.

core-start-failed-title = Glaukopis no se pudo iniciar
# What went wrong is given after the colon, as "creating /home/…/library: Permission denied".
core-start-failed = Glaukopis no se pudo iniciar. Lo que falló: { $error }
# Said after core-start-failed, where the log of the run could be written.
core-start-failed-log = En el registro de la sesión, { $log }, hay más sobre lo ocurrido

## When something goes wrong inside Glaukopis itself.

# What the program said of itself is given after the colon, in English.
core-worker-panicked = Algo falló dentro de Glaukopis, y se abandonó lo que se estaba haciendo: { $message }. En el registro de la sesión hay más.

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

core-data-cannot-open-title = No se pudo abrir la carpeta
core-data-cannot-open = Glaukopis lo guarda todo en { $path }, que no se pudo abrir: { $error }
core-data-usual = Usar la carpeta habitual
core-data-quit = Salir
core-data-move-failed = Todo sigue en { $from }: no se pudo mover a { $to }. { $error }
# A file of the data folder that is not whole where it was copied to.
core-data-not-copied = { $path } no se copió entero.
core-data-inside = { $to } está dentro de { $from }, o { $from } dentro de ella.

# Said in place of the window where the data folder was written by a later version than this one. Glaukopis then ends, with nothing changed.
core-data-later = La carpeta de datos la escribió una versión posterior de Glaukopis. Actualice Glaukopis para abrirla.
