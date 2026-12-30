# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Skrivning
editor-italic = Kursiv
editor-bold = Fed
editor-small-capitals = Kapitæler
editor-superscript = Hævet skrift
editor-subscript = Sænket skrift
editor-struck = Gennemstreget
editor-quotation = Citat
editor-list = Liste
editor-text = Tekst
editor-numbered-list = Nummereret liste
editor-todo = Gøremål
editor-caption = Billedtekst
editor-table-caption = Tabeltekst
editor-verse = Vers
editor-speaker = Taler
editor-direction = Regibemærkning

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Markér disse afsnit
editor-run-to-text = Gør det til tekst
editor-attribution = Kildeangivelse
editor-epigraph = Epigraf
editor-headword = Opslagsord
editor-gloss = Forklaring
editor-code = Kode
editor-break = Skille
editor-draft = Arbejdsnotat
editor-foreign = Andet sprog
editor-title-of-work = Titel på et værk
editor-term = Term
editor-mention = Omtalt ord
editor-caption-number = Billedtekstens nummer
editor-highlight = Fremhævning
editor-underline = Understreget
editor-code-words = Kode i linjen
editor-scene = Sceneoverskrift
editor-action = Handling
editor-character = Rolle
editor-dialogue = Replik
editor-parenthetical = Parentes
editor-transition = Overgang
editor-comment = Kommentar
editor-parallel = To tekster side om side
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = Det, der blev kopieret, kan ikke stå her
# The same of what was dragged there.
editor-dragged-cannot-stand = Det, der blev trukket, kan ikke stå her
editor-tab = Tabulator
editor-page-break = Sideskift
editor-column-break = Spalteskift
editor-paragraph-kind = Afsnittets art
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Afsnittets art: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = Andre dokumenttyper
editor-kinds-mixed = Blandet
editor-kinds-make = Lav en art…
editor-kinds-change-own = Ændr en af dine egne…
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Udseende
editor-words-make = Lav en art ord…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Almindelige ord
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Sprog
editor-language-of-text = Tekstens eget sprog
editor-language-other = Et andet sprog…
editor-language-other-title = Passagens sprog
editor-language-tag = Sprogkode
editor-language-no-tag = Det er ikke en sprogkode: en kode er f.eks. »grc«, »la« eller »de-CH«.
editor-language-unnamed = Et sprog, systemet ikke har noget navn for: koden bevares, som den er skrevet.
editor-language-suggested = Sprog, der ofte citeres
editor-own-kind-new = En egen art
editor-own-kind-change = Ændr arten
editor-own-kind-name = Navn
editor-own-kind-name-taken = Der er allerede en art med det navn.
editor-own-kind-based-on = Baseret på
editor-own-kind-look = Udseende
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = Begynder med
    .also = etiket, nummer, præfiks, løbenummer
editor-kind-key = Tast
    .also = genvej, tastatur
editor-kind-printed = Udskrives
    .also = note, udkast, skjult
editor-kind-as-written = Bevares som skrevet
    .also = kode, ordret, mellemrum
editor-kind-menu = Menuen Afsnittets art
editor-kind-words-menu = Menuen Ordenes art
editor-own-kind-create = Opret
editor-own-kind-delete-title = Slet arten »{ $name }«?
editor-own-kind-delete-message = { $count ->
    [0] Ingen tekst er af den.
    [one] Det, der er af den i ét element, bliver stående, som det er, og sættes som tekst i dokumenter.
   *[other] Det, der er af den i { $count } elementer, bliver stående, som det er, og sættes som tekst i dokumenter.
}

## Citing, notes, and what is put into the text.

editor-note = Note
editor-insert = Indsæt
editor-insert-part = Del
editor-spelling-checked = Stavning · kontrolleres, mens du skriver
editor-spelling-unchecked = Stavning · kontrolleres ikke
editor-equation = Ligning
editor-table = Tabel…
editor-table-file = Tabel fra en fil…
editor-formula = Formel
editor-pointer = Krydshenvisning…
editor-target = Mål for krydshenvisning
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = Nummer
# Turned on, each press in the text puts the next number there.
editor-place-numbers = Placer numre
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = Gør alle som dette til numre…
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = Gør alle som dette til numre
editor-like-numbering = Nummerering
editor-like-new = Ny
editor-like-belongs = Hører til
editor-like-found = { $count ->
    [one] Ét fundet
   *[other] { $count } fundet
}
# Ticks all that were found, or none of them.
editor-like-all = Alle
editor-like-none = Ingen
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = Ikke i rækkefølge
editor-like-make = { $count ->
    [one] Lav ét nummer
   *[other] Lav { $count } numre
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name }: { $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = billede

## Choosing a work to cite.

editor-picker = Vælg en reference
editor-picker-placeholder = Henvis til: forfatter, titel, år
editor-picker-search = Søg i referencerne
editor-picker-results = Referencer
editor-picker-in-project = I dette dokument
editor-picker-recent = Senest tilføjet
editor-picker-empty = Du har ingen referencer endnu.
editor-picker-no-match = Ingen af dine referencer indeholder disse ord.
editor-picker-type = Skriv for at søge i dine referencer.
editor-picker-new = Ny reference…
editor-picker-import = Importer…

## A citation, and each work in it.

editor-citation = Kildehenvisning
editor-citation-add = Tilføj et værk
editor-citation-add-purpose = Tilføj et værk til kildehenvisningen
editor-citation-in-text = Forfatteren i teksten: Nagy (1979)
editor-citation-remove = Fjern kildehenvisningen
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = Kopiér kildehenvisningen
editor-citation-split = Opdel kildehenvisningen
editor-citation-split-hint = Ordene før og efter bliver tekst i linjen, og hvert værk en kildehenvisning for sig, med sin side og intet andet
editor-citation-not-in-library = Du har ikke denne reference.
editor-citation-edit-reference = Rediger referencen
editor-citation-before = Før
editor-citation-after = Efter
editor-citation-locator-kind = Stedangivelse
editor-citation-suppress-author = Udelad forfatter
editor-citation-remove-work = Fjern dette værk
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = En kildehenvisning kan ikke stå der
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = Referencen kunne ikke gemmes med dokumentet
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [referencen blev ikke fundet]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (kildehenvisning)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Side
editor-locator-chapter = Kapitel
editor-locator-section = Paragraf
editor-locator-paragraph = Afsnit
editor-locator-line = Linje
editor-locator-verse = Vers
editor-locator-book = Bog
editor-locator-volume = Bind
editor-locator-part = Del
editor-locator-column = Spalte
editor-locator-folio = Folio
editor-locator-figure = Figur
editor-locator-note = Note
editor-locator-number = Nummer
editor-locator-sub-verbo = Sub verbo

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Note { $number }
editor-note-place = Placering
editor-note-place-format = Som dokumenttypen
editor-note-place-foot = Nederst på siden
editor-note-place-end = Sidst i teksten
editor-note-placeholder = Notens tekst

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Ordenes art
editor-words-kind-now = Ordenes art: { $kind }
editor-marks = Mærker
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = Mere
editor-marks-shown = Formateringstegn
editor-breaks = Skift og mellemrum
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Enter-tasten
editor-enter-paragraph = Afsnitsskift
editor-enter-line = Linjeskift
editor-image = Billede
# A name or a number that follows what it says: a menu of those there are.
editor-field = Felt

## The words beside a line, in the margin across from the numbers

editor-annotation = Bemærkning
# In the right-click menu of the text.
editor-annotation-item = Bemærkning…
# Its field, named by the margin that it stands in.
editor-annotation-right = Højre margen
editor-annotation-left = Venstre margen

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Begynder, hvor linjen før sluttede

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = Begynd forfra her

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = Start på { $name }
editor-numbering-stop = Slut på { $name }

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = Ingen
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Gul
editor-highlight-green = Grøn
editor-highlight-blue = Blå
editor-highlight-pink = Lyserød
editor-highlight-orange = Orange
editor-highlight-purple = Lilla
editor-highlight-grey = Grå
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Flere farver…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Fremhævningsfarve

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = Dokumentets sprog
