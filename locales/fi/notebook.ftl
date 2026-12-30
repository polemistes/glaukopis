# Snippets, which was the notebook: what is collected outside all documents, each thing a snippet (record 0101).

## What is said of it, and of what arrives

notebook-title = Leikkeet
# Said where what waits to be taken in could not be made documents.
notebook-unreadable = Saapunutta ei voitu lukea
# Said under notebook-unreadable of a text written in the window Quick document, by an earlier version or a later one: no document is made of it, and it is tried again at the next start.
notebook-note-unreadable = Pika-asiakirjassa on jotain, mitä tämä Glaukopiin versio ei osaa lukea. Se säilytetään, eikä siinä muuteta mitään.
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Leikkeet on kirjoittanut Glaukopiin myöhempi versio. Avaa ne päivittämällä Glaukopis.
notebook-redo = Tee uudelleen
notebook-name = Nimi
notebook-write = Kirjoita, tai liitä löytämäsi
# What came from outside has arrived: from the plugin for Firefox, the window a thing is written in by itself, a cut of the screen, a phone.
notebook-arrived = Lisätty Saapuneisiin
notebook-arrived-from = Lisätty Saapuneisiin: { $title }
notebook-arrived-many = { $count ->
    [one] Yksi kohde lisätty Saapuneisiin
   *[other] { $count } kohdetta lisätty Saapuneisiin
}

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Avaa { $name }
notebook-file-not-here = Tiedosto ei ole tällä laitteella

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Joitakin tiedostoja ei voitu ottaa vastaan

# Words selected in a file read in Glaukopis, or a part of a page marked, could not be made a document in the Inbox.
notebook-from-file-not-added = Ei voitu lisätä Saapuneisiin

## Sources

# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° E
notebook-source-west = { $degrees }° W

notebook-source-reference = Lähde
notebook-source-url = Osoite
notebook-source-page-title = Otsikko
notebook-source-place = Paikka
notebook-source-words = Alkuperä
notebook-source-file-name = Nimi
notebook-source-file-changed = Viimeksi muutettu
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Otettu
notebook-source-file-where = Missä
notebook-source-element-project = Asiakirja
notebook-source-element = Elementti
notebook-source-copied = Kopioitu

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Peräisin
notebook-about = Tietoja
# Of a web page: the day it was read.
notebook-source-read = Luettu
# The way a snippet came: one of notebook-way-….
notebook-about-way = Saapumistapa
# Of a snippet imported from another program: the program.
notebook-about-program = Ohjelma
notebook-about-device = Laite
notebook-about-writer = Kerännyt
# Of a thing shared on a phone: the app it came from.
notebook-about-app = Sovellus
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Ikkuna
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
notebook-about-camera = Kamera
# Of an image: its width and height in pixels.
notebook-about-pixels = Koko
# Of a photograph: which way the camera was held.
notebook-about-turned = Käännetty
notebook-about-caption = Kuvateksti
notebook-way-written = Kirjoitettu täällä
notebook-way-pasted = Liitetty
notebook-way-file = Tiedosto
notebook-way-selection = Valinta Firefoxissa
notebook-way-area = Sivun osa Firefoxissa
notebook-way-image = Kuva Firefoxissa
notebook-way-page = Sivu Firefoxissa
notebook-way-window = Pika-asiakirja
notebook-way-shared = Jaettu puhelimessa
notebook-way-camera = Puhelimen kamera
notebook-way-screen = Leikattu näytöltä
notebook-way-read = Luettu tiedostosta
notebook-way-import = Tuotu

## Folders and tags (the folders are the boxes of the code: record 0159)

## The words read in pictures, and what is made of them

# Words read in the images of snippets, kept for finding.
notebook-read-text = Lue teksti
notebook-reading = { $count ->
    [one] Luetaan { $name }…
   *[other] Luetaan { $name } ({ $done } / { $count })…
}
notebook-reading-stop = Keskeytä
notebook-read-done = { $count ->
    [one] Kuvan teksti on luettu
   *[other] { $count } kuvan teksti on luettu
}
notebook-read-failed = Kuvan { $name } tekstiä ei voitu lukea
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = Muunna tekstiksi
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (teksti)
notebook-made-text-none = Näistä kuvista ei luettu yhtään sanaa
notebook-make-pdf = Tee PDF
notebook-making-pdf = { $count ->
    [one] Tehdään PDF: { $name }…
   *[other] Tehdään PDF: { $name } ({ $done } / { $count })…
}
notebook-pdf-made = { $count ->
    [one] Yhden sivun PDF on tehty
   *[other] { $count } sivun PDF on tehty
}
notebook-pdf-without-words = Sen sivujen alla ei ole sanoja: Tesseractia, joka lukee ne, ei ole asennettu.
notebook-pdf-failed-pages = { $count ->
    [one] Yhden sivun sanoja ei voitu lukea.
   *[other] { $count } sivun sanoja ei voitu lukea.
}
notebook-pdf-failed = Kohteesta { $name } ei voitu tehdä PDF:ää

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Poista metatiedot
notebook-without-details-nothing = Ei poistettavia metatietoja
notebook-without-details-failed = Metatietoja ei voitu poistaa

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are documents (notebook-import-done).
notebook-import-title = Tuo muistiinpanoja
notebook-import-folder = Kansio…
notebook-import-file = Tiedosto…
notebook-import-programs = Obsidianin, Joplinin, Notionin, Bearin, Google Keepin tai OneNoten kansio, tai kansio, jossa on Markdownia ja tekstiä; Evernoten (.enex) tai OneNoten (.one) tiedosto, tai yksi Markdown-tiedosto.
notebook-import-choose-folder = Valitse muistiinpanojen kansio
notebook-import-choose-file = Valitse muistiinpanojen tiedosto
notebook-import-filter = Muistiinpanot
notebook-import-kind = { $kind ->
    [obsidian] Obsidianin muistiinpanoja
    [joplin] Joplinin muistiinpanoja
    [notion] Notionin muistiinpanoja
    [bear] Bearin muistiinpanoja
    [evernote] Evernoten muistiinpanoja
    [keep] Google Keepin muistiinpanoja
    [onenote] OneNoten muistiinpanoja
   *[markdown] Markdown- ja tekstitiedostoja
}
notebook-import-count = { $count ->
    [one] Yksi muistiinpano
   *[other] { $count } muistiinpanoa
}
notebook-import-files = { $count ->
    [0] ei kuvia eikä tiedostoja
    [one] yksi kuva tai tiedosto
   *[other] { $count } kuvaa ja tiedostoa
}
notebook-import-none = Täältä ei löytynyt muistiinpanoja.
notebook-import-to-know = Huomautukset
notebook-import-unread = Tätä ei voitu lukea muistiinpanoina.
notebook-import-do = Tuo
notebook-import-reading = Luetaan { $done } / { $count }: { $name }
# While a document is made of each note that was read.
notebook-import-making = Tehdään asiakirjoja…
notebook-import-stop = Keskeytä
notebook-import-done = { $count ->
    [one] Yksi asiakirja tuotu kansioon { $folder }
   *[other] { $count } asiakirjaa tuotu kansioon { $folder }
}
notebook-import-nothing = Mitään tuotavaa ei löytynyt
notebook-import-problems = { $count ->
    [one] Yhtä kohdetta ei voitu lukea: { $first }
   *[other] { $count } kohdetta ei voitu lukea: { $first }
}

## The files of what was taken in, put among the library's

notebook-pane-picture-not-moved = Kohdetta { $name } ei voitu panna tiedostojen joukkoon

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

# The title of the window.
notebook-note-window-title = Pika-asiakirja
notebook-note-window-placeholder = Kirjoita pika-asiakirja
notebook-note-window-send = Saapuneisiin
notebook-note-window-add-file = Lisää tiedosto…
# A button in the row of the window: takes away everything written in it, so that it is empty. Undo brings it back.
notebook-note-window-clear = Tyhjennä
notebook-note-window-not-sent = Sitä ei voitu panna Saapuneisiin
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = Lähetetty Saapuneisiin

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] Pantu Tiedostoihin
   *[other] { $count } tiedostoa pantu Tiedostoihin
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = Kohdetta { $name } ei voitu panna Tiedostoihin

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Kirjoittaja
# When the page was published, as the page wrote it.
notebook-about-published = Julkaistu
# The name of the website.
notebook-about-site = Sivusto
notebook-about-language = Kieli
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Sanojen osoite
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Kuvan osoite

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-inbox = Sivut Saapuneisiin…
notebook-pages-title = Tiedoston ”{ $name }” sivut Saapuneisiin
# Under the title of the dialog.
notebook-pages-beside = Tehdään asiakirja, jossa on elementti kullekin sivulle.
notebook-pages-range = Sivut
notebook-pages-counting = Lasketaan sivuja…
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [one] Kaikki, yksi sivu
   *[other] Kaikki { $count } sivua
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = Alkaen
notebook-pages-to = päättyen
notebook-pages-resolution = Tarkkuus (dpi)
# Under the resolution.
notebook-pages-scans = Skannatut sivut säilyttävät alkuperäisen kuvansa.
notebook-pages-go = Tee asiakirja
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Tehdään kuvia tiedoston ”{ $name }” sivuista…
notebook-pages-progress = Tehdään kuvia tiedoston ”{ $name }” sivuista, sivu { $done } / { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Sivu { $number }
# The message when the document is made.
notebook-pages-made = { $count ->
    [one] Yhden sivun asiakirja on tehty
   *[other] { $count } sivun asiakirja on tehty
}
notebook-pages-left-out = { $count ->
    [one] Yhtä sivua ei voitu piirtää.
   *[other] { $count } sivua ei voitu piirtää.
}
notebook-pages-failed = Tiedoston ”{ $name }” sivuista ei voitu tehdä asiakirjaa

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Muokkaa
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = Kuva on muokattu

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = Kuva on jaettu kahtia

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = Jaa sivut…
notebook-split-pages-title = Jaa sivut: ”{ $name }”
notebook-split-pages-title-selected = Jaa valittujen kuvien sivut
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = valitut kuvat
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = { $split } / { $count } jaetaan
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] Yksi epävarma
   *[other] { $count } epävarmaa
}
notebook-split-pages-not-sure = Taitteen paikka on epävarma
notebook-split-pages-alike = Sama paikka kaikille
notebook-split-pages-order = Sivujen järjestys
notebook-split-pages-left-first = Vasen sivu ensin
notebook-split-pages-right-first = Oikea sivu ensin
notebook-split-pages-cut-away = Leikataan pois
notebook-split-pages-cut-none = Ei mitään
notebook-split-pages-cut-little = Vähän
notebook-split-pages-cut-more = Enemmän
notebook-split-pages-go = Jaa
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Jaa tämä kuva
notebook-split-pages-large = Näytä suurena
notebook-split-pages-back = Takaisin kaikkiin kuviin
notebook-split-pages-previous = Edellinen kuva
notebook-split-pages-next = Seuraava kuva
notebook-split-pages-images = Kuvat
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = Etsitään taitteita: ”{ $name }”, kuva { $done } / { $count }
notebook-split-working = Jaetaan sivuja: ”{ $name }”, kuva { $done } / { $count }
notebook-split-failed = Sivuja ei voitu jakaa: ”{ $name }”
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (sivut)
notebook-split-pages-stack = Sivut
notebook-split-left-whole = { $count ->
    [one] Yhtä kuvaa ei voitu jakaa, ja se on siinä kokonaisena.
   *[other] { $count } kuvaa ei voitu jakaa, ja ne ovat siinä kokonaisina.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Suorista kukin sivu

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = Muokataan kuvia: ”{ $name }”, kuva { $done } / { $count }
notebook-edit-all-failed = Kuvia ei voitu muokata: ”{ $name }”
notebook-edit-all-done = { $count ->
    [one] Yksi kuva on muokattu
   *[other] { $count } kuvaa on muokattu
}
notebook-edit-all-left = { $count ->
    [one] Yhtä kuvaa ei voitu muokata, ja se on ennallaan.
   *[other] { $count } kuvaa ei voitu muokata, ja ne ovat ennallaan.
}

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = Leikkeistä tulee Saapuneet
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [one] Ulkoa tuleva on nyt asiakirja kansiossa Saapuneet. Leikkeiden ainoasta kohteesta tehdään sinne asiakirja.
   *[other] Ulkoa tuleva on nyt asiakirja kansiossa Saapuneet. Leikkeiden { $count } leikkeestä ja pinosta tehdään sinne asiakirjoja: leikkeestä asiakirja, pinosta asiakirja, jonka elementteinä ovat sen leikkeet.
}
notebook-converting-not-kept = Niiden tunnisteet, alkutekstit, leikkeiden väliset yhteydet ja paikat pinnalla eivät säily. Jokainen teksti, kuva ja lähdetieto säilyy.
notebook-converting-looking = Luetaan leikkeitä
notebook-converting-waiting = Odotetaan muita tietokoneitasi, jottei mitään muunneta kahdesti
notebook-converting-go-on = Muunna odottamatta
notebook-converting-going = Muunnetaan leikkeitä: { $done } / { $count }
# Said after the converting, over a list of the names of the snippets and stacks that could not be made documents.
notebook-converting-failed-title = { $count ->
    [one] Yhtä Leikkeiden kohdetta ei voitu muuntaa
   *[other] { $count } Leikkeiden kohdetta ei voitu muuntaa
}
notebook-converting-failed-message = Leikkeet pysyvät tällä tietokoneella ennallaan.
