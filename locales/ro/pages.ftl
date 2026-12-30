# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = Pagini
# A page, as it is told to those who cannot see it.
pages-page = Pagina { $number }
# After the field with the number of the page in view: "12 of 340".
pages-of = din { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = Mergi la o pagină
pages-not-made = Paginile nu s-au putut face

## How the pages are shown.

pages-zoom = Zoom
# The size of the pages against their size on paper.
pages-percent = { $percent } %
pages-larger = Mărește
pages-smaller = Micșorează
pages-fit-width = Pe toată lățimea
# As large as a page can be with all of it seen.
pages-whole = Pagina întreagă
# One page under another, against two beside each other as in an open book.
pages-one = O pagină
pages-two = Două pagini
# A switch over the pages: a thin line is shown round every box on them, also round one with nothing in it. On the screen alone; nothing of it is printed.
pages-borders = Arată contururile tuturor casetelor

## The pages in a window of their own, on a second screen say. It belongs to the
## window it was opened from, and shows the document that stands there.

# A button over the pages: they are shown in a window of their own, and no longer here.
pages-window = Deschide într-o fereastră nouă
# A button in that window: it closes, and the pages are again where they were taken out, in the window it belongs to.
pages-window-back = Înapoi în fereastra principală
# The title of that window, $name the name of the document.
pages-window-title = Pagini · { $name }
pages-window-failed = Paginile nu s-au putut arăta într-o fereastră a lor

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
    [one] { $count } observație
    [few] { $count } observații
   *[other] { $count } de observații
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = Pagina { $page }: imaginea „{ $name }” nu este aici
# The same, of a picture that has no name.
pages-picture-gone-nameless = Pagina { $page }: fișierul unei imagini nu este aici
# A box on a page has more text than it has room for. The box is called by what it contains, or else by its name in the design of the page.
pages-too-much = Pagina { $page }: mai mult decât încape în „{ $box }”
# The same, of a box that has no name.
pages-too-much-nameless = Pagina { $page }: mai mult decât încape într-o casetă
# Before the pages are printed: from this page on the running text has no box on any page, and is not printed.
pages-no-box = Pagina { $page }: de aici încolo textul nu are casetă, iar restul nu se tipărește
# A font that the document is set in is neither on the computer nor in the document; $instead is the font the pages have in its place.
pages-font-gone = Fontul „{ $font }” nu este aici: în locul lui se folosește { $instead }
# A font lacks some of the letters in the text. $letters are those letters, with spaces between them, $others the fonts they are printed in.
pages-font-letters = „{ $font }” nu are { $letters }: sunt tipărite cu { $others }
# A button that opens a menu of fonts: all letters of the script, “Greek”, are to be set in the one that is chosen.
pages-font-for-script = Font pentru { $script }
# Who made the font has said in it that it must not be handed on. Its file is put in the document, as that of other fonts is, only where the writer says so: asked in a message, and at this line.
pages-font-restricted = Cel care a făcut „{ $font }” l-a marcat ca font care nu se dă mai departe. Păstrat în acest document, fișierul lui ajunge la toți cei cărora li se dă documentul; poate că aveți permisiunea pentru asta.
# The same, where the writer said that the document is to keep it all the same.
pages-font-restricted-kept = Cel care a făcut „{ $font }” l-a marcat ca font care nu se dă mai departe: este păstrat în acest document, cum ați spus
# The writer said that the file of a font is not to be put in the document. On a computer where the font is not installed, the pages are set in another.
pages-font-left-out = „{ $font }” nu este păstrat în acest document: unde nu este instalat, se folosește altul
# The file of a font is larger than 50 MB; it is put in the document all the same, until the writer leaves it out. $size is in megabytes.
pages-font-large = „{ $font }” are { $size } MB: păstrat în acest document, îl face cu atât mai mare
# The document is shared through a server ($host) that takes no file larger than $most megabytes, and the file of the font is larger: the others the document is shared with do not get it.
pages-font-server = „{ $font }” are { $size } MB, iar { $host } nu primește fișiere de peste { $most } MB: ceilalți nu îl primesc
# Buttons: the file of the font is to be put in the document, or not.
pages-font-keep = Păstrează-l
pages-font-leave-out = Omite-l
pages-works-gone = { $count ->
    [one] { $count } lucrare citată nu a fost găsită, nici printre referințele dumneavoastră, nici în document.
    [few] { $count } lucrări citate nu au fost găsite, nici printre referințele dumneavoastră, nici în document.
   *[other] { $count } de lucrări citate nu au fost găsite, nici printre referințele dumneavoastră, nici în document.
}

## What is taken of a page by clicking it. The panel beside the pages has the way in
## to it, "Page 3 > Text box > Paragraph > Line", and its name, and under that what it
## is like: "Size 10.5 pt". One word each, or two.

# The margins at the sides of a page, where no two pages face each other; else they are the inner and the outer.
pages-margin-left = Marginea din stânga
pages-margin-right = Marginea din dreapta
# The part of a page that the running text stands in.
pages-box-text = Casetă de text
pages-box-image = Casetă de imagine
# One that waits for an element of the document.
pages-box-element = Casetă de element
# One with nothing in it.
pages-box = Casetă
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = Legătură
# Over the pages, after Tie is pressed for a word: the next word pressed in another text is tied to it.
pages-tie-press = Apăsați un cuvânt din alt text
# Gives up tying the word, after Tie was pressed.
pages-tie-give-up = Nu lega
# In the panel of a tie: where its two words are to stand.
pages-tie-holds = Ține
pages-tie-same = Pe aceeași pagină
pages-tie-facing = Pe pagini față în față
# Said of a tie whose two words do not stand where it says, in its panel and in the list of what was adjusted: the other text has no box on the pages where one word stands, or another tie asks for what cannot be at the same time.
pages-tie-unheld = Nu ține
pages-tie-unheld-box = Celălalt text nu are casetă pe aceste pagini.
pages-tie-unheld-ties = Altă legătură cere ce nu poate fi în același timp.
# The two pages that a tie's words stand on, in its panel.
pages-pages-two = Paginile { $first } și { $second }
# What can be done with a line: the page ends after this line, and the text goes on on the next.
pages-page-ends = Pagina se încheie aici
    .also = sfârșit de pagină, pagină nouă, pagina următoare
# The first row of the panel for a paragraph: which kind it is of, as the menu over the text has them.
pages-kind = Tip
    .also = stil, citat, versuri, listă
pages-thing-paragraph = Paragraf
pages-thing-heading = Titlu
pages-thing-note = Notă
pages-thing-picture = Imagine
pages-thing-formula = Ecuație
pages-thing-table = Tabel
# One of the fields of a table, with what is in it.
pages-cell = Celulă
# How the number, the name, and the first paragraph after the name of every element of a level look, as the path calls them: $level is what the level is called, as Chapter.
pages-level-number = { $level }, număr
pages-level-name = { $level }, nume
pages-level-after = { $level }, primul paragraf
pages-level-text = { $level }, text
# The style that every name is based on, taken under All names in the panel Levels.
pages-all-names = Toate numele
pages-level-entry = { $level }, intrare în cuprins
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = Notă pe margine
# What the program makes, as it is called on the path: a line of the table of contents, with a name and the number of its page;
pages-made-contents = Intrare în cuprins
# one of the list of figures, and of that of tables;
pages-made-figure = Figură în listă
pages-made-table = Tabel în listă
# a book or an article as it stands in the bibliography;
pages-made-work = Lucrare în bibliografie
# and the lines of the title page, and what else is made of the details of the document.
pages-made-title = Titlu
pages-made-subtitle = Subtitlu
pages-made-authors = Autori
pages-made-affiliation = Afiliere
pages-made-roles = Editori și traducători
pages-made-date = Dată
pages-made-half-title = Avantitlu
pages-made-keywords = Cuvinte-cheie
# A line of a paragraph.
pages-line = Rând
pages-word = Cuvânt
# The space between two words.
pages-space = Spațiu

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = Font
# How large the letters, a page, a box or an image is.
pages-size = Mărime
pages-line-spacing = Interliniere
# Beside the size of a text that was made smaller to have room in its box: "Shrunk to 62 %".
pages-shrunk = Micșorat la
# How an element is numbered, at its name: after it stands an example, as "1.1" or "Chapter I".
pages-number = Număr
# It has no number.
pages-number-none = Fără
# Over the number of a name on the pages, which can be dragged off it to stand in a box by itself.
pages-number-off = Trageți ca să desprindeți numărul de nume
# What can be done with the number of an element that stands in a box by itself: it stands with its name again.
pages-back-to-name = Înapoi lângă nume
    .also = număr, împreună
# Of a page, a box, an image, a table, and of the space between two words.
pages-width = Lățime
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = Spații
pages-tight = Strânse
pages-normal = Normale
pages-open = Largi
# Before what a box has in it: "Contains Notes". An element stands there by its name.
pages-carries = Cuprinde
pages-carries-text = Text
pages-carries-notes = Note
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = Nume
pages-carries-number = Numărul paginii
pages-carries-nothing = Nimic

## What a box contains, chosen in its panel: "Contains [The aurora]", from a
## list of the elements of the document; whether its name is printed as a
## heading; the style of its text.

# Of a box, in the list of what it can contain: the text that is not in a box of its own, which then goes on in this one.
pages-contains-text = Textul principal
# In the same list, first in it: an element is made for the box, and one goes to it to write.
pages-contains-new-text = Text nou
# The same with an image, which is asked for.
pages-contains-new-image = Imagine nouă…
pages-contains-find = Găsește un element
pages-contains-none-found = Nu există un asemenea element
# Beside the name of an element, the page where it has a box: "p. 4", in the list of documents and in that of a box. $page: the number as the page has it.
pages-contains-on = p. { $page }
# The same where it goes on through boxes on several pages.
pages-contains-from-to = pp. { $first }–{ $last }
# At a box with a text: whether the program adds pages like its own, with all that is on it, for as long as that has more to come: it does not, one after this page, or together with the page that faces it.
pages-add-pages = Adaugă pagini
    .also = repetă, din nou, fiecare, mai multe pagini, pagină de text
pages-add-pages-off = Oprit
pages-add-pages-one = Această pagină
pages-add-pages-two = Ambele pagini
# Where a page of the writer's own stands, or a box that one page alone has: with a place in the text, so that it moves on as more is written before it, or always as that page of the document.
pages-page-is = Pagină
    .also = urmează, fixă, mută, rămâne, text
pages-page-follows = Urmează textul
pages-page-stays = Întotdeauna această pagină
# A switch, after the name of an element, as a chapter: the pages it stands on are its own, and not those of every element like it.
pages-own-pages = Pagini proprii
    .also = deschidere, prima, capitol, secțiune
# The design of the first of them, by the name of the element.
pages-own-first = { $name }, prima pagină
# Among what is said of the whole document: the element that what is written in a new box goes in, chosen from a list.
pages-new-texts-in = Texte noi în
    .also = loc, elemente, arbore, sub, casete
# In its place where none is chosen yet: it is asked the first time that something is made for a box.
pages-new-texts-unsaid = Neales
# In the window that asks for it: an element that is made for them, whose name can be written over. The name that it has from the start is after that.
pages-new-texts-new = Element nou
pages-new-texts-name = Numele noului element
pages-loose-elements = Elemente libere
# To put a box in the middle of its page.
pages-centre = Centrează pe pagină
    .also = mijloc, orizontal, vertical, aliniere
pages-centre-across = Orizontal
pages-centre-down = Vertical
# In a box on the pages that waits for something to be dragged into it, which is not printed.
pages-waits-image = Trageți aici o imagine
pages-waits-element = Trageți aici un element
pages-style-new = Stil nou…
# Over the list of all styles: which kind of paragraph a paragraph is of where nothing else is said.
pages-ordinary = Paragraf obișnuit
    .also = implicit, normal, corp
pages-style-new-name = Numele noului stil
pages-style-of-type = Stilurile tipului de document
# In the list of all styles of a document: the number or the sign before something ("Note, number", "List, bullet"), a paragraph that
# stands right after another ("Verse after Speaker"), and something so deep ("List, level 2"); and what words are set in.
pages-style-sign = { $style }, număr
pages-style-bullet = { $style }, marcator
pages-style-after = { $style } după { $after }
pages-style-depth = { $style }, nivelul { $depth }
pages-style-lead = Primele cuvinte
pages-style-endnote = Notă de final
pages-style-notes-title = Titlul de deasupra notelor
pages-style-notes-name = Titlu printre note
pages-style-running = Antet și subsol
# The line that a box prints itself where its text goes on on another page, or comes from one: "Continued on page 5".
pages-style-continued = Continuare
pages-style-note-call = Numărul notei în text
pages-style-todo-done = De făcut, făcut
# How the numbers of numberings look, in a margin and above, and in the text.
pages-style-number-margin = Număr pe margine
pages-style-number-text = Număr în text
# The authors of an element as they stand in its entry in a contents.
pages-style-entry-authors = Autori în cuprins

# $length: a number as the language writes it.
pages-mm = { $length } mm
pages-pt = { $length } pt
pages-mm-both = { $width } × { $height } mm

## Adjusting what is taken. After what is adjusted and how it is now stand two
## buttons, a minus and a plus with a word each, that ask for a little less or
## a little more: "Size 10.5 pt  - Smaller  + Larger".

# Of letters, of an image, and of the space between two words.
pages-smaller-it = Mai mic
pages-larger-it = Mai mare
# Of the spaces between the words of a line, and of how far apart the lines are.
pages-tighter = Mai strâns
pages-looser = Mai larg

# A button with a pin: what is adjusted is kept as it is, whatever else is
# changed about it. Pressed, it says that it is so, and pressed again it is not.
pages-fix = Fixează
pages-fixed = Fixat
# A small button with an arrow back: takes away what was said here by hand, so
# that it is again as the document has it.
pages-let-go = Resetează

## A button at words that lead somewhere, as "Figure 2" or a line of the
## contents. Where they lead to an address of the web, the button says that.

pages-go-to-page = Mergi la pagina { $number }
# The same, where it is on the page one is at.
pages-go-there = Mergi acolo

## What is taken of a page, dragged: a box to another place or size, a picture
## out of its text to a place of its own, and how near text may come.

# Beside a box while it is dragged to another place: how far its left side is
# from the left margin, and its top from the top margin. $across and $down are
# lengths, as "12 mm".
pages-moving-place = { $across } de la stânga, { $down } de sus
# Where an image, a table or an equation of a text stands: in line, where it was written, or on the page at the top of the text, at the bottom, or wherever it was let go.
pages-position = Poziție
    .also = mută, loc, ancoră, fix, jos
pages-position-line = În rând
pages-position-top = Sus
pages-position-foot = Jos
pages-position-free = Liberă
# Of one that is not in line, on which page it is: "On the page of [Text before]", the page that has the text before it, or the first of the text after it.
pages-page-of = Pe pagina cu
pages-text-before = Textul dinainte
pages-text-after = Textul de după
# The text goes round it; where it has a shape of its own, round that or round a square.
pages-text-round = În jurul ei
# Of a box: the text of another box is printed over it, or it hides that text.
pages-text-over = Se tipărește peste ea
pages-text-under = Este ascuns de ea

## Where an adjustment holds: a menu after a line, shown by the name of what is chosen.

# At this paragraph, line, word, space, image, table or column and no other.
pages-only-here = Numai aici
pages-only-this-page = Această pagină
# Of a box: on this page and on all like it that come after.
pages-from-here-on = De aici încolo
# In an element and all that stands in it, $name: In “The tides”.
pages-in = În „{ $name }”
# All of the same kind in the document. $style is what the kind is called in the lists of kinds: Every Byline.
pages-every = Peste tot: { $style }
# The same of the kind that is called Text: all others have what they say nothing of from it.
pages-every-text = Tot textul
# The same of a kind that is called as several already: All Foreign words.
pages-every-several = Peste tot: { $style }
# The same of words that are given a mark, by the name of that: All words in Italic.
pages-every-word = Toate cuvintele în { $style }
# The names of all elements of a level, their numbers, and their entries in the contents: Every Chapter heading.
pages-every-heading = Toate titlurile: { $level }
pages-every-number = Toate numerele: { $level }
pages-every-entry = Toate intrările din cuprins: { $level }
# The same where the document has no levels: of every name, or of every one that is so deep, 1 being the first.
pages-every-any-heading = Toate titlurile
pages-every-any-heading-depth = Toate titlurile de nivelul { $depth }
pages-every-heading-number = Toate numerele titlurilor
pages-every-heading-number-depth = Toate numerele titlurilor de nivelul { $depth }
# Of a paragraph: all of its kind that stand right after such as it stands after; $style is what those are called: After Quotation.
pages-after = După { $style }
# The same after the heading of an element: of a level, After Chapter heading, or of any.
pages-after-heading = După titlu: { $level }
pages-after-any-heading = După un titlu
# Of an image, a table and a formula: all of them in the document.
pages-all-images = Toate imaginile
pages-all-tables = Toate tabelele
pages-all-formulas = Toate ecuațiile
pages-all-pages = Toate paginile
# Where the document has pages of several designs: all of the same design as this one, by what that is called; and where it has no name.
pages-every-page-of = Fiecare pagină „{ $design }”
pages-every-page = Fiecare pagină ca aceasta
# Of a cell of a table: for its row, or its column.
pages-row-of-it = Rândul
pages-column-of-it = Coloana
# What is said of the document itself.
pages-whole-document = Tot documentul
# The button of the menu, told to those who cannot see it; $place is one of those above.
pages-holds = Unde se aplică: { $place }

## Another document type is chosen, and what was adjusted for the whole
## document goes. The writer is asked first, and told what it was.

pages-type-title = Alegeți { $name }?
# Before a list of what was adjusted, a line for each thing, as in pages-changed.
pages-type-goes = Ce ați ajustat pentru tot documentul se pierde odată cu tipul de document la care renunțați:
# In that list, a line for each choice of the writer's own in the document (Page size, with A5 and A4).
pages-type-goes-choice = Alegerea { $name }
# After the list. Undo is Ctrl+Z.
pages-type-stays = Ce ați ajustat într-un singur element sau într-un singur loc rămâne.
# Before a list, a line for each element, of what does nothing once another type is chosen: it was adjusted of something that only the old type has.
pages-type-idle = Ce ați ajustat în aceste elemente rămâne cu ele, dar nu are niciun efect în tipul de document pe care îl alegeți:
# An element and what was adjusted in it: "The tides: Heading: Size".
pages-type-idle-in = { $name }: { $what }
# What an element is set as, which the other type has not. $part: what it is called, Interlude.
pages-type-idle-set-as = setat ca { $part }
pages-type-rest-stays = Restul celor ajustate într-un singur element sau într-un singur loc rămâne.
pages-type-choose = Alege
# Over a list of what the writer has changed or added among what the type that is left brought, each with a tick.
pages-type-keep = Păstrează
# A thing and what was adjusted of it, $what a list: "Paragraph: Size, Line spacing".
pages-changed = { $of }: { $what }
# Last in such a list.
pages-changed-others = Alte modificări

## Add, at the end of the bar of the pages: a menu of what can be drawn on a page.

pages-add = Adaugă
pages-add-box = Casetă de text
pages-add-picture = Imagine
# A line drawn on a page, whichever way.
pages-add-line = Linie
# A box with a ground, square at first, which can be made round or cut to another shape.
pages-add-shape = Formă
# A shape or a curved line of the writer's own, drawn point by point.
pages-add-freeform = Formă liberă
# A box that waits for an image, or for an element, to be dragged into it; it prints nothing until then.
pages-add-image-frame = Casetă de imagine
pages-add-element-frame = Casetă de element
# The last entry of that menu: a page. Where it can be put in more places than one, these stand under it.
pages-add-page = Pagină
# The title of the dialog in which the picture to be drawn on a page is chosen.
pages-add-picture-choose = Alegeți o imagine

# A picture was drawn on a page that has no text of the document on it to put it into.

## The boxes that a text runs through.

# Of the boxes that the text of an element runs through, the one that is chosen: "Box 2 of 3".
pages-box-of = Caseta { $number } din { $count }
# On the button beside that: the boxes are pressed in the order the text is to run through them.
pages-order = Ordine
# Beside "Box 2 of 3": takes the box before it in the order the text runs, or the one after.
pages-box-previous = Precedenta
pages-box-next = Următoarea
# A switch: a line is shown over the pages from each of these boxes to the next.
pages-between = Linie între casete
# Over the pages, after Go on in another box is pressed: the box is waited for.
pages-go-on-press = Apăsați o casetă, sau desenați una nouă
# Over the pages, while the colour is waited for that is to be transparent in an image.
pages-pick-press = Apăsați o culoare din imagine

## On which of its pages a box is that comes on many.

# Switches: no page before this one has the box; and no page after it.
pages-begins-here = Începe aici
    .also = prima, început, de la această pagină
pages-ends-here = Se încheie aici
    .also = ultima, oprire, până la această pagină
# How each is told of among what was adjusted on a page by hand. The box is not on that page and those after it, or not on that page alone.
pages-told-stops-here = Nu de aici încolo
pages-told-out-here = Nu pe această pagină
# Of a box that was taken out of a page, in the list of what lies on it: has it there again.
pages-put-back = Pune la loc
# Where an adjustment of a box holds: in every box that contains the element $name.
pages-all-boxes-of = Toate casetele cu „{ $name }”
# While the order of the boxes is said anew: what to do, pressing them one after another.
pages-order-press = Apăsați casetele în ordine
# Takes away the order said by hand: the text runs through the pages in their order, and on a page through its boxes as they stand.
pages-order-pages = Ordinea paginilor

## Two texts kept in step all through: chosen in the panel of a box of either, by three ways, each of which says first what it found.

# Before what the text of a box is in step with: "In step with [The speech]", or None; and over the list of the texts it can be in step with.
pages-in-step = În pas cu
    .also = paralel, alături, texte față în față
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = În pas cu { $name }
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = { $one } și { $other }
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = Alte texte
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = Niciun alt text nu are casetă.
# The first way: the two texts stand on the same pages where they have the same number at a place in the text.
pages-in-step-numbers = Unde amândouă au același număr
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = Paragraf cu paragraf
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = Uniform între legături
# What the first way found: how many numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] Niciun număr în amândouă
    [one] Un număr în amândouă
    [few] { $count } numere în amândouă
   *[other] { $count } de numere în amândouă
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
    [one] Un paragraf
    [few] { $one } paragrafe
   *[other] { $one } de paragrafe
  } și { $other }
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] Nicio legătură făcută de mână
    [one] O legătură făcută de mână
    [few] { $count } legături făcute de mână
   *[other] { $count } de legături făcute de mână
  }
# The ways in a few words, where it is told how two texts are in step: "same numbers, paragraph by paragraph".
pages-in-step-short-numbers = aceleași numere
pages-in-step-short-paragraphs = paragraf cu paragraf
pages-in-step-short-evenly = uniform între legături
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name }: { $ways }

## All pages of a document, small, chosen where the zoom is chosen: found, added, taken away and moved.

# In the menu of the zoom, and on its button while they are shown.
pages-all = Toate paginile
# The field over the list of the pages: what is written is the number of a page, or words of the text it is on.
pages-all-find = Pagină sau text
# Where words were found, the one gone to among them: "2 of 9".
pages-all-found = { $at } din { $count }
pages-all-not-found = Nu s-a găsit
# Over the pages of the document that were laid out by hand, one by one.
pages-all-laid = Așezate de mână
# Over the pages after those laid by hand, on which what has no box yet stands as ordinary text.
pages-all-rest = Neașezate încă
# Beside "Laid by hand": which pages they are.
pages-all-page = pagina { $page }
pages-all-from-to = paginile { $first }–{ $last }
# Over the pages: all of them, only those on which something was adjusted by hand, or those with something to look at, as what no longer fits.
pages-all-all = Toate
pages-all-adjusted = Ajustate de mână
pages-all-look = De verificat
pages-all-none-adjusted = Nicio pagină nu a fost ajustată de mână.
pages-all-none-look = Nu este nimic de verificat.
# The three dots at a page, which open its menu.
pages-all-menu = Mai mult
# The page is shown with what is said of its design, and other designs for it.
pages-all-design = Machetă…

## The design of a page that is taken, in its panel: pressed, the designs of the document are shown as small pages to choose among.

# What a page is made by: its boxes, their places and how they look.
pages-design = Machetă
# A page whose design is its own alone, laid by hand, and not one of those the document has.
pages-design-own = Personalizată
# The last of the small pages: a design of the document made of the page as it is.
pages-design-new = Machetă nouă
# The small pages, told to those who cannot see them.
pages-design-all = Machete
# Where the design chosen holds, told to those who cannot see it.
pages-design-holds = Unde se aplică
# Where the design chosen holds: for the first page of every element of a level or an other part, $division by what the document calls it, "chapter".
pages-design-first-of-every = Prima pagină: { $division }
# Over the field in which the writer names a design made of the page.
pages-design-of-page = Numele machetei
pages-design-make = Fă macheta
# In a box on a page that waits to be told what it contains; pressed, it is chosen.
pages-design-choose-element = Alege un element

## What is told of a page: what was adjusted on it by hand, a box that is full, and what no longer fits.

# What an adjustment was made at, where it was said of a whole page.
pages-told-page = Pagină
# An adjustment in the list of those of a page: what it was made at, and the words that stand there. "Line: “likely that he may fall in love…”"
pages-told-of = { $what }: „{ $words }”
# Of a box in the list: it was drawn on this page by hand.
pages-told-drawn = Desenată pe această pagină
# Of a picture placed on a page by hand, in the list of what was adjusted on it.
pages-told-placed = Așezată pe această pagină
# What was said of an adjustment: a setting was asked to be more, or less, than the design has it.
pages-told-more = { $setting }: mai mult
pages-told-less = { $setting }: mai puțin
# What was said of a space: its width was fixed. $value is a length, "1.9 pt".
pages-told-fixed = Fixat la { $value }
# What was said of an adjustment: a setting and what it was set to.
pages-told-set = { $setting }: { $value }
# The heading of the list of what was adjusted by hand on a page, or in the whole document.
pages-told-adjusted = Ajustat de mână
# The heading of those adjustments of the elements on a page that do nothing now, as the line or the paragraph they were asked of has other words, or the line another width.
pages-told-asleep = Nefolosit acum
# Why one does nothing now.
pages-told-asleep-words = Cuvintele s-au schimbat de atunci.
pages-told-asleep-font = Fontul s-a schimbat de atunci.
pages-told-asleep-size = Mărimea fontului s-a schimbat de atunci.
pages-told-asleep-width = Rândul are acum altă lățime.
# Under the list of a page: how many adjustments by hand act on the pages of the whole document, and on how many pages. Pressed, they are all listed, by page.
pages-told-whole = Tot documentul: { $count } pe { $pages ->
    [one] o pagină
    [few] { $pages } pagini
   *[other] { $pages } de pagini
}
# Back from the whole document to the list of the page that is taken.
pages-told-this-page = Această pagină
# Beside a box that has more to carry than it has room for. $name is the element it contains.
pages-told-full-lines = Această casetă este plină. { $count ->
    [one] Un rând din „{ $name }” rămâne pe dinafară și nu se tipărește.
    [few] { $count } rânduri din „{ $name }” rămân pe dinafară și nu se tipăresc.
   *[other] { $count } de rânduri din „{ $name }” rămân pe dinafară și nu se tipăresc.
}
pages-told-full-lines-plain = Această casetă este plină. { $count ->
    [one] Un rând rămâne pe dinafară și nu se tipărește.
    [few] { $count } rânduri rămân pe dinafară și nu se tipăresc.
   *[other] { $count } de rânduri rămân pe dinafară și nu se tipăresc.
}
pages-told-full-others = Această casetă este plină: { $count ->
    [one] o imagine sau un tabel din ea nu are loc și nu se tipărește.
    [few] { $count } imagini sau tabele din ea nu au loc și nu se tipăresc.
   *[other] { $count } de imagini sau tabele din ea nu au loc și nu se tipăresc.
}
pages-told-full-wide = Această casetă este plină: un cuvânt din ea este mai lat decât rândul lui.
pages-told-full = Această casetă este plină.
# Beside where the running text would go on, where no page from here has a box for it.
pages-told-no-box = De aici încolo textul nu are casetă. Restul nu se tipărește.
# Of the box that is chosen, how much of its text has no room and is not printed.
pages-left-over = { $count ->
    [one] 1 rând pe dinafară
    [few] { $count } rânduri pe dinafară
   *[other] { $count } de rânduri pe dinafară
}
pages-left-over-others = { $count ->
    [one] 1 imagine sau tabel pe dinafară
    [few] { $count } imagini sau tabele pe dinafară
   *[other] { $count } de imagini sau tabele pe dinafară
}
# The ways to mend a box that is full, where what is in it cannot go on in another.
pages-told-larger = Mărește caseta
pages-told-smaller-text = Micșorează textul
# Leaves what is told as it is: the words go, and the mark stays.
pages-told-leave = Închide
# Beside a heading that something adjusted by hand has left alone at the foot of a page.
pages-told-heading = Titlul „{ $name }” stă acum singur, cu textul lui pe pagina următoare.
# The same, of a paragraph that is to stand with the next and is no heading.
pages-told-with-next = Acesta trebuie să stea împreună cu ce îi urmează, dar acum stă singur, iar ce îi urmează este pe pagina următoare.
pages-told-foot = Prea puține rânduri din acest paragraf stau jos pe pagină, restul pe cea următoare.
pages-told-head = Prea puține rânduri din acest paragraf stau sus pe pagină, restul pe cea dinainte.
pages-told-divided = Acest paragraf trebuie ținut împreună, iar acum este împărțit între două pagini.
pages-told-later = O imagine sau un tabel scris aici nu a avut loc și stă pe o pagină ulterioară.
# Of a page that ends before what begins a new page, with fewer lines than may stand alone there.
pages-told-end = Prea puține rânduri stau singure pe această pagină, ultima înaintea unei pagini noi.
# Of something of the running text that has no room on any page and stands past its foot all the same; $what: table, picture, formula or text.
pages-told-past = { $what ->
    [table] Acest tabel
    [picture] Această imagine
    [formula] Această ecuație
   *[text] Acest text
} nu are loc pe nicio pagină și trece de marginea de jos a paginii.
# Of a table turned on its side whose head and first row are higher than the page is wide.
pages-told-past-turned = Capul și primul rând ale acestui tabel rotit sunt mai înalte decât este pagina de lată și trec de marginea ei laterală.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
pages-told-past-wide = Această ecuație este mai lată decât caseta ei și trece de marginea casetei.
# Of the text of one part that an image of another part, on the page that faces it, reaches over the fold; $page is that of the image.
pages-told-covered = Imaginea de la pagina { $page } trece peste pliu și acoperă acest text.
# The ways to mend what no longer fits.
pages-told-heading-too = Mută și titlul
pages-told-line-too = Mută și rândul
pages-told-all-next = Mută-l tot pe pagina următoare
pages-told-picture-lower = Fă imaginea mai scundă
pages-told-picture-smaller = Micșorează imaginea

## Keep the pages, a switch at the end of the bar of the pages: where each page
## begins is kept as it is, and what is changed later is made up for nearby, by
## setting a paragraph a line shorter or longer where that does not make it look
## worse. Where it cannot, the pages after it move. While the pages are kept, a
## list beside them says what was done.

pages-keep = Păstrează sfârșiturile de pagină
# The title of that list.
pages-kept-since = De când se păstrează paginile
# The words of a paragraph on a page were set a little closer together, so that it has one line less and the page ends where it did.
pages-kept-closer = Pagina { $page }: un paragraf așezat foarte puțin mai strâns, cu un rând mai puțin
# The same, a little further apart, so that it has one line more.
pages-kept-wider = Pagina { $page }: un paragraf așezat foarte puțin mai larg, cu un rând mai mult
# The same two, done so that a line or two at the end of a chapter, or of what else ends before a new page, are not left alone at the top of the next page.
pages-kept-closer-end = Pagina { $page }: un paragraf așezat foarte puțin mai strâns, cu un rând mai puțin, ca nicio ultimă pagină să nu aibă prea puține rânduri
pages-kept-wider-end = Pagina { $page }: un paragraf așezat foarte puțin mai larg, cu un rând mai mult, ca nicio ultimă pagină să nu aibă prea puține rânduri
# The same two, done so that the text of two pages that face each other ends at one height.
pages-kept-closer-even = Pagina { $page }: un paragraf așezat foarte puțin mai strâns, cu un rând mai puțin, ca paginile față în față să se încheie la aceeași înălțime
pages-kept-wider-even = Pagina { $page }: un paragraf așezat foarte puțin mai larg, cu un rând mai mult, ca paginile față în față să se încheie la aceeași înălțime
# The pages could not be held where they were: they now begin elsewhere in the text.
pages-kept-moved = Paginile { $first }–{ $last } s-au mutat
pages-kept-moved-one = Pagina { $page } s-a mutat
pages-kept-still = Nicio pagină nu s-a mutat

## The numbers of pages, said at the number of a page and from an element (sketches 32 and 32a).
pages-numbers = Numerele paginilor
# In the menu of an element.
pages-numbers-of = Numerele paginilor…
# Over what is said from an element.
pages-numbers-from-element = Numerele paginilor de la „{ $name }”
pages-numbers-shown = Arătat
pages-numbers-counted = Numărată
# The number of the page that is taken.
pages-numbers-this-page = Această pagină este
# Of an element.
pages-numbers-first-page = Prima lui pagină este
# The number that the first page has, among what goes with a document type.
pages-numbers-first = Primul număr
# How the numbers are written: 1, 2, 3 or i, ii, iii, or an example of one's own.
pages-numbers-written = Format
pages-numbers-own = Format propriu…
pages-numbers-holds = Unde se aplică
pages-numbers-hold-page = Această pagină
pages-numbers-hold-on = De aici încolo
pages-numbers-hold-in = În „{ $name }”
# Every element of a level or an other part, by what the writer calls it.
pages-numbers-hold-every = Peste tot: { $part }
pages-numbers-hold-levels = De unde încep nivelurile
pages-numbers-hold-all = Toate paginile
pages-numbers-in-document = În acest document
# A place in the list of what is said: a page by its number.
pages-numbers-page = Pagina { $page }
pages-numbers-not-shown = nearătat
pages-numbers-not-counted = nenumărată
pages-numbers-from = de la { $from }
# The numbers that a place gives, and from which: “1, 2, 3, from 1”.
pages-numbers-shows-from = { $shows }, de la { $from }
