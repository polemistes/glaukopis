# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = I documenti non si sono potuti leggere

## The view of a document

project-open-failed = Il documento non si è potuto aprire
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Il documento non si è potuto aprire.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Questo documento è stato scritto da una versione più recente di Glaukopis. Aggiorna Glaukopis per aprirlo.
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = Questo documento è come lo ha scritto una versione precedente di Glaukopis, e non è stato convertito, perciò non si può aprire. Nulla vi è cambiato.
# The same on a phone, which converts nothing.
project-earlier-phone = Questo documento è stato scritto da una versione precedente di Glaukopis. Aprilo prima su un computer.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Documenti di una versione precedente
project-shaping-message = { $count ->
    [one] Un documento è stato creato con una versione precedente di Glaukopis. Ora viene convertito a questa versione, ed è conservato com'era fra le sue versioni precedenti.
    [many] { $count } documenti sono stati creati con una versione precedente di Glaukopis. Ora vengono convertiti a questa versione, e ciascuno è conservato com'era fra le sue versioni precedenti.
   *[other] { $count } documenti sono stati creati con una versione precedente di Glaukopis. Ora vengono convertiti a questa versione, e ciascuno è conservato com'era fra le sue versioni precedenti.
}
project-shaping-convert = Converti
project-shaping-quit = Esci
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = Esame dei documenti
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = Conversione dei documenti: { $done } di { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = In attesa degli altri tuoi computer, perché nulla di ciò che hanno mandato resti fuori
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
    [one] Un documento non si è potuto convertire
    [many] { $count } documenti non si sono potuti convertire
   *[other] { $count } documenti non si sono potuti convertire
}
project-shaping-failed-message = { $count ->
    [one] È conservato com'era, e si riprova quando lo si apre.
    [many] Sono conservati com'erano, e per ciascuno si riprova quando lo si apre.
   *[other] Sono conservati com'erano, e per ciascuno si riprova quando lo si apre.
}
project-shaping-go-on = Continua
project-fetching = Recupero del documento
project-fetching-on-the-way = Sta arrivando dal server.
project-not-saved = Non salvato
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = Le ultime modifiche in «{ $name }» non si sono potute salvare. Resta aperto finché non lo saranno.
project-redo = Ripeti
project-view-this = Vista di questo documento
project-diagram = Diagramma
project-text = Testo
project-one-at-a-time = Una alla volta
project-side-by-side = Vista divisa
# The menu of the Split view button: what the second side shows.
project-beside-this = Questo elemento, come diagramma e testo
project-beside-element = Un altro elemento…
project-beside-project = Un altro documento…
project-beside-element-title = Accanto: scegli un elemento
project-beside-show = Mostra accanto
project-beside-title = Accanto: scegli un documento
project-close-side = Chiudi la vista
project-references = Riferimenti
project-pictures = Immagini
project-side-tabs = Che cosa mostra il riquadro del documento
project-between-maps = Tra i due lati
project-between-pictures = Tra i lati e le immagini
project-between-references = Tra i lati e il riquadro del documento

## When the sharing ends from the other side

project-unshared = Il documento non è più condiviso
project-unshared-this = Questo documento non è più condiviso
project-left-out = Non sei più tra i collaboratori
project-unshared-unfetched = Non era stato recuperato, perciò su questo computer non ce n'è nulla.
project-unshared-not-removed = Il documento non era stato recuperato, e non si è potuto togliere dall'elenco dei documenti
project-unshared-kept = Chi lo condivideva lo ha tolto dal server. Tieni il documento com'è ora, e puoi continuare a lavorarci per conto tuo.
project-left-out-kept = Tieni il documento com'è ora, e puoi continuare a lavorarci per conto tuo. Ciò che gli altri scrivono d'ora in poi non ti arriva.
project-understood = Ho capito

## Files dropped on the document

project-drop-picture = Lascia cadere un'immagine sull'elemento a cui appartiene
project-cited-in = { $count ->
    [one] Il riferimento è citato in «{ $name }»
    [many] { $count } riferimenti sono citati in «{ $name }»
   *[other] { $count } riferimenti sono citati in «{ $name }»
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] Il riferimento è citato nell'elemento
    [many] { $count } riferimenti sono citati nell'elemento
   *[other] { $count } riferimenti sono citati nell'elemento
}

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Senza titolo
project-where = Dove sei
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Risali a «{ $name }» · Alt+Maiusc+↑
# Up to the element over the one in view: the arrow before the path over a side, the item in the menu of the element in view, and the small round button by it in the diagram.
project-leave-map = Risali a «{ $name }»
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }, condiviso da te
project-badge-joined = { $name }, a cui partecipi
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = Copia in «{ $name }»
project-move-to-project = Sposta in «{ $name }»
project-document-into = Un file al suo interno…
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Da dove viene…
project-from-title = Da dove viene «{ $name }»
project-copied-to = Copiato in «{ $name }»
project-moved-to = Spostato in «{ $name }»
project-other-projects = Altri documenti
project-send-failed = Non si è potuto scrivere in «{ $project }». Qui non è cambiato nulla.
project-send-no-element = L'elemento non è più in quel documento.

## What is done to elements, in the diagram and in the text

project-write-text = Scrivi il suo testo
project-associate = Associa a…
project-leave-out = Non stampato
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = Solo nelle cornici
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Nome come titolo
project-printed-usual = Come dice il documento
project-printed-yes = Mostrato
project-printed-no = Non mostrato
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Imposta come
# Of the top of a project: a part is put in under it.
project-insert-part = Parte
project-set-as-stands = Così com'è
project-set-as-levels = Livelli
project-set-as-others = Altre parti
project-set-as-more = Altro…
project-set-as-own = Una parte tua…
project-set-as-own-title = Una parte tua
project-set-as-own-called = Nome
project-set-as-own-create = Crea
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Numero
project-number-usual = Come lo ha il documento
project-number-yes = Con un numero
project-number-no = Senza numero
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Copia in
project-cut = Taglia
project-join = Unisci
project-joined = { $count ->
    [one] { $count } elemento unito
    [many] { $count } elementi uniti
   *[other] { $count } elementi uniti
}
project-cut-not-removed = Ciò che è stato tagliato è stato incollato, ma non si è potuto togliere dal documento da cui veniva
project-copy = Copia
# Pasting what was copied under the element the menu is of.
project-paste-under = Incolla sotto
project-move-to = Sposta in
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Scegli dove…
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [one] Copia «{ $name }» in
    [many] Copia { $count } elementi in
   *[other] Copia { $count } elementi in
}
project-pick-move-title = { $count ->
    [one] Sposta «{ $name }» in
    [many] Sposta { $count } elementi in
   *[other] Sposta { $count } elementi in
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Copia qui
project-pick-move = Sposta qui
project-pick-find = Trova un elemento per nome
project-pick-none = Nessun elemento ha quel nome
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = Un elemento non può andare dentro sé stesso, né dentro ciò che ha sotto
project-tidy-branch = Riordina questo ramo
project-place-automatically = Colloca automaticamente
project-itself-stays = Il documento stesso resta
project-itself-stays-detail = Elimina il documento dall'elenco.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] «{ $name }» è stato eliminato
    [one] «{ $name }» è stato eliminato, con { $under } elemento sotto
    [many] «{ $name }» è stato eliminato, con { $under } elementi sotto
   *[other] «{ $name }» è stato eliminato, con { $under } elementi sotto
}
project-deleted-many = { $count ->
    [one] { $count } elemento eliminato
    [many] { $count } elementi eliminati
   *[other] { $count } elementi eliminati
}

project-delete-busy-title = Qualcuno sta scrivendo qui
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] sta
    [many] stanno
   *[other] stanno
} lavorando in ciò che verrebbe eliminato. Ciò che vi si scrive ora andrebbe perduto, e non si potrebbe riportare indietro.
project-delete-busy-confirm = Elimina comunque

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Elemento
project-name-placeholder = Nome
project-write-here = Scrivi qui. Digita @ per citare.
project-words = { $count ->
    [one] { $count } parola
    [many] { $count } parole
   *[other] { $count } parole
}
project-read-on = Doppio clic per continuare a leggere
project-left-out-of-document = Non stampato

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Citati
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Usate
# The second choice of both lists.
project-all = Tutto
project-nothing-found = Nulla di trovato
project-edit-reference = Modifica il riferimento…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Aggiungi riferimenti
project-which-references = Quali riferimenti
project-search-references = Cerca riferimenti
project-library-empty = Ancora nessun riferimento
project-library-empty-hint = Aggiungi un riferimento, o importa quelli che hai.
project-no-references = Ancora nessun riferimento
project-no-references-hint = Ciò che citi scrivendo è elencato qui. Per citare, scegli Cita sopra il testo, o digita @.
project-cited-in-heading = Citato in
project-not-cited = Non citato in questo documento.
project-references-drag = Trascina un riferimento in un testo per citarlo lì, o su un elemento per citarlo alla fine del suo testo.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } in questo documento non è fra i tuoi riferimenti.
    [many] { $count } in questo documento non sono fra i tuoi riferimenti.
   *[other] { $count } in questo documento non sono fra i tuoi riferimenti.
}
project-open-picture = Apri…
project-put-into-text = Mettila nel testo
project-add-pictures = Aggiungi immagini da file
project-which-pictures = Quali immagini
project-search-pictures = Cerca immagini
project-a-picture = Un'immagine
project-not-on-computer = Non su questo computer
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Nessuna descrizione
project-no-pictures = Ancora nessuna immagine
project-no-pictures-hint = Qui sono elencate le immagini nei testi del documento. Tutte le immagini fra i tuoi file sono sotto Tutto.
project-pictures-drag = Trascina un'immagine in un testo per metterla lì, o su un elemento per metterla alla fine del suo testo.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } in questo documento non è su questo computer.
    [many] { $count } in questo documento non sono su questo computer.
   *[other] { $count } in questo documento non sono su questo computer.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } elemento
    [many] { $count } elementi
   *[other] { $count } elementi
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } è qui
project-link-placeholder = Parole
project-link-label = Parole dell'associazione
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Freccia
project-link-arrow-none = Nessuna
# An arrow that points at the element named.
project-link-arrow-to = Verso «{ $name }»
project-link-arrow-both = Nei due sensi
project-link-colour = Colore
project-link-colour-none = Nessuno

## A copy and its original.
copy-title = La copia e il suo originale
copy-from = Copiato da «{ $name }»
copy-original-changed = L'originale è cambiato da quando è stato copiato, o da quando lo si è visto l'ultima volta.
copy-original-same = L'originale è com'era quando è stato copiato.
copy-original-unknown = Se l'originale sia cambiato da quando è stato copiato non si sa: la copia è stata fatta prima che questo si tenesse.
copy-original-gone = L'originale non c'è più.
copy-how-shown = Qui sotto, barrato, c'è ciò che ha solo l'originale, e segnato, ciò che ha solo questa copia.
copy-alike = I loro nomi e testi sono uguali. Possono differire in ciò che non è testo: citazioni, immagini, segni.
copy-only-original = Solo nell'originale
copy-only-copy = Solo in questa copia
copy-go = Vai all'originale
copy-seen = Tieni questa copia com'è
copy-take = Prendi il nome e il testo dell'originale
copy-changed-mark = L'originale è cambiato da quando questo è stato copiato
copy-compare = Confronta con l'originale…
copy-copied-from = Copiato da «{ $name }»
copy-copied-from-changed = Copiato da «{ $name }», che da allora è cambiato

## How far the writing of an element has come, as its writer says.
status = Stato
status-idea = Idea
status-draft = Bozza
status-done = Finito
status-none = Nessuno stato
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count ->
    [one] { $count } parola
    [many] { $count } parole
   *[other] { $count } parole
}
status-count-idea = { $count ->
    [one] { $count } idea
    [many] { $count } idee
   *[other] { $count } idee
}
status-count-draft = { $count ->
    [one] { $count } bozza
    [many] { $count } bozze
   *[other] { $count } bozze
}
status-count-done = { $count } finiti
# The words of the drafts and of what is done, in a document.
status-words-written = { $count ->
    [one] { $count } parola scritta
    [many] { $count } parole scritte
   *[other] { $count } parole scritte
}
status-progress = Avanzamento

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Il resto del percorso
project-switch-sides = Scambia i lati

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Documento
project-badge-offline = il server non è raggiungibile
project-badge-refused = il server non accetta le ultime modifiche

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Stampa…
project-bar-export = Esporta…
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Stampa come opuscolo…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Composizione delle pagine…

## Fewer words, stage 2 (agent "chrome")

project-add-child = Aggiungi un sottoelemento
project-add-sibling = Aggiungi un elemento allo stesso livello
project-delete-promote = Elimina e alza di livello i sottoelementi
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Elimina, tieni il testo
project-delete-keep-all = Elimina, tieni il testo e i sottoelementi
project-delete-with = Elimina con i sottoelementi

## A file shown in a side of the window (2026-10-26).

project-show-file = Mostra il file
# Where a work has several files: one item for each, by its name.
project-show-file-named = Mostra «{ $name }»
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Il documento dell'altro lato

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Non ci sono immagini fra i tuoi file
project-library-no-images-hint = Aggiungi immagini da file, o lasciale cadere su un testo.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Le schede del documento
project-beside-surface = Un tavolo

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Impaginato da qui
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = Nuovi testi qui
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Impaginato da qui
