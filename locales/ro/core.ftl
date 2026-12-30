# What the core says to the one who uses the application, in English.
# See locales/README.md.

## Errors, as they are shown after what was being done.

error-parse = nu s-a putut citi { $path }: { $message }
error-not-found = nu s-a găsit: { $what }

## The programs the application works with: Pandoc, Typst, Tesseract.

program-missing = { $program } nu este instalat sau nu a putut fi găsit
# A program that is there, but older than what Glaukopis needs.
program-too-old = Este instalat { $program } { $version }. Glaukopis are nevoie de { $program } { $least } sau mai nou.
program-failed = { $program } a eșuat: { $message }
# What a program that failed without a word is said to have done: the status is "exit status: 1".
program-ended = s-a încheiat cu { $status }
program-stopped = { $program } a fost oprit.

## What was being done when the system said no, shown before what it said:
## "reading /home/…/library.bib: Permission denied".

io-reading = la citirea { $path }
io-writing = la scrierea { $path }
io-creating = la crearea { $path }
io-creating-directory-in = la crearea unui dosar în { $path }
io-creating-temporary-in = la crearea unui fișier temporar în { $path }
io-creating-temporary = la crearea unui dosar temporar
io-opening = la deschiderea { $path }
io-removing = la ștergerea { $path }
io-copying = la copierea { $path }
io-flushing = la încheierea scrierii în { $path }
io-replacing = la înlocuirea { $path }
io-backing-up = la copierea de siguranță a { $path }
io-setting-aside = la punerea deoparte a { $path }
io-storing = la păstrarea { $path }
io-no-directory = { $path } nu are dosar
# $most is in megabytes.
io-too-large = { $path } are peste { $most } MB, cât se citește cel mult
io-not-an-archive = { $path } nu este o arhivă zip: { $error }

## A file of the application's own that could not be read: it is set aside,
## under its name with the time added, and the application goes on without
## it. Shown at the foot of the window.

# $path is where the file was; $aside the name it has now, in the same folder; $cause what was wrong with it.
core-set-aside = { $path } nu s-a putut citi și este pus deoparte ca { $aside } în același dosar; Glaukopis merge mai departe fără ce cuprindea. Ce nu era în regulă: { $cause }

## The network.

network-timeout = { $host } nu a răspuns la timp
network-host-not-found = { $host } nu a putut fi găsit; există o legătură la rețea?
network-unreachable = { $host } nu a putut fi contactat
network-nothing-there = { $host } nu are nimic la acea adresă
network-wait = { $host } ne cere să așteptăm înainte de a întreba din nou
network-status = { $host } a răspuns cu o eroare ({ $status })
# $most is in megabytes.
network-too-large = { $host } a răspuns cu mai mult decât primește Glaukopis ({ $most } MB)
network-tls = nu s-a putut face o legătură sigură cu { $host }: poate că certificatul lui nu este considerat de încredere pe acest dispozitiv, sau ceva de pe drum, precum un proxy sau un firewall, stă în cale
network-redirects = { $host } a trimis întrebarea de la o adresă la alta de prea multe ori
network-stalled = răspunsul de la { $host } s-a oprit pe drum
network-not-understood = { $host } a răspuns într-un fel care nu s-a putut înțelege
# What else went wrong; what was said of it is in the log of the run.
network-failed = { $host } nu a putut fi întrebat; jurnalul rulării spune de ce
# A way of asking, GET or POST, that the application does not use.
network-method = { $method } nu este un tip de cerere folosit aici

## When the application is opened a second time.

core-in-use-title = Glaukopis este deja deschis
core-in-use = Glaukopis este deja deschis și lucrează în { $path }. Acolo nu poate lucra decât unul singur la un moment dat, ca să nu scrie fiecare peste ce a scris celălalt. Continuați în cel care este deschis.

## When the application cannot start: its data cannot be made or read.

core-start-failed-title = Glaukopis nu a putut porni
# What went wrong is given after the colon, as "creating /home/…/library: Permission denied".
core-start-failed = Glaukopis nu a putut porni. Ce nu a mers: { $error }
# Said after core-start-failed, where the log of the run could be written.
core-start-failed-log = Mai mult despre ce s-a întâmplat este în jurnalul rulării, { $log }

## When something goes wrong inside Glaukopis itself.

# What the program said of itself is given after the colon, in English.
core-worker-panicked = Ceva nu a mers înăuntrul lui Glaukopis, iar ce se făcea a fost abandonat: { $message }. Jurnalul rulării spune mai mult.

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

core-data-cannot-open-title = Dosarul nu s-a putut deschide
core-data-cannot-open = Glaukopis păstrează totul în { $path }, care nu s-a putut deschide: { $error }
core-data-usual = Folosește dosarul obișnuit
core-data-quit = Ieși
core-data-move-failed = Totul rămâne în { $from }: nu s-a putut muta în { $to }. { $error }
# A file of the data folder that is not whole where it was copied to.
core-data-not-copied = { $path } nu a fost copiat întreg.
core-data-inside = { $to } este în { $from }, sau { $from } în el.

# Said in place of the window where the data folder was written by a later version than this one. Glaukopis then ends, with nothing changed.
core-data-later = Dosarul de date a fost scris de o versiune mai nouă a lui Glaukopis. Actualizați Glaukopis ca să-l deschideți.
