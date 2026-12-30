# What the core says to the one who uses the application, in English.
# See locales/README.md.

## Errors, as they are shown after what was being done.

error-parse = { $path } kon niet worden gelezen: { $message }
error-not-found = niet gevonden: { $what }

## The programs the application works with: Pandoc, Typst, Tesseract.

program-missing = { $program } is niet geïnstalleerd of kon niet worden gevonden
# A program that is there, but older than what Glaukopis needs.
program-too-old = { $program } { $version } is geïnstalleerd. Glaukopis heeft { $program } { $least } of nieuwer nodig.
program-failed = { $program } is mislukt: { $message }
# What a program that failed without a word is said to have done: the status is "exit status: 1".
program-ended = het eindigde met { $status }
program-stopped = { $program } is gestopt.

## What was being done when the system said no, shown before what it said:
## "reading /home/…/library.bib: Permission denied".

io-reading = het lezen van { $path }
io-writing = het schrijven van { $path }
io-creating = het aanmaken van { $path }
io-creating-directory-in = het aanmaken van een map in { $path }
io-creating-temporary-in = het aanmaken van een tijdelijk bestand in { $path }
io-creating-temporary = het aanmaken van een tijdelijke map
io-opening = het openen van { $path }
io-removing = het verwijderen van { $path }
io-copying = het kopiëren van { $path }
io-flushing = het wegschrijven van { $path }
io-replacing = het vervangen van { $path }
io-backing-up = het veiligstellen van { $path }
io-setting-aside = het apart zetten van { $path }
io-storing = het opbergen van { $path }
io-no-directory = { $path } heeft geen map
# $most is in megabytes.
io-too-large = { $path } is groter dan { $most } MB, en meer wordt er niet gelezen
io-not-an-archive = { $path } is geen zip-archief: { $error }

## A file of the application's own that could not be read: it is set aside,
## under its name with the time added, and the application goes on without
## it. Shown at the foot of the window.

# $path is where the file was; $aside the name it has now, in the same folder; $cause what was wrong with it.
core-set-aside = { $path } kon niet worden gelezen, en is apart gezet als { $aside } in dezelfde map; Glaukopis gaat verder zonder wat erin stond. Wat er mis was: { $cause }

## The network.

network-timeout = { $host } heeft niet op tijd geantwoord
network-host-not-found = { $host } kon niet worden gevonden; is er verbinding met het netwerk?
network-unreachable = { $host } kon niet worden bereikt
network-nothing-there = { $host } heeft niets op dat adres
network-wait = { $host } vraagt ons te wachten voordat we het opnieuw vragen
network-status = { $host } antwoordde met een fout ({ $status })
# $most is in megabytes.
network-too-large = { $host } antwoordde met meer dan Glaukopis aanneemt ({ $most } MB)
network-tls = er kon geen beveiligde verbinding met { $host } worden gemaakt: het certificaat wordt op dit apparaat misschien niet vertrouwd, of iets ertussen, zoals een proxy of een firewall, zit in de weg
network-redirects = { $host } stuurde de vraag te vaak van het ene adres naar het andere door
network-stalled = het antwoord van { $host } kwam niet verder
network-not-understood = { $host } antwoordde op een manier die niet te begrijpen was
# What else went wrong; what was said of it is in the log of the run.
network-failed = aan { $host } kon niets worden gevraagd; het logboek van deze sessie zegt waarom
# A way of asking, GET or POST, that the application does not use.
network-method = { $method } is geen manier van vragen die hier wordt gebruikt

## When the application is opened a second time.

core-in-use-title = Glaukopis is al open
core-in-use = Glaukopis is al open en aan het werk in { $path }. Daar kan er maar één tegelijk werken, anders schrijft de een over wat de ander heeft geschreven. Ga verder in het venster dat al open is.

## When the application cannot start: its data cannot be made or read.

core-start-failed-title = Glaukopis kon niet starten
# What went wrong is given after the colon, as "creating /home/…/library: Permission denied".
core-start-failed = Glaukopis kon niet starten. Wat er misging: { $error }
# Said after core-start-failed, where the log of the run could be written.
core-start-failed-log = Meer over wat er is gebeurd, staat in het logboek van deze sessie, { $log }

## When something goes wrong inside Glaukopis itself.

# What the program said of itself is given after the colon, in English.
core-worker-panicked = Er ging iets mis binnen Glaukopis, en wat werd gedaan, is afgebroken: { $message }. In het logboek van deze sessie staat meer.

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

core-data-cannot-open-title = De map kon niet worden geopend
core-data-cannot-open = Glaukopis bewaart alles in { $path }, en dat kon niet worden geopend: { $error }
core-data-usual = De gewone map gebruiken
core-data-quit = Afsluiten
core-data-move-failed = Alles blijft in { $from }: het kon niet naar { $to } worden verplaatst. { $error }
# A file of the data folder that is not whole where it was copied to.
core-data-not-copied = { $path } is niet in zijn geheel gekopieerd.
core-data-inside = { $to } ligt binnen { $from }, of { $from } erbinnen.

# Said in place of the window where the data folder was written by a later version than this one. Glaukopis then ends, with nothing changed.
core-data-later = De gegevensmap is geschreven met een latere versie van Glaukopis. Werk Glaukopis bij om haar te openen.
