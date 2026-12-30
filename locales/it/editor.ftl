# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Scrittura
editor-italic = Corsivo
editor-bold = Grassetto
editor-small-capitals = Maiuscoletto
editor-superscript = Apice
editor-subscript = Pedice
editor-struck = Barrato
editor-quotation = Citazione
editor-list = Elenco
editor-text = Testo
editor-numbered-list = Elenco numerato
editor-todo = Da fare
editor-caption = Didascalia
editor-table-caption = Didascalia della tabella
editor-verse = Versi
editor-speaker = Chi parla
editor-direction = Didascalia scenica

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = Seleziona questi paragrafi
editor-run-to-text = Fanne testo
editor-attribution = Attribuzione
editor-epigraph = Epigrafe
editor-headword = Lemma
editor-gloss = Glossa
editor-code = Codice
editor-break = Stacco
editor-draft = Appunto di lavoro
editor-foreign = Parole straniere
editor-title-of-work = Titolo di un'opera
editor-term = Termine
editor-mention = Menzione
editor-caption-number = Numero della didascalia
editor-highlight = Evidenziato
editor-underline = Sottolineato
editor-code-words = Codice nel rigo
editor-scene = Intestazione di scena
editor-action = Azione
editor-character = Personaggio
editor-dialogue = Dialogo
editor-parenthetical = Parentetica
editor-transition = Transizione
editor-comment = Commento
editor-parallel = Due testi affiancati
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = Ciò che è stato copiato non può stare qui
# The same of what was dragged there.
editor-dragged-cannot-stand = Ciò che è stato trascinato non può stare qui
editor-tab = Tabulazione
editor-page-break = Interruzione di pagina
editor-column-break = Interruzione di colonna
editor-paragraph-kind = Tipo di paragrafo
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Tipo di paragrafo: { $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = Altri tipi di documento
editor-kinds-mixed = Misti
editor-kinds-make = Crea un tipo…
editor-kinds-change-own = Modifica un tipo tuo…
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Aspetto
editor-words-make = Crea un tipo di parole…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Parole semplici
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Lingua
editor-language-of-text = La lingua propria del testo
editor-language-other = Un'altra lingua…
editor-language-other-title = La lingua del passo
editor-language-tag = Codice della lingua
editor-language-no-tag = Questo non è un codice di lingua: un codice è come «grc», «la» o «de-CH».
editor-language-unnamed = Una lingua per cui il sistema non ha un nome: il codice si tiene come è scritto.
editor-language-suggested = Lingue citate spesso
editor-own-kind-new = Un tipo tuo
editor-own-kind-change = Modifica il tipo
editor-own-kind-name = Nome
editor-own-kind-name-taken = C'è già un tipo con quel nome.
editor-own-kind-based-on = Basato su
editor-own-kind-look = Aspetto
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = Comincia con
    .also = etichetta, numero, prefisso, numero progressivo
editor-kind-key = Tasto
    .also = scorciatoia, tastiera
editor-kind-printed = Stampato
    .also = nota, appunto, nascosto
editor-kind-as-written = Tenuto com'è scritto
    .also = codice, alla lettera, spazi
editor-kind-menu = Menu Tipo di paragrafo
editor-kind-words-menu = Menu Tipo di parole
editor-own-kind-create = Crea
editor-own-kind-delete-title = Eliminare il tipo «{ $name }»?
editor-own-kind-delete-message = { $count ->
    [0] Nessun testo è di questo tipo.
    [one] Ciò che ne è in un elemento resta com'è, ed è reso come testo nei documenti.
    [many] Ciò che ne è in { $count } elementi resta com'è, ed è reso come testo nei documenti.
   *[other] Ciò che ne è in { $count } elementi resta com'è, ed è reso come testo nei documenti.
}

## Citing, notes, and what is put into the text.

editor-note = Nota
editor-insert = Inserisci
editor-insert-part = Parte
editor-spelling-checked = Ortografia · controllata mentre scrivi
editor-spelling-unchecked = Ortografia · non controllata
editor-equation = Equazione
editor-table = Tabella…
editor-table-file = Tabella da un file…
editor-formula = Formula
editor-pointer = Rimando…
editor-target = Destinazione di un rimando
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = Numero
# Turned on, each press in the text puts the next number there.
editor-place-numbers = Metti numeri
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = Converti in numeri tutti quelli simili…
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = Converti in numeri tutti quelli simili
editor-like-numbering = Numerazione
editor-like-new = Nuova
editor-like-belongs = Appartiene a
editor-like-found = { $count ->
    [one] Uno trovato
    [many] { $count } trovati
   *[other] { $count } trovati
}
# Ticks all that were found, or none of them.
editor-like-all = Tutti
editor-like-none = Nessuno
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = Non in ordine
editor-like-make = { $count ->
    [one] Crea un numero
    [many] Crea { $count } numeri
   *[other] Crea { $count } numeri
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name }: { $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = immagine

## Choosing a work to cite.

editor-picker = Scegli un riferimento
editor-picker-placeholder = Cita: autore, titolo, anno
editor-picker-search = Cerca riferimenti
editor-picker-results = Riferimenti
editor-picker-in-project = In questo documento
editor-picker-recent = Aggiunti di recente
editor-picker-empty = Non hai ancora riferimenti.
editor-picker-no-match = Nessuno dei tuoi riferimenti contiene queste parole.
editor-picker-type = Scrivi per cercare fra i tuoi riferimenti.
editor-picker-new = Nuovo riferimento…
editor-picker-import = Importa…

## A citation, and each work in it.

editor-citation = Citazione
editor-citation-add = Aggiungi un'opera
editor-citation-add-purpose = Aggiungi un'opera alla citazione
editor-citation-in-text = Autore nel testo: Nagy (1979)
editor-citation-remove = Togli la citazione
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = Copia la citazione
editor-citation-split = Dividi la citazione
editor-citation-split-hint = Le parole prima e dopo diventano testo del rigo, e ogni opera una citazione a sé, con la sua pagina e nient'altro
editor-citation-not-in-library = Non hai questo riferimento.
editor-citation-edit-reference = Modifica il riferimento
editor-citation-before = Prima
editor-citation-after = Dopo
editor-citation-locator-kind = Luogo citato
editor-citation-suppress-author = Ometti l'autore
editor-citation-remove-work = Togli quest'opera
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = Lì non può stare una citazione
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = Il riferimento non si è potuto tenere con il documento
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [riferimento non trovato]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (citazione)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Pagina
editor-locator-chapter = Capitolo
editor-locator-section = Sezione
editor-locator-paragraph = Paragrafo
editor-locator-line = Riga
editor-locator-verse = Verso
editor-locator-book = Libro
editor-locator-volume = Volume
editor-locator-part = Parte
editor-locator-column = Colonna
editor-locator-folio = Carta
editor-locator-figure = Figura
editor-locator-note = Nota
editor-locator-number = Numero
editor-locator-sub-verbo = Sub voce

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Nota { $number }
editor-note-place = Collocazione
editor-note-place-format = Come il tipo di documento
editor-note-place-foot = A piè di pagina
editor-note-place-end = Alla fine del testo
editor-note-placeholder = Il testo della nota

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Tipo di parole
editor-words-kind-now = Tipo di parole: { $kind }
editor-marks = Segni
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = Altro
editor-marks-shown = Segni di formattazione
editor-breaks = Interruzioni e spazi
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Tasto Invio
editor-enter-paragraph = Interruzione di paragrafo
editor-enter-line = Interruzione di riga
editor-image = Immagine
# A name or a number that follows what it says: a menu of those there are.
editor-field = Campo

## The words beside a line, in the margin across from the numbers

editor-annotation = Annotazione
# In the right-click menu of the text.
editor-annotation-item = Annotazione…
# Its field, named by the margin that it stands in.
editor-annotation-right = Margine destro
editor-annotation-left = Margine sinistro

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Comincia dove finisce la riga precedente

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = Ricomincia da qui

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = Inizio di { $name }
editor-numbering-stop = Fine di { $name }

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = Nessun colore
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Giallo
editor-highlight-green = Verde
editor-highlight-blue = Blu
editor-highlight-pink = Rosa
editor-highlight-orange = Arancione
editor-highlight-purple = Viola
editor-highlight-grey = Grigio
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Altri colori…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Colore di evidenziazione

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = La lingua del documento
