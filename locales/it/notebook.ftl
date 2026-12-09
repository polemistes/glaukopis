# Snippets, which was the notebook: what is collected outside all projects, each thing a snippet (record 0101).

## The place in the row, and the page

notebook-title = Ritagli
notebook-notes = Ritagli
notebook-note = Ritaglio
notebook-search = Cerca nei ritagli
notebook-search-clear = Azzera la ricerca
notebook-new-note = Nuovo ritaglio
notebook-add-files = Aggiungi file…
notebook-add-files-title = Aggiungi file a Ritagli
notebook-empty = Ancora nessun ritaglio
    .text = Raccogli qui ciò che capita, fuori da tutti i progetti: parole, immagini e file, ciascuno un ritaglio che ricorda da dove viene.
notebook-unreadable = I ritagli non si sono potuti leggere
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = I ritagli sono stati scritti da una versione più recente di Glaukopis. Aggiorna Glaukopis per aprirli.
# Shown in place of the snippets the first time they are opened in this version, while a round of the synchronization is waited for, so that they are made into elements from what the other computers wrote.
notebook-waiting = In attesa degli altri computer
notebook-waiting-open = Apri senza aspettare
notebook-nothing-found = Nessun ritaglio trovato
notebook-empty-note = Ritaglio vuoto
# What a stack is called that has no name.
notebook-stack = Pila
notebook-resize-list = Larghezza dell'elenco dei ritagli
notebook-choose = Scegli un ritaglio, o creane uno nuovo
notebook-selected = { $count ->
    [one] { $count } ritaglio selezionato
    [many] { $count } ritagli selezionati
   *[other] { $count } ritagli selezionati
}
notebook-deleted = { $count ->
    [one] Ritaglio eliminato
    [many] { $count } ritagli eliminati
   *[other] { $count } ritagli eliminati
}
notebook-redo = Ripeti
notebook-name = Nome
notebook-write = Scrivi, o incolla ciò che hai trovato
notebook-went-text = testo
notebook-went-quotation = citazione
notebook-went-figure = immagine
notebook-went-reference = riferimento
notebook-went-file = file
notebook-went-element = elemento
# How a folder is shown: as its surface, or as a list.
notebook-shown-as = Mostrata come
notebook-surface = Tavolo
notebook-list = Elenco
notebook-close-note = Chiudi il ritaglio
notebook-resize-note = Larghezza del ritaglio
notebook-box-empty = Nessun ritaglio in questa cartella
# What the plugin for Firefox handed over has arrived.
notebook-arrived = Aggiunto a Ritagli
notebook-arrived-from = Aggiunto a Ritagli: { $title }
notebook-arrived-many = { $count ->
    [one] Una cosa aggiunta a Ritagli
    [many] { $count } cose aggiunte a Ritagli
   *[other] { $count } cose aggiunte a Ritagli
}

## A snippet and its text

# The first folder of Snippets, named so in the copy of Snippets written as Org until it is given a name.
notebook-org-first-box = Da ordinare

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Apri { $name }
notebook-file-not-here = Il file non è su questo dispositivo

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Alcuni file non si sono potuti aggiungere

# Words selected in a file read in Glaukopis, or a part of a page marked, sent to Snippets as a new snippet.
notebook-from-file-added = Aggiunto a Ritagli
notebook-from-file-not-added = Non si è potuto aggiungere a Ritagli

# A picture pasted or dropped into the text of a snippet, which holds text only, made a snippet of its own beside it.
notebook-picture-beside = L'immagine è un ritaglio a sé

## Sources

notebook-source-none = Nessuna fonte
# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° E
notebook-source-west = { $degrees }° O

notebook-sources = Fonti
notebook-source = Fonte
notebook-source-sort = Che cos'è
notebook-source-web = Pagina web
notebook-source-reference = Riferimento
notebook-source-other = Altro
notebook-source-url = Indirizzo
notebook-source-page-title = Titolo
notebook-source-choose-reference = Scegli un riferimento…
notebook-source-place = Luogo
notebook-source-words = Da dove viene
notebook-source-file-name = Nome
notebook-source-file-changed = Ultima modifica
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Scattata
notebook-source-file-where = Dove
notebook-source-make-reference = Crea un riferimento
notebook-source-in-library = Nella biblioteca:
notebook-source-passages = Passi presi da qui
notebook-source-changed = Cambiato da quando è stato preso. Diceva:
notebook-source-bring-back = Riporta indietro
notebook-source-own-words = Parole mie
# A source that is an element of another project, which this was copied from (record 0142).
notebook-source-element-line = { $name }, in { $project }
notebook-source-element-project = Progetto
notebook-source-element = Elemento
notebook-source-copied = Copiato

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Da
notebook-about = Informazioni
notebook-source-add = Aggiungi una fonte
# Of a web page: the day it was read.
notebook-source-read = Letta
notebook-about-made = Raccolto
# The way a snippet came: one of notebook-way-….
notebook-about-way = Arrivato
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
notebook-way-window = Finestra di un ritaglio
notebook-way-shared = Condiviso su un telefono
notebook-way-camera = Fotocamera di un telefono
notebook-way-screen = Ritagliato dallo schermo
notebook-way-read = Letto in un file
notebook-way-import = Importato

## Folders and tags (the folders are the boxes of the code: record 0159)

notebook-all-notes = Tutti i ritagli
notebook-boxes = Cartelle
# The first folder, where everything lands, until it is given a name.
notebook-box-unsorted = Da ordinare
notebook-box-new = Nuova cartella
notebook-box-name = Nome della cartella
notebook-box-receives = Ricevi i ritagli qui
# On the row of the folder that receives what comes from outside (a snippet from the plugin, a cut of the screen, what a phone shares): one word beside its name, which marks it as that folder.
notebook-box-receiving = Riceve
notebook-box-delete-title = Eliminare «{ $name }»?
notebook-box-delete-message = { $count ->
    [one] Il ritaglio che contiene va in «{ $first }».
    [many] I { $count } ritagli che contiene vanno in «{ $first }».
   *[other] I { $count } ritagli che contiene vanno in «{ $first }».
}
notebook-move-to = Sposta in
notebook-tags = Tag
notebook-tag-name = Nome del tag
notebook-tag-remove = Rimuovi da tutti i ritagli
notebook-tag-remove-title = Rimuovere «{ $tag }» da tutti i ritagli?
notebook-tag-remove-message = { $count ->
    [one] Un ritaglio ce l'ha.
    [many] { $count } ritagli ce l'hanno.
   *[other] { $count } ritagli ce l'hanno.
}
notebook-tag-merge-title = Rinominare «{ $from }» in «{ $to }»?
notebook-tag-merge-message = «{ $from }» e «{ $to }» diventeranno un solo tag.
notebook-tags-off = Mostra tutti, qualunque siano i loro tag
# The field under the name of a snippet, where a tag is added.
notebook-tag-add = Aggiungi un tag
notebook-tag-take-away = Rimuovi «{ $tag }»
# The button beside a tag in the filter, which opens its menu.
notebook-tag-menu = Altro per { $tag }
notebook-tags-offered = Tag
notebook-join = Unisci
notebook-joined = { $count ->
    [one] { $count } ritaglio unito
    [many] { $count } ritagli uniti
   *[other] { $count } ritagli uniti
}

## The surface

notebook-surface-new-note-here = Nuovo ritaglio qui

## Stacks (docs/plans/snippets-and-stacks.md, stage 2)

# The command that makes one stack of the snippets and stacks selected; notebook-stack is the name of a stack that has none.
notebook-make-stack = Impila
notebook-take-apart = Disfa
notebook-take-out = Togli dalla pila
notebook-stack-fold = Ripiega
notebook-stack-unfold = Dispiega
notebook-stack-menu = Menu
notebook-stack-count = { $count ->
    [one] Un ritaglio
    [many] { $count } ritagli
   *[other] { $count } ritagli
}
notebook-stack-deleted = { $count ->
    [one] Pila eliminata
    [many] { $count } pile eliminate
   *[other] { $count } pile eliminate
}
# Snippets and stacks deleted together.
notebook-deleted-together = { $count } ritagli e pile eliminati
# A snippet in a list that is searched or filtered, which lies in a stack.
notebook-in-stack = In { $name }
# A stack shown at the right: the stacks it lies in, and its folder.
notebook-stack-path = Dove sta la pila
notebook-stack-name = Nome della pila
notebook-stack-empty = Niente in questa pila

## Finding, and starting texts

# How the list of snippets is sorted, in a menu at a button beside the filters: what it is sorted by, then which way.
notebook-sort = Ordina
notebook-sort-made = Per data di raccolta
notebook-sort-name = Per nome
notebook-sort-newest = Prima i più recenti
notebook-sort-oldest = Prima i più vecchi
notebook-sort-a-z = Dalla A alla Z
notebook-sort-z-a = Dalla Z alla A

# The filters of the list, in a window at a button beside the field that finds.
notebook-filters = Filtra
notebook-filters-on = { $count ->
    [one] Filtri: { $count } attivo
    [many] Filtri: { $count } attivi
   *[other] Filtri: { $count } attivi
}
notebook-filter-kind = Tipo
notebook-filter-kind-all = Tutti
notebook-filter-text = Testo
notebook-filter-image = Immagine
notebook-filter-link = Un collegamento a un altro ritaglio
notebook-filter-collected = Raccolto
notebook-filter-from = Da
notebook-filter-to = A
notebook-filter-came = Da
notebook-filter-web = Una pagina web
notebook-filter-reference = Un riferimento
notebook-filter-file-source = Un file
notebook-filter-other = Altro
notebook-filter-no-source = Nessuna fonte
notebook-filter-unseen = Non ancora guardato
notebook-filter-clear = Azzera i filtri
notebook-nothing-passes = Nessun ritaglio in vista passa i filtri.
# A snippet taken in that has not been looked at: the dot before its name.
notebook-unseen = Non ancora guardato
# Words read in the images of snippets, kept for finding.
notebook-read-text = Leggi il testo
notebook-read-again = Leggi di nuovo
notebook-text-read = Testo letto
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
notebook-make-text = Ricava il testo
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (testo)
notebook-made-text = { $count ->
    [one] È stato creato un ritaglio di testo
    [many] Sono stati creati { $count } ritagli di testo
   *[other] Sono stati creati { $count } ritagli di testo
}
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
notebook-pdf-left-out = { $count ->
    [one] Un'immagine non si è potuta trasformare in pagina.
    [many] { $count } immagini non si sono potute trasformare in pagine.
   *[other] { $count } immagini non si sono potute trasformare in pagine.
}
notebook-pdf-failed = Non si è potuto creare un PDF di { $name }

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Senza i suoi dettagli
notebook-without-details-done = Il ritaglio mostra { $name }
notebook-without-details-nothing = Il file non dice nulla di sé che si possa togliere
notebook-without-details-failed = La copia senza i suoi dettagli non si è potuta fare
# Starting texts: a new snippet that begins with lines given.
notebook-new-note-from = Nuovo ritaglio da un testo di partenza
# In the menu of the + of Snippets: a part of the screen cut as an image snippet (record 0164).
notebook-starts = Testi di partenza…
notebook-starts-title = Testi di partenza
notebook-start-new = Nuovo
notebook-start-unnamed = Senza nome
notebook-start-name = Nome
notebook-start-lines = Righe
notebook-start-kind = Le sue righe sono
notebook-start-up = Sposta su
notebook-start-down = Sposta giù
notebook-start-none = Ancora nessun testo di partenza.
notebook-start-delete-title = Eliminare «{ $name }»?
notebook-start-delete-message = I ritagli cominciati da esso restano come sono.

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are snippets (notebook-import-done).
notebook-import = Importa note…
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
notebook-import-to-know = Da sapere
notebook-import-unread = Questo non si è potuto leggere come note.
notebook-import-do = Importa
notebook-import-reading = Lettura { $done } di { $count }: { $name }
notebook-import-stop = Ferma
notebook-import-done = { $count ->
    [one] Un ritaglio importato in «{ $box }»
    [many] { $count } ritagli importati in «{ $box }»
   *[other] { $count } ritagli importati in «{ $box }»
}
notebook-import-nothing = Non si è trovato nulla da importare
notebook-import-problems = { $count ->
    [one] Una cosa non si è potuta leggere: { $first }
    [many] { $count } cose non si sono potute leggere: { $first }
   *[other] { $count } cose non si sono potute leggere: { $first }
}

## The list in the document pane, and what goes into a text

notebook-between = Tra i lati e i ritagli
notebook-pane-find = Trova un ritaglio
notebook-pane-open = Apri Ritagli
notebook-pane-unread = I ritagli non si sono potuti leggere
notebook-pane-empty = Ancora nessun ritaglio
notebook-pane-nothing-found = Nessun ritaglio contiene queste parole
notebook-pane-drag = Trascina un ritaglio o una pila fra gli elementi, o in un testo.
notebook-pane-put-into-text = Metti nel testo
# A text snippet put into the text as paragraphs of the kind Quotation, with the citation of its sources.
notebook-pane-put-quotation = Metti come citazione
notebook-pane-open-note = Apri in Ritagli
notebook-pane-a-picture = Un'immagine
# A source made a reference of the library, as what was taken from it went into a text.
notebook-pane-reference-made = Aggiunto alla biblioteca: { $title }
notebook-pane-reference-not-made = { $source } non si è potuto aggiungere alla biblioteca
notebook-pane-picture-not-moved = { $name } non si è potuto mettere fra i file della biblioteca
notebook-pane-file-not-into-text = Un file non va in un testo
notebook-pane-not-into-text = Il ritaglio non si è potuto mettere nel testo
notebook-pane-not-into-map = I ritagli non si sono potuti mettere nella mappa
notebook-into-snippets-failed = Gli elementi non si sono potuti mettere in Ritagli

## The window of a snippet of its own (record 0109)

notebook-note-window-placeholder = Scrivi un ritaglio
notebook-note-window-send = A Ritagli
notebook-note-window-add-file = Aggiungi un file…
# A button in the row of the window of a snippet: takes away everything written in the snippet, so that it is empty. Undo brings it back.
notebook-note-window-clear = Svuota il ritaglio
notebook-note-window-not-sent = Il ritaglio non si è potuto aggiungere a Ritagli
# Said in a window of a snippet that stays when its snippet is sent, as on a phone, whose one window cannot go: the field is empty again.
notebook-note-window-sent = Il ritaglio è stato mandato a Ritagli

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
notebook-pages-to-snippets = Pagine a Ritagli…
notebook-pages-title = Pagine di «{ $name }» a Ritagli
# Under the title of the dialog.
notebook-pages-beside = Viene creata una pila, con un ritaglio per ogni pagina.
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
notebook-pages-resolution = Risoluzione, in punti per pollice
# Under the resolution.
notebook-pages-scans = Una pagina che è una scansione tiene l'immagine che è.
notebook-pages-go = Crea la pila
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Creazione delle immagini delle pagine di «{ $name }»…
notebook-pages-progress = Creazione delle immagini delle pagine di «{ $name }», pagina { $done } di { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Pagina { $number }
# The message when the stack is made.
notebook-pages-made = { $count ->
    [one] È stata creata una pila di una pagina
    [many] È stata creata una pila di { $count } pagine
   *[other] È stata creata una pila di { $count } pagine
}
notebook-pages-left-out = { $count ->
    [one] Una pagina non si è potuta disegnare.
    [many] { $count } pagine non si sono potute disegnare.
   *[other] { $count } pagine non si sono potute disegnare.
}
notebook-pages-failed = Le pagine di «{ $name }» non si sono potute trasformare in una pila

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
notebook-split-made = { $count ->
    [one] È stata creata una pila di una pagina
    [many] È stata creata una pila di { $count } pagine
   *[other] È stata creata una pila di { $count } pagine
}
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
# In the menu of what is chosen on the surface of Snippets: it lies there no more, and is kept where it was.
notebook-remove-from-surface = Togli dal tavolo
# In the middle of the surface of Snippets where nothing lies on it.
notebook-surface-empty = Trascina qui ritagli e pile dall'elenco.
# A stack shown at the right of the page, as a stack, as text or as a diagram.
notebook-stack-as-stack = Pila
notebook-stack-as-text = Testo
notebook-stack-as-diagram = Diagramma
