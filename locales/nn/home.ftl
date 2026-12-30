# The documents: the list of them, and what is done with them.

home-join = Bli med i eit delt dokument
home-from-document = Importer eit dokument …
home-new = Nytt dokument

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Meir
home-search = Finn eit dokument
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Søk i
home-search-last = Søk i det siste dokumentet
home-search-none = Ingen dokument har det namnet.
home-list-none = Det er ingen dokument.

## Folders of documents

home-new-folder = Ny mappe
home-folder-rename-title = Gi mappa nytt namn
home-folder-name-placeholder = Mappenamn
home-folder-name-missing = Gi mappa eit namn.
home-menu-move = Flytt til mappe
home-menu-out = Ut av mappene
home-folder-open-at-start = Bretta ut ved start
home-folder-delete-title = Slette mappa «{ $name }»?
home-folder-delete-message = Mappene og dokumenta i den blir tekne vare på: dei blir flytta opp dit mappa var.
home-folder-delete-confirm = Slett mappa
home-folder-failed = Det gjekk ikkje å gjere dette med mappa
home-moved-to = «{ $name }» vart flytta til { $folder }
home-moved-out = «{ $name }» ligg ikkje i noka mappe no
home-move-failed = Dokumentet kunne ikkje flyttast

## The pane at the left, which shows one of three lists

home-lists = Dokument, referansar og filer
home-list-documents = Dokument
home-list-references = Referansar
home-list-files = Filer
home-pane = Dokumentlista
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = Lista
home-pane-between = Mellom lista og visinga
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Det er ope no
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Opne ved sida av
home-enter-beside = Gå inn ved sida av
home-enter = Gå inn
home-open = Opne
home-close = Lukk
home-new-menu = Nytt dokument, ny mappe, eller bli med i eller opne eit
home-start-recent = Sist opna
home-fold = Brett saman
home-unfold = Brett ut
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = Det kunne ikkje lesast
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Ingenting i det enno

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = Nytt dokument her
home-owl-new-folder = Ny mappe her

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Eit dokument av alle dokumenta …
home-map-title = Eit dokument av alle dokumenta
home-map-about = Eit nytt dokument: mappene som element, og under kvar mappe dokumenta i den.
home-map-name-default = Dokument
home-map-what = Kva dokumentet rommar
home-map-names = Berre namna
home-map-names-hint = Eitt element for kvart dokument, med skildringa som tekst.
home-map-everything = Med alt dei rommar
home-map-everything-hint = Under kvart dokument alle elementa i det, med namn og tekstar.
home-map-note = Kjeldetilvisingane held på referansane sine. Ein kryssreferanse til eit bilete, ein tabell eller ein del viser ikkje til noko i det nye dokumentet, og kommentarane følgjer ikkje med.
home-map-reading = Les «{ $name }» …
home-map-working = Lagar dokumentet …
home-map-make = Lag dokumentet
home-map-failed = Dokumentet kunne ikkje lagast

## When there are none yet

home-welcome = Velkomen til Glaukopis
home-welcome-text = Eit idéorientert skriveprogram
home-begin = Byrj på eit dokument

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Fleire val for { $name }
home-deleted-projects = { $count ->
    [one] { $count } sletta dokument
   *[other] { $count } sletta dokument
}

## The menu of a document

home-menu-rename = Gi nytt namn …
home-menu-duplicate = Dupliser …
home-menu-history = Tidlegare versjonar …
home-menu-save-file = Eksporter som fil …
home-menu-save-org = Eksporter som Org …

## Naming a document

home-rename-title = Gi dokumentet nytt namn
home-duplicate-title = Dupliser dokumentet
home-name = Namn
home-name-placeholder = Namn
home-name-missing = Gi dokumentet eit namn.
home-create = Opprett
home-duplicate = Dupliser
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, kopi
home-failed = Det gjekk ikkje.

## Deleting a document

home-delete-title = Slette «{ $name }»?
home-delete-message = Dokumentet blir flytta til papirkorga i Glaukopis, og kan hentast tilbake derifrå. Referansane dine blir ikkje rørte.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = Dokumentet blir flytta til papirkorga i Glaukopis på datamaskinene dine, og kan hentast tilbake derifrå.
home-delete-owner = Dokumentet blir flytta til papirkorga i Glaukopis, og kan hentast tilbake derifrå. Det blir liggjande på tenaren og hos dei du deler det med; vil du ta det av tenaren, opnar du det og sluttar å dele det først.
home-delete-member = Dokumentet blir flytta til papirkorga i Glaukopis, og kan hentast tilbake derifrå. Dei andre held på sitt.
home-delete-confirm = Slett dokumentet
home-deleted = «{ $name }» vart flytta til papirkorga
home-delete-failed = Dokumentet kunne ikkje slettast

## The trash

home-trash-title = Sletta dokument
home-trash-none = Det er ingen.
home-deleted-ago = Sletta { $ago }
home-restore = Hent tilbake
home-restored = «{ $name }» er tilbake blant dokumenta
home-restore-failed = Dokumentet kunne ikkje hentast tilbake
home-purge = Fjern for godt
home-purge-title = Fjerne «{ $name }» for godt?
home-purge-message = Det dokumentet rommar, kan ikkje hentast tilbake etter dette. Referansane dine blir ikkje rørte.
home-purge-failed = Dokumentet kunne ikkje fjernast

## Earlier versions of a document

home-history-title = Tidlegare versjonar
home-history-about = Av «{ $name }». Ein versjon blir opna som eit eige dokument; dette blir verande som det er.
home-history-none = Ingen er tekne vare på enno. Ein versjon blir teken vare på no og då medan du arbeider: tett for det som er nytt, glisnare for det som er eldre.
home-history-open = Opne ein kopi
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, per { $day }
home-history-unread = Dei tidlegare versjonane kunne ikkje lesast
home-history-open-failed = Den versjonen kunne ikkje opnast

## A document as one file

home-file-open = Importer ei Glaukopis-fil …
home-file-open-title = Importer ei Glaukopis-fil
# The kind of file, in the dialog that asks for one.
home-file-filter = Glaukopis-dokument
home-file-save-title = Eksporter dokumentet som ei fil
home-file-saved = «{ $name }» vart eksportert som ei fil
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Eksporter «{ $name }»
home-whence = Ta med kjelder og metadata
home-whence-export = Eksporter
home-file-save-failed = Dokumentet kunne ikkje eksporterast som ei fil
home-file-open-failed = Dokumentfila kunne ikkje importerast
home-file-opened = «{ $name }» vart laga av fila
home-file-opened-added = «{ $name }» vart laga av fila. { $count ->
    [one] Eitt verk vart lagt
   *[other] { $count } verk vart lagde
} til blant referansane dine.
home-file-problems = { $count ->
    [one] Eitt verk kunne ikkje takast inn blant referansane dine. Kjeldetilvisingane til det er slik dei var i fila.
   *[other] { $count } verk kunne ikkje takast inn blant referansane dine. Kjeldetilvisingane til dei er slik dei var i fila.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Siterte verk
home-file-references-about = Før «{ $name }» blir laga: desse verka er blant referansane dine, men ikkje slik dei er i fila.
home-file-in-file = I fila
home-file-same-id = Skil seg frå referansen din
home-file-merged = Blant referansane dine, slått saman med denne
home-file-what-to-do = Handling
home-file-keep-library = Hald på din
home-file-take-file = Ta den frå fila
home-file-keep-both = Hald på begge
home-file-cite-library = Vis til din
home-file-add-another = Legg til den frå fila som eit anna verk
home-file-same = { $count ->
    [one] Eitt verk er blant referansane dine slik det er i fila.
   *[other] { $count } verk er blant referansane dine slik dei er i fila.
}
home-file-added = { $count ->
    [one] Eitt verk er ikkje blant referansane dine, og blir lagt til.
   *[other] { $count } verk er ikkje blant referansane dine, og blir lagde til.
}
home-file-make = Lag dokumentet

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Importer ei Org-fil …
home-org-open-title = Importer ei Org-fil
# The kind of file, in the dialog that asks for one.
home-org-filter = Org-fil
home-org-open-failed = Org-fila kunne ikkje importerast
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
    [one] Det har éi laus kjeldetilvising.
   *[other] Det har { $count } lause kjeldetilvisingar.
}
home-org-save-title = Vel mappa dokumentet skal eksporterast som Org i
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = Byte ut { $files }?
home-org-replace-message = Mappa har dette frå før, og det går tapt.
home-org-replace = Byt ut
home-org-saved = «{ $name }» vart eksportert som Org
home-org-save-failed = Dokumentet kunne ikkje eksporterast som Org

## Changes of the home undone and done again
home-redo = Gjer om
# What was undone, as the message of the change said it.
home-undone = Angra: { $what }
home-undo-failed = Det kunne ikkje angrast

## What a change of the home says, with a way back
home-renamed = «{ $old }» heiter no «{ $name }»
home-project-made = «{ $name }» vart laga
home-folder-made = Mappa «{ $name }» vart laga
home-moved-many-to = { $count ->
    [one] { $count } ting vart flytta til { $folder }
   *[other] { $count } ting vart flytta til { $folder }
}
home-moved-many-out = { $count ->
    [one] { $count } ting ligg ikkje i noka mappe no
   *[other] { $count } ting ligg ikkje i noka mappe no
}
home-folder-deleted = Mappa «{ $name }» vart sletta; det som låg i den, vart flytta opp
home-deleted-many = { $count ->
    [one] { $count } ting vart sletta
   *[other] { $count } ting vart sletta
}
home-not-in-trash = Dokumentet ligg ikkje lenger i papirkorga.
home-folders-delete-title = { $count ->
    [one] Slette { $count } mappe?
   *[other] Slette { $count } mapper?
}
home-folders-delete-message = Mappene og dokumenta i dei blir tekne vare på: dei blir flytta opp dit mappene var.
home-folders-delete-confirm = Slett mappene
home-delete-many-title = { $count ->
    [one] Slette { $count } dokument?
   *[other] Slette { $count } dokument?
}
home-delete-many-message = Dokumenta blir flytta til papirkorga i Glaukopis, og kan hentast tilbake derifrå. Referansane dine blir ikkje rørte.
home-delete-many-message-phone = Dokumenta blir flytta til papirkorga i Glaukopis på datamaskinene dine, og kan hentast tilbake derifrå.
home-delete-many-shared = Dokumenta blir flytta til papirkorga i Glaukopis, og kan hentast tilbake derifrå. Dei du deler, blir liggjande på tenaren og hos dei andre.
home-delete-many-confirm = Slett dokumenta

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Del …

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Importer eit tankekart …
home-mindmap-open-title = Importer eit tankekart
home-mindmap-filter = Tankekart (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = Tankekartet kunne ikkje importerast
home-menu-save-mindmap = Eksporter som tankekart …
home-mindmap-save-title = Eksporter dokumentet som tankekart
home-mindmap-filter-freeplane = Freeplane og FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = «{ $name }» vart eksportert som tankekart
home-mindmap-save-failed = Dokumentet kunne ikkje eksporterast som tankekart
home-mindmap-not-a-map = «{ $name }» er ikkje eit tankekart frå Freeplane, FreeMind eller XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = Noko av det tankekartet inneheld, har ingen plass i eit dokument, og vart utelate:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = Noko av det dokumentet inneheld, har ingen plass i eit tankekart, og vart utelate:
home-mindmap-left-out-images = { $count ->
    [one] Eitt bilete
   *[other] { $count } bilete
}
home-mindmap-left-out-pictures = { $count ->
    [one] Eitt bilete i ein tekst; biletteksten vart teken vare på
   *[other] { $count } bilete i tekstar; bilettekstane vart tekne vare på
}
home-mindmap-left-out-clouds = { $count ->
    [one] Éi sky
   *[other] { $count } skyer
}
home-mindmap-left-out-summaries = { $count ->
    [one] Eitt samandrag
   *[other] { $count } samandrag
}
home-mindmap-left-out-boundaries = { $count ->
    [one] Éi avgrensing
   *[other] { $count } avgrensingar
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] Éi lenkje til ei nettside eller ei fil
   *[other] { $count } lenkjer til nettsider eller filer
}
home-mindmap-left-out-icons = { $count ->
    [one] Eitt ikon eller merke som Glaukopis ikkje kjenner
   *[other] { $count } ikon eller merke som Glaukopis ikkje kjenner
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] Eitt attributt utanom Kind, Time og Left out
   *[other] { $count } attributt utanom Kind, Time og Left out
}
home-mindmap-left-out-labels = { $count ->
    [one] Éin etikett etter den første, som vart delen
   *[other] { $count } etikettar etter den første, som vart delen
}
home-mindmap-left-out-times = { $count ->
    [one] Eitt tidspunkt som ikkje kunne lesast
   *[other] { $count } tidspunkt som ikkje kunne lesast
}
home-mindmap-left-out-associations = { $count ->
    [one] Éin assosiasjon til eit emne som ikkje er der
   *[other] { $count } assosiasjonar til emne som ikkje er der
}
home-mindmap-left-out-references = { $count ->
    [one] Éin kryssreferanse til eit bilete, ein tabell eller ein del, som ikkje har noko å vise til der
   *[other] { $count } kryssreferansar til bilete, tabellar eller delar, som ikkje har noko å vise til der
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Favorittar
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Sorter
home-sort-name = Etter namn
home-sort-changed = Etter dato endra
home-sort-a-z = A til Å
home-sort-z-a = Å til A
home-sort-newest = Nyaste først
home-sort-oldest = Eldste først
home-favourite-add = Legg til i favorittar
home-favourite-remove = Fjern frå favorittar

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = Nytt vindauge
home-open-window = Opne i nytt vindauge

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = Flytte «{ $name }» inn i «{ $into }»?
home-into-message = Det blir eit element der, med alt som står under det, og er ikkje lenger eit eige dokument. Dokumentet blir flytta til papirkorga og kan hentast tilbake derifrå.
home-into-confirm = Flytt
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = «{ $name }» kan ikkje flyttast inn i eit anna dokument
home-into-shared-message = Det er delt, og andre skriv i det. Hald Ctrl medan du dreg for å kopiere det.
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = «{ $name }» vart flytta inn i «{ $into }»
home-copied-into = «{ $name }» vart kopiert inn i «{ $into }»
home-moved-many-into = { $count } element vart flytta inn i «{ $into }»
home-copied-many-into = { $count } element vart kopierte inn i «{ $into }»

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = Innboks
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = Ta imot her
# On the row of the folder that receives.
home-receives = Tek imot
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = «{ $name }» er eit dokument i { $folder } no
home-documents-of = { $count } dokument vart laga i { $folder }
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = Legg til filer …
# The title of the system's dialog in which the files are chosen.
home-add-files-title = Legg til filer
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = Importer notat …
