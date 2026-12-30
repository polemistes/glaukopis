# The documents: the list of them, and what is done with them.

home-join = Einem geteilten Dokument beitreten
home-from-document = Dokument importieren…
home-new = Neues Dokument

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Mehr
home-search = Dokument finden
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Suchen in
home-search-last = Das letzte Dokument durchsuchen
home-search-none = Kein Dokument hat diesen Namen.
home-list-none = Es gibt keine Dokumente.

## Folders of documents

home-new-folder = Neuer Ordner
home-folder-rename-title = Ordner umbenennen
home-folder-name-placeholder = Name des Ordners
home-folder-name-missing = Geben Sie dem Ordner einen Namen.
home-menu-move = In Ordner verschieben
home-menu-out = Aus den Ordnern heraus
home-folder-open-at-start = Beim Start ausgeklappt
home-folder-delete-title = Den Ordner „{ $name }“ löschen?
home-folder-delete-message = Die Ordner und Dokumente darin bleiben erhalten: sie rücken dorthin auf, wo der Ordner war.
home-folder-delete-confirm = Ordner löschen
home-folder-failed = Das ging mit dem Ordner nicht
home-moved-to = „{ $name }“ wurde nach { $folder } verschoben
home-moved-out = „{ $name }“ ist jetzt in keinem Ordner
home-move-failed = Das Dokument konnte nicht verschoben werden

## The pane at the left, which shows one of three lists

home-lists = Dokumente, Quellen und Dateien
home-list-documents = Dokumente
home-list-references = Quellen
home-list-files = Dateien
home-pane = Die Liste der Dokumente
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = Die Liste
home-pane-between = Zwischen der Liste und der Ansicht
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Es ist gerade geöffnet
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Daneben öffnen
home-enter-beside = Daneben hineingehen
home-enter = Hineingehen
home-open = Öffnen
home-close = Schließen
home-new-menu = Neues Dokument, neuer Ordner, einem Dokument beitreten oder eines öffnen
home-start-recent = Zuletzt geöffnet
home-fold = Einklappen
home-unfold = Ausklappen
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = Es konnte nicht gelesen werden
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Noch nichts darin

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = Neues Dokument hier
home-owl-new-folder = Neuer Ordner hier

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Ein Dokument aus allen Dokumenten…
home-map-title = Ein Dokument aus allen Dokumenten
home-map-about = Ein neues Dokument: die Ordner als Elemente, und unter jedem Ordner die Dokumente darin.
home-map-name-default = Dokumente
home-map-what = Was das Dokument enthält
home-map-names = Nur die Namen
home-map-names-hint = Ein Element für jedes Dokument, mit seiner Beschreibung als Text.
home-map-everything = Mit allem, was darin ist
home-map-everything-hint = Unter jedem Dokument alle seine Elemente, mit ihren Namen und Texten.
home-map-note = Die Zitationen behalten ihre Quellen. Ein Verweis auf ein Bild, eine Tabelle oder einen Teil zeigt im neuen Dokument auf nichts, und Kommentare bleiben zurück.
home-map-reading = „{ $name }“ wird gelesen…
home-map-working = Das Dokument wird angelegt…
home-map-make = Dokument anlegen
home-map-failed = Das Dokument konnte nicht angelegt werden

## When there are none yet

home-welcome = Willkommen bei Glaukopis
home-welcome-text = Ein ideenorientiertes Schreibprogramm
home-begin = Ein Dokument beginnen

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Mehr zu { $name }
home-deleted-projects = { $count ->
    [one] { $count } gelöschtes Dokument
   *[other] { $count } gelöschte Dokumente
}

## The menu of a document

home-menu-rename = Umbenennen…
home-menu-duplicate = Duplizieren…
home-menu-history = Frühere Fassungen…
home-menu-save-file = Als Datei exportieren…
home-menu-save-org = Als Org exportieren…

## Naming a document

home-rename-title = Dokument umbenennen
home-duplicate-title = Dokument duplizieren
home-name = Name
home-name-placeholder = Name
home-name-missing = Geben Sie dem Dokument einen Namen.
home-create = Anlegen
home-duplicate = Duplizieren
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, Kopie
home-failed = Das hat nicht geklappt.

## Deleting a document

home-delete-title = „{ $name }“ löschen?
home-delete-message = Das Dokument wird in den Papierkorb von Glaukopis verschoben, aus dem es zurückgeholt werden kann. Ihre Quellen werden nicht angerührt.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = Das Dokument wird in den Papierkorb von Glaukopis auf Ihren Computern verschoben, aus dem es zurückgeholt werden kann.
home-delete-owner = Das Dokument wird in den Papierkorb von Glaukopis verschoben, aus dem es zurückgeholt werden kann. Es bleibt auf dem Server und bei denen, mit denen Sie es teilen; um es vom Server zu nehmen, öffnen Sie es und beenden Sie zuerst das Teilen.
home-delete-member = Das Dokument wird in den Papierkorb von Glaukopis verschoben, aus dem es zurückgeholt werden kann. Die anderen behalten ihres.
home-delete-confirm = Dokument löschen
home-deleted = „{ $name }“ wurde in den Papierkorb verschoben
home-delete-failed = Das Dokument konnte nicht gelöscht werden

## The trash

home-trash-title = Gelöschte Dokumente
home-trash-none = Es gibt keine.
home-deleted-ago = Gelöscht { $ago }
home-restore = Zurückholen
home-restored = „{ $name }“ ist wieder unter den Dokumenten
home-restore-failed = Das Dokument konnte nicht zurückgeholt werden
home-purge = Endgültig entfernen
home-purge-title = „{ $name }“ endgültig entfernen?
home-purge-message = Was das Dokument enthält, kann danach nicht mehr zurückgeholt werden. Ihre Quellen werden nicht angerührt.
home-purge-failed = Das Dokument konnte nicht entfernt werden

## Earlier versions of a document

home-history-title = Frühere Fassungen
home-history-about = Von „{ $name }“. Eine Fassung wird als eigenes Dokument geöffnet; dieses bleibt, wie es ist.
home-history-none = Noch keine aufbewahrt. Eine Fassung wird hin und wieder aufbewahrt, während Sie arbeiten: dicht für das Jüngste, spärlicher für das Alte.
home-history-open = Kopie öffnen
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, Stand { $day }
home-history-unread = Die früheren Fassungen konnten nicht gelesen werden
home-history-open-failed = Diese Fassung konnte nicht geöffnet werden

## A document as one file

home-file-open = Glaukopis-Datei importieren…
home-file-open-title = Glaukopis-Datei importieren
# The kind of file, in the dialog that asks for one.
home-file-filter = Glaukopis-Dokument
home-file-save-title = Das Dokument als Datei exportieren
home-file-saved = „{ $name }“ wurde als Datei exportiert
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = „{ $name }“ exportieren
home-whence = Herkunft und Metadaten einschließen
home-whence-export = Exportieren
home-file-save-failed = Das Dokument konnte nicht als Datei exportiert werden
home-file-open-failed = Die Dokumentdatei konnte nicht importiert werden
home-file-opened = „{ $name }“ wurde aus der Datei angelegt
home-file-opened-added = „{ $name }“ wurde aus der Datei angelegt. { $count ->
    [one] Ein Werk wurde
   *[other] { $count } Werke wurden
} Ihren Quellen hinzugefügt.
home-file-problems = { $count ->
    [one] Ein Werk konnte nicht unter Ihre Quellen übernommen werden. Es wird zitiert, wie es in der Datei war.
   *[other] { $count } Werke konnten nicht unter Ihre Quellen übernommen werden. Sie werden zitiert, wie sie in der Datei waren.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Zitierte Werke
home-file-references-about = Bevor „{ $name }“ angelegt wird: Diese Werke sind unter Ihren Quellen, aber nicht so, wie sie in der Datei sind.
home-file-in-file = In der Datei
home-file-same-id = Weicht von Ihrer Quelle ab
home-file-merged = Unter Ihren Quellen, mit dieser zusammengeführt
home-file-what-to-do = Aktion
home-file-keep-library = Ihre behalten
home-file-take-file = Die der Datei übernehmen
home-file-keep-both = Beide behalten
home-file-cite-library = Ihre zitieren
home-file-add-another = Den Eintrag der Datei als weiteres Werk hinzufügen
home-file-same = { $count ->
    [one] Ein Werk ist unter Ihren Quellen so, wie es in der Datei ist.
   *[other] { $count } Werke sind unter Ihren Quellen so, wie sie in der Datei sind.
}
home-file-added = { $count ->
    [one] Ein Werk ist nicht unter Ihren Quellen und wird ihnen hinzugefügt.
   *[other] { $count } Werke sind nicht unter Ihren Quellen und werden ihnen hinzugefügt.
}
home-file-make = Dokument anlegen

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Org-Datei importieren…
home-org-open-title = Org-Datei importieren
# The kind of file, in the dialog that asks for one.
home-org-filter = Org-Datei
home-org-open-failed = Die Org-Datei konnte nicht importiert werden
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
    [one] Es hat eine lose Zitation.
   *[other] Es hat { $count } lose Zitationen.
}
home-org-save-title = Den Ordner wählen, in den das Dokument als Org exportiert wird
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = { $files } ersetzen?
home-org-replace-message = Der Ordner enthält dies schon, und es geht dabei verloren.
home-org-replace = Ersetzen
home-org-saved = „{ $name }“ wurde als Org exportiert
home-org-save-failed = Das Dokument konnte nicht als Org exportiert werden

## Changes of the home undone and done again
home-redo = Wiederherstellen
# What was undone, as the message of the change said it.
home-undone = Rückgängig gemacht: { $what }
home-undo-failed = Das konnte nicht rückgängig gemacht werden

## What a change of the home says, with a way back
home-renamed = „{ $old }“ heißt jetzt „{ $name }“
home-project-made = „{ $name }“ wurde angelegt
home-folder-made = Der Ordner „{ $name }“ wurde angelegt
home-moved-many-to = { $count ->
    [one] { $count } Eintrag wurde nach { $folder } verschoben
   *[other] { $count } Einträge wurden nach { $folder } verschoben
}
home-moved-many-out = { $count ->
    [one] { $count } Eintrag ist jetzt in keinem Ordner
   *[other] { $count } Einträge sind jetzt in keinem Ordner
}
home-folder-deleted = Der Ordner „{ $name }“ wurde gelöscht; was darin war, ist aufgerückt
home-deleted-many = { $count ->
    [one] { $count } Eintrag wurde gelöscht
   *[other] { $count } Einträge wurden gelöscht
}
home-not-in-trash = Das Dokument ist nicht mehr im Papierkorb.
home-folders-delete-title = { $count ->
    [one] { $count } Ordner löschen?
   *[other] { $count } Ordner löschen?
}
home-folders-delete-message = Die Ordner und Dokumente darin bleiben erhalten: sie rücken dorthin auf, wo die Ordner waren.
home-folders-delete-confirm = Ordner löschen
home-delete-many-title = { $count ->
    [one] { $count } Dokument löschen?
   *[other] { $count } Dokumente löschen?
}
home-delete-many-message = Die Dokumente werden in den Papierkorb von Glaukopis verschoben, aus dem sie zurückgeholt werden können. Ihre Quellen werden nicht angerührt.
home-delete-many-message-phone = Die Dokumente werden in den Papierkorb von Glaukopis auf Ihren Computern verschoben, aus dem sie zurückgeholt werden können.
home-delete-many-shared = Die Dokumente werden in den Papierkorb von Glaukopis verschoben, aus dem sie zurückgeholt werden können. Die geteilten bleiben auf dem Server und bei den anderen.
home-delete-many-confirm = Dokumente löschen

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Teilen…

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Mindmap importieren…
home-mindmap-open-title = Mindmap importieren
home-mindmap-filter = Mindmap (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = Die Mindmap konnte nicht importiert werden
home-menu-save-mindmap = Als Mindmap exportieren…
home-mindmap-save-title = Das Dokument als Mindmap exportieren
home-mindmap-filter-freeplane = Freeplane und FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = „{ $name }“ wurde als Mindmap exportiert
home-mindmap-save-failed = Das Dokument konnte nicht als Mindmap exportiert werden
home-mindmap-not-a-map = „{ $name }“ ist keine Mindmap von Freeplane, FreeMind oder XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = Einiges von dem, was die Mindmap enthält, hat in einem Dokument keinen Platz und wurde weggelassen:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = Einiges von dem, was das Dokument enthält, hat in einer Mindmap keinen Platz und wurde weggelassen:
home-mindmap-left-out-images = { $count ->
    [one] Ein Bild
   *[other] { $count } Bilder
}
home-mindmap-left-out-pictures = { $count ->
    [one] Ein Bild in einem Text; seine Beschriftung blieb erhalten
   *[other] { $count } Bilder in Texten; ihre Beschriftungen blieben erhalten
}
home-mindmap-left-out-clouds = { $count ->
    [one] Eine Wolke
   *[other] { $count } Wolken
}
home-mindmap-left-out-summaries = { $count ->
    [one] Eine Zusammenfassung
   *[other] { $count } Zusammenfassungen
}
home-mindmap-left-out-boundaries = { $count ->
    [one] Ein Rahmen
   *[other] { $count } Rahmen
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] Ein Link zu einer Webseite oder einer Datei
   *[other] { $count } Links zu Webseiten oder Dateien
}
home-mindmap-left-out-icons = { $count ->
    [one] Ein Symbol oder Marker, den Glaukopis nicht kennt
   *[other] { $count } Symbole oder Marker, die Glaukopis nicht kennt
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] Ein Attribut außer „Kind“, „Time“ und „Left out“
   *[other] { $count } Attribute außer „Kind“, „Time“ und „Left out“
}
home-mindmap-left-out-labels = { $count ->
    [one] Ein Label nach dem ersten, das zum Teil wurde
   *[other] { $count } Labels nach dem ersten, das zum Teil wurde
}
home-mindmap-left-out-times = { $count ->
    [one] Eine Zeit, die nicht gelesen werden konnte
   *[other] { $count } Zeiten, die nicht gelesen werden konnten
}
home-mindmap-left-out-associations = { $count ->
    [one] Eine Verbindung zu einem Thema, das nicht da ist
   *[other] { $count } Verbindungen zu Themen, die nicht da sind
}
home-mindmap-left-out-references = { $count ->
    [one] Ein Verweis auf ein Bild, eine Tabelle oder einen Teil, der dort auf nichts zeigt
   *[other] { $count } Verweise auf Bilder, Tabellen oder Teile, die dort auf nichts zeigen
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Favoriten
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Sortieren
home-sort-name = Nach Name
home-sort-changed = Nach Änderungsdatum
home-sort-a-z = A bis Z
home-sort-z-a = Z bis A
home-sort-newest = Neueste zuerst
home-sort-oldest = Älteste zuerst
home-favourite-add = Zu den Favoriten hinzufügen
home-favourite-remove = Aus den Favoriten entfernen

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = Neues Fenster
home-open-window = In neuem Fenster öffnen

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = „{ $name }“ in „{ $into }“ verschieben?
home-into-message = Es wird dort ein Element, mit allem, was darunter steht, und ist kein eigenes Dokument mehr. Das Dokument geht in den Papierkorb, aus dem es zurückgeholt werden kann.
home-into-confirm = Verschieben
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = „{ $name }“ kann nicht in ein anderes Dokument verschoben werden
home-into-shared-message = Es ist geteilt, und andere schreiben darin. Halten Sie beim Ziehen Strg gedrückt, um es zu kopieren.
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = „{ $name }“ wurde in „{ $into }“ verschoben
home-copied-into = „{ $name }“ wurde in „{ $into }“ kopiert
home-moved-many-into = { $count } Elemente wurden in „{ $into }“ verschoben
home-copied-many-into = { $count } Elemente wurden in „{ $into }“ kopiert

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = Eingang
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = Hier empfangen
# On the row of the folder that receives.
home-receives = Empfängt
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = „{ $name }“ ist jetzt ein Dokument in „{ $folder }“
home-documents-of = { $count } Dokumente wurden in „{ $folder }“ angelegt
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = Dateien hinzufügen…
# The title of the system's dialog in which the files are chosen.
home-add-files-title = Dateien hinzufügen
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = Notizen importieren…
