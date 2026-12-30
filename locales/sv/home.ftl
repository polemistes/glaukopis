# The documents: the list of them, and what is done with them.

home-join = Gå med i ett delat projekt
home-from-document = Ett projekt av ett dokument…
home-new = Nytt projekt

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Mer
home-search = Hitta ett projekt
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Vad det söks i
home-search-last = Sök i det senaste projektet
home-search-none = Inget projekt heter så.
home-list-none = Det finns inga projekt.

## Folders of documents

home-new-folder = Ny mapp
home-folder-rename-title = Byt namn på mappen
home-folder-name-placeholder = Vad mappen rymmer
home-folder-name-missing = Ge mappen ett namn.
home-menu-move = Flytta till mapp
home-menu-out = Ut ur mapparna
home-folder-open-at-start = Utfälld vid start
home-folder-delete-title = Radera mappen ”{ $name }”?
home-folder-delete-message = Mapparna och projekten i den behålls: de flyttas upp dit mappen var.
home-folder-delete-confirm = Radera mappen
home-folder-failed = Det kunde inte göras med mappen
home-moved-to = ”{ $name }” flyttades till { $folder }
home-moved-out = ”{ $name }” ligger inte i någon mapp nu
home-move-failed = Projektet kunde inte flyttas

## The pane at the left, which shows one of three lists
home-pane = Projektlistan
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = Projektlistan
home-pane-between = Mellan projektlistan och projektet
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Det är öppet nu
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Öppna bredvid
home-enter-beside = Gå in bredvid
home-enter = Gå in
home-open = Öppna
home-close = Stäng
home-new-menu = Nytt projekt eller ny mapp, eller gå med i eller öppna ett projekt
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
home-owl-new-project = Nytt projekt här
home-owl-new-folder = Ny mapp här

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Ett projekt av alla projekt…
home-map-title = Ett projekt av alla projekt
home-map-about = Ett nytt projekt: mapparna som element, och under varje mapp projekten i den.
home-map-name-default = Projekt
home-map-what = Vad kartan rymmer
home-map-names = Bara namnen
home-map-names-hint = Ett element för varje projekt, med dess beskrivning som text.
home-map-everything = Med allt som finns i dem
home-map-everything-hint = Under varje projekt alla dess element, med namn och texter.
home-map-note = Källhänvisningarna behåller sina referenser. En korshänvisning till en figur eller en del pekar på inget i det nya projektet, och kommentarerna följer inte med.
home-map-reading = Läser ”{ $name }”…
home-map-working = Gör kartan…
home-map-make = Gör kartan
home-map-failed = Kartan över projekten kunde inte göras

## When there are none yet

home-welcome = Välkommen till Glaukopis
home-welcome-text = Ett idéorienterat skrivprogram
home-begin = Börja ett projekt

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Mer för { $name }
home-deleted-projects = { $count ->
    [one] { $count } raderat projekt
   *[other] { $count } raderade projekt
}

## The menu of a document

home-menu-rename = Byt namn…
home-menu-duplicate = Kopiera…
home-menu-history = Tidigare versioner…
home-menu-save-file = Exportera som en fil…
home-menu-save-org = Exportera som Org…

## Naming a document

home-rename-title = Byt namn på projektet
home-duplicate-title = Kopiera projektet
home-name = Namn
home-name-placeholder = Arbetstiteln på boken eller artikeln
home-name-missing = Ge projektet ett namn.
home-create = Skapa
home-duplicate = Kopiera
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, kopia
home-failed = Det gick inte.

## Deleting a document

home-delete-title = Radera ”{ $name }”?
home-delete-message = Projektet flyttas till Glaukopis papperskorg, varifrån det kan återställas. Dina referenser rörs inte.
home-delete-owner = Projektet flyttas till Glaukopis papperskorg, varifrån det kan återställas. Det blir kvar på servern och hos dem du delar det med; för att ta bort det från servern, öppna det och sluta dela det först.
home-delete-member = Projektet flyttas till Glaukopis papperskorg, varifrån det kan återställas. De andra behåller sitt.
home-delete-confirm = Radera projektet
home-deleted = ”{ $name }” flyttades till papperskorgen
home-delete-failed = Projektet kunde inte raderas

## The trash

home-trash-title = Raderade projekt
home-trash-none = Det finns inga.
home-deleted-ago = Raderat { $ago }
home-restore = Återställ
home-restored = ”{ $name }” är tillbaka bland projekten
home-restore-failed = Projektet kunde inte återställas
home-purge = Ta bort för gott
home-purge-title = Ta bort ”{ $name }” för gott?
home-purge-message = Det projektet rymmer kan inte återställas efter detta. Dina referenser rörs inte.
home-purge-failed = Projektet kunde inte tas bort

## Earlier versions of a document

home-history-title = Tidigare versioner
home-history-about = Av ”{ $name }”. En version öppnas som ett eget projekt; det här förblir som det är.
home-history-none = Ingen har sparats än. En version sparas då och då medan du arbetar: tätt för det som är nytt, glesare för det som är gammalt.
home-history-open = Öppna en kopia
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, per { $day }
home-history-unread = De tidigare versionerna kunde inte läsas
home-history-open-failed = Den versionen kunde inte öppnas

## A document as one file

home-file-open = Importera en projektfil…
home-file-open-title = Importera en projektfil
# The kind of file, in the dialog that asks for one.
home-file-filter = Glaukopis-projekt
home-file-save-title = Exportera projektet som en fil
home-file-saved = ”{ $name }” exporterades som en fil
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Exportera ”{ $name }”
home-whence = Ta med varifrån saker kom
home-whence-export = Exportera
home-file-save-failed = Projektet kunde inte exporteras som en fil
home-file-open-failed = Projektfilen kunde inte importeras
home-file-opened = ”{ $name }” gjordes av filen
home-file-opened-added = ”{ $name }” gjordes av filen. { $count ->
    [one] Ett verk
   *[other] { $count } verk
} lades till i ditt bibliotek.
home-file-problems = { $count ->
    [one] Ett verk kunde inte hämtas in i ditt bibliotek. Det hänvisas till som det var i filen.
   *[other] { $count } verk kunde inte hämtas in i ditt bibliotek. De hänvisas till som de var i filen.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Verken som projektet hänvisar till
home-file-references-about = Innan ”{ $name }” görs: de här verken finns i ditt bibliotek, men inte som de är i filen.
home-file-in-file = I filen
home-file-same-id = I ditt bibliotek som samma post, men skriven på ett annat sätt
home-file-merged = I ditt bibliotek, sammanslagen med den här
home-file-what-to-do = Vad som ska göras med det
home-file-keep-library = Behåll ditt biblioteks
home-file-take-file = Ta in filens i ditt bibliotek
home-file-keep-both = Behåll båda
home-file-cite-library = Hänvisa till ditt biblioteks
home-file-add-another = Lägg till filens som ett annat verk
home-file-same = { $count ->
    [one] Ett verk finns i ditt bibliotek som det är i filen.
   *[other] { $count } verk finns i ditt bibliotek som de är i filen.
}
home-file-added = { $count ->
    [one] Ett verk finns inte i ditt bibliotek, och läggs till i det.
   *[other] { $count } verk finns inte i ditt bibliotek, och läggs till i det.
}
home-file-make = Gör projektet

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Importera en Org-fil…
home-org-open-title = Importera en Org-fil
# The kind of file, in the dialog that asks for one.
home-org-filter = Org-fil
home-org-open-failed = Org-filen kunde inte importeras
home-org-save-title = Välj mappen där projektet ska exporteras som Org
home-org-saved = ”{ $name }” exporterades som Org
home-org-save-failed = Projektet kunde inte exporteras som Org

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
home-not-in-trash = Projektet ligger inte längre i papperskorgen.
home-folders-delete-title = { $count ->
    [one] Radera { $count } mapp?
   *[other] Radera { $count } mappar?
}
home-folders-delete-message = Mapparna och projekten i dem behålls: de flyttas upp dit mapparna var.
home-folders-delete-confirm = Radera mapparna
home-delete-many-title = { $count ->
    [one] Radera { $count } projekt?
   *[other] Radera { $count } projekt?
}
home-delete-many-message = Projekten flyttas till Glaukopis papperskorg, varifrån de kan återställas. Dina referenser rörs inte.
home-delete-many-shared = Projekten flyttas till Glaukopis papperskorg, varifrån de kan återställas. De du delar blir kvar på servern och hos de andra.
home-delete-many-confirm = Radera projekten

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
home-mindmap-save-title = Exportera projektet som en tankekarta
home-mindmap-filter-freeplane = Freeplane och FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = ”{ $name }” exporterades som en tankekarta
home-mindmap-save-failed = Projektet kunde inte exporteras som en tankekarta
home-mindmap-not-a-map = ”{ $name }” är inte en tankekarta från Freeplane, FreeMind eller XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = En del av det tankekartan rymmer har ingen plats i ett projekt, och utelämnades:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = En del av det projektet rymmer har ingen plats i en tankekarta, och utelämnades:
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
    [one] En etikett efter den första, som blev slaget
   *[other] { $count } etiketter efter den första, som blev slaget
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
    [one] En korshänvisning till en figur eller en del, som inte pekar på något där
   *[other] { $count } korshänvisningar till figurer eller delar, som inte pekar på något där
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

## The Inbox: the folder that is always there, in which what comes from outside is put as documents
