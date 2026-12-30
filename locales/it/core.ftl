# What the core says to the one who uses the application, in English.
# See locales/README.md.

## Errors, as they are shown after what was being done.

error-parse = non si è potuto leggere { $path }: { $message }
error-not-found = non trovato: { $what }

## The programs the application works with: Pandoc, Typst, Tesseract.

program-missing = { $program } non è installato o non si trova
# A program that is there, but older than what Glaukopis needs.
program-too-old = È installato { $program } { $version }. A Glaukopis serve { $program } { $least } o più recente.
program-failed = { $program } non è riuscito: { $message }
# What a program that failed without a word is said to have done: the status is "exit status: 1".
program-ended = è terminato con { $status }
program-stopped = { $program } è stato fermato.

## What was being done when the system said no, shown before what it said:
## "reading /home/…/library.bib: Permission denied".

io-reading = lettura di { $path }
io-writing = scrittura di { $path }
io-creating = creazione di { $path }
io-creating-directory-in = creazione di una cartella in { $path }
io-creating-temporary-in = creazione di un file temporaneo in { $path }
io-creating-temporary = creazione di una cartella temporanea
io-opening = apertura di { $path }
io-removing = rimozione di { $path }
io-copying = copia di { $path }
io-flushing = scrittura su disco di { $path }
io-replacing = sostituzione di { $path }
io-backing-up = copia di sicurezza di { $path }
io-setting-aside = messa da parte di { $path }
io-storing = conservazione di { $path }
io-no-directory = { $path } non è in alcuna cartella
# $most is in megabytes.
io-too-large = { $path } è più grande di { $most } MB, il massimo che si legge
io-not-an-archive = { $path } non è un archivio zip: { $error }

## A file of the application's own that could not be read: it is set aside,
## under its name with the time added, and the application goes on without
## it. Shown at the foot of the window.

# $path is where the file was; $aside the name it has now, in the same folder; $cause what was wrong with it.
core-set-aside = { $path } non si è potuto leggere, ed è messo da parte come { $aside } nella stessa cartella; Glaukopis va avanti senza ciò che conteneva. Che cosa non andava: { $cause }

## The network.

network-timeout = { $host } non ha risposto in tempo
network-host-not-found = { $host } non si trova; c'è una connessione alla rete?
network-unreachable = { $host } non è raggiungibile
network-nothing-there = { $host } non ha nulla a quell'indirizzo
network-wait = { $host } chiede di aspettare prima di chiedere di nuovo
network-status = { $host } ha risposto con un errore ({ $status })
# $most is in megabytes.
network-too-large = { $host } ha risposto con più di quanto Glaukopis accetti ({ $most } MB)
network-tls = non si è potuta stabilire una connessione sicura con { $host }: il suo certificato forse non è considerato affidabile su questo dispositivo, oppure qualcosa nel mezzo, come un proxy o un firewall, si mette di traverso
network-redirects = { $host } ha rimandato la domanda da un indirizzo all'altro troppe volte
network-stalled = la risposta di { $host } ha smesso di arrivare
network-not-understood = { $host } ha risposto in un modo che non si è potuto capire
# What else went wrong; what was said of it is in the log of the run.
network-failed = non si è potuto chiedere a { $host }; il registro della sessione dice perché
# A way of asking, GET or POST, that the application does not use.
network-method = { $method } non è un modo di chiedere che si usa qui

## When the application is opened a second time.

core-in-use-title = Glaukopis è già aperto
core-in-use = Glaukopis è già aperto, e al lavoro in { $path }. Lì può lavorare uno solo alla volta, perché l'uno non scriva sopra ciò che l'altro ha scritto. Continua in quello che è aperto.

## When the application cannot start: its data cannot be made or read.

core-start-failed-title = Glaukopis non si è potuto avviare
# What went wrong is given after the colon, as "creating /home/…/library: Permission denied".
core-start-failed = Glaukopis non si è potuto avviare. Che cosa è andato storto: { $error }
# Said after core-start-failed, where the log of the run could be written.
core-start-failed-log = Altro su ciò che è successo è nel registro della sessione, { $log }

## When something goes wrong inside Glaukopis itself.

# What the program said of itself is given after the colon, in English.
core-worker-panicked = Qualcosa è andato storto dentro Glaukopis, e ciò che si stava facendo è stato abbandonato: { $message }. Il registro della sessione dice di più.

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

core-data-cannot-open-title = La cartella non si è potuta aprire
core-data-cannot-open = Glaukopis tiene tutto in { $path }, che non si è potuta aprire: { $error }
core-data-usual = Usa la cartella solita
core-data-quit = Esci
core-data-move-failed = Tutto resta in { $from }: non si è potuto spostare in { $to }. { $error }
# A file of the data folder that is not whole where it was copied to.
core-data-not-copied = { $path } non è stato copiato per intero.
core-data-inside = { $to } è dentro { $from }, o { $from } dentro di essa.

# Said in place of the window where the data folder was written by a later version than this one. Glaukopis then ends, with nothing changed.
core-data-later = La cartella dei dati è stata scritta da una versione più recente di Glaukopis. Aggiorna Glaukopis per aprirla.
