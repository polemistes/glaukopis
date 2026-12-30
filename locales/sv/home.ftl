# The documents: the list of them, and what is done with them.

home-join = Gå med i ett delat dokument
home-from-document = Importera ett dokument…
home-new = Nytt dokument

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Mer
home-search = Hitta ett dokument
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Sök i
home-search-last = Sök i det senaste dokumentet
home-search-none = Inget dokument heter så.
home-list-none = Det finns inga dokument.

## Folders of documents

home-new-folder = Ny mapp
home-folder-rename-title = Byt namn på mappen
home-folder-name-placeholder = Mappens namn
home-folder-name-missing = Ge mappen ett namn.
home-menu-move = Flytta till mapp
home-menu-out = Ut ur mapparna
home-folder-open-at-start = Utfälld vid start
home-folder-delete-title = Radera mappen ”{ $name }”?
home-folder-delete-message = Mapparna och dokumenten i den behålls: de flyttas upp dit mappen var.
home-folder-delete-confirm = Radera mappen
home-folder-failed = Det kunde inte göras med mappen
home-moved-to = ”{ $name }” flyttades till { $folder }
home-moved-out = ”{ $name }” ligger inte i någon mapp nu
home-move-failed = Dokumentet kunde inte flyttas

## The pane at the left, which shows one of three lists

home-lists = Dokument, referenser och filer
home-list-documents = Dokument
home-list-references = Referenser
home-list-files = Filer
home-pane = Dokumentlistan
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = Listan
home-pane-between = Mellan listan och vyn
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Det är öppet nu
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Öppna bredvid
home-enter-beside = Gå in bredvid
home-enter = Gå in
home-open = Öppna
home-close = Stäng
home-new-menu = Nytt dokument eller ny mapp, eller gå med i eller öppna ett dokument
home-start-recent = Senast öppnade
home-fold = Fäll ihop
home-unfold = Fäll ut
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = Det kunde inte läsas
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Inget i det än

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = Nytt dokument här
home-owl-new-folder = Ny mapp här

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Ett dokument av alla dokument…
home-map-title = Ett dokument av alla dokument
home-map-about = Ett nytt dokument: mapparna som element, och under varje mapp dokumenten i den.
home-map-name-default = Dokument
home-map-what = Vad dokumentet rymmer
home-map-names = Bara namnen
home-map-names-hint = Ett element för varje dokument, med dess beskrivning som text.
home-map-everything = Med allt som finns i dem
home-map-everything-hint = Under varje dokument alla dess element, med namn och texter.
home-map-note = Källhänvisningarna behåller sina referenser. En korshänvisning till en bild, en tabell eller en del pekar inte på något i det nya dokumentet, och kommentarerna följer inte med.
home-map-reading = Läser ”{ $name }”…
home-map-working = Skapar dokumentet…
home-map-make = Skapa dokumentet
home-map-failed = Dokumentet kunde inte skapas

## When there are none yet

home-welcome = Välkommen till Glaukopis
home-welcome-text = Ett idéorienterat skrivprogram
home-begin = Påbörja ett dokument

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Mer för { $name }
home-deleted-projects = { $count ->
    [one] { $count } raderat dokument
   *[other] { $count } raderade dokument
}

## The menu of a document

home-menu-rename = Byt namn…
home-menu-duplicate = Duplicera…
home-menu-history = Tidigare versioner…
home-menu-save-file = Exportera som en fil…
home-menu-save-org = Exportera som Org…

## Naming a document

home-rename-title = Byt namn på dokumentet
home-duplicate-title = Duplicera dokumentet
home-name = Namn
home-name-placeholder = Namn
home-name-missing = Ge dokumentet ett namn.
home-create = Skapa
home-duplicate = Duplicera
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, kopia
home-failed = Det gick inte.

## Deleting a document

home-delete-title = Radera ”{ $name }”?
home-delete-message = Dokumentet flyttas till Glaukopis papperskorg, varifrån det kan återställas. Dina referenser rörs inte.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = Dokumentet flyttas till Glaukopis papperskorg på dina datorer, varifrån det kan återställas.
home-delete-owner = Dokumentet flyttas till Glaukopis papperskorg, varifrån det kan återställas. Det blir kvar på servern och hos dem du delar det med; för att ta bort det från servern, öppna det och sluta dela det först.
home-delete-member = Dokumentet flyttas till Glaukopis papperskorg, varifrån det kan återställas. De andra behåller sitt.
home-delete-confirm = Radera dokumentet
home-deleted = ”{ $name }” flyttades till papperskorgen
home-delete-failed = Dokumentet kunde inte raderas

## The trash

home-trash-title = Raderade dokument
home-trash-none = Det finns inga.
home-deleted-ago = Raderat { $ago }
home-restore = Återställ
home-restored = ”{ $name }” är tillbaka bland dokumenten
home-restore-failed = Dokumentet kunde inte återställas
home-purge = Ta bort för gott
home-purge-title = Ta bort ”{ $name }” för gott?
home-purge-message = Det dokumentet rymmer kan inte återställas efter detta. Dina referenser rörs inte.
home-purge-failed = Dokumentet kunde inte tas bort

## Earlier versions of a document

home-history-title = Tidigare versioner
home-history-about = Av ”{ $name }”. En version öppnas som ett eget dokument; det här förblir som det är.
home-history-none = Ingen har sparats än. En version sparas då och då medan du arbetar: tätt för det som är nytt, glesare för det som är gammalt.
home-history-open = Öppna en kopia
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, per { $day }
home-history-unread = De tidigare versionerna kunde inte läsas
home-history-open-failed = Den versionen kunde inte öppnas

## A document as one file

home-file-open = Importera en Glaukopis-fil…
home-file-open-title = Importera en Glaukopis-fil
# The kind of file, in the dialog that asks for one.
home-file-filter = Glaukopis-dokument
home-file-save-title = Exportera dokumentet som en fil
home-file-saved = ”{ $name }” exporterades som en fil
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Exportera ”{ $name }”
home-whence = Ta med källor och metadata
home-whence-export = Exportera
home-file-save-failed = Dokumentet kunde inte exporteras som en fil
home-file-open-failed = Dokumentfilen kunde inte importeras
home-file-opened = ”{ $name }” skapades från filen
home-file-opened-added = ”{ $name }” skapades från filen. { $count ->
    [one] Ett verk
   *[other] { $count } verk
} lades till bland dina referenser.
home-file-problems = { $count ->
    [one] Ett verk kunde inte hämtas in bland dina referenser. Hänvisningarna till det visar det så som det var i filen.
   *[other] { $count } verk kunde inte hämtas in bland dina referenser. Hänvisningarna till dem visar dem så som de var i filen.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Verk som det hänvisas till
home-file-references-about = Innan ”{ $name }” skapas: du har de här verken bland dina referenser, men inte som de är i filen.
home-file-in-file = I filen
home-file-same-id = Skiljer sig från din referens
home-file-merged = Bland dina referenser, sammanslagen med den här
home-file-what-to-do = Åtgärd
home-file-keep-library = Behåll din
home-file-take-file = Ta filens
home-file-keep-both = Behåll båda
home-file-cite-library = Hänvisa till din
home-file-add-another = Lägg till filens som ett annat verk
home-file-same = { $count ->
    [one] Ett verk finns bland dina referenser som det är i filen.
   *[other] { $count } verk finns bland dina referenser som de är i filen.
}
home-file-added = { $count ->
    [one] Ett verk finns inte bland dina referenser, och läggs till bland dem.
   *[other] { $count } verk finns inte bland dina referenser, och läggs till bland dem.
}
home-file-make = Skapa dokumentet

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Importera en Org-fil…
home-org-open-title = Importera en Org-fil
# The kind of file, in the dialog that asks for one.
home-org-filter = Org-fil
home-org-open-failed = Org-filen kunde inte importeras
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
    [one] Det har en lös källhänvisning.
   *[other] Det har { $count } lösa källhänvisningar.
}
home-org-save-title = Välj mappen där dokumentet ska exporteras som Org
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = Ersätt { $files }?
home-org-replace-message = Mappen har redan detta, och det går förlorat.
home-org-replace = Ersätt
home-org-saved = ”{ $name }” exporterades som Org
home-org-save-failed = Dokumentet kunde inte exporteras som Org

## Changes of the home undone and done again
home-redo = Gör om
# What was undone, as the message of the change said it.
home-undone = Ångrat: { $what }
home-undo-failed = Det kunde inte ångras

## What a change of the home says, with a way back
home-renamed = ”{ $old }” heter nu ”{ $name }”
home-project-made = ”{ $name }” skapades
home-folder-made = Mappen ”{ $name }” skapades
home-moved-many-to = { $count ->
    [one] { $count } sak flyttades till { $folder }
   *[other] { $count } saker flyttades till { $folder }
}
home-moved-many-out = { $count ->
    [one] { $count } sak ligger inte i någon mapp nu
   *[other] { $count } saker ligger inte i någon mapp nu
}
home-folder-deleted = Mappen ”{ $name }” raderades; det som låg i den flyttades upp
home-deleted-many = { $count ->
    [one] { $count } sak raderades
   *[other] { $count } saker raderades
}
home-not-in-trash = Dokumentet ligger inte längre i papperskorgen.
home-folders-delete-title = { $count ->
    [one] Radera { $count } mapp?
   *[other] Radera { $count } mappar?
}
home-folders-delete-message = Mapparna och dokumenten i dem behålls: de flyttas upp dit mapparna var.
home-folders-delete-confirm = Radera mapparna
home-delete-many-title = { $count ->
    [one] Radera { $count } dokument?
   *[other] Radera { $count } dokument?
}
home-delete-many-message = Dokumenten flyttas till Glaukopis papperskorg, varifrån de kan återställas. Dina referenser rörs inte.
home-delete-many-message-phone = Dokumenten flyttas till Glaukopis papperskorg på dina datorer, varifrån de kan återställas.
home-delete-many-shared = Dokumenten flyttas till Glaukopis papperskorg, varifrån de kan återställas. De du delar blir kvar på servern och hos de andra.
home-delete-many-confirm = Radera dokumenten

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Dela…

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Importera en tankekarta…
home-mindmap-open-title = Importera en tankekarta
home-mindmap-filter = Tankekarta (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = Tankekartan kunde inte importeras
home-menu-save-mindmap = Exportera som en tankekarta…
home-mindmap-save-title = Exportera dokumentet som en tankekarta
home-mindmap-filter-freeplane = Freeplane och FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = ”{ $name }” exporterades som en tankekarta
home-mindmap-save-failed = Dokumentet kunde inte exporteras som en tankekarta
home-mindmap-not-a-map = ”{ $name }” är inte en tankekarta från Freeplane, FreeMind eller XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = En del av det tankekartan rymmer har ingen plats i ett dokument, och utelämnades:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = En del av det dokumentet rymmer har ingen plats i en tankekarta, och utelämnades:
home-mindmap-left-out-images = { $count ->
    [one] En bild
   *[other] { $count } bilder
}
home-mindmap-left-out-pictures = { $count ->
    [one] En bild i en text; bildtexten behölls
   *[other] { $count } bilder i texter; bildtexterna behölls
}
home-mindmap-left-out-clouds = { $count ->
    [one] Ett moln
   *[other] { $count } moln
}
home-mindmap-left-out-summaries = { $count ->
    [one] En sammanfattning
   *[other] { $count } sammanfattningar
}
home-mindmap-left-out-boundaries = { $count ->
    [one] En avgränsning
   *[other] { $count } avgränsningar
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] En länk till en webbsida eller en fil
   *[other] { $count } länkar till webbsidor eller filer
}
home-mindmap-left-out-icons = { $count ->
    [one] En ikon eller symbol som Glaukopis inte känner till
   *[other] { $count } ikoner eller symboler som Glaukopis inte känner till
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] Ett annat attribut än Kind, Time och Left out
   *[other] { $count } andra attribut än Kind, Time och Left out
}
home-mindmap-left-out-labels = { $count ->
    [one] En etikett efter den första, som blev delen
   *[other] { $count } etiketter efter den första, som blev delen
}
home-mindmap-left-out-times = { $count ->
    [one] En tidsangivelse som inte kunde läsas
   *[other] { $count } tidsangivelser som inte kunde läsas
}
home-mindmap-left-out-associations = { $count ->
    [one] En association till ett ämne som inte finns där
   *[other] { $count } associationer till ämnen som inte finns där
}
home-mindmap-left-out-references = { $count ->
    [one] En korshänvisning till en bild, en tabell eller en del, som inte pekar på något där
   *[other] { $count } korshänvisningar till bilder, tabeller eller delar, som inte pekar på något där
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Favoriter
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Sortera
home-sort-name = Efter namn
home-sort-changed = Efter datum ändrat
home-sort-a-z = A till Ö
home-sort-z-a = Ö till A
home-sort-newest = Nyast först
home-sort-oldest = Äldst först
home-favourite-add = Lägg till i favoriter
home-favourite-remove = Ta bort från favoriter

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = Nytt fönster
home-open-window = Öppna i nytt fönster

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = Flytta ”{ $name }” in i ”{ $into }”?
home-into-message = Det blir ett element där, med allt som står under det, och är inte längre ett eget dokument. Dokumentet läggs i papperskorgen, varifrån det kan återställas.
home-into-confirm = Flytta
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = ”{ $name }” kan inte flyttas in i ett annat dokument
home-into-shared-message = Det är delat, och andra skriver i det. Håll ner Ctrl medan du drar för att kopiera det.
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = ”{ $name }” flyttades in i ”{ $into }”
home-copied-into = ”{ $name }” kopierades in i ”{ $into }”
home-moved-many-into = { $count } element flyttades in i ”{ $into }”
home-copied-many-into = { $count } element kopierades in i ”{ $into }”

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = Inkorg
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = Ta emot här
# On the row of the folder that receives.
home-receives = Tar emot
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = ”{ $name }” är nu ett dokument i mappen { $folder }
home-documents-of = { $count } dokument skapades i mappen { $folder }
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = Lägg till filer…
# The title of the system's dialog in which the files are chosen.
home-add-files-title = Lägg till filer
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = Importera anteckningar…
