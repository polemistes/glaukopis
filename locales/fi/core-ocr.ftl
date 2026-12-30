# What the core says of text read from PDFs and pictures, in English.
# See locales/README.md.

## What a file is.

ocr-kind-pdf = PDF
ocr-numbers-of-lines = Rivit
ocr-numbers-of-pages = Sivut
ocr-no-headings = Otsikoita ei löytynyt: elementteinä ovat sivut.
ocr-kind-picture = Kuva

## When text cannot be read.

ocr-stopped = Lukeminen keskeytettiin.
ocr-no-language = Tesseractilla ei ole tietoja kielestä ”{ $language }”.
ocr-no-languages = Tesseractilla ei ole minkään kielen tietoja. Tuo jokin kohdassa Asetukset › Ohjelmat tai asenna järjestelmäsi paketinhallinnalla, esimerkiksi tesseract-data-eng Archissa.
ocr-not-pdf = ”{ $file }” ei ole PDF.
ocr-no-pages = Tiedostossa ”{ $file }” ei ole sivuja.
ocr-locked = ”{ $file }” on lukittu salasanalla, eikä sen sivuja voi piirtää.
ocr-unreadable = Tiedostoa ”{ $file }” ei voitu lukea PDF:nä. Se voi olla vioittunut.
ocr-page-not-drawn = Sivua { $page } ei voitu piirtää.
ocr-no-such-page = PDF:ssä ei ole sivua { $page }: sivuja on { $pages }.
ocr-reading-gone = Luettua ei enää säilytetä: lue tiedosto uudelleen.
ocr-picture-unreadable = Kuvaa ei voitu lukea: { $message }
ocr-not-made = Tesseract ei tehnyt kohdetta { $path }.
ocr-not-made-said = Tesseract ei tehnyt kohdetta { $path }. Se sanoi: { $message }
ocr-drawing = Piirroksessa (SVG) ei ole kuvaa, josta lukea tekstiä.
ocr-child-time = Tiedoston ”{ $file }” lukeminen kesti sallittua kauemmin, ja se keskeytettiin. Tiedosto voi olla vioittunut tai tehty tavalla, jota ei voi lukea.
ocr-child-memory = Tiedoston ”{ $file }” lukeminen vei sallittua enemmän muistia, ja se keskeytettiin. Tiedosto voi olla vioittunut tai tehty tavalla, jota ei voi lukea.
ocr-child-failed = Tiedostoa ”{ $file }” ei voitu lukea: { $message }
ocr-child-not-started = Tiedostoa ”{ $file }” ei voitu lukea, koska lukevaa prosessia ei voitu käynnistää: { $message }

## Making a PDF searchable.

ocr-searchable-locked = PDF on lukittu, eikä sitä voi tehdä haettavaksi. Sen tekstin voi silti tuoda asiakirjaan elementteinä.
ocr-searchable-unreadable = PDF:ää ei voitu tehdä haettavaksi: { $message }
ocr-not-whole = tehty ei ollut takaisin luettuna ehjä, eikä sitä säilytetty.

## What the one who reads a PDF should know, before the elements are made.

ocr-remark-failed = Sivua { $page } ei voitu lukea: { $message }
ocr-remark-more-failed = { $count ->
    [one] Lisäksi yhtä sivua ei voitu lukea.
   *[other] Lisäksi { $count } sivua ei voitu lukea.
}
ocr-remark-empty = Tekstiä ei löytynyt.
ocr-remark-poorly = { $count ->
    [one] Yksi sivu luettiin huonosti: { $pages }. Toinen kieli, fraktuuramalli goottilaisille kirjaimille tai toinen asettelu voi lukea sen paremmin; kokeile ennen kuin luet sen uudelleen.
   *[other] { $count } sivua luettiin huonosti: { $pages }. Toinen kieli, fraktuuramalli goottilaisille kirjaimille tai toinen asettelu voi lukea ne paremmin; kokeile yhdellä sivulla ennen kuin luet ne kaikki uudelleen.
}

## What a reading of a PDF came to (ADR 0044).

ocr-remark-counts = { $read ->
    [0] Tesseract ei lukenut yhtään sivua
    [one] Tesseract luki yhden sivun
   *[other] Tesseract luki { $read } sivua
}, { $taken ->
    [0] PDF:n omasta tekstistä ei otettu yhtään
    [one] PDF:n omasta tekstistä otettiin yksi
   *[other] PDF:n omasta tekstistä otettiin { $taken }
}, { $failed ->
    [0] yhtään ei jäänyt lukematta.
    [one] yhtä ei voitu lukea.
   *[other] { $failed } ei voitu lukea.
}
# Stands in the element in the place of a page that could not be read.
ocr-page-failed-line = [Tätä sivua ei voitu lukea: { $message }]
ocr-why-no-tesseract = Tesseractia, joka lukee tekstin kuvista, ei ole asennettu.

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Under pages read poorly, where the language read was once set in Gothic type, and neither Norwegian nor Danish was read.
ocr-remark-fraktur = Goottilaisin kirjaimin painetut kirjat, jollaisia monet norjalaiset, tanskalaiset, ruotsalaiset ja saksalaiset kirjat olivat ennen noin vuotta 1900, luetaan mallilla Fraktuura (goottilaiset kirjaimet), saksa, valittuna ensimmäiseksi tai ainoaksi, kielestä riippumatta. Se ei tunne kirjaimia æ, ø ja å, vaan lukee ne kirjaimina e, o ja a.
# The same, where Norwegian or Danish was read: the Fraktur model of Glaukopis's server that knows æ, ø and å.
ocr-remark-fraktur-dan = Goottilaisin kirjaimin painetut norjalaiset ja tanskalaiset kirjat, jollaisia monet olivat ennen noin vuotta 1900, luetaan mallilla Fraktuura (goottilaiset kirjaimet), norja ja tanska, joka tuodaan Glaukopiin palvelimelta ja valitaan ensimmäiseksi tai ainoaksi, muista kielistä riippumatta: se tuntee kirjaimet æ, ø ja å, joita saksalainen ei tunne.

# Making a PDF of a stack: none of its images or texts could be made a page.
ocr-book-no-pages = Mistään ei voitu tehdä sivua.
