# What the core says of the library of references, in English.
# See locales/README.md.

## The authors of a reference, as the lists show them.

core-library-two-names = { $first } ja { $second }
core-library-three-names = { $first }, { $second } ja { $third }
core-library-et-al = { $first } ym.
# The names of the editors, where a work has editors and no authors.
core-library-edited = { $count ->
    [one] { $names } (toim.)
   *[other] { $names } (toim.)
}

## Reading the library, and a reference as it is typed.

# A fault in the file of the library, and the line it is on.
core-library-line = rivi { $line }: { $message }
core-library-line-sentence = Rivi { $line }: { $message }.
core-library-key-changed = avain ”{ $from }” muutettiin avaimeksi ”{ $to }”
core-library-no-entry = Tässä ei ole merkintää. Merkintä alkaa @-merkillä ja tyypillään, esimerkiksi @book{"{"}avain, …{"}"}.
core-library-many-entries = Tässä on { $count } merkintää; niitä saa olla yksi.

## Changing a reference.

core-library-bad-key = Avainta ”{ $key }” ei voi käyttää viiteavaimena.
core-library-key-letters = Viiteavaimessa saa olla vain kirjaimia, numeroita ja merkkejä - _ : sekä piste. Kokeile avainta ”{ $key }”.
core-library-key-taken = Viiteavain ”{ $key }” on jo käytössä.
core-library-no-type = Lähteellä ei ole julkaisutyyppiä.
core-library-not-a-type = ”{ $kind }” ei ole julkaisutyyppi.
core-library-merge-itself = Merkintää ei voi yhdistää itseensä.

## What was not found, shown after "not found: ".

core-library-the-reference = lähde
core-library-the-stored-file = säilytetty tiedosto { $path }
core-library-the-file = tiedosto { $path }
core-library-file-is-program = ”{ $name }” on ohjelma tai komentosarja. Glaukopis ei käynnistä ohjelmia, eikä sitä avata.
core-library-the-collection = kokoelma
core-library-the-collection-to-put-in = kokoelma, johon se pannaan
core-library-the-collection-to-move-to = kokoelma, johon se siirretään

## Collections.

core-library-collection-needs-name = Kokoelma tarvitsee nimen.
core-library-collection-exists = Täällä on jo kokoelma nimeltä ”{ $name }”.
core-library-collection-in-itself = Kokoelmaa ei voi panna itsensä sisään.

## The files of references.

core-library-not-in-library = ”{ $path }” ei ole polku tiedostojen joukossa
core-library-not-a-file = { $path } ei ole tiedosto

## The files of the library and their folders.

core-library-the-file-of-library = tiedosto
core-library-the-folder = kansio
core-library-needs-name = Nimi tarvitaan.
core-library-name-too-long = Nimi on liian pitkä.
core-library-folder-in-itself = Kansiota ei voi panna itsensä sisään.
# Why a file was not given to the reference chosen for it, when files are gone through.
core-library-assign-file-gone = Yhtä tiedostoa ei annettu lähteelleen: sitä ei enää ole tiedostojesi joukossa.
core-library-assign-reference-gone = Tiedostoa ”{ $name }” ei annettu lähteelleen: sinulla ei enää ole lähdettä.
core-library-assign-stored-gone = Tiedostoa ”{ $name }” ei annettu lähteelleen: tiedosto ei ole enää siellä, missä sitä säilytettiin, { $path }.
# The library file has bytes that are not UTF-8, as an editor that saves in Latin-1 writes them; $aside is the name of the copy kept in the same folder.
core-library-not-utf8 = Kohteessa { $path } on merkkejä, jotka eivät ole UTF-8:aa, niin kuin toisella merkistöllä tallentava ohjelma ne kirjoittaa. Ne luetaan merkkinä � ja kirjoitetaan niin; tiedosto säilytetään entisellään samassa kansiossa nimellä { $aside }.

# One place for files (ADR 0070).
# A file of a kind that has no thumbnail, or one that could not be read for it; the interface shows the kind's icon instead.
core-library-no-small = tämäntyyppistä tiedostoa ei näytetä pienenä
# An image of the old store of pictures whose file was not there when it was taken into the library.
core-library-picture-missing = Kuvaa ”{ $name }” ei otettu tiedostojen joukkoon: sen tiedosto puuttuu.
# An image of the old store of pictures whose file does not hold what its name says.
core-library-picture-not-itself = Kuvaa ”{ $name }” ei otettu tiedostojen joukkoon: sen tiedosto ei ole se kuva, joka se oli.
# Bookmarks in a file (sources in tabs, 2026-10-29).
core-library-too-many-bookmarks = Tiedostossa voi olla enintään { $most } kirjanmerkkiä.
core-library-bookmark-no-place = Kirjanmerkin on oltava jollakin tiedoston sivulla.
