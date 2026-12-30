# What the core says of references brought in from elsewhere, in English.
# See locales/README.md.

## Where the references came from, as the list of them says: "3 references in pasted text".

core-import-pasted = liitetty teksti
core-import-files = { $count ->
    [one] { $count } tiedosto
   *[other] { $count } tiedostoa
}

## Files of BibTeX and BibLaTeX.

core-import-file-not-found = Tiedostoa ”{ $name }” ei löytynyt.
core-import-empty-entry = Rivi { $line }: merkintä ”{ $key }” on tyhjä ja jätettiin pois.
# Where in a file a reference that has no key was found.
core-import-origin-line = rivi { $line }
core-import-origin-key-line = { $key }, rivi { $line }

## What went wrong as the references were taken in, each after the reference
## it concerns: Nagy 1979 “The Best of the Achaeans”.

core-import-title = ”{ $title }”
core-import-merge-gone = { $reference }: merkintää, johon se piti yhdistää, ei enää ole

## PDF files.

core-import-not-a-pdf = { $name } ei ole PDF.
# The service is a name: Crossref, DataCite.
core-import-details-from = Tietojen lähde: { $service }.
core-import-number-unknown = Tiedostosta löytyi numero, mutta tietokannat eivät tunne sitä; tiedot ovat tiedostosta itsestään ja ne on syytä tarkistaa.
core-import-databases-failed = Tietokannoista ei voitu kysyä ({ $error }); tiedot ovat tiedostosta itsestään ja ne on syytä tarkistaa.

## Zotero.

core-import-zotero-my-library = Oma kirjasto
core-import-zotero-group = Ryhmä { $id }
core-import-zotero-the-library = kirjasto { $id } Zoterossa
core-import-zotero-own-library = käyttäjän oma kirjasto Zoterossa
core-import-zotero-the-collection = kokoelma { $key } Zoterossa
core-import-zotero-unknown-base = Tiedostoa ”{ $name }” ei löytynyt. Zotero linkittää siihen itse valitusta kansiosta, jota ei täällä tunneta.
core-import-zotero-empty-item = Zoteron kohde { $key } on tyhjä ja jätettiin pois.
core-import-zotero-alone = { $count ->
    [one] { $count } tiedosto tai muistiinpano ei kuulu Zoterossa mihinkään lähteeseen, ja se jätettiin pois.
   *[other] { $count } tiedostoa ja muistiinpanoa ei kuulu Zoterossa mihinkään lähteeseen, ja ne jätettiin pois.
}
# The role is Zotero's own name for it: "recipient", "reviewed author".
core-import-zotero-not-a-field = Zoterossa henkilön { $name } rooli on { $role }, jolle BibLaTeXissa ei ole kenttää. Nimi jätettiin pois.
core-import-zotero-collaborator = Zoterossa henkilön { $name } rooli on { $role }, jolle BibLaTeXissa ei ole kenttää. Nimi pantiin muiden tekijöiden joukkoon, eikä roolia säilytetä.
core-import-zotero-collaborator-unnamed = Zoterossa henkilöllä { $name } on rooli, jolle se ei anna nimeä, eikä BibLaTeXissa ole sille kenttää. Nimi pantiin muiden tekijöiden joukkoon.
core-import-zotero-left-out = Zoteron kentällä ”{ $field }” ei ole vastinetta BibLaTeXissa, ja se jätettiin pois: { $value }

## Zotero's database.

core-import-zotero-no-database = Zoteron tietokanta ({ $file }) kansiossa { $path }
core-import-zotero-copying = kopioitaessa kohdetta { $path } tilapäiseen kansioon
core-import-zotero-locked = Zotero pitää kohteen { $path } lukittuna, kun se on käynnissä, joten sitä ei voitu lukea. Sulje Zotero ja tuo uudelleen
core-import-zotero-empty = tiedosto on tyhjä
core-import-zotero-disturbed = Zotero kirjoitti tietokantaansa samalla, kun sitä luettiin. Jos jotain puuttuu, sulje Zotero ja tuo uudelleen.
core-import-zotero-backup-read = Zoteron tietokantaa ei voitu lukea ({ $error }). Sen sijaan luettiin varmuuskopio { $backup }: siitä puuttuu se, mitä Zoterossa on muutettu varmuuskopion tekemisen jälkeen.
core-import-zotero-backup-read-locked = Zotero pitää tietokantansa lukittuna, kun se on käynnissä, joten tietokantaa ei voitu lukea. Sen sijaan luettiin varmuuskopio { $backup }: siitä puuttuu se, mitä Zoterossa on muutettu varmuuskopion tekemisen jälkeen. Jos haluat lukea itse tietokannan, sulje Zotero ja tuo uudelleen.
core-import-zotero-not-a-database = { $path } ei ole Zoteron tietokanta.
core-import-zotero-unreadable = Zoteron tietokannan muotoa ei voi lukea täällä: { $what }. Jos sen on kirjoittanut vanha Zoteron versio, se päivittyy, kun sen avaa kerran nykyisellä.
core-import-zotero-unreadable-version = Zoteron tietokannan muotoa ei voi lukea täällä (Zoteron tietokannan versio { $version }): { $what }. Jos sen on kirjoittanut vanha Zoteron versio, se päivittyy, kun sen avaa kerran nykyisellä.
core-import-zotero-no-table = taulu ”{ $table }” puuttuu
core-import-zotero-no-column = taulussa ”{ $table }” ei ole saraketta ”{ $column }”
# What is lacking where a table is not there: one of the six below.
core-import-zotero-no-optional = Zoteron tietokannassa ei ole taulua ”{ $table }” täällä tunnetussa muodossa: { $consequence }.
core-import-zotero-no-bin = Zoteron roskakorissa olevia kohteita ei voi erottaa muista
core-import-zotero-no-collections = kokoelmia ei luettu
core-import-zotero-no-attachments = liitetiedostoja ei luettu
core-import-zotero-no-notes = muistiinpanoja ei luettu
core-import-zotero-no-keywords = avainsanoja ei luettu
core-import-zotero-no-group-names = ryhmäkirjastojen nimiä ei tunneta

## PDF files, as they are read for a reference.

core-import-pdf-empty = Tiedosto ”{ $name }” on tyhjä.
core-import-pdf-not-a-pdf = Tiedosto ”{ $name }” ei ole PDF.
core-import-pdf-not-started = Tiedostoa ”{ $name }” ei voitu lukea, koska lukevaa prosessia ei voitu käynnistää: { $message }
core-import-pdf-unreadable = Tiedostoa ei voitu lukea: se on vioittunut, suojattu salasanalla tai liian suuri.
core-import-pdf-scan = Tiedostossa ei ole tekstikerrosta: se on skannattu.
core-import-pdf-from-file = Tiedot ovat tiedostosta itsestään, eivät luettelosta, ja ne on syytä tarkistaa.
core-import-pdf-from-metadata = Tiedostosta ei löytynyt DOI- eikä ISBN-tunnusta; tiedot ovat tiedoston omista metatiedoista ja ne on syytä tarkistaa.
core-import-pdf-unknown = Tiedostosta ei löytynyt DOI- eikä ISBN-tunnusta, eivätkä sen metatiedot kerro, mikä se on: tiedot on täytettävä itse.

## Tables, from files of text and of sheets.

core-import-table-too-large = Tiedoston koko on { $size } Mt. Taulukko luetaan enintään { $most } Mt:n tiedostosta.
core-import-table-kinds = Taulukoita luetaan CSV-tiedostoista ja muista teksteistä, joissa arvot on erotettu pilkuilla, puolipisteillä tai sarkaimilla, sekä LibreOfficen (.ods) ja Excelin (.xlsx, .xls) laskentataulukoista.
core-import-table-empty = Tiedostossa ei ole mitään.
# The rows are a number, or where the counting was given up, the message below.
core-import-table-rows = Taulukossa on { $rows } riviä. Tekstin taulukossa niitä voi olla enintään { $most }: se ei ole laskentataulukko.
core-import-table-columns = Taulukossa on { $columns } saraketta. Tekstin taulukossa niitä voi olla enintään { $most }: se ei ole laskentataulukko.
core-import-table-more-than = yli { $count }

## Files brought in, to become documents.

core-import-document-stopped = Lukeminen keskeytettiin.
core-import-pdfs-stopped = Tiedostojen selvittäminen keskeytettiin. Mitään ei lisätty.
core-import-document-kind = ”{ $file }” on tyyppiä, jota ei voi tuoda. Tuoda voi seuraavat: Word (DOCX), OpenDocument (ODT), Markdown, HTML, LaTeX, RTF, EPUB, Org, reStructuredText, Typst ja pelkkä teksti.
core-import-document-too-large = ”{ $file }” on yli 50 Mt, enemmän kuin voi tuoda.
core-import-document-too-deep = ”{ $file }” on liian syvään sisäkkäinen tuotavaksi: sen osat ovat toistensa sisällä syvemmällä kuin voidaan lukea, satoja tasoja. Verkkosivustolta tallennetun sivun voi tallentaa uudelleen pelkkänä HTML:nä, tai sen tekstin voi kopioida uuteen asiakirjaan.
# The kind is the kind of file: Word (DOCX), plain text.
core-import-document-unreadable = Tiedostoa ”{ $file }” ei voitu lukea (tyyppi: { $kind }). Se voi olla vioittunut tai muuta tyyppiä kuin sen nimi sanoo. Sen lukeva Pandoc sanoi: { $message }
core-import-document-pandoc-unreadable = sitä, mitä Pandoc teki tiedostosta ”{ $file }”, ei voitu lukea: { $error }
# The title of a document made of a file that has none, nor a name.
core-import-document-untitled = Nimetön
core-import-document-plain-text = pelkkä teksti
core-import-document-notebook = Jupyter-muistikirja

## What the one who brings a file in should know of it.

core-import-document-found = { $count ->
    [one] { $made ->
        [all] Löytyi { $count } viitteidenhallintaohjelman tekemä lähdeviite, jota ei ole vielä sidottu lähteisiisi. Se on tekstinä niin kuin se kirjoitettiin, ja sen voi käydä läpi, kun tiedosto on tuotu, ja myöhemminkin.
       *[none] Löytyi { $count } lähdeviite, jota ei ole vielä sidottu lähteisiisi. Se on tekstinä niin kuin se kirjoitettiin, ja sen voi käydä läpi, kun tiedosto on tuotu, ja myöhemminkin.
    }
   *[other] { $made ->
        [all] Löytyi { $count } lähdeviitettä, joita ei ole vielä sidottu lähteisiisi, kaikki viitteidenhallintaohjelman tekemiä. Ne ovat tekstinä niin kuin ne kirjoitettiin, ja ne voi käydä läpi, kun tiedosto on tuotu, ja myöhemminkin.
        [some] Löytyi { $count } lähdeviitettä, joita ei ole vielä sidottu lähteisiisi; niistä viitteidenhallintaohjelman tekemiä on { $some }. Ne ovat tekstinä niin kuin ne kirjoitettiin, ja ne voi käydä läpi, kun tiedosto on tuotu, ja myöhemminkin.
       *[none] Löytyi { $count } lähdeviitettä, joita ei ole vielä sidottu lähteisiisi. Ne ovat tekstinä niin kuin ne kirjoitettiin, ja ne voi käydä läpi, kun tiedosto on tuotu, ja myöhemminkin.
    }
}
core-import-document-endnote = { $count ->
    [one] { $count } EndNoten tekemä lähdeviite tuodaan näkyvänä tekstinään, eikä se ole irrallisten lähdeviitteiden joukossa: EndNoten tietoja teoksista ei voitu lukea.
   *[other] { $count } EndNoten tekemää lähdeviitettä tuodaan näkyvänä tekstinään, eivätkä ne ole irrallisten lähdeviitteiden joukossa: EndNoten tietoja teoksista ei voitu lukea.
}
core-import-document-bookmarks = { $count ->
    [one] Tiedostossa on { $count } lähdeviite kirjanmerkissä, eikä voitu lukea, mihin se viittaa: se on tekstiä sellaisenaan. Zotero säilyttää ne toisin, jos sen asiakirja-asetuksissa niin sanotaan.
   *[other] Tiedostossa on { $count } lähdeviitettä kirjanmerkeissä, eikä voitu lukea, mihin ne viittaavat: ne ovat tekstiä sellaisenaan. Zotero säilyttää ne toisin, jos sen asiakirja-asetuksissa niin sanotaan.
}
core-import-document-bibliography = Tiedostossa on lähdeluettelo otsikon ”{ $heading }” alla. Se tuodaan tekstinä niin kuin muukin. Glaukopis tekee oman lähdeluettelonsa siitä, mihin viitataan.
core-import-document-bibliography-made = Tiedostossa on viitteidenhallintaohjelman tekemä lähdeluettelo. Se tuodaan tekstinä niin kuin muukin. Glaukopis tekee oman lähdeluettelonsa siitä, mihin viitataan.
core-import-document-tracked = Tiedostossa on jäljitettyjä muutoksia. Teksti tuodaan sellaisena kuin se on, kun ne kaikki on hyväksytty.
core-import-document-comments = Tiedostossa on marginaalikommentteja, jotka jätetään pois.
core-import-document-heading-notes = { $count ->
    [one] Yksi otsikossa ollut viite on otsikon alla olevan tekstin alussa: otsikossa ei voi olla viitettä.
   *[other] { $count } otsikoissa ollutta viitettä on otsikon alla olevan tekstin alussa: otsikossa ei voi olla viitettä.
}
core-import-document-headings = { $count ->
    [one] { $count } lainauksessa, luettelossa tai taulukossa oleva otsikko tuodaan lihavoituna kappaleena.
   *[other] { $count } lainauksissa, luetteloissa tai taulukoissa olevaa otsikkoa tuodaan lihavoituina kappaleina.
}
core-import-document-rules = { $count ->
    [one] { $count } vaakaviiva jätetään pois.
   *[other] { $count } vaakaviivaa jätetään pois.
}
core-import-document-raw = { $count ->
    [one] { $count } raa’an HTML:n tai TeXin pätkä jätetään pois.
   *[other] { $count } raa’an HTML:n tai TeXin pätkää jätetään pois.
}
core-import-document-pictures-wanting = { $count ->
    [one] Tiedostossa on { $count } kuva, joka ei ole luetussa tekstissä, ja se jätetään pois. Se voi olla sivujen ylä- tai alatunnisteessa tai piirroksessa.
   *[other] Tiedostossa on { $count } kuvaa, jotka eivät ole luetussa tekstissä, ja ne jätetään pois. Ne voivat olla sivujen ylä- tai alatunnisteessa tai piirroksessa.
}

## A picture of a file brought in that is left out, and why.

core-import-document-picture-left-out = Kuva ”{ $name }” jätetään pois: { $why }.
core-import-document-picture-kind = se on tyyppiä, jota ei lueta ({ $kind })
core-import-document-picture-not-read = se ei ole kuva, jonka tyyppi luetaan
core-import-document-picture-unreadable = sitä ei voitu lukea
core-import-document-picture-network = se on verkossa, eikä sieltä haeta mitään
core-import-document-picture-not-taken-out = sitä ei voitu ottaa tiedostosta
core-import-document-picture-outside = se ei ole tiedostossa vaan muualla tällä tietokoneella, eikä sitä oteta sieltä
core-import-document-picture-outside-folder = se on tuodun tiedoston kansion ulkopuolella, ja tuotu tiedosto ottaa mukaan vain omassa kansiossaan ja sen alla olevat tiedostot
core-import-document-picture-not-found = sitä ei löytynyt sieltä, missä se tuodun tiedoston mukaan on
core-import-document-picture-too-large = se on yli 50 Mt
core-import-document-picture-file-unreadable = tiedostoa ei voitu lukea

## What a file brought in takes in from other files (LaTeX's \input, the includes
## of reStructuredText, Org, AsciiDoc and Typst), and what was left out.
## $name is the file as the file brought in names it.

core-import-document-include-outside = Mukaan otettava tiedosto ”{ $name }” on tuodun tiedoston kansion ulkopuolella, ja se jätettiin pois: tuotu tiedosto lukee vain omassa kansiossaan ja sen alla olevat tiedostot.
core-import-document-include-not-found = Mukaan otettavaa tiedostoa ”{ $name }” ei löytynyt tuodun tiedoston kansiosta, ja se jätettiin pois.
core-import-document-include-network = Mukaan otettava ”{ $name }” on verkossa, eikä sieltä haeta mitään: se jätettiin pois.
core-import-document-include-unreadable = Mukaan otettavaa tiedostoa ”{ $name }” ei voitu lukea tekstinä (UTF-8), ja se jätettiin pois.
core-import-document-include-circle = Tiedosto ”{ $name }” ottaa itsensä mukaan toisten tiedostojen kautta; se luettiin kerran.
core-import-document-include-too-deep = Tiedosto ”{ $name }” jätettiin pois: mukaan otetut tiedostot ottavat mukaan toisia yli { $count } tason syvyydeltä.
core-import-document-include-too-large = Tiedosto ”{ $name }” jätettiin pois: mukaan otettujen tiedostojen kanssa koko olisi yli 50 Mt.
# A Typst module imported as a whole (#import "file.typ" or #import "file.typ" as name).
core-import-document-include-module = Typst-tiedosto ”{ $name }” tuodaan kokonaisena omalla nimellään, mitä ei täällä lueta; se jätettiin pois. Se, mitä siitä tuodaan nimeltä, luetaan.

## A file of text that is neither UTF-8 nor UTF-16, brought in as references, a document or a table.

# $name is the name of the file.
core-import-read-as-western = ”{ $name }” ei ole UTF-8:aa eikä UTF-16:ta, ja se luettiin länsieurooppalaisena (Windows-1252). Muiden aakkostojen kirjaimet ovat voineet muuttua vääriksi: varminta on tallentaa tiedosto UTF-8:na ja tuoda se uudelleen.
