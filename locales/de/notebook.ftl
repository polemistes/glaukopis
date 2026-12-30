# Snippets, which was the notebook: what is collected outside all documents, each thing a snippet (record 0101).

## What is said of it, and of what arrives

notebook-title = Schnipsel
# Said where what waits to be taken in could not be made documents.
notebook-unreadable = Was hereinkam, konnte nicht gelesen werden
# Said under notebook-unreadable of a text written in the window Quick document, by an earlier version or a later one: no document is made of it, and it is tried again at the next start.
notebook-note-unreadable = Ein Schnelldokument enthält etwas, das diese Version von Glaukopis nicht lesen kann. Es wird aufbewahrt, und nichts darin ist geändert.
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Die Schnipsel wurden von einer neueren Version von Glaukopis geschrieben. Bringen Sie Glaukopis auf den neuesten Stand, um sie zu öffnen.
notebook-redo = Wiederherstellen
notebook-name = Name
notebook-write = Schreiben Sie, oder fügen Sie ein, was Sie gefunden haben
# What came from outside has arrived: from the plugin for Firefox, the window a thing is written in by itself, a cut of the screen, a phone.
notebook-arrived = Zum Eingang hinzugefügt
notebook-arrived-from = Zum Eingang hinzugefügt: { $title }
notebook-arrived-many = { $count ->
    [one] Ein Eintrag zum Eingang hinzugefügt
   *[other] { $count } Einträge zum Eingang hinzugefügt
}

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = { $name } öffnen
notebook-file-not-here = Die Datei ist nicht auf diesem Gerät

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Einige Dateien konnten nicht übernommen werden

# Words selected in a file read in Glaukopis, or a part of a page marked, could not be made a document in the Inbox.
notebook-from-file-not-added = Konnte nicht zum Eingang hinzugefügt werden

## Sources

# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° O
notebook-source-west = { $degrees }° W

notebook-source-reference = Quelle
notebook-source-url = Adresse
notebook-source-page-title = Titel
notebook-source-place = Stelle
notebook-source-words = Herkunft
notebook-source-file-name = Name
notebook-source-file-changed = Zuletzt geändert
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Aufgenommen
notebook-source-file-where = Wo
notebook-source-element-project = Dokument
notebook-source-element = Element
notebook-source-copied = Kopiert

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Herkunft
notebook-about = Angaben
# Of a web page: the day it was read.
notebook-source-read = Gelesen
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
notebook-way-window = Schnelldokument
notebook-way-shared = Auf einem Telefon geteilt
notebook-way-camera = Kamera eines Telefons
notebook-way-screen = Vom Bildschirm ausgeschnitten
notebook-way-read = In einer Datei gelesen
notebook-way-import = Importiert

## Folders and tags (the folders are the boxes of the code: record 0159)

## The words read in pictures, and what is made of them

# Words read in the images of snippets, kept for finding.
notebook-read-text = Den Text lesen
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
notebook-make-text = In Text umwandeln
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (Text)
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
notebook-pdf-failed = Aus { $name } konnte kein PDF erzeugt werden

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Metadaten entfernen
notebook-without-details-nothing = Keine Metadaten zu entfernen
notebook-without-details-failed = Die Metadaten konnten nicht entfernt werden

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are documents (notebook-import-done).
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
notebook-import-to-know = Hinweise
notebook-import-unread = Das konnte nicht als Notizen gelesen werden.
notebook-import-do = Importieren
notebook-import-reading = Wird gelesen… { $done } von { $count }: { $name }
# While a document is made of each note that was read.
notebook-import-making = Die Dokumente werden angelegt…
notebook-import-stop = Anhalten
notebook-import-done = { $count ->
    [one] Ein Dokument in „{ $folder }“ importiert
   *[other] { $count } Dokumente in „{ $folder }“ importiert
}
notebook-import-nothing = Es wurde nichts zum Importieren gefunden
notebook-import-problems = { $count ->
    [one] Eine Sache konnte nicht gelesen werden: { $first }
   *[other] { $count } Dinge konnten nicht gelesen werden: { $first }
}

## The files of what was taken in, put among the library's

notebook-pane-picture-not-moved = { $name } konnte nicht unter die Dateien gelegt werden

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

# The title of the window.
notebook-note-window-title = Schnelldokument
notebook-note-window-placeholder = Schreiben Sie ein Schnelldokument
notebook-note-window-send = In den Eingang
notebook-note-window-add-file = Eine Datei hinzufügen…
# A button in the row of the window: takes away everything written in it, so that it is empty. Undo brings it back.
notebook-note-window-clear = Leeren
notebook-note-window-not-sent = Es konnte nicht in den Eingang gelegt werden
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = In den Eingang gesendet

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
notebook-pages-to-inbox = Seiten in den Eingang…
notebook-pages-title = Seiten von „{ $name }“ in den Eingang
# Under the title of the dialog.
notebook-pages-beside = Es wird ein Dokument angelegt, mit einem Element für jede Seite.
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
notebook-pages-resolution = Auflösung (dpi)
# Under the resolution.
notebook-pages-scans = Gescannte Seiten behalten ihr ursprüngliches Bild.
notebook-pages-go = Dokument anlegen
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Bilder der Seiten von „{ $name }“ werden erzeugt…
notebook-pages-progress = Bilder der Seiten von „{ $name }“ werden erzeugt, Seite { $done } von { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Seite { $number }
# The message when the document is made.
notebook-pages-made = { $count ->
    [one] Ein Dokument mit einer Seite ist angelegt
   *[other] Ein Dokument mit { $count } Seiten ist angelegt
}
notebook-pages-left-out = { $count ->
    [one] Eine Seite konnte nicht gezeichnet werden.
   *[other] { $count } Seiten konnten nicht gezeichnet werden.
}
notebook-pages-failed = Aus den Seiten von „{ $name }“ konnte kein Dokument angelegt werden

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

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = Aus den Schnipseln wird der Eingang
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [one] Was von außen kommt, ist jetzt ein Dokument, im Ordner „Eingang“. Der eine Eintrag in den Schnipseln wird dort zu einem Dokument.
   *[other] Was von außen kommt, ist jetzt ein Dokument, im Ordner „Eingang“. Die { $count } Schnipsel und Stapel in den Schnipseln werden dort zu Dokumenten: ein Schnipsel zu einem Dokument, ein Stapel zu einem Dokument mit seinen Schnipseln als Elementen.
}
notebook-converting-not-kept = Die Schlagwörter, die Anfangstexte, die Verbindungen zwischen Schnipseln und ihre Lage auf der Fläche bleiben nicht erhalten. Jeder Text, jedes Bild und jede Herkunft bleibt.
notebook-converting-looking = Die Schnipsel werden gelesen
notebook-converting-waiting = Es wird auf Ihre anderen Computer gewartet, damit nichts zweimal umgewandelt wird
notebook-converting-go-on = Umwandeln, ohne zu warten
notebook-converting-going = Die Schnipsel werden umgewandelt: { $done } von { $count }
# Said after the converting, over a list of the names of the snippets and stacks that could not be made documents.
notebook-converting-failed-title = { $count ->
    [one] Ein Eintrag in den Schnipseln konnte nicht umgewandelt werden
   *[other] { $count } Einträge in den Schnipseln konnten nicht umgewandelt werden
}
notebook-converting-failed-message = Die Schnipsel bleiben auf diesem Computer, wie sie waren.
