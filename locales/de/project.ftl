# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Die Dokumente konnten nicht gelesen werden

## The view of a document

project-open-failed = Das Dokument konnte nicht geöffnet werden
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Das Dokument konnte nicht geöffnet werden.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Dieses Dokument wurde von einer neueren Version von Glaukopis geschrieben. Bringen Sie Glaukopis auf den neuesten Stand, um es zu öffnen.
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = Dieses Dokument ist noch so, wie eine frühere Version von Glaukopis es geschrieben hat, und wurde nicht umgewandelt; darum kann es nicht geöffnet werden. Nichts darin ist geändert.
# The same on a phone, which converts nothing.
project-earlier-phone = Dieses Dokument wurde von einer früheren Version von Glaukopis geschrieben. Öffnen Sie es zuerst auf einem Computer.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Dokumente aus einer früheren Version
project-shaping-message = { $count ->
    [one] Ein Dokument stammt aus einer früheren Version von Glaukopis. Es wird jetzt in diese Version umgewandelt und bleibt, wie es war, unter seinen früheren Fassungen erhalten.
   *[other] { $count } Dokumente stammen aus einer früheren Version von Glaukopis. Sie werden jetzt in diese Version umgewandelt, und jedes bleibt, wie es war, unter seinen früheren Fassungen erhalten.
}
project-shaping-convert = Umwandeln
project-shaping-quit = Beenden
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = Die Dokumente werden durchgesehen
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = Die Dokumente werden umgewandelt: { $done } von { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = Es wird auf Ihre anderen Computer gewartet, damit nichts fehlt, was sie gesendet haben
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
    [one] Ein Dokument konnte nicht umgewandelt werden
   *[other] { $count } Dokumente konnten nicht umgewandelt werden
}
project-shaping-failed-message = { $count ->
    [one] Es bleibt, wie es war; beim Öffnen wird es erneut versucht.
   *[other] Sie bleiben, wie sie waren; beim Öffnen wird es bei jedem erneut versucht.
}
project-shaping-go-on = Weiter
project-fetching = Das Dokument wird geholt
project-fetching-on-the-way = Es ist vom Server unterwegs.
project-not-saved = Nicht gespeichert
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = Die letzten Änderungen in „{ $name }“ konnten nicht gespeichert werden. Es bleibt offen, bis sie es sind.
project-redo = Wiederherstellen
project-view-this = Ansicht dieses Dokuments
project-diagram = Diagramm
project-text = Text
project-one-at-a-time = Eine auf einmal
project-side-by-side = Geteilte Ansicht
# The menu of the Split view button: what the second side shows.
project-beside-this = Dieses Element, als Diagramm und Text
project-beside-element = Ein anderes Element…
project-beside-project = Ein anderes Dokument…
project-beside-element-title = Daneben: ein Element wählen
project-beside-show = Daneben zeigen
project-beside-title = Daneben: ein Dokument wählen
project-close-side = Ansicht schließen
project-references = Quellen
project-pictures = Bilder
project-side-tabs = Was der Dokumentbereich zeigt
project-between-maps = Zwischen den beiden Fensterseiten
project-between-pictures = Zwischen den Fensterseiten und den Bildern
project-between-references = Zwischen den Fensterseiten und dem Dokumentbereich

## When the sharing ends from the other side

project-unshared = Das Dokument wird nicht mehr geteilt
project-unshared-this = Dieses Dokument wird nicht mehr geteilt
project-left-out = Sie sind nicht mehr unter den Mitwirkenden
project-unshared-unfetched = Es war noch nicht geholt worden, darum ist nichts davon auf diesem Computer.
project-unshared-not-removed = Das Dokument war noch nicht geholt worden und konnte nicht von der Liste der Dokumente genommen werden
project-unshared-kept = Wer es geteilt hat, hat es vom Server genommen. Sie behalten das Dokument, wie es jetzt ist, und können allein daran weiterarbeiten.
project-left-out-kept = Sie behalten das Dokument, wie es jetzt ist, und können allein daran weiterarbeiten. Was die anderen von nun an schreiben, erreicht Sie nicht.
project-understood = Verstanden

## Files dropped on the document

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

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Ohne Titel
project-where = Wo Sie sind
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Hinauf zu „{ $name }“ · Alt+Umschalt+↑
# Up to the element over the one in view: the arrow before the path over a side, the item in the menu of the element in view, and the small round button by it in the diagram.
project-leave-map = Hinauf zu „{ $name }“
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }, von Ihnen geteilt
project-badge-joined = { $name }, beigetreten
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = Nach „{ $name }“ kopieren
project-move-to-project = Nach „{ $name }“ verschieben
project-document-into = Eine Datei hinein…
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Woher es stammt…
project-from-title = Woher „{ $name }“ stammt
project-copied-to = Nach „{ $name }“ kopiert
project-moved-to = Nach „{ $name }“ verschoben
project-other-projects = Andere Dokumente
project-send-failed = In „{ $project }“ konnte nicht geschrieben werden. Hier wurde nichts geändert.
project-send-no-element = Das Element ist nicht mehr in diesem Dokument.

## What is done to elements, in the diagram and in the text

project-write-text = Seinen Text schreiben
project-associate = Verbinden mit…
project-leave-out = Nicht gedruckt
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = Nur in Rahmen
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Name als Überschrift
project-printed-usual = Wie das Dokument es sagt
project-printed-yes = Gezeigt
project-printed-no = Nicht gezeigt
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Setzen als
# Of the top of a project: a part is put in under it.
project-insert-part = Teil
project-set-as-stands = Wie es steht
project-set-as-levels = Ebenen
project-set-as-others = Weitere Teile
project-set-as-more = Mehr…
project-set-as-own = Ein eigener Teil…
project-set-as-own-title = Ein eigener Teil
project-set-as-own-called = Name
project-set-as-own-create = Anlegen
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Nummer
project-number-usual = Wie im Dokument
project-number-yes = Mit Nummer
project-number-no = Ohne Nummer
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Kopieren nach
project-cut = Ausschneiden
project-join = Zusammenführen
project-joined = { $count } Elemente zusammengeführt
project-cut-not-removed = Das Ausgeschnittene wurde eingefügt, konnte aber nicht aus dem Dokument genommen werden, aus dem es kam
project-copy = Kopieren
# Pasting what was copied under the element the menu is of.
project-paste-under = Darunter einfügen
project-move-to = Verschieben nach
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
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
project-tidy-branch = Diesen Zweig aufräumen
project-place-automatically = Automatisch platzieren
project-itself-stays = Das Dokument selbst bleibt
project-itself-stays-detail = Löschen Sie das Dokument aus der Liste.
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
project-left-out-of-document = Nicht gedruckt

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Zitiert
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Verwendet
# The second choice of both lists.
project-all = Alle
project-nothing-found = Nichts gefunden
project-edit-reference = Quelle bearbeiten…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Quellen hinzufügen
project-which-references = Welche Quellen
project-search-references = Quellen durchsuchen
project-library-empty = Noch keine Quellen
project-library-empty-hint = Fügen Sie eine Quelle hinzu, oder importieren Sie die, die Sie haben.
project-no-references = Noch keine Quellen
project-no-references-hint = Was Sie beim Schreiben zitieren, steht hier. Zum Zitieren wählen Sie Zitieren über dem Text, oder tippen Sie @.
project-cited-in-heading = Zitiert in
project-not-cited = In diesem Dokument nicht zitiert.
project-references-drag = Ziehen Sie eine Quelle in einen Text, um sie dort zu zitieren, oder auf ein Element, um sie am Ende seines Textes zu zitieren.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } in diesem Dokument ist nicht unter Ihren Quellen.
   *[other] { $count } in diesem Dokument sind nicht unter Ihren Quellen.
}
project-open-picture = Öffnen…
project-put-into-text = In den Text setzen
project-add-pictures = Bilder aus Dateien hinzufügen
project-which-pictures = Welche Bilder
project-search-pictures = Bilder durchsuchen
project-a-picture = Ein Bild
project-not-on-computer = Nicht auf diesem Computer
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Keine Beschreibung
project-no-pictures = Noch keine Bilder
project-no-pictures-hint = Hier stehen die Bilder in den Texten des Dokuments. Jedes Bild unter Ihren Dateien finden Sie unter „Alle“.
project-pictures-drag = Ziehen Sie ein Bild in einen Text, um es dort einzufügen, oder auf ein Element, um es ans Ende seines Textes zu setzen.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } in diesem Dokument ist nicht auf diesem Computer.
   *[other] { $count } in diesem Dokument sind nicht auf diesem Computer.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } Element
   *[other] { $count } Elemente
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } ist hier
project-link-placeholder = Wörter
project-link-label = Wörter der Verbindung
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
# The words of the drafts and of what is done, in a document.
status-words-written = { $count ->
    [one] { $count } Wort geschrieben
   *[other] { $count } Wörter geschrieben
}
status-progress = Fortschritt

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Mehr vom Pfad
project-switch-sides = Seiten tauschen

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Dokument
project-badge-offline = der Server ist nicht zu erreichen
project-badge-refused = der Server nimmt die letzten Änderungen nicht an

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Drucken…
project-bar-export = Exportieren…
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Als Broschüre drucken…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Die Seiten werden gesetzt…

## Fewer words, stage 2 (agent "chrome")

project-add-child = Unterelement hinzufügen
project-add-sibling = Element auf gleicher Ebene hinzufügen
project-delete-promote = Löschen und Unterelemente höher stufen
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Löschen, Text behalten
project-delete-keep-all = Löschen, Text und Unterelemente behalten
project-delete-with = Mit Unterelementen löschen

## A file shown in a side of the window (2026-10-26).

project-show-file = Die Datei zeigen
# Where a work has several files: one item for each, by its name.
project-show-file-named = „{ $name }“ zeigen
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Das Dokument der anderen Fensterseite

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Unter Ihren Dateien sind keine Bilder
project-library-no-images-hint = Fügen Sie Bilder aus Dateien hinzu, oder lassen Sie sie auf einen Text fallen.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Die Tabs des Dokuments
project-beside-surface = Eine Fläche

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Ab hier setzen
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = Neue Texte hierher
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Ab hier setzen
