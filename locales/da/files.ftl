# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = Filer
files-all = Alle filer
files-file = Fil
files-unread = Filerne kunne ikke læses
files-count = { $count ->
    [one] { $count } fil
   *[other] { $count } filer
}
files-shown-of = { $shown } af { $count ->
    [one] { $count } fil
   *[other] { $count } filer
}
files-selected-of = { $selected } valgt af { $count }
files-selected = { $count ->
    [one] { $count } fil valgt
   *[other] { $count } filer valgt
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = Filtype
files-kind-pdf = PDF
files-kind-picture = Billede
files-kind-document = Tekstfil
files-kind-font = Skrift
files-kind-other = Anden fil

## Taking in.

files-add = Tilføj filer…
files-add-title = Tilføj filer
files-add-folder = Tilføj en mappe…
files-add-folder-title = Tilføj en mappe
files-more = Flere måder at tilføje på
files-taking-in = { $count ->
    [one] Tager en fil ind…
   *[other] Tager { $count } filer og mapper ind…
}
files-taking-in-progress = Tager { $done } af { $count } ind: { $name }
files-taken-in = { $count ->
    [one] Én fil taget ind
   *[other] { $count } filer taget ind
}
files-same = { $count } fandtes allerede
files-folders-made = { $count ->
    [one] én mappe oprettet
   *[other] { $count } mapper oprettet
}
files-problems = { $count ->
    [one] én kunne ikke læses
   *[other] { $count } kunne ikke læses
}
files-taken-none = Intet blev taget ind
files-take-in-failed = Filerne kunne ikke tages ind

## Empty, searched and filtered.

files-empty = Ingen filer endnu
files-empty-text = Tilføj filer eller en mappe, eller slip dem her. Filer af enhver type gemmes, og en mappe beholder mapperne i den.
files-folder-empty = Intet i denne mappe
files-folder-empty-text = Slip filer her, eller træk dem hertil fra en anden mappe.
files-search = Søg i filerne
files-search-in = Søg i { $name }
files-search-clear = Ryd søgningen
files-nothing-found = Intet fundet
files-nothing-found-text = Ingen fil har de ord i sit navn eller i sin reference.
files-nothing-passes = Ingen fil her slipper igennem filtrene.
files-filters = Filter
files-filters-on = { $count ->
    [one] Filter: ét er slået til
   *[other] Filter: { $count } er slået til
}
files-filter-kind = Type
files-filter-all = Alle typer
files-filter-pdf = PDF’er
files-filter-picture = Billeder
files-filter-document = Tekstfiler
files-filter-font = Skrifter
files-filter-other = Andre filer
files-filter-unassigned = Kun dem uden reference
files-filter-search-all = Søg i alle mapper
# A row of a type over the folders, with no file of it.
files-type-empty = Ingen filer af denne type
files-filter-clear = Ryd filtrene
files-sort = Sortér
files-sort-name = Efter navn
files-sort-reference = Efter reference
files-sort-added = Efter tilføjelsesdato
files-sort-size = Efter størrelse
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = A til Å
files-sort-z-a = Å til A
files-sort-newest = Nyeste først
files-sort-oldest = Ældste først
files-sort-largest = Største først
files-sort-smallest = Mindste først
files-sort-pdfs-first = PDF’er først
files-sort-others-first = Andre filer først

## The list.

files-no-reference = Ingen reference
files-missing = mangler
files-reveal = Vis i filhåndteringen
files-move = Flyt…
files-move-to = Flyt til
files-move-failed = Filen kunne ikke flyttes
files-at-top = Øverste niveau

## Folders.

files-folders = Mapper
files-folders-hint = Mapper holder orden på filerne: ét sted til hver fil. En mappe, der tilføjes, beholder mapperne i den.
files-folder-new = Ny mappe
files-folder-new-in = Ny mappe i { $name }
files-folder-new-inside = Ny mappe i denne
files-folder-name = Mappens navn
files-folder-name-failed = Mappen kunne ikke navngives
files-folder-move-to = Flyt til
files-folder-to-top = Øverst
files-folder-move-failed = Mappen kunne ikke flyttes
files-folder-expand = Åbn
files-folder-collapse = Luk
files-folder-delete = Slet mappen
files-folder-delete-title = Slet mappen »{ $name }«?
files-folder-delete-empty = Mappen er tom.
files-folder-delete-subfolders = { $count ->
    [one] Mappen indeholder én undermappe. Hvad skal der ske med den?
   *[other] Mappen indeholder { $count } undermapper. Hvad skal der ske med dem?
}
files-folder-move-up = Flyt et niveau op
files-folder-delete-all-under = Slet alle mapper under denne
files-folder-delete-files = { $count ->
    [one] Mappen indeholder én fil. Hvad skal der ske med den?
   *[other] Mappen indeholder { $count } filer. Hvad skal der ske med dem?
}
files-folder-delete-files-under = { $count ->
    [one] Mappen og mapperne under den indeholder én fil. Hvad skal der ske med den?
   *[other] Mappen og mapperne under den indeholder { $count } filer. Hvad skal der ske med dem?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [one] Én af dem hører til en reference, som ville miste den.
   *[other] { $count } af dem hører til referencer, som ville miste dem.
}
files-folder-files-to-parent = Læg i den overordnede mappe
files-folder-files-delete = Slet
files-folder-delete-failed = Mappen kunne ikke slettes

## The pane of a file.

files-name = Navn
files-references = Referencer
files-unassigned = Uden reference: filen hører ikke til nogen reference.
files-assign = Knyt til en reference…
files-assign-title = Knyt »{ $name }« til en reference
files-assign-failed = Filen kunne ikke knyttes til referencen
files-unassign = Fjern fra »{ $name }«
files-unassign-failed = Filen kunne ikke fjernes fra referencen
files-about = Filoplysninger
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
files-pdf-unread = kunne ikke læses: { $reason }
files-pdf-some-text = { $count ->
    [one] én side uden tekst
   *[other] { $count } sider uden tekst
}
files-added = Tilføjet
files-origin = Kom fra
files-searchable = Gør søgbar…
files-read-into = Importer dens tekst…
files-read-text = Læs teksten…
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Kopi uden metadata
files-without-details-done = Beholdt som { $name }
files-without-details-nothing = Ingen metadata at fjerne
files-without-details-failed = Metadataene kunne ikke fjernes
files-bring-in = Hent ind som elementer…
files-rename-failed = Filen kunne ikke omdøbes

## Removing.

files-remove = Fjern
files-remove-title = Fjern »{ $name }«?
files-remove-message = Filen slettes.
files-remove-message-assigned = { $count ->
    [one] Filen hører til { $names }, som mister den. Den slettes.
   *[other] Filen hører til { $count } referencer, { $names }, som mister den. Den slettes.
}
files-remove-many-title = Fjern { $count } filer?
files-remove-many-message = Filerne slettes.
files-remove-many-assigned = { $count ->
    [one] Én af dem hører til en reference, som mister den. De slettes.
   *[other] { $count } af dem hører til referencer, som mister dem. De slettes.
}
files-remove-failed = Filen kunne ikke fjernes
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] Det efterlader én mappe tom.
   *[other] Det efterlader { $count } mapper tomme.
}
files-remove-with-folders = Fjern, med de tomme mapper
files-remove-keep-folders = Fjern, behold mapperne
files-removing = Fjerner { $count } filer…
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
files-remove-with-files = Slet med filerne

## Choosing a reference.

files-choose-reference = Vælg en reference
files-choose-search = Søg efter forfatter, titel eller år
files-choose-references = Referencer
files-choose-none = Ingen reference har de ord.
files-choose-empty = Du har ingen referencer endnu.
files-choose-more = … og { $count } til: søg for at finde dem
files-choose-files = Filer
files-choose-files-search = Søg efter navn eller efter det værk, en fil hører til
files-choose-files-none = Ingen filer fundet
files-choose-add = { $count ->
    [0] Tilføj filer
    [one] Tilføj én fil
   *[other] Tilføj { $count } filer
}
files-added-to = { $count ->
    [one] Én fil føjet til »{ $title }«
   *[other] { $count } filer føjet til »{ $title }«
}
files-choose-new = Ny reference…
files-choose = Vælg

## Nothing selected.

files-none-selected = Ingen fil valgt
files-none-selected-text = Vælg en fil for at se dens oplysninger.
# $name is the folder in view, or “All files”.
files-tally = { $name }: { $count ->
    [one] én fil
   *[other] { $count } filer
}, { $unassigned } uden reference

## The going-through: files given to their references.

files-go-through-head = Knyt filer til referencer…
files-go-through-chosen = { $count ->
    [one] Gennemgå den…
   *[other] Gennemgå disse { $count }…
}
files-go-through-nothing = Hver fil her hører til en reference
files-folder-go-through = Gennemgå filerne uden reference…
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] Én fil her hører ikke til nogen reference.
   *[other] { $count } filer her hører ikke til nogen reference.
}
files-unassigned-go = Gennemgå dem…
files-unassigned-hide = Skjul dette
files-going-title = Knyt filer til referencer
files-going-subtitle = { $count ->
    [one] Én fil
   *[other] { $count } filer
}
files-going-finding = { $count ->
    [one] Finder ud af, hvad filen er…
   *[other] Finder ud af, hvad de { $count } filer er…
}
files-going-progress = { $done } af { $count }: { $name }
files-going-finding-hint = Hver fil læses for at finde en identifikator og en titel, dens navn læses, og dens første side sammenlignes med dine referencer. Det, der findes ud af, huskes, så længe programmet er åbent.
files-going-stop = Stop
files-going-failed = Det lykkedes ikke at finde ud af, hvad filerne er
files-going-all-certain = { $count ->
    [one] Den ene, der er fundet med sikkerhed:
   *[other] Alle { $count }, der er fundet med sikkerhed:
}
files-going-all-probable = { $count ->
    [one] Den ene, der er fundet som sandsynlig:
   *[other] Alle { $count }, der er fundet som sandsynlige:
}
files-going-all-new = { $count ->
    [one] Den ene nye, fra tjenesterne:
   *[other] Alle { $count } nye, fra tjenesterne:
}
files-going-all-nothing = { $count ->
    [one] Den ene, hvor intet blev fundet:
   *[other] De { $count }, hvor intet blev fundet:
}
files-going-this-new = Ny reference
files-going-show-all = Vis alle { $count }
files-going-what = Reference til { $name }
files-going-this = Denne
files-going-other = En anden…
files-going-new = Ny reference…
files-going-later = Senere
files-going-certain = sikker
files-going-probable = sandsynlig
files-going-which = Foreslået reference
# $origin is where the description comes from: a service, or the file.
files-going-lookup = En ny reference · fra { $origin }
files-going-nothing = Intet fundet
files-going-chosen = Valgt
files-going-made-here = Lavet her
files-going-none = Ingen af filerne kunne gennemgås.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] Én fil blev ikke set på. Den bliver, som den er, til en anden gang.
   *[other] { $count } filer blev ikke set på. De bliver, som de er, til en anden gang.
}
files-going-counts = { $assign } at knytte, { $later } til senere
files-going-done = { $count ->
    [0] Intet at knytte
    [one] Knyt én fil til dens reference
   *[other] Knyt { $count } filer til deres referencer
}
files-going-applying = Knytter filerne til deres referencer…
files-going-source = Filerne
files-going-assigned = { $count ->
    [0] Ingen fil knyttet til en reference
    [one] Én fil knyttet til en reference
   *[other] { $count } filer knyttet til referencer
}
files-going-made = { $count ->
    [one] én ny reference
   *[other] { $count } nye referencer
}
files-going-later-count = { $count } gemt til senere
files-going-undo = Fortryd
files-going-undone = { $count ->
    [0] Ingen fil taget tilbage
    [one] Én fil taget tilbage
   *[other] { $count } filer taget tilbage
}
files-going-undone-made = { $count ->
    [one] én ny reference fjernet
   *[other] { $count } nye referencer fjernet
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [one] Fortryd: én fil knyttet til en reference
   *[other] Fortryd: { $count } filer knyttet til deres referencer
}

## Exporting.

files-export-folder-title = Vælg den mappe, der skal eksporteres til
files-export-title = { $count ->
    [one] Eksporter én fil
   *[other] Eksporter { $count } filer
}
files-export-all-what = Hver fil skrives i den mappe, du vælger herefter, under sin references navn, Forfatter År - Titel, eller under sit eget, hvor den ingen reference har; dine mapper bliver mapper i den.
files-export-folder-what = Mappens filer skrives i den mappe, du vælger herefter, under deres referencers navne eller under deres egne, hvor de ingen reference har; mapperne under den bliver mapper i den.
files-export-files-what = { $count ->
    [one] Filen skrives i den mappe, du vælger herefter, under sin references navn eller under sit eget, hvor den ingen reference har.
   *[other] Filerne skrives i den mappe, du vælger herefter, under deres referencers navne eller under deres egne, hvor de ingen reference har.
}
files-export-bib = Med en references.bib
files-export-bib-hint = De værker, filerne hører til, hvert med angivelse af, hvor dets filer skrives, så Zotero eller JabRef kan læse hele mappen.
files-export-go = Vælg mappen…
files-exporting = { $count ->
    [one] Eksporterer en fil…
   *[other] Eksporterer { $count } filer…
}
files-exporting-progress = Eksporterer { $done } af { $count }: { $name }
files-exported = { $count ->
    [0] Ingen fil eksporteret
    [one] Én fil eksporteret
   *[other] { $count } filer eksporteret
}
files-exported-folders = { $count ->
    [one] én mappe
   *[other] { $count } mapper
}
files-exported-bib = med en references.bib
files-exported-stopped = stoppet med { $count } tilbage
files-exported-show = Vis
files-export-failed = Filerne kunne ikke eksporteres
files-reveal-failed = Mappen kunne ikke vises
files-export = Eksporter…
files-export-chosen = Eksporter disse { $count }…
files-export-all = Eksporter alle filer…

## A file shown in a side of the window (2026-10-26).

files-show = Tilføj til et dokuments faner…
files-open-elsewhere = Åbn i et andet program

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = Vis
files-rename = Omdøb
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Tryk to gange, eller F2, for at omdøbe
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = Åbn i { $program }
files-open-with = Åbn med…
# The title of the window in which the program is chosen as a file.
files-open-with-title = Åbn »{ $name }« med
# What the window offers to choose, on macOS.
files-open-with-programs = Programmer
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Et andet program…
files-open-with-system = Systemets standard

# One place for files: images are files of the library (ADR 0070).
files-add-images = Tilføj billeder…
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [one] »{ $name }« er blandt filerne
   *[other] { $count } billeder er blandt filerne
}

# One place for files, the view (ADR 0070).
files-view = Visning
files-as-list = Liste
files-as-grid = Miniaturer
files-size-small = Små
files-size-medium = Mellemstore
files-size-large = Store
files-include-subfolders = Medtag undermapper
files-sort-kind = Efter type
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Brugt i
files-used-figure = Et billede i { $project }
files-used-figures = Et billede i { $count } dokumenter
files-used-font = En skrift i { $project }
files-used-fonts = En skrift i { $count } dokumenter
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = En trykpresses profil i { $project }
files-used-profiles = En trykpresses profil i { $count } dokumenter
files-used-nowhere = Ikke brugt endnu
files-pixels-label = Opløsning
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Beskrivelse
files-preview-none = Ingen forhåndsvisning for denne type fil
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Lavet af
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] Den er et billede i et dokument, som så intet viser på dens plads.
   *[other] Den er et billede i { $count } dokumenter, som så intet viser på dens plads.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] Et dokument er sat med den og vil se anderledes ud, hvor skriften ikke er installeret.
   *[other] { $count } dokumenter er sat med den og vil se anderledes ud, hvor skriften ikke er installeret.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] Den er profilen for den trykpresse, et dokument eksporteres til, og det kan ikke gøres uden den.
   *[other] Den er profilen for den trykpresse, { $count } dokumenter eksporteres til, og det kan ikke gøres uden den.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Blandt dem er billeder i et dokument, som så intet viser på deres plads.
   *[other] Blandt dem er billeder i { $count } dokumenter, som så intet viser på deres plads.
}
files-remove-many-used-font = { $count ->
    [one] Et dokument er sat med en skrift blandt dem og vil se anderledes ud, hvor skriften ikke er installeret.
   *[other] { $count } dokumenter er sat med skrifter blandt dem og vil se anderledes ud, hvor skrifterne ikke er installeret.
}
files-remove-many-used-profile = { $count ->
    [one] Blandt dem er profilen for den trykpresse, et dokument eksporteres til, og det kan ikke gøres uden den.
   *[other] Blandt dem er profiler for de trykpresser, { $count } dokumenter eksporteres til, og det kan ikke gøres uden dem.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Kopier lavet af den

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = Intet dokument at tilføje til
files-added-to-tabs = Tilføjet til fanerne i { $project }
files-already-in-tabs = Allerede blandt fanerne i { $project }
files-show-tabs = Vis
files-name-by-reference = Navngiv efter referencen
files-name-by-references = Navngiv efter deres referencer
files-named = { $count ->
    [one] Én fil navngivet efter sin reference
   *[other] { $count } filer navngivet efter deres referencer
}
files-named-kept = { $count ->
    [one] Én fil uden reference beholdt sit navn
   *[other] { $count } filer uden reference beholdt deres navne
}
files-named-none = Navnene var allerede efter referencerne

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Kopiér
files-copy-chosen = Kopiér disse { $count }
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [one] Kopiér billedet
   *[other] Kopiér de { $count } billeder
}
files-copied = { $count ->
    [one] Kopieret
   *[other] { $count } filer kopieret
}
files-copy-failed = Filen kunne ikke kopieres

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Gør mindre…
files-smaller-title = Gør »{ $name }« mindre
# Under the title of the dialog.
files-smaller-beside = En ny fil laves ved siden af.
files-smaller-resolution = Opløsning (dpi)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Uændret
# How good the JPEG of each image is made.
files-smaller-quality = Kvalitet
files-smaller-high = Høj
files-smaller-medium = Mellem
files-smaller-low = Lav
files-smaller-colour = Farve
files-smaller-grey = Gråtoner
files-smaller-black-white = Sort og hvid
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = Omtrent { $before } → { $after }
files-smaller-trying = Prøver…
files-smaller-no-images = Den har ingen billeder.
files-smaller-none = Intet ville blive mindre.
files-smaller-go = Gør mindre
# In the line at the foot of the window, while it is made.
files-smaller-working = Gør »{ $name }« mindre…
files-smaller-progress = Gør »{ $name }« mindre, billede { $done } af { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Gjort mindre: { $before } → { $after }
files-smaller-left = { $count ->
    [one] Ét billede blev ladt, som det var
   *[other] { $count } billeder blev ladt, som de var
}
files-smaller-nothing = Intet i »{ $name }« kunne gøres mindre
files-smaller-failed = »{ $name }« kunne ikke gøres mindre

## The reference of one file, and the services searched by title (record 0156).

files-find = Find dens reference…
files-find-title = Referencen for »{ $name }«
files-find-finding = Finder referencen…
files-find-read = Læst i filen
files-find-read-title = Titel
files-find-read-people = Personer
files-find-read-year = År
files-find-read-number = Nummer
files-find-read-nothing = Intet kunne læses i den.
files-find-proposals = Forslag
files-find-words = Søg efter
files-find-search = Søg
files-find-stop = Stop
files-find-this = Denne
files-find-other = En anden reference…
files-find-new = Ny reference
files-find-given = Knyttet til { $reference }
files-find-failed = Referencen kunne ikke findes
files-find-give-failed = Filen kunne ikke knyttes til referencen
files-proposed-searched = En ny reference · fra { $source }, efter titlen
files-proposed-words = En ny reference · fra { $source }, efter de ord, der blev søgt efter
files-proposed-sent = Søgt efter: { $words }
files-going-search-titles = Søg efter titel, hvor der ikke findes noget nummer
files-going-searching = Søger efter titel…

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Ryd op i filen…
# The same, for several PDFs at once.
files-unclutter-many = Ryd op i filerne…
files-without-title = En kopi af »{ $name }« uden…
# Under the title of the window.
files-without-beside = En ny fil laves ved siden af.
files-without-reading = Læser…
files-without-nothing = Den rummer intet, der kan tages ud.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Kommentarer og markeringer
files-without-kind-repeated = Gentagne billeder
files-without-kind-links = Links
files-without-kind-bookmarks = Bogmærker
files-without-kind-attached = Vedhæftede filer
files-without-kind-forms = Formularer
files-without-kind-scripts = Scripts
files-without-kind-thumbnails = Miniaturer
files-without-kind-about = Metadata
files-without-kind-programs = Programdata
files-without-kind-unseen = Skjult tekstlag
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] 1 kommentar
   *[other] { $count } kommentarer
}
files-without-count-links = { $count ->
    [one] 1 link
   *[other] { $count } links
}
files-without-count-bookmarks = { $count ->
    [one] 1 bogmærke
   *[other] { $count } bogmærker
}
files-without-count-attached = { $count ->
    [one] 1 fil
   *[other] { $count } filer
}
files-without-count-forms = { $count ->
    [one] 1 felt
   *[other] { $count } felter
}
files-without-count-scripts = { $count ->
    [one] 1 script
   *[other] { $count } scripts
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
files-without-picture-alt = Et billede på { $width } × { $height }
files-without-signed = PDF’en er signeret; kopien er det ikke.
files-without-filled = Udfyldte værdier fjernes sammen med formularerne.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = Omtrent { $before } → { $after }
files-without-go = Lav kopien
# In the line at the foot of the window, while it is made.
files-without-working = Laver en kopi af »{ $name }«…
files-without-progress = Laver en kopi af »{ $name }«, side { $done } af { $count }
# The message when it is made: the size before, and the size after.
files-without-made = Kopi lavet: { $before } → { $after }
files-without-failed = Der kunne ikke laves nogen kopi af »{ $name }«

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Hver ny fil laves ved siden af sin PDF. Ingen fjernes.
files-many-stop = Stop
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Standset efter { $done } af { $count }
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] 1 fil kunne ikke læses
   *[other] { $count } filer kunne ikke læses
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] Den fil, der blev lavet, er fjernet
   *[other] De { $count } filer, der blev lavet, er fjernet
}
files-many-undo-failed = De filer, der blev lavet, kunne ikke fjernes
files-smaller-many-title = Gør { $count } PDF’er mindre
# While what each comes to is found, one file after another.
files-smaller-many-trying = Prøver { $done } af { $count }: { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → omtrent { $after }
files-smaller-many-no-images = Ingen billeder
files-smaller-many-not-tried = Ikke prøvet
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [one] 1 fil med lidt at spare
   *[other] { $count } filer med lidt at spare
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [one] 1 fil, { $before } → omtrent { $after }
   *[other] { $count } filer, { $before } → omtrent { $after }
}
files-smaller-many-go = Gør mindre ({ $count })
files-smaller-many-unread = Det, filerne bliver til, kunne ikke findes
# In the line at the foot of the window, while they are made.
files-smaller-many-working = Gør { $count } PDF’er mindre…
files-smaller-many-progress = Gør mindre, { $done } af { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] 1 fil gjort mindre: { $before } → { $after }
   *[other] { $count } filer gjort mindre: { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] 1 blev ikke mindre og fik ingen ny fil
   *[other] { $count } blev ikke mindre og fik ingen ny fil
}
files-smaller-many-not-made = { $count ->
    [one] 1 kunne ikke gøres mindre
   *[other] { $count } kunne ikke gøres mindre
}
files-smaller-many-nothing = Intet kunne gøres mindre
files-smaller-many-failed = Filerne kunne ikke gøres mindre
files-without-many-title = Kopier af { $count } PDF’er uden…
# While what each file holds is read, one file after another.
files-without-many-reading = Læser { $done } af { $count }: { $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [one] i 1 fil
   *[other] i { $count } filer
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [one] 1 fil mere
   *[other] { $count } filer mere
}
files-without-many-signed = { $count ->
    [one] 1 fil er signeret; dens kopi er det ikke.
   *[other] { $count } filer er signeret; deres kopier er det ikke.
}
files-without-many-filled = { $count ->
    [one] Det, der er udfyldt, forsvinder med formularen, i 1 fil.
   *[other] Det, der er udfyldt, forsvinder med formularen, i { $count } filer.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] 1 fil, { $before } → omtrent { $after }
   *[other] { $count } filer, { $before } → omtrent { $after }
}
files-without-many-go = Lav kopierne ({ $count })
files-without-many-unread = Det, filerne rummer, kunne ikke læses
# In the line at the foot of the window, while they are made.
files-without-many-working = Laver { $count } kopier…
files-without-many-progress = Laver en kopi, { $done } af { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] 1 kopi lavet: { $before } → { $after }
   *[other] { $count } kopier lavet: { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] 1 kopi kunne ikke laves
   *[other] { $count } kopier kunne ikke laves
}
files-without-many-nothing = Der kunne ikke laves nogen kopi
files-without-many-failed = Kopierne kunne ikke laves

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Mappe
files-column-name = Filnavn
files-column-size = Størrelse
files-column-reference = Reference
files-column-added = Tilføjet
files-column-kind = Type
files-columns = Kolonner
files-sort-folder = Efter mappe

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Vis indhold
files-thing-hide = Skjul indhold
files-thing-show-page = Vis på siden
files-thing-page = Side { $page }
files-thing-more = { $count ->
    [one] og 1 til
   *[other] og { $count } til
}
files-thing-none = Intet af det kunne læses.
files-thing-untitled = Uden navn
files-thing-empty = Tom
# The kinds of comments and markings.
files-thing-note = Notat
files-thing-highlight = Fremhævning
files-thing-underline = Understreget
files-thing-struckOut = Gennemstreget
files-thing-text = Tekst på siden
files-thing-line = Linje
files-thing-shape = Form
files-thing-drawing = Tegning
files-thing-stamp = Stempel
files-thing-marking = Markering
# Where a link leads.
files-thing-to-page = Til side { $page }
files-thing-to-named = Til »{ $name }« i filen
files-thing-to-file = Til filen { $name }
files-thing-to-nowhere = Ukendt mål
# Where a script runs.
files-thing-runs-opening = Når filen åbnes
files-thing-runs-name = Ved navnet »{ $name }«
files-thing-runs-field = Ved feltet »{ $name }«
files-thing-runs-page = Når side { $page } åbnes eller lukkes
files-thing-runs-marking = Ved en markering på side { $page }
files-thing-runs-document = Når filen lukkes, gemmes eller udskrives
files-thing-runs-other = Et andet sted i filen
