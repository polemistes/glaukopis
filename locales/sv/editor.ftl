# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Skrivning
editor-italic = Kursiv
editor-bold = Fet
editor-small-capitals = Kapitäler
editor-superscript = Upphöjd
editor-subscript = Nedsänkt
editor-struck = Genomstruken
editor-quotation = Citat
editor-list = Lista
editor-text = Text
editor-numbered-list = Numrerad lista
editor-todo = Att göra
editor-caption = Bildtext
editor-table-caption = Tabelltext
editor-verse = Vers
editor-speaker = Talare
editor-direction = Scenanvisning

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Markera de här styckena
editor-run-to-text = Gör det till text
editor-attribution = Källa
editor-epigraph = Motto
editor-headword = Uppslagsord
editor-gloss = Förklaring
editor-code = Kod
editor-break = Avdelare
editor-draft = Arbetsanteckning
editor-foreign = Främmande ord
editor-title-of-work = Verktitel
editor-term = Term
editor-mention = Omnämnande
editor-caption-number = Bildtextens nummer
editor-highlight = Överstrykning
editor-underline = Understruken
editor-code-words = Kod i raden
editor-scene = Scenrubrik
editor-action = Handling
editor-character = Rollfigur
editor-dialogue = Dialog
editor-parenthetical = Parentes
editor-transition = Övergång
editor-comment = Kommentar
editor-parallel = Två texter sida vid sida
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = Det som kopierades kan inte stå här
# The same of what was dragged there.
editor-dragged-cannot-stand = Det som drogs hit kan inte stå här
editor-tab = Tabb
editor-page-break = Sidbrytning
editor-column-break = Spaltbrytning
editor-paragraph-kind = Slag av stycke
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Slag av stycke: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = Andra dokumenttyper
editor-kinds-mixed = Blandat
editor-kinds-make = Skapa ett slag…
editor-kinds-change-own = Ändra ett eget slag…
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Utseende
editor-words-make = Skapa ett slag av ord…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Vanliga ord
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Språk
editor-language-of-text = Textens eget språk
editor-language-other = Ett annat språk…
editor-language-other-title = Passagens språk
editor-language-tag = Språkkod
editor-language-no-tag = Det är ingen språkkod: en kod är till exempel ”grc”, ”la” eller ”de-CH”.
editor-language-unnamed = Ett språk som systemet inte har något namn för: koden behålls som den är skriven.
editor-language-suggested = Språk som ofta citeras
editor-own-kind-new = Ett eget slag
editor-own-kind-change = Ändra slaget
editor-own-kind-name = Namn
editor-own-kind-name-taken = Det finns redan ett slag med det namnet.
editor-own-kind-based-on = Bygger på
editor-own-kind-look = Utseende
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = Börjar med
    .also = etikett, nummer, prefix, löpnummer
editor-kind-key = Tangent
    .also = kortkommando, tangentbord
editor-kind-printed = Skrivs ut
    .also = anteckning, utkast, dold
editor-kind-as-written = Behålls som det skrivs
    .also = kod, ordagrant, mellanslag
editor-kind-menu = Menyn Slag av stycke
editor-kind-words-menu = Menyn Slag av ord
editor-own-kind-create = Skapa
editor-own-kind-delete-title = Radera slaget ”{ $name }”?
editor-own-kind-delete-message = { $count ->
    [0] Ingen text är av det.
    [one] Det som är av det i ett element står kvar som det är, och sätts som text i dokument.
   *[other] Det som är av det i { $count } element står kvar som det är, och sätts som text i dokument.
}

## Citing, notes, and what is put into the text.

editor-note = Not
editor-insert = Infoga
editor-insert-part = Del
editor-spelling-checked = Stavning · kontrolleras medan du skriver
editor-spelling-unchecked = Stavning · kontrolleras inte
editor-equation = Ekvation
editor-table = Tabell…
editor-table-file = Tabell från en fil…
editor-formula = Formel
editor-pointer = Korshänvisning…
editor-target = Mål för korshänvisning
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = Nummer
# Turned on, each press in the text puts the next number there.
editor-place-numbers = Sätt ut nummer
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = Gör alla sådana till nummer…
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = Gör alla sådana till nummer
editor-like-numbering = Numrering
editor-like-new = Ny
editor-like-belongs = Hör till
editor-like-found = { $count ->
    [one] Ett hittat
   *[other] { $count } hittade
}
# Ticks all that were found, or none of them.
editor-like-all = Alla
editor-like-none = Inga
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = Inte i ordning
editor-like-make = { $count ->
    [one] Skapa ett nummer
   *[other] Skapa { $count } nummer
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name }: { $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = bild

## Choosing a work to cite.

editor-picker = Välj en referens
editor-picker-placeholder = Hänvisa: författare, titel, år
editor-picker-search = Sök referenser
editor-picker-results = Referenser
editor-picker-in-project = I det här dokumentet
editor-picker-recent = Nyligen tillagda
editor-picker-empty = Du har inga referenser än.
editor-picker-no-match = Ingen av dina referenser innehåller de här orden.
editor-picker-type = Skriv för att söka bland dina referenser.
editor-picker-new = Ny referens…
editor-picker-import = Importera…

## A citation, and each work in it.

editor-citation = Källhänvisning
editor-citation-add = Lägg till ett verk
editor-citation-add-purpose = Lägg till ett verk i källhänvisningen
editor-citation-in-text = Författaren i texten: Nagy (1979)
editor-citation-remove = Ta bort källhänvisningen
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = Kopiera källhänvisningen
editor-citation-split = Dela källhänvisningen
editor-citation-split-hint = Orden före och efter blir text i raden, och varje verk en egen källhänvisning, med sin sida och inget annat
editor-citation-not-in-library = Du har inte den här referensen.
editor-citation-edit-reference = Redigera referensen
editor-citation-before = Före
editor-citation-after = Efter
editor-citation-locator-kind = Ställe
editor-citation-suppress-author = Utelämna författaren
editor-citation-remove-work = Ta bort det här verket
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = En källhänvisning kan inte stå där
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = Referensen kunde inte sparas med dokumentet
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [referensen hittades inte]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (källhänvisning)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Sida
editor-locator-chapter = Kapitel
editor-locator-section = Avsnitt
editor-locator-paragraph = Stycke
editor-locator-line = Rad
editor-locator-verse = Vers
editor-locator-book = Bok
editor-locator-volume = Band
editor-locator-part = Del
editor-locator-column = Spalt
editor-locator-folio = Folio
editor-locator-figure = Figur
editor-locator-note = Not
editor-locator-number = Nummer
editor-locator-sub-verbo = Sub verbo

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Not { $number }
editor-note-place = Placering
editor-note-place-format = Som dokumenttypen
editor-note-place-foot = Längst ner på sidan
editor-note-place-end = I slutet av texten
editor-note-placeholder = Notens text

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Slag av ord
editor-words-kind-now = Slag av ord: { $kind }
editor-marks = Märkning
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = Mer
editor-marks-shown = Osynliga tecken
editor-breaks = Brytningar och mellanrum
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Returtangenten
editor-enter-paragraph = Styckebrytning
editor-enter-line = Radbrytning
editor-image = Bild
# A name or a number that follows what it says: a menu of those there are.
editor-field = Fält

## The words beside a line, in the margin across from the numbers

editor-annotation = Anmärkning
# In the right-click menu of the text.
editor-annotation-item = Anmärkning…
# Its field, named by the margin that it stands in.
editor-annotation-right = Högermarginal
editor-annotation-left = Vänstermarginal

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Börjar där föregående rad slutade

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = Börja om här

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = Början av { $name }
editor-numbering-stop = Slutet av { $name }

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = Ingen
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Gul
editor-highlight-green = Grön
editor-highlight-blue = Blå
editor-highlight-pink = Rosa
editor-highlight-orange = Orange
editor-highlight-purple = Lila
editor-highlight-grey = Grå
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Fler färger…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Överstrykningsfärg

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = Dokumentets språk
