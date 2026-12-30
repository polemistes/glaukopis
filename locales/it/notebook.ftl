# Snippets, which was the notebook: what is collected outside all documents, each thing a snippet (record 0101).

## What is said of it, and of what arrives

notebook-title = Ritagli
# Said where what waits to be taken in could not be made documents.
notebook-unreadable = Ciò che è arrivato non si è potuto leggere
# Said under notebook-unreadable of a text written in the window Quick document, by an earlier version or a later one: no document is made of it, and it is tried again at the next start.
notebook-note-unreadable = Un documento rapido contiene qualcosa che questa versione di Glaukopis non sa leggere. È conservato, e nulla vi è cambiato.
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = I ritagli sono stati scritti da una versione più recente di Glaukopis. Aggiorna Glaukopis per aprirli.
notebook-redo = Ripeti
notebook-name = Nome
notebook-write = Scrivi, o incolla ciò che hai trovato
# What came from outside has arrived: from the plugin for Firefox, the window a thing is written in by itself, a cut of the screen, a phone.
notebook-arrived = Aggiunto a In arrivo
notebook-arrived-from = Aggiunto a In arrivo: { $title }
notebook-arrived-many = { $count ->
    [one] Una cosa aggiunta a In arrivo
    [many] { $count } cose aggiunte a In arrivo
   *[other] { $count } cose aggiunte a In arrivo
}

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Apri { $name }
notebook-file-not-here = Il file non è su questo dispositivo

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Alcuni file non si sono potuti aggiungere

# Words selected in a file read in Glaukopis, or a part of a page marked, could not be made a document in the Inbox.
notebook-from-file-not-added = Non si è potuto aggiungere a In arrivo

## Sources

# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° E
notebook-source-west = { $degrees }° O

notebook-source-reference = Riferimento
notebook-source-url = Indirizzo
notebook-source-page-title = Titolo
notebook-source-place = Luogo
notebook-source-words = Fonte
notebook-source-file-name = Nome
notebook-source-file-changed = Ultima modifica
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Scattata
notebook-source-file-where = Dove
notebook-source-element-project = Documento
notebook-source-element = Elemento
notebook-source-copied = Copiato

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Da
notebook-about = Informazioni
# Of a web page: the day it was read.
notebook-source-read = Letta
# The way a snippet came: one of notebook-way-….
notebook-about-way = Tramite
# Of a snippet imported from another program: the program.
notebook-about-program = Programma
notebook-about-device = Dispositivo
notebook-about-writer = Raccolto da
# Of a thing shared on a phone: the app it came from.
notebook-about-app = App
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Finestra
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
notebook-about-camera = Fotocamera
# Of an image: its width and height in pixels.
notebook-about-pixels = Dimensioni
# Of a photograph: which way the camera was held.
notebook-about-turned = Orientamento
notebook-about-caption = Didascalia
notebook-way-written = Scritto qui
notebook-way-pasted = Incollato
notebook-way-file = Un file
notebook-way-selection = Selezione in Firefox
notebook-way-area = Parte di una pagina in Firefox
notebook-way-image = Immagine in Firefox
notebook-way-page = Pagina in Firefox
notebook-way-window = Documento rapido
notebook-way-shared = Condiviso su un telefono
notebook-way-camera = Fotocamera di un telefono
notebook-way-screen = Ritagliato dallo schermo
notebook-way-read = Letto in un file
notebook-way-import = Importato

## Folders and tags (the folders are the boxes of the code: record 0159)

## The words read in pictures, and what is made of them

# Words read in the images of snippets, kept for finding.
notebook-read-text = Leggi il testo
notebook-reading = { $count ->
    [one] Lettura di { $name }…
    [many] Lettura di { $name } ({ $done } di { $count })…
   *[other] Lettura di { $name } ({ $done } di { $count })…
}
notebook-reading-stop = Ferma
notebook-read-done = { $count ->
    [one] Il testo dell'immagine è stato letto
    [many] Il testo di { $count } immagini è stato letto
   *[other] Il testo di { $count } immagini è stato letto
}
notebook-read-failed = Il testo di { $name } non si è potuto leggere
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = Converti in testo
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (testo)
notebook-made-text-none = In queste immagini non si è letta nessuna parola
notebook-make-pdf = Crea un PDF
notebook-making-pdf = { $count ->
    [one] Creazione di un PDF di { $name }…
    [many] Creazione di un PDF di { $name } ({ $done } di { $count })…
   *[other] Creazione di un PDF di { $name } ({ $done } di { $count })…
}
notebook-pdf-made = { $count ->
    [one] È stato creato un PDF di una pagina
    [many] È stato creato un PDF di { $count } pagine
   *[other] È stato creato un PDF di { $count } pagine
}
notebook-pdf-without-words = Sotto le pagine non ci sono parole: Tesseract, che le legge, non è installato.
notebook-pdf-failed-pages = { $count ->
    [one] Le parole di una pagina non si sono potute leggere.
    [many] Le parole di { $count } pagine non si sono potute leggere.
   *[other] Le parole di { $count } pagine non si sono potute leggere.
}
notebook-pdf-failed = Non si è potuto creare un PDF di { $name }

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Togli i metadati
notebook-without-details-nothing = Nessun metadato da togliere
notebook-without-details-failed = I metadati non si sono potuti togliere

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are documents (notebook-import-done).
notebook-import-title = Importa note
notebook-import-folder = Una cartella…
notebook-import-file = Un file…
notebook-import-programs = Una cartella di Obsidian, Joplin, Notion, Bear, Google Keep o OneNote, o con Markdown e testo; un file di Evernote (.enex) o di OneNote (.one), o un solo file Markdown.
notebook-import-choose-folder = Scegli una cartella di note
notebook-import-choose-file = Scegli un file di note
notebook-import-filter = Note
notebook-import-kind = { $kind ->
    [obsidian] Note di Obsidian
    [joplin] Note di Joplin
    [notion] Note di Notion
    [bear] Note di Bear
    [evernote] Note di Evernote
    [keep] Note di Google Keep
    [onenote] Note di OneNote
   *[markdown] File Markdown e di testo
}
notebook-import-count = { $count ->
    [one] Una nota
    [many] { $count } note
   *[other] { $count } note
}
notebook-import-files = { $count ->
    [0] nessuna immagine né file
    [one] un'immagine o un file
    [many] { $count } immagini e file
   *[other] { $count } immagini e file
}
notebook-import-none = Qui non si sono trovate note.
notebook-import-to-know = Osservazioni
notebook-import-unread = Questo non si è potuto leggere come note.
notebook-import-do = Importa
notebook-import-reading = Lettura { $done } di { $count }: { $name }
# While a document is made of each note that was read.
notebook-import-making = Creazione dei documenti…
notebook-import-stop = Ferma
notebook-import-done = { $count ->
    [one] Un documento importato in { $folder }
    [many] { $count } documenti importati in { $folder }
   *[other] { $count } documenti importati in { $folder }
}
notebook-import-nothing = Non si è trovato nulla da importare
notebook-import-problems = { $count ->
    [one] Una cosa non si è potuta leggere: { $first }
    [many] { $count } cose non si sono potute leggere: { $first }
   *[other] { $count } cose non si sono potute leggere: { $first }
}

## The files of what was taken in, put among the library's

notebook-pane-picture-not-moved = { $name } non si è potuto mettere tra i file

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

# The title of the window.
notebook-note-window-title = Documento rapido
notebook-note-window-placeholder = Scrivi un documento rapido
notebook-note-window-send = Manda a In arrivo
notebook-note-window-add-file = Aggiungi un file…
# A button in the row of the window: takes away everything written in it, so that it is empty. Undo brings it back.
notebook-note-window-clear = Svuota
notebook-note-window-not-sent = Non si è potuto mettere nella cartella In arrivo
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = Mandato a In arrivo

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] Messo in File
    [many] { $count } file messi in File
   *[other] { $count } file messi in File
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = { $name } non si è potuto mettere in File

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Autore
# When the page was published, as the page wrote it.
notebook-about-published = Pubblicazione
# The name of the website.
notebook-about-site = Sito
notebook-about-language = Lingua
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Indirizzo delle parole
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Indirizzo dell'immagine

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-inbox = Manda le pagine a In arrivo…
notebook-pages-title = Manda le pagine di «{ $name }» a In arrivo
# Under the title of the dialog.
notebook-pages-beside = Si crea un documento, con un elemento per ogni pagina.
notebook-pages-range = Pagine
notebook-pages-counting = Conto delle pagine…
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [one] Tutte, una pagina
    [many] Tutte le { $count } pagine
   *[other] Tutte le { $count } pagine
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = Da
notebook-pages-to = a
notebook-pages-resolution = Risoluzione (dpi)
# Under the resolution.
notebook-pages-scans = Le pagine che sono scansioni tengono la loro immagine originale.
notebook-pages-go = Crea il documento
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Creazione delle immagini delle pagine di «{ $name }»…
notebook-pages-progress = Creazione delle immagini delle pagine di «{ $name }», pagina { $done } di { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Pagina { $number }
# The message when the document is made.
notebook-pages-made = { $count ->
    [one] È stato creato un documento di una pagina
    [many] È stato creato un documento di { $count } pagine
   *[other] È stato creato un documento di { $count } pagine
}
notebook-pages-left-out = { $count ->
    [one] Una pagina non si è potuta disegnare.
    [many] { $count } pagine non si sono potute disegnare.
   *[other] { $count } pagine non si sono potute disegnare.
}
notebook-pages-failed = Non si è potuto creare un documento dalle pagine di «{ $name }»

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Modifica
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = L'immagine è stata modificata

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = L'immagine è stata divisa in due

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = Dividi le pagine…
notebook-split-pages-title = Dividi le pagine di «{ $name }»
notebook-split-pages-title-selected = Dividi le pagine delle immagini selezionate
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = le immagini selezionate
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = { $split } di { $count } da dividere
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] Una incerta
    [many] { $count } incerte
   *[other] { $count } incerte
}
notebook-split-pages-not-sure = Non si sa con certezza dove sia la piega
notebook-split-pages-alike = Lo stesso punto per tutte
notebook-split-pages-order = Ordine delle pagine
notebook-split-pages-left-first = Prima la pagina sinistra
notebook-split-pages-right-first = Prima la pagina destra
notebook-split-pages-cut-away = Taglia via
notebook-split-pages-cut-none = Niente
notebook-split-pages-cut-little = Poco
notebook-split-pages-cut-more = Di più
notebook-split-pages-go = Dividi
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Dividi questa immagine
notebook-split-pages-large = Mostra grande
notebook-split-pages-back = Torna a tutte le immagini
notebook-split-pages-previous = L'immagine prima
notebook-split-pages-next = L'immagine dopo
notebook-split-pages-images = Le immagini
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = Ricerca delle pieghe in «{ $name }», immagine { $done } di { $count }
notebook-split-working = Divisione delle pagine di «{ $name }», immagine { $done } di { $count }
notebook-split-failed = Le pagine di «{ $name }» non si sono potute dividere
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (pagine)
notebook-split-pages-stack = Pagine
notebook-split-left-whole = { $count ->
    [one] Un'immagine non si è potuta dividere, e vi sta intera.
    [many] { $count } immagini non si sono potute dividere, e vi stanno intere.
   *[other] { $count } immagini non si sono potute dividere, e vi stanno intere.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Raddrizza ogni pagina

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = Modifica delle immagini di «{ $name }», immagine { $done } di { $count }
notebook-edit-all-failed = Le immagini di «{ $name }» non si sono potute modificare
notebook-edit-all-done = { $count ->
    [one] Un'immagine è stata modificata
    [many] { $count } immagini sono state modificate
   *[other] { $count } immagini sono state modificate
}
notebook-edit-all-left = { $count ->
    [one] Un'immagine non si è potuta modificare, ed è com'era.
    [many] { $count } immagini non si sono potute modificare, e sono come erano.
   *[other] { $count } immagini non si sono potute modificare, e sono come erano.
}

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = Ritagli diventa In arrivo
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [one] Ciò che viene da fuori ora è un documento, nella cartella In arrivo. L'unica cosa in Ritagli vi diventa un documento.
    [many] Ciò che viene da fuori ora è un documento, nella cartella In arrivo. I { $count } ritagli e pile in Ritagli vi diventano documenti: un ritaglio un documento, una pila un documento con i suoi ritagli come elementi.
   *[other] Ciò che viene da fuori ora è un documento, nella cartella In arrivo. I { $count } ritagli e pile in Ritagli vi diventano documenti: un ritaglio un documento, una pila un documento con i suoi ritagli come elementi.
}
notebook-converting-not-kept = I loro tag, i testi di partenza, le associazioni tra ritagli e il posto che avevano sul tavolo non si conservano. Ogni testo, immagine e fonte sì.
notebook-converting-looking = Lettura di Ritagli
notebook-converting-waiting = In attesa degli altri tuoi computer, perché nulla sia convertito due volte
notebook-converting-go-on = Converti senza aspettare
notebook-converting-going = Conversione di Ritagli: { $done } di { $count }
# Said after the converting, over a list of the names of the snippets and stacks that could not be made documents.
notebook-converting-failed-title = { $count ->
    [one] Una cosa in Ritagli non si è potuta convertire
    [many] { $count } cose in Ritagli non si sono potute convertire
   *[other] { $count } cose in Ritagli non si sono potute convertire
}
notebook-converting-failed-message = Ritagli resta su questo computer com'era.
