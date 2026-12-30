# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Schreiben
editor-italic = Kursiv
editor-bold = Fett
editor-small-capitals = Kapitälchen
editor-superscript = Hochgestellt
editor-subscript = Tiefgestellt
editor-struck = Durchgestrichen
editor-quotation = Zitat
editor-list = Liste
editor-text = Text
editor-numbered-list = Nummerierte Liste
editor-todo = Aufgabe
editor-caption = Beschriftung
editor-table-caption = Tabellenbeschriftung
editor-verse = Vers
editor-speaker = Sprecher
editor-direction = Regieanweisung

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Diese Absätze auswählen
editor-run-to-text = Zu Text machen
editor-attribution = Zuschreibung
editor-epigraph = Motto
editor-headword = Stichwort
editor-gloss = Erklärung
editor-code = Code
editor-break = Zäsur
editor-draft = Arbeitsnotiz
editor-foreign = Fremdsprachig
editor-title-of-work = Werktitel
editor-term = Begriff
editor-mention = Erwähnung
editor-caption-number = Nummer der Beschriftung
editor-highlight = Markierung
editor-underline = Unterstrichen
editor-code-words = Code in der Zeile
editor-scene = Szenenüberschrift
editor-action = Handlung
editor-character = Figur
editor-dialogue = Dialog
editor-parenthetical = Sprechanweisung
editor-transition = Übergang
editor-comment = Kommentar
editor-parallel = Zwei Texte nebeneinander
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = Was kopiert wurde, kann hier nicht stehen
# The same of what was dragged there.
editor-dragged-cannot-stand = Was gezogen wurde, kann hier nicht stehen
editor-tab = Tabulator
editor-page-break = Seitenumbruch
editor-column-break = Spaltenumbruch
editor-paragraph-kind = Absatzart
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Absatzart: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = Andere Dokumenttypen
editor-kinds-mixed = Gemischt
editor-kinds-make = Art anlegen…
editor-kinds-change-own = Eigene Art ändern…
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Aussehen
editor-words-make = Art für Wörter anlegen…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Gewöhnliche Wörter
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Sprache
editor-language-of-text = Die eigene Sprache des Textes
editor-language-other = Andere Sprache…
editor-language-other-title = Die Sprache der Passage
editor-language-tag = Sprachkürzel
editor-language-no-tag = Das ist kein Sprachkürzel: ein Kürzel ist etwa „grc“, „la“ oder „de-CH“.
editor-language-unnamed = Eine Sprache, für die das System keinen Namen hat: das Kürzel wird bewahrt, wie es geschrieben ist.
editor-language-suggested = Oft zitierte Sprachen
editor-own-kind-new = Eine eigene Art
editor-own-kind-change = Art ändern
editor-own-kind-name = Name
editor-own-kind-name-taken = Eine Art dieses Namens gibt es schon.
editor-own-kind-based-on = Beruht auf
editor-own-kind-look = Aussehen
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = Beginnt mit
    .also = Bezeichnung, Nummer, Präfix, laufende Nummer
editor-kind-key = Taste
    .also = Tastenkombination, Tastatur
editor-kind-printed = Gedruckt
    .also = Notiz, Entwurf, verborgen
editor-kind-as-written = Wie geschrieben behalten
    .also = Code, wörtlich, Leerzeichen
editor-kind-menu = Menü der Absatzarten
editor-kind-words-menu = Menü der Arten von Wörtern
editor-own-kind-create = Anlegen
editor-own-kind-delete-title = Die Art „{ $name }“ löschen?
editor-own-kind-delete-message = { $count ->
    [0] Kein Text ist von ihr.
    [one] Was in einem Element von ihr ist, bleibt, wie es ist, und wird in Dokumenten als Text gesetzt.
   *[other] Was in { $count } Elementen von ihr ist, bleibt, wie es ist, und wird in Dokumenten als Text gesetzt.
}

## Citing, notes, and what is put into the text.

editor-note = Anmerkung
editor-insert = Einfügen
editor-insert-part = Teil
editor-spelling-checked = Rechtschreibung · beim Schreiben geprüft
editor-spelling-unchecked = Rechtschreibung · nicht geprüft
editor-equation = Gleichung
editor-table = Tabelle…
editor-table-file = Tabelle aus einer Datei…
editor-formula = Formel
editor-pointer = Verweis…
editor-target = Ziel für Verweise
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = Nummer
# Turned on, each press in the text puts the next number there.
editor-place-numbers = Nummern setzen
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = Aus allen dieser Art Nummern machen…
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = Aus allen dieser Art Nummern machen
editor-like-numbering = Nummerierung
editor-like-new = Neu
editor-like-belongs = Gehört zu
editor-like-found = { $count ->
    [one] Eine gefunden
   *[other] { $count } gefunden
}
# Ticks all that were found, or none of them.
editor-like-all = Alle
editor-like-none = Keine
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = Nicht der Reihe nach
editor-like-make = { $count ->
    [one] Eine Nummer anlegen
   *[other] { $count } Nummern anlegen
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name }: { $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = Bild

## Choosing a work to cite.

editor-picker = Quelle wählen
editor-picker-placeholder = Zitieren: Autor, Titel, Jahr
editor-picker-search = Quellen durchsuchen
editor-picker-results = Quellen
editor-picker-in-project = In diesem Dokument
editor-picker-recent = Zuletzt hinzugefügt
editor-picker-empty = Sie haben noch keine Quellen.
editor-picker-no-match = Keine Ihrer Quellen enthält diese Wörter.
editor-picker-type = Tippen Sie, um Ihre Quellen zu durchsuchen.
editor-picker-new = Neue Quelle…
editor-picker-import = Importieren…

## A citation, and each work in it.

editor-citation = Zitation
editor-citation-add = Werk hinzufügen
editor-citation-add-purpose = Der Zitation ein Werk hinzufügen
editor-citation-in-text = Autor im Text: Nagy (1979)
editor-citation-remove = Zitation entfernen
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = Zitation kopieren
editor-citation-split = Zitation aufteilen
editor-citation-split-hint = Die Wörter davor und danach werden Text der Zeile, und jedes Werk eine eigene Zitation, mit seiner Seite und sonst nichts
editor-citation-not-in-library = Diese Quelle haben Sie nicht.
editor-citation-edit-reference = Quelle bearbeiten
editor-citation-before = Davor
editor-citation-after = Danach
editor-citation-locator-kind = Stellenangabe
editor-citation-suppress-author = Autor weglassen
editor-citation-remove-work = Dieses Werk entfernen
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = Dort kann keine Zitation stehen
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = Die Quelle konnte nicht beim Dokument aufbewahrt werden
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [Quelle nicht gefunden]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (Zitation)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Seite
editor-locator-chapter = Kapitel
editor-locator-section = Abschnitt
editor-locator-paragraph = Absatz
editor-locator-line = Zeile
editor-locator-verse = Vers
editor-locator-book = Buch
editor-locator-volume = Band
editor-locator-part = Teil
editor-locator-column = Spalte
editor-locator-folio = Folio
editor-locator-figure = Abbildung
editor-locator-note = Anmerkung
editor-locator-number = Nummer
editor-locator-sub-verbo = Sub verbo

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Anmerkung { $number }
editor-note-place = Platzierung
editor-note-place-format = Wie der Dokumenttyp
editor-note-place-foot = Am Fuß der Seite
editor-note-place-end = Am Ende des Textes
editor-note-placeholder = Der Text der Anmerkung

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Art der Wörter
editor-words-kind-now = Art der Wörter: { $kind }
editor-marks = Auszeichnungen
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = Mehr
editor-marks-shown = Formatierungszeichen
editor-breaks = Umbrüche und Leerzeichen
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Eingabetaste
editor-enter-paragraph = Absatzumbruch
editor-enter-line = Zeilenumbruch
editor-image = Bild
# A name or a number that follows what it says: a menu of those there are.
editor-field = Feld

## The words beside a line, in the margin across from the numbers

editor-annotation = Randbemerkung
# In the right-click menu of the text.
editor-annotation-item = Randbemerkung…
# Its field, named by the margin that it stands in.
editor-annotation-right = Rechter Rand
editor-annotation-left = Linker Rand

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Beginnt, wo die Zeile davor endete

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = Hier neu beginnen

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = Beginn von { $name }
editor-numbering-stop = Ende von { $name }

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = Keine
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Gelb
editor-highlight-green = Grün
editor-highlight-blue = Blau
editor-highlight-pink = Rosa
editor-highlight-orange = Orange
editor-highlight-purple = Lila
editor-highlight-grey = Grau
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Weitere Farben…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Farbe der Markierung

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = Die Sprache des Dokuments
