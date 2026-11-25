# Snippets, which was the notebook: what is collected outside all projects, each thing a snippet (record 0101).

## The place in the row, and the page

notebook-title = Schnipsel
notebook-notes = Schnipsel
notebook-note = Schnipsel
notebook-search = Schnipsel durchsuchen
notebook-search-clear = Suche löschen
notebook-new-note = Neuer Schnipsel
notebook-add-files = Dateien hinzufügen…
notebook-add-files-title = Dateien zu den Schnipseln hinzufügen
notebook-empty = Noch keine Schnipsel
    .text = Sammeln Sie hier, was Ihnen begegnet, außerhalb aller Projekte: Wörter, Bilder und Dateien, jedes ein Schnipsel, der sich merkt, woher er kam.
notebook-unreadable = Die Schnipsel konnten nicht gelesen werden
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Die Schnipsel wurden von einer neueren Version von Glaukopis geschrieben. Bringen Sie Glaukopis auf den neuesten Stand, um sie zu öffnen.
notebook-nothing-found = Keine Schnipsel gefunden
notebook-empty-note = Leerer Schnipsel
# What a stack is called that has no name.
notebook-stack = Stapel
notebook-resize-list = Breite der Liste der Schnipsel
notebook-choose = Einen Schnipsel auswählen, oder einen neuen anlegen
notebook-selected = { $count } Schnipsel ausgewählt
notebook-deleted = { $count ->
    [one] Der Schnipsel wurde gelöscht
   *[other] { $count } Schnipsel wurden gelöscht
}
notebook-redo = Wiederherstellen
notebook-name = Name
notebook-write = Schreiben Sie, oder fügen Sie ein, was Sie gefunden haben
# What became of a snippet: "Used in ‹project› · quotation".
notebook-went = Was daraus wurde
notebook-used-in = Verwendet in
notebook-went-text = Text
notebook-went-quotation = Zitat
notebook-went-figure = Bild
notebook-went-reference = Quelle
notebook-went-file = Datei
notebook-went-element = Element
# How a box is shown: as its surface, or as a list.
notebook-shown-as = Angezeigt als
notebook-surface = Fläche
notebook-list = Liste
notebook-close-note = Den Schnipsel schließen
notebook-resize-column = Breite der Boxen
notebook-resize-note = Breite des Schnipsels
notebook-box-empty = Keine Schnipsel in dieser Box
# What the plugin for Firefox handed over has arrived.
notebook-arrived = Zu den Schnipseln hinzugefügt
notebook-arrived-from = Zu den Schnipseln hinzugefügt: { $title }
notebook-arrived-many = { $count ->
    [one] Eine Sache zu den Schnipseln hinzugefügt
   *[other] { $count } Dinge zu den Schnipseln hinzugefügt
}

## A snippet and its text

# The first box of Snippets, named so in the copy of Snippets written as Org until it is given a name.
notebook-org-first-box = Unsortiert

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = { $name } öffnen
notebook-file-not-here = Die Datei ist nicht auf diesem Gerät

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Einige Dateien konnten nicht übernommen werden

# Words selected in a file read in Glaukopis, or a part of a page marked, sent to Snippets as a new snippet.
notebook-from-file-added = Zu den Schnipseln hinzugefügt
notebook-from-file-not-added = Es konnte nicht zu den Schnipseln hinzugefügt werden

# A picture pasted or dropped into the text of a snippet, which holds text only, made a snippet of its own beside it.
notebook-picture-beside = Das Bild ist ein eigener Schnipsel

## Sources

notebook-source-none = Keine Herkunft
# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° O
notebook-source-west = { $degrees }° W

notebook-sources = Herkunft
notebook-source = Herkunft
notebook-source-sort = Was es ist
notebook-source-web = Webseite
notebook-source-reference = Quelle
notebook-source-other = Sonstiges
notebook-source-url = Adresse
notebook-source-page-title = Titel
notebook-source-choose-reference = Eine Quelle auswählen…
notebook-source-place = Stelle
notebook-source-words = Woher es stammt
notebook-source-file-name = Name
notebook-source-file-changed = Zuletzt geändert
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Aufgenommen
notebook-source-file-where = Wo
notebook-source-make-reference = Eine Quelle anlegen
notebook-source-in-library = In der Bibliothek:
notebook-source-passages = Daraus übernommen
notebook-source-changed = Seit der Übernahme geändert. Es lautete:
notebook-source-bring-back = Zurückholen
notebook-source-own-words = Meine eigenen Worte

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Herkunft
notebook-about = Angaben
notebook-source-add = Eine Herkunft hinzufügen
# Of a web page: the day it was read.
notebook-source-read = Gelesen
notebook-about-made = Gesammelt
# The way a snippet came: one of notebook-way-….
notebook-about-way = Wie es kam
# Of a snippet imported from another program: the program.
notebook-about-program = Programm
notebook-about-device = Gerät
notebook-about-writer = Gesammelt von
# Of a thing shared on a phone: the app it came from.
notebook-about-app = App
notebook-about-camera = Kamera
# Of an image: its width and height in pixels.
notebook-about-pixels = Größe
# Of a photograph: which way the camera was held.
notebook-about-turned = Gedreht
notebook-about-caption = Beschriftung
notebook-way-written = Hier geschrieben
notebook-way-pasted = Eingefügt
notebook-way-file = Eine Datei
notebook-way-selection = Auswahl in Firefox
notebook-way-area = Teil einer Seite in Firefox
notebook-way-image = Bild in Firefox
notebook-way-page = Seite in Firefox
notebook-way-window = Fenster eines Schnipsels
notebook-way-shared = Auf einem Telefon geteilt
notebook-way-camera = Kamera eines Telefons
notebook-way-read = In einer Datei gelesen
notebook-way-import = Importiert

## Boxes and tags

notebook-all-notes = Alle Schnipsel
notebook-boxes = Boxen
# The first box, where everything lands, until it is given a name.
notebook-box-unsorted = Unsortiert
notebook-box-new = Neue Box
notebook-box-name = Name der Box
notebook-box-receives = Schnipsel von außen kommen hierher
notebook-box-delete-title = „{ $name }“ löschen?
notebook-box-delete-message = { $count ->
    [one] Der Schnipsel darin kommt in „{ $first }“.
   *[other] Die { $count } Schnipsel darin kommen in „{ $first }“.
}
notebook-move-to = Verschieben nach
notebook-tags = Schlagwörter
notebook-tag-name = Name des Schlagworts
notebook-tag-remove = Von allen Schnipseln entfernen
notebook-tag-remove-title = „{ $tag }“ von allen Schnipseln entfernen?
notebook-tag-remove-message = { $count ->
    [one] Ein Schnipsel hat es.
   *[other] { $count } Schnipsel haben es.
}
notebook-tag-merge-title = „{ $from }“ in „{ $to }“ umbenennen?
notebook-tag-merge-message = „{ $from }“ und „{ $to }“ werden ein Schlagwort.
notebook-tags-off = Alle zeigen, gleich welche Schlagwörter sie haben
# The field under the name of a snippet, where a tag is added.
notebook-tag-add = Ein Schlagwort hinzufügen
notebook-tag-take-away = „{ $tag }“ entfernen
notebook-tags-offered = Schlagwörter
notebook-join = Zusammenführen
notebook-joined = { $count } Schnipsel zusammengeführt
notebook-divide = Aufteilen

## The surface

notebook-surface-of-box = Fläche der Box
notebook-surface-not-placed = Noch nicht platziert
notebook-surface-empty-note = Leerer Schnipsel
notebook-surface-new-note-here = Neuer Schnipsel hier
notebook-surface-show-all = Alles zeigen
notebook-surface-link-handle = Auf einen anderen Schnipsel ziehen, um beide zu verknüpfen

## Stacks (docs/plans/snippets-and-stacks.md, stage 2)

# The command that makes one stack of the snippets and stacks selected; notebook-stack is the name of a stack that has none.
notebook-make-stack = Stapeln
notebook-take-apart = Auflösen
notebook-stack-fold = Einklappen
notebook-stack-unfold = Ausklappen
notebook-stack-menu = Menü
notebook-stack-count = { $count ->
    [one] Ein Schnipsel
   *[other] { $count } Schnipsel
}
notebook-stack-deleted = { $count ->
    [one] Der Stapel wurde gelöscht
   *[other] { $count } Stapel wurden gelöscht
}
# Snippets and stacks deleted together.
notebook-deleted-together = { $count } Schnipsel und Stapel wurden gelöscht
# A snippet in a list that is searched or filtered, which lies in a stack.
notebook-in-stack = In { $name }
# A stack opened alone: the way back, and where it lies.
notebook-stack-back = Zurück
notebook-stack-path = Wo der Stapel liegt
notebook-stack-name = Name des Stapels
notebook-stack-empty = Nichts in diesem Stapel

## Finding, and starting texts

# How the list of snippets is sorted, in a menu at a button beside the filters.
notebook-sort = Sortieren
notebook-sort-made = Neueste zuerst
notebook-sort-name = Nach Name

# The filters of the list, in a window at a button beside the field that finds.
notebook-filters = Filter
notebook-filters-on = { $count ->
    [one] Filter: { $count } aktiv
   *[other] Filter: { $count } aktiv
}
notebook-filter-kind = Art
notebook-filter-kind-all = Alle
notebook-filter-text = Text
notebook-filter-image = Bild
notebook-filter-link = Eine Verknüpfung mit einem anderen Schnipsel
notebook-filter-collected = Gesammelt
notebook-filter-from = Von
notebook-filter-to = Bis
notebook-filter-came = Herkunft
notebook-filter-web = Eine Webseite
notebook-filter-reference = Eine Quelle
notebook-filter-file-source = Eine Datei
notebook-filter-other = Sonstiges
notebook-filter-no-source = Keine Herkunft
notebook-filter-unseen = Nicht angesehen
notebook-filter-use = Verwendet
notebook-filter-use-all = Alle
notebook-filter-used = In einem Projekt verwendet
notebook-filter-unused = Nicht verwendet
notebook-filter-clear = Filter löschen
notebook-nothing-passes = Kein Schnipsel in der Ansicht kommt durch die Filter.
# A snippet taken in that has not been looked at: the dot before its name.
notebook-unseen = Nicht angesehen
# Words read in the images of snippets, kept for finding.
notebook-read-text = Den Text lesen
notebook-read-again = Erneut lesen
notebook-text-read = Gelesener Text
notebook-reading = { $count ->
    [one] { $name } wird gelesen…
   *[other] { $name } wird gelesen ({ $done } von { $count })…
}
notebook-reading-stop = Anhalten
notebook-read-done = { $count ->
    [one] Der Text des Bildes wurde gelesen
   *[other] Der Text von { $count } Bildern wurde gelesen
}
notebook-read-failed = Der Text von { $name } konnte nicht gelesen werden
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = Text daraus machen
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (Text)
notebook-made-text = { $count ->
    [one] Ein Textschnipsel wurde angelegt
   *[other] { $count } Textschnipsel wurden angelegt
}
notebook-made-text-none = In diesen Bildern wurden keine Wörter gelesen
notebook-make-pdf = Ein PDF erzeugen
notebook-making-pdf = { $count ->
    [one] Ein PDF von { $name } wird erzeugt…
   *[other] Ein PDF von { $name } wird erzeugt ({ $done } von { $count })…
}
notebook-pdf-made = { $count ->
    [one] Ein PDF aus einer Seite wurde erzeugt
   *[other] Ein PDF aus { $count } Seiten wurde erzeugt
}
notebook-pdf-without-words = Unter den Seiten stehen keine Wörter: Tesseract, das sie liest, ist nicht installiert.
notebook-pdf-failed-pages = { $count ->
    [one] Die Wörter einer Seite konnten nicht gelesen werden.
   *[other] Die Wörter von { $count } Seiten konnten nicht gelesen werden.
}
notebook-pdf-left-out = { $count ->
    [one] Ein Bild konnte nicht zu einer Seite gemacht werden.
   *[other] { $count } Bilder konnten nicht zu Seiten gemacht werden.
}
notebook-pdf-failed = Aus { $name } konnte kein PDF erzeugt werden

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Ohne seine Angaben
notebook-without-details-done = Der Schnipsel zeigt { $name }
notebook-without-details-nothing = Die Datei sagt nichts über sich selbst, das sich entfernen ließe
notebook-without-details-failed = Die Kopie ohne Angaben konnte nicht angelegt werden
# Starting texts: a new snippet that begins with lines given.
notebook-new-note-from = Neuer Schnipsel aus einem Starttext
notebook-starts = Starttexte…
notebook-starts-title = Starttexte
notebook-start-new = Neu
notebook-start-unnamed = Ohne Namen
notebook-start-name = Name
notebook-start-lines = Zeilen
notebook-start-kind = Seine Zeilen sind
notebook-start-up = Nach oben
notebook-start-down = Nach unten
notebook-start-none = Noch keine Starttexte.
notebook-start-delete-title = „{ $name }“ löschen?
notebook-start-delete-message = Die Schnipsel, die damit begonnen wurden, bleiben, wie sie sind.

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are snippets (notebook-import-done).
notebook-import = Notizen importieren…
notebook-import-title = Notizen importieren
notebook-import-folder = Einen Ordner…
notebook-import-file = Eine Datei…
notebook-import-programs = Ein Ordner von Obsidian, Joplin, Notion, Bear, Google Keep oder OneNote, oder mit Markdown und Text; eine Datei von Evernote (.enex) oder OneNote (.one), oder eine Markdown-Datei.
notebook-import-choose-folder = Einen Ordner mit Notizen auswählen
notebook-import-choose-file = Eine Datei mit Notizen auswählen
notebook-import-filter = Notizen
notebook-import-kind = { $kind ->
    [obsidian] Notizen von Obsidian
    [joplin] Notizen von Joplin
    [notion] Notizen von Notion
    [bear] Notizen von Bear
    [evernote] Notizen von Evernote
    [keep] Notizen von Google Keep
    [onenote] Notizen von OneNote
   *[markdown] Markdown- und Textdateien
}
notebook-import-count = { $count ->
    [one] Eine Notiz
   *[other] { $count } Notizen
}
notebook-import-files = { $count ->
    [0] keine Bilder oder Dateien
    [one] ein Bild oder eine Datei
   *[other] { $count } Bilder und Dateien
}
notebook-import-none = Hier wurden keine Notizen gefunden.
notebook-import-to-know = Wissenswert
notebook-import-unread = Das konnte nicht als Notizen gelesen werden.
notebook-import-do = Importieren
notebook-import-reading = Wird gelesen… { $done } von { $count }: { $name }
notebook-import-stop = Anhalten
notebook-import-done = { $count ->
    [one] Ein Schnipsel in „{ $box }“ importiert
   *[other] { $count } Schnipsel in „{ $box }“ importiert
}
notebook-import-nothing = Es wurde nichts zum Importieren gefunden
notebook-import-problems = { $count ->
    [one] Eine Sache konnte nicht gelesen werden: { $first }
   *[other] { $count } Dinge konnten nicht gelesen werden: { $first }
}

## The list in the document pane, and what goes into a text

notebook-between = Zwischen den Seiten und den Schnipseln
notebook-pane-find = Einen Schnipsel finden
notebook-pane-open = Die Schnipsel öffnen
notebook-pane-unread = Die Schnipsel konnten nicht gelesen werden
notebook-pane-empty = Noch keine Schnipsel
notebook-pane-nothing-found = Kein Schnipsel enthält diese Wörter
notebook-pane-drag = Einen Schnipsel oder einen Stapel zwischen die Elemente oder in einen Text ziehen.
notebook-pane-used = In diesem Projekt verwendet
notebook-pane-put-into-text = In den Text einfügen
# A text snippet put into the text as paragraphs of the kind Quotation, with the citation of its sources.
notebook-pane-put-quotation = Als Zitat einfügen
notebook-pane-open-note = In den Schnipseln öffnen
notebook-pane-a-picture = Ein Bild
# A source made a reference of the library, as what was taken from it went into a text.
notebook-pane-reference-made = Zur Bibliothek hinzugefügt: { $title }
notebook-pane-reference-not-made = { $source } konnte nicht zur Bibliothek hinzugefügt werden
notebook-pane-picture-not-moved = { $name } konnte nicht unter die Dateien der Bibliothek gelegt werden
notebook-pane-file-not-into-text = Eine Datei kann nicht in einen Text eingefügt werden
notebook-pane-not-into-text = Der Schnipsel konnte nicht in den Text eingefügt werden
notebook-pane-not-into-map = Die Schnipsel konnten nicht in die Karte eingefügt werden

## The window of a snippet of its own (record 0109)

notebook-note-window-placeholder = Einen Schnipsel schreiben
notebook-note-window-send = Zu den Schnipseln
notebook-note-window-add-file = Eine Datei hinzufügen…
# A button in the row of the window of a snippet: takes away everything written in the snippet, so that it is empty. Undo brings it back.
notebook-note-window-clear = Schnipsel leeren
notebook-note-window-not-sent = Der Schnipsel konnte nicht zu den Schnipseln hinzugefügt werden
# Said in a window of a snippet that stays when its snippet is sent, as on a phone, whose one window cannot go: the field is empty again.
notebook-note-window-sent = Der Schnipsel wurde zu den Schnipseln gesendet

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] Unter „Dateien“ abgelegt
   *[other] { $count } Dateien unter „Dateien“ abgelegt
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = { $name } konnte nicht unter „Dateien“ abgelegt werden

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Autor
# When the page was published, as the page wrote it.
notebook-about-published = Veröffentlicht
# The name of the website.
notebook-about-site = Website
notebook-about-language = Sprache
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Adresse der Wörter
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Adresse des Bildes
