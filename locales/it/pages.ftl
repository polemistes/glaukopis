# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = Pagine
# A page, as it is told to those who cannot see it.
pages-page = Pagina { $number }
# After the field with the number of the page in view: "12 of 340".
pages-of = di { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = Vai a una pagina
pages-not-made = Le pagine non si sono potute comporre

## How the pages are shown.

pages-zoom = Zoom
# The size of the pages against their size on paper.
pages-percent = { $percent }%
pages-larger = Ingrandisci
pages-smaller = Riduci
pages-fit-width = Adatta alla larghezza
# As large as a page can be with all of it seen.
pages-whole = Pagina intera
# One page under another, against two beside each other as in an open book.
pages-one = Una pagina
pages-two = Due pagine
# A switch over the pages: a thin line is shown round every box on them, also round one with nothing in it. On the screen alone; nothing of it is printed.
pages-borders = Mostra i bordi di tutte le cornici

## The pages in a window of their own, on a second screen say. It belongs to the
## window it was opened from, and shows the document that stands there.

# A button over the pages: they are shown in a window of their own, and no longer here.
pages-window = Apri in una nuova finestra
# A button in that window: it closes, and the pages are again where they were taken out, in the window it belongs to.
pages-window-back = Torna alla finestra principale
# The title of that window, $name the name of the document.
pages-window-title = Pagine · { $name }
pages-window-failed = Le pagine non si sono potute mostrare in una finestra a sé

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
    [one] { $count } osservazione
    [many] { $count } osservazioni
   *[other] { $count } osservazioni
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = Pagina { $page }: l'immagine «{ $name }» non c'è
# The same, of a picture that has no name.
pages-picture-gone-nameless = Pagina { $page }: il file di un'immagine non c'è
# A box on a page has more text than it has room for. The box is called by what it contains, or else by its name in the design of the page.
pages-too-much = Pagina { $page }: «{ $box }» ha più contenuto di quanto ne possa mostrare
# The same, of a box that has no name.
pages-too-much-nameless = Pagina { $page }: una cornice ha più contenuto di quanto ne possa mostrare
# Before the pages are printed: from this page on the running text has no box on any page, and is not printed.
pages-no-box = Pagina { $page }: da qui in poi il testo non ha cornici, e il resto non è stampato
# A font that the document is set in is neither on the computer nor in the document; $instead is the font the pages have in its place.
pages-font-gone = Il font «{ $font }» non c'è: al suo posto si usa { $instead }
# A font lacks some of the letters in the text. $letters are those letters, with spaces between them, $others the fonts they are printed in.
pages-font-letters = «{ $font }» non ha { $letters }: sono composte in { $others }
# A button that opens a menu of fonts: all letters of the script, “Greek”, are to be set in the one that is chosen.
pages-font-for-script = Font per { $script }
# Who made the font has said in it that it must not be handed on. Its file is put in the document, as that of other fonts is, only where the writer says so: asked in a message, and at this line.
pages-font-restricted = Chi ha creato «{ $font }» ha indicato che non va ceduto ad altri. Se è tenuto in questo documento, il suo file va a tutti quelli che ricevono il documento; può darsi che tu ne abbia il permesso.
# The same, where the writer said that the document is to keep it all the same.
pages-font-restricted-kept = Chi ha creato «{ $font }» ha indicato che non va ceduto ad altri: è tenuto in questo documento, come hai detto tu
# The writer said that the file of a font is not to be put in the document. On a computer where the font is not installed, the pages are set in another.
pages-font-left-out = «{ $font }» non è tenuto in questo documento: dove non è installato, se ne usa un altro
# The file of a font is larger than 50 MB; it is put in the document all the same, until the writer leaves it out. $size is in megabytes.
pages-font-large = «{ $font }» è di { $size } MB: tenuto in questo documento, lo rende più grande di altrettanto
# The document is shared through a server ($host) that takes no file larger than $most megabytes, and the file of the font is larger: the others the document is shared with do not get it.
pages-font-server = «{ $font }» è di { $size } MB, e { $host } non accetta file più grandi di { $most } MB: gli altri non lo ricevono
# Buttons: the file of the font is to be put in the document, or not.
pages-font-keep = Tienilo
pages-font-leave-out = Lascialo fuori
pages-works-gone = { $count ->
    [one] { $count } opera citata non è stata trovata, né fra i tuoi riferimenti né nel documento.
    [many] { $count } opere citate non sono state trovate, né fra i tuoi riferimenti né nel documento.
   *[other] { $count } opere citate non sono state trovate, né fra i tuoi riferimenti né nel documento.
}

## What is taken of a page by clicking it. The panel beside the pages has the way in
## to it, "Page 3 > Text box > Paragraph > Line", and its name, and under that what it
## is like: "Size 10.5 pt". One word each, or two.

# The margins at the sides of a page, where no two pages face each other; else they are the inner and the outer.
pages-margin-left = Margine sinistro
pages-margin-right = Margine destro
# The part of a page that the running text stands in.
pages-box-text = Cornice di testo
pages-box-image = Cornice per immagine
# One that waits for an element of the document.
pages-box-element = Cornice per elemento
# One with nothing in it.
pages-box = Cornice
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = Aggancio
# Over the pages, after Tie is pressed for a word: the next word pressed in another text is tied to it.
pages-tie-press = Fai clic su una parola in un altro testo
# Gives up tying the word, after Tie was pressed.
pages-tie-give-up = Non agganciare
# In the panel of a tie: where its two words are to stand.
pages-tie-holds = Tiene
pages-tie-same = Sulla stessa pagina
pages-tie-facing = Su pagine affiancate
# Said of a tie whose two words do not stand where it says, in its panel and in the list of what was adjusted: the other text has no box on the pages where one word stands, or another tie asks for what cannot be at the same time.
pages-tie-unheld = Non tiene
pages-tie-unheld-box = L'altro testo non ha cornici su queste pagine.
pages-tie-unheld-ties = Un altro aggancio chiede qualcosa che non può valere nello stesso tempo.
# The two pages that a tie's words stand on, in its panel.
pages-pages-two = Pagine { $first } e { $second }
# What can be done with a line: the page ends after this line, and the text goes on on the next.
pages-page-ends = La pagina finisce qui
    .also = interruzione di pagina, nuova pagina, pagina successiva
# The first row of the panel for a paragraph: which kind it is of, as the menu over the text has them.
pages-kind = Tipo
    .also = stile, citazione, versi, elenco
pages-thing-paragraph = Paragrafo
pages-thing-heading = Titolo
pages-thing-note = Nota
pages-thing-picture = Immagine
pages-thing-formula = Equazione
pages-thing-table = Tabella
# One of the fields of a table, with what is in it.
pages-cell = Cella
# How the number, the name, and the first paragraph after the name of every element of a level look, as the path calls them: $level is what the level is called, as Chapter.
pages-level-number = { $level }, numero
pages-level-name = { $level }, nome
pages-level-after = { $level }, primo paragrafo
pages-level-text = { $level }, testo
# The style that every name is based on, taken under All names in the panel Levels.
pages-all-names = Tutti i nomi
pages-level-entry = { $level }, voce nell'indice
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = Nota a margine
# What the program makes, as it is called on the path: a line of the table of contents, with a name and the number of its page;
pages-made-contents = Voce nell'indice
# one of the list of figures, and of that of tables;
pages-made-figure = Voce nell'indice delle figure
pages-made-table = Voce nell'indice delle tabelle
# a book or an article as it stands in the bibliography;
pages-made-work = Opera nella bibliografia
# and the lines of the title page, and what else is made of the details of the document.
pages-made-title = Titolo
pages-made-subtitle = Sottotitolo
pages-made-authors = Autori
pages-made-affiliation = Affiliazione
pages-made-roles = Curatori e traduttori
pages-made-date = Data
pages-made-half-title = Occhietto
pages-made-keywords = Parole chiave
# A line of a paragraph.
pages-line = Riga
pages-word = Parola
# The space between two words.
pages-space = Spazio

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = Font
# How large the letters, a page, a box or an image is.
pages-size = Dimensione
pages-line-spacing = Interlinea
# Beside the size of a text that was made smaller to have room in its box: "Shrunk to 62 %".
pages-shrunk = Ridotto al
# How an element is numbered, at its name: after it stands an example, as "1.1" or "Chapter I".
pages-number = Numero
# It has no number.
pages-number-none = Nessuno
# Over the number of a name on the pages, which can be dragged off it to stand in a box by itself.
pages-number-off = Trascina il numero via dal nome
# What can be done with the number of an element that stands in a box by itself: it stands with its name again.
pages-back-to-name = Torna al nome
    .also = numero, insieme
# Of a page, a box, an image, a table, and of the space between two words.
pages-width = Larghezza
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = Spazi
pages-tight = Stretti
pages-normal = Normali
pages-open = Larghi
# Before what a box has in it: "Contains Notes". An element stands there by its name.
pages-carries = Contiene
pages-carries-text = Testo
pages-carries-notes = Note
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = Nome
pages-carries-number = Numero di pagina
pages-carries-nothing = Nulla

## What a box contains, chosen in its panel: "Contains [The aurora]", from a
## list of the elements of the document; whether its name is printed as a
## heading; the style of its text.

# Of a box, in the list of what it can contain: the text that is not in a box of its own, which then goes on in this one.
pages-contains-text = Testo principale
# In the same list, first in it: an element is made for the box, and one goes to it to write.
pages-contains-new-text = Nuovo testo
# The same with an image, which is asked for.
pages-contains-new-image = Nuova immagine…
pages-contains-find = Trova un elemento
pages-contains-none-found = Nessun elemento con questo nome
# Beside the name of an element, the page where it has a box: "p. 4", in the list of documents and in that of a box. $page: the number as the page has it.
pages-contains-on = p. { $page }
# The same where it goes on through boxes on several pages.
pages-contains-from-to = pp. { $first }–{ $last }
# At a box with a text: whether the program adds pages like its own, with all that is on it, for as long as that has more to come: it does not, one after this page, or together with the page that faces it.
pages-add-pages = Aggiungi pagine
    .also = ripeti, ancora, ogni, altre pagine, pagina di testo
pages-add-pages-off = Spento
pages-add-pages-one = Questa pagina
pages-add-pages-two = Entrambe le pagine
# Where a page of the writer's own stands, or a box that one page alone has: with a place in the text, so that it moves on as more is written before it, or always as that page of the document.
pages-page-is = Pagina
    .also = segui, fissa, sposta, resta, testo
pages-page-follows = Segue il testo
pages-page-stays = Sempre questa pagina
# A switch, after the name of an element, as a chapter: the pages it stands on are its own, and not those of every element like it.
pages-own-pages = Pagine proprie
    .also = apertura, prima, capitolo, sezione
# The design of the first of them, by the name of the element.
pages-own-first = { $name }, prima pagina
# Among what is said of the whole document: the element that what is written in a new box goes in, chosen from a list.
pages-new-texts-in = Nuovi testi in
    .also = posto, elementi, albero, sotto, cornici
# In its place where none is chosen yet: it is asked the first time that something is made for a box.
pages-new-texts-unsaid = Non scelto
# In the window that asks for it: an element that is made for them, whose name can be written over. The name that it has from the start is after that.
pages-new-texts-new = Nuovo elemento
pages-new-texts-name = Nome del nuovo elemento
pages-loose-elements = Elementi sciolti
# To put a box in the middle of its page.
pages-centre = Centra sulla pagina
    .also = in mezzo, orizzontale, verticale, allinea
pages-centre-across = In orizzontale
pages-centre-down = In verticale
# In a box on the pages that waits for something to be dragged into it, which is not printed.
pages-waits-image = Trascina qui un'immagine
pages-waits-element = Trascina qui un elemento
pages-style-new = Nuovo stile…
# Over the list of all styles: which kind of paragraph a paragraph is of where nothing else is said.
pages-ordinary = Paragrafo normale
    .also = predefinito, corpo del testo
pages-style-new-name = Nome del nuovo stile
pages-style-of-type = Stili del tipo di documento
# In the list of all styles of a document: the number or the sign before something ("Note, number", "List, bullet"), a paragraph that
# stands right after another ("Verse after Speaker"), and something so deep ("List, level 2"); and what words are set in.
pages-style-sign = { $style }, numero
pages-style-bullet = { $style }, punto elenco
pages-style-after = { $style } dopo { $after }
pages-style-depth = { $style }, livello { $depth }
pages-style-lead = Prime parole
pages-style-endnote = Nota finale
pages-style-notes-title = Titolo sopra le note
pages-style-notes-name = Titolo tra le note
pages-style-running = Intestazione e piè di pagina
# The line that a box prints itself where its text goes on on another page, or comes from one: "Continued on page 5".
pages-style-continued = Continua
pages-style-note-call = Numero della nota nel testo
pages-style-todo-done = Da fare, fatto
# How the numbers of numberings look, in a margin and above, and in the text.
pages-style-number-margin = Numero nel margine
pages-style-number-text = Numero nel testo
# The authors of an element as they stand in its entry in a contents.
pages-style-entry-authors = Autori nell'indice

# $length: a number as the language writes it.
pages-mm = { $length } mm
pages-pt = { $length } pt
pages-mm-both = { $width } × { $height } mm

## Adjusting what is taken. After what is adjusted and how it is now stand two
## buttons, a minus and a plus with a word each, that ask for a little less or
## a little more: "Size 10.5 pt  - Smaller  + Larger".

# Of letters, of an image, and of the space between two words.
pages-smaller-it = Rimpicciolisci
pages-larger-it = Ingrandisci
# Of the spaces between the words of a line, and of how far apart the lines are.
pages-tighter = Stringi
pages-looser = Allarga

# A button with a pin: what is adjusted is kept as it is, whatever else is
# changed about it. Pressed, it says that it is so, and pressed again it is not.
pages-fix = Fissa
pages-fixed = Fissato
# A small button with an arrow back: takes away what was said here by hand, so
# that it is again as the document has it.
pages-let-go = Ripristina

## A button at words that lead somewhere, as "Figure 2" or a line of the
## contents. Where they lead to an address of the web, the button says that.

pages-go-to-page = Vai a pagina { $number }
# The same, where it is on the page one is at.
pages-go-there = Vai lì

## What is taken of a page, dragged: a box to another place or size, a picture
## out of its text to a place of its own, and how near text may come.

# Beside a box while it is dragged to another place: how far its left side is
# from the left margin, and its top from the top margin. $across and $down are
# lengths, as "12 mm".
pages-moving-place = { $across } da sinistra, { $down } dall'alto
# Where an image, a table or an equation of a text stands: in line, where it was written, or on the page at the top of the text, at the bottom, or wherever it was let go.
pages-position = Posizione
    .also = sposta, posto, ancora, fissa, in basso
pages-position-line = In linea
pages-position-top = In alto
pages-position-foot = In basso
pages-position-free = Libera
# Of one that is not in line, on which page it is: "On the page of [Text before]", the page that has the text before it, or the first of the text after it.
pages-page-of = Sulla pagina del
pages-text-before = Testo precedente
pages-text-after = Testo seguente
# The text goes round it; where it has a shape of its own, round that or round a square.
pages-text-round = Intorno
# Of a box: the text of another box is printed over it, or it hides that text.
pages-text-over = Stampato sopra
pages-text-under = Nascosto sotto

## Where an adjustment holds: a menu after a line, shown by the name of what is chosen.

# At this paragraph, line, word, space, image, table or column and no other.
pages-only-here = Solo qui
pages-only-this-page = Questa pagina
# Of a box: on this page and on all like it that come after.
pages-from-here-on = Da qui in poi
# In an element and all that stands in it, $name: In “The tides”.
pages-in = In «{ $name }»
# All of the same kind in the document. $style is what the kind is called in the lists of kinds: Every Byline.
pages-every = Ogni { $style }
# The same of the kind that is called Text: all others have what they say nothing of from it.
pages-every-text = Tutto il testo
# The same of a kind that is called as several already: All Foreign words.
pages-every-several = { $style }, ovunque
# The same of words that are given a mark, by the name of that: All words in Italic.
pages-every-word = Tutte le parole in { $style }
# The names of all elements of a level, their numbers, and their entries in the contents: Every Chapter heading.
pages-every-heading = Ogni titolo di { $level }
pages-every-number = Ogni numero di { $level }
pages-every-entry = Ogni voce di { $level } nell'indice
# The same where the document has no levels: of every name, or of every one that is so deep, 1 being the first.
pages-every-any-heading = Ogni titolo
pages-every-any-heading-depth = Ogni titolo di livello { $depth }
pages-every-heading-number = Ogni numero di titolo
pages-every-heading-number-depth = Ogni numero di titolo di livello { $depth }
# Of a paragraph: all of its kind that stand right after such as it stands after; $style is what those are called: After Quotation.
pages-after = Dopo { $style }
# The same after the heading of an element: of a level, After Chapter heading, or of any.
pages-after-heading = Dopo il titolo di { $level }
pages-after-any-heading = Dopo un titolo
# Of an image, a table and a formula: all of them in the document.
pages-all-images = Tutte le immagini
pages-all-tables = Tutte le tabelle
pages-all-formulas = Tutte le equazioni
pages-all-pages = Tutte le pagine
# Where the document has pages of several designs: all of the same design as this one, by what that is called; and where it has no name.
pages-every-page-of = Ogni pagina di «{ $design }»
pages-every-page = Ogni pagina come questa
# Of a cell of a table: for its row, or its column.
pages-row-of-it = La riga
pages-column-of-it = La colonna
# What is said of the document itself.
pages-whole-document = Tutto il documento
# The button of the menu, told to those who cannot see it; $place is one of those above.
pages-holds = Vale per: { $place }

## Another document type is chosen, and what was adjusted for the whole
## document goes. The writer is asked first, and told what it was.

pages-type-title = Scegliere { $name }?
# Before a list of what was adjusted, a line for each thing, as in pages-changed.
pages-type-goes = Ciò che hai regolato per tutto il documento se ne va con il tipo di documento che lasci:
# In that list, a line for each choice of the writer's own in the document (Page size, with A5 and A4).
pages-type-goes-choice = La scelta { $name }
# After the list. Undo is Ctrl+Z.
pages-type-stays = Ciò che hai regolato in un elemento o in un punto resta.
# Before a list, a line for each element, of what does nothing once another type is chosen: it was adjusted of something that only the old type has.
pages-type-idle = Ciò che hai regolato in questi elementi resta con loro, ma non ha effetto nel tipo di documento che scegli:
# An element and what was adjusted in it: "The tides: Heading: Size".
pages-type-idle-in = { $name }: { $what }
# What an element is set as, which the other type has not. $part: what it is called, Interlude.
pages-type-idle-set-as = impostato come { $part }
pages-type-rest-stays = Il resto di ciò che hai regolato in un elemento o in un punto resta.
pages-type-choose = Scegli
# Over a list of what the writer has changed or added among what the type that is left brought, each with a tick.
pages-type-keep = Tieni
# A thing and what was adjusted of it, $what a list: "Paragraph: Size, Line spacing".
pages-changed = { $of }: { $what }
# Last in such a list.
pages-changed-others = Altre modifiche

## Add, at the end of the bar of the pages: a menu of what can be drawn on a page.

pages-add = Aggiungi
pages-add-box = Cornice di testo
pages-add-picture = Immagine
# A line drawn on a page, whichever way.
pages-add-line = Linea
# A box with a ground, square at first, which can be made round or cut to another shape.
pages-add-shape = Forma
# A shape or a curved line of the writer's own, drawn point by point.
pages-add-freeform = Forma libera
# A box that waits for an image, or for an element, to be dragged into it; it prints nothing until then.
pages-add-image-frame = Cornice per immagine
pages-add-element-frame = Cornice per elemento
# The last entry of that menu: a page. Where it can be put in more places than one, these stand under it.
pages-add-page = Pagina
# The title of the dialog in which the picture to be drawn on a page is chosen.
pages-add-picture-choose = Scegli un'immagine

# A picture was drawn on a page that has no text of the document on it to put it into.

## The boxes that a text runs through.

# Of the boxes that the text of an element runs through, the one that is chosen: "Box 2 of 3".
pages-box-of = Cornice { $number } di { $count }
# On the button beside that: the boxes are pressed in the order the text is to run through them.
pages-order = Ordine
# Beside "Box 2 of 3": takes the box before it in the order the text runs, or the one after.
pages-box-previous = Precedente
pages-box-next = Successiva
# A switch: a line is shown over the pages from each of these boxes to the next.
pages-between = Linea tra le cornici
# Over the pages, after Go on in another box is pressed: the box is waited for.
pages-go-on-press = Fai clic su una cornice, o disegnane una nuova
# Over the pages, while the colour is waited for that is to be transparent in an image.
pages-pick-press = Fai clic su un colore nell'immagine

## On which of its pages a box is that comes on many.

# Switches: no page before this one has the box; and no page after it.
pages-begins-here = Comincia qui
    .also = prima, inizio, da questa pagina
pages-ends-here = Finisce qui
    .also = ultima, ferma, fino a questa pagina
# How each is told of among what was adjusted on a page by hand. The box is not on that page and those after it, or not on that page alone.
pages-told-stops-here = Non da qui in poi
pages-told-out-here = Non su questa pagina
# Of a box that was taken out of a page, in the list of what lies on it: has it there again.
pages-put-back = Rimetti
# Where an adjustment of a box holds: in every box that contains the element $name.
pages-all-boxes-of = Tutte le cornici di «{ $name }»
# While the order of the boxes is said anew: what to do, pressing them one after another.
pages-order-press = Fai clic sulle cornici in ordine
# Takes away the order said by hand: the text runs through the pages in their order, and on a page through its boxes as they stand.
pages-order-pages = Ordine delle pagine

## Two texts kept in step all through: chosen in the panel of a box of either, by three ways, each of which says first what it found.

# Before what the text of a box is in step with: "In step with [The speech]", or None; and over the list of the texts it can be in step with.
pages-in-step = Di pari passo con
    .also = parallelo, affiancati, testo a fronte
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = Di pari passo con { $name }
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = { $one } e { $other }
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = Altri testi
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = Nessun altro testo ha una cornice.
# The first way: the two texts stand on the same pages where they have the same number at a place in the text.
pages-in-step-numbers = Dove entrambi hanno lo stesso numero
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = Paragrafo per paragrafo
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = In modo uniforme tra gli agganci
# What the first way found: how many numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] Nessun numero in entrambi
    [one] Un numero in entrambi
    [many] { $count } numeri in entrambi
   *[other] { $count } numeri in entrambi
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
    [one] Un paragrafo
    [many] { $one } paragrafi
   *[other] { $one } paragrafi
  } e { $other }
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] Nessun aggancio fatto a mano
    [one] Un aggancio fatto a mano
    [many] { $count } agganci fatti a mano
   *[other] { $count } agganci fatti a mano
  }
# The ways in a few words, where it is told how two texts are in step: "same numbers, paragraph by paragraph".
pages-in-step-short-numbers = stessi numeri
pages-in-step-short-paragraphs = paragrafo per paragrafo
pages-in-step-short-evenly = in modo uniforme tra gli agganci
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name }: { $ways }

## All pages of a document, small, chosen where the zoom is chosen: found, added, taken away and moved.

# In the menu of the zoom, and on its button while they are shown.
pages-all = Tutte le pagine
# The field over the list of the pages: what is written is the number of a page, or words of the text it is on.
pages-all-find = Pagina o testo
# Where words were found, the one gone to among them: "2 of 9".
pages-all-found = { $at } di { $count }
pages-all-not-found = Non trovato
# Over the pages of the document that were laid out by hand, one by one.
pages-all-laid = Disposte a mano
# Over the pages after those laid by hand, on which what has no box yet stands as ordinary text.
pages-all-rest = Non ancora collocato
# Beside "Laid by hand": which pages they are.
pages-all-page = pagina { $page }
pages-all-from-to = pagine da { $first } a { $last }
# Over the pages: all of them, only those on which something was adjusted by hand, or those with something to look at, as what no longer fits.
pages-all-all = Tutte
pages-all-adjusted = Regolate a mano
pages-all-look = Da controllare
pages-all-none-adjusted = Nessuna pagina è stata regolata a mano.
pages-all-none-look = Non c'è nulla da controllare.
# The three dots at a page, which open its menu.
pages-all-menu = Altro
# The page is shown with what is said of its design, and other designs for it.
pages-all-design = Impaginazione…

## The design of a page that is taken, in its panel: pressed, the designs of the document are shown as small pages to choose among.

# What a page is made by: its boxes, their places and how they look.
pages-design = Impaginazione
# A page whose design is its own alone, laid by hand, and not one of those the document has.
pages-design-own = Personalizzata
# The last of the small pages: a design of the document made of the page as it is.
pages-design-new = Nuova impaginazione
# The small pages, told to those who cannot see them.
pages-design-all = Impaginazioni
# Where the design chosen holds, told to those who cannot see it.
pages-design-holds = Vale per
# Where the design chosen holds: for the first page of every element of a level or an other part, $division by what the document calls it, "chapter".
pages-design-first-of-every = La prima pagina di ogni { $division }
# Over the field in which the writer names a design made of the page.
pages-design-of-page = Nome dell'impaginazione
pages-design-make = Crea l'impaginazione
# In a box on a page that waits to be told what it contains; pressed, it is chosen.
pages-design-choose-element = Scegli un elemento

## What is told of a page: what was adjusted on it by hand, a box that is full, and what no longer fits.

# What an adjustment was made at, where it was said of a whole page.
pages-told-page = Pagina
# An adjustment in the list of those of a page: what it was made at, and the words that stand there. "Line: “likely that he may fall in love…”"
pages-told-of = { $what }: «{ $words }»
# Of a box in the list: it was drawn on this page by hand.
pages-told-drawn = Disegnata su questa pagina
# Of a picture placed on a page by hand, in the list of what was adjusted on it.
pages-told-placed = Collocata su questa pagina
# What was said of an adjustment: a setting was asked to be more, or less, than the design has it.
pages-told-more = { $setting }: di più
pages-told-less = { $setting }: di meno
# What was said of a space: its width was fixed. $value is a length, "1.9 pt".
pages-told-fixed = Fissato a { $value }
# What was said of an adjustment: a setting and what it was set to.
pages-told-set = { $setting }: { $value }
# The heading of the list of what was adjusted by hand on a page, or in the whole document.
pages-told-adjusted = Regolato a mano
# The heading of those adjustments of the elements on a page that do nothing now, as the line or the paragraph they were asked of has other words, or the line another width.
pages-told-asleep = Ora non in uso
# Why one does nothing now.
pages-told-asleep-words = Da allora le parole sono cambiate.
pages-told-asleep-font = Da allora il font è cambiato.
pages-told-asleep-size = Da allora la dimensione del font è cambiata.
pages-told-asleep-width = Ora la riga ha un'altra larghezza.
# Under the list of a page: how many adjustments by hand act on the pages of the whole document, and on how many pages. Pressed, they are all listed, by page.
pages-told-whole = Tutto il documento: { $count } su { $pages ->
    [one] una pagina
    [many] { $pages } pagine
   *[other] { $pages } pagine
}
# Back from the whole document to the list of the page that is taken.
pages-told-this-page = Questa pagina
# Beside a box that has more to carry than it has room for. $name is the element it contains.
pages-told-full-lines = Questa cornice è piena. { $count ->
    [one] Una riga di «{ $name }» avanza e non è stampata.
    [many] { $count } righe di «{ $name }» avanzano e non sono stampate.
   *[other] { $count } righe di «{ $name }» avanzano e non sono stampate.
}
pages-told-full-lines-plain = Questa cornice è piena. { $count ->
    [one] Una riga avanza e non è stampata.
    [many] { $count } righe avanzano e non sono stampate.
   *[other] { $count } righe avanzano e non sono stampate.
}
pages-told-full-others = Questa cornice è piena: { $count ->
    [one] un'immagine o una tabella non vi ha posto e non è stampata.
    [many] { $count } immagini o tabelle non vi hanno posto e non sono stampate.
   *[other] { $count } immagini o tabelle non vi hanno posto e non sono stampate.
}
pages-told-full-wide = Questa cornice è piena: una parola è più larga della sua riga.
pages-told-full = Questa cornice è piena.
# Beside where the running text would go on, where no page from here has a box for it.
pages-told-no-box = Da qui in poi il testo non ha cornici. Il resto non è stampato.
# Of the box that is chosen, how much of its text has no room and is not printed.
pages-left-over = { $count ->
    [one] 1 riga avanza
    [many] { $count } righe avanzano
   *[other] { $count } righe avanzano
}
pages-left-over-others = { $count ->
    [one] 1 immagine o tabella avanza
    [many] { $count } immagini o tabelle avanzano
   *[other] { $count } immagini o tabelle avanzano
}
# The ways to mend a box that is full, where what is in it cannot go on in another.
pages-told-larger = Ingrandisci la cornice
pages-told-smaller-text = Rimpicciolisci il testo
# Leaves what is told as it is: the words go, and the mark stays.
pages-told-leave = Ignora
# Beside a heading that something adjusted by hand has left alone at the foot of a page.
pages-told-heading = Il titolo «{ $name }» ora sta da solo, con il suo testo sulla pagina successiva.
# The same, of a paragraph that is to stand with the next and is no heading.
pages-told-with-next = Questo deve stare con ciò che lo segue, e ora sta da solo: il seguito è sulla pagina successiva.
pages-told-foot = Troppo poche righe di questo paragrafo stanno in fondo alla pagina, il resto sulla successiva.
pages-told-head = Troppo poche righe di questo paragrafo stanno in cima alla pagina, il resto sulla precedente.
pages-told-divided = Questo paragrafo deve restare intero, e ora è diviso fra due pagine.
pages-told-later = Un'immagine o una tabella scritta qui non aveva posto, e sta su una pagina più avanti.
# Of a page that ends before what begins a new page, with fewer lines than may stand alone there.
pages-told-end = Troppo poche righe stanno da sole su questa pagina, l'ultima prima di una nuova pagina.
# Of something of the running text that has no room on any page and stands past its foot all the same; $what: table, picture, formula or text.
pages-told-past = { $what ->
    [table] Questa tabella
    [picture] Questa immagine
    [formula] Questa equazione
   *[text] Questo testo
} non ha posto su nessuna pagina, e sporge oltre il fondo della pagina.
# Of a table turned on its side whose head and first row are higher than the page is wide.
pages-told-past-turned = L'intestazione e la prima riga di questa tabella ruotata sono più alte della larghezza della pagina, e ne sporgono di lato.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
pages-told-past-wide = Questa equazione è più larga della sua cornice, e ne sporge di lato.
# Of the text of one part that an image of another part, on the page that faces it, reaches over the fold; $page is that of the image.
pages-told-covered = L'immagine a pagina { $page } passa oltre la piega e arriva su questo testo.
# The ways to mend what no longer fits.
pages-told-heading-too = Sposta anche il titolo
pages-told-line-too = Sposta anche la riga
pages-told-all-next = Sposta tutto alla pagina successiva
pages-told-picture-lower = Rendi l'immagine più bassa
pages-told-picture-smaller = Rimpicciolisci l'immagine

## Keep the pages, a switch at the end of the bar of the pages: where each page
## begins is kept as it is, and what is changed later is made up for nearby, by
## setting a paragraph a line shorter or longer where that does not make it look
## worse. Where it cannot, the pages after it move. While the pages are kept, a
## list beside them says what was done.

pages-keep = Tieni le interruzioni di pagina
# The title of that list.
pages-kept-since = Da quando si tengono le interruzioni di pagina
# The words of a paragraph on a page were set a little closer together, so that it has one line less and the page ends where it did.
pages-kept-closer = Pagina { $page }: un paragrafo composto appena più stretto, una riga in meno
# The same, a little further apart, so that it has one line more.
pages-kept-wider = Pagina { $page }: un paragrafo composto appena più largo, una riga in più
# The same two, done so that a line or two at the end of a chapter, or of what else ends before a new page, are not left alone at the top of the next page.
pages-kept-closer-end = Pagina { $page }: un paragrafo composto appena più stretto, una riga in meno, perché nessuna ultima pagina abbia troppo poche righe
pages-kept-wider-end = Pagina { $page }: un paragrafo composto appena più largo, una riga in più, perché nessuna ultima pagina abbia troppo poche righe
# The same two, done so that the text of two pages that face each other ends at one height.
pages-kept-closer-even = Pagina { $page }: un paragrafo composto appena più stretto, una riga in meno, perché le pagine affiancate finiscano alla stessa altezza
pages-kept-wider-even = Pagina { $page }: un paragrafo composto appena più largo, una riga in più, perché le pagine affiancate finiscano alla stessa altezza
# The pages could not be held where they were: they now begin elsewhere in the text.
pages-kept-moved = Le pagine da { $first } a { $last } si sono spostate
pages-kept-moved-one = La pagina { $page } si è spostata
pages-kept-still = Nessuna pagina si è spostata

## The numbers of pages, said at the number of a page and from an element (sketches 32 and 32a).
pages-numbers = Numeri di pagina
# In the menu of an element.
pages-numbers-of = Numeri di pagina…
# Over what is said from an element.
pages-numbers-from-element = Numeri di pagina da «{ $name }»
pages-numbers-shown = Mostrato
pages-numbers-counted = Contato
# The number of the page that is taken.
pages-numbers-this-page = Questa pagina è
# Of an element.
pages-numbers-first-page = La sua prima pagina è
# The number that the first page has, among what goes with a document type.
pages-numbers-first = Primo numero
# How the numbers are written: 1, 2, 3 or i, ii, iii, or an example of one's own.
pages-numbers-written = Formato
pages-numbers-own = Uno tuo…
pages-numbers-holds = Vale per
pages-numbers-hold-page = Questa pagina
pages-numbers-hold-on = Da qui in poi
pages-numbers-hold-in = In «{ $name }»
# Every element of a level or an other part, by what the writer calls it.
pages-numbers-hold-every = Ogni { $part }
pages-numbers-hold-levels = Da dove cominciano i livelli
pages-numbers-hold-all = Tutte le pagine
pages-numbers-in-document = In questo documento
# A place in the list of what is said: a page by its number.
pages-numbers-page = Pagina { $page }
pages-numbers-not-shown = non mostrato
pages-numbers-not-counted = non contato
pages-numbers-from = da { $from }
# The numbers that a place gives, and from which: “1, 2, 3, from 1”.
pages-numbers-shows-from = { $shows }, da { $from }
