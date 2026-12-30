# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = Filer
files-all = Alla filer
files-file = Fil
files-unread = Filerna kunde inte läsas
files-count = { $count ->
    [one] { $count } fil
   *[other] { $count } filer
}
files-shown-of = { $shown } av { $count ->
    [one] { $count } fil
   *[other] { $count } filer
}
files-selected-of = { $selected } av { $count } markerade
files-selected = { $count ->
    [one] { $count } fil markerad
   *[other] { $count } filer markerade
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = Filtyp
files-kind-pdf = PDF
files-kind-picture = Bild
files-kind-document = Textfil
files-kind-font = Typsnitt
files-kind-other = Annan fil

## Taking in.

files-add = Lägg till filer…
files-add-title = Lägg till filer
files-add-folder = Lägg till en mapp…
files-add-folder-title = Lägg till en mapp
files-more = Fler sätt att lägga till
files-taking-in = { $count ->
    [one] Tar in en fil…
   *[other] Tar in { $count } filer och mappar…
}
files-taking-in-progress = Tar in { $done } av { $count }: { $name }
files-taken-in = { $count ->
    [one] En fil togs in
   *[other] { $count } filer togs in
}
files-same = { $count } fanns redan
files-folders-made = { $count ->
    [one] en mapp skapades
   *[other] { $count } mappar skapades
}
files-problems = { $count ->
    [one] en kunde inte läsas
   *[other] { $count } kunde inte läsas
}
files-taken-none = Inget togs in
files-take-in-failed = Filerna kunde inte tas in

## Empty, searched and filtered.

files-empty = Inga filer än
files-empty-text = Lägg till filer eller en mapp, eller släpp dem här. Alla typer av filer sparas, och en mapp behåller mapparna i den.
files-folder-empty = Inget i den här mappen
files-folder-empty-text = Släpp filer här, eller dra hit dem från en annan mapp.
files-search = Sök bland filerna
files-search-in = Sök i { $name }
files-search-clear = Rensa sökningen
files-nothing-found = Inget hittat
files-nothing-found-text = Ingen fil har de orden i sitt namn eller i sin referens.
files-nothing-passes = Ingen fil här passerar filtren.
files-filters = Filter
files-filters-on = { $count ->
    [one] Filter: ett är på
   *[other] Filter: { $count } är på
}
files-filter-kind = Typ
files-filter-all = Alla typer
files-filter-pdf = PDF-filer
files-filter-picture = Bilder
files-filter-document = Textfiler
files-filter-font = Typsnitt
files-filter-other = Andra filer
files-filter-unassigned = Bara de utan referens
files-filter-search-all = Sök i alla mappar
# A row of a type over the folders, with no file of it.
files-type-empty = Inga filer av den här typen
files-filter-clear = Rensa filtren
files-sort = Sortera
files-sort-name = Efter namn
files-sort-reference = Efter referens
files-sort-added = Efter datum tillagt
files-sort-size = Efter storlek
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = A till Ö
files-sort-z-a = Ö till A
files-sort-newest = Nyast först
files-sort-oldest = Äldst först
files-sort-largest = Störst först
files-sort-smallest = Minst först
files-sort-pdfs-first = PDF-filer först
files-sort-others-first = Andra filer först

## The list.

files-no-reference = Ingen referens
files-missing = saknas
files-reveal = Visa i filhanteraren
files-move = Flytta…
files-move-to = Flytta till
files-move-failed = Filen kunde inte flyttas
files-at-top = Översta nivån

## Folders.

files-folders = Mappar
files-folders-hint = Mappar håller ordning på filerna: en plats för varje fil. En mapp som läggs till behåller mapparna i den.
files-folder-new = Ny mapp
files-folder-new-in = Ny mapp i { $name }
files-folder-new-inside = Ny mapp inuti
files-folder-name = Mappens namn
files-folder-name-failed = Mappen kunde inte namnges
files-folder-move-to = Flytta till
files-folder-to-top = Till översta nivån
files-folder-move-failed = Mappen kunde inte flyttas
files-folder-expand = Öppna
files-folder-collapse = Stäng
files-folder-delete = Radera mappen
files-folder-delete-title = Radera mappen ”{ $name }”?
files-folder-delete-empty = Mappen är tom.
files-folder-delete-subfolders = { $count ->
    [one] Mappen innehåller en undermapp. Vad ska hända med den?
   *[other] Mappen innehåller { $count } undermappar. Vad ska hända med dem?
}
files-folder-move-up = Flytta upp en nivå
files-folder-delete-all-under = Radera alla mappar under den här
files-folder-delete-files = { $count ->
    [one] Mappen innehåller en fil. Vad ska hända med den?
   *[other] Mappen innehåller { $count } filer. Vad ska hända med dem?
}
files-folder-delete-files-under = { $count ->
    [one] Mappen och mapparna under den innehåller en fil. Vad ska hända med den?
   *[other] Mappen och mapparna under den innehåller { $count } filer. Vad ska hända med dem?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [one] En av dem hör till en referens, som skulle förlora den.
   *[other] { $count } av dem hör till referenser, som skulle förlora dem.
}
files-folder-files-to-parent = Lägg i mappen ovanför
files-folder-files-delete = Radera
files-folder-delete-failed = Mappen kunde inte raderas

## The pane of a file.

files-name = Namn
files-references = Referenser
files-unassigned = Utan referens: filen hör inte till någon referens.
files-assign = Koppla till en referens…
files-assign-title = Koppla ”{ $name }” till en referens
files-assign-failed = Filen kunde inte kopplas till referensen
files-unassign = Koppla loss från ”{ $name }”
files-unassign-failed = Filen kunde inte kopplas loss från referensen
files-about = Filuppgifter
files-size = Filstorlek
files-pages = Sidor
# $text is one of the three below.
files-pdf-pages = { $count ->
    [one] { $count } sida · { $text }
   *[other] { $count } sidor · { $text }
}
files-pdf-has-text = har text
files-pdf-no-text = ingen text
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = kunde inte läsas: { $reason }
files-pdf-some-text = { $count ->
    [one] en sida utan text
   *[other] { $count } sidor utan text
}
files-added = Tillagd
files-origin = Kom från
files-searchable = Gör sökbar…
files-read-into = Importera texten…
files-read-text = Läs texten…
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Kopia utan metadata
files-without-details-done = Sparades som { $name }
files-without-details-nothing = Inga metadata att ta bort
files-without-details-failed = Metadata kunde inte tas bort
files-bring-in = Hämta in som element…
files-rename-failed = Filen kunde inte få nytt namn

## Removing.

files-remove = Ta bort
files-remove-title = Ta bort ”{ $name }”?
files-remove-message = Filen raderas.
files-remove-message-assigned = { $count ->
    [one] Filen hör till { $names }, som förlorar den. Den raderas.
   *[other] Filen hör till { $count } referenser, { $names }, som förlorar den. Den raderas.
}
files-remove-many-title = Ta bort { $count } filer?
files-remove-many-message = Filerna raderas.
files-remove-many-assigned = { $count ->
    [one] En av dem hör till en referens, som förlorar den. De raderas.
   *[other] { $count } av dem hör till referenser, som förlorar dem. De raderas.
}
files-remove-failed = Filen kunde inte tas bort
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] En mapp blir tom av det.
   *[other] { $count } mappar blir tomma av det.
}
files-remove-with-folders = Ta bort, med de tomma mapparna
files-remove-keep-folders = Ta bort, behåll mapparna
files-removing = Tar bort { $count } filer…
files-removed = { $count ->
    [0] Ingen fil borttagen
    [one] En fil borttagen
   *[other] { $count } filer borttagna
}
files-removed-folders = { $count ->
    [one] en tom mapp med dem
   *[other] { $count } tomma mappar med dem
}
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = Radera med filerna

## Choosing a reference.

files-choose-reference = Välj en referens
files-choose-search = Sök efter författare, titel eller år
files-choose-references = Referenser
files-choose-none = Ingen referens har de orden.
files-choose-empty = Du har inga referenser än.
files-choose-more = …och { $count } till: sök för att hitta dem
files-choose-files = Filer
files-choose-files-search = Sök efter namn, eller efter verket en fil hör till
files-choose-files-none = Inga filer matchar
files-choose-add = { $count ->
    [0] Lägg till filer
    [one] Lägg till en fil
   *[other] Lägg till { $count } filer
}
files-added-to = { $count ->
    [one] En fil tillagd i ”{ $title }”
   *[other] { $count } filer tillagda i ”{ $title }”
}
files-choose-new = Ny referens…
files-choose = Välj

## Nothing selected.

files-none-selected = Ingen fil markerad
files-none-selected-text = Markera en fil för att se dess uppgifter.
# $name is the folder in view, or “All files”.
files-tally = { $name }: { $count ->
    [one] en fil
   *[other] { $count } filer
}, { $unassigned } utan referens

## The going-through: files given to their references.

files-go-through-head = Koppla filer till referenser…
files-go-through-chosen = { $count ->
    [one] Gå igenom den…
   *[other] Gå igenom de här { $count }…
}
files-go-through-nothing = Varje fil här hör till en referens
files-folder-go-through = Gå igenom filerna utan referens…
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] En fil här hör inte till någon referens.
   *[other] { $count } filer här hör inte till någon referens.
}
files-unassigned-go = Gå igenom dem…
files-unassigned-hide = Dölj det här
files-going-title = Koppla filer till referenser
files-going-subtitle = { $count ->
    [one] En fil
   *[other] { $count } filer
}
files-going-finding = { $count ->
    [one] Tar reda på vad filen är…
   *[other] Tar reda på vad de { $count } filerna är…
}
files-going-progress = { $done } av { $count }: { $name }
files-going-finding-hint = I varje fil letas en identifierare och en titel fram, filens namn läses, och dess första sida jämförs med dina referenser. Det som kommer fram behålls så länge programmet är öppet.
files-going-stop = Stoppa
files-going-failed = Det gick inte att ta reda på vad filerna är
files-going-all-certain = { $count ->
    [one] Den enda med en säker träff:
   *[other] Alla { $count } med en säker träff:
}
files-going-all-probable = { $count ->
    [one] Den enda med en trolig träff:
   *[other] Alla { $count } med en trolig träff:
}
files-going-all-new = { $count ->
    [one] Den enda som är ny, från tjänsterna:
   *[other] Alla { $count } som är nya, från tjänsterna:
}
files-going-all-nothing = { $count ->
    [one] Den enda där inget hittades:
   *[other] De { $count } där inget hittades:
}
files-going-this-new = Ny referens
files-going-show-all = Visa alla { $count }
files-going-what = Referens för { $name }
files-going-this = Den här
files-going-other = En annan…
files-going-new = Ny referens…
files-going-later = Senare
files-going-certain = säkert
files-going-probable = troligen
files-going-which = Föreslagen referens
# $origin is where the description comes from: a service, or the file.
files-going-lookup = En ny referens · från { $origin }
files-going-nothing = Inget hittat
files-going-chosen = Vald
files-going-made-here = Gjord här
files-going-none = Ingen av filerna kunde gås igenom.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] En fil gicks inte igenom. Den förblir som den är, till en annan gång.
   *[other] { $count } filer gicks inte igenom. De förblir som de är, till en annan gång.
}
files-going-counts = { $assign } att koppla, { $later } senare
files-going-done = { $count ->
    [0] Inget att koppla
    [one] Koppla en fil till sin referens
   *[other] Koppla { $count } filer till sina referenser
}
files-going-applying = Kopplar filerna till sina referenser…
files-going-source = Filerna
files-going-assigned = { $count ->
    [0] Ingen fil kopplad
    [one] En fil kopplad
   *[other] { $count } filer kopplade
}
files-going-made = { $count ->
    [one] en ny referens
   *[other] { $count } nya referenser
}
files-going-later-count = { $count } kvar till senare
files-going-undo = Ångra
files-going-undone = { $count ->
    [0] Ingen fil tagen tillbaka
    [one] En fil tagen tillbaka
   *[other] { $count } filer tagna tillbaka
}
files-going-undone-made = { $count ->
    [one] en ny referens borttagen
   *[other] { $count } nya referenser borttagna
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [one] Ångra: en fil kopplad till sin referens
   *[other] Ångra: { $count } filer kopplade till sina referenser
}

## Exporting.

files-export-folder-title = Välj mappen att exportera till
files-export-title = { $count ->
    [one] Exportera en fil
   *[other] Exportera { $count } filer
}
files-export-all-what = Varje fil skrivs till mappen du väljer härnäst, under namnet på sin referens, Författare År - Titel, eller under sitt eget där den inte har någon; dina mappar blir mappar i den.
files-export-folder-what = Mappens filer skrivs till den du väljer härnäst, under namnen på sina referenser, eller under sina egna där de inte har någon; mapparna under den blir mappar i den.
files-export-files-what = { $count ->
    [one] Filen skrivs till mappen du väljer härnäst, under namnet på sin referens, eller under sitt eget där den inte har någon.
   *[other] Filerna skrivs till mappen du väljer härnäst, under namnen på sina referenser, eller under sina egna där de inte har någon.
}
files-export-bib = Med en references.bib
files-export-bib-hint = Verken som filerna hör till, vart och ett med sina filer angivna där de skrivs, så att Zotero eller JabRef kan läsa in hela mappen.
files-export-go = Välj mappen…
files-exporting = { $count ->
    [one] Exporterar en fil…
   *[other] Exporterar { $count } filer…
}
files-exporting-progress = Exporterar { $done } av { $count }: { $name }
files-exported = { $count ->
    [0] Ingen fil exporterad
    [one] En fil exporterad
   *[other] { $count } filer exporterade
}
files-exported-folders = { $count ->
    [one] en mapp
   *[other] { $count } mappar
}
files-exported-bib = med en references.bib
files-exported-stopped = avbröts med { $count } kvar
files-exported-show = Visa
files-export-failed = Filerna kunde inte exporteras
files-reveal-failed = Mappen kunde inte visas
files-export = Exportera…
files-export-chosen = Exportera de här { $count }…
files-export-all = Exportera alla filer…

## A file shown in a side of the window (2026-10-26).

files-show = Lägg till i ett dokuments flikar…
files-open-elsewhere = Öppna i ett annat program

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = Visa
files-rename = Byt namn
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Tryck två gånger, eller F2, för att byta namn
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = Öppna i { $program }
files-open-with = Öppna med…
# The title of the window in which the program is chosen as a file.
files-open-with-title = Öppna ”{ $name }” med
# What the window offers to choose, on macOS.
files-open-with-programs = Program
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Ett annat program…
files-open-with-system = Systemets förval

# One place for files: images are files of the library (ADR 0070).
files-add-images = Lägg till bilder…
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [one] ”{ $name }” finns bland filerna
   *[other] { $count } bilder finns bland filerna
}

# One place for files, the view (ADR 0070).
files-view = Vy
files-as-list = Lista
files-as-grid = Miniatyrer
files-size-small = Små
files-size-medium = Medelstora
files-size-large = Stora
files-include-subfolders = Ta med undermappar
files-sort-kind = Efter typ
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Används i
files-used-figure = En bild i { $project }
files-used-figures = En bild i { $count } dokument
files-used-font = Ett typsnitt i { $project }
files-used-fonts = Ett typsnitt i { $count } dokument
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = En tryckprofil i { $project }
files-used-profiles = En tryckprofil i { $count } dokument
files-used-nowhere = Används inte än
files-pixels-label = Upplösning
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Beskrivning
files-preview-none = Ingen förhandsvisning för den här typen av fil
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Kopia av
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] Den är en bild i ett dokument, som då inte visar något i dess ställe.
   *[other] Den är en bild i { $count } dokument, som då inte visar något i dess ställe.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] Ett dokument är satt i det, och ser annorlunda ut där typsnittet inte är installerat.
   *[other] { $count } dokument är satta i det, och ser annorlunda ut där typsnittet inte är installerat.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] Den är profilen för tryckpressen som ett dokument exporteras för, och det går inte utan den.
   *[other] Den är profilen för tryckpressen som { $count } dokument exporteras för, och det går inte utan den.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Bland dem finns bilder i ett dokument, som då inte visar något i deras ställe.
   *[other] Bland dem finns bilder i { $count } dokument, som då inte visar något i deras ställe.
}
files-remove-many-used-font = { $count ->
    [one] Ett dokument är satt i ett typsnitt bland dem, och ser annorlunda ut där typsnittet inte är installerat.
   *[other] { $count } dokument är satta i typsnitt bland dem, och ser annorlunda ut där typsnitten inte är installerade.
}
files-remove-many-used-profile = { $count ->
    [one] Bland dem finns profilen för tryckpressen som ett dokument exporteras för, och det går inte utan den.
   *[other] Bland dem finns profiler för tryckpressarna som { $count } dokument exporteras för, och det går inte utan dem.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Kopior av den

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = Inget dokument att lägga till i
files-added-to-tabs = Lades till bland flikarna i { $project }
files-already-in-tabs = Finns redan bland flikarna i { $project }
files-show-tabs = Visa
files-name-by-reference = Namnge efter referensen
files-name-by-references = Namnge efter referenserna
files-named = { $count ->
    [one] En fil fick namn efter sin referens
   *[other] { $count } filer fick namn efter sina referenser
}
files-named-kept = { $count ->
    [one] En fil utan referens behöll sitt namn
   *[other] { $count } filer utan referens behöll sina namn
}
files-named-none = Filerna var redan namngivna efter sina referenser

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Kopiera
files-copy-chosen = Kopiera de här { $count }
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [one] Kopiera bilden
   *[other] Kopiera de { $count } bilderna
}
files-copied = { $count ->
    [one] Kopierat
   *[other] { $count } filer kopierade
}
files-copy-failed = Filen kunde inte kopieras

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Gör mindre…
files-smaller-title = Gör ”{ $name }” mindre
# Under the title of the dialog.
files-smaller-beside = En ny fil skapas bredvid den.
files-smaller-resolution = Upplösning (dpi)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Oförändrat
# How good the JPEG of each image is made.
files-smaller-quality = Kvalitet
files-smaller-high = Hög
files-smaller-medium = Medel
files-smaller-low = Låg
files-smaller-colour = Färg
files-smaller-grey = Gråskala
files-smaller-black-white = Svartvitt
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = Ungefär { $before } → { $after }
files-smaller-trying = Prövar…
files-smaller-no-images = Den har inga bilder.
files-smaller-none = Inget skulle bli mindre.
files-smaller-go = Gör mindre
# In the line at the foot of the window, while it is made.
files-smaller-working = Gör ”{ $name }” mindre…
files-smaller-progress = Gör ”{ $name }” mindre, bild { $done } av { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Gjordes mindre: { $before } → { $after }
files-smaller-left = { $count ->
    [one] En bild lämnades som den var
   *[other] { $count } bilder lämnades som de var
}
files-smaller-nothing = Inget i ”{ $name }” kunde göras mindre
files-smaller-failed = ”{ $name }” kunde inte göras mindre

## The reference of one file, and the services searched by title (record 0156).

files-find = Hitta dess referens…
files-find-title = Referensen för ”{ $name }”
files-find-finding = Hittar referensen…
files-find-read = Läst i filen
files-find-read-title = Titel
files-find-read-people = Personer
files-find-read-year = År
files-find-read-number = Nummer
files-find-read-nothing = Inget kunde läsas i den.
files-find-proposals = Förslag
files-find-words = Sök efter
files-find-search = Sök
files-find-stop = Stoppa
files-find-this = Den här
files-find-other = En annan referens…
files-find-new = Ny referens
files-find-given = Kopplad till { $reference }
files-find-failed = Referensen kunde inte hittas
files-find-give-failed = Filen kunde inte kopplas till referensen
files-proposed-searched = En ny referens · från { $source }, efter titeln
files-proposed-words = En ny referens · från { $source }, efter de sökta orden
files-proposed-sent = Sökt efter: { $words }
files-going-search-titles = Sök efter titel där inget nummer hittas
files-going-searching = Söker efter titel…

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Rensa upp filen…
# The same, for several PDFs at once.
files-unclutter-many = Rensa upp filerna…
files-without-title = En kopia av ”{ $name }” utan…
# Under the title of the window.
files-without-beside = En ny fil skapas bredvid den.
files-without-reading = Läser…
files-without-nothing = Den innehåller inget som kan tas ut.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Kommentarer och markeringar
files-without-kind-repeated = Upprepade bilder
files-without-kind-links = Länkar
files-without-kind-bookmarks = Bokmärken
files-without-kind-attached = Bifogade filer
files-without-kind-forms = Formulär
files-without-kind-scripts = Skript
files-without-kind-thumbnails = Miniatyrer
files-without-kind-about = Metadata
files-without-kind-programs = Programdata
files-without-kind-unseen = Dolt textlager
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] 1 kommentar
   *[other] { $count } kommentarer
}
files-without-count-links = { $count ->
    [one] 1 länk
   *[other] { $count } länkar
}
files-without-count-bookmarks = { $count ->
    [one] 1 bokmärke
   *[other] { $count } bokmärken
}
files-without-count-attached = { $count ->
    [one] 1 fil
   *[other] { $count } filer
}
files-without-count-forms = { $count ->
    [one] 1 fält
   *[other] { $count } fält
}
files-without-count-scripts = { $count ->
    [one] 1 skript
   *[other] { $count } skript
}
files-without-count-thumbnails = { $count ->
    [one] på 1 sida
   *[other] på { $count } sidor
}
files-without-count-programs = { $count ->
    [one] på 1 ställe
   *[other] på { $count } ställen
}
files-without-count-unseen = { $count ->
    [one] på 1 sida
   *[other] på { $count } sidor
}
# Of a picture repeated: on how many pages it is drawn.
files-without-on-pages = { $count ->
    [one] på 1 sida
   *[other] på { $count } sidor
}
# What stands for a picture repeated: its size in pixels.
files-without-picture-alt = En bild på { $width } × { $height }
files-without-signed = PDF-filen är signerad; kopian är det inte.
files-without-filled = Ifyllda värden tas bort med formulären.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = Ungefär { $before } → { $after }
files-without-go = Gör kopian
# In the line at the foot of the window, while it is made.
files-without-working = Gör en kopia av ”{ $name }”…
files-without-progress = Gör en kopia av ”{ $name }”, sida { $done } av { $count }
# The message when it is made: the size before, and the size after.
files-without-made = En kopia gjordes: { $before } → { $after }
files-without-failed = Ingen kopia av ”{ $name }” kunde göras

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Varje ny fil skapas bredvid sin PDF. Ingen tas bort.
files-many-stop = Stoppa
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Stoppades efter { $done } av { $count }
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] 1 fil kunde inte läsas
   *[other] { $count } filer kunde inte läsas
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] Filen som gjordes togs bort
   *[other] De { $count } filerna som gjordes togs bort
}
files-many-undo-failed = Filerna som gjordes kunde inte tas bort
files-smaller-many-title = Gör { $count } PDF-filer mindre
# While what each comes to is found, one file after another.
files-smaller-many-trying = Prövar { $done } av { $count }: { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → ungefär { $after }
files-smaller-many-no-images = Inga bilder
files-smaller-many-not-tried = Inte prövad
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [one] 1 fil med lite att vinna
   *[other] { $count } filer med lite att vinna
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [one] 1 fil, { $before } → ungefär { $after }
   *[other] { $count } filer, { $before } → ungefär { $after }
}
files-smaller-many-go = Gör mindre ({ $count })
files-smaller-many-unread = Det som filerna blir kunde inte tas reda på
# In the line at the foot of the window, while they are made.
files-smaller-many-working = Gör { $count } PDF-filer mindre…
files-smaller-many-progress = Gör mindre, { $done } av { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] 1 fil gjordes mindre: { $before } → { $after }
   *[other] { $count } filer gjordes mindre: { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] 1 blev inte mindre och fick ingen ny fil
   *[other] { $count } blev inte mindre och fick ingen ny fil
}
files-smaller-many-not-made = { $count ->
    [one] 1 kunde inte göras mindre
   *[other] { $count } kunde inte göras mindre
}
files-smaller-many-nothing = Inget kunde göras mindre
files-smaller-many-failed = Filerna kunde inte göras mindre
files-without-many-title = Kopior av { $count } PDF-filer utan…
# While what each file holds is read, one file after another.
files-without-many-reading = Läser { $done } av { $count }: { $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [one] i 1 fil
   *[other] i { $count } filer
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [one] 1 fil till
   *[other] { $count } filer till
}
files-without-many-signed = { $count ->
    [one] 1 fil är signerad; dess kopia är det inte.
   *[other] { $count } filer är signerade; deras kopior är det inte.
}
files-without-many-filled = { $count ->
    [one] Det som fyllts i följer med formuläret, i 1 fil.
   *[other] Det som fyllts i följer med formuläret, i { $count } filer.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] 1 fil, { $before } → ungefär { $after }
   *[other] { $count } filer, { $before } → ungefär { $after }
}
files-without-many-go = Gör kopiorna ({ $count })
files-without-many-unread = Det som filerna innehåller kunde inte läsas
# In the line at the foot of the window, while they are made.
files-without-many-working = Gör { $count } kopior…
files-without-many-progress = Gör en kopia, { $done } av { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] 1 kopia gjordes: { $before } → { $after }
   *[other] { $count } kopior gjordes: { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] 1 kopia kunde inte göras
   *[other] { $count } kopior kunde inte göras
}
files-without-many-nothing = Ingen kopia kunde göras
files-without-many-failed = Kopiorna kunde inte göras

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Mapp
files-column-name = Filnamn
files-column-size = Storlek
files-column-reference = Referens
files-column-added = Datum tillagt
files-column-kind = Typ
files-columns = Kolumner
files-sort-folder = Efter mapp

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Visa innehållet
files-thing-hide = Dölj innehållet
files-thing-show-page = Visa på sidan
files-thing-page = Sida { $page }
files-thing-more = { $count ->
    [one] och 1 till
   *[other] och { $count } till
}
files-thing-none = Inget av det kunde läsas.
files-thing-untitled = Inget namn
files-thing-empty = Tom
# The kinds of comments and markings.
files-thing-note = Anteckning
files-thing-highlight = Överstrykning
files-thing-underline = Understruken
files-thing-struckOut = Genomstruken
files-thing-text = Text på sidan
files-thing-line = Linje
files-thing-shape = Form
files-thing-drawing = Ritning
files-thing-stamp = Stämpel
files-thing-marking = Markering
# Where a link leads.
files-thing-to-page = Till sida { $page }
files-thing-to-named = Till ”{ $name }” i filen
files-thing-to-file = Till filen { $name }
files-thing-to-nowhere = Okänt mål
# Where a script runs.
files-thing-runs-opening = När filen öppnas
files-thing-runs-name = Under namnet ”{ $name }”
files-thing-runs-field = Vid fältet ”{ $name }”
files-thing-runs-page = När sida { $page } öppnas eller stängs
files-thing-runs-marking = Vid en markering på sida { $page }
files-thing-runs-document = När filen stängs, sparas eller skrivs ut
files-thing-runs-other = Någon annanstans i filen
