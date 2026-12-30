# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = Dateien
files-all = Alle Dateien
files-file = Datei
files-unread = Die Dateien konnten nicht gelesen werden
files-count = { $count ->
    [one] { $count } Datei
   *[other] { $count } Dateien
}
files-shown-of = { $shown } von { $count ->
    [one] { $count } Datei
   *[other] { $count } Dateien
}
files-selected-of = { $selected } von { $count } ausgewählt
files-selected = { $count ->
    [one] { $count } Datei ausgewählt
   *[other] { $count } Dateien ausgewählt
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = Dateityp
files-kind-pdf = PDF
files-kind-picture = Bild
files-kind-document = Textdatei
files-kind-font = Schrift
files-kind-other = Andere Datei

## Taking in.

files-add = Dateien hinzufügen…
files-add-title = Dateien hinzufügen
files-add-folder = Ordner hinzufügen…
files-add-folder-title = Ordner hinzufügen
files-more = Weitere Wege zum Hinzufügen
files-taking-in = { $count ->
    [one] Eine Datei wird aufgenommen…
   *[other] { $count } Dateien und Ordner werden aufgenommen…
}
files-taking-in-progress = Wird aufgenommen ({ $done } von { $count }): { $name }
files-taken-in = { $count ->
    [one] Eine Datei aufgenommen
   *[other] { $count } Dateien aufgenommen
}
files-same = { $count } schon vorhanden
files-folders-made = { $count ->
    [one] ein Ordner angelegt
   *[other] { $count } Ordner angelegt
}
files-problems = { $count ->
    [one] eine konnte nicht gelesen werden
   *[other] { $count } konnten nicht gelesen werden
}
files-taken-none = Nichts wurde aufgenommen
files-take-in-failed = Die Dateien konnten nicht aufgenommen werden

## Empty, searched and filtered.

files-empty = Noch keine Dateien
files-empty-text = Fügen Sie Dateien oder einen Ordner hinzu, oder lassen Sie sie hier fallen. Jeder Dateityp wird aufbewahrt, und ein Ordner behält die Ordner darin.
files-folder-empty = Nichts in diesem Ordner
files-folder-empty-text = Lassen Sie Dateien hier fallen, oder ziehen Sie sie aus einem anderen Ordner hierher.
files-search = Dateien durchsuchen
files-search-in = In { $name } suchen
files-search-clear = Suche löschen
files-nothing-found = Nichts gefunden
files-nothing-found-text = Keine Datei hat diese Wörter in ihrem Namen oder in ihrer Quelle.
files-nothing-passes = Keine Datei hier kommt durch die Filter.
files-filters = Filter
files-filters-on = { $count ->
    [one] Filter: einer aktiv
   *[other] Filter: { $count } aktiv
}
files-filter-kind = Typ
files-filter-all = Alle Typen
files-filter-pdf = PDFs
files-filter-picture = Bilder
files-filter-document = Textdateien
files-filter-font = Schriften
files-filter-other = Andere Dateien
files-filter-unassigned = Nur ohne Quelle
files-filter-search-all = In allen Ordnern suchen
# A row of a type over the folders, with no file of it.
files-type-empty = Keine Dateien dieses Typs
files-filter-clear = Filter zurücksetzen
files-sort = Sortieren
files-sort-name = Nach Name
files-sort-reference = Nach Quelle
files-sort-added = Nach Hinzufügedatum
files-sort-size = Nach Größe
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = A bis Z
files-sort-z-a = Z bis A
files-sort-newest = Neueste zuerst
files-sort-oldest = Älteste zuerst
files-sort-largest = Größte zuerst
files-sort-smallest = Kleinste zuerst
files-sort-pdfs-first = PDFs zuerst
files-sort-others-first = Andere Dateien zuerst

## The list.

files-no-reference = Keine Quelle
files-missing = fehlt
files-reveal = Im Dateimanager zeigen
files-move = Verschieben…
files-move-to = Verschieben nach
files-move-failed = Die Datei konnte nicht verschoben werden
files-at-top = Oberste Ebene

## Folders.

files-folders = Ordner
files-folders-hint = Ordner halten die Dateien in Ordnung: ein Platz für jede Datei. Ein hinzugefügter Ordner behält die Ordner darin.
files-folder-new = Neuer Ordner
files-folder-new-in = Neuer Ordner in { $name }
files-folder-new-inside = Neuer Ordner darin
files-folder-name = Name des Ordners
files-folder-name-failed = Der Ordner konnte nicht benannt werden
files-folder-move-to = Verschieben nach
files-folder-to-top = Auf die oberste Ebene
files-folder-move-failed = Der Ordner konnte nicht verschoben werden
files-folder-expand = Öffnen
files-folder-collapse = Schließen
files-folder-delete = Ordner löschen
files-folder-delete-title = Den Ordner „{ $name }“ löschen?
files-folder-delete-empty = Der Ordner ist leer.
files-folder-delete-subfolders = { $count ->
    [one] Der Ordner enthält einen Unterordner. Was soll mit ihm geschehen?
   *[other] Der Ordner enthält { $count } Unterordner. Was soll mit ihnen geschehen?
}
files-folder-move-up = Eine Ebene nach oben verschieben
files-folder-delete-all-under = Alle Ordner darunter löschen
files-folder-delete-files = { $count ->
    [one] Der Ordner enthält eine Datei. Was soll mit ihr geschehen?
   *[other] Der Ordner enthält { $count } Dateien. Was soll mit ihnen geschehen?
}
files-folder-delete-files-under = { $count ->
    [one] Der Ordner und die Ordner darunter enthalten eine Datei. Was soll mit ihr geschehen?
   *[other] Der Ordner und die Ordner darunter enthalten { $count } Dateien. Was soll mit ihnen geschehen?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [one] Eine davon gehört zu einer Quelle, die sie verlieren würde.
   *[other] { $count } davon gehören zu Quellen, die sie verlieren würden.
}
files-folder-files-to-parent = In den übergeordneten Ordner legen
files-folder-files-delete = Löschen
files-folder-delete-failed = Der Ordner konnte nicht gelöscht werden

## The pane of a file.

files-name = Name
files-references = Quellen
files-unassigned = Nicht zugeordnet: die Datei gehört zu keiner Quelle.
files-assign = Einer Quelle zuordnen…
files-assign-title = „{ $name }“ einer Quelle zuordnen
files-assign-failed = Die Datei konnte nicht zugeordnet werden
files-unassign = Von „{ $name }“ lösen
files-unassign-failed = Die Datei konnte nicht von der Quelle gelöst werden
files-about = Angaben zur Datei
files-size = Dateigröße
files-pages = Seiten
# $text is one of the three below.
files-pdf-pages = { $count ->
    [one] { $count } Seite · { $text }
   *[other] { $count } Seiten · { $text }
}
files-pdf-has-text = hat Text
files-pdf-no-text = kein Text
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = konnte nicht gelesen werden: { $reason }
files-pdf-some-text = { $count ->
    [one] eine Seite ohne Text
   *[other] { $count } Seiten ohne Text
}
files-added = Hinzugefügt
files-origin = Herkunft
files-searchable = Durchsuchbar machen…
files-read-into = Den Text importieren…
files-read-text = Den Text lesen…
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Kopie ohne Metadaten
files-without-details-done = Behalten als { $name }
files-without-details-nothing = Keine Metadaten zu entfernen
files-without-details-failed = Die Metadaten konnten nicht entfernt werden
files-bring-in = Als Elemente einlesen…
files-rename-failed = Die Datei konnte nicht umbenannt werden

## Removing.

files-remove = Entfernen
files-remove-title = „{ $name }“ entfernen?
files-remove-message = Die Datei wird gelöscht.
files-remove-message-assigned = { $count ->
    [one] Die Datei gehört zu { $names }; die Quelle verliert sie. Sie wird gelöscht.
   *[other] Die Datei gehört zu { $count } Quellen, { $names }, die sie verlieren. Sie wird gelöscht.
}
files-remove-many-title = { $count } Dateien entfernen?
files-remove-many-message = Die Dateien werden gelöscht.
files-remove-many-assigned = { $count ->
    [one] Eine davon gehört zu einer Quelle, die sie verliert. Sie werden gelöscht.
   *[other] { $count } davon gehören zu Quellen, die sie verlieren. Sie werden gelöscht.
}
files-remove-failed = Die Datei konnte nicht entfernt werden
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] Ein Ordner bleibt dadurch leer.
   *[other] { $count } Ordner bleiben dadurch leer.
}
files-remove-with-folders = Entfernen, mit den leeren Ordnern
files-remove-keep-folders = Entfernen, die Ordner behalten
files-removing = { $count } Dateien werden entfernt…
files-removed = { $count ->
    [0] Keine Datei entfernt
    [one] Eine Datei entfernt
   *[other] { $count } Dateien entfernt
}
files-removed-folders = { $count ->
    [one] mit ihnen ein leerer Ordner
   *[other] mit ihnen { $count } leere Ordner
}
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = Mit den Dateien löschen

## Choosing a reference.

files-choose-reference = Quelle wählen
files-choose-search = Nach Autor, Titel oder Jahr suchen
files-choose-references = Quellen
files-choose-none = Keine Quelle hat diese Wörter.
files-choose-empty = Sie haben noch keine Quellen.
files-choose-more = … und { $count } weitere: suchen Sie, um sie zu finden
files-choose-files = Dateien
files-choose-files-search = Nach Name suchen oder nach dem Werk, zu dem eine Datei gehört
files-choose-files-none = Keine passenden Dateien
files-choose-add = { $count ->
    [0] Dateien hinzufügen
    [one] Eine Datei hinzufügen
   *[other] { $count } Dateien hinzufügen
}
files-added-to = { $count ->
    [one] Eine Datei zu „{ $title }“ hinzugefügt
   *[other] { $count } Dateien zu „{ $title }“ hinzugefügt
}
files-choose-new = Neue Quelle…
files-choose = Auswählen

## Nothing selected.

files-none-selected = Keine Datei ausgewählt
files-none-selected-text = Wählen Sie eine Datei aus, um ihre Angaben zu sehen.
# $name is the folder in view, or “All files”.
files-tally = { $name }: { $count ->
    [one] eine Datei
   *[other] { $count } Dateien
}, { $unassigned } ohne Quelle

## The going-through: files given to their references.

files-go-through-head = Dateien den Quellen zuordnen…
files-go-through-chosen = { $count ->
    [one] Sie durchgehen…
   *[other] Diese { $count } durchgehen…
}
files-go-through-nothing = Jede Datei hier gehört zu einer Quelle
files-folder-go-through = Die Dateien ohne Quelle durchgehen…
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] Eine Datei hier gehört zu keiner Quelle.
   *[other] { $count } Dateien hier gehören zu keiner Quelle.
}
files-unassigned-go = Sie durchgehen…
files-unassigned-hide = Ausblenden
files-going-title = Dateien den Quellen zuordnen
files-going-subtitle = { $count ->
    [one] Eine Datei
   *[other] { $count } Dateien
}
files-going-finding = { $count ->
    [one] Es wird festgestellt, was die Datei ist…
   *[other] Es wird festgestellt, was die { $count } Dateien sind…
}
files-going-progress = { $done } von { $count }: { $name }
files-going-finding-hint = Jede Datei wird nach einer Kennung und einem Titel durchgesehen, ihr Name wird gelesen und ihre erste Seite mit Ihren Quellen verglichen. Was festgestellt wird, bleibt erhalten, solange die Anwendung offen ist.
files-going-stop = Anhalten
files-going-failed = Was die Dateien sind, konnte nicht festgestellt werden
files-going-all-certain = { $count ->
    [one] Die eine sicher gefundene:
   *[other] Alle { $count } sicher gefundenen:
}
files-going-all-probable = { $count ->
    [one] Die eine wahrscheinlich gefundene:
   *[other] Alle { $count } wahrscheinlich gefundenen:
}
files-going-all-new = { $count ->
    [one] Die eine neue, aus den Diensten:
   *[other] Alle { $count } neuen, aus den Diensten:
}
files-going-all-nothing = { $count ->
    [one] Die eine, zu der nichts gefunden wurde:
   *[other] Die { $count }, zu denen nichts gefunden wurde:
}
files-going-this-new = Neue Quelle
files-going-show-all = Alle { $count } zeigen
files-going-what = Quelle für { $name }
files-going-this = Diese
files-going-other = Eine andere…
files-going-new = Neue Quelle…
files-going-later = Später
files-going-certain = sicher
files-going-probable = wahrscheinlich
files-going-which = Vorgeschlagene Quelle
# $origin is where the description comes from: a service, or the file.
files-going-lookup = Eine neue Quelle · nach { $origin }
files-going-nothing = Nichts gefunden
files-going-chosen = Gewählt
files-going-made-here = Hier angelegt
files-going-none = Keine der Dateien konnte durchgegangen werden.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] Eine Datei wurde nicht angesehen. Sie bleibt, wie sie ist, für ein andermal.
   *[other] { $count } Dateien wurden nicht angesehen. Sie bleiben, wie sie sind, für ein andermal.
}
files-going-counts = { $assign } zuzuordnen, { $later } für später
files-going-done = { $count ->
    [0] Nichts zuzuordnen
    [one] Eine Datei ihrer Quelle zuordnen
   *[other] { $count } Dateien ihren Quellen zuordnen
}
files-going-applying = Die Dateien werden ihren Quellen zugeordnet…
files-going-source = Die Dateien
files-going-assigned = { $count ->
    [0] Keine Datei zugeordnet
    [one] Eine Datei zugeordnet
   *[other] { $count } Dateien zugeordnet
}
files-going-made = { $count ->
    [one] eine neue Quelle
   *[other] { $count } neue Quellen
}
files-going-later-count = { $count } für später aufgehoben
files-going-undo = Rückgängig
files-going-undone = { $count ->
    [0] Keine Datei zurückgenommen
    [one] Eine Datei zurückgenommen
   *[other] { $count } Dateien zurückgenommen
}
files-going-undone-made = { $count ->
    [one] eine neue Quelle entfernt
   *[other] { $count } neue Quellen entfernt
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [one] Rückgängig: eine Datei ihrer Quelle zugeordnet
   *[other] Rückgängig: { $count } Dateien ihren Quellen zugeordnet
}

## Exporting.

files-export-folder-title = Den Ordner wählen, in den exportiert wird
files-export-title = { $count ->
    [one] Eine Datei exportieren
   *[other] { $count } Dateien exportieren
}
files-export-all-what = Jede Datei wird in den Ordner geschrieben, den Sie als Nächstes wählen, unter dem Namen ihrer Quelle, Autor Jahr - Titel, oder unter ihrem eigenen, wo sie keine hat; Ihre Ordner werden darin zu Ordnern.
files-export-folder-what = Die Dateien des Ordners werden in den geschrieben, den Sie als Nächstes wählen, unter den Namen ihrer Quellen oder unter ihren eigenen, wo sie keine haben; die Ordner darunter werden darin zu Ordnern.
files-export-files-what = { $count ->
    [one] Die Datei wird in den Ordner geschrieben, den Sie als Nächstes wählen, unter dem Namen ihrer Quelle oder unter ihrem eigenen, wo sie keine hat.
   *[other] Die Dateien werden in den Ordner geschrieben, den Sie als Nächstes wählen, unter den Namen ihrer Quellen oder unter ihren eigenen, wo sie keine haben.
}
files-export-bib = Mit einer references.bib
files-export-bib-hint = Die Werke, zu denen die Dateien gehören, jedes mit dem Ort seiner Dateien, so dass Zotero oder JabRef den Ordner vollständig liest.
files-export-go = Den Ordner wählen…
files-exporting = { $count ->
    [one] Eine Datei wird exportiert…
   *[other] { $count } Dateien werden exportiert…
}
files-exporting-progress = Wird exportiert ({ $done } von { $count }): { $name }
files-exported = { $count ->
    [0] Keine Datei exportiert
    [one] Eine Datei exportiert
   *[other] { $count } Dateien exportiert
}
files-exported-folders = { $count ->
    [one] ein Ordner
   *[other] { $count } Ordner
}
files-exported-bib = mit einer references.bib
files-exported-stopped = angehalten, { $count } übrig
files-exported-show = Zeigen
files-export-failed = Die Dateien konnten nicht exportiert werden
files-reveal-failed = Der Ordner konnte nicht gezeigt werden
files-export = Exportieren…
files-export-chosen = Diese { $count } exportieren…
files-export-all = Alle Dateien exportieren…

## A file shown in a side of the window (2026-10-26).

files-show = Zu den Tabs eines Dokuments hinzufügen…
files-open-elsewhere = In einem anderen Programm öffnen

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = Ansehen
files-rename = Umbenennen
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Zweimal klicken oder F2, um umzubenennen
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = In { $program } öffnen
files-open-with = Öffnen mit…
# The title of the window in which the program is chosen as a file.
files-open-with-title = „{ $name }“ öffnen mit
# What the window offers to choose, on macOS.
files-open-with-programs = Programme
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Anderes Programm…
files-open-with-system = Standard des Systems

# One place for files: images are files of the library (ADR 0070).
files-add-images = Bilder hinzufügen…
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [one] „{ $name }“ ist unter den Dateien
   *[other] { $count } Bilder sind unter den Dateien
}

# One place for files, the view (ADR 0070).
files-view = Ansicht
files-as-list = Liste
files-as-grid = Vorschaubilder
files-size-small = Klein
files-size-medium = Mittel
files-size-large = Groß
files-include-subfolders = Mit Unterordnern
files-sort-kind = Nach Typ
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Verwendet in
files-used-figure = Ein Bild in { $project }
files-used-figures = Ein Bild in { $count } Dokumenten
files-used-font = Eine Schrift in { $project }
files-used-fonts = Eine Schrift in { $count } Dokumenten
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = Das Profil einer Druckmaschine in { $project }
files-used-profiles = Das Profil einer Druckmaschine in { $count } Dokumenten
files-used-nowhere = Noch nicht verwendet
files-pixels-label = Auflösung
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Beschreibung
files-preview-none = Keine Vorschau für diesen Dateityp
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Entstanden aus
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] Sie ist ein Bild in einem Dokument, das an ihrer Stelle nichts mehr zeigen wird.
   *[other] Sie ist ein Bild in { $count } Dokumenten, die an ihrer Stelle nichts mehr zeigen werden.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] Ein Dokument ist in dieser Schrift gesetzt und wird anders aussehen, wo sie nicht installiert ist.
   *[other] { $count } Dokumente sind in dieser Schrift gesetzt und werden anders aussehen, wo sie nicht installiert ist.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] Sie ist das Profil der Druckmaschine, für die ein Dokument exportiert wird; ohne die Datei geht das nicht.
   *[other] Sie ist das Profil der Druckmaschine, für die { $count } Dokumente exportiert werden; ohne die Datei geht das nicht.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Darunter sind Bilder in einem Dokument, das an ihrer Stelle nichts mehr zeigen wird.
   *[other] Darunter sind Bilder in { $count } Dokumenten, die an ihrer Stelle nichts mehr zeigen werden.
}
files-remove-many-used-font = { $count ->
    [one] Darunter ist eine Schrift, in der ein Dokument gesetzt ist; es wird anders aussehen, wo sie nicht installiert ist.
   *[other] Darunter sind Schriften, in denen { $count } Dokumente gesetzt sind; sie werden anders aussehen, wo die Schriften nicht installiert sind.
}
files-remove-many-used-profile = { $count ->
    [one] Darunter ist das Profil der Druckmaschine, für die ein Dokument exportiert wird; ohne es geht das nicht.
   *[other] Darunter sind Profile der Druckmaschinen, für die { $count } Dokumente exportiert werden; ohne sie geht das nicht.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Daraus entstandene Kopien

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = Kein Dokument, zu dem hinzugefügt werden kann
files-added-to-tabs = Zu den Tabs von { $project } hinzugefügt
files-already-in-tabs = Schon in den Tabs von { $project }
files-show-tabs = Zeigen
files-name-by-reference = Nach der Quelle benennen
files-name-by-references = Nach ihren Quellen benennen
files-named = { $count ->
    [one] Eine Datei nach ihrer Quelle benannt
   *[other] { $count } Dateien nach ihren Quellen benannt
}
files-named-kept = { $count ->
    [one] Eine Datei ohne Quelle behielt ihren Namen
   *[other] { $count } Dateien ohne Quelle behielten ihre Namen
}
files-named-none = Die Namen waren schon die ihrer Quellen

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Kopieren
files-copy-chosen = Diese { $count } kopieren
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [one] Das Bild kopieren
   *[other] Die { $count } Bilder kopieren
}
files-copied = { $count ->
    [one] Kopiert
   *[other] { $count } Dateien kopiert
}
files-copy-failed = Die Datei konnte nicht kopiert werden

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Verkleinern…
files-smaller-title = „{ $name }“ verkleinern
# Under the title of the dialog.
files-smaller-beside = Daneben wird eine neue Datei angelegt.
files-smaller-resolution = Auflösung (dpi)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Unverändert
# How good the JPEG of each image is made.
files-smaller-quality = Qualität
files-smaller-high = Hoch
files-smaller-medium = Mittel
files-smaller-low = Niedrig
files-smaller-colour = Farbe
files-smaller-grey = Grau
files-smaller-black-white = Schwarzweiß
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = Etwa { $before } → { $after }
files-smaller-trying = Wird ausprobiert…
files-smaller-no-images = Es hat keine Bilder.
files-smaller-none = Nichts würde kleiner.
files-smaller-go = Verkleinern
# In the line at the foot of the window, while it is made.
files-smaller-working = „{ $name }“ wird verkleinert…
files-smaller-progress = „{ $name }“ wird verkleinert, Bild { $done } von { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Verkleinert: { $before } → { $after }
files-smaller-left = { $count ->
    [one] Ein Bild blieb, wie es war
   *[other] { $count } Bilder blieben, wie sie waren
}
files-smaller-nothing = Nichts in „{ $name }“ ließ sich verkleinern
files-smaller-failed = „{ $name }“ konnte nicht verkleinert werden

## The reference of one file, and the services searched by title (record 0156).

files-find = Die Quelle finden…
files-find-title = Die Quelle von „{ $name }“
files-find-finding = Die Quelle wird gesucht…
files-find-read = In der Datei gelesen
files-find-read-title = Titel
files-find-read-people = Personen
files-find-read-year = Jahr
files-find-read-number = Nummer
files-find-read-nothing = Es konnte nichts darin gelesen werden.
files-find-proposals = Vorschläge
files-find-words = Suchen nach
files-find-search = Suchen
files-find-stop = Anhalten
files-find-this = Diese
files-find-other = Eine andere Quelle…
files-find-new = Neue Quelle
files-find-given = Zugeordnet: { $reference }
files-find-failed = Die Quelle konnte nicht gefunden werden
files-find-give-failed = Die Datei konnte der Quelle nicht zugeordnet werden
files-proposed-searched = Eine neue Quelle · von { $source }, nach ihrem Titel
files-proposed-words = Eine neue Quelle · von { $source }, nach den gesuchten Wörtern
files-proposed-sent = Gesucht nach: { $words }
files-going-search-titles = Nach dem Titel suchen, wo keine Nummer gefunden wird
files-going-searching = Es wird nach Titeln gesucht…

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Datei bereinigen…
# The same, for several PDFs at once.
files-unclutter-many = Dateien bereinigen…
files-without-title = Eine Kopie von „{ $name }“ ohne…
# Under the title of the window.
files-without-beside = Daneben wird eine neue Datei angelegt.
files-without-reading = Wird gelesen…
files-without-nothing = Sie enthält nichts, was herausgenommen werden könnte.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Kommentare und Markierungen
files-without-kind-repeated = Wiederholte Bilder
files-without-kind-links = Links
files-without-kind-bookmarks = Lesezeichen
files-without-kind-attached = Angehängte Dateien
files-without-kind-forms = Formulare
files-without-kind-scripts = Skripte
files-without-kind-thumbnails = Vorschaubilder
files-without-kind-about = Metadaten
files-without-kind-programs = Anwendungsdaten
files-without-kind-unseen = Verborgene Textebene
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] 1 Kommentar
   *[other] { $count } Kommentare
}
files-without-count-links = { $count ->
    [one] 1 Link
   *[other] { $count } Links
}
files-without-count-bookmarks = { $count ->
    [one] 1 Lesezeichen
   *[other] { $count } Lesezeichen
}
files-without-count-attached = { $count ->
    [one] 1 Datei
   *[other] { $count } Dateien
}
files-without-count-forms = { $count ->
    [one] 1 Feld
   *[other] { $count } Felder
}
files-without-count-scripts = { $count ->
    [one] 1 Skript
   *[other] { $count } Skripte
}
files-without-count-thumbnails = { $count ->
    [one] auf 1 Seite
   *[other] auf { $count } Seiten
}
files-without-count-programs = { $count ->
    [one] an 1 Stelle
   *[other] an { $count } Stellen
}
files-without-count-unseen = { $count ->
    [one] auf 1 Seite
   *[other] auf { $count } Seiten
}
# Of a picture repeated: on how many pages it is drawn.
files-without-on-pages = { $count ->
    [one] auf 1 Seite
   *[other] auf { $count } Seiten
}
# What stands for a picture repeated: its size in pixels.
files-without-picture-alt = Ein Bild von { $width } × { $height }
files-without-signed = Das PDF ist signiert; die Kopie nicht.
files-without-filled = Ausgefüllte Werte werden mit den Formularen entfernt.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = Etwa { $before } → { $after }
files-without-go = Die Kopie anlegen
# In the line at the foot of the window, while it is made.
files-without-working = Eine Kopie von „{ $name }“ wird angelegt…
files-without-progress = Eine Kopie von „{ $name }“ wird angelegt, Seite { $done } von { $count }
# The message when it is made: the size before, and the size after.
files-without-made = Kopie angelegt: { $before } → { $after }
files-without-failed = Von „{ $name }“ konnte keine Kopie angelegt werden

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Jede neue Datei wird neben ihrem PDF angelegt. Keine wird entfernt.
files-many-stop = Anhalten
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Angehalten nach { $done } von { $count }
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] 1 Datei konnte nicht gelesen werden
   *[other] { $count } Dateien konnten nicht gelesen werden
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] Die angelegte Datei wurde entfernt
   *[other] Die { $count } angelegten Dateien wurden entfernt
}
files-many-undo-failed = Die angelegten Dateien konnten nicht entfernt werden
files-smaller-many-title = { $count } PDFs verkleinern
# While what each comes to is found, one file after another.
files-smaller-many-trying = { $done } von { $count } wird ausprobiert: { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → etwa { $after }
files-smaller-many-no-images = Keine Bilder
files-smaller-many-not-tried = Nicht ausprobiert
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [one] 1 Datei mit wenig Gewinn
   *[other] { $count } Dateien mit wenig Gewinn
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [one] 1 Datei, { $before } → etwa { $after }
   *[other] { $count } Dateien, { $before } → etwa { $after }
}
files-smaller-many-go = Verkleinern ({ $count })
files-smaller-many-unread = Was bei den Dateien herauskäme, konnte nicht ermittelt werden
# In the line at the foot of the window, while they are made.
files-smaller-many-working = { $count } PDFs werden verkleinert…
files-smaller-many-progress = Verkleinern, { $done } von { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] 1 Datei verkleinert: { $before } → { $after }
   *[other] { $count } Dateien verkleinert: { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] 1 wurde nicht kleiner und bekam keine neue Datei
   *[other] { $count } wurden nicht kleiner und bekamen keine neue Datei
}
files-smaller-many-not-made = { $count ->
    [one] 1 konnte nicht verkleinert werden
   *[other] { $count } konnten nicht verkleinert werden
}
files-smaller-many-nothing = Nichts ließ sich verkleinern
files-smaller-many-failed = Die Dateien konnten nicht verkleinert werden
files-without-many-title = Kopien von { $count } PDFs ohne…
# While what each file holds is read, one file after another.
files-without-many-reading = { $done } von { $count } wird gelesen: { $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [one] in 1 Datei
   *[other] in { $count } Dateien
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [one] 1 weitere Datei
   *[other] { $count } weitere Dateien
}
files-without-many-signed = { $count ->
    [one] 1 Datei ist signiert; ihre Kopie nicht.
   *[other] { $count } Dateien sind signiert; ihre Kopien nicht.
}
files-without-many-filled = { $count ->
    [one] Was ausgefüllt wurde, bleibt beim Formular, in 1 Datei.
   *[other] Was ausgefüllt wurde, bleibt beim Formular, in { $count } Dateien.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] 1 Datei, { $before } → etwa { $after }
   *[other] { $count } Dateien, { $before } → etwa { $after }
}
files-without-many-go = Die Kopien anlegen ({ $count })
files-without-many-unread = Was die Dateien enthalten, konnte nicht gelesen werden
# In the line at the foot of the window, while they are made.
files-without-many-working = { $count } Kopien werden angelegt…
files-without-many-progress = Eine Kopie wird angelegt, { $done } von { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] 1 Kopie angelegt: { $before } → { $after }
   *[other] { $count } Kopien angelegt: { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] 1 Kopie konnte nicht angelegt werden
   *[other] { $count } Kopien konnten nicht angelegt werden
}
files-without-many-nothing = Es konnte keine Kopie angelegt werden
files-without-many-failed = Die Kopien konnten nicht angelegt werden

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Ordner
files-column-name = Dateiname
files-column-size = Größe
files-column-reference = Quelle
files-column-added = Hinzugefügt am
files-column-kind = Typ
files-columns = Spalten
files-sort-folder = Nach Ordner

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Einträge zeigen
files-thing-hide = Einträge verbergen
files-thing-show-page = Auf der Seite zeigen
files-thing-page = Seite { $page }
files-thing-more = { $count ->
    [one] und 1 weiteres
   *[other] und { $count } weitere
}
files-thing-none = Nichts davon konnte gelesen werden.
files-thing-untitled = Kein Name
files-thing-empty = Leer
# The kinds of comments and markings.
files-thing-note = Notiz
files-thing-highlight = Hervorgehoben
files-thing-underline = Unterstrichen
files-thing-struckOut = Durchgestrichen
files-thing-text = Text auf der Seite
files-thing-line = Linie
files-thing-shape = Form
files-thing-drawing = Zeichnung
files-thing-stamp = Stempel
files-thing-marking = Markierung
# Where a link leads.
files-thing-to-page = Zu Seite { $page }
files-thing-to-named = Zu „{ $name }“ in der Datei
files-thing-to-file = Zur Datei { $name }
files-thing-to-nowhere = Unbekanntes Ziel
# Where a script runs.
files-thing-runs-opening = Wenn die Datei geöffnet wird
files-thing-runs-name = Unter dem Namen „{ $name }“
files-thing-runs-field = Am Feld „{ $name }“
files-thing-runs-page = Wenn Seite { $page } geöffnet oder geschlossen wird
files-thing-runs-marking = An einer Markierung auf Seite { $page }
files-thing-runs-document = Wenn die Datei geschlossen, gespeichert oder gedruckt wird
files-thing-runs-other = An anderer Stelle in der Datei
