# What the core says to the one who uses the application, in English.
# See locales/README.md.

## Errors, as they are shown after what was being done.

error-parse = kunne ikkje lese { $path }: { $message }
error-not-found = ikkje funne: { $what }

## The programs the application works with: Pandoc, Typst, Tesseract.

program-missing = { $program } er ikkje installert, eller vart ikkje funne
# A program that is there, but older than what Glaukopis needs.
program-too-old = { $program } { $version } er installert. Glaukopis treng { $program } { $least } eller nyare.
program-failed = { $program } mislukkast: { $message }
# What a program that failed without a word is said to have done: the status is "exit status: 1".
program-ended = det slutta med { $status }
program-stopped = { $program } vart stoppa.

## What was being done when the system said no, shown before what it said:
## "reading /home/…/library.bib: Permission denied".

io-reading = kunne ikkje lese { $path }
io-writing = kunne ikkje skrive til { $path }
io-creating = kunne ikkje opprette { $path }
io-creating-directory-in = kunne ikkje opprette ei mappe i { $path }
io-creating-temporary-in = kunne ikkje opprette ei mellombels fil i { $path }
io-creating-temporary = kunne ikkje opprette ei mellombels mappe
io-opening = kunne ikkje opne { $path }
io-removing = kunne ikkje fjerne { $path }
io-copying = kunne ikkje kopiere { $path }
io-flushing = kunne ikkje skrive { $path } ferdig til disken
io-replacing = kunne ikkje erstatte { $path }
io-backing-up = kunne ikkje ta tryggingskopi av { $path }
io-setting-aside = kunne ikkje leggje { $path } til side
io-storing = kunne ikkje lagre { $path }
io-no-directory = { $path } ligg ikkje i noka mappe
# $most is in megabytes.
io-too-large = { $path } er større enn { $most } MB, som er det meste som blir lese
io-not-an-archive = { $path } er ikkje eit zip-arkiv: { $error }

## A file of the application's own that could not be read: it is set aside,
## under its name with the time added, and the application goes on without
## it. Shown at the foot of the window.

# $path is where the file was; $aside the name it has now, in the same folder; $cause what was wrong with it.
core-set-aside = { $path } kunne ikkje lesast, og er lagd til side som { $aside } i same mappe; Glaukopis held fram utan det fila heldt. Feilen: { $cause }

## The network.

network-timeout = { $host } svarte ikkje i tide
network-host-not-found = { $host } vart ikkje funne; er det samband med nettet?
network-unreachable = fekk ikkje kontakt med { $host }
network-nothing-there = { $host } har ingenting på den adressa
network-wait = { $host } ber oss vente før vi spør igjen
network-status = { $host } svarte med ein feil ({ $status })
# $most is in megabytes.
network-too-large = { $host } svarte med meir enn Glaukopis tek imot ({ $most } MB)
network-tls = fekk ikkje eit trygt samband med { $host }: eininga stolar kanskje ikkje på sertifikatet, eller noko imellom, som ein proxy eller ein brannmur, står i vegen
network-redirects = { $host } sende spørsmålet vidare frå éi adresse til ei anna for mange gonger
network-stalled = svaret frå { $host } stoppa opp
network-not-understood = { $host } svarte på ein måte som ikkje kunne forståast
# What else went wrong; what was said of it is in the log of the run.
network-failed = { $host } kunne ikkje spørjast; loggen for køyringa seier kvifor
# A way of asking, GET or POST, that the application does not use.
network-method = { $method } er ikkje ein måte å spørje på som blir brukt her

## When the application is opened a second time.

core-in-use-title = Glaukopis er allereie ope
core-in-use = Glaukopis er allereie ope, og arbeider i { $path }. Berre eitt kan arbeide der om gongen, elles skriv dei over det den andre har skrive. Hald fram i det som er ope.

## When the application cannot start: its data cannot be made or read.

core-start-failed-title = Glaukopis kunne ikkje starte
# What went wrong is given after the colon, as "creating /home/…/library: Permission denied".
core-start-failed = Glaukopis kunne ikkje starte. Det som gjekk gale: { $error }
# Said after core-start-failed, where the log of the run could be written.
core-start-failed-log = Meir om kva som hende, står i loggen for køyringa, { $log }

## When something goes wrong inside Glaukopis itself.

# What the program said of itself is given after the colon, in English.
core-worker-panicked = Noko gjekk gale inne i Glaukopis, og det som vart gjort, vart gitt opp: { $message }. Loggen for køyringa har meir.

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

core-data-cannot-open-title = Mappa kunne ikkje opnast
core-data-cannot-open = Glaukopis har alt i { $path }, som ikkje kunne opnast: { $error }
core-data-usual = Bruk den vanlege mappa
core-data-quit = Avslutt
core-data-move-failed = Alt blir verande i { $from }: det kunne ikkje flyttast til { $to }. { $error }
# A file of the data folder that is not whole where it was copied to.
core-data-not-copied = { $path } vart ikkje kopiert heilt.
core-data-inside = { $to } ligg i { $from }, eller { $from } i den.

# Said in place of the window where the data folder was written by a later version than this one. Glaukopis then ends, with nothing changed.
core-data-later = Datamappa er skriven av ein nyare versjon av Glaukopis. Oppdater Glaukopis for å opne den.
