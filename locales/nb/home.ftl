# Dokumentene: listen over dem, og det som gjøres med dem.

home-join = Bli med i et delt dokument
home-from-document = Importer et dokument …
home-new = Nytt dokument

## Sidens tre former: de sist brukte dokumentene som kort, alle som en liste, alle som et kart rundt uglen

home-page-menu = Mer
home-search = Finn et dokument
home-search-what = Søk i
home-search-last = Søk i det siste dokumentet
home-search-none = Ingen dokumenter har det navnet.
home-list-none = Det er ingen dokumenter.

## Mapper med dokumenter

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
home-folder-failed = Det kunne ikke gjøres med mappen
home-moved-to = «{ $name }» ble flyttet til { $folder }
home-moved-out = «{ $name }» ligger ikke i noen mappe nå
home-move-failed = Dokumentet kunne ikke flyttes

## Ruten til venstre, som viser én av tre lister

home-lists = Dokumenter, referanser og filer
home-list-documents = Dokumenter
home-list-references = Referanser
home-list-files = Filer
home-pane = Dokumentlisten
home-pane-toggle = Listen
home-pane-between = Mellom listen og visningen
home-open-now = Det er åpent nå
home-open-beside = Åpne ved siden av
home-enter-beside = Gå inn ved siden av
home-enter = Gå inn
home-open = Åpne
home-close = Lukk
home-new-menu = Nytt dokument, ny mappe, eller bli med i eller åpne et
home-start-recent = Sist åpnet
home-fold = Brett sammen
home-unfold = Brett ut
home-tree-unreadable = Det kunne ikke leses
home-tree-empty = Ingenting i det ennå

## Uglekartet: dokumentene tegnet rundt uglen, mappene som enkle merkelapper

# Selve kartet, som en liste lest høyt.
# Hjørnet på et kort som åpner dokumentet, og på en mappe som viser den midt i kartet.
# Hjørnet på mappen i midten: opp til det som rommer den.
# Menyene i kartet og på en mappe i det: noe nytt laget her, med navnet skrevet på stedet.
home-owl-new-project = Nytt dokument her
home-owl-new-folder = Ny mappe her
# Linjen over kartet, ved en mappe: det som rommer den.

## Et kart over dokumentene

home-map-menu = Et dokument av alle dokumentene …
home-map-title = Et dokument av alle dokumentene
home-map-about = Et nytt dokument: mappene som elementer, og under hver mappe dokumentene i den.
home-map-name-default = Dokumenter
home-map-what = Hva kartet rommer
home-map-names = Bare navnene
home-map-names-hint = Ett element for hvert dokument, med beskrivelsen som tekst.
home-map-everything = Med alt de rommer
home-map-everything-hint = Under hvert dokument alle elementene i det, med navn og tekster.
home-map-note = Siteringene beholder referansene sine. En kryssreferanse til et bilde, en tabell eller en del peker på ingenting i det nye dokumentet, og kommentarene blir igjen.
home-map-reading = Leser «{ $name }» …
home-map-working = Lager kartet …
home-map-make = Lag kartet
home-map-failed = Kartet over dokumentene kunne ikke lages

## Når det ikke er noen ennå

home-welcome = Velkommen til Glaukopis
home-welcome-text = Et idéorientert skriveprogram
home-begin = Begynn på et dokument

## Et dokument i listen

home-more-for = Flere valg for { $name }
home-deleted-projects = { $count ->
    [one] { $count } slettet dokument
   *[other] { $count } slettede dokumenter
}

## Menyen til et dokument

home-menu-rename = Gi nytt navn …
home-menu-duplicate = Dupliser …
home-menu-history = Tidligere versjoner …
home-menu-save-file = Eksporter som fil …
home-menu-save-org = Eksporter som Org …

## Å gi et dokument navn

home-rename-title = Gi dokumentet nytt navn
home-duplicate-title = Dupliser dokumentet
home-name = Navn
home-name-placeholder = Navn
home-name-missing = Gi dokumentet et navn.
home-create = Opprett
home-duplicate = Dupliser
home-copy-name = { $name }, kopi
home-failed = Det gikk ikke.

## Å slette et dokument

home-delete-title = Slette «{ $name }»?
home-delete-message = Dokumentet flyttes til papirkurven i Glaukopis, og kan hentes tilbake derfra. Referansene dine blir ikke rørt.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = Dokumentet flyttes til papirkurven i Glaukopis på datamaskinene dine, og kan hentes tilbake derfra.
home-delete-owner = Dokumentet flyttes til papirkurven i Glaukopis, og kan hentes tilbake derfra. Det blir liggende på serveren og hos dem du deler det med; vil du ta det av serveren, åpner du det og slutter å dele det først.
home-delete-member = Dokumentet flyttes til papirkurven i Glaukopis, og kan hentes tilbake derfra. De andre beholder sitt.
home-delete-confirm = Slett dokumentet
home-deleted = «{ $name }» ble flyttet til papirkurven
home-delete-failed = Dokumentet kunne ikke slettes

## Papirkurven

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

## Tidligere versjoner av et dokument

home-history-title = Tidligere versjoner
home-history-about = Av «{ $name }». En versjon åpnes som et eget dokument; dette forblir som det er.
home-history-none = Ingen er tatt vare på ennå. En versjon tas vare på nå og da mens du arbeider: tett for det som er nytt, glissere for det som er eldre.
home-history-open = Åpne en kopi
home-history-copy-name = { $name }, per { $day }
home-history-unread = De tidligere versjonene kunne ikke leses
home-history-open-failed = Den versjonen kunne ikke åpnes

## Et dokument som én fil

home-file-open = Importer en Glaukopis-fil …
home-file-open-title = Importer en Glaukopis-fil
home-file-filter = Glaukopis-dokument
home-file-save-title = Eksporter dokumentet som en fil
home-file-saved = «{ $name }» ble eksportert som en fil
# Asked before a project is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Eksporter «{ $name }»
home-whence = Ta med kilder og metadata
home-whence-export = Eksporter
home-file-save-failed = Dokumentet kunne ikke eksporteres som en fil
home-file-open-failed = Dokumentfilen kunne ikke importeres
home-file-opened = «{ $name }» ble laget av filen
home-file-opened-added = «{ $name }» ble laget av filen. { $count ->
    [one] Ett verk ble
   *[other] { $count } verk ble
} lagt til i biblioteket ditt.
home-file-problems = { $count ->
    [one] Ett verk kunne ikke tas inn i biblioteket ditt. Det blir sitert slik det var i filen.
   *[other] { $count } verk kunne ikke tas inn i biblioteket ditt. De blir sitert slik de var i filen.
}
home-file-references-title = Siterte verk
home-file-references-about = Før «{ $name }» lages: disse verkene finnes i biblioteket ditt, men ikke slik de er i filen.
home-file-in-file = I filen
home-file-same-id = Avviker fra biblioteket ditt
home-file-merged = I biblioteket ditt, slått sammen med denne
home-file-what-to-do = Handling
home-file-keep-library = Behold bibliotekets
home-file-take-file = Ta filens inn i biblioteket
home-file-keep-both = Behold begge
home-file-cite-library = Siter bibliotekets
home-file-add-another = Legg til filens som et annet verk
home-file-same = { $count ->
    [one] Ett verk er i biblioteket ditt slik det er i filen.
   *[other] { $count } verk er i biblioteket ditt slik de er i filen.
}
home-file-added = { $count ->
    [one] Ett verk er ikke i biblioteket ditt, og legges til.
   *[other] { $count } verk er ikke i biblioteket ditt, og legges til.
}
home-file-make = Lag dokumentet

## Et dokument som Org: den lesbare kopien i en mappe, og et nytt dokument laget av en Org-fil

home-org-open = Importer en Org-fil …
home-org-open-title = Importer en Org-fil
home-org-filter = Org-fil
home-org-open-failed = Org-filen kunne ikke importeres
home-org-save-title = Velg mappen dokumentet skal eksporteres som Org i
home-org-saved = «{ $name }» ble eksportert som Org
home-org-save-failed = Dokumentet kunne ikke eksporteres som Org

## Endringer på hjemmesiden angret og gjort om
home-redo = Gjør om
# Det som ble angret, slik meldingen om endringen sa det.
home-undone = Angret: { $what }
home-undo-failed = Det kunne ikke angres

## Det en endring på hjemmesiden sier, med en vei tilbake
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
# In the menu of all projects, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Del …

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as projects, and projects saved as them and as OPML (agent "mindmaps")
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
# Sies over linjene under, etter at et tankekart ble åpnet.
home-mindmap-left-out = Noe av det tankekartet har, har ingen plass i et dokument, og ble utelatt:
# Sies over linjene under, etter at et dokument ble lagret som tankekart.
home-mindmap-left-out-saving = Noe av det dokumentet har, har ingen plass i et tankekart, og ble utelatt:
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
# «Kind», «Time» og «Left out» er navnene på attributtene Glaukopis leser og skriver, på alle språk.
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
    [one] Én henvisning til et bilde, en tabell eller en del, som ikke har noe å vise til der
   *[other] { $count } henvisninger til bilder, tabeller eller deler, som ikke har noe å vise til der
}

## Favourite projects (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Favoritter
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
