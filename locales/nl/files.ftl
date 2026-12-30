# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = Bestanden
files-all = Alle bestanden
files-file = Bestand
files-unread = De bestanden konden niet worden gelezen
files-count = { $count ->
    [one] { $count } bestand
   *[other] { $count } bestanden
}
files-shown-of = { $shown } van { $count ->
    [one] { $count } bestand
   *[other] { $count } bestanden
}
files-selected-of = { $selected } van { $count } geselecteerd
files-selected = { $count ->
    [one] { $count } bestand geselecteerd
   *[other] { $count } bestanden geselecteerd
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = Bestandstype
files-kind-pdf = PDF
files-kind-picture = Afbeelding
files-kind-document = Tekstbestand
files-kind-font = Lettertype
files-kind-other = Ander bestand

## Taking in.

files-add = Bestanden toevoegen…
files-add-title = Bestanden toevoegen
files-add-folder = Een map toevoegen…
files-add-folder-title = Een map toevoegen
files-more = Andere manieren om toe te voegen
files-taking-in = { $count ->
    [one] Een bestand wordt opgenomen…
   *[other] { $count } bestanden en mappen worden opgenomen…
}
files-taking-in-progress = { $done } van { $count } opgenomen: { $name }
files-taken-in = { $count ->
    [one] Eén bestand opgenomen
   *[other] { $count } bestanden opgenomen
}
files-same = { $count } al aanwezig
files-folders-made = { $count ->
    [one] één map gemaakt
   *[other] { $count } mappen gemaakt
}
files-problems = { $count ->
    [one] één kon niet worden gelezen
   *[other] { $count } konden niet worden gelezen
}
files-taken-none = Er is niets opgenomen
files-take-in-failed = De bestanden konden niet worden opgenomen

## Empty, searched and filtered.

files-empty = Nog geen bestanden
files-empty-text = Voeg bestanden of een map toe, of laat ze hier vallen. Elk type bestand wordt bewaard, en de mappen in een map blijven behouden.
files-folder-empty = Niets in deze map
files-folder-empty-text = Laat bestanden hier vallen, of sleep ze hierheen uit een andere map.
files-search = In de bestanden zoeken
files-search-in = Zoeken in { $name }
files-search-clear = Zoekopdracht wissen
files-nothing-found = Niets gevonden
files-nothing-found-text = Geen bestand heeft die woorden in zijn naam, of in zijn referentie.
files-nothing-passes = Geen bestand hier komt door de filters.
files-filters = Filter
files-filters-on = { $count ->
    [one] Filter: één staat aan
   *[other] Filter: { $count } staan aan
}
files-filter-kind = Type
files-filter-all = Alle typen
files-filter-pdf = PDF's
files-filter-picture = Afbeeldingen
files-filter-document = Tekstbestanden
files-filter-font = Lettertypen
files-filter-other = Andere bestanden
files-filter-unassigned = Alleen niet toegewezen
files-filter-search-all = In alle mappen zoeken
# A row of a type over the folders, with no file of it.
files-type-empty = Geen bestanden van dit type
files-filter-clear = De filters wissen
files-sort = Sorteren
files-sort-name = Op naam
files-sort-reference = Op referentie
files-sort-added = Op datum van toevoegen
files-sort-size = Op grootte
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = A tot Z
files-sort-z-a = Z tot A
files-sort-newest = Nieuwste eerst
files-sort-oldest = Oudste eerst
files-sort-largest = Grootste eerst
files-sort-smallest = Kleinste eerst
files-sort-pdfs-first = PDF's eerst
files-sort-others-first = Andere bestanden eerst

## The list.

files-no-reference = Geen referentie
files-missing = ontbreekt
files-reveal = In bestandsbeheer tonen
files-move = Verplaatsen…
files-move-to = Verplaatsen naar
files-move-failed = Het bestand kon niet worden verplaatst
files-at-top = Bovenste niveau

## Folders.

files-folders = Mappen
files-folders-hint = Mappen houden de bestanden op orde: één plaats voor elk bestand. In een map die wordt toegevoegd, blijven de mappen behouden.
files-folder-new = Nieuwe map
files-folder-new-in = Nieuwe map in { $name }
files-folder-new-inside = Nieuwe map erin
files-folder-name = Naam van de map
files-folder-name-failed = De map kon geen naam krijgen
files-folder-move-to = Verplaatsen naar
files-folder-to-top = Naar het bovenste niveau
files-folder-move-failed = De map kon niet worden verplaatst
files-folder-expand = Openen
files-folder-collapse = Sluiten
files-folder-delete = Map wissen
files-folder-delete-title = De map ‘{ $name }’ wissen?
files-folder-delete-empty = De map is leeg.
files-folder-delete-subfolders = { $count ->
    [one] De map bevat één submap. Wat moet ermee gebeuren?
   *[other] De map bevat { $count } submappen. Wat moet daarmee gebeuren?
}
files-folder-move-up = Eén niveau omhoog verplaatsen
files-folder-delete-all-under = Alle mappen onder deze wissen
files-folder-delete-files = { $count ->
    [one] De map bevat één bestand. Wat moet ermee gebeuren?
   *[other] De map bevat { $count } bestanden. Wat moet daarmee gebeuren?
}
files-folder-delete-files-under = { $count ->
    [one] De map en de mappen eronder bevatten één bestand. Wat moet ermee gebeuren?
   *[other] De map en de mappen eronder bevatten { $count } bestanden. Wat moet daarmee gebeuren?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [one] Eén ervan hoort bij een referentie, die het zou verliezen.
   *[other] { $count } ervan horen bij referenties, die ze zouden verliezen.
}
files-folder-files-to-parent = In de bovenliggende map plaatsen
files-folder-files-delete = Wissen
files-folder-delete-failed = De map kon niet worden gewist

## The pane of a file.

files-name = Naam
files-references = Referenties
files-unassigned = Niet toegewezen: het bestand hoort bij geen referentie.
files-assign = Aan een referentie toewijzen…
files-assign-title = ‘{ $name }’ aan een referentie toewijzen
files-assign-failed = Het bestand kon niet worden toegewezen
files-unassign = Bij ‘{ $name }’ weghalen
files-unassign-failed = Het bestand kon niet bij de referentie worden weggehaald
files-about = Bestandsgegevens
files-size = Bestandsgrootte
files-pages = Pagina's
# $text is one of the three below.
files-pdf-pages = { $count ->
    [one] { $count } pagina · { $text }
   *[other] { $count } pagina's · { $text }
}
files-pdf-has-text = heeft tekst
files-pdf-no-text = geen tekst
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = kon niet worden gelezen: { $reason }
files-pdf-some-text = { $count ->
    [one] één pagina zonder tekst
   *[other] { $count } pagina's zonder tekst
}
files-added = Toegevoegd
files-origin = Afkomstig van
files-searchable = Doorzoekbaar maken…
files-read-into = De tekst ervan importeren…
files-read-text = De tekst lezen…
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Kopie zonder metagegevens
files-without-details-done = Bewaard als { $name }
files-without-details-nothing = Geen metagegevens om te verwijderen
files-without-details-failed = De metagegevens konden niet worden verwijderd
files-bring-in = Als elementen binnenhalen…
files-rename-failed = Het bestand kon niet worden hernoemd

## Removing.

files-remove = Verwijderen
files-remove-title = ‘{ $name }’ verwijderen?
files-remove-message = Het bestand wordt gewist.
files-remove-message-assigned = { $count ->
    [one] Het bestand hoort bij { $names }, die het verliest. Het wordt gewist.
   *[other] Het bestand hoort bij { $count } referenties, { $names }, die het verliezen. Het wordt gewist.
}
files-remove-many-title = { $count } bestanden verwijderen?
files-remove-many-message = De bestanden worden gewist.
files-remove-many-assigned = { $count ->
    [one] Eén ervan hoort bij een referentie, die het verliest. Ze worden gewist.
   *[other] { $count } ervan horen bij referenties, die ze verliezen. Ze worden gewist.
}
files-remove-failed = Het bestand kon niet worden verwijderd
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] Eén map blijft daardoor leeg achter.
   *[other] { $count } mappen blijven daardoor leeg achter.
}
files-remove-with-folders = Verwijderen, met de lege mappen
files-remove-keep-folders = Verwijderen, de mappen behouden
files-removing = { $count } bestanden worden verwijderd…
files-removed = { $count ->
    [0] Geen bestand verwijderd
    [one] Eén bestand verwijderd
   *[other] { $count } bestanden verwijderd
}
files-removed-folders = { $count ->
    [one] één lege map erbij
   *[other] { $count } lege mappen erbij
}
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = Wissen met de bestanden

## Choosing a reference.

files-choose-reference = Kies een referentie
files-choose-search = Zoeken op auteur, titel of jaar
files-choose-references = Referenties
files-choose-none = Geen referentie heeft die woorden.
files-choose-empty = Je hebt nog geen referenties.
files-choose-more = … en nog { $count }: zoek om ze te vinden
files-choose-files = Bestanden
files-choose-files-search = Zoeken op naam, of op het werk waar een bestand bij hoort
files-choose-files-none = Geen bestanden gevonden
files-choose-add = { $count ->
    [0] Bestanden toevoegen
    [one] Eén bestand toevoegen
   *[other] { $count } bestanden toevoegen
}
files-added-to = { $count ->
    [one] Eén bestand toegevoegd aan ‘{ $title }’
   *[other] { $count } bestanden toegevoegd aan ‘{ $title }’
}
files-choose-new = Nieuwe referentie…
files-choose = Kiezen

## Nothing selected.

files-none-selected = Geen bestand geselecteerd
files-none-selected-text = Selecteer een bestand om de gegevens ervan te zien.
# $name is the folder in view, or “All files”.
files-tally = { $name }: { $count ->
    [one] één bestand
   *[other] { $count } bestanden
}, { $unassigned } zonder referentie

## The going-through: files given to their references.

files-go-through-head = Bestanden aan referenties toewijzen…
files-go-through-chosen = { $count ->
    [one] Het doornemen…
   *[other] Deze { $count } doornemen…
}
files-go-through-nothing = Elk bestand hier hoort bij een referentie
files-folder-go-through = De niet toegewezen bestanden doornemen…
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] Eén bestand hier hoort bij geen referentie.
   *[other] { $count } bestanden hier horen bij geen referentie.
}
files-unassigned-go = Ze doornemen…
files-unassigned-hide = Dit verbergen
files-going-title = Bestanden aan referenties toewijzen
files-going-subtitle = { $count ->
    [one] Eén bestand
   *[other] { $count } bestanden
}
files-going-finding = { $count ->
    [one] Er wordt uitgezocht wat het bestand is…
   *[other] Er wordt uitgezocht wat de { $count } bestanden zijn…
}
files-going-progress = { $done } van { $count }: { $name }
files-going-finding-hint = In elk bestand wordt gezocht naar een identificatie en een titel, de naam wordt gelezen, en de eerste pagina wordt met je referenties vergeleken. Wat is gevonden, blijft bewaard zolang het programma open is.
files-going-stop = Stoppen
files-going-failed = Wat de bestanden zijn, kon niet worden uitgezocht
files-going-all-certain = { $count ->
    [one] Het ene dat zeker is gevonden:
   *[other] Alle { $count } die zeker zijn gevonden:
}
files-going-all-probable = { $count ->
    [one] Het ene dat waarschijnlijk is gevonden:
   *[other] Alle { $count } die waarschijnlijk zijn gevonden:
}
files-going-all-new = { $count ->
    [one] Het ene nieuwe, van de diensten:
   *[other] Alle { $count } nieuwe, van de diensten:
}
files-going-all-nothing = { $count ->
    [one] Het ene waarbij niets is gevonden:
   *[other] De { $count } waarbij niets is gevonden:
}
files-going-this-new = Nieuwe referentie
files-going-show-all = Alle { $count } tonen
files-going-what = Referentie voor { $name }
files-going-this = Deze
files-going-other = Een andere…
files-going-new = Nieuwe referentie…
files-going-later = Later
files-going-certain = zeker
files-going-probable = waarschijnlijk
files-going-which = Voorgestelde referentie
# $origin is where the description comes from: a service, or the file.
files-going-lookup = Een nieuwe referentie · van { $origin }
files-going-nothing = Niets gevonden
files-going-chosen = Gekozen
files-going-made-here = Hier gemaakt
files-going-none = Geen van de bestanden kon worden doorgenomen.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] Eén bestand is niet bekeken. Het blijft zoals het is, voor een andere keer.
   *[other] { $count } bestanden zijn niet bekeken. Ze blijven zoals ze zijn, voor een andere keer.
}
files-going-counts = { $assign } toe te wijzen, { $later } later
files-going-done = { $count ->
    [0] Niets toe te wijzen
    [one] Eén bestand aan zijn referentie toewijzen
   *[other] { $count } bestanden aan hun referenties toewijzen
}
files-going-applying = De bestanden worden aan hun referenties toegewezen…
files-going-source = De bestanden
files-going-assigned = { $count ->
    [0] Geen bestand toegewezen
    [one] Eén bestand toegewezen
   *[other] { $count } bestanden toegewezen
}
files-going-made = { $count ->
    [one] één nieuwe referentie
   *[other] { $count } nieuwe referenties
}
files-going-later-count = { $count } bewaard voor later
files-going-undo = Ongedaan maken
files-going-undone = { $count ->
    [0] Geen bestand teruggenomen
    [one] Eén bestand teruggenomen
   *[other] { $count } bestanden teruggenomen
}
files-going-undone-made = { $count ->
    [one] één nieuwe referentie verwijderd
   *[other] { $count } nieuwe referenties verwijderd
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [one] Ongedaan maken: één bestand aan zijn referentie toegewezen
   *[other] Ongedaan maken: { $count } bestanden aan hun referenties toegewezen
}

## Exporting.

files-export-folder-title = Kies de map om naar te exporteren
files-export-title = { $count ->
    [one] Eén bestand exporteren
   *[other] { $count } bestanden exporteren
}
files-export-all-what = Elk bestand wordt geschreven in de map die je hierna kiest, onder de naam van zijn referentie, Auteur Jaar - Titel, of zijn eigen naam als het er geen heeft; je mappen worden mappen daarin.
files-export-folder-what = De bestanden van de map worden geschreven in de map die je hierna kiest, onder de namen van hun referenties, of hun eigen namen als ze er geen hebben; de mappen eronder worden mappen daarin.
files-export-files-what = { $count ->
    [one] Het bestand wordt geschreven in de map die je hierna kiest, onder de naam van zijn referentie, of zijn eigen naam als het er geen heeft.
   *[other] De bestanden worden geschreven in de map die je hierna kiest, onder de namen van hun referenties, of hun eigen namen als ze er geen hebben.
}
files-export-bib = Met een references.bib
files-export-bib-hint = De werken waar de bestanden bij horen, elk met zijn bestanden op de plaats waar ze worden geschreven, zodat Zotero of JabRef de hele map leest.
files-export-go = De map kiezen…
files-exporting = { $count ->
    [one] Een bestand wordt geëxporteerd…
   *[other] { $count } bestanden worden geëxporteerd…
}
files-exporting-progress = { $done } van { $count } geëxporteerd: { $name }
files-exported = { $count ->
    [0] Geen bestand geëxporteerd
    [one] Eén bestand geëxporteerd
   *[other] { $count } bestanden geëxporteerd
}
files-exported-folders = { $count ->
    [one] één map
   *[other] { $count } mappen
}
files-exported-bib = met een references.bib
files-exported-stopped = gestopt met nog { $count } te gaan
files-exported-show = Tonen
files-export-failed = De bestanden konden niet worden geëxporteerd
files-reveal-failed = De map kon niet worden getoond
files-export = Exporteren…
files-export-chosen = Deze { $count } exporteren…
files-export-all = Alle bestanden exporteren…

## A file shown in a side of the window (2026-10-26).

files-show = Aan de tabbladen van een document toevoegen…
files-open-elsewhere = In een ander programma openen

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = Bekijken
files-rename = Hernoemen
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Druk tweemaal, of op F2, om te hernoemen
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = Openen in { $program }
files-open-with = Openen met…
# The title of the window in which the program is chosen as a file.
files-open-with-title = ‘{ $name }’ openen met
# What the window offers to choose, on macOS.
files-open-with-programs = Programma's
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Een ander programma…
files-open-with-system = Standaard van het systeem

# One place for files: images are files of the library (ADR 0070).
files-add-images = Afbeeldingen toevoegen…
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [one] ‘{ $name }’ staat tussen de bestanden
   *[other] { $count } afbeeldingen staan tussen de bestanden
}

# One place for files, the view (ADR 0070).
files-view = Weergave
files-as-list = Lijst
files-as-grid = Miniaturen
files-size-small = Klein
files-size-medium = Middel
files-size-large = Groot
files-include-subfolders = Met submappen
files-sort-kind = Op type
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Gebruikt in
files-used-figure = Een afbeelding in { $project }
files-used-figures = Een afbeelding in { $count } documenten
files-used-font = Een lettertype in { $project }
files-used-fonts = Een lettertype in { $count } documenten
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = Een drukpersprofiel in { $project }
files-used-profiles = Een drukpersprofiel in { $count } documenten
files-used-nowhere = Nog niet gebruikt
files-pixels-label = Resolutie
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Beschrijving
files-preview-none = Geen voorbeeld voor dit type bestand
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Gemaakt van
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] Het is een afbeelding in een document, dat op die plaats dan niets toont.
   *[other] Het is een afbeelding in { $count } documenten, die op die plaats dan niets tonen.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] Een document is erin gezet, en ziet er anders uit waar het lettertype niet is geïnstalleerd.
   *[other] { $count } documenten zijn erin gezet, en zien er anders uit waar het lettertype niet is geïnstalleerd.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] Het is het profiel van de drukpers waarvoor een document wordt geëxporteerd. Zonder het profiel kan dat niet.
   *[other] Het is het profiel van de drukpers waarvoor { $count } documenten worden geëxporteerd. Zonder het profiel kan dat niet.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Er zijn afbeeldingen bij die in een document staan. Op hun plaats staat dan niets.
   *[other] Er zijn afbeeldingen bij die in { $count } documenten staan. Op hun plaats staat dan niets.
}
files-remove-many-used-font = { $count ->
    [one] Een document is gezet in een lettertype dat erbij is, en ziet er anders uit waar dat niet is geïnstalleerd.
   *[other] { $count } documenten zijn gezet in lettertypen die erbij zijn, en zien er anders uit waar die niet zijn geïnstalleerd.
}
files-remove-many-used-profile = { $count ->
    [one] Het profiel van de drukpers waarvoor een document wordt geëxporteerd, is erbij. Zonder het profiel kan dat niet.
   *[other] Er zijn profielen bij van de drukpersen waarvoor { $count } documenten worden geëxporteerd. Zonder de profielen kan dat niet.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Kopieën die ervan zijn gemaakt

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = Geen document om aan toe te voegen
files-added-to-tabs = Toegevoegd aan de tabbladen van { $project }
files-already-in-tabs = Staat al in de tabbladen van { $project }
files-show-tabs = Tonen
files-name-by-reference = Naar de referentie noemen
files-name-by-references = Naar hun referenties noemen
files-named = { $count ->
    [one] Eén bestand naar zijn referentie genoemd
   *[other] { $count } bestanden naar hun referenties genoemd
}
files-named-kept = { $count ->
    [one] Eén bestand zonder referentie hield zijn naam
   *[other] { $count } bestanden zonder referentie hielden hun namen
}
files-named-none = De bestanden waren al naar hun referenties genoemd

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Kopiëren
files-copy-chosen = Deze { $count } kopiëren
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [one] De afbeelding kopiëren
   *[other] De { $count } afbeeldingen kopiëren
}
files-copied = { $count ->
    [one] Gekopieerd
   *[other] { $count } bestanden gekopieerd
}
files-copy-failed = Het bestand kon niet worden gekopieerd

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Kleiner maken…
files-smaller-title = ‘{ $name }’ kleiner maken
# Under the title of the dialog.
files-smaller-beside = Er wordt een nieuw bestand naast gemaakt.
files-smaller-resolution = Resolutie (dpi)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Ongewijzigd
# How good the JPEG of each image is made.
files-smaller-quality = Kwaliteit
files-smaller-high = Hoog
files-smaller-medium = Middel
files-smaller-low = Laag
files-smaller-colour = Kleur
files-smaller-grey = Grijs
files-smaller-black-white = Zwart-wit
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = Ongeveer { $before } → { $after }
files-smaller-trying = Proberen…
files-smaller-no-images = Het heeft geen afbeeldingen.
files-smaller-none = Niets zou er kleiner van worden.
files-smaller-go = Kleiner maken
# In the line at the foot of the window, while it is made.
files-smaller-working = ‘{ $name }’ wordt kleiner gemaakt…
files-smaller-progress = ‘{ $name }’ wordt kleiner gemaakt, afbeelding { $done } van { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Kleiner gemaakt: { $before } → { $after }
files-smaller-left = { $count ->
    [one] Eén afbeelding is gelaten zoals ze was
   *[other] { $count } afbeeldingen zijn gelaten zoals ze waren
}
files-smaller-nothing = Niets in ‘{ $name }’ kon kleiner worden gemaakt
files-smaller-failed = ‘{ $name }’ kon niet kleiner worden gemaakt

## The reference of one file, and the services searched by title (record 0156).

files-find = De referentie ervan zoeken…
files-find-title = De referentie van ‘{ $name }’
files-find-finding = De referentie wordt gezocht…
files-find-read = In het bestand gelezen
files-find-read-title = Titel
files-find-read-people = Personen
files-find-read-year = Jaar
files-find-read-number = Nummer
files-find-read-nothing = Er kon niets in worden gelezen.
files-find-proposals = Voorstellen
files-find-words = Zoeken naar
files-find-search = Zoeken
files-find-stop = Stoppen
files-find-this = Deze
files-find-other = Een andere referentie…
files-find-new = Nieuwe referentie
files-find-given = Toegewezen aan { $reference }
files-find-failed = De referentie kon niet worden gevonden
files-find-give-failed = Het bestand kon niet aan de referentie worden toegewezen
files-proposed-searched = Een nieuwe referentie · van { $source }, op de titel
files-proposed-words = Een nieuwe referentie · van { $source }, op de gezochte woorden
files-proposed-sent = Gezocht naar: { $words }
files-going-search-titles = Op titel zoeken waar geen nummer is gevonden
files-going-searching = Op titel zoeken…

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Bestand opruimen…
# The same, for several PDFs at once.
files-unclutter-many = Bestanden opruimen…
files-without-title = Een kopie van ‘{ $name }’ zonder…
# Under the title of the window.
files-without-beside = Er wordt een nieuw bestand naast gemaakt.
files-without-reading = Lezen…
files-without-nothing = Het bevat niets dat eruit kan worden gehaald.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Opmerkingen en markeringen
files-without-kind-repeated = Herhaalde afbeeldingen
files-without-kind-links = Links
files-without-kind-bookmarks = Bladwijzers
files-without-kind-attached = Bijgevoegde bestanden
files-without-kind-forms = Formulieren
files-without-kind-scripts = Scripts
files-without-kind-thumbnails = Miniaturen
files-without-kind-about = Metagegevens
files-without-kind-programs = Programmagegevens
files-without-kind-unseen = Verborgen tekstlaag
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] 1 opmerking
   *[other] { $count } opmerkingen
}
files-without-count-links = { $count ->
    [one] 1 link
   *[other] { $count } links
}
files-without-count-bookmarks = { $count ->
    [one] 1 bladwijzer
   *[other] { $count } bladwijzers
}
files-without-count-attached = { $count ->
    [one] 1 bestand
   *[other] { $count } bestanden
}
files-without-count-forms = { $count ->
    [one] 1 veld
   *[other] { $count } velden
}
files-without-count-scripts = { $count ->
    [one] 1 script
   *[other] { $count } scripts
}
files-without-count-thumbnails = { $count ->
    [one] op 1 pagina
   *[other] op { $count } pagina's
}
files-without-count-programs = { $count ->
    [one] op 1 plaats
   *[other] op { $count } plaatsen
}
files-without-count-unseen = { $count ->
    [one] op 1 pagina
   *[other] op { $count } pagina's
}
# Of a picture repeated: on how many pages it is drawn.
files-without-on-pages = { $count ->
    [one] op 1 pagina
   *[other] op { $count } pagina's
}
# What stands for a picture repeated: its size in pixels.
files-without-picture-alt = Een afbeelding van { $width } × { $height }
files-without-signed = De PDF is ondertekend; de kopie niet.
files-without-filled = Ingevulde waarden worden met de formulieren verwijderd.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = Ongeveer { $before } → { $after }
files-without-go = De kopie maken
# In the line at the foot of the window, while it is made.
files-without-working = Er wordt een kopie van ‘{ $name }’ gemaakt…
files-without-progress = Er wordt een kopie van ‘{ $name }’ gemaakt, pagina { $done } van { $count }
# The message when it is made: the size before, and the size after.
files-without-made = Er is een kopie gemaakt: { $before } → { $after }
files-without-failed = Van ‘{ $name }’ kon geen kopie worden gemaakt

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Elk nieuw bestand wordt naast zijn PDF gemaakt. Er wordt er geen verwijderd.
files-many-stop = Stoppen
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Gestopt na { $done } van { $count }
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] 1 bestand kon niet worden gelezen
   *[other] { $count } bestanden konden niet worden gelezen
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] Het gemaakte bestand is verwijderd
   *[other] De { $count } gemaakte bestanden zijn verwijderd
}
files-many-undo-failed = De gemaakte bestanden konden niet worden verwijderd
files-smaller-many-title = { $count } PDF's kleiner maken
# While what each comes to is found, one file after another.
files-smaller-many-trying = { $done } van { $count } geprobeerd: { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → ongeveer { $after }
files-smaller-many-no-images = Geen afbeeldingen
files-smaller-many-not-tried = Niet geprobeerd
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [one] 1 bestand met weinig winst
   *[other] { $count } bestanden met weinig winst
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [one] 1 bestand, { $before } → ongeveer { $after }
   *[other] { $count } bestanden, { $before } → ongeveer { $after }
}
files-smaller-many-go = Kleiner maken ({ $count })
files-smaller-many-unread = Hoe groot de bestanden worden, kon niet worden bepaald
# In the line at the foot of the window, while they are made.
files-smaller-many-working = { $count } PDF's worden kleiner gemaakt…
files-smaller-many-progress = Kleiner gemaakt, { $done } van { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] 1 bestand kleiner gemaakt: { $before } → { $after }
   *[other] { $count } bestanden kleiner gemaakt: { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] 1 werd niet kleiner en kreeg geen nieuw bestand
   *[other] { $count } werden niet kleiner en kregen geen nieuw bestand
}
files-smaller-many-not-made = { $count ->
    [one] 1 kon niet kleiner worden gemaakt
   *[other] { $count } konden niet kleiner worden gemaakt
}
files-smaller-many-nothing = Niets kon kleiner worden gemaakt
files-smaller-many-failed = De bestanden konden niet kleiner worden gemaakt
files-without-many-title = Kopieën van { $count } PDF's zonder…
# While what each file holds is read, one file after another.
files-without-many-reading = { $done } van { $count } gelezen: { $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [one] in 1 bestand
   *[other] in { $count } bestanden
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [one] nog 1 bestand
   *[other] nog { $count } bestanden
}
files-without-many-signed = { $count ->
    [one] 1 bestand is ondertekend; de kopie niet.
   *[other] { $count } bestanden zijn ondertekend; hun kopieën niet.
}
files-without-many-filled = { $count ->
    [one] Wat is ingevuld, verdwijnt met het formulier, in 1 bestand.
   *[other] Wat is ingevuld, verdwijnt met het formulier, in { $count } bestanden.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] 1 bestand, { $before } → ongeveer { $after }
   *[other] { $count } bestanden, { $before } → ongeveer { $after }
}
files-without-many-go = De kopieën maken ({ $count })
files-without-many-unread = Wat de bestanden bevatten, kon niet worden gelezen
# In the line at the foot of the window, while they are made.
files-without-many-working = Er worden { $count } kopieën gemaakt…
files-without-many-progress = Er wordt een kopie gemaakt, { $done } van { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] 1 kopie gemaakt: { $before } → { $after }
   *[other] { $count } kopieën gemaakt: { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] 1 kopie kon niet worden gemaakt
   *[other] { $count } kopieën konden niet worden gemaakt
}
files-without-many-nothing = Er kon geen kopie worden gemaakt
files-without-many-failed = De kopieën konden niet worden gemaakt

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Map
files-column-name = Bestandsnaam
files-column-size = Grootte
files-column-reference = Referentie
files-column-added = Datum van toevoegen
files-column-kind = Type
files-columns = Kolommen
files-sort-folder = Op map

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Items tonen
files-thing-hide = Items verbergen
files-thing-show-page = Op de pagina tonen
files-thing-page = Pagina { $page }
files-thing-more = { $count ->
    [one] en nog 1
   *[other] en nog { $count }
}
files-thing-none = Er kon niets van worden gelezen.
files-thing-untitled = Geen naam
files-thing-empty = Leeg
# The kinds of comments and markings.
files-thing-note = Notitie
files-thing-highlight = Markering
files-thing-underline = Onderstreept
files-thing-struckOut = Doorgehaald
files-thing-text = Tekst op de pagina
files-thing-line = Lijn
files-thing-shape = Vorm
files-thing-drawing = Tekening
files-thing-stamp = Stempel
files-thing-marking = Aanduiding
# Where a link leads.
files-thing-to-page = Naar pagina { $page }
files-thing-to-named = Naar ‘{ $name }’ in het bestand
files-thing-to-file = Naar het bestand { $name }
files-thing-to-nowhere = Onbekend doel
# Where a script runs.
files-thing-runs-opening = Wanneer het bestand opent
files-thing-runs-name = Onder de naam ‘{ $name }’
files-thing-runs-field = Bij het veld ‘{ $name }’
files-thing-runs-page = Wanneer pagina { $page } opent of sluit
files-thing-runs-marking = Bij een aanduiding op pagina { $page }
files-thing-runs-document = Wanneer het bestand wordt gesloten, opgeslagen of afgedrukt
files-thing-runs-other = Elders in het bestand
