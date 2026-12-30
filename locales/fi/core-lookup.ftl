# What the core says of looking references up in the databases of others,
# in English. See locales/README.md.

## What was typed to be looked up.

core-lookup-not-a-doi = ”{ $doi }” ei ole DOI.
core-lookup-not-arxiv = ”{ $id }” ei ole arXivin tunniste.
core-lookup-not-pubmed = ”{ $id }” ei ole PubMedin numero.
core-lookup-isbn-length = ”{ $isbn }” ei ole ISBN: ISBN:ssä on 10 tai 13 numeroa, ja tässä niitä on { $count }.
core-lookup-isbn-check = ”{ $isbn }” ei ole ISBN: sen viimeinen numero lasketaan muista, eikä se täsmää niihin. Onko jokin numero näppäilty väärin?
core-lookup-not-isbn = ”{ $isbn }” ei ole ISBN.
core-lookup-address = Osoitteella voi hakea, kun siinä on DOI, arXivin tunniste tai PubMedin numero. Tässä ei ole: hae sen sijaan nimekkeellä.
core-lookup-nothing = Etsittävää ei ole.

## The services, and what they ask to have said of them.

core-lookup-sikt = Norjan tieteelliset kirjastot (Sikt)
core-lookup-thanks-arxiv = Kiitos arXiville sen avoimen yhteentoimivuuden käytöstä.
core-lookup-thanks-sikt = Sisältää tietueita Siktin kirjastoluettelosta, joka on saatavilla Norjan avoimen julkisen datan lisenssillä (NLOD).
# Crossref asked a second time, for the book a chapter is in.
core-lookup-crossref-for-book = Crossref, kirjasta

## A service that did not answer as it should.

# Several services that could not be reached, in what says so: “doi.org, Crossref and DataCite could not be reached.” $others is one or more, with commas between them.
core-lookup-and = { $others } ja { $last }
core-lookup-unreadable = { $service } vastasi jotain, mitä ei voitu lukea
core-lookup-not-preprints = { $service } vastasi jotain, mikä ei ole luettelo preprinteistä
core-lookup-not-articles = { $service } vastasi jotain, mikä ei ole luettelo artikkeleista
core-lookup-could-not-answer = { $service } ei voinut vastata kysymykseen: { $said }
core-lookup-catalogue-could-not-answer = luettelo ei voinut vastata kysymykseen: { $said }
core-lookup-no-reason = syytä ei kerrottu
core-lookup-catalogue-unreadable = vastausta ei voitu lukea
core-lookup-not-a-catalogue = vastaus ei ollut kirjastoluettelon
core-lookup-pubmed-book = { $service } tuntee tämän kirjana tai kirjan osana, eikä sitä voi vielä lukea sieltä
core-lookup-wrong-form = { $host } ei anna tietuetta pyydetyssä muodossa
core-lookup-not-a-record = { $service }: vastaus ei ollut tietue, jonka voisi lukea.

## What one who takes a record should know of it.

core-lookup-arxiv-published-doi = Tämä preprint on sittemmin julkaistu. Annettu DOI on julkaistun version: jos haluat viitata siihen, hae { $doi }.
core-lookup-arxiv-published = Tämä preprint on sittemmin julkaistu: { $journal }.
core-lookup-arxiv-year-only = Tässä on vain vuosi. Haku arXiv:{ $id } antaa päivän, jona preprint lähetettiin.
core-lookup-crossref-in-book = Haku sanoilla ei anna kirjan toimittajia eikä ISBN:ää. Haku DOI:lla antaa.
core-lookup-book-unreadable = Crossrefin tietoja kirjasta ei voitu lukea: sen toimittajat voivat puuttua.
core-lookup-book-not-fetched = Crossrefin tietoja kirjasta ei voitu hakea: sen toimittajat voivat puuttua.
core-lookup-chapter-author = Crossref ei nimeä luvulle kirjoittajaa. Sen kirjoittajaksi on merkitty kirjan kirjoittaja.
core-lookup-chapter-not-found = Lukua ei löytynyt kirjan osien joukosta Crossrefin tiedoista: sen sivuja ja kirjoittajia ei ole otettu sieltä.
core-lookup-group-name = ”{ $name }” oli annettu henkilön nimenä, ”{ $family }, { $given }”, ja se on otettu ryhmän nimenä.
core-lookup-kind-none = Tietueella ei ole julkaisutyyppiä. Se on merkitty tyypiksi ”misc”: valitse oikea tyyppi.
core-lookup-kind = Tietueen julkaisutyyppi on ”{ $kind }”. Se on merkitty tyypiksi ”misc”: valitse oikea tyyppi.
core-lookup-publisher-capitals = Kustantaja oli suuraakkosin, ”{ $publisher }”, ja se on kirjoitettu ”{ $mended }”.
core-lookup-no-creators = Tietue ei nimeä kirjoittajaa eikä toimittajaa.
core-lookup-title-capitals = Nimeke oli suuraakkosin, ja se on muutettu pienaakkosiksi: tarkista, että nimillä on isot alkukirjaimensa.
core-lookup-name-capitals = Nimi ”{ $family }” oli suuraakkosin, ja se on kirjoitettu ”{ $mended }”.
core-lookup-pubmed-translated = PubMed kääntää nimekkeen englanniksi ”{ $title }”.
core-lookup-pubmed-translation = Nimeke on PubMedin englanninnos. Artikkelin omankielistä nimekettä ei ole annettu.
core-lookup-parallel-title = Tietue antaa nimekkeen myös toisella kielellä, mutta sitä ei ole merkitty: ”{ $title }”.
core-lookup-original-script = Nimeke on merkitty niin kuin luettelo kirjoittaa sen latinalaisin kirjaimin. Omalla kirjoitusjärjestelmällään se on ”{ $title }”.
core-lookup-unplaced-name = Tietue mainitsee nimen { $name } kertomatta, missä roolissa. Nimeä ei ole merkitty.
core-lookup-thesis = Kirja on myös opinnäytetyö: { $said }.
core-lookup-ebook = E-kirjan tietue: paikka, kustantaja ja vuosi ovat sähköisen laitoksen.
core-lookup-sound = Äänite.
core-lookup-audio-book = Äänikirjan tietue.
core-lookup-not-text = Tietue ei ole tekstistä. Se on merkitty niin kuin voitiin: valitse oikea tyyppi.
core-lookup-other-form = Haettu ISBN on kirjan toisen muodon. Tämän tietueen kuvaaman ISBN on { $isbn }.
core-lookup-other-isbn = Tietueessa ei ole haettua ISBN:ää. Sen kuvaaman ISBN on { $isbn }.
# Where the record has no ISBN of its own: "The ISBN of what it describes is none."
core-lookup-isbn-none = tyhjä
core-lookup-another-edition = Toinen painos, jolla on sama ISBN ({ $which }).
# Which edition, in the brackets of the message above.
core-lookup-edition-year = painos { $edition }, { $year }
core-lookup-without-year = ilman vuotta
