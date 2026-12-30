# Snippets, which was the notebook: what is collected outside all documents, each thing a snippet (record 0101).

## What is said of it, and of what arrives

notebook-title = Fragmente
# Said where what waits to be taken in could not be made documents.
notebook-unreadable = Ce a venit nu s-a putut citi
# Said under notebook-unreadable of a text written in the window Quick document, by an earlier version or a later one: no document is made of it, and it is tried again at the next start.
notebook-note-unreadable = Un document rapid cuprinde ceva ce această versiune a lui Glaukopis nu poate citi. Se păstrează, și nu se schimbă nimic în el.
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Fragmentele au fost scrise de o versiune mai nouă a lui Glaukopis. Actualizați Glaukopis ca să le deschideți.
notebook-redo = Refă acțiunea
notebook-name = Nume
notebook-write = Scrieți, sau lipiți ce ați găsit
# What came from outside has arrived: from the plugin for Firefox, the window a thing is written in by itself, a cut of the screen, a phone.
notebook-arrived = Adăugat la Primite
notebook-arrived-from = Adăugat la Primite: { $title }
notebook-arrived-many = { $count ->
    [one] Un document adăugat la Primite
    [few] { $count } documente adăugate la Primite
   *[other] { $count } de documente adăugate la Primite
}

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Deschide { $name }
notebook-file-not-here = Fișierul nu este pe acest dispozitiv

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Unele fișiere nu s-au putut prelua

# Words selected in a file read in Glaukopis, or a part of a page marked, could not be made a document in the Inbox.
notebook-from-file-not-added = Nu s-a putut adăuga la Primite

## Sources

# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° E
notebook-source-west = { $degrees }° V

notebook-source-reference = Referință
notebook-source-url = Adresă
notebook-source-page-title = Titlu
notebook-source-place = Loc
notebook-source-words = Sursă
notebook-source-file-name = Nume
notebook-source-file-changed = Ultima modificare
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Făcută
notebook-source-file-where = Unde
notebook-source-element-project = Document
notebook-source-element = Element
notebook-source-copied = Copiat

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = De la
notebook-about = Despre
# Of a web page: the day it was read.
notebook-source-read = Citit
# The way a snippet came: one of notebook-way-….
notebook-about-way = Prin
# Of a snippet imported from another program: the program.
notebook-about-program = Program
notebook-about-device = Dispozitiv
notebook-about-writer = Adunat de
# Of a thing shared on a phone: the app it came from.
notebook-about-app = Aplicație
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Fereastră
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
notebook-about-camera = Aparat foto
# Of an image: its width and height in pixels.
notebook-about-pixels = Mărime
# Of a photograph: which way the camera was held.
notebook-about-turned = Întoarsă
notebook-about-caption = Legendă
notebook-way-written = Scris aici
notebook-way-pasted = Lipit
notebook-way-file = Un fișier
notebook-way-selection = Selecție din Firefox
notebook-way-area = Parte dintr-o pagină din Firefox
notebook-way-image = Imagine din Firefox
notebook-way-page = Pagină din Firefox
notebook-way-window = Document rapid
notebook-way-shared = Partajat pe un telefon
notebook-way-camera = Camera unui telefon
notebook-way-screen = Decupat de pe ecran
notebook-way-read = Citit într-un fișier
notebook-way-import = Importat

## Folders and tags (the folders are the boxes of the code: record 0159)

## The words read in pictures, and what is made of them

# Words read in the images of snippets, kept for finding.
notebook-read-text = Citește textul
notebook-reading = { $count ->
    [one] Se citește { $name }…
    [few] Se citește { $name } ({ $done } din { $count })…
   *[other] Se citește { $name } ({ $done } din { $count })…
}
notebook-reading-stop = Oprește
notebook-read-done = { $count ->
    [one] Textul imaginii a fost citit
    [few] Textul din { $count } imagini a fost citit
   *[other] Textul din { $count } de imagini a fost citit
}
notebook-read-failed = Textul din { $name } nu s-a putut citi
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = Convertește în text
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (text)
notebook-made-text-none = Nu s-au citit cuvinte în aceste imagini
notebook-make-pdf = Fă un PDF
notebook-making-pdf = { $count ->
    [one] Se face un PDF din { $name }…
    [few] Se face un PDF din { $name } ({ $done } din { $count })…
   *[other] Se face un PDF din { $name } ({ $done } din { $count })…
}
notebook-pdf-made = { $count ->
    [one] S-a făcut un PDF cu o pagină
    [few] S-a făcut un PDF cu { $count } pagini
   *[other] S-a făcut un PDF cu { $count } de pagini
}
notebook-pdf-without-words = Nu are cuvinte sub pagini: Tesseract, care le citește, nu este instalat.
notebook-pdf-failed-pages = { $count ->
    [one] Cuvintele unei pagini nu s-au putut citi.
    [few] Cuvintele a { $count } pagini nu s-au putut citi.
   *[other] Cuvintele a { $count } de pagini nu s-au putut citi.
}
notebook-pdf-failed = Din { $name } nu s-a putut face un PDF

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Scoate metadatele
notebook-without-details-nothing = Nu sunt metadate de scos
notebook-without-details-failed = Metadatele nu s-au putut scoate

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are documents (notebook-import-done).
notebook-import-title = Importă note
notebook-import-folder = Un dosar…
notebook-import-file = Un fișier…
notebook-import-programs = Un dosar din Obsidian, Joplin, Notion, Bear, Google Keep sau OneNote, sau cu Markdown și text; un fișier din Evernote (.enex) sau OneNote (.one), sau un singur fișier Markdown.
notebook-import-choose-folder = Alegeți un dosar cu note
notebook-import-choose-file = Alegeți un fișier cu note
notebook-import-filter = Note
notebook-import-kind = { $kind ->
    [obsidian] Note din Obsidian
    [joplin] Note din Joplin
    [notion] Note din Notion
    [bear] Note din Bear
    [evernote] Note din Evernote
    [keep] Note din Google Keep
    [onenote] Note din OneNote
   *[markdown] Fișiere Markdown și text
}
notebook-import-count = { $count ->
    [one] O notă
    [few] { $count } note
   *[other] { $count } de note
}
notebook-import-files = { $count ->
    [0] nicio imagine și niciun fișier
    [one] o imagine sau un fișier
    [few] { $count } imagini și fișiere
   *[other] { $count } de imagini și fișiere
}
notebook-import-none = Nu s-au găsit note aici.
notebook-import-to-know = Observații
notebook-import-unread = Acestea nu s-au putut citi ca note.
notebook-import-do = Importă
notebook-import-reading = Se citește { $done } din { $count }: { $name }
# While a document is made of each note that was read.
notebook-import-making = Se fac documentele…
notebook-import-stop = Oprește
notebook-import-done = { $count ->
    [one] Un document importat în { $folder }
    [few] { $count } documente importate în { $folder }
   *[other] { $count } de documente importate în { $folder }
}
notebook-import-nothing = Nu s-a găsit nimic de importat
notebook-import-problems = { $count ->
    [one] Ceva nu s-a putut citi: { $first }
    [few] { $count } lucruri nu s-au putut citi: { $first }
   *[other] { $count } de lucruri nu s-au putut citi: { $first }
}

## The files of what was taken in, put among the library's

notebook-pane-picture-not-moved = { $name } nu s-a putut pune printre fișiere

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

# The title of the window.
notebook-note-window-title = Document rapid
notebook-note-window-placeholder = Scrieți un document rapid
notebook-note-window-send = La Primite
notebook-note-window-add-file = Adaugă un fișier…
# A button in the row of the window: takes away everything written in it, so that it is empty. Undo brings it back.
notebook-note-window-clear = Golește
notebook-note-window-not-sent = Nu s-a putut pune în Primite
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = Trimis la Primite

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] Pus în Fișiere
    [few] { $count } fișiere puse în Fișiere
   *[other] { $count } de fișiere puse în Fișiere
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = { $name } nu s-a putut pune în Fișiere

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Autor
# When the page was published, as the page wrote it.
notebook-about-published = Publicat
# The name of the website.
notebook-about-site = Site
notebook-about-language = Limbă
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Adresa cuvintelor
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Adresa imaginii

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-inbox = Paginile la Primite…
notebook-pages-title = Paginile din „{ $name }” la Primite
# Under the title of the dialog.
notebook-pages-beside = Se face un document, cu un element pentru fiecare pagină.
notebook-pages-range = Pagini
notebook-pages-counting = Se numără paginile…
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [one] Toate, o pagină
    [few] Toate cele { $count } pagini
   *[other] Toate cele { $count } de pagini
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = De la
notebook-pages-to = până la
notebook-pages-resolution = Rezoluție (dpi)
# Under the resolution.
notebook-pages-scans = Paginile scanate își păstrează imaginea originală.
notebook-pages-go = Fă documentul
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Se fac imagini din paginile fișierului „{ $name }”…
notebook-pages-progress = Se fac imagini din paginile fișierului „{ $name }”, pagina { $done } din { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Pagina { $number }
# The message when the document is made.
notebook-pages-made = { $count ->
    [one] S-a făcut un document cu o pagină
    [few] S-a făcut un document cu { $count } pagini
   *[other] S-a făcut un document cu { $count } de pagini
}
notebook-pages-left-out = { $count ->
    [one] O pagină nu s-a putut desena.
    [few] { $count } pagini nu s-au putut desena.
   *[other] { $count } de pagini nu s-au putut desena.
}
notebook-pages-failed = Din paginile fișierului „{ $name }” nu s-a putut face un document

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Modifică
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = Imaginea a fost modificată

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = Imaginea a fost împărțită în două

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = Împarte paginile…
notebook-split-pages-title = Împarte paginile din „{ $name }”
notebook-split-pages-title-selected = Împarte paginile imaginilor selectate
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = imaginile selectate
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = { $split } din { $count } de împărțit
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] Una nesigură
    [few] { $count } nesigure
   *[other] { $count } nesigure
}
notebook-split-pages-not-sure = Nu este sigur unde e pliul
notebook-split-pages-alike = Același loc pentru toate
notebook-split-pages-order = Ordinea paginilor
notebook-split-pages-left-first = Pagina din stânga întâi
notebook-split-pages-right-first = Pagina din dreapta întâi
notebook-split-pages-cut-away = De tăiat
notebook-split-pages-cut-none = Nimic
notebook-split-pages-cut-little = Puțin
notebook-split-pages-cut-more = Mai mult
notebook-split-pages-go = Împarte
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Împarte această imagine
notebook-split-pages-large = Arată în mare
notebook-split-pages-back = Înapoi la toate imaginile
notebook-split-pages-previous = Imaginea dinainte
notebook-split-pages-next = Imaginea de după
notebook-split-pages-images = Imaginile
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = Se caută pliurile în „{ $name }”, imaginea { $done } din { $count }
notebook-split-working = Se împart paginile din „{ $name }”, imaginea { $done } din { $count }
notebook-split-failed = Paginile din „{ $name }” nu s-au putut împărți
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (pagini)
notebook-split-pages-stack = Pagini
notebook-split-left-whole = { $count ->
    [one] O imagine nu s-a putut împărți și stă în el întreagă.
    [few] { $count } imagini nu s-au putut împărți și stau în el întregi.
   *[other] { $count } de imagini nu s-au putut împărți și stau în el întregi.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Îndreaptă fiecare pagină

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = Se modifică imaginile din „{ $name }”, imaginea { $done } din { $count }
notebook-edit-all-failed = Imaginile din „{ $name }” nu s-au putut modifica
notebook-edit-all-done = { $count ->
    [one] O imagine a fost modificată
    [few] { $count } imagini au fost modificate
   *[other] { $count } de imagini au fost modificate
}
notebook-edit-all-left = { $count ->
    [one] O imagine nu s-a putut modifica și a rămas cum era.
    [few] { $count } imagini nu s-au putut modifica și au rămas cum erau.
   *[other] { $count } de imagini nu s-au putut modifica și au rămas cum erau.
}

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = Fragmente devine Primite
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [one] Ce vine din afară este acum un document, în dosarul Primite. Din singurul lucru din Fragmente se face un document acolo.
    [few] Ce vine din afară este acum un document, în dosarul Primite. Din cele { $count } fragmente și teancuri din Fragmente se fac documente acolo: dintr-un fragment un document, dintr-un teanc un document cu fragmentele lui ca elemente.
   *[other] Ce vine din afară este acum un document, în dosarul Primite. Din cele { $count } de fragmente și teancuri din Fragmente se fac documente acolo: dintr-un fragment un document, dintr-un teanc un document cu fragmentele lui ca elemente.
}
notebook-converting-not-kept = Etichetele lor, textele de început, asocierile dintre fragmente și locul lor pe suprafață nu se păstrează. Fiecare text, imagine și sursă se păstrează.
notebook-converting-looking = Se citesc Fragmentele
notebook-converting-waiting = Se așteaptă celelalte calculatoare ale dumneavoastră, ca nimic să nu fie convertit de două ori
notebook-converting-go-on = Convertește fără așteptare
notebook-converting-going = Se convertesc Fragmentele: { $done } din { $count }
# Said after the converting, over a list of the names of the snippets and stacks that could not be made documents.
notebook-converting-failed-title = { $count ->
    [one] Un lucru din Fragmente nu s-a putut converti
    [few] { $count } lucruri din Fragmente nu s-au putut converti
   *[other] { $count } de lucruri din Fragmente nu s-au putut converti
}
notebook-converting-failed-message = Fragmentele rămân pe acest calculator cum erau.
