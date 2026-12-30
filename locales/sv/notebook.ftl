# Snippets, which was the notebook: what is collected outside all documents, each thing a snippet (record 0101).

## What is said of it, and of what arrives

notebook-title = Snuttar
# Said where what waits to be taken in could not be made documents.
notebook-unreadable = Det som kom in kunde inte läsas
# Said under notebook-unreadable of a text written in the window Quick document, by an earlier version or a later one: no document is made of it, and it is tried again at the next start.
notebook-note-unreadable = Ett snabbdokument innehåller något som den här versionen av Glaukopis inte kan läsa. Det behålls, och inget i det ändras.
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Snuttarna skrevs av en senare version av Glaukopis. Uppdatera Glaukopis för att öppna dem.
notebook-redo = Gör om
notebook-name = Namn
notebook-write = Skriv, eller klistra in det du har hittat
# What came from outside has arrived: from the plugin for Firefox, the window a thing is written in by itself, a cut of the screen, a phone.
notebook-arrived = Lades till i Inkorgen
notebook-arrived-from = Lades till i Inkorgen: { $title }
notebook-arrived-many = { $count ->
    [one] En sak lades till i Inkorgen
   *[other] { $count } saker lades till i Inkorgen
}

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Öppna { $name }
notebook-file-not-here = Filen finns inte på den här enheten

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Några filer kunde inte tas in

# Words selected in a file read in Glaukopis, or a part of a page marked, could not be made a document in the Inbox.
notebook-from-file-not-added = Kunde inte läggas till i Inkorgen

## Sources

# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° Ö
notebook-source-west = { $degrees }° V

notebook-source-reference = Referens
notebook-source-url = Adress
notebook-source-page-title = Titel
notebook-source-place = Ställe
notebook-source-words = Källa
notebook-source-file-name = Namn
notebook-source-file-changed = Senast ändrad
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Fotograferad
notebook-source-file-where = Var
notebook-source-element-project = Dokument
notebook-source-element = Element
notebook-source-copied = Kopierad

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Från
notebook-about = Om
# Of a web page: the day it was read.
notebook-source-read = Läst
# The way a snippet came: one of notebook-way-….
notebook-about-way = Via
# Of a snippet imported from another program: the program.
notebook-about-program = Program
notebook-about-device = Enhet
notebook-about-writer = Samlad av
# Of a thing shared on a phone: the app it came from.
notebook-about-app = App
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Fönster
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
notebook-about-camera = Kamera
# Of an image: its width and height in pixels.
notebook-about-pixels = Storlek
# Of a photograph: which way the camera was held.
notebook-about-turned = Vriden
notebook-about-caption = Bildtext
notebook-way-written = Skriven här
notebook-way-pasted = Inklistrad
notebook-way-file = En fil
notebook-way-selection = Markering i Firefox
notebook-way-area = Del av en sida i Firefox
notebook-way-image = Bild i Firefox
notebook-way-page = Sida i Firefox
notebook-way-window = Snabbdokument
notebook-way-shared = Delad på en telefon
notebook-way-camera = Kamera på en telefon
notebook-way-screen = Utklippt från skärmen
notebook-way-read = Läst i en fil
notebook-way-import = Importerad

## Folders and tags (the folders are the boxes of the code: record 0159)

## The words read in pictures, and what is made of them

# Words read in the images of snippets, kept for finding.
notebook-read-text = Läs texten
notebook-reading = { $count ->
    [one] Läser { $name }…
   *[other] Läser { $name } ({ $done } av { $count })…
}
notebook-reading-stop = Stoppa
notebook-read-done = { $count ->
    [one] Texten i bilden är läst
   *[other] Texten i { $count } bilder är läst
}
notebook-read-failed = Texten i { $name } kunde inte läsas
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = Konvertera till text
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (text)
notebook-made-text-none = Inga ord lästes i de här bilderna
notebook-make-pdf = Gör en PDF
notebook-making-pdf = { $count ->
    [one] Gör en PDF av { $name }…
   *[other] Gör en PDF av { $name } ({ $done } av { $count })…
}
notebook-pdf-made = { $count ->
    [one] En PDF med en sida gjordes
   *[other] En PDF med { $count } sidor gjordes
}
notebook-pdf-without-words = Den har inga ord under sidorna: Tesseract, som läser dem, är inte installerat.
notebook-pdf-failed-pages = { $count ->
    [one] Orden på en sida kunde inte läsas.
   *[other] Orden på { $count } sidor kunde inte läsas.
}
notebook-pdf-failed = Ingen PDF kunde göras av { $name }

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Ta bort metadata
notebook-without-details-nothing = Inga metadata att ta bort
notebook-without-details-failed = Metadata kunde inte tas bort

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are documents (notebook-import-done).
notebook-import-title = Importera anteckningar
notebook-import-folder = En mapp…
notebook-import-file = En fil…
notebook-import-programs = En mapp från Obsidian, Joplin, Notion, Bear, Google Keep eller OneNote, eller med Markdown och text; en fil från Evernote (.enex) eller OneNote (.one), eller en Markdown-fil.
notebook-import-choose-folder = Välj en mapp med anteckningar
notebook-import-choose-file = Välj en fil med anteckningar
notebook-import-filter = Anteckningar
notebook-import-kind = { $kind ->
    [obsidian] Anteckningar från Obsidian
    [joplin] Anteckningar från Joplin
    [notion] Anteckningar från Notion
    [bear] Anteckningar från Bear
    [evernote] Anteckningar från Evernote
    [keep] Anteckningar från Google Keep
    [onenote] Anteckningar från OneNote
   *[markdown] Markdown- och textfiler
}
notebook-import-count = { $count ->
    [one] En anteckning
   *[other] { $count } anteckningar
}
notebook-import-files = { $count ->
    [0] inga bilder eller filer
    [one] en bild eller fil
   *[other] { $count } bilder och filer
}
notebook-import-none = Inga anteckningar hittades här.
notebook-import-to-know = Att notera
notebook-import-unread = Det här kunde inte läsas som anteckningar.
notebook-import-do = Importera
notebook-import-reading = Läser { $done } av { $count }: { $name }
# While a document is made of each note that was read.
notebook-import-making = Skapar dokumenten…
notebook-import-stop = Stoppa
notebook-import-done = { $count ->
    [one] Ett dokument importerades till mappen { $folder }
   *[other] { $count } dokument importerades till mappen { $folder }
}
notebook-import-nothing = Inget hittades att importera
notebook-import-problems = { $count ->
    [one] En sak kunde inte läsas: { $first }
   *[other] { $count } saker kunde inte läsas: { $first }
}

## The files of what was taken in, put among the library's

notebook-pane-picture-not-moved = { $name } kunde inte läggas bland filerna

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

# The title of the window.
notebook-note-window-title = Snabbdokument
notebook-note-window-placeholder = Skriv ett snabbdokument
notebook-note-window-send = Till Inkorgen
notebook-note-window-add-file = Lägg till en fil…
# A button in the row of the window: takes away everything written in it, so that it is empty. Undo brings it back.
notebook-note-window-clear = Töm
notebook-note-window-not-sent = Det kunde inte läggas i Inkorgen
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = Skickat till Inkorgen

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] Lades i Filer
   *[other] { $count } filer lades i Filer
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = { $name } kunde inte läggas i Filer

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Författare
# When the page was published, as the page wrote it.
notebook-about-published = Publicerad
# The name of the website.
notebook-about-site = Webbplats
notebook-about-language = Språk
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Adress till orden
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Adress till bilden

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-inbox = Sidor till Inkorgen…
notebook-pages-title = Sidor ur ”{ $name }” till Inkorgen
# Under the title of the dialog.
notebook-pages-beside = Ett dokument skapas, med ett element för varje sida.
notebook-pages-range = Sidor
notebook-pages-counting = Räknar sidorna…
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [one] Alla, en sida
   *[other] Alla { $count } sidor
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = Från
notebook-pages-to = till
notebook-pages-resolution = Upplösning (dpi)
# Under the resolution.
notebook-pages-scans = Inskannade sidor behåller sin ursprungliga bild.
notebook-pages-go = Skapa dokumentet
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Skapar bilder av sidorna i ”{ $name }”…
notebook-pages-progress = Skapar bilder av sidorna i ”{ $name }”, sida { $done } av { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Sida { $number }
# The message when the document is made.
notebook-pages-made = { $count ->
    [one] Ett dokument med en sida har skapats
   *[other] Ett dokument med { $count } sidor har skapats
}
notebook-pages-left-out = { $count ->
    [one] En sida kunde inte ritas.
   *[other] { $count } sidor kunde inte ritas.
}
notebook-pages-failed = Sidorna i ”{ $name }” kunde inte göras till ett dokument

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Redigera
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = Bilden är redigerad

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = Bilden är delad i två

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = Dela sidorna…
notebook-split-pages-title = Dela sidorna i ”{ $name }”
notebook-split-pages-title-selected = Dela sidorna i de markerade bilderna
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = de markerade bilderna
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = { $split } av { $count } ska delas
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] En osäker
   *[other] { $count } osäkra
}
notebook-split-pages-not-sure = Osäker på var vecket är
notebook-split-pages-alike = Samma ställe för alla
notebook-split-pages-order = Sidornas ordning
notebook-split-pages-left-first = Vänstra sidan först
notebook-split-pages-right-first = Högra sidan först
notebook-split-pages-cut-away = Skär bort
notebook-split-pages-cut-none = Inget
notebook-split-pages-cut-little = Lite
notebook-split-pages-cut-more = Mer
notebook-split-pages-go = Dela
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Dela den här bilden
notebook-split-pages-large = Visa stort
notebook-split-pages-back = Tillbaka till alla bilder
notebook-split-pages-previous = Bilden före
notebook-split-pages-next = Bilden efter
notebook-split-pages-images = Bilderna
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = Letar efter vecken i ”{ $name }”, bild { $done } av { $count }
notebook-split-working = Delar sidorna i ”{ $name }”, bild { $done } av { $count }
notebook-split-failed = Sidorna i ”{ $name }” kunde inte delas
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (sidor)
notebook-split-pages-stack = Sidor
notebook-split-left-whole = { $count ->
    [one] En bild kunde inte delas och ligger hel i den.
   *[other] { $count } bilder kunde inte delas och ligger hela i den.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Räta upp varje sida

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = Redigerar bilderna i ”{ $name }”, bild { $done } av { $count }
notebook-edit-all-failed = Bilderna i ”{ $name }” kunde inte redigeras
notebook-edit-all-done = { $count ->
    [one] En bild är redigerad
   *[other] { $count } bilder är redigerade
}
notebook-edit-all-left = { $count ->
    [one] En bild kunde inte redigeras och är som den var.
   *[other] { $count } bilder kunde inte redigeras och är som de var.
}

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = Snuttar blir Inkorgen
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [one] Det som kommer utifrån är nu ett dokument, i mappen Inkorg. Den enda saken i Snuttar görs till ett dokument där.
   *[other] Det som kommer utifrån är nu ett dokument, i mappen Inkorg. De { $count } snuttarna och buntarna i Snuttar görs till dokument där: en snutt ett dokument, en bunt ett dokument med sina snuttar som element.
}
notebook-converting-not-kept = Deras taggar, starttexterna, associationerna mellan snuttar och var de låg på ytan behålls inte. Varje text, bild och källa behålls.
notebook-converting-looking = Läser Snuttar
notebook-converting-waiting = Väntar på dina andra datorer, så att inget konverteras två gånger
notebook-converting-go-on = Konvertera utan att vänta
notebook-converting-going = Konverterar Snuttar: { $done } av { $count }
# Said after the converting, over a list of the names of the snippets and stacks that could not be made documents.
notebook-converting-failed-title = { $count ->
    [one] En sak i Snuttar kunde inte konverteras
   *[other] { $count } saker i Snuttar kunde inte konverteras
}
notebook-converting-failed-message = Snuttar finns kvar på den här datorn som de var.
