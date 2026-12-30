# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Scriere
editor-italic = Cursiv
editor-bold = Aldin
editor-small-capitals = Capităluțe
editor-superscript = Exponent
editor-subscript = Indice
editor-struck = Tăiat
editor-quotation = Citat
editor-list = Listă
editor-text = Text
editor-numbered-list = Listă numerotată
editor-todo = De făcut
editor-caption = Legendă
editor-table-caption = Legendă de tabel
editor-verse = Versuri
editor-speaker = Vorbitor
editor-direction = Indicație scenică

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Selectează aceste paragrafe
editor-run-to-text = Fă din ele text
editor-attribution = Sursa citatului
editor-epigraph = Motto
editor-headword = Cuvânt-titlu
editor-gloss = Glosă
editor-code = Cod
editor-break = Pauză
editor-draft = Notă de lucru
editor-foreign = Cuvinte străine
editor-title-of-work = Titlu de lucrare
editor-term = Termen
editor-mention = Mențiune
editor-caption-number = Numărul legendei
editor-highlight = Evidențiere
editor-underline = Subliniat
editor-code-words = Cod în rând
editor-scene = Titlu de scenă
editor-action = Acțiune
editor-character = Personaj
editor-dialogue = Dialog
editor-parenthetical = Paranteză
editor-transition = Tranziție
editor-comment = Comentariu
editor-parallel = Două texte alăturate
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = Ce s-a copiat nu poate sta aici
# The same of what was dragged there.
editor-dragged-cannot-stand = Ce s-a tras nu poate sta aici
editor-tab = Tabulator
editor-page-break = Sfârșit de pagină
editor-column-break = Sfârșit de coloană
editor-paragraph-kind = Tip de paragraf
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Tip de paragraf: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = Alte tipuri de document
editor-kinds-mixed = Amestecate
editor-kinds-make = Fă un tip de paragraf…
editor-kinds-change-own = Modifică un tip propriu…
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Aspect
editor-words-make = Fă un tip de cuvinte…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Cuvinte simple
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Limbă
editor-language-of-text = Limba proprie a textului
editor-language-other = Altă limbă…
editor-language-other-title = Limba pasajului
editor-language-tag = Codul limbii
editor-language-no-tag = Acesta nu este un cod de limbă: un cod este de felul „grc”, „la” sau „de-CH”.
editor-language-unnamed = O limbă pentru care sistemul nu are nume: codul se păstrează așa cum este scris.
editor-language-suggested = Limbi citate des
editor-own-kind-new = Un tip propriu
editor-own-kind-change = Modifică tipul
editor-own-kind-name = Nume
editor-own-kind-name-taken = Există deja un tip cu acest nume.
editor-own-kind-based-on = Bazat pe
editor-own-kind-look = Aspect
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = Începe cu
    .also = etichetă, număr, prefix, număr de ordine
editor-kind-key = Tastă
    .also = scurtătură, tastatură
editor-kind-printed = Se tipărește
    .also = notă, ciornă, ascuns
editor-kind-as-written = Păstrat cum e scris
    .also = cod, literal, spații
editor-kind-menu = Meniul Tip de paragraf
editor-kind-words-menu = Meniul Tip de cuvinte
editor-own-kind-create = Creează
editor-own-kind-delete-title = Ștergeți tipul „{ $name }”?
editor-own-kind-delete-message = { $count ->
    [0] Niciun text nu este de acest tip.
    [one] Ce este de acest tip într-un element rămâne cum este și apare ca text în documente.
    [few] Ce este de acest tip în { $count } elemente rămâne cum este și apare ca text în documente.
   *[other] Ce este de acest tip în { $count } de elemente rămâne cum este și apare ca text în documente.
}

## Citing, notes, and what is put into the text.

editor-note = Notă
editor-insert = Inserează
editor-insert-part = Parte
editor-spelling-checked = Ortografie · se verifică în timp ce scrieți
editor-spelling-unchecked = Ortografie · nu se verifică
editor-equation = Ecuație
editor-table = Tabel…
editor-table-file = Tabel dintr-un fișier…
editor-formula = Formulă
editor-pointer = Trimitere…
editor-target = Țintă pentru trimiteri
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = Număr
# Turned on, each press in the text puts the next number there.
editor-place-numbers = Pune numere
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = Fă numere din toate cele ca acesta…
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = Fă numere din toate cele ca acesta
editor-like-numbering = Numerotare
editor-like-new = Nouă
editor-like-belongs = Aparține de
editor-like-found = { $count ->
    [one] Unul găsit
    [few] { $count } găsite
   *[other] { $count } găsite
}
# Ticks all that were found, or none of them.
editor-like-all = Toate
editor-like-none = Niciunul
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = Nu este în ordine
editor-like-make = { $count ->
    [one] Fă un număr
    [few] Fă { $count } numere
   *[other] Fă { $count } de numere
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name }: { $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = imagine

## Choosing a work to cite.

editor-picker = Alegeți o referință
editor-picker-placeholder = Citează: autor, titlu, an
editor-picker-search = Caută referințe
editor-picker-results = Referințe
editor-picker-in-project = În acest document
editor-picker-recent = Adăugate de curând
editor-picker-empty = Nu aveți încă nicio referință.
editor-picker-no-match = Niciuna dintre referințele dumneavoastră nu cuprinde aceste cuvinte.
editor-picker-type = Scrieți ca să căutați printre referințe.
editor-picker-new = Referință nouă…
editor-picker-import = Importă…

## A citation, and each work in it.

editor-citation = Citare
editor-citation-add = Adaugă o lucrare
editor-citation-add-purpose = Adaugă o lucrare la citare
editor-citation-in-text = Autorul în text: Nagy (1979)
editor-citation-remove = Scoate citarea
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = Copiază citarea
editor-citation-split = Împarte citarea
editor-citation-split-hint = Cuvintele dinainte și de după devin text al rândului, iar fiecare lucrare o citare a ei, cu pagina ei și nimic altceva
editor-citation-not-in-library = Nu aveți această referință.
editor-citation-edit-reference = Modifică referința
editor-citation-before = Înainte
editor-citation-after = După
editor-citation-locator-kind = Loc
editor-citation-suppress-author = Fără autor
editor-citation-remove-work = Scoate această lucrare
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = O citare nu poate sta acolo
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = Referința nu s-a putut păstra cu documentul
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [referință negăsită]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (citare)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Pagină
editor-locator-chapter = Capitol
editor-locator-section = Secțiune
editor-locator-paragraph = Paragraf
editor-locator-line = Rând
editor-locator-verse = Vers
editor-locator-book = Carte
editor-locator-volume = Volum
editor-locator-part = Parte
editor-locator-column = Coloană
editor-locator-folio = Folio
editor-locator-figure = Figură
editor-locator-note = Notă
editor-locator-number = Număr
editor-locator-sub-verbo = Sub verbo

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Nota { $number }
editor-note-place = Așezare
editor-note-place-format = Ca tipul de document
editor-note-place-foot = La subsolul paginii
editor-note-place-end = La sfârșitul textului
editor-note-placeholder = Textul notei

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Tip de cuvinte
editor-words-kind-now = Tip de cuvinte: { $kind }
editor-marks = Marcaje
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = Mai mult
editor-marks-shown = Marcaje de formatare
editor-breaks = Întreruperi și spații
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Tasta Enter
editor-enter-paragraph = Sfârșit de paragraf
editor-enter-line = Sfârșit de rând
editor-image = Imagine
# A name or a number that follows what it says: a menu of those there are.
editor-field = Câmp

## The words beside a line, in the margin across from the numbers

editor-annotation = Adnotare
# In the right-click menu of the text.
editor-annotation-item = Adnotare…
# Its field, named by the margin that it stands in.
editor-annotation-right = Marginea din dreapta
editor-annotation-left = Marginea din stânga

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Începe unde s-a încheiat rândul dinainte

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = Reîncepe aici

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = Începutul numerotării { $name }
editor-numbering-stop = Sfârșitul numerotării { $name }

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = Fără
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Galben
editor-highlight-green = Verde
editor-highlight-blue = Albastru
editor-highlight-pink = Roz
editor-highlight-orange = Portocaliu
editor-highlight-purple = Mov
editor-highlight-grey = Gri
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Mai multe culori…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Culoarea evidențierii

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = Limba documentului
