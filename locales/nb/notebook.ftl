# Snippets, which was the notebook: what is collected outside all documents, each thing a snippet (record 0101).

## What is said of it, and of what arrives

notebook-title = Snutter
# Said where what waits to be taken in could not be made documents.
notebook-unreadable = Det som kom inn, kunne ikke leses
# Said under notebook-unreadable of a text written in the window Quick document, by an earlier version or a later one: no document is made of it, and it is tried again at the next start.
notebook-note-unreadable = Et hurtigdokument inneholder noe som denne versjonen av Glaukopis ikke kan lese. Det tas vare på, og ingenting i det er endret.
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Snuttene er skrevet av en nyere versjon av Glaukopis. Oppdater Glaukopis for å åpne dem.
notebook-redo = Gjør om
notebook-name = Navn
notebook-write = Skriv, eller lim inn det du har funnet
# What came from outside has arrived: from the plugin for Firefox, the window a thing is written in by itself, a cut of the screen, a phone.
notebook-arrived = Lagt i innboksen
notebook-arrived-from = Lagt i innboksen: { $title }
notebook-arrived-many = { $count ->
    [one] Én ting lagt i innboksen
   *[other] { $count } ting lagt i innboksen
}

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Åpne { $name }
notebook-file-not-here = Filen er ikke på denne enheten

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Noen filer kunne ikke tas inn

# Words selected in a file read in Glaukopis, or a part of a page marked, could not be made a document in the Inbox.
notebook-from-file-not-added = Kunne ikke legges i innboksen

## Sources

# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° Ø
notebook-source-west = { $degrees }° V

notebook-source-reference = Referanse
notebook-source-url = Adresse
notebook-source-page-title = Tittel
notebook-source-place = Sted
notebook-source-words = Kilde
notebook-source-file-name = Navn
notebook-source-file-changed = Sist endret
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Tatt
notebook-source-file-where = Hvor
notebook-source-element-project = Dokument
notebook-source-element = Element
notebook-source-copied = Kopiert

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Fra
notebook-about = Om
# Of a web page: the day it was read.
notebook-source-read = Lest
# The way a snippet came: one of notebook-way-….
notebook-about-way = Via
# Of a snippet imported from another program: the program.
notebook-about-program = Program
notebook-about-device = Enhet
notebook-about-writer = Samlet av
# Of a thing shared on a phone: the app it came from.
notebook-about-app = App
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Vindu
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
notebook-about-camera = Kamera
# Of an image: its width and height in pixels.
notebook-about-pixels = Størrelse
# Of a photograph: which way the camera was held.
notebook-about-turned = Snudd
notebook-about-caption = Bildetekst
notebook-way-written = Skrevet her
notebook-way-pasted = Limt inn
notebook-way-file = En fil
notebook-way-selection = Utvalg i Firefox
notebook-way-area = Del av en side i Firefox
notebook-way-image = Bilde i Firefox
notebook-way-page = Side i Firefox
notebook-way-window = Hurtigdokument
notebook-way-shared = Delt på en telefon
notebook-way-camera = Kamera på en telefon
notebook-way-screen = Klippet fra skjermen
notebook-way-read = Lest i en fil
notebook-way-import = Importert

## Folders and tags (the folders are the boxes of the code: record 0159)

## The words read in pictures, and what is made of them

# Words read in the images of snippets, kept for finding.
notebook-read-text = Les teksten
notebook-reading = { $count ->
    [one] Leser { $name } …
   *[other] Leser { $name } ({ $done } av { $count }) …
}
notebook-reading-stop = Stopp
notebook-read-done = { $count ->
    [one] Teksten i bildet er lest
   *[other] Teksten i { $count } bilder er lest
}
notebook-read-failed = Teksten i { $name } kunne ikke leses
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = Konverter til tekst
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (tekst)
notebook-made-text-none = Det ble ikke lest noen ord i disse bildene
notebook-make-pdf = Lag en PDF
notebook-making-pdf = { $count ->
    [one] Lager en PDF av { $name } …
   *[other] Lager en PDF av { $name } ({ $done } av { $count }) …
}
notebook-pdf-made = { $count ->
    [one] En PDF på én side er laget
   *[other] En PDF på { $count } sider er laget
}
notebook-pdf-without-words = Den har ingen ord under sidene: Tesseract, som leser dem, er ikke installert.
notebook-pdf-failed-pages = { $count ->
    [one] Ordene på én side kunne ikke leses.
   *[other] Ordene på { $count } sider kunne ikke leses.
}
notebook-pdf-failed = Det kunne ikke lages noen PDF av { $name }

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Fjern metadata
notebook-without-details-nothing = Ingen metadata å fjerne
notebook-without-details-failed = Metadataene kunne ikke fjernes

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are documents (notebook-import-done).
notebook-import-title = Importer notater
notebook-import-folder = En mappe …
notebook-import-file = En fil …
notebook-import-programs = En mappe fra Obsidian, Joplin, Notion, Bear, Google Keep eller OneNote, eller med Markdown og tekst; en fil fra Evernote (.enex) eller OneNote (.one), eller én Markdown-fil.
notebook-import-choose-folder = Velg en mappe med notater
notebook-import-choose-file = Velg en fil med notater
notebook-import-filter = Notater
notebook-import-kind = { $kind ->
    [obsidian] Notater fra Obsidian
    [joplin] Notater fra Joplin
    [notion] Notater fra Notion
    [bear] Notater fra Bear
    [evernote] Notater fra Evernote
    [keep] Notater fra Google Keep
    [onenote] Notater fra OneNote
   *[markdown] Markdown- og tekstfiler
}
notebook-import-count = { $count ->
    [one] Ett notat
   *[other] { $count } notater
}
notebook-import-files = { $count ->
    [0] ingen bilder eller filer
    [one] ett bilde eller én fil
   *[other] { $count } bilder og filer
}
notebook-import-none = Fant ingen notater her.
notebook-import-to-know = Merknader
notebook-import-unread = Dette kunne ikke leses som notater.
notebook-import-do = Importer
notebook-import-reading = Leser { $done } av { $count }: { $name }
# While a document is made of each note that was read.
notebook-import-making = Lager dokumentene …
notebook-import-stop = Stopp
notebook-import-done = { $count ->
    [one] Ett dokument importert til { $folder }
   *[other] { $count } dokumenter importert til { $folder }
}
notebook-import-nothing = Fant ingenting å importere
notebook-import-problems = { $count ->
    [one] Én ting kunne ikke leses: { $first }
   *[other] { $count } ting kunne ikke leses: { $first }
}

## The files of what was taken in, put among the library's

notebook-pane-picture-not-moved = { $name } kunne ikke legges blant filene

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

# The title of the window.
notebook-note-window-title = Hurtigdokument
notebook-note-window-placeholder = Skriv et hurtigdokument
notebook-note-window-send = Til innboksen
notebook-note-window-add-file = Legg til en fil …
# A button in the row of the window: takes away everything written in it, so that it is empty. Undo brings it back.
notebook-note-window-clear = Tøm
notebook-note-window-not-sent = Det kunne ikke legges i innboksen
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = Sendt til innboksen

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] Lagt i Filer
   *[other] { $count } filer lagt i Filer
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = { $name } kunne ikke legges i Filer

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Forfatter
# When the page was published, as the page wrote it.
notebook-about-published = Publisert
# The name of the website.
notebook-about-site = Nettsted
notebook-about-language = Språk
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Adressen til ordene
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Adressen til bildet

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-inbox = Sider til innboksen …
notebook-pages-title = Sidene i «{ $name }» til innboksen
# Under the title of the dialog.
notebook-pages-beside = Det lages et dokument, med et element for hver side.
notebook-pages-range = Sider
notebook-pages-counting = Teller sidene …
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [one] Alle, én side
   *[other] Alle { $count } sidene
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = Fra
notebook-pages-to = til
notebook-pages-resolution = Oppløsning (dpi)
# Under the resolution.
notebook-pages-scans = Skannede sider beholder originalbildet.
notebook-pages-go = Lag dokumentet
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Lager bilder av sidene i «{ $name }» …
notebook-pages-progress = Lager bilder av sidene i «{ $name }», side { $done } av { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Side { $number }
# The message when the document is made.
notebook-pages-made = { $count ->
    [one] Et dokument med én side er laget
   *[other] Et dokument med { $count } sider er laget
}
notebook-pages-left-out = { $count ->
    [one] Én side kunne ikke tegnes.
   *[other] { $count } sider kunne ikke tegnes.
}
notebook-pages-failed = Sidene i «{ $name }» kunne ikke gjøres til et dokument

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Rediger
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = Bildet er redigert

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = Bildet er delt i to

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = Del sidene …
notebook-split-pages-title = Del sidene i «{ $name }»
notebook-split-pages-title-selected = Del sidene i de valgte bildene
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = de valgte bildene
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = { $split } av { $count } deles
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] Én usikker
   *[other] { $count } usikre
}
notebook-split-pages-not-sure = Usikker på hvor falsen er
notebook-split-pages-alike = Samme sted for alle
notebook-split-pages-order = Rekkefølgen på sidene
notebook-split-pages-left-first = Venstre side først
notebook-split-pages-right-first = Høyre side først
notebook-split-pages-cut-away = Skjær bort
notebook-split-pages-cut-none = Ingenting
notebook-split-pages-cut-little = Litt
notebook-split-pages-cut-more = Mer
notebook-split-pages-go = Del
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Del dette bildet
notebook-split-pages-large = Vis stort
notebook-split-pages-back = Tilbake til alle bildene
notebook-split-pages-previous = Bildet før
notebook-split-pages-next = Bildet etter
notebook-split-pages-images = Bildene
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = Leter etter falsen i «{ $name }», bilde { $done } av { $count }
notebook-split-working = Deler sidene i «{ $name }», bilde { $done } av { $count }
notebook-split-failed = Sidene i «{ $name }» kunne ikke deles
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (sider)
notebook-split-pages-stack = Sider
notebook-split-left-whole = { $count ->
    [one] Ett bilde kunne ikke deles, og er tatt med udelt.
   *[other] { $count } bilder kunne ikke deles, og er tatt med udelt.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Rett opp hver side

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = Redigerer bildene i «{ $name }», bilde { $done } av { $count }
notebook-edit-all-failed = Bildene i «{ $name }» kunne ikke redigeres
notebook-edit-all-done = { $count ->
    [one] Ett bilde er redigert
   *[other] { $count } bilder er redigert
}
notebook-edit-all-left = { $count ->
    [one] Ett bilde kunne ikke redigeres og er som det var.
   *[other] { $count } bilder kunne ikke redigeres og er som de var.
}

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = Snutter blir innboksen
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [one] Det som kommer utenfra, er et dokument nå, i mappen Innboks. Den ene tingen i Snutter blir et dokument der.
   *[other] Det som kommer utenfra, er et dokument nå, i mappen Innboks. De { $count } snuttene og bunkene i Snutter blir dokumenter der: en snutt et dokument, en bunke et dokument med snuttene som elementer.
}
notebook-converting-not-kept = Merkelappene, starttekstene, assosiasjonene mellom snutter og hvor de lå på flaten, blir ikke med. Hver tekst, hvert bilde og hver kilde blir det.
notebook-converting-looking = Leser Snutter
notebook-converting-waiting = Venter på de andre datamaskinene dine, så ingenting konverteres to ganger
notebook-converting-go-on = Konverter uten å vente
notebook-converting-going = Konverterer Snutter: { $done } av { $count }
# Said after the converting, over a list of the names of the snippets and stacks that could not be made documents.
notebook-converting-failed-title = { $count ->
    [one] Én ting i Snutter kunne ikke konverteres
   *[other] { $count } ting i Snutter kunne ikke konverteres
}
notebook-converting-failed-message = Snutter blir liggende på denne datamaskinen slik det var.
