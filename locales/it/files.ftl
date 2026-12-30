# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = File
files-all = Tutti i file
files-file = File
files-unread = I file non si sono potuti leggere
files-count = { $count ->
    [one] { $count } file
    [many] { $count } file
   *[other] { $count } file
}
files-shown-of = { $shown } di { $count ->
    [one] { $count } file
    [many] { $count } file
   *[other] { $count } file
}
files-selected-of = { $count ->
    [one] { $selected } di { $count } file selezionato
    [many] { $selected } di { $count } file selezionati
   *[other] { $selected } di { $count } file selezionati
}
files-selected = { $count ->
    [one] { $count } file selezionato
    [many] { $count } file selezionati
   *[other] { $count } file selezionati
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = Tipo di file
files-kind-pdf = PDF
files-kind-picture = Immagine
files-kind-document = File di testo
files-kind-font = Font
files-kind-other = Altro file

## Taking in.

files-add = Aggiungi file…
files-add-title = Aggiungi file
files-add-folder = Aggiungi una cartella…
files-add-folder-title = Aggiungi una cartella
files-more = Altri modi di aggiungere
files-taking-in = { $count ->
    [one] Aggiunta di un file…
    [many] Aggiunta di { $count } file e cartelle…
   *[other] Aggiunta di { $count } file e cartelle…
}
files-taking-in-progress = Aggiunta di { $done } su { $count }: { $name }
files-taken-in = { $count ->
    [one] Un file aggiunto
    [many] { $count } file aggiunti
   *[other] { $count } file aggiunti
}
files-same = { $count ->
    [one] { $count } già presente
    [many] { $count } già presenti
   *[other] { $count } già presenti
}
files-folders-made = { $count ->
    [one] una cartella creata
    [many] { $count } cartelle create
   *[other] { $count } cartelle create
}
files-problems = { $count ->
    [one] uno non si è potuto leggere
    [many] { $count } non si sono potuti leggere
   *[other] { $count } non si sono potuti leggere
}
files-taken-none = Non è stato aggiunto nulla
files-take-in-failed = I file non si sono potuti aggiungere

## Empty, searched and filtered.

files-empty = Ancora nessun file
files-empty-text = Aggiungi dei file o una cartella, o lasciali cadere qui. Si tiene ogni tipo di file, e una cartella conserva le cartelle che contiene.
files-folder-empty = Nulla in questa cartella
files-folder-empty-text = Lascia cadere qui dei file, o trascinali qui da un'altra cartella.
files-search = Cerca tra i file
files-search-in = Cerca in { $name }
files-search-clear = Azzera la ricerca
files-nothing-found = Nulla di trovato
files-nothing-found-text = Nessun file ha queste parole nel suo nome, o nel suo riferimento.
files-nothing-passes = Nessun file qui passa i filtri.
files-filters = Filtra
files-filters-on = { $count ->
    [one] Filtri: uno attivo
    [many] Filtri: { $count } attivi
   *[other] Filtri: { $count } attivi
}
files-filter-kind = Tipo
files-filter-all = Tutti i tipi
files-filter-pdf = PDF
files-filter-picture = Immagini
files-filter-document = File di testo
files-filter-font = Font
files-filter-other = Altri file
files-filter-unassigned = Solo i non assegnati
files-filter-search-all = Cerca in tutte le cartelle
# A row of a type over the folders, with no file of it.
files-type-empty = Nessun file di questo tipo
files-filter-clear = Azzera i filtri
files-sort = Ordina
files-sort-name = Per nome
files-sort-reference = Per riferimento
files-sort-added = Per data di aggiunta
files-sort-size = Per dimensione
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = Dalla A alla Z
files-sort-z-a = Dalla Z alla A
files-sort-newest = Prima i più recenti
files-sort-oldest = Prima i più vecchi
files-sort-largest = Prima i più grandi
files-sort-smallest = Prima i più piccoli
files-sort-pdfs-first = Prima i PDF
files-sort-others-first = Prima gli altri file

## The list.

files-no-reference = Nessun riferimento
files-missing = mancante
files-reveal = Mostra nel gestore dei file
files-move = Sposta…
files-move-to = Sposta in
files-move-failed = Il file non si è potuto spostare
files-at-top = Primo livello

## Folders.

files-folders = Cartelle
files-folders-hint = Le cartelle tengono in ordine i file: un posto per ogni file. Una cartella che si aggiunge conserva le cartelle che contiene.
files-folder-new = Nuova cartella
files-folder-new-in = Nuova cartella in { $name }
files-folder-new-inside = Nuova cartella dentro
files-folder-name = Nome della cartella
files-folder-name-failed = Non si è potuto dare il nome alla cartella
files-folder-move-to = Sposta in
files-folder-to-top = In cima
files-folder-move-failed = La cartella non si è potuta spostare
files-folder-expand = Apri
files-folder-collapse = Chiudi
files-folder-delete = Elimina la cartella
files-folder-delete-title = Eliminare la cartella «{ $name }»?
files-folder-delete-empty = La cartella è vuota.
files-folder-delete-subfolders = { $count ->
    [one] La cartella contiene una sottocartella. Che cosa farne?
    [many] La cartella contiene { $count } sottocartelle. Che cosa farne?
   *[other] La cartella contiene { $count } sottocartelle. Che cosa farne?
}
files-folder-move-up = Sposta su di un livello
files-folder-delete-all-under = Elimina tutte le cartelle sotto questa
files-folder-delete-files = { $count ->
    [one] La cartella contiene un file. Che cosa farne?
    [many] La cartella contiene { $count } file. Che cosa farne?
   *[other] La cartella contiene { $count } file. Che cosa farne?
}
files-folder-delete-files-under = { $count ->
    [one] La cartella e le cartelle sotto di essa contengono un file. Che cosa farne?
    [many] La cartella e le cartelle sotto di essa contengono { $count } file. Che cosa farne?
   *[other] La cartella e le cartelle sotto di essa contengono { $count } file. Che cosa farne?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [one] Uno di essi appartiene a un riferimento, che lo perderebbe.
    [many] { $count } di essi appartengono a riferimenti, che li perderebbero.
   *[other] { $count } di essi appartengono a riferimenti, che li perderebbero.
}
files-folder-files-to-parent = Metti nella cartella superiore
files-folder-files-delete = Elimina
files-folder-delete-failed = La cartella non si è potuta eliminare

## The pane of a file.

files-name = Nome
files-references = Riferimenti
files-unassigned = Non assegnato: il file non appartiene a nessun riferimento.
files-assign = Assegna a un riferimento…
files-assign-title = Assegna «{ $name }» a un riferimento
files-assign-failed = Il file non si è potuto assegnare
files-unassign = Togli da «{ $name }»
files-unassign-failed = Il file non si è potuto togliere dal riferimento
files-about = Dettagli del file
files-size = Dimensione del file
files-pages = Pagine
# $text is one of the three below.
files-pdf-pages = { $count ->
    [one] { $count } pagina · { $text }
    [many] { $count } pagine · { $text }
   *[other] { $count } pagine · { $text }
}
files-pdf-has-text = ha testo
files-pdf-no-text = senza testo
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = non si è potuto leggere: { $reason }
files-pdf-some-text = { $count ->
    [one] una pagina senza testo
    [many] { $count } pagine senza testo
   *[other] { $count } pagine senza testo
}
files-added = Aggiunto
files-origin = Provenienza
files-searchable = Rendi ricercabile…
files-read-into = Importa il suo testo…
files-read-text = Leggi il testo…
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Copia senza metadati
files-without-details-done = Conservata come { $name }
files-without-details-nothing = Nessun metadato da togliere
files-without-details-failed = I metadati non si sono potuti togliere
files-bring-in = Porta dentro come elementi…
files-rename-failed = Il file non si è potuto rinominare

## Removing.

files-remove = Togli
files-remove-title = Togliere «{ $name }»?
files-remove-message = Il file viene eliminato.
files-remove-message-assigned = { $count ->
    [one] Il file appartiene a { $names }, che lo perde. Viene eliminato.
    [many] Il file appartiene a { $count } riferimenti, { $names }, che lo perdono. Viene eliminato.
   *[other] Il file appartiene a { $count } riferimenti, { $names }, che lo perdono. Viene eliminato.
}
files-remove-many-title = Togliere { $count } file?
files-remove-many-message = I file vengono eliminati.
files-remove-many-assigned = { $count ->
    [one] Uno di essi appartiene a un riferimento, che lo perde. Vengono eliminati.
    [many] { $count } di essi appartengono a riferimenti, che li perdono. Vengono eliminati.
   *[other] { $count } di essi appartengono a riferimenti, che li perdono. Vengono eliminati.
}
files-remove-failed = Il file non si è potuto togliere
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] Una cartella ne resta vuota.
    [many] { $count } cartelle ne restano vuote.
   *[other] { $count } cartelle ne restano vuote.
}
files-remove-with-folders = Togli, con le cartelle vuote
files-remove-keep-folders = Togli, tieni le cartelle
files-removing = Rimozione di { $count } file…
files-removed = { $count ->
    [0] Nessun file tolto
    [one] Un file tolto
    [many] { $count } file tolti
   *[other] { $count } file tolti
}
files-removed-folders = { $count ->
    [one] con loro una cartella vuota
    [many] con loro { $count } cartelle vuote
   *[other] con loro { $count } cartelle vuote
}
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = Elimina con i file

## Choosing a reference.

files-choose-reference = Scegli un riferimento
files-choose-search = Cerca per autore, titolo o anno
files-choose-references = Riferimenti
files-choose-none = Nessun riferimento ha queste parole.
files-choose-empty = Non hai ancora riferimenti.
files-choose-more = … e altri { $count }: cerca per trovarli
files-choose-files = File
files-choose-files-search = Cerca per nome, o per l'opera a cui un file appartiene
files-choose-files-none = Nessun file corrisponde
files-choose-add = { $count ->
    [0] Aggiungi file
    [one] Aggiungi un file
    [many] Aggiungi { $count } file
   *[other] Aggiungi { $count } file
}
files-added-to = { $count ->
    [one] Un file aggiunto a «{ $title }»
    [many] { $count } file aggiunti a «{ $title }»
   *[other] { $count } file aggiunti a «{ $title }»
}
files-choose-new = Nuovo riferimento…
files-choose = Scegli

## Nothing selected.

files-none-selected = Nessun file selezionato
files-none-selected-text = Seleziona un file per vederne i dettagli.
# $name is the folder in view, or “All files”.
files-tally = { $name }: { $count ->
    [one] un file
    [many] { $count } file
   *[other] { $count } file
}, { $unassigned } senza riferimento

## The going-through: files given to their references.

files-go-through-head = Assegna i file ai riferimenti…
files-go-through-chosen = { $count ->
    [one] Passalo in rassegna…
    [many] Passa in rassegna questi { $count }…
   *[other] Passa in rassegna questi { $count }…
}
files-go-through-nothing = Ogni file qui appartiene a un riferimento
files-folder-go-through = Passa in rassegna i file non assegnati…
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] Un file qui non appartiene a nessun riferimento.
    [many] { $count } file qui non appartengono a nessun riferimento.
   *[other] { $count } file qui non appartengono a nessun riferimento.
}
files-unassigned-go = Passali in rassegna…
files-unassigned-hide = Nascondi
files-going-title = Assegna i file ai riferimenti
files-going-subtitle = { $count ->
    [one] Un file
    [many] { $count } file
   *[other] { $count } file
}
files-going-finding = { $count ->
    [one] Si cerca di capire che cos'è il file…
    [many] Si cerca di capire che cosa sono i { $count } file…
   *[other] Si cerca di capire che cosa sono i { $count } file…
}
files-going-progress = { $done } di { $count }: { $name }
files-going-finding-hint = Di ogni file si cercano un identificativo e un titolo, se ne legge il nome, e la prima pagina si confronta con i tuoi riferimenti. Ciò che si scopre resta finché l'applicazione è aperta.
files-going-stop = Ferma
files-going-failed = Non si è potuto capire che cosa sono i file
files-going-all-certain = { $count ->
    [one] Quello trovato con certezza:
    [many] Tutti i { $count } trovati con certezza:
   *[other] Tutti i { $count } trovati con certezza:
}
files-going-all-probable = { $count ->
    [one] Quello trovato come probabile:
    [many] Tutti i { $count } trovati come probabili:
   *[other] Tutti i { $count } trovati come probabili:
}
files-going-all-new = { $count ->
    [one] Quello nuovo, dai servizi:
    [many] Tutti i { $count } nuovi, dai servizi:
   *[other] Tutti i { $count } nuovi, dai servizi:
}
files-going-all-nothing = { $count ->
    [one] Quello per cui non si è trovato nulla:
    [many] I { $count } per cui non si è trovato nulla:
   *[other] I { $count } per cui non si è trovato nulla:
}
files-going-this-new = Nuovo riferimento
files-going-show-all = Mostra tutti i { $count }
files-going-what = Riferimento per { $name }
files-going-this = Questo
files-going-other = Un altro…
files-going-new = Nuovo riferimento…
files-going-later = Più tardi
files-going-certain = certo
files-going-probable = probabile
files-going-which = Riferimento proposto
# $origin is where the description comes from: a service, or the file.
files-going-lookup = Un nuovo riferimento · da { $origin }
files-going-nothing = Nulla di trovato
files-going-chosen = Scelto
files-going-made-here = Fatto qui
files-going-none = Nessuno dei file si è potuto passare in rassegna.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] Un file non è stato guardato. Resta com'è, per un'altra volta.
    [many] { $count } file non sono stati guardati. Restano come sono, per un'altra volta.
   *[other] { $count } file non sono stati guardati. Restano come sono, per un'altra volta.
}
files-going-counts = { $assign } da assegnare, { $later } per dopo
files-going-done = { $count ->
    [0] Nulla da dare
    [one] Dai un file al suo riferimento
    [many] Dai { $count } file ai loro riferimenti
   *[other] Dai { $count } file ai loro riferimenti
}
files-going-applying = Si danno i file ai loro riferimenti…
files-going-source = I file
files-going-assigned = { $count ->
    [0] Nessun file assegnato
    [one] Un file assegnato
    [many] { $count } file assegnati
   *[other] { $count } file assegnati
}
files-going-made = { $count ->
    [one] un nuovo riferimento
    [many] { $count } nuovi riferimenti
   *[other] { $count } nuovi riferimenti
}
files-going-later-count = { $count ->
    [one] { $count } lasciato per dopo
    [many] { $count } lasciati per dopo
   *[other] { $count } lasciati per dopo
}
files-going-undo = Annulla
files-going-undone = { $count ->
    [0] Nessun file ripreso
    [one] Un file ripreso
    [many] { $count } file ripresi
   *[other] { $count } file ripresi
}
files-going-undone-made = { $count ->
    [one] un nuovo riferimento tolto
    [many] { $count } nuovi riferimenti tolti
   *[other] { $count } nuovi riferimenti tolti
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [one] Annulla: un file dato al suo riferimento
    [many] Annulla: { $count } file dati ai loro riferimenti
   *[other] Annulla: { $count } file dati ai loro riferimenti
}

## Exporting.

files-export-folder-title = Scegli la cartella in cui esportare
files-export-title = { $count ->
    [one] Esporta un file
    [many] Esporta { $count } file
   *[other] Esporta { $count } file
}
files-export-all-what = Ogni file viene scritto nella cartella che sceglierai dopo, con il nome del suo riferimento, Autore Anno - Titolo, o con il suo dove non ne ha; le tue cartelle diventano cartelle al suo interno.
files-export-folder-what = I file della cartella vengono scritti in quella che sceglierai dopo, con i nomi dei loro riferimenti, o con il loro dove non ne hanno; le cartelle sotto di essa diventano cartelle al suo interno.
files-export-files-what = { $count ->
    [one] Il file viene scritto nella cartella che sceglierai dopo, con il nome del suo riferimento, o con il suo dove non ne ha.
    [many] I file vengono scritti nella cartella che sceglierai dopo, con i nomi dei loro riferimenti, o con il loro dove non ne hanno.
   *[other] I file vengono scritti nella cartella che sceglierai dopo, con i nomi dei loro riferimenti, o con il loro dove non ne hanno.
}
files-export-bib = Con un references.bib
files-export-bib-hint = Le opere a cui i file appartengono, ciascuna con i nomi dei suoi file là dove vengono scritti, perché Zotero o JabRef leggano la cartella intera.
files-export-go = Scegli la cartella…
files-exporting = { $count ->
    [one] Esportazione di un file…
    [many] Esportazione di { $count } file…
   *[other] Esportazione di { $count } file…
}
files-exporting-progress = Esportazione di { $done } su { $count }: { $name }
files-exported = { $count ->
    [0] Nessun file esportato
    [one] Un file esportato
    [many] { $count } file esportati
   *[other] { $count } file esportati
}
files-exported-folders = { $count ->
    [one] una cartella
    [many] { $count } cartelle
   *[other] { $count } cartelle
}
files-exported-bib = con un references.bib
files-exported-stopped = { $count ->
    [one] interrotto quando ne restava uno
    [many] interrotto quando ne restavano { $count }
   *[other] interrotto quando ne restavano { $count }
}
files-exported-show = Mostra
files-export-failed = I file non si sono potuti esportare
files-reveal-failed = La cartella non si è potuta mostrare
files-export = Esporta…
files-export-chosen = Esporta questi { $count }…
files-export-all = Esporta tutti i file…

## A file shown in a side of the window (2026-10-26).

files-show = Aggiungi alle schede di un documento…
files-open-elsewhere = Apri in un altro programma

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = Mostra
files-rename = Rinomina
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Premi due volte, o F2, per rinominare
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = Apri in { $program }
files-open-with = Apri con…
# The title of the window in which the program is chosen as a file.
files-open-with-title = Apri «{ $name }» con
# What the window offers to choose, on macOS.
files-open-with-programs = Applicazioni
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Un altro programma…
files-open-with-system = Programma predefinito del sistema

# One place for files: images are files of the library (ADR 0070).
files-add-images = Aggiungi immagini…
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [one] «{ $name }» è tra i file
    [many] { $count } immagini sono tra i file
   *[other] { $count } immagini sono tra i file
}

# One place for files, the view (ADR 0070).
files-view = Vista
files-as-list = Elenco
files-as-grid = Miniature
files-size-small = Piccole
files-size-medium = Medie
files-size-large = Grandi
files-include-subfolders = Includi le sottocartelle
files-sort-kind = Per tipo
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Usato in
files-used-figure = Un'immagine in { $project }
files-used-figures = Un'immagine in { $count } documenti
files-used-font = Un font in { $project }
files-used-fonts = Un font in { $count } documenti
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = Un profilo di stampa in { $project }
files-used-profiles = Un profilo di stampa in { $count } documenti
files-used-nowhere = Non ancora usato
files-pixels-label = Risoluzione
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Descrizione
files-preview-none = Nessuna anteprima per questo tipo di file
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Ricavato da
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] È un'immagine in un documento, che al suo posto non mostrerà nulla.
    [many] È un'immagine in { $count } documenti, che al suo posto non mostreranno nulla.
   *[other] È un'immagine in { $count } documenti, che al suo posto non mostreranno nulla.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] Un documento è composto con questo font, e avrà un altro aspetto dove il font non è installato.
    [many] { $count } documenti sono composti con questo font, e avranno un altro aspetto dove il font non è installato.
   *[other] { $count } documenti sono composti con questo font, e avranno un altro aspetto dove il font non è installato.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] È il profilo della macchina da stampa per cui un documento è esportato: senza, non lo si può esportare.
    [many] È il profilo della macchina da stampa per cui { $count } documenti sono esportati: senza, non li si può esportare.
   *[other] È il profilo della macchina da stampa per cui { $count } documenti sono esportati: senza, non li si può esportare.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Tra questi ci sono immagini di un documento, che al loro posto non mostrerà nulla.
    [many] Tra questi ci sono immagini di { $count } documenti, che al loro posto non mostreranno nulla.
   *[other] Tra questi ci sono immagini di { $count } documenti, che al loro posto non mostreranno nulla.
}
files-remove-many-used-font = { $count ->
    [one] Tra questi c'è un font con cui è composto un documento, che avrà un altro aspetto dove il font non è installato.
    [many] Tra questi ci sono font con cui sono composti { $count } documenti, che avranno un altro aspetto dove i font non sono installati.
   *[other] Tra questi ci sono font con cui sono composti { $count } documenti, che avranno un altro aspetto dove i font non sono installati.
}
files-remove-many-used-profile = { $count ->
    [one] Tra questi c'è il profilo della macchina da stampa per cui un documento è esportato: senza, non lo si può esportare.
    [many] Tra questi ci sono i profili delle macchine da stampa per cui { $count } documenti sono esportati: senza, non li si può esportare.
   *[other] Tra questi ci sono i profili delle macchine da stampa per cui { $count } documenti sono esportati: senza, non li si può esportare.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Copie ricavate da questo file

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = Nessun documento a cui aggiungerlo
files-added-to-tabs = Aggiunto alle schede di { $project }
files-already-in-tabs = Già nelle schede di { $project }
files-show-tabs = Mostra
files-name-by-reference = Rinomina secondo il riferimento
files-name-by-references = Rinomina secondo i loro riferimenti
files-named = { $count ->
    [one] Un file rinominato secondo il suo riferimento
    [many] { $count } file rinominati secondo i loro riferimenti
   *[other] { $count } file rinominati secondo i loro riferimenti
}
files-named-kept = { $count ->
    [one] Un file senza riferimento ha tenuto il suo nome
    [many] { $count } file senza riferimento hanno tenuto i loro nomi
   *[other] { $count } file senza riferimento hanno tenuto i loro nomi
}
files-named-none = I nomi erano già quelli dei riferimenti

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Copia
files-copy-chosen = Copia questi { $count }
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [one] Copia l'immagine
    [many] Copia le { $count } immagini
   *[other] Copia le { $count } immagini
}
files-copied = { $count ->
    [one] Copiato
    [many] { $count } file copiati
   *[other] { $count } file copiati
}
files-copy-failed = Il file non si è potuto copiare

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Riduci…
files-smaller-title = Riduci «{ $name }»
# Under the title of the dialog.
files-smaller-beside = Viene creato un nuovo file accanto a questo.
files-smaller-resolution = Risoluzione (dpi)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Com'è
# How good the JPEG of each image is made.
files-smaller-quality = Qualità
files-smaller-high = Alta
files-smaller-medium = Media
files-smaller-low = Bassa
files-smaller-colour = Colore
files-smaller-grey = Scala di grigi
files-smaller-black-white = Bianco e nero
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = Circa { $before } → { $after }
files-smaller-trying = Prova in corso…
files-smaller-no-images = Non ha immagini.
files-smaller-none = Niente diventerebbe più piccolo.
files-smaller-go = Riduci
# In the line at the foot of the window, while it is made.
files-smaller-working = Riduzione di «{ $name }»…
files-smaller-progress = Riduzione di «{ $name }», immagine { $done } di { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Ridotto: { $before } → { $after }
files-smaller-left = { $count ->
    [one] Un'immagine è stata lasciata com'era
    [many] { $count } immagini sono state lasciate com'erano
   *[other] { $count } immagini sono state lasciate com'erano
}
files-smaller-nothing = Niente in «{ $name }» si è potuto ridurre
files-smaller-failed = «{ $name }» non si è potuto ridurre

## The reference of one file, and the services searched by title (record 0156).

files-find = Trova il suo riferimento…
files-find-title = Il riferimento di «{ $name }»
files-find-finding = Ricerca del riferimento…
files-find-read = Letto nel file
files-find-read-title = Titolo
files-find-read-people = Persone
files-find-read-year = Anno
files-find-read-number = Numero
files-find-read-nothing = Nel file non si è potuto leggere nulla.
files-find-proposals = Proposte
files-find-words = Parole da cercare
files-find-search = Cerca
files-find-stop = Ferma
files-find-this = Questo
files-find-other = Un altro riferimento…
files-find-new = Nuovo riferimento
files-find-given = Dato a { $reference }
files-find-failed = Il riferimento non si è potuto trovare
files-find-give-failed = Il file non si è potuto dare al riferimento
files-proposed-searched = Un nuovo riferimento · da { $source }, in base al titolo
files-proposed-words = Un nuovo riferimento · da { $source }, in base alle parole cercate
files-proposed-sent = Parole cercate: { $words }
files-going-search-titles = Cerca per titolo dove non si trova nessun numero
files-going-searching = Ricerca per titolo…

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Ripulisci il file…
# The same, for several PDFs at once.
files-unclutter-many = Ripulisci i file…
files-without-title = Una copia di «{ $name }» senza…
# Under the title of the window.
files-without-beside = Viene creato un nuovo file accanto a questo.
files-without-reading = Lettura…
files-without-nothing = Non contiene nulla che si possa togliere.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Commenti e segni
files-without-kind-repeated = Immagini ripetute
files-without-kind-links = Collegamenti
files-without-kind-bookmarks = Segnalibri
files-without-kind-attached = File allegati
files-without-kind-forms = Moduli
files-without-kind-scripts = Script
files-without-kind-thumbnails = Miniature
files-without-kind-about = Metadati
files-without-kind-programs = Dati dei programmi
files-without-kind-unseen = Strato di testo nascosto
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] 1 commento
    [many] { $count } commenti
   *[other] { $count } commenti
}
files-without-count-links = { $count ->
    [one] 1 collegamento
    [many] { $count } collegamenti
   *[other] { $count } collegamenti
}
files-without-count-bookmarks = { $count ->
    [one] 1 segnalibro
    [many] { $count } segnalibri
   *[other] { $count } segnalibri
}
files-without-count-attached = { $count ->
    [one] 1 file
    [many] { $count } file
   *[other] { $count } file
}
files-without-count-forms = { $count ->
    [one] 1 campo
    [many] { $count } campi
   *[other] { $count } campi
}
files-without-count-scripts = { $count ->
    [one] 1 script
    [many] { $count } script
   *[other] { $count } script
}
files-without-count-thumbnails = { $count ->
    [one] su 1 pagina
    [many] su { $count } pagine
   *[other] su { $count } pagine
}
files-without-count-programs = { $count ->
    [one] in 1 punto
    [many] in { $count } punti
   *[other] in { $count } punti
}
files-without-count-unseen = { $count ->
    [one] su 1 pagina
    [many] su { $count } pagine
   *[other] su { $count } pagine
}
# Of a picture repeated: on how many pages it is drawn.
files-without-on-pages = { $count ->
    [one] su 1 pagina
    [many] su { $count } pagine
   *[other] su { $count } pagine
}
# What stands for a picture repeated: its size in pixels.
files-without-picture-alt = Un'immagine di { $width } × { $height }
files-without-signed = Il PDF è firmato; la copia no.
files-without-filled = I valori inseriti vengono tolti insieme ai moduli.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = Circa { $before } → { $after }
files-without-go = Crea la copia
# In the line at the foot of the window, while it is made.
files-without-working = Creazione di una copia di «{ $name }»…
files-without-progress = Creazione di una copia di «{ $name }», pagina { $done } di { $count }
# The message when it is made: the size before, and the size after.
files-without-made = Copia creata: { $before } → { $after }
files-without-failed = Non si è potuta creare nessuna copia di «{ $name }»

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Ogni nuovo file viene creato accanto al suo PDF. Nessuno viene tolto.
files-many-stop = Ferma
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Interrotto dopo { $done } di { $count }
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] 1 file non si è potuto leggere
    [many] { $count } file non si sono potuti leggere
   *[other] { $count } file non si sono potuti leggere
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] Il file creato è stato tolto
    [many] I { $count } file creati sono stati tolti
   *[other] I { $count } file creati sono stati tolti
}
files-many-undo-failed = I file creati non si sono potuti togliere
files-smaller-many-title = Riduci { $count } PDF
# While what each comes to is found, one file after another.
files-smaller-many-trying = Prova { $done } su { $count }: { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → circa { $after }
files-smaller-many-no-images = Nessuna immagine
files-smaller-many-not-tried = Non provato
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [one] 1 file con poco da guadagnare
    [many] { $count } file con poco da guadagnare
   *[other] { $count } file con poco da guadagnare
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [one] 1 file, { $before } → circa { $after }
    [many] { $count } file, { $before } → circa { $after }
   *[other] { $count } file, { $before } → circa { $after }
}
files-smaller-many-go = Riduci ({ $count })
files-smaller-many-unread = Non si è potuto trovare quanto diventerebbero i file
# In the line at the foot of the window, while they are made.
files-smaller-many-working = Riduzione di { $count } PDF…
files-smaller-many-progress = Riduzione, { $done } su { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] 1 file ridotto: { $before } → { $after }
    [many] { $count } file ridotti: { $before } → { $after }
   *[other] { $count } file ridotti: { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] 1 non è diventato più piccolo e non ha avuto un nuovo file
    [many] { $count } non sono diventati più piccoli e non hanno avuto un nuovo file
   *[other] { $count } non sono diventati più piccoli e non hanno avuto un nuovo file
}
files-smaller-many-not-made = { $count ->
    [one] 1 non si è potuto ridurre
    [many] { $count } non si sono potuti ridurre
   *[other] { $count } non si sono potuti ridurre
}
files-smaller-many-nothing = Niente si è potuto ridurre
files-smaller-many-failed = I file non si sono potuti ridurre
files-without-many-title = Copie di { $count } PDF senza…
# While what each file holds is read, one file after another.
files-without-many-reading = Lettura { $done } su { $count }: { $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [one] in 1 file
    [many] in { $count } file
   *[other] in { $count } file
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [one] 1 file in più
    [many] { $count } file in più
   *[other] { $count } file in più
}
files-without-many-signed = { $count ->
    [one] 1 file è firmato; la sua copia no.
    [many] { $count } file sono firmati; le loro copie no.
   *[other] { $count } file sono firmati; le loro copie no.
}
files-without-many-filled = { $count ->
    [one] Ciò che è stato compilato se ne va con il modulo, in 1 file.
    [many] Ciò che è stato compilato se ne va con il modulo, in { $count } file.
   *[other] Ciò che è stato compilato se ne va con il modulo, in { $count } file.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] 1 file, { $before } → circa { $after }
    [many] { $count } file, { $before } → circa { $after }
   *[other] { $count } file, { $before } → circa { $after }
}
files-without-many-go = Crea le copie ({ $count })
files-without-many-unread = Ciò che i file contengono non si è potuto leggere
# In the line at the foot of the window, while they are made.
files-without-many-working = Creazione di { $count } copie…
files-without-many-progress = Creazione di una copia, { $done } su { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] 1 copia creata: { $before } → { $after }
    [many] { $count } copie create: { $before } → { $after }
   *[other] { $count } copie create: { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] 1 copia non si è potuta creare
    [many] { $count } copie non si sono potute creare
   *[other] { $count } copie non si sono potute creare
}
files-without-many-nothing = Nessuna copia si è potuta creare
files-without-many-failed = Le copie non si sono potute creare

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Cartella
files-column-name = Nome del file
files-column-size = Dimensione
files-column-reference = Riferimento
files-column-added = Data di aggiunta
files-column-kind = Tipo
files-columns = Colonne
files-sort-folder = Per cartella

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Mostra gli elementi
files-thing-hide = Nascondi gli elementi
files-thing-show-page = Mostra nella pagina
files-thing-page = Pagina { $page }
files-thing-more = { $count ->
    [one] e 1 altro
    [many] e altri { $count }
   *[other] e altri { $count }
}
files-thing-none = Non se n'è potuto leggere nulla.
files-thing-untitled = Senza nome
files-thing-empty = Vuoto
# The kinds of comments and markings.
files-thing-note = Nota
files-thing-highlight = Evidenziazione
files-thing-underline = Sottolineato
files-thing-struckOut = Barrato
files-thing-text = Testo sulla pagina
files-thing-line = Linea
files-thing-shape = Forma
files-thing-drawing = Disegno
files-thing-stamp = Timbro
files-thing-marking = Segno
# Where a link leads.
files-thing-to-page = Alla pagina { $page }
files-thing-to-named = A «{ $name }» nel file
files-thing-to-file = Al file { $name }
files-thing-to-nowhere = Destinazione sconosciuta
# Where a script runs.
files-thing-runs-opening = Quando il file si apre
files-thing-runs-name = Con il nome «{ $name }»
files-thing-runs-field = Al campo «{ $name }»
files-thing-runs-page = Quando la pagina { $page } si apre o si chiude
files-thing-runs-marking = A un segno nella pagina { $page }
files-thing-runs-document = Quando il file si chiude, si salva o si stampa
files-thing-runs-other = Altrove nel file
