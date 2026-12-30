# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = Filer
files-all = Alle filer
files-file = Fil
files-unread = Filene kunne ikkje lesast
files-count = { $count ->
    [one] { $count } fil
   *[other] { $count } filer
}
files-shown-of = { $shown } av { $count ->
    [one] { $count } fil
   *[other] { $count } filer
}
files-selected-of = { $selected } av { $count } valt
files-selected = { $count ->
    [one] { $count } fil vald
   *[other] { $count } filer valde
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = Filtype
files-kind-pdf = PDF
files-kind-picture = Bilete
files-kind-document = Tekstfil
files-kind-font = Skrift
files-kind-other = Anna fil

## Taking in.

files-add = Legg til filer …
files-add-title = Legg til filer
files-add-folder = Legg til ei mappe …
files-add-folder-title = Legg til ei mappe
files-more = Fleire måtar å leggje til på
files-taking-in = { $count ->
    [one] Tek inn ei fil …
   *[other] Tek inn { $count } filer og mapper …
}
files-taking-in-progress = Tek inn { $done } av { $count }: { $name }
files-taken-in = { $count ->
    [one] Éi fil teken inn
   *[other] { $count } filer tekne inn
}
files-same = { $count } fanst frå før
files-folders-made = { $count ->
    [one] éi mappe laga
   *[other] { $count } mapper laga
}
files-problems = { $count ->
    [one] éi kunne ikkje lesast
   *[other] { $count } kunne ikkje lesast
}
files-taken-none = Ingenting vart teke inn
files-take-in-failed = Filene kunne ikkje takast inn

## Empty, searched and filtered.

files-empty = Ingen filer enno
files-empty-text = Legg til filer eller ei mappe, eller slepp dei her. Alle typar filer blir tekne vare på, og ei mappe held på mappene i den.
files-folder-empty = Ingenting i denne mappa
files-folder-empty-text = Slepp filer her, eller dra dei hit frå ei anna mappe.
files-search = Søk i filene
files-search-in = Søk i { $name }
files-search-clear = Tøm søket
files-nothing-found = Ingenting funne
files-nothing-found-text = Inga fil har dei orda i namnet sitt eller i referansen sin.
files-nothing-passes = Inga fil her slepp gjennom filtera.
files-filters = Filtrer
files-filters-on = { $count ->
    [one] Filter: eitt er på
   *[other] Filter: { $count } er på
}
files-filter-kind = Type
files-filter-all = Alle typar
files-filter-pdf = PDF-ar
files-filter-picture = Bilete
files-filter-document = Tekstfiler
files-filter-font = Skrifter
files-filter-other = Andre filer
files-filter-unassigned = Berre dei utan referanse
files-filter-search-all = Søk i alle mappene
# A row of a type over the folders, with no file of it.
files-type-empty = Ingen filer av denne typen
files-filter-clear = Fjern filtera
files-sort = Sorter
files-sort-name = Etter namn
files-sort-reference = Etter referanse
files-sort-added = Etter dato lagd til
files-sort-size = Etter storleik
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = A til Å
files-sort-z-a = Å til A
files-sort-newest = Nyaste først
files-sort-oldest = Eldste først
files-sort-largest = Største først
files-sort-smallest = Minste først
files-sort-pdfs-first = PDF-ar først
files-sort-others-first = Andre filer først

## The list.

files-no-reference = Ingen referanse
files-missing = manglar
files-reveal = Vis i filhandsamaren
files-move = Flytt …
files-move-to = Flytt til
files-move-failed = Fila kunne ikkje flyttast
files-at-top = Øvste nivå

## Folders.

files-folders = Mapper
files-folders-hint = Mapper held orden på filene: éin stad for kvar fil. Ei mappe som blir lagd til, held på mappene som ligg i den.
files-folder-new = Ny mappe
files-folder-new-in = Ny mappe i { $name }
files-folder-new-inside = Ny mappe inni
files-folder-name = Namnet på mappa
files-folder-name-failed = Mappa kunne ikkje få namn
files-folder-move-to = Flytt til
files-folder-to-top = Til øvste nivå
files-folder-move-failed = Mappa kunne ikkje flyttast
files-folder-expand = Opne
files-folder-collapse = Lukk
files-folder-delete = Slett mappa
files-folder-delete-title = Slette mappa «{ $name }»?
files-folder-delete-empty = Mappa er tom.
files-folder-delete-subfolders = { $count ->
    [one] Mappa inneheld éi undermappe. Kva skal skje med den?
   *[other] Mappa inneheld { $count } undermapper. Kva skal skje med dei?
}
files-folder-move-up = Flytt opp eitt nivå
files-folder-delete-all-under = Slett alle mappene under denne
files-folder-delete-files = { $count ->
    [one] Mappa inneheld éi fil. Kva skal skje med den?
   *[other] Mappa inneheld { $count } filer. Kva skal skje med dei?
}
files-folder-delete-files-under = { $count ->
    [one] Mappa og mappene under den inneheld éi fil. Kva skal skje med den?
   *[other] Mappa og mappene under den inneheld { $count } filer. Kva skal skje med dei?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [one] Éi av dei høyrer til ein referanse, som ville miste den.
   *[other] { $count } av dei høyrer til referansar, som ville miste dei.
}
files-folder-files-to-parent = Legg i mappa over
files-folder-files-delete = Slett
files-folder-delete-failed = Mappa kunne ikkje slettast

## The pane of a file.

files-name = Namn
files-references = Referansar
files-unassigned = Utan referanse: fila høyrer ikkje til nokon referanse.
files-assign = Gi til ein referanse …
files-assign-title = Gi «{ $name }» til ein referanse
files-assign-failed = Det gjekk ikkje å gi fila til referansen
files-unassign = Ta frå «{ $name }»
files-unassign-failed = Fila kunne ikkje takast frå referansen
files-about = Filopplysningar
files-size = Filstorleik
files-pages = Sider
# $text is one of the three below.
files-pdf-pages = { $count ->
    [one] { $count } side · { $text }
   *[other] { $count } sider · { $text }
}
files-pdf-has-text = har tekst
files-pdf-no-text = ingen tekst
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = kunne ikkje lesast: { $reason }
files-pdf-some-text = { $count ->
    [one] éi side utan tekst
   *[other] { $count } sider utan tekst
}
files-added = Lagd til
files-origin = Kom frå
files-searchable = Gjer søkbar …
files-read-into = Importer teksten …
files-read-text = Les teksten …
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Kopi utan metadata
files-without-details-done = Teke vare på som { $name }
files-without-details-nothing = Ingen metadata å fjerne
files-without-details-failed = Metadata kunne ikkje fjernast
files-bring-in = Hent inn som element …
files-rename-failed = Fila kunne ikkje få nytt namn

## Removing.

files-remove = Fjern
files-remove-title = Fjerne «{ $name }»?
files-remove-message = Fila blir sletta.
files-remove-message-assigned = { $count ->
    [one] Fila høyrer til { $names }, som mistar den. Den blir sletta.
   *[other] Fila høyrer til { $count } referansar, { $names }, som mistar den. Den blir sletta.
}
files-remove-many-title = Fjerne { $count } filer?
files-remove-many-message = Filene blir sletta.
files-remove-many-assigned = { $count ->
    [one] Éi av dei høyrer til ein referanse, som mistar den. Dei blir sletta.
   *[other] { $count } av dei høyrer til referansar, som mistar dei. Dei blir sletta.
}
files-remove-failed = Fila kunne ikkje fjernast
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] Éi mappe blir tom av det.
   *[other] { $count } mapper blir tomme av det.
}
files-remove-with-folders = Fjern, med dei tomme mappene
files-remove-keep-folders = Fjern, men la mappene stå
files-removing = Fjernar { $count } filer …
files-removed = { $count ->
    [0] Inga fil fjerna
    [one] Éi fil fjerna
   *[other] { $count } filer fjerna
}
files-removed-folders = { $count ->
    [one] éi tom mappe med dei
   *[other] { $count } tomme mapper med dei
}
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = Slett med filene

## Choosing a reference.

files-choose-reference = Vel ein referanse
files-choose-search = Søk etter forfattar, tittel eller år
files-choose-references = Referansar
files-choose-none = Ingen referanse har dei orda.
files-choose-empty = Du har ingen referansar enno.
files-choose-more = … og { $count } til: søk for å finne dei
files-choose-files = Filer
files-choose-files-search = Søk etter namn, eller etter verket ei fil høyrer til
files-choose-files-none = Inga fil som svarer til det
files-choose-add = { $count ->
    [0] Legg til filer
    [one] Legg til éi fil
   *[other] Legg til { $count } filer
}
files-added-to = { $count ->
    [one] Éi fil lagd til «{ $title }»
   *[other] { $count } filer lagde til «{ $title }»
}
files-choose-new = Ny referanse …
files-choose = Vel

## Nothing selected.

files-none-selected = Inga fil vald
files-none-selected-text = Vel ei fil for å sjå detaljane.
# $name is the folder in view, or “All files”.
files-tally = { $name }: { $count ->
    [one] éi fil
   *[other] { $count } filer
}, { $unassigned } utan referanse

## The going-through: files given to their references.

files-go-through-head = Knyt filer til referansar …
files-go-through-chosen = { $count ->
    [one] Gå gjennom den …
   *[other] Gå gjennom desse { $count } …
}
files-go-through-nothing = Kvar fil her høyrer til ein referanse
files-folder-go-through = Gå gjennom filene utan referanse …
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] Éi fil her høyrer ikkje til nokon referanse.
   *[other] { $count } filer her høyrer ikkje til nokon referanse.
}
files-unassigned-go = Gå gjennom dei …
files-unassigned-hide = Gøym dette
files-going-title = Knyt filer til referansar
files-going-subtitle = { $count ->
    [one] Éi fil
   *[other] { $count } filer
}
files-going-finding = { $count ->
    [one] Finn ut kva fila er …
   *[other] Finn ut kva dei { $count } filene er …
}
files-going-progress = { $done } av { $count }: { $name }
files-going-finding-hint = Kvar fil blir lesen etter ein identifikator og ein tittel, namnet blir lese, og første side blir samanlikna med referansane dine. Det som blir funne ut, blir hugsa så lenge programmet er ope.
files-going-stop = Stopp
files-going-failed = Det lét seg ikkje finne ut kva filene er
files-going-all-certain = { $count ->
    [one] Den eine som sikkert er funnen:
   *[other] Alle { $count } som sikkert er funne:
}
files-going-all-probable = { $count ->
    [one] Den eine som truleg er funnen:
   *[other] Alle { $count } som truleg er funne:
}
files-going-all-new = { $count ->
    [one] Den eine som er ny, frå tenestene:
   *[other] Alle { $count } som er nye, frå tenestene:
}
files-going-all-nothing = { $count ->
    [one] Den eine der ingenting vart funne:
   *[other] Dei { $count } der ingenting vart funne:
}
files-going-this-new = Ny referanse
files-going-show-all = Vis alle { $count }
files-going-what = Referanse for { $name }
files-going-this = Denne
files-going-other = Ein annan …
files-going-new = Ny referanse …
files-going-later = Seinare
files-going-certain = sikker
files-going-probable = sannsynleg
files-going-which = Føreslått referanse
# $origin is where the description comes from: a service, or the file.
files-going-lookup = Ein ny referanse · frå { $origin }
files-going-nothing = Ingenting funne
files-going-chosen = Vald
files-going-made-here = Laga her
files-going-none = Det gjekk ikkje å gå gjennom nokon av filene.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] Éi fil vart ikkje sett på. Den blir ståande som den er, til ein annan gong.
   *[other] { $count } filer vart ikkje sette på. Dei blir ståande som dei er, til ein annan gong.
}
files-going-counts = { $assign } å gi til referansar, { $later } til seinare
files-going-done = { $count ->
    [0] Ingenting å gi
    [one] Gi éi fil til referansen sin
   *[other] Gi { $count } filer til referansane sine
}
files-going-applying = Gir filene til referansane sine …
files-going-source = Filene
files-going-assigned = { $count ->
    [0] Inga fil gitt til ein referanse
    [one] Éi fil gitt til ein referanse
   *[other] { $count } filer gitt til referansar
}
files-going-made = { $count ->
    [one] éin ny referanse
   *[other] { $count } nye referansar
}
files-going-later-count = { $count } til seinare
files-going-undo = Angre
files-going-undone = { $count ->
    [0] Inga fil teken tilbake
    [one] Éi fil teken tilbake
   *[other] { $count } filer tekne tilbake
}
files-going-undone-made = { $count ->
    [one] éin ny referanse fjerna
   *[other] { $count } nye referansar fjerna
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [one] Angre: éi fil gitt til referansen sin
   *[other] Angre: { $count } filer gitt til referansane sine
}

## Exporting.

files-export-folder-title = Vel mappa det skal eksporterast til
files-export-title = { $count ->
    [one] Eksporter éi fil
   *[other] Eksporter { $count } filer
}
files-export-all-what = Kvar fil blir skriven til mappa du vel etterpå, under namnet på referansen sin, Forfattar År - Tittel, eller sitt eige der den ikkje har nokon; mappene dine blir mapper i den.
files-export-folder-what = Filene i mappa blir skrivne til mappa du vel etterpå, under namna på referansane sine, eller under sine eigne der dei ikkje har nokon; mappene under den blir mapper i den.
files-export-files-what = { $count ->
    [one] Fila blir skriven til mappa du vel etterpå, under namnet på referansen sin, eller under sitt eige der den ikkje har nokon.
   *[other] Filene blir skrivne til mappa du vel etterpå, under namna på referansane sine, eller under sine eigne der dei ikkje har nokon.
}
files-export-bib = Med ei references.bib
files-export-bib-hint = Verka som filene høyrer til, der kvart nemner filene sine der dei blir skrivne, slik at Zotero eller JabRef les heile mappa.
files-export-go = Vel mappa …
files-exporting = { $count ->
    [one] Eksporterer ei fil …
   *[other] Eksporterer { $count } filer …
}
files-exporting-progress = Eksporterer { $done } av { $count }: { $name }
files-exported = { $count ->
    [0] Inga fil eksportert
    [one] Éi fil eksportert
   *[other] { $count } filer eksporterte
}
files-exported-folders = { $count ->
    [one] éi mappe
   *[other] { $count } mapper
}
files-exported-bib = med ei references.bib
files-exported-stopped = stoppa med { $count } att
files-exported-show = Vis
files-export-failed = Filene kunne ikkje eksporterast
files-reveal-failed = Mappa kunne ikkje visast
files-export = Eksporter …
files-export-chosen = Eksporter desse { $count } …
files-export-all = Eksporter alle filene …

## A file shown in a side of the window (2026-10-26).

files-show = Legg til i fanene til eit dokument …
files-open-elsewhere = Opne i eit anna program

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = Vis
files-rename = Gi nytt namn
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Trykk to gonger, eller F2, for å gi nytt namn
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = Opne i { $program }
files-open-with = Opne med …
# The title of the window in which the program is chosen as a file.
files-open-with-title = Opne «{ $name }» med
# What the window offers to choose, on macOS.
files-open-with-programs = Program
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Eit anna program …
files-open-with-system = Systemstandard

# One place for files: images are files of the library (ADR 0070).
files-add-images = Legg til bilete …
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [one] «{ $name }» er blant filene
   *[other] { $count } bilete er blant filene
}

# One place for files, the view (ADR 0070).
files-view = Vising
files-as-list = Liste
files-as-grid = Miniatyrar
files-size-small = Små
files-size-medium = Middels
files-size-large = Store
files-include-subfolders = Ta med undermappene
files-sort-kind = Etter type
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Brukt i
files-used-figure = Eit bilete i { $project }
files-used-figures = Eit bilete i { $count } dokument
files-used-font = Ei skrift i { $project }
files-used-fonts = Ei skrift i { $count } dokument
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = Ein presseprofil i { $project }
files-used-profiles = Ein presseprofil i { $count } dokument
files-used-nowhere = Ikkje brukt enno
files-pixels-label = Oppløysing
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Skildring
files-preview-none = Inga førehandsvising for denne filtypen
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Laga av
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] Den er eit bilete i eit dokument, som då ikkje vil vise noko der.
   *[other] Den er eit bilete i { $count } dokument, som då ikkje vil vise noko der.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] Eit dokument er sett i den, og vil sjå annleis ut der skrifta ikkje er installert.
   *[other] { $count } dokument er sette i den, og vil sjå annleis ut der skrifta ikkje er installert.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] Den er profilen for trykkpressa eit dokument blir eksportert for, og det kan ikkje gjerast utan den.
   *[other] Den er profilen for trykkpressa { $count } dokument blir eksporterte for, og det kan ikkje gjerast utan den.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Blant dei er bilete i eit dokument, som då ikkje vil vise noko der.
   *[other] Blant dei er bilete i { $count } dokument, som då ikkje vil vise noko der.
}
files-remove-many-used-font = { $count ->
    [one] Eit dokument er sett i ei skrift blant dei, og vil sjå annleis ut der skrifta ikkje er installert.
   *[other] { $count } dokument er sette i skrifter blant dei, og vil sjå annleis ut der skriftene ikkje er installerte.
}
files-remove-many-used-profile = { $count ->
    [one] Blant dei er profilen for trykkpressa eit dokument blir eksportert for, og det kan ikkje gjerast utan den.
   *[other] Blant dei er profilar for trykkpressene { $count } dokument blir eksporterte for, og det kan ikkje gjerast utan dei.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Kopiar laga av den

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = Ingen dokument å leggje til i
files-added-to-tabs = Lagd til i fanene til { $project }
files-already-in-tabs = Allereie i fanene til { $project }
files-show-tabs = Vis
files-name-by-reference = Gi namn etter referansen
files-name-by-references = Gi namn etter referansane
files-named = { $count ->
    [one] Éi fil fekk namn etter referansen sin
   *[other] { $count } filer fekk namn etter referansane sine
}
files-named-kept = { $count ->
    [one] Éi fil utan referanse heldt på namnet sitt
   *[other] { $count } filer utan referanse heldt på namna sine
}
files-named-none = Namna var allereie etter referansane

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Kopier
files-copy-chosen = Kopier desse { $count }
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [one] Kopier biletet
   *[other] Kopier dei { $count } bileta
}
files-copied = { $count ->
    [one] Kopiert
   *[other] { $count } filer kopierte
}
files-copy-failed = Fila kunne ikkje kopierast

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Gjer mindre …
files-smaller-title = Gjer «{ $name }» mindre
# Under the title of the dialog.
files-smaller-beside = Ei ny fil blir laga ved sida av.
files-smaller-resolution = Oppløysing (dpi)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Uendra
# How good the JPEG of each image is made.
files-smaller-quality = Kvalitet
files-smaller-high = Høg
files-smaller-medium = Middels
files-smaller-low = Låg
files-smaller-colour = Farge
files-smaller-grey = Gråtonar
files-smaller-black-white = Svart og kvitt
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = Omtrent { $before } → { $after }
files-smaller-trying = Prøver …
files-smaller-no-images = Den har ingen bilete.
files-smaller-none = Ingenting ville blitt mindre.
files-smaller-go = Gjer mindre
# In the line at the foot of the window, while it is made.
files-smaller-working = Gjer «{ $name }» mindre …
files-smaller-progress = Gjer «{ $name }» mindre, bilete { $done } av { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Gjort mindre: { $before } → { $after }
files-smaller-left = { $count ->
    [one] Eitt bilete vart ståande som det var
   *[other] { $count } bilete vart ståande som dei var
}
files-smaller-nothing = Ingenting i «{ $name }» kunne gjerast mindre
files-smaller-failed = «{ $name }» kunne ikkje gjerast mindre

## The reference of one file, and the services searched by title (record 0156).

files-find = Finn referansen …
files-find-title = Referansen til «{ $name }»
files-find-finding = Leitar etter referansen …
files-find-read = Lese i fila
files-find-read-title = Tittel
files-find-read-people = Personar
files-find-read-year = År
files-find-read-number = Nummer
files-find-read-nothing = Ingenting kunne lesast i den.
files-find-proposals = Framlegg
files-find-words = Søk etter
files-find-search = Søk
files-find-stop = Stopp
files-find-this = Denne
files-find-other = Ein annan referanse …
files-find-new = Ny referanse
files-find-given = Gitt til { $reference }
files-find-failed = Referansen kunne ikkje finnast
files-find-give-failed = Det gjekk ikkje å gi fila til referansen
files-proposed-searched = Ein ny referanse · frå { $source }, etter tittelen
files-proposed-words = Ein ny referanse · frå { $source }, etter orda det vart søkt etter
files-proposed-sent = Søkt etter: { $words }
files-going-search-titles = Søk etter tittel der ikkje noko nummer blir funne
files-going-searching = Søkjer etter tittel …

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Rydd opp i fila …
# The same, for several PDFs at once.
files-unclutter-many = Rydd opp i filene …
files-without-title = Ein kopi av «{ $name }» utan …
# Under the title of the window.
files-without-beside = Ei ny fil blir laga ved sida av.
files-without-reading = Les …
files-without-nothing = Den har ingenting som kan takast ut.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Kommentarar og markeringar
files-without-kind-repeated = Gjentekne bilete
files-without-kind-links = Lenkjer
files-without-kind-bookmarks = Bokmerke
files-without-kind-attached = Vedlagde filer
files-without-kind-forms = Skjema
files-without-kind-scripts = Skript
files-without-kind-thumbnails = Miniatyrar
files-without-kind-about = Metadata
files-without-kind-programs = Programdata
files-without-kind-unseen = Gøymt tekstlag
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] 1 kommentar
   *[other] { $count } kommentarar
}
files-without-count-links = { $count ->
    [one] 1 lenkje
   *[other] { $count } lenkjer
}
files-without-count-bookmarks = { $count ->
    [one] 1 bokmerke
   *[other] { $count } bokmerke
}
files-without-count-attached = { $count ->
    [one] 1 fil
   *[other] { $count } filer
}
files-without-count-forms = { $count ->
    [one] 1 felt
   *[other] { $count } felt
}
files-without-count-scripts = { $count ->
    [one] 1 skript
   *[other] { $count } skript
}
files-without-count-thumbnails = { $count ->
    [one] på 1 side
   *[other] på { $count } sider
}
files-without-count-programs = { $count ->
    [one] på 1 stad
   *[other] på { $count } stader
}
files-without-count-unseen = { $count ->
    [one] på 1 side
   *[other] på { $count } sider
}
# Of a picture repeated: on how many pages it is drawn.
files-without-on-pages = { $count ->
    [one] på 1 side
   *[other] på { $count } sider
}
# What stands for a picture repeated: its size in pixels.
files-without-picture-alt = Eit bilete på { $width } × { $height }
files-without-signed = PDF-en er signert; kopien er det ikkje.
files-without-filled = Utfylte verdiar blir fjerna saman med skjemaa.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = Omtrent { $before } → { $after }
files-without-go = Lag kopien
# In the line at the foot of the window, while it is made.
files-without-working = Lagar ein kopi av «{ $name }» …
files-without-progress = Lagar ein kopi av «{ $name }», side { $done } av { $count }
# The message when it is made: the size before, and the size after.
files-without-made = Laga ein kopi: { $before } → { $after }
files-without-failed = Ingen kopi av «{ $name }» kunne lagast

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Kvar ny fil blir laga ved sida av PDF-en sin. Ingen blir fjerna.
files-many-stop = Stopp
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Stoppa etter { $done } av { $count }
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] 1 fil kunne ikkje lesast
   *[other] { $count } filer kunne ikkje lesast
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] Fila som vart laga, er fjerna
   *[other] Dei { $count } filene som vart laga, er fjerna
}
files-many-undo-failed = Filene som vart laga, kunne ikkje fjernast
files-smaller-many-title = Gjer { $count } PDF-ar mindre
# While what each comes to is found, one file after another.
files-smaller-many-trying = Prøver { $done } av { $count }: { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → omtrent { $after }
files-smaller-many-no-images = Ingen bilete
files-smaller-many-not-tried = Ikkje prøvd
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [one] 1 fil med lite å spare
   *[other] { $count } filer med lite å spare
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [one] 1 fil, { $before } → omtrent { $after }
   *[other] { $count } filer, { $before } → omtrent { $after }
}
files-smaller-many-go = Gjer mindre ({ $count })
files-smaller-many-unread = Kva filene blir til, kunne ikkje finnast
# In the line at the foot of the window, while they are made.
files-smaller-many-working = Gjer { $count } PDF-ar mindre …
files-smaller-many-progress = Gjer mindre, { $done } av { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] 1 fil gjord mindre: { $before } → { $after }
   *[other] { $count } filer gjorde mindre: { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] 1 vart ikkje mindre og fekk inga ny fil
   *[other] { $count } vart ikkje mindre og fekk inga ny fil
}
files-smaller-many-not-made = { $count ->
    [one] 1 kunne ikkje gjerast mindre
   *[other] { $count } kunne ikkje gjerast mindre
}
files-smaller-many-nothing = Ingenting kunne gjerast mindre
files-smaller-many-failed = Filene kunne ikkje gjerast mindre
files-without-many-title = Kopiar av { $count } PDF-ar utan …
# While what each file holds is read, one file after another.
files-without-many-reading = Les { $done } av { $count }: { $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [one] i 1 fil
   *[other] i { $count } filer
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [one] 1 fil til
   *[other] { $count } filer til
}
files-without-many-signed = { $count ->
    [one] 1 fil er signert; kopien er det ikkje.
   *[other] { $count } filer er signerte; kopiane er det ikkje.
}
files-without-many-filled = { $count ->
    [one] Det som er fylt ut, forsvinn med skjemaet, i 1 fil.
   *[other] Det som er fylt ut, forsvinn med skjemaet, i { $count } filer.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] 1 fil, { $before } → omtrent { $after }
   *[other] { $count } filer, { $before } → omtrent { $after }
}
files-without-many-go = Lag kopiane ({ $count })
files-without-many-unread = Kva filene inneheld, kunne ikkje lesast
# In the line at the foot of the window, while they are made.
files-without-many-working = Lagar { $count } kopiar …
files-without-many-progress = Lagar ein kopi, { $done } av { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] 1 kopi laga: { $before } → { $after }
   *[other] { $count } kopiar laga: { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] 1 kopi kunne ikkje lagast
   *[other] { $count } kopiar kunne ikkje lagast
}
files-without-many-nothing = Ingen kopi kunne lagast
files-without-many-failed = Kopiane kunne ikkje lagast

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Mappe
files-column-name = Filnamn
files-column-size = Storleik
files-column-reference = Referanse
files-column-added = Lagd til
files-column-kind = Type
files-columns = Kolonnar
files-sort-folder = Etter mappe

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Vis innhald
files-thing-hide = Gøym innhald
files-thing-show-page = Vis på sida
files-thing-page = Side { $page }
files-thing-more = { $count ->
    [one] og 1 til
   *[other] og { $count } til
}
files-thing-none = Ingenting av det kunne lesast.
files-thing-untitled = Utan namn
files-thing-empty = Tom
# The kinds of comments and markings.
files-thing-note = Merknad
files-thing-highlight = Utheving
files-thing-underline = Understreka
files-thing-struckOut = Gjennomstreka
files-thing-text = Tekst på sida
files-thing-line = Linje
files-thing-shape = Form
files-thing-drawing = Teikning
files-thing-stamp = Stempel
files-thing-marking = Markering
# Where a link leads.
files-thing-to-page = Til side { $page }
files-thing-to-named = Til «{ $name }» i fila
files-thing-to-file = Til fila { $name }
files-thing-to-nowhere = Ukjent mål
# Where a script runs.
files-thing-runs-opening = Når fila blir opna
files-thing-runs-name = Ved namnet «{ $name }»
files-thing-runs-field = Ved feltet «{ $name }»
files-thing-runs-page = Når side { $page } blir opna eller lukka
files-thing-runs-marking = Ved ei markering på side { $page }
files-thing-runs-document = Når fila blir lukka, lagra eller skriven ut
files-thing-runs-other = Andre stader i fila
