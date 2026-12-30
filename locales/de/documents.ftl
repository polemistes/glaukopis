# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Eine Datei zum Einlesen
documents-filter = Textdateien
documents-filter-all = Alle Dateien
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = In „{ $name }“ importieren
documents-title-element = In dieses Element importieren
documents-title-project = Dokument importieren
documents-reading = { $file } wird gelesen…
documents-no-pandoc = Dateien dieser Art liest Pandoc, das nicht installiert ist oder nicht gefunden wurde. Wo es ist, kann in den Einstellungen angegeben werden.
documents-unread = Die Datei konnte nicht gelesen werden.
documents-title = Titel
# What a document made of a file is called when the file has no title.
documents-untitled = Ohne Titel

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Dokumenttyp
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Überschrift { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = Die Nummern weglassen ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = kein Name

## What the file holds, under the number of each.

documents-parts = { $count ->
    [one] Teil
   *[other] Teile
}
documents-words = { $count ->
    [one] Wort
   *[other] Wörter
}
documents-notes = { $count ->
    [one] Anmerkung
   *[other] Anmerkungen
}
documents-figures = { $count ->
    [one] Bild
   *[other] Bilder
}
documents-tables = { $count ->
    [one] Tabelle
   *[other] Tabellen
}
documents-equations = { $count ->
    [one] Gleichung
   *[other] Gleichungen
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = Werke unter Ihren Quellen werden { $cited ->
        [1] einmal
        [2] zweimal
       *[other] { $cited }-mal
    } zitiert.
documents-cited-not-in-library = Werke, die nicht unter Ihren Quellen sind, werden { $missing ->
        [1] einmal
        [2] zweimal
       *[other] { $missing }-mal
    } zitiert.
documents-cited-both = Werke unter Ihren Quellen werden { $cited ->
        [1] einmal
        [2] zweimal
       *[other] { $cited }-mal
    } zitiert, Werke, die nicht darunter sind, { $missing ->
        [1] einmal
        [2] zweimal
       *[other] { $missing }-mal
    }.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] Eine Zitation wurde gefunden.
   *[other] { $count } Zitationen wurden gefunden.
}
documents-found-made = { $count ->
    [one] Eine Zitation wurde gefunden, erzeugt von einem Literaturverwaltungsprogramm.
   *[other] { $count } Zitationen wurden gefunden, alle erzeugt von einem Literaturverwaltungsprogramm.
}
documents-found-some-made = { $count } Zitationen wurden gefunden, { $made } davon erzeugt von einem Literaturverwaltungsprogramm.
documents-at-once = Zitationen aus Zotero umwandeln, deren Werke unter Ihren Quellen sind
documents-go-through-element = Die Zitationen durchgehen, sobald die Datei eingelesen ist
documents-go-through-project = Die Zitationen durchgehen, sobald das Dokument angelegt ist

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Hinweise
documents-making = Die Datei wird eingelesen…
documents-make-element = Importieren
documents-make-project = Dokument anlegen
documents-failed = Die Datei konnte nicht eingelesen werden.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Von { $name }
