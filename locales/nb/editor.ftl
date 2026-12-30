# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Skriving
editor-italic = Kursiv
editor-bold = Fet
editor-small-capitals = Kapitéler
editor-superscript = Hevet skrift
editor-subscript = Senket skrift
editor-struck = Gjennomstreket
editor-quotation = Sitat
editor-list = Liste
editor-text = Tekst
editor-numbered-list = Nummerert liste
editor-todo = Gjøremål
editor-caption = Bildetekst
editor-table-caption = Tabelltekst
editor-verse = Vers
editor-speaker = Taler
editor-direction = Sceneanvisning

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Merk disse avsnittene
editor-run-to-text = Gjør det til tekst
editor-attribution = Kildeangivelse
editor-epigraph = Epigraf
editor-headword = Oppslagsord
editor-gloss = Forklaring
editor-code = Kode
editor-break = Skille
editor-draft = Kladd
editor-foreign = Annet språk
editor-title-of-work = Tittel på et verk
editor-term = Term
editor-mention = Omtalt ord
editor-caption-number = Bildetekstnummer
editor-highlight = Utheving
editor-underline = Understreket
editor-code-words = Kode i linjen
editor-scene = Sceneoverskrift
editor-action = Handling
editor-character = Rolle
editor-dialogue = Replikk
editor-parenthetical = Parentes
editor-transition = Overgang
editor-comment = Kommentar
editor-parallel = To tekster side om side
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = Det som ble kopiert, kan ikke stå her
# The same of what was dragged there.
editor-dragged-cannot-stand = Det som ble dratt hit, kan ikke stå her
editor-tab = Tabulator
editor-page-break = Sideskift
editor-column-break = Spalteskift
editor-paragraph-kind = Avsnittstype
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Avsnittstype: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = Andre dokumenttyper
editor-kinds-mixed = Blandet
editor-kinds-make = Lag en avsnittstype …
editor-kinds-change-own = Endre en av dine egne …
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Utseende
editor-words-make = Lag en ordtype …
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Vanlige ord
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Språk
editor-language-of-text = Tekstens eget språk
editor-language-other = Annet språk …
editor-language-other-title = Språket i dette stykket
editor-language-tag = Språkkode
editor-language-no-tag = Det er ikke en språkkode: en kode er for eksempel «grc», «la» eller «de-CH».
editor-language-unnamed = Et språk systemet ikke har navn på: koden beholdes slik den er skrevet.
editor-language-suggested = Språk som ofte siteres
editor-own-kind-new = En egen type
editor-own-kind-change = Endre typen
editor-own-kind-name = Navn
editor-own-kind-name-taken = Det finnes alt en type med det navnet.
editor-own-kind-based-on = Basert på
editor-own-kind-look = Utseende
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = Begynner med
    .also = etikett, nummer, forstavelse, teller
editor-kind-key = Tast
    .also = snarvei, hurtigtast, tastatur
editor-kind-printed = Skrives ut
    .also = notat, kladd, skjult
editor-kind-as-written = Beholdes som skrevet
    .also = kode, ordrett, mellomrom
editor-kind-menu = Menyen Avsnittstype
editor-kind-words-menu = Menyen Ordtype
editor-own-kind-create = Opprett
editor-own-kind-delete-title = Slette typen «{ $name }»?
editor-own-kind-delete-message = { $count ->
    [0] Ingen tekst er av denne typen.
    [one] Det som er av denne typen i ett element, blir stående som det er, og settes som tekst i dokumenter.
   *[other] Det som er av denne typen i { $count } elementer, blir stående som det er, og settes som tekst i dokumenter.
}

## Citing, notes, and what is put into the text.

editor-note = Note
editor-insert = Sett inn
editor-insert-part = Del
editor-spelling-checked = Staving · kontrolleres mens du skriver
editor-spelling-unchecked = Staving · kontrolleres ikke
editor-equation = Ligning
editor-table = Tabell …
editor-table-file = Tabell fra en fil …
editor-formula = Formel
editor-pointer = Kryssreferanse …
editor-target = Mål for kryssreferanse
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = Nummer
# Turned on, each press in the text puts the next number there.
editor-place-numbers = Plasser numre
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = Gjør alle slike til numre …
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = Gjør alle slike til numre
editor-like-numbering = Nummerering
editor-like-new = Ny
editor-like-belongs = Hører til
editor-like-found = { $count ->
    [one] Ett funnet
   *[other] { $count } funnet
}
# Ticks all that were found, or none of them.
editor-like-all = Alle
editor-like-none = Ingen
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = Ikke i rekkefølge
editor-like-make = { $count ->
    [one] Lag ett nummer
   *[other] Lag { $count } numre
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name }: { $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = bilde

## Choosing a work to cite.

editor-picker = Velg en referanse
editor-picker-placeholder = Henvis til: forfatter, tittel, år
editor-picker-search = Søk i referansene
editor-picker-results = Referanser
editor-picker-in-project = I dette dokumentet
editor-picker-recent = Nylig lagt til
editor-picker-empty = Du har ingen referanser ennå.
editor-picker-no-match = Ingen av referansene dine inneholder disse ordene.
editor-picker-type = Skriv for å søke i referansene dine.
editor-picker-new = Ny referanse …
editor-picker-import = Importer …

## A citation, and each work in it.

editor-citation = Kildehenvisning
editor-citation-add = Legg til verk
editor-citation-add-purpose = Legg til et verk i kildehenvisningen
editor-citation-in-text = Forfatter i teksten: Nagy (1979)
editor-citation-remove = Fjern kildehenvisningen
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = Kopier kildehenvisningen
editor-citation-split = Del kildehenvisningen
editor-citation-split-hint = Ordene før og etter blir tekst i linjen, og hvert verk blir en kildehenvisning for seg, med sidetallet sitt og ikke noe annet
editor-citation-not-in-library = Du har ikke denne referansen.
editor-citation-edit-reference = Rediger referansen
editor-citation-before = Tekst foran
editor-citation-after = Tekst etter
editor-citation-locator-kind = Sted i verket
editor-citation-suppress-author = Utelat forfatter
editor-citation-remove-work = Fjern dette verket
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = En kildehenvisning kan ikke stå der
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = Referansen kunne ikke tas vare på i dokumentet
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [referansen ble ikke funnet]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (kildehenvisning)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Side
editor-locator-chapter = Kapittel
editor-locator-section = Paragraf
editor-locator-paragraph = Avsnitt
editor-locator-line = Linje
editor-locator-verse = Vers
editor-locator-book = Bok
editor-locator-volume = Bind
editor-locator-part = Del
editor-locator-column = Kolonne
editor-locator-folio = Folio
editor-locator-figure = Figur
editor-locator-note = Note
editor-locator-number = Nummer
editor-locator-sub-verbo = Sub verbo

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Note { $number }
editor-note-place = Plassering
editor-note-place-format = Som dokumenttypen
editor-note-place-foot = Nederst på siden
editor-note-place-end = Til slutt i teksten
editor-note-placeholder = Teksten i noten

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Ordtype
editor-words-kind-now = Ordtype: { $kind }
editor-marks = Markeringer
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = Mer
editor-marks-shown = Formateringsmerker
editor-breaks = Skift og mellomrom
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Enter-tasten
editor-enter-paragraph = Avsnittsskift
editor-enter-line = Linjeskift
editor-image = Bilde
# A name or a number that follows what it says: a menu of those there are.
editor-field = Felt

## The words beside a line, in the margin across from the numbers

editor-annotation = Merknad
# In the right-click menu of the text.
editor-annotation-item = Merknad …
# Its field, named by the margin that it stands in.
editor-annotation-right = Høyre marg
editor-annotation-left = Venstre marg

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Begynner der linjen før sluttet

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = Begynn på nytt her

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = Start på { $name }
editor-numbering-stop = Slutt på { $name }

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = Ingen
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Gul
editor-highlight-green = Grønn
editor-highlight-blue = Blå
editor-highlight-pink = Rosa
editor-highlight-orange = Oransje
editor-highlight-purple = Lilla
editor-highlight-grey = Grå
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Flere farger …
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Uthevingsfarge

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = Språket i dokumentet
