# A project: its view, the bar over the map, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Die Projekte konnten nicht gelesen werden

## The view of a project

project-open-failed = Das Projekt konnte nicht geöffnet werden
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Das Projekt konnte nicht geöffnet werden.
# Said in the place of a project that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Dieses Projekt wurde von einer neueren Version von Glaukopis geschrieben. Bringen Sie Glaukopis auf den neuesten Stand, um es zu öffnen.
# Asked at the start, before anything else is shown, where projects made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Projekte aus einer früheren Version
project-shaping-message = { $count ->
    [one] Ein Projekt stammt aus einer früheren Version von Glaukopis. Es wird jetzt in diese Version umgewandelt und bleibt, wie es war, unter seinen früheren Fassungen erhalten.
   *[other] { $count } Projekte stammen aus einer früheren Version von Glaukopis. Sie werden jetzt in diese Version umgewandelt und bleiben, wie sie waren, unter ihren früheren Fassungen erhalten.
}
project-shaping-convert = Umwandeln
project-shaping-quit = Beenden
# Said in the otherwise empty window at the start, while the projects are read to see whether any was made by an earlier version.
project-shaping-looking = Die Projekte werden durchgesehen
# Said in the otherwise empty window while the projects are converted: how many are done, of how many.
project-shaping-converting = Die Projekte werden umgewandelt: { $done } von { $count }
# Said after the start where a project made by an earlier version could not be read or converted.
project-shaped-failed = { $count ->
    [one] Ein Projekt aus einer früheren Version konnte nicht aktualisiert werden. Beim nächsten Start wird es erneut versucht.
   *[other] { $count } Projekte aus einer früheren Version konnten nicht aktualisiert werden. Beim nächsten Start wird es erneut versucht.
}
project-back = Zurück zu den Projekten
project-fetching = Das Projekt wird geholt
project-fetching-offline = Der Server ist nicht zu erreichen. Das Projekt wird geholt, sobald es geht.
project-fetching-on-the-way = Es ist vom Server unterwegs.
project-name = Name des Projekts
project-rename = Projekt umbenennen
project-not-saved = Nicht gespeichert
project-redo = Wiederherstellen
project-view-this = Ansicht dieser Karte
project-diagram = Diagramm
project-text = Text
project-surface = Fläche
project-one-at-a-time = Eine auf einmal
project-side-by-side = Geteilte Ansicht
# The menu of the Split view button: what the second side shows.
project-beside-this = Dieses Element, als Diagramm und Text
project-beside-element = Ein anderes Element…
project-beside-project = Ein anderes Projekt…
project-beside-element-title = Daneben: ein Element wählen
project-beside-show = Daneben zeigen
project-beside-title = Daneben: ein Projekt wählen
project-beside-subtitle = Ein Projekt oder ein Element seines Baums, das neben diesem gezeigt werden soll
project-close-side = Ansicht schließen
project-references = Quellen
project-pictures = Bilder
project-side-tabs = Was der Dokumentbereich zeigt
project-side-map = Karte
project-between-maps = Zwischen den beiden Karten
project-between-preview = Zwischen den Fensterseiten und dem Umbruch
project-between-pictures = Zwischen den Fensterseiten und den Bildern
project-between-references = Zwischen den Fensterseiten und dem Dokumentbereich

## When the sharing ends from the other side

project-unshared = Das Projekt wird nicht mehr geteilt
project-unshared-this = Dieses Projekt wird nicht mehr geteilt
project-left-out = Sie sind nicht mehr unter den Mitwirkenden
project-unshared-unfetched = Es war noch nicht geholt worden, darum ist nichts davon auf diesem Computer.
project-unshared-not-removed = Das Projekt war noch nicht geholt worden und konnte nicht von der Liste der Projekte genommen werden
project-unshared-kept = Wer es geteilt hat, hat es vom Server genommen. Sie behalten das Projekt, wie es jetzt ist, und können allein daran weiterarbeiten.
project-left-out-kept = Sie behalten das Projekt, wie es jetzt ist, und können allein daran weiterarbeiten. Was die anderen von nun an schreiben, erreicht Sie nicht.
project-understood = Verstanden

## Files dropped on the project

project-drop-picture = Lassen Sie ein Bild auf das Element fallen, zu dem es gehört
project-cited-in = { $count ->
    [one] Die Quelle wird in „{ $name }“ zitiert
   *[other] { $count } Quellen werden in „{ $name }“ zitiert
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] Die Quelle wird im Element zitiert
   *[other] { $count } Quellen werden im Element zitiert
}

## The bar over the map: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Ohne Titel
project-where = Wo Sie sind
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Hinauf zu „{ $name }“ · Alt+Umschalt+↑
# The small round button by the element in view, in the diagram and the text: up to the element over it.
project-leave-map = Hinauf zu „{ $name }“
# The owl before the name of the project itself, in the first pane: up to all the projects.
# The sign of a project, read aloud, where it is shared.
project-badge-shared = { $name }, von Ihnen geteilt
project-badge-joined = { $name }, beigetreten
# Two projects side by side.
project-beside-failed = Das Projekt konnte nicht neben diesem geöffnet werden
project-beside-no-comments = Die Kommentare sind die des Projekts, das Sie geöffnet haben: öffnen Sie das andere für sich, um darin zu kommentieren
# Said over the other pane while elements of one project are dragged over it.
project-copy-to-project = Nach „{ $name }“ kopieren
project-move-to-project = Nach „{ $name }“ verschieben
project-document-into = Ein Dokument hinein…
project-drop-on-map = Auf eine Karte fallen lassen, um dorthin zu verschieben · Strg halten, um zu kopieren
project-open-beside = Daneben öffnen
project-open-beside-hint = Zwei Karten nebeneinander, um Elemente zwischen ihnen zu verschieben
# The count is of those found in the element in view, and under it.
project-found-hint = { $count } durchzugehen und zu Zitationen zu machen
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Woher es stammt…
project-from-title = Woher „{ $name }“ stammt
project-copied-to = Nach „{ $name }“ kopiert
project-moved-to = Nach „{ $name }“ verschoben
project-other-projects = Andere Projekte
project-send-failed = In „{ $project }“ konnte nicht geschrieben werden. Hier wurde nichts geändert.
project-send-no-element = Das Element ist nicht mehr in diesem Projekt.

## What is done to elements, in the diagram and in the text

project-write-text = Seinen Text schreiben
project-associate = Verbinden mit…
project-leave-out = Aus dem Dokument weglassen
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Name als Überschrift
project-printed-usual = Wie das Dokument es sagt
project-printed-yes = Gedruckt
project-printed-no = Nicht gedruckt
# The arrangement of the element's pages (record 0153): as the document says, or one that comes with the program.
project-arrangement = Seitenaufteilung
project-arrangement-usual = Wie das Dokument es sagt
# Copying or moving elements to the project itself, to one of its trees, or to another project.
project-copy-to = Kopieren nach
project-cut = Ausschneiden
project-join = Zusammenführen
project-joined = { $count } Elemente zusammengeführt
project-cut-not-removed = Das Ausgeschnittene wurde eingefügt, konnte aber nicht aus dem Projekt genommen werden, aus dem es kam
project-copy = Kopieren
# Pasting what was copied under the element the menu is of.
project-paste-under = Darunter einfügen
project-move-to = Verschieben nach
# Opening a dialog with the tree of the project, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Ziel wählen…
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [one] „{ $name }“ kopieren nach
   *[other] { $count } Elemente kopieren nach
}
project-pick-move-title = { $count ->
    [one] „{ $name }“ verschieben nach
   *[other] { $count } Elemente verschieben nach
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Hierher kopieren
project-pick-move = Hierher verschieben
project-pick-find = Ein Element nach Namen finden
project-pick-none = Kein Element hat diesen Namen
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = Ein Element kann nicht in sich selbst gehen oder in das, was darunter ist
project-pick-loop = Das Dokument würde sich selbst enthalten
project-tidy-branch = Diesen Zweig aufräumen
project-place-automatically = Automatisch platzieren
project-itself-stays = Das Projekt selbst bleibt
project-itself-stays-detail = Löschen Sie das Projekt aus der Liste.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] „{ $name }“ wurde gelöscht
    [one] „{ $name }“ wurde gelöscht, mit { $under } Element darunter
   *[other] „{ $name }“ wurde gelöscht, mit { $under } Elementen darunter
}
project-deleted-many = { $count ->
    [one] { $count } Element gelöscht
   *[other] { $count } Elemente gelöscht
}

project-delete-busy-title = Hier schreibt jemand
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] arbeitet
   *[other] arbeiten
} in dem, was gelöscht würde. Was dort gerade geschrieben wird, ginge damit verloren und kann nicht zurückgeholt werden.
project-delete-busy-confirm = Trotzdem löschen

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Element
project-name-placeholder = Name
project-write-here = Schreiben Sie hier. Tippen Sie @, um zu zitieren.
project-words = { $count ->
    [one] { $count } Wort
   *[other] { $count } Wörter
}
project-read-on = Doppelklick zum Weiterlesen
project-left-out-of-document = Aus dem Dokument weggelassen

## The panels at the side: the references and the pictures

# The two choices of the references: those the project cites anywhere in it, or every one of the library.
project-references-cited = Zitiert
# The two choices of the images: those the figures of the project show, or every one of the library.
project-pictures-used = Verwendet
# The second choice of both lists.
project-all = Alle
project-nothing-found = Nichts gefunden
project-edit-reference = Quelle bearbeiten…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Quellen hinzufügen
project-which-references = Welche Quellen
project-search-references = Quellen durchsuchen
project-library-empty = Ihre Bibliothek ist leer
project-library-empty-hint = Fügen Sie eine Quelle hinzu, oder importieren Sie die, die Sie haben.
project-no-references = Noch keine Quellen
project-no-references-hint = Was Sie beim Schreiben zitieren, steht hier. Zum Zitieren wählen Sie Zitieren über dem Text, oder tippen Sie @.
project-cited-in-heading = Zitiert in
project-not-cited = In diesem Projekt nicht zitiert.
project-references-drag = Ziehen Sie eine Quelle in einen Text, um sie dort zu zitieren, oder auf ein Element, um sie am Ende seines Textes zu zitieren.
# The count is of the references the project cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } in diesem Projekt ist nicht in Ihrer Bibliothek.
   *[other] { $count } in diesem Projekt sind nicht in Ihrer Bibliothek.
}
project-open-picture = Öffnen…
project-put-into-text = In den Text setzen
project-add-pictures = Bilder aus Dateien hinzufügen
project-which-pictures = Welche Bilder
project-search-pictures = Bilder durchsuchen
project-a-picture = Ein Bild
project-not-on-computer = Nicht auf diesem Computer
project-nothing-said = Noch nichts dazu gesagt
project-no-pictures = Noch keine Bilder
project-no-pictures-hint = Hier stehen die Bilder, die die Abbildungen des Projekts zeigen. Jedes Bild der Bibliothek finden Sie unter „Alle“.
project-pictures-drag = Ziehen Sie ein Bild in einen Text, um dort eine Abbildung daraus zu machen, oder auf ein Element, um es ans Ende seines Textes zu setzen.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } in diesem Projekt ist nicht auf diesem Computer.
   *[other] { $count } in diesem Projekt sind nicht auf diesem Computer.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } Element
   *[other] { $count } Elemente
}
# One of the others who work on a shared project is at an element.
project-other-here = { $name } ist hier
project-link-placeholder = Wie sie zusammenhängen
project-link-label = Beschriftung der Verbindung
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Pfeil
project-link-arrow-none = Kein Pfeil
# An arrow that points at the element named.
project-link-arrow-to = Zu „{ $name }“
project-link-arrow-both = In beide Richtungen
project-link-colour = Farbe
project-link-colour-none = Keine Farbe

## A copy and its original.
copy-title = Die Kopie und ihr Original
copy-from = Kopiert aus „{ $name }“
copy-original-changed = Das Original hat sich geändert, seit es kopiert wurde oder seit das zuletzt angesehen wurde.
copy-original-same = Das Original ist, wie es war, als es kopiert wurde.
copy-original-unknown = Ob sich das Original geändert hat, seit es kopiert wurde, ist nicht bekannt: die Kopie wurde gemacht, bevor das festgehalten wurde.
copy-original-gone = Das Original ist nicht mehr da.
copy-how-shown = Unten steht durchgestrichen, was nur das Original hat, und markiert, was nur diese Kopie hat.
copy-alike = Ihre Namen und Texte sind gleich. Sie können sich in dem unterscheiden, was keine Wörter sind: Zitationen, Bilder, Auszeichnungen.
copy-only-original = Nur im Original
copy-only-copy = Nur in dieser Kopie
copy-go = Zum Original gehen
copy-seen = Diese Kopie lassen, wie sie ist
copy-take = Namen und Text des Originals übernehmen
copy-changed-mark = Das Original hat sich geändert, seit dies kopiert wurde
copy-compare = Mit dem Original vergleichen…
copy-copied-from = Kopiert aus „{ $name }“
copy-copied-from-changed = Kopiert aus „{ $name }“; das Original hat sich seitdem geändert

## How far the writing of an element has come, as its writer says.
status = Stand
status-idea = Idee
status-draft = Entwurf
status-done = Fertig
status-none = Kein Stand
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count ->
    [one] { $count } Wort
   *[other] { $count } Wörter
}
status-count-idea = { $count ->
    [one] { $count } Idee
   *[other] { $count } Ideen
}
status-count-draft = { $count ->
    [one] { $count } Entwurf
   *[other] { $count } Entwürfe
}
status-count-done = { $count } fertig
# The words of the drafts and of what is done, in a map.
status-words-written = { $count ->
    [one] { $count } Wort geschrieben
   *[other] { $count } Wörter geschrieben
}
status-progress = Wie weit die Karte ist

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all projects.
project-all-projects-menu = Alle Projekte
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Mehr vom Pfad
project-switch-sides = Seiten tauschen

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-typesetting = Umbruch
project-bar-document = Dokument
project-badge-offline = der Server ist nicht zu erreichen
project-badge-refused = der Server nimmt die letzten Änderungen nicht an

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Drucken…
project-bar-export = Exportieren…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Die Seiten werden gesetzt…

## Fewer words, stage 2 (agent "chrome"): the clone, which has nothing of its own but its name.

project-clone-other = Anderes Element klonen…
# The submenu of a clone, and the mark of a clone in the diagram: the original's name.
project-clone-of = Klon von „{ $name }“
project-clone-choose = Ein anderes Element wählen…
project-clone-go = Zum Original gehen
project-clone-none = Kein Klon mehr
# The dialog with the tree of the project, choosing the original of a clone.
project-pick-clone-title = Welches Element in „{ $name }“ klonen?
project-pick-clone = Klonen
project-pick-clone-self = Ein Element kann kein Klon von sich selbst sein
project-add-child = Unterelement hinzufügen
project-add-sibling = Element auf gleicher Ebene hinzufügen
project-delete-promote = Löschen und Unterelemente höher stufen
project-delete-with = Mit Unterelementen löschen

## A file shown in a side of the window (2026-10-26).

project-show-file = Die Datei zeigen
# Where a work has several files: one item for each, by its name.
project-show-file-named = „{ $name }“ zeigen
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Das Dokument der anderen Fensterseite

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Die Bibliothek hat keine Bilder
project-library-no-images-hint = Fügen Sie Bilder aus Dateien hinzu, oder lassen Sie sie auf einen Text fallen.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Die Tabs des Projekts

# The element marked as the document (docs/plans/the-document-marked-in-the-tree.md).
# In the menu of an element; checked on the element that is the document, where choosing it takes the mark off.
project-make-document = Dies zum Dokument machen
# The sign of the element marked as the document, in the path, the list and the head of the typesetting pane.
project-the-document = Das Dokument
