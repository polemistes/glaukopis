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
# Shown in place of the snippets the first time they are opened in this version, while a round of the synchronization is waited for, so that they are made into elements from what the other computers wrote.
notebook-waiting = Warten auf Ihre anderen Computer
notebook-waiting-open = Ohne Warten öffnen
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
notebook-went-text = Text
notebook-went-quotation = Zitat
notebook-went-figure = Bild
notebook-went-reference = Quelle
notebook-went-file = Datei
notebook-went-element = Element
# How a folder is shown: as its surface, or as a list.
notebook-shown-as = Angezeigt als
notebook-surface = Fläche
notebook-list = Liste
notebook-close-note = Den Schnipsel schließen
notebook-resize-note = Breite des Schnipsels
notebook-box-empty = Keine Schnipsel in diesem Ordner
# What the plugin for Firefox handed over has arrived.
notebook-arrived = Zu den Schnipseln hinzugefügt
notebook-arrived-from = Zu den Schnipseln hinzugefügt: { $title }
notebook-arrived-many = { $count ->
    [one] Eine Sache zu den Schnipseln hinzugefügt
   *[other] { $count } Dinge zu den Schnipseln hinzugefügt
}

## A snippet and its text

# The first folder of Snippets, named so in the copy of Snippets written as Org until it is given a name.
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
# A source that is an element of another project, which this was copied from (record 0142).
notebook-source-element-line = { $name }, in { $project }
notebook-source-element-project = Projekt
notebook-source-element = Element
notebook-source-copied = Kopiert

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
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Fenster
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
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
notebook-way-screen = Vom Bildschirm ausgeschnitten
notebook-way-read = In einer Datei gelesen
notebook-way-import = Importiert

## Folders and tags (the folders are the boxes of the code: record 0159)

notebook-all-notes = Alle Schnipsel
notebook-boxes = Ordner
# The first folder, where everything lands, until it is given a name.
notebook-box-unsorted = Unsortiert
notebook-box-new = Neuer Ordner
notebook-box-name = Name des Ordners
notebook-box-receives = Schnipsel hier empfangen
# On the row of the folder that receives what comes from outside (a snippet from the plugin, a cut of the screen, what a phone shares): one word beside its name, which marks it as that folder.
notebook-box-receiving = Empfängt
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
# The button beside a tag in the filter, which opens its menu.
notebook-tag-menu = Mehr für { $tag }
notebook-tags-offered = Schlagwörter
notebook-join = Zusammenführen
notebook-joined = { $count } Schnipsel zusammengeführt

## The surface

notebook-surface-new-note-here = Neuer Schnipsel hier

## Stacks (docs/plans/snippets-and-stacks.md, stage 2)

# The command that makes one stack of the snippets and stacks selected; notebook-stack is the name of a stack that has none.
notebook-make-stack = Stapeln
notebook-take-apart = Auflösen
notebook-take-out = Aus dem Stapel nehmen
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
# A stack shown at the right: the stacks it lies in, and its folder.
notebook-stack-path = Wo der Stapel liegt
notebook-stack-name = Name des Stapels
notebook-stack-empty = Nichts in diesem Stapel

## Finding, and starting texts

# How the list of snippets is sorted, in a menu at a button beside the filters: what it is sorted by, then which way.
notebook-sort = Sortieren
notebook-sort-made = Neueste zuerst
notebook-sort-name = Nach Name
notebook-sort-newest = Neueste zuerst
notebook-sort-oldest = Älteste zuerst
notebook-sort-a-z = A bis Z
notebook-sort-z-a = Z bis A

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
# In the menu of the + of Snippets: a part of the screen cut as an image snippet (record 0164).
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
notebook-into-snippets-failed = Die Elemente konnten nicht in die Schnipsel übernommen werden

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

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-snippets = Seiten zu den Schnipseln…
notebook-pages-title = Seiten von „{ $name }“ zu den Schnipseln
# Under the title of the dialog.
notebook-pages-beside = Es wird ein Stapel angelegt, ein Schnipsel für jede Seite.
notebook-pages-range = Seiten
notebook-pages-counting = Die Seiten werden gezählt…
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [one] Alle, eine Seite
   *[other] Alle { $count } Seiten
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = Von
notebook-pages-to = bis
notebook-pages-resolution = Auflösung, in Punkten pro Zoll
# Under the resolution.
notebook-pages-scans = Eine Seite, die ein Scan ist, behält das Bild, das sie ist.
notebook-pages-go = Den Stapel anlegen
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Bilder der Seiten von „{ $name }“ werden erzeugt…
notebook-pages-progress = Bilder der Seiten von „{ $name }“ werden erzeugt, Seite { $done } von { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Seite { $number }
# The message when the stack is made.
notebook-pages-made = { $count ->
    [one] Ein Stapel aus einer Seite wurde angelegt
   *[other] Ein Stapel aus { $count } Seiten wurde angelegt
}
notebook-pages-left-out = { $count ->
    [one] Eine Seite konnte nicht gezeichnet werden.
   *[other] { $count } Seiten konnten nicht gezeichnet werden.
}
notebook-pages-failed = Aus den Seiten von „{ $name }“ konnte kein Stapel gemacht werden

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Bearbeiten
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = Das Bild wurde bearbeitet

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = Das Bild wurde in zwei geteilt

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = Die Seiten teilen…
notebook-split-pages-title = Die Seiten von „{ $name }“ teilen
notebook-split-pages-title-selected = Die Seiten der ausgewählten Bilder teilen
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = die ausgewählten Bilder
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = { $split } von { $count } werden geteilt
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] Eines nicht sicher
   *[other] { $count } nicht sicher
}
notebook-split-pages-not-sure = Nicht sicher, wo der Falz ist
notebook-split-pages-alike = Gleiche Stelle für alle
notebook-split-pages-order = Reihenfolge der Seiten
notebook-split-pages-left-first = Linke Seite zuerst
notebook-split-pages-right-first = Rechte Seite zuerst
notebook-split-pages-cut-away = Wegschneiden
notebook-split-pages-cut-none = Nichts
notebook-split-pages-cut-little = Etwas
notebook-split-pages-cut-more = Mehr
notebook-split-pages-go = Teilen
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Dieses Bild teilen
notebook-split-pages-large = Groß zeigen
notebook-split-pages-back = Zurück zu allen Bildern
notebook-split-pages-previous = Das Bild davor
notebook-split-pages-next = Das Bild danach
notebook-split-pages-images = Die Bilder
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = Der Falz in „{ $name }“ wird gesucht, Bild { $done } von { $count }
notebook-split-working = Die Seiten von „{ $name }“ werden geteilt, Bild { $done } von { $count }
notebook-split-failed = Die Seiten von „{ $name }“ konnten nicht geteilt werden
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (Seiten)
notebook-split-pages-stack = Seiten
notebook-split-made = { $count ->
    [one] Ein Stapel aus einer Seite wurde angelegt
   *[other] Ein Stapel aus { $count } Seiten wurde angelegt
}
notebook-split-left-whole = { $count ->
    [one] Ein Bild konnte nicht geteilt werden und liegt ganz darin.
   *[other] { $count } Bilder konnten nicht geteilt werden und liegen ganz darin.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Jede Seite gerade ausrichten

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = Die Bilder von „{ $name }“ werden bearbeitet, Bild { $done } von { $count }
notebook-edit-all-failed = Die Bilder von „{ $name }“ konnten nicht bearbeitet werden
notebook-edit-all-done = { $count ->
    [one] Ein Bild wurde bearbeitet
   *[other] { $count } Bilder wurden bearbeitet
}
notebook-edit-all-left = { $count ->
    [one] Ein Bild konnte nicht bearbeitet werden und ist, wie es war.
   *[other] { $count } Bilder konnten nicht bearbeitet werden und sind, wie sie waren.
}
# In the menu of what is chosen on the surface of Snippets: it lies there no more, and is kept where it was.
notebook-remove-from-surface = Von der Fläche nehmen
# In the middle of the surface of Snippets where nothing lies on it.
notebook-surface-empty = Schnipsel und Stapel aus der Liste hierher ziehen.
# A stack shown at the right of the page, as a stack, as text or as a diagram.
notebook-stack-as-stack = Stapel
notebook-stack-as-text = Text
notebook-stack-as-diagram = Diagramm
