# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Schrijven
editor-italic = Cursief
editor-bold = Vet
editor-small-capitals = Klein kapitaal
editor-superscript = Superscript
editor-subscript = Subscript
editor-struck = Doorgehaald
editor-quotation = Citaat
editor-list = Lijst
editor-text = Tekst
editor-numbered-list = Genummerde lijst
editor-todo = Te doen
editor-caption = Bijschrift
editor-table-caption = Tabelbijschrift
editor-verse = Vers
editor-speaker = Spreker
editor-direction = Regieaanwijzing

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Deze alinea's selecteren
editor-run-to-text = Er tekst van maken
editor-attribution = Bronvermelding
editor-epigraph = Motto
editor-headword = Lemma
editor-gloss = Verklaring
editor-code = Code
editor-break = Scheiding
editor-draft = Kladnotitie
editor-foreign = Anderstalige woorden
editor-title-of-work = Titel van een werk
editor-term = Term
editor-mention = Vermelding
editor-caption-number = Nummer van het bijschrift
editor-highlight = Markering
editor-underline = Onderstreept
editor-code-words = Code in de regel
editor-scene = Scènekop
editor-action = Actie
editor-character = Personage
editor-dialogue = Dialoog
editor-parenthetical = Aanwijzing
editor-transition = Overgang
editor-comment = Opmerking
editor-parallel = Twee teksten naast elkaar
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = Wat is gekopieerd, kan hier niet staan
# The same of what was dragged there.
editor-dragged-cannot-stand = Wat is gesleept, kan hier niet staan
editor-tab = Tab
editor-page-break = Pagina-einde
editor-column-break = Kolomeinde
editor-paragraph-kind = Soort alinea
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Soort alinea: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = Andere documenttypen
editor-kinds-mixed = Gemengd
editor-kinds-make = Een soort maken…
editor-kinds-change-own = Een eigen soort wijzigen…
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Vormgeving
editor-words-make = Een soort woorden maken…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Gewone woorden
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Taal
editor-language-of-text = De eigen taal van de tekst
editor-language-other = Andere taal…
editor-language-other-title = De taal van de passage
editor-language-tag = Taalcode
editor-language-no-tag = Dat is geen taalcode: een taalcode is bijvoorbeeld ‘grc’, ‘la’ of ‘de-CH’.
editor-language-unnamed = Een taal waarvoor het systeem geen naam heeft: de code blijft zoals die is geschreven.
editor-language-suggested = Talen die vaak worden aangehaald
editor-own-kind-new = Een eigen soort
editor-own-kind-change = De soort wijzigen
editor-own-kind-name = Naam
editor-own-kind-name-taken = Er is al een soort met die naam.
editor-own-kind-based-on = Gebaseerd op
editor-own-kind-look = Vormgeving
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = Begint met
    .also = label, nummer, voorvoegsel, volgnummer
editor-kind-key = Toets
    .also = sneltoets, toetsenbord
editor-kind-printed = Afgedrukt
    .also = notitie, klad, verborgen
editor-kind-as-written = Behouden zoals geschreven
    .also = code, letterlijk, spaties
editor-kind-menu = Menu Soort alinea
editor-kind-words-menu = Menu Soort woorden
editor-own-kind-create = Aanmaken
editor-own-kind-delete-title = De soort ‘{ $name }’ wissen?
editor-own-kind-delete-message = { $count ->
    [0] Er is geen tekst van deze soort.
    [one] Wat ervan in één element staat, blijft zoals het is, en wordt in documenten als tekst gezet.
   *[other] Wat ervan in { $count } elementen staat, blijft zoals het is, en wordt in documenten als tekst gezet.
}

## Citing, notes, and what is put into the text.

editor-note = Noot
editor-insert = Invoegen
editor-insert-part = Onderdeel
editor-spelling-checked = Spelling · gecontroleerd terwijl je schrijft
editor-spelling-unchecked = Spelling · niet gecontroleerd
editor-equation = Vergelijking
editor-table = Tabel…
editor-table-file = Tabel uit een bestand…
editor-formula = Formule
editor-pointer = Kruisverwijzing…
editor-target = Doel van een kruisverwijzing
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = Nummer
# Turned on, each press in the text puts the next number there.
editor-place-numbers = Nummers plaatsen
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = Alle soortgelijke in nummers omzetten…
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = Alle soortgelijke in nummers omzetten
editor-like-numbering = Nummering
editor-like-new = Nieuw
editor-like-belongs = Hoort bij
editor-like-found = { $count ->
    [one] Eén gevonden
   *[other] { $count } gevonden
}
# Ticks all that were found, or none of them.
editor-like-all = Alle
editor-like-none = Geen
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = Niet op volgorde
editor-like-make = { $count ->
    [one] Eén nummer maken
   *[other] { $count } nummers maken
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name }: { $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = afbeelding

## Choosing a work to cite.

editor-picker = Kies een referentie
editor-picker-placeholder = Citeren: auteur, titel, jaar
editor-picker-search = Referenties zoeken
editor-picker-results = Referenties
editor-picker-in-project = In dit document
editor-picker-recent = Onlangs toegevoegd
editor-picker-empty = Je hebt nog geen referenties.
editor-picker-no-match = Geen van je referenties bevat deze woorden.
editor-picker-type = Typ om in je referenties te zoeken.
editor-picker-new = Nieuwe referentie…
editor-picker-import = Importeren…

## A citation, and each work in it.

editor-citation = Verwijzing
editor-citation-add = Een werk toevoegen
editor-citation-add-purpose = Een werk aan de verwijzing toevoegen
editor-citation-in-text = Auteur in de tekst: Nagy (1979)
editor-citation-remove = De verwijzing verwijderen
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = De verwijzing kopiëren
editor-citation-split = De verwijzing splitsen
editor-citation-split-hint = De woorden ervoor en erna worden tekst van de regel, en elk werk een eigen verwijzing, met zijn pagina en niets anders
editor-citation-not-in-library = Deze referentie heb je niet.
editor-citation-edit-reference = De referentie bewerken
editor-citation-before = Ervoor
editor-citation-after = Erna
editor-citation-locator-kind = Vindplaats
editor-citation-suppress-author = Auteur weglaten
editor-citation-remove-work = Dit werk verwijderen
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = Daar kan geen verwijzing staan
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = De referentie kon niet bij het document worden bewaard
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [referentie niet gevonden]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (verwijzing)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Pagina
editor-locator-chapter = Hoofdstuk
editor-locator-section = Paragraaf
editor-locator-paragraph = Alinea
editor-locator-line = Regel
editor-locator-verse = Vers
editor-locator-book = Boek
editor-locator-volume = Deel
editor-locator-part = Gedeelte
editor-locator-column = Kolom
editor-locator-folio = Folio
editor-locator-figure = Figuur
editor-locator-note = Noot
editor-locator-number = Nummer
editor-locator-sub-verbo = Sub verbo

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Noot { $number }
editor-note-place = Plaatsing
editor-note-place-format = Zoals het documenttype
editor-note-place-foot = Onderaan de pagina
editor-note-place-end = Aan het eind van de tekst
editor-note-placeholder = De tekst van de noot

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Soort woorden
editor-words-kind-now = Soort woorden: { $kind }
editor-marks = Tekenopmaak
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = Meer
editor-marks-shown = Opmaakmarkeringen
editor-breaks = Einden en witruimte
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Entertoets
editor-enter-paragraph = Alinea-einde
editor-enter-line = Regeleinde
editor-image = Afbeelding
# A name or a number that follows what it says: a menu of those there are.
editor-field = Veld

## The words beside a line, in the margin across from the numbers

editor-annotation = Kanttekening
# In the right-click menu of the text.
editor-annotation-item = Kanttekening…
# Its field, named by the margin that it stands in.
editor-annotation-right = Rechtermarge
editor-annotation-left = Linkermarge

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Begint waar de vorige regel eindigde

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = Hier opnieuw beginnen

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = Begin van { $name }
editor-numbering-stop = Einde van { $name }

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = Geen
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Geel
editor-highlight-green = Groen
editor-highlight-blue = Blauw
editor-highlight-pink = Roze
editor-highlight-orange = Oranje
editor-highlight-purple = Paars
editor-highlight-grey = Grijs
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Meer kleuren…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Markeringskleur

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = De taal van het document
