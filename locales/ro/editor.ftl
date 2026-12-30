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
editor-verse = Versuri
editor-speaker = Vorbitor
editor-direction = Indicație scenică

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Selectează aceste paragrafe
editor-run-to-text = Fă din ele text
editor-attribution = Atribuire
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
editor-page-break = Sfârșit de pagină
editor-column-break = Sfârșit de coloană
editor-paragraph-kind = Tip de paragraf
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Tip de paragraf: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.
editor-kinds-mixed = Amestecate
editor-kinds-make = Fă un tip…
editor-kinds-change-own = Modifică un tip propriu…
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
editor-own-kind-look = Prin ce se deosebește
editor-own-kind-create = Creează
editor-own-kind-delete-title = Ștergeți tipul „{ $name }”?
editor-own-kind-delete-message = { $count ->
    [0] Niciun text nu este de acest tip.
    [one] Ce este de acest tip într-un element rămâne cum este și se așază ca text în documente.
    [few] Ce este de acest tip în { $count } elemente rămâne cum este și se așază ca text în documente.
   *[other] Ce este de acest tip în { $count } de elemente rămâne cum este și se așază ca text în documente.
}

## Citing, notes, and what is put into the text.

editor-note = Notă
editor-insert = Inserează
editor-equation = Ecuație
editor-table = Tabel…
editor-table-file = Tabel dintr-un fișier…
editor-formula = Formulă
editor-pointer = Trimitere…
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = imagine

## Choosing a work to cite.

editor-picker = Alegeți o referință
editor-picker-placeholder = Citează: autor, titlu, an
editor-picker-search = Caută referințe
editor-picker-results = Referințe
editor-picker-in-project = În acest proiect
editor-picker-recent = Adăugate de curând
editor-picker-empty = Biblioteca dumneavoastră este goală.
editor-picker-no-match = Nimic din bibliotecă nu cuprinde aceste cuvinte.
editor-picker-type = Scrieți ca să căutați în bibliotecă.
editor-picker-new = Referință nouă…
editor-picker-import = Importă…

## A citation, and each work in it.

editor-citation = Citare
editor-citation-add = Adaugă o lucrare
editor-citation-add-purpose = Adaugă o lucrare la citare
editor-citation-in-text = Autorul în text: Nagy (1979)
editor-citation-remove = Scoate citarea
editor-citation-split = Desparte cuvintele de citare
editor-citation-split-hint = Cuvintele dinainte și de după devin text al rândului, iar fiecare lucrare o citare a ei, cu pagina ei și nimic altceva
editor-citation-not-in-library = Această referință nu este în biblioteca dumneavoastră.
editor-citation-edit-reference = Modifică referința
editor-citation-before = Înainte
editor-citation-after = După
editor-citation-locator-kind = Felul locului
editor-citation-suppress-author = Autorul este numit în propoziția mea: dă numai anul
editor-citation-remove-work = Scoate această lucrare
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
editor-note-place = Unde stă nota
editor-note-place-foot = La subsolul paginii
editor-note-place-end = La sfârșitul textului
editor-note-placeholder = Textul notei

## Stage 3 of the sides, the panes and the bars (agent "bars")

## The words beside a line, in the margin across from the numbers

## Where a line begins, and the step (stage 4 of the contributors and the lines)

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
