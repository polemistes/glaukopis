# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Skriving
editor-italic = Kursiv
editor-bold = Feit
editor-small-capitals = Kapitélar
editor-superscript = Heva skrift
editor-subscript = Senka skrift
editor-struck = Gjennomstreka
editor-quotation = Sitat
editor-list = Liste
editor-text = Tekst
editor-numbered-list = Nummerert liste
editor-todo = Gjeremål
editor-caption = Bilettekst
editor-table-caption = Tabelltekst
editor-verse = Vers
editor-speaker = Talar
editor-direction = Sceneanvising

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Merk desse avsnitta
editor-run-to-text = Gjer det til tekst
editor-attribution = Kjelde
editor-epigraph = Epigraf
editor-headword = Oppslagsord
editor-gloss = Forklaring
editor-code = Kode
editor-break = Skilje
editor-draft = Kladd
editor-foreign = Anna språk
editor-title-of-work = Tittel på eit verk
editor-term = Term
editor-mention = Omtala ord
editor-caption-number = Bilettekstnummer
editor-highlight = Utheving
editor-underline = Understreka
editor-code-words = Kode i linja
editor-scene = Sceneoverskrift
editor-action = Handling
editor-character = Rolle
editor-dialogue = Replikk
editor-parenthetical = Parentes
editor-transition = Overgang
editor-comment = Kommentar
editor-parallel = To tekstar side om side
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = Det som vart kopiert, kan ikkje stå her
# The same of what was dragged there.
editor-dragged-cannot-stand = Det som vart drege hit, kan ikkje stå her
editor-tab = Tabulator
editor-page-break = Sideskift
editor-column-break = Spalteskift
editor-paragraph-kind = Slag avsnitt
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Slag avsnitt: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = Andre dokumenttypar
editor-kinds-mixed = Blanda
editor-kinds-make = Lag eit slag …
editor-kinds-change-own = Endre eitt av dine eigne …
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Utsjånad
editor-words-make = Lag eit slag ord …
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Vanlege ord
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Språk
editor-language-of-text = Same språk som teksten
editor-language-other = Anna språk …
editor-language-other-title = Språket i stykket
editor-language-tag = Språkkode
editor-language-no-tag = Det er ikkje ein språkkode: ein kode er til dømes «grc», «la» eller «de-CH».
editor-language-unnamed = Eit språk systemet ikkje har namn på: koden blir ståande slik den er skriven.
editor-language-suggested = Språk som ofte blir siterte
editor-own-kind-new = Eit eige slag
editor-own-kind-change = Endre slaget
editor-own-kind-name = Namn
editor-own-kind-name-taken = Det finst alt eit slag med det namnet.
editor-own-kind-based-on = Basert på
editor-own-kind-look = Utsjånad
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = Byrjar med
    .also = etikett, nummer, forstaving, teljar
editor-kind-key = Tast
    .also = snarveg, hurtigtast, tastatur
editor-kind-printed = Blir skrive ut
    .also = notat, kladd, gøymd
editor-kind-as-written = Blir ståande som skrive
    .also = kode, ordrett, mellomrom
editor-kind-menu = Menyen Slag avsnitt
editor-kind-words-menu = Menyen Slag ord
editor-own-kind-create = Opprett
editor-own-kind-delete-title = Slette slaget «{ $name }»?
editor-own-kind-delete-message = { $count ->
    [0] Ingen tekst er av det.
    [one] Det som er av det i eitt element, blir ståande som det er, og blir sett som tekst i dokument.
   *[other] Det som er av det i { $count } element, blir ståande som det er, og blir sett som tekst i dokument.
}

## Citing, notes, and what is put into the text.

editor-note = Note
editor-insert = Set inn
editor-insert-part = Del
editor-spelling-checked = Staving · kontrollert medan du skriv
editor-spelling-unchecked = Staving · ikkje kontrollert
editor-equation = Likning
editor-table = Tabell …
editor-table-file = Tabell frå ei fil …
editor-formula = Formel
editor-pointer = Kryssreferanse …
editor-target = Mål for kryssreferanse
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = Nummer
# Turned on, each press in the text puts the next number there.
editor-place-numbers = Plasser nummer
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = Gjer alle slike til nummer …
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = Gjer alle slike til nummer
editor-like-numbering = Nummerering
editor-like-new = Ny
editor-like-belongs = Høyrer til
editor-like-found = { $count ->
    [one] Eitt funne
   *[other] { $count } funne
}
# Ticks all that were found, or none of them.
editor-like-all = Alle
editor-like-none = Ingen
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = Ikkje i rekkjefølgje
editor-like-make = { $count ->
    [one] Lag eitt nummer
   *[other] Lag { $count } nummer
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name }: { $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = bilete

## Choosing a work to cite.

editor-picker = Vel ein referanse
editor-picker-placeholder = Vis til: forfattar, tittel, år
editor-picker-search = Søk i referansane
editor-picker-results = Referansar
editor-picker-in-project = I dette dokumentet
editor-picker-recent = Nyleg lagde til
editor-picker-empty = Du har ingen referansar enno.
editor-picker-no-match = Ingen av referansane dine inneheld desse orda.
editor-picker-type = Skriv for å søkje i referansane dine.
editor-picker-new = Ny referanse …
editor-picker-import = Importer …

## A citation, and each work in it.

editor-citation = Kjeldetilvising
editor-citation-add = Legg til verk
editor-citation-add-purpose = Legg til eit verk i kjeldetilvisinga
editor-citation-in-text = Forfattar i teksten: Nagy (1979)
editor-citation-remove = Fjern kjeldetilvisinga
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = Kopier kjeldetilvisinga
editor-citation-split = Del kjeldetilvisinga
editor-citation-split-hint = Orda før og etter blir tekst i linja, og kvart verk blir ei kjeldetilvising for seg, med sidetalet sitt og ikkje noko anna
editor-citation-not-in-library = Du har ikkje denne referansen.
editor-citation-edit-reference = Rediger referansen
editor-citation-before = Tekst framfor
editor-citation-after = Tekst etter
editor-citation-locator-kind = Stad i verket
editor-citation-suppress-author = Utelat forfattar
editor-citation-remove-work = Fjern dette verket
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = Ei kjeldetilvising kan ikkje stå der
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = Referansen kunne ikkje takast vare på i dokumentet
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [fann ikkje referansen]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (kjeldetilvising)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Side
editor-locator-chapter = Kapittel
editor-locator-section = Paragraf
editor-locator-paragraph = Avsnitt
editor-locator-line = Linje
editor-locator-verse = Vers
editor-locator-book = Bok
editor-locator-volume = Band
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
editor-note-place-foot = Nedst på sida
editor-note-place-end = Til slutt i teksten
editor-note-placeholder = Teksten i noten

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Slag ord
editor-words-kind-now = Slag ord: { $kind }
editor-marks = Merke
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = Meir
editor-marks-shown = Formateringsmerke
editor-breaks = Skift og mellomrom
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Enter-tasten
editor-enter-paragraph = Avsnittsskift
editor-enter-line = Linjeskift
editor-image = Bilete
# A name or a number that follows what it says: a menu of those there are.
editor-field = Felt

## The words beside a line, in the margin across from the numbers

editor-annotation = Merknad
# In the right-click menu of the text.
editor-annotation-item = Merknad …
# Its field, named by the margin that it stands in.
editor-annotation-right = Høgre marg
editor-annotation-left = Venstre marg

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Byrjar der linja før slutta

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = Byrj på nytt her

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = Start på { $name }
editor-numbering-stop = Slutt på { $name }

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = Ingen
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Gul
editor-highlight-green = Grøn
editor-highlight-blue = Blå
editor-highlight-pink = Rosa
editor-highlight-orange = Oransje
editor-highlight-purple = Lilla
editor-highlight-grey = Grå
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Fleire fargar …
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Uthevingsfarge

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = Språket i dokumentet
