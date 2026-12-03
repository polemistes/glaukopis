# A project: its view, the bar over the map, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = I progetti non si sono potuti leggere

## The view of a project

project-open-failed = Il progetto non si è potuto aprire
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Il progetto non si è potuto aprire.
# Said in the place of a project that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Questo progetto è stato scritto da una versione più recente di Glaukopis. Aggiorna Glaukopis per aprirlo.
# Asked at the start, before anything else is shown, where projects made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Progetti di una versione precedente
project-shaping-message = { $count ->
    [one] Un progetto è stato fatto da una versione precedente di Glaukopis. Ora viene convertito a questa versione, e com’era è conservato fra le sue versioni precedenti.
    [many] { $count } progetti sono stati fatti da una versione precedente di Glaukopis. Ora vengono convertiti a questa versione, e ciascuno è conservato com’era fra le sue versioni precedenti.
   *[other] { $count } progetti sono stati fatti da una versione precedente di Glaukopis. Ora vengono convertiti a questa versione, e ciascuno è conservato com’era fra le sue versioni precedenti.
}
project-shaping-convert = Converti
project-shaping-quit = Esci
# Said in the otherwise empty window at the start, while the projects are read to see whether any was made by an earlier version.
project-shaping-looking = Esame dei progetti
# Said in the otherwise empty window while the projects are converted: how many are done, of how many.
project-shaping-converting = Conversione dei progetti: { $done } di { $count }
# Said after the start where a project made by an earlier version could not be read or converted.
project-shaped-failed = { $count ->
    [one] Un progetto fatto da una versione precedente non si è potuto aggiornare. Si riprova al prossimo avvio.
    [many] { $count } progetti fatti da una versione precedente non si sono potuti aggiornare. Si riprova al prossimo avvio.
   *[other] { $count } progetti fatti da una versione precedente non si sono potuti aggiornare. Si riprova al prossimo avvio.
}
project-back = Torna ai progetti
project-fetching = Recupero del progetto
project-fetching-offline = Il server non è raggiungibile. Il progetto sarà recuperato quando si potrà.
project-fetching-on-the-way = Sta arrivando dal server.
project-name = Nome del progetto
project-rename = Rinomina il progetto
project-not-saved = Non salvato
project-redo = Ripeti
project-view-this = Vista di questa mappa
project-diagram = Diagramma
project-text = Testo
project-surface = Tavolo
project-one-at-a-time = Una alla volta
project-side-by-side = Vista divisa
# The menu of the Split view button: what the second side shows.
project-beside-this = Questo elemento, come diagramma e testo
project-beside-element = Un altro elemento…
project-beside-project = Un altro progetto…
project-beside-element-title = Accanto: scegli un elemento
project-beside-show = Mostra accanto
project-beside-title = Accanto: scegli un progetto
project-beside-subtitle = Un progetto, o un elemento del suo albero, da mostrare accanto a questo
project-close-side = Chiudi la vista
project-references = Riferimenti
project-pictures = Immagini
project-side-tabs = Che cosa mostra il riquadro del documento
project-side-map = Mappa
project-between-maps = Tra le due mappe
project-between-preview = Tra i lati e la composizione
project-between-pictures = Tra i lati e le immagini
project-between-references = Tra i lati e il riquadro del documento

## When the sharing ends from the other side

project-unshared = Il progetto non è più condiviso
project-unshared-this = Questo progetto non è più condiviso
project-left-out = Non sei più tra i collaboratori
project-unshared-unfetched = Non era stato recuperato, perciò su questo computer non ce n'è nulla.
project-unshared-not-removed = Il progetto non era stato recuperato, e non si è potuto togliere dall'elenco dei progetti
project-unshared-kept = Chi lo condivideva lo ha tolto dal server. Tieni il progetto com'è ora, e puoi continuare a lavorarci per conto tuo.
project-left-out-kept = Tieni il progetto com'è ora, e puoi continuare a lavorarci per conto tuo. Ciò che gli altri scrivono d'ora in poi non ti arriva.
project-understood = Ho capito

## Files dropped on the project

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

## The bar over the map: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Senza titolo
project-where = Dove sei
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Risali a «{ $name }» · Alt+Maiusc+↑
# The small round button by the element in view, in the diagram and the text: up to the element over it.
project-leave-map = Risali a «{ $name }»
# The owl before the name of the project itself, in the first pane: up to all the projects.
# The sign of a project, read aloud, where it is shared.
project-badge-shared = { $name }, condiviso da te
project-badge-joined = { $name }, a cui partecipi
# Two projects side by side.
project-beside-failed = Il progetto non si è potuto aprire accanto a questo
project-beside-no-comments = I commenti sono quelli del progetto che hai aperto: apri l'altro da solo per commentarvi
# Said over the other pane while elements of one project are dragged over it.
project-copy-to-project = Copia in «{ $name }»
project-move-to-project = Sposta in «{ $name }»
project-document-into = Un documento al suo interno…
project-drop-on-map = Lascia cadere su una mappa per spostare lì · tieni premuto Ctrl per copiare
project-open-beside = Apri accanto
project-open-beside-hint = Due mappe affiancate, per spostare elementi dall'una all'altra
# The count is of those found in the element in view, and under it.
project-found-hint = { $count } da passare in rassegna, e di cui fare citazioni
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Da dove viene…
project-from-title = Da dove viene «{ $name }»
project-copied-to = Copiato in «{ $name }»
project-moved-to = Spostato in «{ $name }»
project-other-projects = Altri progetti
project-send-failed = Non si è potuto scrivere in «{ $project }». Qui non è cambiato nulla.
project-send-no-element = L'elemento non è più in quel progetto.

## What is done to elements, in the diagram and in the text

project-write-text = Scrivi il suo testo
project-associate = Associa a…
project-leave-out = Lascia fuori dal documento
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Nome come titolo
project-printed-usual = Come dice il documento
project-printed-yes = Stampato
project-printed-no = Non stampato
# The arrangement of the element's pages (record 0153): as the document says, or one that comes with the program.
project-arrangement = Suddivisione della pagina
project-arrangement-usual = Come dice il documento
# Copying or moving elements to the project itself, to one of its trees, or to another project.
project-copy-to = Copia in
project-cut = Taglia
project-join = Unisci
project-joined = { $count ->
    [one] { $count } elemento unito
    [many] { $count } elementi uniti
   *[other] { $count } elementi uniti
}
project-cut-not-removed = Ciò che è stato tagliato è stato incollato, ma non si è potuto togliere dal progetto da cui veniva
project-copy = Copia
# Pasting what was copied under the element the menu is of.
project-paste-under = Incolla sotto
project-move-to = Sposta in
# Opening a dialog with the tree of the project, to choose where the elements go: first in Copy to and Move to.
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
project-pick-loop = Il documento conterrebbe sé stesso
project-tidy-branch = Riordina questo ramo
project-place-automatically = Colloca automaticamente
project-itself-stays = Il progetto stesso resta
project-itself-stays-detail = Elimina il progetto dall'elenco.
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
project-left-out-of-document = Lasciato fuori dal documento

## The panels at the side: the references and the pictures

# The two choices of the references: those the project cites anywhere in it, or every one of the library.
project-references-cited = Citati
# The two choices of the images: those the figures of the project show, or every one of the library.
project-pictures-used = Usate
# The second choice of both lists.
project-all = Tutto
project-nothing-found = Nulla di trovato
project-edit-reference = Modifica il riferimento…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Aggiungi riferimenti
project-which-references = Quali riferimenti
project-search-references = Cerca riferimenti
project-library-empty = La tua biblioteca è vuota
project-library-empty-hint = Aggiungi un riferimento, o importa quelli che hai.
project-no-references = Ancora nessun riferimento
project-no-references-hint = Ciò che citi scrivendo è elencato qui. Per citare, scegli Cita sopra il testo, o digita @.
project-cited-in-heading = Citato in
project-not-cited = Non citato in questo progetto.
project-references-drag = Trascina un riferimento in un testo per citarlo lì, o su un elemento per citarlo alla fine del suo testo.
# The count is of the references the project cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } in questo progetto non è nella tua biblioteca.
    [many] { $count } in questo progetto non sono nella tua biblioteca.
   *[other] { $count } in questo progetto non sono nella tua biblioteca.
}
project-open-picture = Apri…
project-put-into-text = Mettila nel testo
project-add-pictures = Aggiungi immagini da file
project-which-pictures = Quali immagini
project-search-pictures = Cerca immagini
project-a-picture = Un'immagine
project-not-on-computer = Non su questo computer
project-nothing-said = Non se ne dice ancora nulla
project-no-pictures = Ancora nessuna immagine
project-no-pictures-hint = Qui sono elencate le immagini delle figure del progetto. Tutte le immagini della biblioteca sono sotto Tutto.
project-pictures-drag = Trascina un'immagine in un testo per farne una figura lì, o su un elemento per metterla alla fine del suo testo.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } in questo progetto non è su questo computer.
    [many] { $count } in questo progetto non sono su questo computer.
   *[other] { $count } in questo progetto non sono su questo computer.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } elemento
    [many] { $count } elementi
   *[other] { $count } elementi
}
# One of the others who work on a shared project is at an element.
project-other-here = { $name } è qui
project-link-placeholder = Come sono legati
project-link-label = Etichetta dell'associazione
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
copy-alike = I loro nomi e testi sono uguali. Possono differire in ciò che non è parola: citazioni, immagini, segni.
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
# The words of the drafts and of what is done, in a map.
status-words-written = { $count ->
    [one] { $count } parola scritta
    [many] { $count } parole scritte
   *[other] { $count } parole scritte
}
status-progress = A che punto è la mappa

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all projects.
project-all-projects-menu = Tutti i progetti
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Il resto del percorso
project-switch-sides = Scambia i lati

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-typesetting = Composizione
project-bar-document = Documento
project-badge-offline = il server non è raggiungibile
project-badge-refused = il server non accetta le ultime modifiche

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Stampa…
project-bar-export = Esporta…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Composizione delle pagine…

## Fewer words, stage 2 (agent "chrome"): the clone, which has nothing of its own but its name.

project-clone-other = Clona un altro elemento…
# The submenu of a clone, and the mark of a clone in the diagram: the original's name.
project-clone-of = Clone di «{ $name }»
project-clone-choose = Scegli un altro elemento…
project-clone-go = Vai all'originale
project-clone-none = Non più un clone
# The dialog with the tree of the project, choosing the original of a clone.
project-pick-clone-title = Quale elemento clonare in «{ $name }»?
project-pick-clone = Clonalo
project-pick-clone-self = Un elemento non può essere un clone di sé stesso
project-add-child = Aggiungi un sottoelemento
project-add-sibling = Aggiungi un elemento allo stesso livello
project-delete-promote = Elimina e alza di livello i sottoelementi
project-delete-with = Elimina con i sottoelementi

## A file shown in a side of the window (2026-10-26).

project-show-file = Mostra il file
# Where a work has several files: one item for each, by its name.
project-show-file-named = Mostra «{ $name }»
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Il documento dell'altro lato

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = La biblioteca non ha immagini
project-library-no-images-hint = Aggiungi immagini da file, o lasciale cadere su un testo.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Le schede del progetto

# The element marked as the document (docs/plans/the-document-marked-in-the-tree.md).
# In the menu of an element; checked on the element that is the document, where choosing it takes the mark off.
project-make-document = Rendi questo il documento
# The sign of the element marked as the document, in the path, the list and the head of the typesetting pane.
project-the-document = Il documento
