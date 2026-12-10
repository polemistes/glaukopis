# Snippets, which was the notebook: what is collected outside all projects, each thing a snippet (record 0101).

## The place in the row, and the page

notebook-title = Snuttar
notebook-add-files = Lägg till filer…
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Snuttarna skrevs av en senare version av Glaukopis. Uppdatera Glaukopis för att öppna dem.
notebook-redo = Gör om
notebook-name = Namn
notebook-write = Skriv, eller klistra in det du har hittat

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Öppna { $name }
notebook-file-not-here = Filen finns inte på den här enheten

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Några filer kunde inte tas in

# Words selected in a file read in Glaukopis, or a part of a page marked, sent to Snippets as a new snippet.
notebook-from-file-added = Lades till i Snuttar
notebook-from-file-not-added = Kunde inte läggas till i Snuttar

## Sources

notebook-source-none = Ingen källa
# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° Ö
notebook-source-west = { $degrees }° V

notebook-sources = Källor
notebook-source-reference = Referens
notebook-source-url = Adress
notebook-source-page-title = Titel
notebook-source-place = Ställe
notebook-source-words = Varifrån det kom
notebook-source-file-name = Namn
notebook-source-file-changed = Senast ändrad
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Fotograferad
notebook-source-file-where = Var
# A source that is an element of another project, which this was copied from (record 0142).
notebook-source-element-line = { $name }, i { $project }
notebook-source-element-project = Projekt
notebook-source-element = Element
notebook-source-copied = Kopierad

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Från
notebook-about = Om
# Of a web page: the day it was read.
notebook-source-read = Läst
# The way a snippet came: one of notebook-way-….
notebook-about-way = Hur den kom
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
notebook-way-shared = Delad på en telefon
notebook-way-camera = Kamera på en telefon
notebook-way-screen = Utklippt från skärmen
notebook-way-read = Läst i en fil
notebook-way-import = Importerad

## Folders and tags (the folders are the boxes of the code: record 0159)

# The first folder, where everything lands, until it is given a name.
notebook-box-unsorted = Osorterat
# The field under the name of a snippet, where a tag is added.
notebook-tag-add = Lägg till en tagg
notebook-tag-take-away = Ta bort { $tag }
notebook-tags-offered = Taggar

## Finding, and starting texts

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
notebook-make-text = Gör text av det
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
notebook-without-details = Utan uppgifter
notebook-without-details-nothing = Filen säger inget om sig själv som kan tas bort
notebook-without-details-failed = Kopian utan uppgifter kunde inte göras

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are snippets (notebook-import-done).
notebook-import = Importera anteckningar…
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
notebook-import-to-know = Bra att veta
notebook-import-unread = Det här kunde inte läsas som anteckningar.
notebook-import-do = Importera
notebook-import-reading = Läser { $done } av { $count }: { $name }
notebook-import-stop = Stoppa
notebook-import-done = { $count ->
    [one] En snutt importerades till { $box }
   *[other] { $count } snuttar importerades till { $box }
}
notebook-import-nothing = Inget hittades att importera
notebook-import-problems = { $count ->
    [one] En sak kunde inte läsas: { $first }
   *[other] { $count } saker kunde inte läsas: { $first }
}

## The list in the document pane, and what goes into a text

notebook-pane-a-picture = En bild
notebook-pane-picture-not-moved = { $name } kunde inte läggas bland bibliotekets filer

## The window of a snippet of its own (record 0109)

notebook-note-window-add-file = Lägg till en fil…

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
notebook-pages-to-snippets = Sidor till Snuttar…
notebook-pages-title = Sidorna i ”{ $name }” till Snuttar
# Under the title of the dialog.
notebook-pages-beside = En bunt görs, med en snutt för varje sida.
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
notebook-pages-resolution = Upplösning, i punkter per tum
# Under the resolution.
notebook-pages-scans = En sida som är en inskanning behåller den bild den är.
notebook-pages-go = Gör bunten
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Gör bilder av sidorna i ”{ $name }”…
notebook-pages-progress = Gör bilder av sidorna i ”{ $name }”, sida { $done } av { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Sida { $number }
# The message when the stack is made.
notebook-pages-made = { $count ->
    [one] En bunt med en sida har gjorts
   *[other] En bunt med { $count } sidor har gjorts
}
notebook-pages-left-out = { $count ->
    [one] En sida kunde inte ritas.
   *[other] { $count } sidor kunde inte ritas.
}
notebook-pages-failed = Sidorna i ”{ $name }” kunde inte göras till en bunt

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
