# The documents: the list of them, and what is done with them.

home-join = Bli med i et delt dokument
home-from-document = Importer et dokument …
home-new = Nytt dokument

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Mer
home-search = Finn et dokument
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Søk i
home-search-last = Søk i det siste dokumentet
home-search-none = Ingen dokumenter har det navnet.
home-list-none = Det er ingen dokumenter.

## Folders of documents

home-new-folder = Ny mappe
home-folder-rename-title = Gi mappen nytt navn
home-folder-name-placeholder = Mappenavn
home-folder-name-missing = Gi mappen et navn.
home-menu-move = Flytt til mappe
home-menu-out = Ut av mappene
home-folder-open-at-start = Brettet ut ved start
home-folder-delete-title = Slette mappen «{ $name }»?
home-folder-delete-message = Mappene og dokumentene i den beholdes: de flyttes opp dit mappen var.
home-folder-delete-confirm = Slett mappen
home-folder-failed = Det gikk ikke å gjøre dette med mappen
home-moved-to = «{ $name }» ble flyttet til { $folder }
home-moved-out = «{ $name }» ligger ikke i noen mappe nå
home-move-failed = Dokumentet kunne ikke flyttes

## The pane at the left, which shows one of three lists

home-lists = Dokumenter, referanser og filer
home-list-documents = Dokumenter
home-list-references = Referanser
home-list-files = Filer
home-pane = Dokumentlisten
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = Listen
home-pane-between = Mellom listen og visningen
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Det er åpent nå
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Åpne ved siden av
home-enter-beside = Gå inn ved siden av
home-enter = Gå inn
home-open = Åpne
home-close = Lukk
home-new-menu = Nytt dokument, ny mappe, eller bli med i eller åpne et
home-start-recent = Sist åpnet
home-fold = Brett sammen
home-unfold = Brett ut
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = Det kunne ikke leses
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Ingenting i det ennå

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

home-map-menu = Et dokument av alle dokumentene …
home-map-title = Et dokument av alle dokumentene
home-map-about = Et nytt dokument: mappene som elementer, og under hver mappe dokumentene i den.
home-map-name-default = Dokumenter
home-map-what = Hva dokumentet rommer
home-map-names = Bare navnene
home-map-names-hint = Ett element for hvert dokument, med beskrivelsen som tekst.
home-map-everything = Med alt de rommer
home-map-everything-hint = Under hvert dokument alle elementene i det, med navn og tekster.
home-map-note = Kildehenvisningene beholder referansene sine. En kryssreferanse til et bilde, en tabell eller en del viser ikke til noe i det nye dokumentet, og kommentarene følger ikke med.
home-map-reading = Leser «{ $name }» …
home-map-working = Lager dokumentet …
home-map-make = Lag dokumentet
home-map-failed = Dokumentet kunne ikke lages

## When there are none yet

home-welcome = Velkommen til Glaukopis
home-welcome-text = Et idéorientert skriveprogram
home-begin = Begynn på et dokument

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Flere valg for { $name }
home-deleted-projects = { $count ->
    [one] { $count } slettet dokument
   *[other] { $count } slettede dokumenter
}

## The menu of a document

home-menu-rename = Gi nytt navn …
home-menu-duplicate = Dupliser …
home-menu-history = Tidligere versjoner …
home-menu-save-file = Eksporter som fil …
home-menu-save-org = Eksporter som Org …

## Naming a document

home-rename-title = Gi dokumentet nytt navn
home-duplicate-title = Dupliser dokumentet
home-name = Navn
home-name-placeholder = Navn
home-name-missing = Gi dokumentet et navn.
home-create = Opprett
home-duplicate = Dupliser
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, kopi
home-failed = Det gikk ikke.

## Deleting a document

home-delete-title = Slette «{ $name }»?
home-delete-message = Dokumentet flyttes til papirkurven i Glaukopis, og kan hentes tilbake derfra. Referansene dine blir ikke rørt.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = Dokumentet flyttes til papirkurven i Glaukopis på datamaskinene dine, og kan hentes tilbake derfra.
home-delete-owner = Dokumentet flyttes til papirkurven i Glaukopis, og kan hentes tilbake derfra. Det blir liggende på serveren og hos dem du deler det med; vil du ta det av serveren, åpner du det og slutter å dele det først.
home-delete-member = Dokumentet flyttes til papirkurven i Glaukopis, og kan hentes tilbake derfra. De andre beholder sitt.
home-delete-confirm = Slett dokumentet
home-deleted = «{ $name }» ble flyttet til papirkurven
home-delete-failed = Dokumentet kunne ikke slettes

## The trash

home-trash-title = Slettede dokumenter
home-trash-none = Det er ingen.
home-deleted-ago = Slettet { $ago }
home-restore = Hent tilbake
home-restored = «{ $name }» er tilbake blant dokumentene
home-restore-failed = Dokumentet kunne ikke hentes tilbake
home-purge = Fjern for godt
home-purge-title = Fjerne «{ $name }» for godt?
home-purge-message = Det dokumentet rommer, kan ikke hentes tilbake etter dette. Referansene dine blir ikke rørt.
home-purge-failed = Dokumentet kunne ikke fjernes

## Earlier versions of a document

home-history-title = Tidligere versjoner
home-history-about = Av «{ $name }». En versjon åpnes som et eget dokument; dette forblir som det er.
home-history-none = Ingen er tatt vare på ennå. En versjon tas vare på nå og da mens du arbeider: tett for det som er nytt, glissere for det som er eldre.
home-history-open = Åpne en kopi
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, per { $day }
home-history-unread = De tidligere versjonene kunne ikke leses
home-history-open-failed = Den versjonen kunne ikke åpnes

## A document as one file

home-file-open = Importer en Glaukopis-fil …
home-file-open-title = Importer en Glaukopis-fil
# The kind of file, in the dialog that asks for one.
home-file-filter = Glaukopis-dokument
home-file-save-title = Eksporter dokumentet som en fil
home-file-saved = «{ $name }» ble eksportert som en fil
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Eksporter «{ $name }»
home-whence = Ta med kilder og metadata
home-whence-export = Eksporter
home-file-save-failed = Dokumentet kunne ikke eksporteres som en fil
home-file-open-failed = Dokumentfilen kunne ikke importeres
home-file-opened = «{ $name }» ble laget av filen
home-file-opened-added = «{ $name }» ble laget av filen. { $count ->
    [one] Ett verk ble
   *[other] { $count } verk ble
} lagt til blant referansene dine.
home-file-problems = { $count ->
    [one] Ett verk kunne ikke tas inn blant referansene dine. Kildehenvisningene til det er slik de var i filen.
   *[other] { $count } verk kunne ikke tas inn blant referansene dine. Kildehenvisningene til dem er slik de var i filen.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Siterte verk
home-file-references-about = Før «{ $name }» lages: disse verkene er blant referansene dine, men ikke slik de er i filen.
home-file-in-file = I filen
home-file-same-id = Avviker fra referansen din
home-file-merged = Blant referansene dine, slått sammen med denne
home-file-what-to-do = Handling
home-file-keep-library = Behold din
home-file-take-file = Ta den fra filen
home-file-keep-both = Behold begge
home-file-cite-library = Henvis til din
home-file-add-another = Legg til den fra filen som et annet verk
home-file-same = { $count ->
    [one] Ett verk er blant referansene dine slik det er i filen.
   *[other] { $count } verk er blant referansene dine slik de er i filen.
}
home-file-added = { $count ->
    [one] Ett verk er ikke blant referansene dine, og legges til.
   *[other] { $count } verk er ikke blant referansene dine, og legges til.
}
home-file-make = Lag dokumentet

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Importer en Org-fil …
home-org-open-title = Importer en Org-fil
# The kind of file, in the dialog that asks for one.
home-org-filter = Org-fil
home-org-open-failed = Org-filen kunne ikke importeres
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
    [one] Det har én løs kildehenvisning.
   *[other] Det har { $count } løse kildehenvisninger.
}
home-org-save-title = Velg mappen dokumentet skal eksporteres som Org i
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = Erstatte { $files }?
home-org-replace-message = Mappen har dette fra før, og det går tapt.
home-org-replace = Erstatt
home-org-saved = «{ $name }» ble eksportert som Org
home-org-save-failed = Dokumentet kunne ikke eksporteres som Org

## Changes of the home undone and done again
home-redo = Gjør om
# What was undone, as the message of the change said it.
home-undone = Angret: { $what }
home-undo-failed = Det kunne ikke angres

## What a change of the home says, with a way back
home-renamed = «{ $old }» heter nå «{ $name }»
home-project-made = «{ $name }» ble laget
home-folder-made = Mappen «{ $name }» ble laget
home-moved-many-to = { $count ->
    [one] { $count } ting ble flyttet til { $folder }
   *[other] { $count } ting ble flyttet til { $folder }
}
home-moved-many-out = { $count ->
    [one] { $count } ting ligger ikke i noen mappe nå
   *[other] { $count } ting ligger ikke i noen mappe nå
}
home-folder-deleted = Mappen «{ $name }» ble slettet; det som lå i den, ble flyttet opp
home-deleted-many = { $count ->
    [one] { $count } ting ble slettet
   *[other] { $count } ting ble slettet
}
home-not-in-trash = Dokumentet ligger ikke lenger i papirkurven.
home-folders-delete-title = { $count ->
    [one] Slette { $count } mappe?
   *[other] Slette { $count } mapper?
}
home-folders-delete-message = Mappene og dokumentene i dem beholdes: de flyttes opp dit mappene var.
home-folders-delete-confirm = Slett mappene
home-delete-many-title = { $count ->
    [one] Slette { $count } dokument?
   *[other] Slette { $count } dokumenter?
}
home-delete-many-message = Dokumentene flyttes til papirkurven i Glaukopis, og kan hentes tilbake derfra. Referansene dine blir ikke rørt.
home-delete-many-message-phone = Dokumentene flyttes til papirkurven i Glaukopis på datamaskinene dine, og kan hentes tilbake derfra.
home-delete-many-shared = Dokumentene flyttes til papirkurven i Glaukopis, og kan hentes tilbake derfra. De du deler, blir liggende på serveren og hos de andre.
home-delete-many-confirm = Slett dokumentene

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Del …

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Importer et tankekart …
home-mindmap-open-title = Importer et tankekart
home-mindmap-filter = Tankekart (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = Tankekartet kunne ikke importeres
home-menu-save-mindmap = Eksporter som tankekart …
home-mindmap-save-title = Eksporter dokumentet som tankekart
home-mindmap-filter-freeplane = Freeplane og FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = «{ $name }» ble eksportert som tankekart
home-mindmap-save-failed = Dokumentet kunne ikke eksporteres som tankekart
home-mindmap-not-a-map = «{ $name }» er ikke et tankekart fra Freeplane, FreeMind eller XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = Noe av det tankekartet inneholder, har ingen plass i et dokument, og ble utelatt:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = Noe av det dokumentet inneholder, har ingen plass i et tankekart, og ble utelatt:
home-mindmap-left-out-images = { $count ->
    [one] Ett bilde
   *[other] { $count } bilder
}
home-mindmap-left-out-pictures = { $count ->
    [one] Ett bilde i en tekst; bildeteksten ble beholdt
   *[other] { $count } bilder i tekster; bildetekstene ble beholdt
}
home-mindmap-left-out-clouds = { $count ->
    [one] Én sky
   *[other] { $count } skyer
}
home-mindmap-left-out-summaries = { $count ->
    [one] Ett sammendrag
   *[other] { $count } sammendrag
}
home-mindmap-left-out-boundaries = { $count ->
    [one] Én avgrensning
   *[other] { $count } avgrensninger
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] Én lenke til en nettside eller en fil
   *[other] { $count } lenker til nettsider eller filer
}
home-mindmap-left-out-icons = { $count ->
    [one] Ett ikon eller merke som Glaukopis ikke kjenner
   *[other] { $count } ikoner eller merker som Glaukopis ikke kjenner
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] Ett attributt utenom Kind, Time og Left out
   *[other] { $count } attributter utenom Kind, Time og Left out
}
home-mindmap-left-out-labels = { $count ->
    [one] Én etikett etter den første, som ble delen
   *[other] { $count } etiketter etter den første, som ble delen
}
home-mindmap-left-out-times = { $count ->
    [one] Ett tidspunkt som ikke kunne leses
   *[other] { $count } tidspunkter som ikke kunne leses
}
home-mindmap-left-out-associations = { $count ->
    [one] Én assosiasjon til et emne som ikke er der
   *[other] { $count } assosiasjoner til emner som ikke er der
}
home-mindmap-left-out-references = { $count ->
    [one] Én kryssreferanse til et bilde, en tabell eller en del, som ikke har noe å vise til der
   *[other] { $count } kryssreferanser til bilder, tabeller eller deler, som ikke har noe å vise til der
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Favoritter
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Sorter
home-sort-name = Etter navn
home-sort-changed = Etter dato endret
home-sort-a-z = A til Å
home-sort-z-a = Å til A
home-sort-newest = Nyeste først
home-sort-oldest = Eldste først
home-favourite-add = Legg til i favoritter
home-favourite-remove = Fjern fra favoritter

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = Nytt vindu
home-open-window = Åpne i nytt vindu

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = Flytte «{ $name }» inn i «{ $into }»?
home-into-message = Det blir et element der, med alt som står under det, og er ikke lenger et eget dokument. Dokumentet flyttes til papirkurven og kan hentes tilbake derfra.
home-into-confirm = Flytt
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = «{ $name }» kan ikke flyttes inn i et annet dokument
home-into-shared-message = Det er delt, og andre skriver i det. Hold Ctrl mens du drar for å kopiere det.
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = «{ $name }» ble flyttet inn i «{ $into }»
home-copied-into = «{ $name }» ble kopiert inn i «{ $into }»
home-moved-many-into = { $count } elementer ble flyttet inn i «{ $into }»
home-copied-many-into = { $count } elementer ble kopiert inn i «{ $into }»

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = Innboks
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = Motta her
# On the row of the folder that receives.
home-receives = Mottar
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = «{ $name }» er et dokument i { $folder } nå
home-documents-of = { $count } dokumenter ble laget i { $folder }
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = Legg til filer …
# The title of the system's dialog in which the files are chosen.
home-add-files-title = Legg til filer
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = Importer notater …
