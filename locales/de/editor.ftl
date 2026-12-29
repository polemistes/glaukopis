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
editor-verse = Vers
editor-speaker = Sprecher
editor-direction = Regieanweisung

## The bracket at the left of paragraphs of one kind standing together (a
## run), named by the kind; its menu says what is said of them.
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
editor-page-break = Seitenumbruch
editor-column-break = Spaltenumbruch
editor-paragraph-kind = Absatzart
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Absatzart: { $kind }

## The kind menu: the kinds written with those where the cursor is, the kinds at hand,
## the whole catalogue under "More…", and the layout that sets them at its foot.
## The words menu, with the kinds of words. And a kind of the writer's own, in its dialog.

editor-kinds-mixed = Gemischt
editor-kinds-make = Art anlegen…
editor-kinds-change-own = Eigene Art ändern…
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
editor-own-kind-look = Worin sie sich unterscheidet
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
editor-spelling-checked = Rechtschreibung · beim Schreiben geprüft
editor-spelling-unchecked = Rechtschreibung · nicht geprüft
editor-equation = Gleichung
editor-table = Tabelle…
editor-table-file = Tabelle aus einer Datei…
editor-formula = Formel
editor-pointer = Verweis…
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = Bild

## Choosing a work to cite.

editor-picker = Quelle wählen
editor-picker-placeholder = Zitieren: Autor, Titel, Jahr
editor-picker-search = Quellen durchsuchen
editor-picker-results = Quellen
editor-picker-in-project = In diesem Projekt
editor-picker-recent = Zuletzt hinzugefügt
editor-picker-empty = Ihre Bibliothek ist leer.
editor-picker-no-match = Nichts in Ihrer Bibliothek enthält diese Wörter.
editor-picker-type = Tippen Sie, um Ihre Bibliothek zu durchsuchen.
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
editor-citation-split = Die Wörter von der Zitation trennen
editor-citation-split-hint = Die Wörter davor und danach werden Text der Zeile, und jedes Werk eine eigene Zitation, mit seiner Seite und sonst nichts
editor-citation-not-in-library = Diese Quelle ist nicht in Ihrer Bibliothek.
editor-citation-edit-reference = Quelle bearbeiten
editor-citation-before = Davor
editor-citation-after = Danach
editor-citation-locator-kind = Art der Stelle
editor-citation-suppress-author = Der Autor steht in meinem Satz: nur das Jahr angeben
editor-citation-remove-work = Dieses Werk entfernen
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = Dort kann keine Zitation stehen
# The project keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = Die Quelle konnte nicht beim Projekt aufbewahrt werden
# Stands in the text in place of a citation of a work that is in neither the library nor the project.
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
editor-note-place = Wo die Anmerkung steht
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

## The numbering of lines, in two windows, and the side of the annotations (stage 2 of the contributors and the lines)

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Beginnt, wo die Zeile davor endete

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
editor-highlight-other = Andere Farbe…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Farbe der Markierung

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = Die Sprache des Dokuments

