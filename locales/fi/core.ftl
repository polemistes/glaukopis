# What the core says to the one who uses the application, in English.
# See locales/README.md.

## Errors, as they are shown after what was being done.

error-parse = kohdetta { $path } ei voitu lukea: { $message }
error-not-found = ei löytynyt: { $what }

## The programs the application works with: Pandoc, Typst, Tesseract.

program-missing = ohjelmaa { $program } ei ole asennettu tai sitä ei löytynyt
# A program that is there, but older than what Glaukopis needs.
program-too-old = Asennettuna on { $program } { $version }. Glaukopis tarvitsee version { $least } tai uudemman ohjelmasta { $program }.
program-failed = { $program } epäonnistui: { $message }
# What a program that failed without a word is said to have done: the status is "exit status: 1".
program-ended = se päättyi tilaan { $status }
program-stopped = { $program } keskeytettiin.

## What was being done when the system said no, shown before what it said:
## "reading /home/…/library.bib: Permission denied".

io-reading = luettaessa kohdetta { $path }
io-writing = kirjoitettaessa kohdetta { $path }
io-creating = luotaessa kohdetta { $path }
io-creating-directory-in = luotaessa kansiota kansioon { $path }
io-creating-temporary-in = luotaessa tilapäistä tiedostoa kansioon { $path }
io-creating-temporary = luotaessa tilapäistä kansiota
io-opening = avattaessa kohdetta { $path }
io-removing = poistettaessa kohdetta { $path }
io-copying = kopioitaessa kohdetta { $path }
io-flushing = tallennettaessa levylle kohdetta { $path }
io-replacing = korvattaessa kohdetta { $path }
io-backing-up = varmuuskopioitaessa kohdetta { $path }
io-setting-aside = siirrettäessä syrjään kohdetta { $path }
io-storing = varastoitaessa kohdetta { $path }
io-no-directory = kohteella { $path } ei ole kansiota
# $most is in megabytes.
io-too-large = { $path } on suurempi kuin { $most } Mt, joka on suurin luettava koko
io-not-an-archive = { $path } ei ole zip-arkisto: { $error }

## A file of the application's own that could not be read: it is set aside,
## under its name with the time added, and the application goes on without
## it. Shown at the foot of the window.

# $path is where the file was; $aside the name it has now, in the same folder; $cause what was wrong with it.
core-set-aside = Kohdetta { $path } ei voitu lukea, ja se siirrettiin syrjään samaan kansioon nimellä { $aside }; Glaukopis jatkaa ilman sen sisältöä. Vika: { $cause }

## The network.

network-timeout = { $host } ei vastannut ajoissa
network-host-not-found = palvelinta { $host } ei löytynyt; onko verkkoyhteyttä?
network-unreachable = palvelimeen { $host } ei saatu yhteyttä
network-nothing-there = palvelimella { $host } ei ole mitään siinä osoitteessa
network-wait = { $host } pyytää odottamaan ennen uutta kyselyä
network-status = { $host } vastasi virheellä ({ $status })
# $most is in megabytes.
network-too-large = { $host } vastasi enemmällä kuin Glaukopis ottaa vastaan ({ $most } Mt)
network-tls = suojattua yhteyttä palvelimeen { $host } ei voitu muodostaa: sen varmenteeseen ei ehkä luoteta tällä laitteella, tai jokin välissä, kuten välityspalvelin tai palomuuri, on tiellä
network-redirects = { $host } lähetti kyselyn liian monta kertaa osoitteesta toiseen
network-stalled = palvelimen { $host } vastaus katkesi
network-not-understood = { $host } vastasi tavalla, jota ei voitu ymmärtää
# What else went wrong; what was said of it is in the log of the run.
network-failed = palvelimelta { $host } ei voitu kysyä; ajon loki kertoo, miksi
# A way of asking, GET or POST, that the application does not use.
network-method = { $method } ei ole täällä käytetty kyselytapa

## When the application is opened a second time.

core-in-use-title = Glaukopis on jo auki
core-in-use = Glaukopis on jo auki ja työssä kansiossa { $path }. Vain yksi voi työskennellä siellä kerrallaan, jotteivät ne kirjoita toistensa päälle. Jatka siinä, joka on auki.

## When the application cannot start: its data cannot be made or read.

core-start-failed-title = Glaukopista ei voitu käynnistää
# What went wrong is given after the colon, as "creating /home/…/library: Permission denied".
core-start-failed = Glaukopista ei voitu käynnistää. Vika: { $error }
# Said after core-start-failed, where the log of the run could be written.
core-start-failed-log = Lisää tapahtuneesta on ajon lokissa, { $log }

## When something goes wrong inside Glaukopis itself.

# What the program said of itself is given after the colon, in English.
core-worker-panicked = Glaukopiin sisällä tapahtui virhe, ja tekeillä ollut jätettiin kesken: { $message }. Ajon lokissa on lisää.

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

core-data-cannot-open-title = Kansiota ei voitu avata
core-data-cannot-open = Glaukopis säilyttää kaiken kansiossa { $path }, jota ei voitu avata: { $error }
core-data-usual = Käytä tavallista kansiota
core-data-quit = Lopeta
core-data-move-failed = Kaikki jää kansioon { $from }: sitä ei voitu siirtää kansioon { $to }. { $error }
# A file of the data folder that is not whole where it was copied to.
core-data-not-copied = { $path } ei kopioitunut kokonaan.
core-data-inside = { $to } on kansion { $from } sisällä, tai { $from } sen sisällä.

# Said in place of the window where the data folder was written by a later version than this one. Glaukopis then ends, with nothing changed.
core-data-later = Tietokansion on kirjoittanut Glaukopiin myöhempi versio. Avaa se päivittämällä Glaukopis.
