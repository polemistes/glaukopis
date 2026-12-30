# What the core says to the one who uses the application, in English.
# See locales/README.md.

## Errors, as they are shown after what was being done.

error-parse = kunne ikke lese { $path }: { $message }
error-not-found = ikke funnet: { $what }

## The programs the application works with: Pandoc, Typst, Tesseract.

program-missing = { $program } er ikke installert, eller ble ikke funnet
# A program that is there, but older than what Glaukopis needs.
program-too-old = { $program } { $version } er installert. Glaukopis trenger { $program } { $least } eller nyere.
program-failed = { $program } mislyktes: { $message }
# What a program that failed without a word is said to have done: the status is "exit status: 1".
program-ended = det sluttet med { $status }
program-stopped = { $program } ble stoppet.

## What was being done when the system said no, shown before what it said:
## "reading /home/…/library.bib: Permission denied".

io-reading = kunne ikke lese { $path }
io-writing = kunne ikke skrive til { $path }
io-creating = kunne ikke opprette { $path }
io-creating-directory-in = kunne ikke opprette en mappe i { $path }
io-creating-temporary-in = kunne ikke opprette en midlertidig fil i { $path }
io-creating-temporary = kunne ikke opprette en midlertidig mappe
io-opening = kunne ikke åpne { $path }
io-removing = kunne ikke fjerne { $path }
io-copying = kunne ikke kopiere { $path }
io-flushing = kunne ikke skrive { $path } ferdig til disken
io-replacing = kunne ikke erstatte { $path }
io-backing-up = kunne ikke ta sikkerhetskopi av { $path }
io-setting-aside = kunne ikke legge { $path } til side
io-storing = kunne ikke lagre { $path }
io-no-directory = { $path } ligger ikke i noen mappe
# $most is in megabytes.
io-too-large = { $path } er større enn { $most } MB, som er det meste som leses
io-not-an-archive = { $path } er ikke et zip-arkiv: { $error }

## A file of the application's own that could not be read: it is set aside,
## under its name with the time added, and the application goes on without
## it. Shown at the foot of the window.

# $path is where the file was; $aside the name it has now, in the same folder; $cause what was wrong with it.
core-set-aside = { $path } kunne ikke leses, og er lagt til side som { $aside } i samme mappe; Glaukopis fortsetter uten det den inneholdt. Feilen: { $cause }

## The network.

network-timeout = { $host } svarte ikke i tide
network-host-not-found = { $host } ble ikke funnet; er det forbindelse til nettet?
network-unreachable = fikk ikke kontakt med { $host }
network-nothing-there = { $host } har ingenting på den adressen
network-wait = { $host } ber oss vente før vi spør igjen
network-status = { $host } svarte med en feil ({ $status })
# $most is in megabytes.
network-too-large = { $host } svarte med mer enn Glaukopis tar imot ({ $most } MB)
network-tls = fikk ikke en sikker forbindelse til { $host }: enheten stoler kanskje ikke på sertifikatet, eller noe imellom, som en proxy eller en brannmur, står i veien
network-redirects = { $host } sendte spørsmålet videre fra én adresse til en annen for mange ganger
network-stalled = svaret fra { $host } stoppet opp
network-not-understood = { $host } svarte på en måte som ikke kunne forstås
# What else went wrong; what was said of it is in the log of the run.
network-failed = { $host } kunne ikke spørres; loggen for kjøringen sier hvorfor
# A way of asking, GET or POST, that the application does not use.
network-method = { $method } er ikke en måte å spørre på som brukes her

## When the application is opened a second time.

core-in-use-title = Glaukopis er allerede åpent
core-in-use = Glaukopis er allerede åpent, og arbeider i { $path }. Bare ett kan arbeide der om gangen, ellers skriver de over det den andre har skrevet. Fortsett i det som er åpent.

## When the application cannot start: its data cannot be made or read.

core-start-failed-title = Glaukopis kunne ikke starte
# What went wrong is given after the colon, as "creating /home/…/library: Permission denied".
core-start-failed = Glaukopis kunne ikke starte. Det som gikk galt: { $error }
# Said after core-start-failed, where the log of the run could be written.
core-start-failed-log = Mer om hva som skjedde, står i loggen for kjøringen, { $log }

## When something goes wrong inside Glaukopis itself.

# What the program said of itself is given after the colon, in English.
core-worker-panicked = Noe gikk galt inne i Glaukopis, og det som ble gjort, ble gitt opp: { $message }. Loggen for kjøringen har mer.

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

core-data-cannot-open-title = Mappen kunne ikke åpnes
core-data-cannot-open = Glaukopis har alt i { $path }, som ikke kunne åpnes: { $error }
core-data-usual = Bruk den vanlige mappen
core-data-quit = Avslutt
core-data-move-failed = Alt blir i { $from }: det kunne ikke flyttes til { $to }. { $error }
# A file of the data folder that is not whole where it was copied to.
core-data-not-copied = { $path } ble ikke kopiert helt.
core-data-inside = { $to } ligger i { $from }, eller { $from } i den.

# Said in place of the window where the data folder was written by a later version than this one. Glaukopis then ends, with nothing changed.
core-data-later = Datamappen er skrevet av en nyere versjon av Glaukopis. Oppdater Glaukopis for å åpne den.
