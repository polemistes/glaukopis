# The documents: the list of them, and what is done with them.

home-join = Entra in un documento condiviso
home-from-document = Importa un documento…
home-new = Nuovo documento

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Altro
home-search = Trova un documento
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Cerca in
home-search-last = Cerca nell'ultimo documento
home-search-none = Nessun documento ha quel nome.
home-list-none = Non ci sono documenti.

## Folders of documents

home-new-folder = Nuova cartella
home-folder-rename-title = Rinomina la cartella
home-folder-name-placeholder = Nome della cartella
home-folder-name-missing = Dai un nome alla cartella.
home-menu-move = Sposta nella cartella
home-menu-out = Fuori dalle cartelle
home-folder-open-at-start = Dispiegata all'avvio
home-folder-delete-title = Eliminare la cartella «{ $name }»?
home-folder-delete-message = Le cartelle e i documenti che contiene sono conservati: salgono dove stava la cartella.
home-folder-delete-confirm = Elimina la cartella
home-folder-failed = Questo non si è potuto fare con la cartella
home-moved-to = «{ $name }» è stato spostato in { $folder }
home-moved-out = «{ $name }» ora non è in nessuna cartella
home-move-failed = Il documento non si è potuto spostare

## The pane at the left, which shows one of three lists

home-lists = Documenti, riferimenti e file
home-list-documents = Documenti
home-list-references = Riferimenti
home-list-files = File
home-pane = L'elenco dei documenti
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = L'elenco
home-pane-between = Tra l'elenco e la vista
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Ora è aperto
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Apri accanto
home-enter-beside = Entra accanto
home-enter = Entra
home-open = Apri
home-close = Chiudi
home-new-menu = Nuovo documento o cartella, oppure entra in uno o aprine uno
home-start-recent = Aperti di recente
home-fold = Ripiega
home-unfold = Dispiega
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = Non si è potuto leggere
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Ancora vuoto

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = Nuovo documento qui
home-owl-new-folder = Nuova cartella qui

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Un documento con tutti i documenti…
home-map-title = Un documento con tutti i documenti
home-map-about = Un nuovo documento: le cartelle come elementi, e sotto ogni cartella i documenti che contiene.
home-map-name-default = Documenti
home-map-what = Che cosa contiene il documento
home-map-names = Solo i nomi
home-map-names-hint = Un elemento per ogni documento, con la sua descrizione come testo.
home-map-everything = Con tutto ciò che contengono
home-map-everything-hint = Sotto ogni documento tutti i suoi elementi, con i loro nomi e testi.
home-map-note = Le citazioni tengono i loro riferimenti. Un rimando a un'immagine, a una tabella o a una parte non punta a nulla nel nuovo documento, e i commenti restano indietro.
home-map-reading = Lettura di «{ $name }»…
home-map-working = Creazione del documento…
home-map-make = Crea il documento
home-map-failed = Il documento non si è potuto creare

## When there are none yet

home-welcome = Benvenuti in Glaukopis
home-welcome-text = Un programma di scrittura orientato alle idee
home-begin = Comincia un documento

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Altro per { $name }
home-deleted-projects = { $count ->
    [one] { $count } documento eliminato
    [many] { $count } documenti eliminati
   *[other] { $count } documenti eliminati
}

## The menu of a document

home-menu-rename = Rinomina…
home-menu-duplicate = Duplica…
home-menu-history = Versioni precedenti…
home-menu-save-file = Esporta come file…
home-menu-save-org = Esporta come Org…

## Naming a document

home-rename-title = Rinomina il documento
home-duplicate-title = Duplica il documento
home-name = Nome
home-name-placeholder = Nome
home-name-missing = Dai un nome al documento.
home-create = Crea
home-duplicate = Duplica
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, copia
home-failed = Non ha funzionato.

## Deleting a document

home-delete-title = Eliminare «{ $name }»?
home-delete-message = Il documento è spostato nel cestino di Glaukopis, da cui si può riportare indietro. I tuoi riferimenti non sono toccati.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = Il documento è spostato nel cestino di Glaukopis sui tuoi computer, da cui si può riportare indietro.
home-delete-owner = Il documento è spostato nel cestino di Glaukopis, da cui si può riportare indietro. Resta sul server e presso quelli con cui lo condividi; per toglierlo dal server, aprilo e smetti prima di condividerlo.
home-delete-member = Il documento è spostato nel cestino di Glaukopis, da cui si può riportare indietro. Gli altri tengono il loro.
home-delete-confirm = Elimina il documento
home-deleted = «{ $name }» è stato spostato nel cestino
home-delete-failed = Il documento non si è potuto eliminare

## The trash

home-trash-title = Documenti eliminati
home-trash-none = Non ce ne sono.
home-deleted-ago = Eliminato { $ago }
home-restore = Riporta indietro
home-restored = «{ $name }» è di nuovo tra i documenti
home-restore-failed = Il documento non si è potuto riportare indietro
home-purge = Elimina per sempre
home-purge-title = Eliminare «{ $name }» per sempre?
home-purge-message = Ciò che il documento contiene non si potrà più riportare indietro. I tuoi riferimenti non sono toccati.
home-purge-failed = Il documento non si è potuto eliminare

## Earlier versions of a document

home-history-title = Versioni precedenti
home-history-about = Di «{ $name }». Una versione si apre come documento a sé; questo resta com'è.
home-history-none = Non ne è stata ancora conservata nessuna. Una versione è conservata ogni tanto mentre lavori: fitte per ciò che è recente, più rade per ciò che è vecchio.
home-history-open = Apri una copia
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, al { $day }
home-history-unread = Le versioni precedenti non si sono potute leggere
home-history-open-failed = Quella versione non si è potuta aprire

## A document as one file

home-file-open = Importa un file di Glaukopis…
home-file-open-title = Importa un file di Glaukopis
# The kind of file, in the dialog that asks for one.
home-file-filter = Documento di Glaukopis
home-file-save-title = Esporta il documento come file
home-file-saved = «{ $name }» è stato esportato come file
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Esporta «{ $name }»
home-whence = Includi le fonti e i metadati
home-whence-export = Esporta
home-file-save-failed = Il documento non si è potuto esportare come file
home-file-open-failed = Il file di documento non si è potuto importare
home-file-opened = «{ $name }» è stato creato dal file
home-file-opened-added = «{ $name }» è stato creato dal file. { $count ->
    [one] Un'opera è stata aggiunta
    [many] { $count } opere sono state aggiunte
   *[other] { $count } opere sono state aggiunte
} ai tuoi riferimenti.
home-file-problems = { $count ->
    [one] Un'opera non si è potuta portare fra i tuoi riferimenti. È citata com'era nel file.
    [many] { $count } opere non si sono potute portare fra i tuoi riferimenti. Sono citate com'erano nel file.
   *[other] { $count } opere non si sono potute portare fra i tuoi riferimenti. Sono citate com'erano nel file.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Opere citate
home-file-references-about = Prima che «{ $name }» sia creato: hai queste opere fra i tuoi riferimenti, ma non come sono nel file.
home-file-in-file = Nel file
home-file-same-id = Diversa dal tuo riferimento
home-file-merged = Fra i tuoi riferimenti, fusa in questa
home-file-what-to-do = Azione
home-file-keep-library = Tieni la tua
home-file-take-file = Prendi quella del file
home-file-keep-both = Tienile entrambe
home-file-cite-library = Cita la tua
home-file-add-another = Aggiungi quella del file come un'altra opera
home-file-same = { $count ->
    [one] Un'opera è fra i tuoi riferimenti come è nel file.
    [many] { $count } opere sono fra i tuoi riferimenti come sono nel file.
   *[other] { $count } opere sono fra i tuoi riferimenti come sono nel file.
}
home-file-added = { $count ->
    [one] Un'opera non è fra i tuoi riferimenti, e vi viene aggiunta.
    [many] { $count } opere non sono fra i tuoi riferimenti, e vi vengono aggiunte.
   *[other] { $count } opere non sono fra i tuoi riferimenti, e vi vengono aggiunte.
}
home-file-make = Crea il documento

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Importa un file Org…
home-org-open-title = Importa un file Org
# The kind of file, in the dialog that asks for one.
home-org-filter = File Org
home-org-open-failed = Il file Org non si è potuto importare
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
    [one] Ha una citazione sciolta.
    [many] Ha { $count } citazioni sciolte.
   *[other] Ha { $count } citazioni sciolte.
}
home-org-save-title = Scegli la cartella in cui esportare il documento come Org
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = Sostituire { $files }?
home-org-replace-message = La cartella contiene già questo, e andrà perduto.
home-org-replace = Sostituisci
home-org-saved = «{ $name }» è stato esportato come Org
home-org-save-failed = Il documento non si è potuto esportare come Org

## Changes of the home undone and done again
home-redo = Ripeti
# What was undone, as the message of the change said it.
home-undone = Annullato: { $what }
home-undo-failed = Non si è potuto annullare

## What a change of the home says, with a way back
home-renamed = «{ $old }» ora si chiama «{ $name }»
home-project-made = «{ $name }» è stato creato
home-folder-made = La cartella «{ $name }» è stata creata
home-moved-many-to = { $count ->
    [one] { $count } cosa è stata spostata in { $folder }
    [many] { $count } cose sono state spostate in { $folder }
   *[other] { $count } cose sono state spostate in { $folder }
}
home-moved-many-out = { $count ->
    [one] { $count } cosa ora non è in nessuna cartella
    [many] { $count } cose ora non sono in nessuna cartella
   *[other] { $count } cose ora non sono in nessuna cartella
}
home-folder-deleted = La cartella «{ $name }» è stata eliminata; ciò che conteneva è salito al suo posto
home-deleted-many = { $count ->
    [one] { $count } cosa è stata eliminata
    [many] { $count } cose sono state eliminate
   *[other] { $count } cose sono state eliminate
}
home-not-in-trash = Il documento non è più nel cestino.
home-folders-delete-title = { $count ->
    [one] Eliminare { $count } cartella?
    [many] Eliminare { $count } cartelle?
   *[other] Eliminare { $count } cartelle?
}
home-folders-delete-message = Le cartelle e i documenti che contengono sono conservati: salgono dove stavano le cartelle.
home-folders-delete-confirm = Elimina le cartelle
home-delete-many-title = { $count ->
    [one] Eliminare { $count } documento?
    [many] Eliminare { $count } documenti?
   *[other] Eliminare { $count } documenti?
}
home-delete-many-message = I documenti sono spostati nel cestino di Glaukopis, da cui si possono riportare indietro. I tuoi riferimenti non sono toccati.
home-delete-many-message-phone = I documenti sono spostati nel cestino di Glaukopis sui tuoi computer, da cui si possono riportare indietro.
home-delete-many-shared = I documenti sono spostati nel cestino di Glaukopis, da cui si possono riportare indietro. Quelli che condividi restano sul server e presso gli altri.
home-delete-many-confirm = Elimina i documenti

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Condividi…

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Importa una mappa mentale…
home-mindmap-open-title = Importa una mappa mentale
home-mindmap-filter = Mappa mentale (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = La mappa mentale non si è potuta importare
home-menu-save-mindmap = Esporta come mappa mentale…
home-mindmap-save-title = Esporta il documento come mappa mentale
home-mindmap-filter-freeplane = Freeplane e FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = «{ $name }» è stato esportato come mappa mentale
home-mindmap-save-failed = Il documento non si è potuto esportare come mappa mentale
home-mindmap-not-a-map = «{ $name }» non è una mappa mentale di Freeplane, FreeMind o XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = Una parte di ciò che la mappa mentale contiene non ha posto in un documento, ed è stata lasciata fuori:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = Una parte di ciò che il documento contiene non ha posto in una mappa mentale, ed è stata lasciata fuori:
home-mindmap-left-out-images = { $count ->
    [one] Un'immagine
    [many] { $count } immagini
   *[other] { $count } immagini
}
home-mindmap-left-out-pictures = { $count ->
    [one] Un'immagine dentro un testo; la sua didascalia è stata conservata
    [many] { $count } immagini dentro i testi; le loro didascalie sono state conservate
   *[other] { $count } immagini dentro i testi; le loro didascalie sono state conservate
}
home-mindmap-left-out-clouds = { $count ->
    [one] Una nuvola
    [many] { $count } nuvole
   *[other] { $count } nuvole
}
home-mindmap-left-out-summaries = { $count ->
    [one] Un riepilogo
    [many] { $count } riepiloghi
   *[other] { $count } riepiloghi
}
home-mindmap-left-out-boundaries = { $count ->
    [one] Un confine
    [many] { $count } confini
   *[other] { $count } confini
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] Un collegamento a una pagina web o a un file
    [many] { $count } collegamenti a pagine web o a file
   *[other] { $count } collegamenti a pagine web o a file
}
home-mindmap-left-out-icons = { $count ->
    [one] Un'icona o un marcatore che Glaukopis non conosce
    [many] { $count } icone o marcatori che Glaukopis non conosce
   *[other] { $count } icone o marcatori che Glaukopis non conosce
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] Un attributo diverso da Kind, Time e Left out
    [many] { $count } attributi diversi da Kind, Time e Left out
   *[other] { $count } attributi diversi da Kind, Time e Left out
}
home-mindmap-left-out-labels = { $count ->
    [one] Un'etichetta oltre la prima, che è diventata la parte
    [many] { $count } etichette oltre la prima, che è diventata la parte
   *[other] { $count } etichette oltre la prima, che è diventata la parte
}
home-mindmap-left-out-times = { $count ->
    [one] Una datazione che non si è potuta leggere
    [many] { $count } datazioni che non si sono potute leggere
   *[other] { $count } datazioni che non si sono potute leggere
}
home-mindmap-left-out-associations = { $count ->
    [one] Un'associazione a un argomento che non c'è
    [many] { $count } associazioni ad argomenti che non ci sono
   *[other] { $count } associazioni ad argomenti che non ci sono
}
home-mindmap-left-out-references = { $count ->
    [one] Un rimando a un'immagine, a una tabella o a una parte, che lì non ha nulla a cui puntare
    [many] { $count } rimandi a immagini, a tabelle o a parti, che lì non hanno nulla a cui puntare
   *[other] { $count } rimandi a immagini, a tabelle o a parti, che lì non hanno nulla a cui puntare
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Preferiti
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Ordina
home-sort-name = Per nome
home-sort-changed = Per data di modifica
home-sort-a-z = Dalla A alla Z
home-sort-z-a = Dalla Z alla A
home-sort-newest = Prima i più recenti
home-sort-oldest = Prima i più vecchi
home-favourite-add = Aggiungi ai preferiti
home-favourite-remove = Togli dai preferiti

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = Nuova finestra
home-open-window = Apri in una nuova finestra

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = Spostare «{ $name }» in «{ $into }»?
home-into-message = Lì diventa un elemento, con tutto ciò che ha sotto, e non è più un documento a sé. Il documento va nel cestino, da cui si può riportare indietro.
home-into-confirm = Sposta
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = «{ $name }» non si può spostare in un altro documento
home-into-shared-message = È condiviso, e vi scrivono altri. Tieni premuto Ctrl mentre lo trascini per copiarlo.
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = «{ $name }» è stato spostato in «{ $into }»
home-copied-into = «{ $name }» è stato copiato in «{ $into }»
home-moved-many-into = { $count } elementi sono stati spostati in «{ $into }»
home-copied-many-into = { $count } elementi sono stati copiati in «{ $into }»

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = In arrivo
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = Ricevi qui
# On the row of the folder that receives.
home-receives = Riceve
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = «{ $name }» ora è un documento in { $folder }
home-documents-of = { $count } documenti sono stati creati in { $folder }
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = Aggiungi file…
# The title of the system's dialog in which the files are chosen.
home-add-files-title = Aggiungi file
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = Importa note…
