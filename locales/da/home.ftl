# The documents: the list of them, and what is done with them.

home-join = Deltag i et delt dokument
home-from-document = Importer et dokument…
home-new = Nyt dokument

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Mere
home-search = Find et dokument
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Søg i
home-search-last = Søg i det sidste dokument
home-search-none = Intet dokument har det navn.
home-list-none = Der er ingen dokumenter.

## Folders of documents

home-new-folder = Ny mappe
home-folder-rename-title = Omdøb mappen
home-folder-name-placeholder = Mappens navn
home-folder-name-missing = Giv mappen et navn.
home-menu-move = Flyt til mappe
home-menu-out = Ud af mapperne
home-folder-open-at-start = Foldet ud ved start
home-folder-delete-title = Slet mappen »{ $name }«?
home-folder-delete-message = Mapperne og dokumenterne i den beholdes: de flyttes op, hvor mappen var.
home-folder-delete-confirm = Slet mappen
home-folder-failed = Det kunne ikke gøres med mappen
home-moved-to = »{ $name }« blev flyttet til { $folder }
home-moved-out = »{ $name }« ligger ikke i nogen mappe nu
home-move-failed = Dokumentet kunne ikke flyttes

## The pane at the left, which shows one of three lists

home-lists = Dokumenter, referencer og filer
home-list-documents = Dokumenter
home-list-references = Referencer
home-list-files = Filer
home-pane = Dokumentlisten
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = Listen
home-pane-between = Mellem listen og visningen
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Det er åbent nu
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Åbn ved siden af
home-enter-beside = Gå ind ved siden af
home-enter = Gå ind
home-open = Åbn
home-close = Luk
home-new-menu = Nyt dokument, ny mappe, eller deltag i eller åbn et dokument
home-start-recent = Senest åbnet
home-fold = Fold sammen
home-unfold = Fold ud
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = Det kunne ikke læses
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Intet i det endnu

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = Nyt dokument her
home-owl-new-folder = Ny mappe her

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Et dokument af alle dokumenterne…
home-map-title = Et dokument af alle dokumenterne
home-map-about = Et nyt dokument: mapperne som elementer, og under hver mappe dokumenterne i den.
home-map-name-default = Dokumenter
home-map-what = Hvad dokumentet rummer
home-map-names = Kun navnene
home-map-names-hint = Et element for hvert dokument, med dets beskrivelse som tekst.
home-map-everything = Med alt, hvad de rummer
home-map-everything-hint = Under hvert dokument alle dets elementer, med deres navne og tekster.
home-map-note = Kildehenvisningerne beholder deres referencer. En krydshenvisning til et billede, en tabel eller en del peger ikke på noget i det nye dokument, og kommentarerne følger ikke med.
home-map-reading = Læser »{ $name }«…
home-map-working = Laver dokumentet…
home-map-make = Lav dokumentet
home-map-failed = Dokumentet kunne ikke laves

## When there are none yet

home-welcome = Velkommen til Glaukopis
home-welcome-text = Et idéorienteret skriveprogram
home-begin = Begynd et dokument

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Mere for { $name }
home-deleted-projects = { $count ->
    [one] { $count } slettet dokument
   *[other] { $count } slettede dokumenter
}

## The menu of a document

home-menu-rename = Omdøb…
home-menu-duplicate = Dupliker…
home-menu-history = Tidligere versioner…
home-menu-save-file = Eksporter som fil…
home-menu-save-org = Eksporter som Org…

## Naming a document

home-rename-title = Omdøb dokumentet
home-duplicate-title = Dupliker dokumentet
home-name = Navn
home-name-placeholder = Navn
home-name-missing = Giv dokumentet et navn.
home-create = Opret
home-duplicate = Dupliker
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, kopi
home-failed = Det gik ikke.

## Deleting a document

home-delete-title = Slet »{ $name }«?
home-delete-message = Dokumentet flyttes til papirkurven i Glaukopis, hvorfra det kan hentes tilbage. Dine referencer røres ikke.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = Dokumentet flyttes til papirkurven i Glaukopis på dine computere, hvorfra det kan hentes tilbage.
home-delete-owner = Dokumentet flyttes til papirkurven i Glaukopis, hvorfra det kan hentes tilbage. Det bliver på serveren og hos dem, du deler det med; for at tage det af serveren skal du først åbne det og holde op med at dele det.
home-delete-member = Dokumentet flyttes til papirkurven i Glaukopis, hvorfra det kan hentes tilbage. De andre beholder deres.
home-delete-confirm = Slet dokumentet
home-deleted = »{ $name }« blev flyttet til papirkurven
home-delete-failed = Dokumentet kunne ikke slettes

## The trash

home-trash-title = Slettede dokumenter
home-trash-none = Der er ingen.
home-deleted-ago = Slettet { $ago }
home-restore = Hent tilbage
home-restored = »{ $name }« er tilbage blandt dokumenterne
home-restore-failed = Dokumentet kunne ikke hentes tilbage
home-purge = Fjern for altid
home-purge-title = Fjern »{ $name }« for altid?
home-purge-message = Det, dokumentet rummer, kan ikke hentes tilbage efter dette. Dine referencer røres ikke.
home-purge-failed = Dokumentet kunne ikke fjernes

## Earlier versions of a document

home-history-title = Tidligere versioner
home-history-about = Af »{ $name }«. En version åbnes som et dokument for sig; dette bliver, som det er.
home-history-none = Ingen er gemt endnu. En version gemmes nu og da, mens du arbejder: tæt for det nye, mere spredt for det gamle.
home-history-open = Åbn en kopi
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, pr. { $day }
home-history-unread = De tidligere versioner kunne ikke læses
home-history-open-failed = Den version kunne ikke åbnes

## A document as one file

home-file-open = Importer en Glaukopis-fil…
home-file-open-title = Importer en Glaukopis-fil
# The kind of file, in the dialog that asks for one.
home-file-filter = Glaukopis-dokument
home-file-save-title = Eksporter dokumentet som en fil
home-file-saved = »{ $name }« blev eksporteret som en fil
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Eksporter »{ $name }«
home-whence = Medtag kilder og metadata
home-whence-export = Eksporter
home-file-save-failed = Dokumentet kunne ikke eksporteres som en fil
home-file-open-failed = Dokumentfilen kunne ikke importeres
home-file-opened = »{ $name }« blev lavet af filen
home-file-opened-added = »{ $name }« blev lavet af filen. { $count ->
    [one] Ét værk blev
   *[other] { $count } værker blev
} føjet til dine referencer.
home-file-problems = { $count ->
    [one] Ét værk kunne ikke hentes ind blandt dine referencer. Der henvises til det, som det var i filen.
   *[other] { $count } værker kunne ikke hentes ind blandt dine referencer. Der henvises til dem, som de var i filen.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Citerede værker
home-file-references-about = Før »{ $name }« laves: du har disse værker blandt dine referencer, men ikke som de er i filen.
home-file-in-file = I filen
home-file-same-id = Afviger fra din reference
home-file-merged = Blandt dine referencer, slået sammen med denne
home-file-what-to-do = Handling
home-file-keep-library = Behold din
home-file-take-file = Tag filens
home-file-keep-both = Behold begge
home-file-cite-library = Henvis til din
home-file-add-another = Tilføj filens som et andet værk
home-file-same = { $count ->
    [one] Ét værk er blandt dine referencer, som det er i filen.
   *[other] { $count } værker er blandt dine referencer, som de er i filen.
}
home-file-added = { $count ->
    [one] Ét værk er ikke blandt dine referencer og føjes til dem.
   *[other] { $count } værker er ikke blandt dine referencer og føjes til dem.
}
home-file-make = Lav dokumentet

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Importer en Org-fil…
home-org-open-title = Importer en Org-fil
# The kind of file, in the dialog that asks for one.
home-org-filter = Org-fil
home-org-open-failed = Org-filen kunne ikke importeres
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
    [one] Det har én løs kildehenvisning.
   *[other] Det har { $count } løse kildehenvisninger.
}
home-org-save-title = Vælg den mappe, dokumentet skal eksporteres som Org i
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = Erstat { $files }?
home-org-replace-message = Mappen har det allerede, og det går tabt.
home-org-replace = Erstat
home-org-saved = »{ $name }« blev eksporteret som Org
home-org-save-failed = Dokumentet kunne ikke eksporteres som Org

## Changes of the home undone and done again
home-redo = Gentag
# What was undone, as the message of the change said it.
home-undone = Fortrudt: { $what }
home-undo-failed = Det kunne ikke fortrydes

## What a change of the home says, with a way back
home-renamed = »{ $old }« hedder nu »{ $name }«
home-project-made = »{ $name }« blev oprettet
home-folder-made = Mappen »{ $name }« blev oprettet
home-moved-many-to = { $count ->
    [one] { $count } ting blev flyttet til { $folder }
   *[other] { $count } ting blev flyttet til { $folder }
}
home-moved-many-out = { $count ->
    [one] { $count } ting ligger ikke i nogen mappe nu
   *[other] { $count } ting ligger ikke i nogen mappe nu
}
home-folder-deleted = Mappen »{ $name }« blev slettet; det, der var i den, blev flyttet op
home-deleted-many = { $count ->
    [one] { $count } ting blev slettet
   *[other] { $count } ting blev slettet
}
home-not-in-trash = Dokumentet er ikke længere i papirkurven.
home-folders-delete-title = { $count ->
    [one] Slet { $count } mappe?
   *[other] Slet { $count } mapper?
}
home-folders-delete-message = Mapperne og dokumenterne i dem beholdes: de flyttes op, hvor mapperne var.
home-folders-delete-confirm = Slet mapperne
home-delete-many-title = { $count ->
    [one] Slet { $count } dokument?
   *[other] Slet { $count } dokumenter?
}
home-delete-many-message = Dokumenterne flyttes til papirkurven i Glaukopis, hvorfra de kan hentes tilbage. Dine referencer røres ikke.
home-delete-many-message-phone = Dokumenterne flyttes til papirkurven i Glaukopis på dine computere, hvorfra de kan hentes tilbage.
home-delete-many-shared = Dokumenterne flyttes til papirkurven i Glaukopis, hvorfra de kan hentes tilbage. Dem, du deler, bliver på serveren og hos de andre.
home-delete-many-confirm = Slet dokumenterne

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Del…

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Importer et tankekort…
home-mindmap-open-title = Importer et tankekort
home-mindmap-filter = Tankekort (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = Tankekortet kunne ikke importeres
home-menu-save-mindmap = Eksporter som tankekort…
home-mindmap-save-title = Eksporter dokumentet som tankekort
home-mindmap-filter-freeplane = Freeplane og FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = »{ $name }« blev eksporteret som tankekort
home-mindmap-save-failed = Dokumentet kunne ikke eksporteres som tankekort
home-mindmap-not-a-map = »{ $name }« er ikke et tankekort fra Freeplane, FreeMind eller XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = Noget af det, tankekortet rummer, har ingen plads i et dokument og blev udeladt:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = Noget af det, dokumentet rummer, har ingen plads i et tankekort og blev udeladt:
home-mindmap-left-out-images = { $count ->
    [one] Ét billede
   *[other] { $count } billeder
}
home-mindmap-left-out-pictures = { $count ->
    [one] Ét billede i en tekst; dets billedtekst blev beholdt
   *[other] { $count } billeder i tekster; deres billedtekster blev beholdt
}
home-mindmap-left-out-clouds = { $count ->
    [one] Én sky
   *[other] { $count } skyer
}
home-mindmap-left-out-summaries = { $count ->
    [one] Én opsummering
   *[other] { $count } opsummeringer
}
home-mindmap-left-out-boundaries = { $count ->
    [one] Én afgrænsning
   *[other] { $count } afgrænsninger
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] Ét link til en webside eller en fil
   *[other] { $count } links til websider eller filer
}
home-mindmap-left-out-icons = { $count ->
    [one] Ét ikon eller én markør, som Glaukopis ikke kender
   *[other] { $count } ikoner eller markører, som Glaukopis ikke kender
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] Én attribut ud over Kind, Time og Left out
   *[other] { $count } attributter ud over Kind, Time og Left out
}
home-mindmap-left-out-labels = { $count ->
    [one] Én etiket efter den første, som blev delen
   *[other] { $count } etiketter efter den første, som blev delen
}
home-mindmap-left-out-times = { $count ->
    [one] Ét tidspunkt, der ikke kunne læses
   *[other] { $count } tidspunkter, der ikke kunne læses
}
home-mindmap-left-out-associations = { $count ->
    [one] Én association til et emne, der ikke er der
   *[other] { $count } associationer til emner, der ikke er der
}
home-mindmap-left-out-references = { $count ->
    [one] Én krydshenvisning til et billede, en tabel eller en del, som intet har at pege på der
   *[other] { $count } krydshenvisninger til billeder, tabeller eller dele, som intet har at pege på der
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Favoritter
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Sortér
home-sort-name = Efter navn
home-sort-changed = Efter dato ændret
home-sort-a-z = A til Å
home-sort-z-a = Å til A
home-sort-newest = Nyeste først
home-sort-oldest = Ældste først
home-favourite-add = Føj til favoritter
home-favourite-remove = Fjern fra favoritter

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = Nyt vindue
home-open-window = Åbn i nyt vindue

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = Flyt »{ $name }« ind i »{ $into }«?
home-into-message = Det bliver et element der, med alt, hvad der står under det, og er ikke længere et dokument for sig. Dokumentet lægges i papirkurven, hvorfra det kan hentes tilbage.
home-into-confirm = Flyt
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = »{ $name }« kan ikke flyttes ind i et andet dokument
home-into-shared-message = Det er delt, og andre skriver i det. Hold Ctrl nede, mens du trækker, for at kopiere det.
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = »{ $name }« blev flyttet ind i »{ $into }«
home-copied-into = »{ $name }« blev kopieret ind i »{ $into }«
home-moved-many-into = { $count } elementer blev flyttet ind i »{ $into }«
home-copied-many-into = { $count } elementer blev kopieret ind i »{ $into }«

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = Indbakke
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = Modtag her
# On the row of the folder that receives.
home-receives = Modtager
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = »{ $name }« er nu et dokument i { $folder }
home-documents-of = { $count } dokumenter blev lavet i { $folder }
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = Tilføj filer…
# The title of the system's dialog in which the files are chosen.
home-add-files-title = Tilføj filer
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = Importer notater…
