# Snippets, which was the notebook: what is collected outside all documents, each thing a snippet (record 0101).

## What is said of it, and of what arrives

notebook-title = Udklip
# Said where what waits to be taken in could not be made documents.
notebook-unreadable = Det, der kom ind, kunne ikke læses
# Said under notebook-unreadable of a text written in the window Quick document, by an earlier version or a later one: no document is made of it, and it is tried again at the next start.
notebook-note-unreadable = Et hurtigt dokument indeholder noget, som denne version af Glaukopis ikke kan læse. Det beholdes, og intet i det ændres.
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Udklippene er skrevet af en nyere version af Glaukopis. Opdater Glaukopis for at åbne dem.
notebook-redo = Gentag
notebook-name = Navn
notebook-write = Skriv, eller sæt ind, hvad du har fundet
# What came from outside has arrived: from the plugin for Firefox, the window a thing is written in by itself, a cut of the screen, a phone.
notebook-arrived = Lagt i Indbakken
notebook-arrived-from = Lagt i Indbakken: { $title }
notebook-arrived-many = { $count ->
    [one] Én ting lagt i Indbakken
   *[other] { $count } ting lagt i Indbakken
}

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Åbn { $name }
notebook-file-not-here = Filen er ikke på denne enhed

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Nogle filer kunne ikke hentes ind

# Words selected in a file read in Glaukopis, or a part of a page marked, could not be made a document in the Inbox.
notebook-from-file-not-added = Kunne ikke lægges i Indbakken

## Sources

# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° Ø
notebook-source-west = { $degrees }° V

notebook-source-reference = Reference
notebook-source-url = Adresse
notebook-source-page-title = Titel
notebook-source-place = Sted
notebook-source-words = Kilde
notebook-source-file-name = Navn
notebook-source-file-changed = Sidst ændret
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Taget
notebook-source-file-where = Hvor
notebook-source-element-project = Dokument
notebook-source-element = Element
notebook-source-copied = Kopieret

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Fra
notebook-about = Om
# Of a web page: the day it was read.
notebook-source-read = Læst
# The way a snippet came: one of notebook-way-….
notebook-about-way = Via
# Of a snippet imported from another program: the program.
notebook-about-program = Program
notebook-about-device = Enhed
notebook-about-writer = Indsamlet af
# Of a thing shared on a phone: the app it came from.
notebook-about-app = App
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Vindue
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
notebook-about-camera = Kamera
# Of an image: its width and height in pixels.
notebook-about-pixels = Størrelse
# Of a photograph: which way the camera was held.
notebook-about-turned = Drejet
notebook-about-caption = Billedtekst
notebook-way-written = Skrevet her
notebook-way-pasted = Indsat
notebook-way-file = En fil
notebook-way-selection = Markering i Firefox
notebook-way-area = Del af en side i Firefox
notebook-way-image = Billede i Firefox
notebook-way-page = Side i Firefox
notebook-way-window = Hurtigt dokument
notebook-way-shared = Delt på en telefon
notebook-way-camera = Kamera på en telefon
notebook-way-screen = Klippet fra skærmen
notebook-way-read = Læst i en fil
notebook-way-import = Importeret

## Folders and tags (the folders are the boxes of the code: record 0159)

## The words read in pictures, and what is made of them

# Words read in the images of snippets, kept for finding.
notebook-read-text = Læs teksten
notebook-reading = { $count ->
    [one] Læser { $name }…
   *[other] Læser { $name } ({ $done } af { $count })…
}
notebook-reading-stop = Stop
notebook-read-done = { $count ->
    [one] Billedets tekst er læst
   *[other] Teksten i { $count } billeder er læst
}
notebook-read-failed = Teksten i { $name } kunne ikke læses
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = Konvertér til tekst
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (tekst)
notebook-made-text-none = Der blev ikke læst nogen ord i disse billeder
notebook-make-pdf = Lav en PDF
notebook-making-pdf = { $count ->
    [one] Laver en PDF af { $name }…
   *[other] Laver en PDF af { $name } ({ $done } af { $count })…
}
notebook-pdf-made = { $count ->
    [one] En PDF på én side er lavet
   *[other] En PDF på { $count } sider er lavet
}
notebook-pdf-without-words = Den har ingen ord under siderne: Tesseract, som læser dem, er ikke installeret.
notebook-pdf-failed-pages = { $count ->
    [one] Ordene på én side kunne ikke læses.
   *[other] Ordene på { $count } sider kunne ikke læses.
}
notebook-pdf-failed = Der kunne ikke laves nogen PDF af { $name }

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Fjern metadata
notebook-without-details-nothing = Ingen metadata at fjerne
notebook-without-details-failed = Metadataene kunne ikke fjernes

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are documents (notebook-import-done).
notebook-import-title = Importer notater
notebook-import-folder = En mappe…
notebook-import-file = En fil…
notebook-import-programs = En mappe fra Obsidian, Joplin, Notion, Bear, Google Keep eller OneNote, eller med Markdown og tekst; en fil fra Evernote (.enex) eller OneNote (.one), eller én Markdown-fil.
notebook-import-choose-folder = Vælg en mappe med notater
notebook-import-choose-file = Vælg en fil med notater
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
    [one] Ét notat
   *[other] { $count } notater
}
notebook-import-files = { $count ->
    [0] ingen billeder eller filer
    [one] ét billede eller én fil
   *[other] { $count } billeder og filer
}
notebook-import-none = Der blev ikke fundet nogen notater her.
notebook-import-to-know = Værd at vide
notebook-import-unread = Det kunne ikke læses som notater.
notebook-import-do = Importer
notebook-import-reading = Læser { $done } af { $count }: { $name }
# While a document is made of each note that was read.
notebook-import-making = Laver dokumenterne…
notebook-import-stop = Stop
notebook-import-done = { $count ->
    [one] Ét dokument importeret til { $folder }
   *[other] { $count } dokumenter importeret til { $folder }
}
notebook-import-nothing = Der blev ikke fundet noget at importere
notebook-import-problems = { $count ->
    [one] Én ting kunne ikke læses: { $first }
   *[other] { $count } ting kunne ikke læses: { $first }
}

## The files of what was taken in, put among the library's

notebook-pane-picture-not-moved = { $name } kunne ikke lægges blandt filerne

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

# The title of the window.
notebook-note-window-title = Hurtigt dokument
notebook-note-window-placeholder = Skriv et hurtigt dokument
notebook-note-window-send = Til Indbakken
notebook-note-window-add-file = Tilføj en fil…
# A button in the row of the window: takes away everything written in it, so that it is empty. Undo brings it back.
notebook-note-window-clear = Ryd
notebook-note-window-not-sent = Det kunne ikke lægges i Indbakken
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = Sendt til Indbakken

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] Lagt i Filer
   *[other] { $count } filer lagt i Filer
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = { $name } kunne ikke lægges i Filer

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Forfatter
# When the page was published, as the page wrote it.
notebook-about-published = Publiceret
# The name of the website.
notebook-about-site = Websted
notebook-about-language = Sprog
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Adressen på ordene
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Adressen på billedet

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-inbox = Sider til Indbakken…
notebook-pages-title = Sider af »{ $name }« til Indbakken
# Under the title of the dialog.
notebook-pages-beside = Der laves et dokument med et element for hver side.
notebook-pages-range = Sider
notebook-pages-counting = Tæller siderne…
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [one] Alle, én side
   *[other] Alle { $count } sider
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = Fra
notebook-pages-to = til
notebook-pages-resolution = Opløsning (dpi)
# Under the resolution.
notebook-pages-scans = Skannede sider beholder deres oprindelige billede.
notebook-pages-go = Lav dokumentet
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Laver billeder af siderne i »{ $name }«…
notebook-pages-progress = Laver billeder af siderne i »{ $name }«, side { $done } af { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Side { $number }
# The message when the document is made.
notebook-pages-made = { $count ->
    [one] Et dokument på én side er lavet
   *[other] Et dokument på { $count } sider er lavet
}
notebook-pages-left-out = { $count ->
    [one] Én side kunne ikke tegnes.
   *[other] { $count } sider kunne ikke tegnes.
}
notebook-pages-failed = Siderne i »{ $name }« kunne ikke gøres til et dokument

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Rediger
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = Billedet er redigeret

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = Billedet er delt i to

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = Del siderne…
notebook-split-pages-title = Del siderne i »{ $name }«
notebook-split-pages-title-selected = Del siderne i de valgte billeder
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = de valgte billeder
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = { $split } af { $count } skal deles
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] Én usikker
   *[other] { $count } usikre
}
notebook-split-pages-not-sure = Usikker på, hvor falsen er
notebook-split-pages-alike = Samme sted for alle
notebook-split-pages-order = Siderne i rækkefølge
notebook-split-pages-left-first = Venstre side først
notebook-split-pages-right-first = Højre side først
notebook-split-pages-cut-away = Skær bort
notebook-split-pages-cut-none = Intet
notebook-split-pages-cut-little = Lidt
notebook-split-pages-cut-more = Mere
notebook-split-pages-go = Del
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Del dette billede
notebook-split-pages-large = Vis stort
notebook-split-pages-back = Tilbage til alle billederne
notebook-split-pages-previous = Billedet før
notebook-split-pages-next = Billedet efter
notebook-split-pages-images = Billederne
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = Leder efter falsene i »{ $name }«, billede { $done } af { $count }
notebook-split-working = Deler siderne i »{ $name }«, billede { $done } af { $count }
notebook-split-failed = Siderne i »{ $name }« kunne ikke deles
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (sider)
notebook-split-pages-stack = Sider
notebook-split-left-whole = { $count ->
    [one] Ét billede kunne ikke deles og ligger i den, som det er.
   *[other] { $count } billeder kunne ikke deles og ligger i den, som de er.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Ret hver side op

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = Redigerer billederne i »{ $name }«, billede { $done } af { $count }
notebook-edit-all-failed = Billederne i »{ $name }« kunne ikke redigeres
notebook-edit-all-done = { $count ->
    [one] Ét billede er redigeret
   *[other] { $count } billeder er redigeret
}
notebook-edit-all-left = { $count ->
    [one] Ét billede kunne ikke redigeres og er, som det var.
   *[other] { $count } billeder kunne ikke redigeres og er, som de var.
}

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = Udklip bliver til Indbakken
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [one] Det, der kommer udefra, er nu et dokument i mappen Indbakke. Den ene ting i Udklip gøres til et dokument der.
   *[other] Det, der kommer udefra, er nu et dokument i mappen Indbakke. De { $count } udklip og bunker i Udklip gøres til dokumenter der: et udklip til et dokument, en bunke til et dokument med sine udklip som elementer.
}
notebook-converting-not-kept = Deres tags, begyndelsesteksterne, associationerne mellem udklip, og hvor de lå på fladen, beholdes ikke. Det gør enhver tekst, ethvert billede og enhver kilde.
notebook-converting-looking = Læser Udklip
notebook-converting-waiting = Venter på dine andre computere, så intet konverteres to gange
notebook-converting-go-on = Konvertér uden at vente
notebook-converting-going = Konverterer Udklip: { $done } af { $count }
# Said after the converting, over a list of the names of the snippets and stacks that could not be made documents.
notebook-converting-failed-title = { $count ->
    [one] Én ting i Udklip kunne ikke konverteres
   *[other] { $count } ting i Udklip kunne ikke konverteres
}
notebook-converting-failed-message = Udklip bliver på denne computer, som det var.
