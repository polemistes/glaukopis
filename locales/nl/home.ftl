# The documents: the list of them, and what is done with them.

home-join = Deelnemen aan een gedeeld document
home-from-document = Een document importeren…
home-new = Nieuw document

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Meer
home-search = Een document zoeken
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Zoeken in
home-search-last = In het laatste document zoeken
home-search-none = Geen document heeft die naam.
home-list-none = Er zijn geen documenten.

## Folders of documents

home-new-folder = Nieuwe map
home-folder-rename-title = Map hernoemen
home-folder-name-placeholder = Naam van de map
home-folder-name-missing = Geef de map een naam.
home-menu-move = Naar map verplaatsen
home-menu-out = Uit de mappen
home-folder-open-at-start = Uitgevouwen bij het starten
home-folder-delete-title = De map ‘{ $name }’ wissen?
home-folder-delete-message = De mappen en documenten erin blijven bewaard: ze komen op de plaats van de map te staan.
home-folder-delete-confirm = Map wissen
home-folder-failed = Dat kon niet met de map
home-moved-to = ‘{ $name }’ is verplaatst naar { $folder }
home-moved-out = ‘{ $name }’ staat nu in geen enkele map
home-move-failed = Het document kon niet worden verplaatst

## The pane at the left, which shows one of three lists

home-lists = Documenten, referenties en bestanden
home-list-documents = Documenten
home-list-references = Referenties
home-list-files = Bestanden
home-pane = De lijst van documenten
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = De lijst
home-pane-between = Tussen de lijst en de weergave
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Het is nu geopend
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Ernaast openen
home-enter-beside = Ernaast binnengaan
home-enter = Binnengaan
home-open = Openen
home-close = Sluiten
home-new-menu = Nieuw document of nieuwe map, of deelnemen of openen
home-start-recent = Laatst geopend
home-fold = Invouwen
home-unfold = Uitvouwen
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = Het kon niet worden gelezen
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Er staat nog niets in

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = Nieuw document hier
home-owl-new-folder = Nieuwe map hier

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Een document van alle documenten…
home-map-title = Een document van alle documenten
home-map-about = Een nieuw document: de mappen als elementen, en onder elke map de documenten erin.
home-map-name-default = Documenten
home-map-what = Wat het document bevat
home-map-names = Alleen de namen
home-map-names-hint = Een element voor elk document, met zijn beschrijving als tekst.
home-map-everything = Met alles erin
home-map-everything-hint = Onder elk document al zijn elementen, met hun namen en teksten.
home-map-note = De verwijzingen houden hun referenties. Een kruisverwijzing naar een afbeelding, een tabel of een onderdeel wijst in het nieuwe document nergens naar, en opmerkingen blijven achter.
home-map-reading = ‘{ $name }’ wordt gelezen…
home-map-working = Het document wordt gemaakt…
home-map-make = Het document maken
home-map-failed = Het document kon niet worden gemaakt

## When there are none yet

home-welcome = Welkom bij Glaukopis
home-welcome-text = Een schrijfprogramma dat uitgaat van ideeën
home-begin = Een document beginnen

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Meer voor { $name }
home-deleted-projects = { $count ->
    [one] { $count } gewist document
   *[other] { $count } gewiste documenten
}

## The menu of a document

home-menu-rename = Hernoemen…
home-menu-duplicate = Dupliceren…
home-menu-history = Eerdere versies…
home-menu-save-file = Als bestand exporteren…
home-menu-save-org = Als Org exporteren…

## Naming a document

home-rename-title = Document hernoemen
home-duplicate-title = Document dupliceren
home-name = Naam
home-name-placeholder = Naam
home-name-missing = Geef het document een naam.
home-create = Aanmaken
home-duplicate = Dupliceren
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, kopie
home-failed = Dat is niet gelukt.

## Deleting a document

home-delete-title = ‘{ $name }’ wissen?
home-delete-message = Het document wordt naar de prullenbak van Glaukopis verplaatst, waaruit het kan worden teruggehaald. Je referenties blijven onaangeroerd.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = Het document wordt naar de prullenbak van Glaukopis op je computers verplaatst, waaruit het kan worden teruggehaald.
home-delete-owner = Het document wordt naar de prullenbak van Glaukopis verplaatst, waaruit het kan worden teruggehaald. Het blijft op de server en bij degenen met wie je het deelt; om het van de server te halen, open je het en stop je eerst met delen.
home-delete-member = Het document wordt naar de prullenbak van Glaukopis verplaatst, waaruit het kan worden teruggehaald. De anderen houden hun exemplaar.
home-delete-confirm = Document wissen
home-deleted = ‘{ $name }’ is naar de prullenbak verplaatst
home-delete-failed = Het document kon niet worden gewist

## The trash

home-trash-title = Gewiste documenten
home-trash-none = Er zijn er geen.
home-deleted-ago = Gewist { $ago }
home-restore = Terughalen
home-restored = ‘{ $name }’ staat weer tussen de documenten
home-restore-failed = Het document kon niet worden teruggehaald
home-purge = Voorgoed verwijderen
home-purge-title = ‘{ $name }’ voorgoed verwijderen?
home-purge-message = Wat het document bevat, kan hierna niet meer worden teruggehaald. Je referenties blijven onaangeroerd.
home-purge-failed = Het document kon niet worden verwijderd

## Earlier versions of a document

home-history-title = Eerdere versies
home-history-about = Van ‘{ $name }’. Een versie wordt geopend als een eigen document; dit document blijft zoals het is.
home-history-none = Er is er nog geen bewaard. Een versie wordt zo nu en dan bewaard terwijl je werkt: dicht op elkaar voor wat recent is, schaarser voor wat oud is.
home-history-open = Een kopie openen
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, per { $day }
home-history-unread = De eerdere versies konden niet worden gelezen
home-history-open-failed = Die versie kon niet worden geopend

## A document as one file

home-file-open = Een Glaukopis-bestand importeren…
home-file-open-title = Een Glaukopis-bestand importeren
# The kind of file, in the dialog that asks for one.
home-file-filter = Glaukopis-document
home-file-save-title = Het document als bestand exporteren
home-file-saved = ‘{ $name }’ is als bestand geëxporteerd
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = ‘{ $name }’ exporteren
home-whence = Met bronnen en metagegevens
home-whence-export = Exporteren
home-file-save-failed = Het document kon niet als bestand worden geëxporteerd
home-file-open-failed = Het documentbestand kon niet worden geïmporteerd
home-file-opened = ‘{ $name }’ is van het bestand gemaakt
home-file-opened-added = ‘{ $name }’ is van het bestand gemaakt. { $count ->
    [one] Er is één werk
   *[other] Er zijn { $count } werken
} aan je referenties toegevoegd.
home-file-problems = { $count ->
    [one] Eén werk kon niet in je referenties worden opgenomen. Het wordt geciteerd zoals het in het bestand stond.
   *[other] { $count } werken konden niet in je referenties worden opgenomen. Ze worden geciteerd zoals ze in het bestand stonden.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Geciteerde werken
home-file-references-about = Voordat ‘{ $name }’ wordt gemaakt: deze werken staan tussen je referenties, maar niet zoals ze in het bestand staan.
home-file-in-file = In het bestand
home-file-same-id = Verschilt van je referentie
home-file-merged = Tussen je referenties, met deze samengevoegd
home-file-what-to-do = Actie
home-file-keep-library = Het jouwe houden
home-file-take-file = Dat van het bestand nemen
home-file-keep-both = Beide houden
home-file-cite-library = Het jouwe citeren
home-file-add-another = Dat van het bestand als een ander werk toevoegen
home-file-same = { $count ->
    [one] Eén werk staat tussen je referenties zoals het in het bestand staat.
   *[other] { $count } werken staan tussen je referenties zoals ze in het bestand staan.
}
home-file-added = { $count ->
    [one] Eén werk staat niet tussen je referenties, en wordt eraan toegevoegd.
   *[other] { $count } werken staan niet tussen je referenties, en worden eraan toegevoegd.
}
home-file-make = Het document maken

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Een Org-bestand importeren…
home-org-open-title = Een Org-bestand importeren
# The kind of file, in the dialog that asks for one.
home-org-filter = Org-bestand
home-org-open-failed = Het Org-bestand kon niet worden geïmporteerd
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
    [one] Het heeft één losse verwijzing.
   *[other] Het heeft { $count } losse verwijzingen.
}
home-org-save-title = Kies de map waarin het document als Org wordt geëxporteerd
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = { $files } vervangen?
home-org-replace-message = De map bevat dit al, en het gaat verloren.
home-org-replace = Vervangen
home-org-saved = ‘{ $name }’ is als Org geëxporteerd
home-org-save-failed = Het document kon niet als Org worden geëxporteerd

## Changes of the home undone and done again
home-redo = Opnieuw
# What was undone, as the message of the change said it.
home-undone = Ongedaan gemaakt: { $what }
home-undo-failed = Dat kon niet ongedaan worden gemaakt

## What a change of the home says, with a way back
home-renamed = ‘{ $old }’ heet nu ‘{ $name }’
home-project-made = ‘{ $name }’ is gemaakt
home-folder-made = De map ‘{ $name }’ is gemaakt
home-moved-many-to = { $count ->
    [one] { $count } item is naar { $folder } verplaatst
   *[other] { $count } items zijn naar { $folder } verplaatst
}
home-moved-many-out = { $count ->
    [one] { $count } item staat nu in geen map
   *[other] { $count } items staan nu in geen map
}
home-folder-deleted = De map ‘{ $name }’ is gewist; wat erin stond, staat nu een niveau hoger
home-deleted-many = { $count ->
    [one] { $count } item is gewist
   *[other] { $count } items zijn gewist
}
home-not-in-trash = Het document is niet meer in de prullenbak.
home-folders-delete-title = { $count ->
    [one] { $count } map wissen?
   *[other] { $count } mappen wissen?
}
home-folders-delete-message = De mappen en documenten erin blijven bewaard: ze komen op de plaats van de mappen te staan.
home-folders-delete-confirm = Mappen wissen
home-delete-many-title = { $count ->
    [one] { $count } document wissen?
   *[other] { $count } documenten wissen?
}
home-delete-many-message = De documenten worden naar de prullenbak van Glaukopis verplaatst, waaruit ze kunnen worden teruggehaald. Je referenties blijven onaangeroerd.
home-delete-many-message-phone = De documenten worden naar de prullenbak van Glaukopis op je computers verplaatst, waaruit ze kunnen worden teruggehaald.
home-delete-many-shared = De documenten worden naar de prullenbak van Glaukopis verplaatst, waaruit ze kunnen worden teruggehaald. De documenten die je deelt, blijven op de server en bij de anderen.
home-delete-many-confirm = Documenten wissen

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Delen…

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Een mindmap importeren…
home-mindmap-open-title = Een mindmap importeren
home-mindmap-filter = Mindmap (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = De mindmap kon niet worden geïmporteerd
home-menu-save-mindmap = Als mindmap exporteren…
home-mindmap-save-title = Het document als mindmap exporteren
home-mindmap-filter-freeplane = Freeplane en FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = ‘{ $name }’ is als mindmap geëxporteerd
home-mindmap-save-failed = Het document kon niet als mindmap worden geëxporteerd
home-mindmap-not-a-map = ‘{ $name }’ is geen mindmap van Freeplane, FreeMind of XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = Voor een deel van wat de mindmap bevat, is in een document geen plaats; dit is weggelaten:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = Voor een deel van wat het document bevat, is in een mindmap geen plaats; dit is weggelaten:
home-mindmap-left-out-images = { $count ->
    [one] Eén afbeelding
   *[other] { $count } afbeeldingen
}
home-mindmap-left-out-pictures = { $count ->
    [one] Eén afbeelding in een tekst; het bijschrift is behouden
   *[other] { $count } afbeeldingen in teksten; hun bijschriften zijn behouden
}
home-mindmap-left-out-clouds = { $count ->
    [one] Eén wolk
   *[other] { $count } wolken
}
home-mindmap-left-out-summaries = { $count ->
    [one] Eén samenvatting
   *[other] { $count } samenvattingen
}
home-mindmap-left-out-boundaries = { $count ->
    [one] Eén omlijning
   *[other] { $count } omlijningen
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] Eén link naar een webpagina of een bestand
   *[other] { $count } links naar webpagina's of bestanden
}
home-mindmap-left-out-icons = { $count ->
    [one] Eén pictogram of markering die Glaukopis niet kent
   *[other] { $count } pictogrammen of markeringen die Glaukopis niet kent
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] Eén ander attribuut dan Kind, Time en Left out
   *[other] { $count } andere attributen dan Kind, Time en Left out
}
home-mindmap-left-out-labels = { $count ->
    [one] Eén label na het eerste, dat het onderdeel is geworden
   *[other] { $count } labels na het eerste, dat het onderdeel is geworden
}
home-mindmap-left-out-times = { $count ->
    [one] Eén tijd die niet kon worden gelezen
   *[other] { $count } tijden die niet konden worden gelezen
}
home-mindmap-left-out-associations = { $count ->
    [one] Eén verbinding met een onderwerp dat er niet is
   *[other] { $count } verbindingen met onderwerpen die er niet zijn
}
home-mindmap-left-out-references = { $count ->
    [one] Eén kruisverwijzing naar een afbeelding, een tabel of een onderdeel, die daar nergens naar kan wijzen
   *[other] { $count } kruisverwijzingen naar afbeeldingen, tabellen of onderdelen, die daar nergens naar kunnen wijzen
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Favorieten
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Sorteren
home-sort-name = Op naam
home-sort-changed = Op wijzigingsdatum
home-sort-a-z = A tot Z
home-sort-z-a = Z tot A
home-sort-newest = Nieuwste eerst
home-sort-oldest = Oudste eerst
home-favourite-add = Aan favorieten toevoegen
home-favourite-remove = Uit favorieten verwijderen

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = Nieuw venster
home-open-window = In een nieuw venster openen

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = ‘{ $name }’ naar ‘{ $into }’ verplaatsen?
home-into-message = Het wordt daar een element, met alles wat eronder staat, en is geen eigen document meer. Het document gaat naar de prullenbak, waaruit het kan worden teruggehaald.
home-into-confirm = Verplaatsen
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = ‘{ $name }’ kan niet naar een ander document worden verplaatst
home-into-shared-message = Het wordt gedeeld, en anderen schrijven erin. Houd Ctrl ingedrukt terwijl je sleept om het te kopiëren.
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = ‘{ $name }’ is naar ‘{ $into }’ verplaatst
home-copied-into = ‘{ $name }’ is naar ‘{ $into }’ gekopieerd
home-moved-many-into = { $count } elementen zijn naar ‘{ $into }’ verplaatst
home-copied-many-into = { $count } elementen zijn naar ‘{ $into }’ gekopieerd

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = Inbox
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = Hier ontvangen
# On the row of the folder that receives.
home-receives = Ontvangt
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = ‘{ $name }’ is nu een document in { $folder }
home-documents-of = Er zijn { $count } documenten gemaakt in { $folder }
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = Bestanden toevoegen…
# The title of the system's dialog in which the files are chosen.
home-add-files-title = Bestanden toevoegen
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = Notities importeren…
