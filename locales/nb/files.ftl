# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = Filer
files-all = Alle filer
files-file = Fil
files-unread = Filene kunne ikke leses
files-count = { $count ->
    [one] { $count } fil
   *[other] { $count } filer
}
files-shown-of = { $shown } av { $count ->
    [one] { $count } fil
   *[other] { $count } filer
}
files-selected-of = { $selected } valgt av { $count }
files-selected = { $count ->
    [one] { $count } fil valgt
   *[other] { $count } filer valgt
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = Filtype
files-kind-pdf = PDF
files-kind-picture = Bilde
files-kind-document = Tekstfil
files-kind-font = Skrift
files-kind-other = Annen fil

## Taking in.

files-add = Legg til filer …
files-add-title = Legg til filer
files-add-folder = Legg til en mappe …
files-add-folder-title = Legg til en mappe
files-more = Flere måter å legge til på
files-taking-in = { $count ->
    [one] Tar inn en fil …
   *[other] Tar inn { $count } filer og mapper …
}
files-taking-in-progress = Tar inn { $done } av { $count }: { $name }
files-taken-in = { $count ->
    [one] Én fil tatt inn
   *[other] { $count } filer tatt inn
}
files-same = { $count } fantes fra før
files-folders-made = { $count ->
    [one] én mappe laget
   *[other] { $count } mapper laget
}
files-problems = { $count ->
    [one] én kunne ikke leses
   *[other] { $count } kunne ikke leses
}
files-taken-none = Ingenting ble tatt inn
files-take-in-failed = Filene kunne ikke tas inn

## Empty, searched and filtered.

files-empty = Ingen filer ennå
files-empty-text = Legg til filer eller en mappe, eller slipp dem her. Alle typer filer tas vare på, og en mappe beholder mappene i den.
files-folder-empty = Ingenting i denne mappen
files-folder-empty-text = Slipp filer her, eller dra dem hit fra en annen mappe.
files-search = Søk i filene
files-search-in = Søk i { $name }
files-search-clear = Tøm søket
files-nothing-found = Ingenting funnet
files-nothing-found-text = Ingen fil har de ordene i navnet sitt eller i referansen sin.
files-nothing-passes = Ingen fil her slipper gjennom filtrene.
files-filters = Filtrer
files-filters-on = { $count ->
    [one] Filtrer: ett er på
   *[other] Filtrer: { $count } er på
}
files-filter-kind = Type
files-filter-all = Alle typer
files-filter-pdf = PDF-er
files-filter-picture = Bilder
files-filter-document = Tekstfiler
files-filter-font = Skrifter
files-filter-other = Andre filer
files-filter-unassigned = Bare dem uten referanse
files-filter-search-all = Søk i alle mapper
# A row of a type over the folders, with no file of it.
files-type-empty = Ingen filer av denne typen
files-filter-clear = Fjern filtrene
files-sort = Sorter
files-sort-name = Etter navn
files-sort-reference = Etter referanse
files-sort-added = Etter dato lagt til
files-sort-size = Etter størrelse
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = A til Å
files-sort-z-a = Å til A
files-sort-newest = Nyeste først
files-sort-oldest = Eldste først
files-sort-largest = Største først
files-sort-smallest = Minste først
files-sort-pdfs-first = PDF-er først
files-sort-others-first = Andre filer først

## The list.

files-no-reference = Ingen referanse
files-missing = mangler
files-reveal = Vis i filbehandleren
files-move = Flytt …
files-move-to = Flytt til
files-move-failed = Filen kunne ikke flyttes
files-at-top = Øverste nivå

## Folders.

files-folders = Mapper
files-folders-hint = Mapper holder orden på filene: ett sted for hver fil. En mappe som legges til, beholder mappene i den.
files-folder-new = Ny mappe
files-folder-new-in = Ny mappe i { $name }
files-folder-new-inside = Ny mappe inni
files-folder-name = Navnet på mappen
files-folder-name-failed = Mappen kunne ikke få navn
files-folder-move-to = Flytt til
files-folder-to-top = Til øverst
files-folder-move-failed = Mappen kunne ikke flyttes
files-folder-expand = Åpne
files-folder-collapse = Lukk
files-folder-delete = Slett mappen
files-folder-delete-title = Slette mappen «{ $name }»?
files-folder-delete-empty = Mappen er tom.
files-folder-delete-subfolders = { $count ->
    [one] Mappen inneholder én undermappe. Hva skal skje med den?
   *[other] Mappen inneholder { $count } undermapper. Hva skal skje med dem?
}
files-folder-move-up = Flytt opp ett nivå
files-folder-delete-all-under = Slett alle mappene under denne
files-folder-delete-files = { $count ->
    [one] Mappen inneholder én fil. Hva skal skje med den?
   *[other] Mappen inneholder { $count } filer. Hva skal skje med dem?
}
files-folder-delete-files-under = { $count ->
    [one] Mappen og mappene under den inneholder én fil. Hva skal skje med den?
   *[other] Mappen og mappene under den inneholder { $count } filer. Hva skal skje med dem?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [one] Én av dem hører til en referanse, som ville miste den.
   *[other] { $count } av dem hører til referanser, som ville miste dem.
}
files-folder-files-to-parent = Legg i overordnet mappe
files-folder-files-delete = Slett
files-folder-delete-failed = Mappen kunne ikke slettes

## The pane of a file.

files-name = Navn
files-references = Referanser
files-unassigned = Uten referanse: filen hører ikke til noen referanse.
files-assign = Gi til en referanse …
files-assign-title = Gi «{ $name }» til en referanse
files-assign-failed = Filen kunne ikke gis til referansen
files-unassign = Ta fra «{ $name }»
files-unassign-failed = Filen kunne ikke tas fra referansen
files-about = Fildetaljer
files-size = Filstørrelse
files-pages = Sider
# $text is one of the three below.
files-pdf-pages = { $count ->
    [one] { $count } side · { $text }
   *[other] { $count } sider · { $text }
}
files-pdf-has-text = har tekst
files-pdf-no-text = ingen tekst
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = kunne ikke leses: { $reason }
files-pdf-some-text = { $count ->
    [one] én side uten tekst
   *[other] { $count } sider uten tekst
}
files-added = Lagt til
files-origin = Kom fra
files-searchable = Gjør søkbar …
files-read-into = Importer teksten …
files-read-text = Les teksten …
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Kopi uten metadata
files-without-details-done = Beholdt som { $name }
files-without-details-nothing = Ingen metadata å fjerne
files-without-details-failed = Metadataene kunne ikke fjernes
files-bring-in = Hent inn som elementer …
files-rename-failed = Filen kunne ikke få nytt navn

## Removing.

files-remove = Fjern
files-remove-title = Fjerne «{ $name }»?
files-remove-message = Filen slettes.
files-remove-message-assigned = { $count ->
    [one] Filen hører til { $names }, som mister den. Den slettes.
   *[other] Filen hører til { $count } referanser, { $names }, som mister den. Den slettes.
}
files-remove-many-title = Fjerne { $count } filer?
files-remove-many-message = Filene slettes.
files-remove-many-assigned = { $count ->
    [one] Én av dem hører til en referanse, som mister den. De slettes.
   *[other] { $count } av dem hører til referanser, som mister dem. De slettes.
}
files-remove-failed = Filen kunne ikke fjernes
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] Én mappe blir tom av det.
   *[other] { $count } mapper blir tomme av det.
}
files-remove-with-folders = Fjern, med de tomme mappene
files-remove-keep-folders = Fjern, behold mappene
files-removing = Fjerner { $count } filer …
files-removed = { $count ->
    [0] Ingen fil fjernet
    [one] Én fil fjernet
   *[other] { $count } filer fjernet
}
files-removed-folders = { $count ->
    [one] én tom mappe med dem
   *[other] { $count } tomme mapper med dem
}
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = Slett med filene

## Choosing a reference.

files-choose-reference = Velg en referanse
files-choose-search = Søk etter forfatter, tittel eller år
files-choose-references = Referanser
files-choose-none = Ingen referanse har de ordene.
files-choose-empty = Du har ingen referanser ennå.
files-choose-more = … og { $count } til: søk for å finne dem
files-choose-files = Filer
files-choose-files-search = Søk etter navn, eller etter verket en fil hører til
files-choose-files-none = Ingen samsvarende filer
files-choose-add = { $count ->
    [0] Legg til filer
    [one] Legg til én fil
   *[other] Legg til { $count } filer
}
files-added-to = { $count ->
    [one] Én fil lagt til «{ $title }»
   *[other] { $count } filer lagt til «{ $title }»
}
files-choose-new = Ny referanse …
files-choose = Velg

## Nothing selected.

files-none-selected = Ingen fil valgt
files-none-selected-text = Velg en fil for å se detaljene.
# $name is the folder in view, or “All files”.
files-tally = { $name }: { $count ->
    [one] én fil
   *[other] { $count } filer
}, { $unassigned } uten referanse

## The going-through: files given to their references.

files-go-through-head = Knytt filer til referanser …
files-go-through-chosen = { $count ->
    [one] Gå gjennom den …
   *[other] Gå gjennom disse { $count } …
}
files-go-through-nothing = Hver fil her hører til en referanse
files-folder-go-through = Gå gjennom filene uten referanse …
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] Én fil her hører ikke til noen referanse.
   *[other] { $count } filer her hører ikke til noen referanse.
}
files-unassigned-go = Gå gjennom dem …
files-unassigned-hide = Skjul dette
files-going-title = Knytt filer til referanser
files-going-subtitle = { $count ->
    [one] Én fil
   *[other] { $count } filer
}
files-going-finding = { $count ->
    [one] Finner ut hva filen er …
   *[other] Finner ut hva de { $count } filene er …
}
files-going-progress = { $done } av { $count }: { $name }
files-going-finding-hint = Hver fil leses etter en identifikator og en tittel, navnet leses, og første side sammenlignes med referansene dine. Det som blir funnet ut, huskes så lenge programmet er åpent.
files-going-stop = Stopp
files-going-failed = Det lot seg ikke finne ut hva filene er
files-going-all-certain = { $count ->
    [one] Den ene som er funnet sikkert:
   *[other] Alle { $count } som er funnet sikkert:
}
files-going-all-probable = { $count ->
    [one] Den ene som er funnet som sannsynlig:
   *[other] Alle { $count } som er funnet som sannsynlige:
}
files-going-all-new = { $count ->
    [one] Den ene som er ny, fra tjenestene:
   *[other] Alle { $count } som er nye, fra tjenestene:
}
files-going-all-nothing = { $count ->
    [one] Den ene der ingenting ble funnet:
   *[other] De { $count } der ingenting ble funnet:
}
files-going-this-new = Ny referanse
files-going-show-all = Vis alle { $count }
files-going-what = Referanse for { $name }
files-going-this = Denne
files-going-other = En annen …
files-going-new = Ny referanse …
files-going-later = Senere
files-going-certain = sikker
files-going-probable = sannsynlig
files-going-which = Foreslått referanse
# $origin is where the description comes from: a service, or the file.
files-going-lookup = En ny referanse · fra { $origin }
files-going-nothing = Ingenting funnet
files-going-chosen = Valgt
files-going-made-here = Laget her
files-going-none = Ingen av filene kunne gås gjennom.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] Én fil ble ikke sett på. Den blir stående som den er, til en annen gang.
   *[other] { $count } filer ble ikke sett på. De blir stående som de er, til en annen gang.
}
files-going-counts = { $assign } å gi bort, { $later } senere
files-going-done = { $count ->
    [0] Ingenting å gi
    [one] Gi én fil til referansen sin
   *[other] Gi { $count } filer til referansene sine
}
files-going-applying = Gir filene til referansene sine …
files-going-source = Filene
files-going-assigned = { $count ->
    [0] Ingen fil gitt til en referanse
    [one] Én fil gitt til en referanse
   *[other] { $count } filer gitt til referanser
}
files-going-made = { $count ->
    [one] én ny referanse
   *[other] { $count } nye referanser
}
files-going-later-count = { $count } til senere
files-going-undo = Angre
files-going-undone = { $count ->
    [0] Ingen fil tatt tilbake
    [one] Én fil tatt tilbake
   *[other] { $count } filer tatt tilbake
}
files-going-undone-made = { $count ->
    [one] én ny referanse fjernet
   *[other] { $count } nye referanser fjernet
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [one] Angre: én fil gitt til referansen sin
   *[other] Angre: { $count } filer gitt til referansene sine
}

## Exporting.

files-export-folder-title = Velg mappen det skal eksporteres til
files-export-title = { $count ->
    [one] Eksporter én fil
   *[other] Eksporter { $count } filer
}
files-export-all-what = Hver fil skrives til mappen du velger etterpå, under navnet på referansen sin, Forfatter År - Tittel, eller sitt eget der den ikke har noen; mappene dine blir mapper i den.
files-export-folder-what = Filene i mappen skrives til mappen du velger etterpå, under navnene på referansene sine, eller sine egne der de ikke har noen; mappene under den blir mapper i den.
files-export-files-what = { $count ->
    [one] Filen skrives til mappen du velger etterpå, under navnet på referansen sin, eller sitt eget der den ikke har noen.
   *[other] Filene skrives til mappen du velger etterpå, under navnene på referansene sine, eller sine egne der de ikke har noen.
}
files-export-bib = Med en references.bib
files-export-bib-hint = Verkene filene hører til, der hvert nevner filene sine der de skrives, slik at Zotero eller JabRef leser mappen hel.
files-export-go = Velg mappen …
files-exporting = { $count ->
    [one] Eksporterer en fil …
   *[other] Eksporterer { $count } filer …
}
files-exporting-progress = Eksporterer { $done } av { $count }: { $name }
files-exported = { $count ->
    [0] Ingen fil eksportert
    [one] Én fil eksportert
   *[other] { $count } filer eksportert
}
files-exported-folders = { $count ->
    [one] én mappe
   *[other] { $count } mapper
}
files-exported-bib = med en references.bib
files-exported-stopped = stoppet med { $count } igjen
files-exported-show = Vis
files-export-failed = Filene kunne ikke eksporteres
files-reveal-failed = Mappen kunne ikke vises
files-export = Eksporter …
files-export-chosen = Eksporter disse { $count } …
files-export-all = Eksporter alle filene …

## A file shown in a side of the window (2026-10-26).

files-show = Legg til i et dokuments faner …
files-open-elsewhere = Åpne i et annet program

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = Vis
files-rename = Gi nytt navn
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Trykk to ganger, eller F2, for å gi nytt navn
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = Åpne i { $program }
files-open-with = Åpne med …
# The title of the window in which the program is chosen as a file.
files-open-with-title = Åpne «{ $name }» med
# What the window offers to choose, on macOS.
files-open-with-programs = Programmer
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Et annet program …
files-open-with-system = Systemstandard

# One place for files: images are files of the library (ADR 0070).
files-add-images = Legg til bilder …
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [one] «{ $name }» er blant filene
   *[other] { $count } bilder er blant filene
}

# One place for files, the view (ADR 0070).
files-view = Visning
files-as-list = Liste
files-as-grid = Miniatyrer
files-size-small = Små
files-size-medium = Middels
files-size-large = Store
files-include-subfolders = Ta med undermapper
files-sort-kind = Etter type
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Brukt i
files-used-figure = Et bilde i { $project }
files-used-figures = Et bilde i { $count } dokumenter
files-used-font = En skrift i { $project }
files-used-fonts = En skrift i { $count } dokumenter
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = En presseprofil i { $project }
files-used-profiles = En presseprofil i { $count } dokumenter
files-used-nowhere = Ikke brukt ennå
files-pixels-label = Oppløsning
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Beskrivelse
files-preview-none = Ingen forhåndsvisning for denne filtypen
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Laget av
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] Den er et bilde i et dokument, som da ikke vil vise noe der.
   *[other] Den er et bilde i { $count } dokumenter, som da ikke vil vise noe der.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] Et dokument er satt i den, og vil se annerledes ut der skriften ikke er installert.
   *[other] { $count } dokumenter er satt i den, og vil se annerledes ut der skriften ikke er installert.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] Den er profilen for trykkpressen et dokument eksporteres for, og det kan ikke gjøres uten den.
   *[other] Den er profilen for trykkpressen { $count } dokumenter eksporteres for, og det kan ikke gjøres uten den.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Blant dem er bilder i et dokument, som da ikke vil vise noe der.
   *[other] Blant dem er bilder i { $count } dokumenter, som da ikke vil vise noe der.
}
files-remove-many-used-font = { $count ->
    [one] Et dokument er satt i en skrift blant dem, og vil se annerledes ut der skriften ikke er installert.
   *[other] { $count } dokumenter er satt i skrifter blant dem, og vil se annerledes ut der skriftene ikke er installert.
}
files-remove-many-used-profile = { $count ->
    [one] Blant dem er profilen for trykkpressen et dokument eksporteres for, og det kan ikke gjøres uten den.
   *[other] Blant dem er profiler for trykkpressene { $count } dokumenter eksporteres for, og det kan ikke gjøres uten dem.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Kopier laget av den

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = Ingen dokumenter å legge til i
files-added-to-tabs = Lagt til i fanene til { $project }
files-already-in-tabs = Allerede i fanene til { $project }
files-show-tabs = Vis
files-name-by-reference = Gi navn etter referansen
files-name-by-references = Gi navn etter referansene
files-named = { $count ->
    [one] Én fil fikk navn etter referansen
   *[other] { $count } filer fikk navn etter referansene
}
files-named-kept = { $count ->
    [one] Én fil uten referanse beholdt navnet
   *[other] { $count } filer uten referanse beholdt navnet
}
files-named-none = Navnene var allerede etter referansene

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Kopier
files-copy-chosen = Kopier disse { $count }
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [one] Kopier bildet
   *[other] Kopier de { $count } bildene
}
files-copied = { $count ->
    [one] Kopiert
   *[other] { $count } filer kopiert
}
files-copy-failed = Filen kunne ikke kopieres

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Gjør mindre …
files-smaller-title = Gjør «{ $name }» mindre
# Under the title of the dialog.
files-smaller-beside = En ny fil lages ved siden av.
files-smaller-resolution = Oppløsning (dpi)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Uendret
# How good the JPEG of each image is made.
files-smaller-quality = Kvalitet
files-smaller-high = Høy
files-smaller-medium = Middels
files-smaller-low = Lav
files-smaller-colour = Farge
files-smaller-grey = Gråtoner
files-smaller-black-white = Svart og hvitt
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = Omtrent { $before } → { $after }
files-smaller-trying = Prøver …
files-smaller-no-images = Den har ingen bilder.
files-smaller-none = Ingenting ville blitt mindre.
files-smaller-go = Gjør mindre
# In the line at the foot of the window, while it is made.
files-smaller-working = Gjør «{ $name }» mindre …
files-smaller-progress = Gjør «{ $name }» mindre, bilde { $done } av { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Gjort mindre: { $before } → { $after }
files-smaller-left = { $count ->
    [one] Ett bilde ble latt som det var
   *[other] { $count } bilder ble latt som de var
}
files-smaller-nothing = Ingenting i «{ $name }» kunne gjøres mindre
files-smaller-failed = «{ $name }» kunne ikke gjøres mindre

## The reference of one file, and the services searched by title (record 0156).

files-find = Finn referansen …
files-find-title = Referansen til «{ $name }»
files-find-finding = Finner referansen …
files-find-read = Lest i filen
files-find-read-title = Tittel
files-find-read-people = Personer
files-find-read-year = År
files-find-read-number = Nummer
files-find-read-nothing = Ingenting kunne leses i den.
files-find-proposals = Forslag
files-find-words = Søk etter
files-find-search = Søk
files-find-stop = Stopp
files-find-this = Denne
files-find-other = En annen referanse …
files-find-new = Ny referanse
files-find-given = Gitt til { $reference }
files-find-failed = Referansen kunne ikke finnes
files-find-give-failed = Filen kunne ikke gis til referansen
files-proposed-searched = En ny referanse · fra { $source }, etter tittelen
files-proposed-words = En ny referanse · fra { $source }, etter ordene det ble søkt etter
files-proposed-sent = Søkt etter: { $words }
files-going-search-titles = Søk etter tittel der det ikke finnes noe nummer
files-going-searching = Søker etter tittel …

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Rydd opp i filen …
# The same, for several PDFs at once.
files-unclutter-many = Rydd opp i filene …
files-without-title = En kopi av «{ $name }» uten …
# Under the title of the window.
files-without-beside = En ny fil lages ved siden av.
files-without-reading = Leser …
files-without-nothing = Den har ingenting som kan tas ut.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Kommentarer og markeringer
files-without-kind-repeated = Gjentatte bilder
files-without-kind-links = Lenker
files-without-kind-bookmarks = Bokmerker
files-without-kind-attached = Vedlagte filer
files-without-kind-forms = Skjemaer
files-without-kind-scripts = Skript
files-without-kind-thumbnails = Miniatyrbilder
files-without-kind-about = Metadata
files-without-kind-programs = Programdata
files-without-kind-unseen = Skjult tekstlag
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] 1 kommentar
   *[other] { $count } kommentarer
}
files-without-count-links = { $count ->
    [one] 1 lenke
   *[other] { $count } lenker
}
files-without-count-bookmarks = { $count ->
    [one] 1 bokmerke
   *[other] { $count } bokmerker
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
    [one] på 1 sted
   *[other] på { $count } steder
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
files-without-picture-alt = Et bilde på { $width } × { $height }
files-without-signed = PDF-en er signert; kopien er det ikke.
files-without-filled = Utfylte verdier fjernes sammen med skjemaene.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = Omtrent { $before } → { $after }
files-without-go = Lag kopien
# In the line at the foot of the window, while it is made.
files-without-working = Lager en kopi av «{ $name }» …
files-without-progress = Lager en kopi av «{ $name }», side { $done } av { $count }
# The message when it is made: the size before, and the size after.
files-without-made = Laget en kopi: { $before } → { $after }
files-without-failed = Ingen kopi av «{ $name }» kunne lages

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Hver nye fil lages ved siden av sin PDF. Ingen fjernes.
files-many-stop = Stopp
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Stoppet etter { $done } av { $count }
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] 1 fil kunne ikke leses
   *[other] { $count } filer kunne ikke leses
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] Filen som ble laget, er fjernet
   *[other] De { $count } filene som ble laget, er fjernet
}
files-many-undo-failed = Filene som ble laget, kunne ikke fjernes
files-smaller-many-title = Gjør { $count } PDF-er mindre
# While what each comes to is found, one file after another.
files-smaller-many-trying = Prøver { $done } av { $count }: { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → omtrent { $after }
files-smaller-many-no-images = Ingen bilder
files-smaller-many-not-tried = Ikke prøvd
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
files-smaller-many-go = Gjør mindre ({ $count })
files-smaller-many-unread = Hva filene blir til, kunne ikke finnes
# In the line at the foot of the window, while they are made.
files-smaller-many-working = Gjør { $count } PDF-er mindre …
files-smaller-many-progress = Gjør mindre, { $done } av { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] 1 fil gjort mindre: { $before } → { $after }
   *[other] { $count } filer gjort mindre: { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] 1 ble ikke mindre og fikk ingen ny fil
   *[other] { $count } ble ikke mindre og fikk ingen ny fil
}
files-smaller-many-not-made = { $count ->
    [one] 1 kunne ikke gjøres mindre
   *[other] { $count } kunne ikke gjøres mindre
}
files-smaller-many-nothing = Ingenting kunne gjøres mindre
files-smaller-many-failed = Filene kunne ikke gjøres mindre
files-without-many-title = Kopier av { $count } PDF-er uten …
# While what each file holds is read, one file after another.
files-without-many-reading = Leser { $done } av { $count }: { $name }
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
    [one] 1 fil er signert; kopien er det ikke.
   *[other] { $count } filer er signert; kopiene er det ikke.
}
files-without-many-filled = { $count ->
    [one] Det som er fylt ut, forsvinner med skjemaet, i 1 fil.
   *[other] Det som er fylt ut, forsvinner med skjemaet, i { $count } filer.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] 1 fil, { $before } → omtrent { $after }
   *[other] { $count } filer, { $before } → omtrent { $after }
}
files-without-many-go = Lag kopiene ({ $count })
files-without-many-unread = Hva filene inneholder, kunne ikke leses
# In the line at the foot of the window, while they are made.
files-without-many-working = Lager { $count } kopier …
files-without-many-progress = Lager en kopi, { $done } av { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] 1 kopi laget: { $before } → { $after }
   *[other] { $count } kopier laget: { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] 1 kopi kunne ikke lages
   *[other] { $count } kopier kunne ikke lages
}
files-without-many-nothing = Ingen kopi kunne lages
files-without-many-failed = Kopiene kunne ikke lages

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Mappe
files-column-name = Filnavn
files-column-size = Størrelse
files-column-reference = Referanse
files-column-added = Lagt til
files-column-kind = Type
files-columns = Kolonner
files-sort-folder = Etter mappe

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Vis innhold
files-thing-hide = Skjul innhold
files-thing-show-page = Vis på siden
files-thing-page = Side { $page }
files-thing-more = { $count ->
    [one] og 1 til
   *[other] og { $count } til
}
files-thing-none = Ingenting av det kunne leses.
files-thing-untitled = Uten navn
files-thing-empty = Tom
# The kinds of comments and markings.
files-thing-note = Merknad
files-thing-highlight = Utheving
files-thing-underline = Understreket
files-thing-struckOut = Gjennomstreket
files-thing-text = Tekst på siden
files-thing-line = Linje
files-thing-shape = Figur
files-thing-drawing = Tegning
files-thing-stamp = Stempel
files-thing-marking = Markering
# Where a link leads.
files-thing-to-page = Til side { $page }
files-thing-to-named = Til «{ $name }» i filen
files-thing-to-file = Til filen { $name }
files-thing-to-nowhere = Ukjent mål
# Where a script runs.
files-thing-runs-opening = Når filen åpnes
files-thing-runs-name = Ved navnet «{ $name }»
files-thing-runs-field = Ved feltet «{ $name }»
files-thing-runs-page = Når side { $page } åpnes eller lukkes
files-thing-runs-marking = Ved en markering på side { $page }
files-thing-runs-document = Når filen lukkes, lagres eller skrives ut
files-thing-runs-other = Et annet sted i filen
