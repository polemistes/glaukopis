# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = dokument
export-title = Exportieren
export-kind = Dateityp
export-pdf-about = Wie es gedruckt wird
export-docx-about = Was die meisten Verlage und Zeitschriften verlangen
export-odt-about = Für LibreOffice Writer und andere
export-latex-about = Zum Setzen mit LuaLaTeX oder XeLaTeX
export-markdown-about = Reiner Text, mit den Zitationen als Schlüsseln
export-html = Webseite
export-html-about = Eine Datei, im Browser zu lesen
export-epub = E-Book
export-epub-about = EPUB, für E-Reader und die Apps, die sie lesen; der Reader setzt den Text
export-biblatex = Die Zitationen als Befehle von BibLaTeX behalten
export-biblatex-hint = Die Quellen werden neben der Datei in eine .bib-Datei geschrieben. Der Zitierstil ist dann der von BibLaTeX, der dem gewählten am nächsten kommt.

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = Aussehen
export-as-design = Wie das Design
# Every style by its name, and nothing said of how it looks.
export-plain = Schlicht
export-page = Seitengröße und Ränder
export-as-pages = Wie auf den Seiten
export-not-said = Nicht angegeben
export-edges = Kopf- und Fußzeile
export-none = Keine
export-breaks = Seitenumbrüche
export-columns = Spalten
export-columns-one = Eine
export-fields = Felder
export-as-fields = Als Felder
export-as-words = Als Wörter
export-notes = Anmerkungen am Rand
export-as-footnotes = Als Fußnoten
export-in-frames = In Rahmen
# What boxes show on the pages that the text does not hold.
export-boxes = Rahmen
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Nahe beim Text
# Each as paragraphs of the text.
export-boxes-text = Im Text
export-annotations = Randbemerkungen
export-left-out = Weggelassen
export-in-line = In der Zeile
# The lines are counted by the program that opens the file.
export-counted-word = Zeilennummern von Word
export-counted-writer = Zeilennummern von Writer
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Ort in der Zeile
export-before = Davor
export-after = Danach
export-set-off = Abgesetzt durch
export-tab = Tabulator
export-spaces = { $count ->
    [one] 1 Leerzeichen
   *[other] { $count } Leerzeichen
}
# The choices saved under a name, one for each who receives files.
export-set = Voreinstellung
export-set-none = Voreinstellungen
export-set-save = Speichern unter…
export-set-name = Name

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Als { $kind } exportieren
export-run = Exportieren…
export-working = Die Datei wird erzeugt…
export-failed = Die Datei konnte nicht erzeugt werden.
export-stop = Anhalten
export-stopped = Das Erzeugen wurde angehalten. Keine Datei wurde geschrieben.
# Under the name of the file that was made: another file made with it.
export-also = mit { $file }
export-missing = { $count ->
    [one] Ein zitiertes Werk wurde nicht gefunden und ist im Text markiert.
   *[other] { $count } zitierte Werke wurden nicht gefunden und sind im Text markiert.
}
export-show-in-folder = Im Ordner zeigen
export-open-failed = Die Datei konnte nicht geöffnet werden
export-folder-failed = Der Ordner konnte nicht geöffnet werden
export-another = Noch eines exportieren
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Eine Seite wird für den Druck vorbereitet…
   *[other] { $count } Seiten werden für den Druck vorbereitet…
}
export-print-failed = Die Seiten konnten nicht gedruckt werden

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Bestimmt für
# to be read on a screen and printed on one's own printer;
export-pdf-screen = Bildschirm
# to be printed on a printing press, in its inks;
export-pdf-press = Druckerei
# to be kept in an archive, unchanged for years.
export-pdf-archive = Archiv
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Druckmaschine
# Offset on coated paper, the usual in Europe.
export-press-coated = Gestrichenes Papier
export-press-coated-older = Gestrichenes Papier, älterer Standard
export-press-uncoated = Ungestrichenes Papier
export-press-uncoated-older = Ungestrichenes Papier, älterer Standard
export-press-yellowish = Ungestrichenes gelbliches Papier
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Rollenoffset, gestrichenes Papier
export-press-lightweight = Rollenoffset, leichtes gestrichenes Papier
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Tiefdruck, Zeitschriftenpapier
export-press-newsprint = Zeitungspapier
export-press-newsprint-america = Zeitungspapier, Nordamerika
export-press-coated-america = Gestrichenes Papier, Nordamerika
export-press-web-america = Rollenoffset, Nordamerika
export-press-web-america-lower = Rollenoffset, einfachere Qualität, Nordamerika
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = In Glaukopis enthalten
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Hinzugefügt
# A profile is the file in which a printer says how their press prints.
export-press-add = Profil hinzufügen…
export-press-add-title = Das Profil einer Druckmaschine hinzufügen
# The kind of file in the dialog that asks for one.
export-press-filter = Farbprofile
export-press-add-failed = Das Profil konnte nicht hinzugefügt werden.
export-marks-cut = Schnittmarken
export-marks-folds = Falzmarken
export-black-over = Schwarz überdrucken
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Beschnitt: { $mm } mm
export-past-none = Kein Beschnitt
export-lacks-looking = Die Seiten werden geprüft…
export-lacks-failed = Die Seiten konnten nicht geprüft werden.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] Seite { $pages }
   *[other] Seiten { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: Ein Bild, { $name }, hat { $dots } Punkte pro Zoll; eine Druckmaschine verlangt { $asked }.
export-lack-not-sharp-nameless = { $pages }: Ein Bild hat { $dots } Punkte pro Zoll; eine Druckmaschine verlangt { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: Etwas reicht bis an { $sides } der Seite, wo es keinen Beschnitt gibt.
export-lack-edge-nowhere = { $pages }: Etwas reicht bis an { $sides } der Seite, und die Seiten haben keinen Beschnitt.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }: Wörter reichen näher als { $mm } mm an { $sides } der Seite heran, wo sie beschnitten wird, und könnten abgeschnitten werden.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Seite { $page }: Der Rahmen von „{ $name }“ zeigt nicht seinen ganzen Text.
export-short-element-things = Seite { $page }: Der Rahmen von „{ $name }“ zeigt nicht alles, was darin ist.
# $kind: what the box has: table, formula or picture.
export-short-figure = Seite { $page }: { $kind ->
    [table] Eine Tabelle
    [formula] Eine Formel
   *[picture] Ein Bild
} in „{ $name }“ passt nicht in den Rahmen.
export-short-figure-nameless = Seite { $page }: { $kind ->
    [table] Eine Tabelle
    [formula] Eine Formel
   *[picture] Ein Bild
} passt nicht in den Rahmen.
export-short-box = Seite { $page }: Ein Rahmen zeigt nicht alles, was darin ist.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Seite { $page }: { $kind ->
    [table] Eine Tabelle
    [formula] Eine Formel
    [picture] Ein Bild
   *[text] Text
} in „{ $name }“ ragt über den Fuß der Seite hinaus.
export-short-past-nameless = Seite { $page }: { $kind ->
    [table] Eine Tabelle
    [formula] Eine Formel
    [picture] Ein Bild
   *[text] Text
} ragt über den Fuß der Seite hinaus.
export-short-past-turned = Seite { $page }: Eine gedrehte Tabelle in „{ $name }“ ragt seitlich über die Seite hinaus.
export-short-past-turned-nameless = Seite { $page }: Eine gedrehte Tabelle ragt seitlich über die Seite hinaus.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Seite { $page }: Eine Gleichung in „{ $name }“ ist breiter als ihr Rahmen und ragt seitlich über ihn hinaus.
export-short-past-wide-nameless = Seite { $page }: Eine Gleichung ist breiter als ihr Rahmen und ragt seitlich über ihn hinaus.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = Nicht alles wird gedruckt
export-short-print = Trotzdem drucken
export-side-top = die Oberkante
export-side-foot = die Unterkante
export-side-left = die linke Kante
export-side-right = die rechte Kante
# The edge away from the spine, of a page that faces another.
export-side-outer = die äußere Kante

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = Broschüre
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = Beidseitig drucken, über die kurze Kante gewendet.
export-booklet-title = Als Broschüre drucken
export-booklet-paper = Papier
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } mm
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = Die inneren Seiten zum Falz hin verschieben
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = Für eine Broschüre, die nach dem Heften beschnitten wird.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Angeben als
export-booklet-weight = Gewicht
export-booklet-thickness = Dicke
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = g/m²
export-booklet-setting = Die Seiten werden gesetzt…
export-booklet-failed = Die Seiten konnten nicht gesetzt werden.
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] Eine Seite auf einem Bogen
       *[other] { $pages } Seiten auf einem Bogen
    }
   *[other] { $pages } Seiten auf { $sheets } Bogen
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = Die Seiten werden auf { $percent } % ihrer Größe verkleinert, damit sie auf den halben Bogen passen.
export-booklet-empty = { $count ->
    [one] Eine leere Seite am Ende.
   *[other] { $count } leere Seiten am Ende.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = Die innersten Seiten werden { $mm } mm zum Falz hin verschoben.
export-booklet-printer = Der Drucker druckt
export-booklet-printer-both = Beidseitig
export-booklet-printer-one = Einseitig
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = Wählen Sie im Dialog des Druckers den beidseitigen Druck, über die kurze Kante gewendet.
export-booklet-fronts-first = Zuerst werden die Vorderseiten der Bogen gedruckt, dann die Rückseiten.
export-booklet-print = Drucken…
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = Die Vorderseiten sind gedruckt. Wenden Sie den Stapel, und legen Sie ihn wieder in den Drucker.
export-booklet-print-backs = Rückseiten drucken…
