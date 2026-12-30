# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = Stránky
# A page, as it is told to those who cannot see it.
pages-page = Stránka { $number }
# After the field with the number of the page in view: "12 of 340".
pages-of = z { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = Přejít na stránku
pages-not-made = Stránky nelze vytvořit

## How the pages are shown.

pages-zoom = Přiblížení
# The size of the pages against their size on paper.
pages-percent = { $percent } %
pages-larger = Přiblížit
pages-smaller = Oddálit
pages-fit-width = Na šířku okna
# As large as a page can be with all of it seen.
pages-whole = Celá stránka
# One page under another, against two beside each other as in an open book.
pages-one = Jedna stránka
pages-two = Dvě stránky
# A switch over the pages: a thin line is shown round every box on them, also round one with nothing in it. On the screen alone; nothing of it is printed.
pages-borders = Zobrazit hranice všech rámečků

## The pages in a window of their own, on a second screen say. It belongs to the
## window it was opened from, and shows the document that stands there.

# A button over the pages: they are shown in a window of their own, and no longer here.
pages-window = Otevřít v novém okně
# A button in that window: it closes, and the pages are again where they were taken out, in the window it belongs to.
pages-window-back = Vrátit do hlavního okna
# The title of that window, $name the name of the document.
pages-window-title = Stránky · { $name }
pages-window-failed = Stránky nelze zobrazit ve vlastním okně

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
    [one] { $count } připomínka
    [few] { $count } připomínky
   *[other] { $count } připomínek
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = Stránka { $page }: chybí obrázek „{ $name }“
# The same, of a picture that has no name.
pages-picture-gone-nameless = Stránka { $page }: chybí soubor obrázku
# A box on a page has more text than it has room for. The box is called by what it contains, or else by its name in the design of the page.
pages-too-much = Stránka { $page }: v rámečku „{ $box }“ je víc, než se do něj vejde
# The same, of a box that has no name.
pages-too-much-nameless = Stránka { $page }: v rámečku je víc, než se do něj vejde
# Before the pages are printed: from this page on the running text has no box on any page, and is not printed.
pages-no-box = Stránka { $page }: odtud dál text nemá žádný rámeček a zbytek se netiskne
# A font that the document is set in is neither on the computer nor in the document; $instead is the font the pages have in its place.
pages-font-gone = Písmo „{ $font }“ chybí: místo něj se používá { $instead }
# A font lacks some of the letters in the text. $letters are those letters, with spaces between them, $others the fonts they are printed in.
pages-font-letters = „{ $font }“ nemá { $letters }: sázejí se písmem { $others }
# A button that opens a menu of fonts: all letters of the script, “Greek”, are to be set in the one that is chosen.
pages-font-for-script = Písmo pro: { $script }
# Who made the font has said in it that it must not be handed on. Its file is put in the document, as that of other fonts is, only where the writer says so: asked in a message, and at this line.
pages-font-restricted = Tvůrce písma „{ $font }“ označil, že se nesmí předávat dál. Bude-li uchováno v tomto dokumentu, dostane jeho soubor každý, kdo dostane dokument; možná k tomu máte svolení.
# The same, where the writer said that the document is to keep it all the same.
pages-font-restricted-kept = Tvůrce písma „{ $font }“ označil, že se nesmí předávat dál: v tomto dokumentu je uchováno, jak jste určili
# The writer said that the file of a font is not to be put in the document. On a computer where the font is not installed, the pages are set in another.
pages-font-left-out = Písmo „{ $font }“ není v tomto dokumentu uchováno: kde není nainstalováno, použije se jiné
# The file of a font is larger than 50 MB; it is put in the document all the same, until the writer leaves it out. $size is in megabytes.
pages-font-large = Písmo „{ $font }“ má { $size } MB: je-li uchováno v tomto dokumentu, dokument je o tolik větší
# The document is shared through a server ($host) that takes no file larger than $most megabytes, and the file of the font is larger: the others the document is shared with do not get it.
pages-font-server = Písmo „{ $font }“ má { $size } MB a { $host } nepřijímá soubory větší než { $most } MB: ostatní ho nedostanou
# Buttons: the file of the font is to be put in the document, or not.
pages-font-keep = Uchovat
pages-font-leave-out = Vynechat
pages-works-gone = { $count ->
    [one] { $count } citované dílo nebylo nalezeno mezi vašimi záznamy ani v dokumentu.
    [few] { $count } citovaná díla nebyla nalezena mezi vašimi záznamy ani v dokumentu.
   *[other] { $count } citovaných děl nebylo nalezeno mezi vašimi záznamy ani v dokumentu.
}

## What is taken of a page by clicking it. The panel beside the pages has the way in
## to it, "Page 3 > Text box > Paragraph > Line", and its name, and under that what it
## is like: "Size 10.5 pt". One word each, or two.

# The margins at the sides of a page, where no two pages face each other; else they are the inner and the outer.
pages-margin-left = Levý okraj
pages-margin-right = Pravý okraj
# The part of a page that the running text stands in.
pages-box-text = Textový rámeček
pages-box-image = Obrázkový rámeček
# One that waits for an element of the document.
pages-box-element = Rámeček s prvkem
# One with nothing in it.
pages-box = Rámeček
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = Propojení
# Over the pages, after Tie is pressed for a word: the next word pressed in another text is tied to it.
pages-tie-press = Klikněte na slovo v jiném textu
# Gives up tying the word, after Tie was pressed.
pages-tie-give-up = Nepropojovat
# In the panel of a tie: where its two words are to stand.
pages-tie-holds = Držet
pages-tie-same = Na téže stránce
pages-tie-facing = Na protilehlých stránkách
# Said of a tie whose two words do not stand where it says, in its panel and in the list of what was adjusted: the other text has no box on the pages where one word stands, or another tie asks for what cannot be at the same time.
pages-tie-unheld = Nelze dodržet
pages-tie-unheld-box = Druhý text nemá na těchto stránkách rámeček.
pages-tie-unheld-ties = Jiné propojení vyžaduje něco, co nemůže platit zároveň.
# The two pages that a tie's words stand on, in its panel.
pages-pages-two = Stránky { $first } a { $second }
# What can be done with a line: the page ends after this line, and the text goes on on the next.
pages-page-ends = Zde stránka končí
    .also = konec stránky, nová stránka, další stránka
# The first row of the panel for a paragraph: which kind it is of, as the menu over the text has them.
pages-kind = Druh
    .also = styl, citát, verše, seznam
pages-thing-paragraph = Odstavec
pages-thing-heading = Nadpis
pages-thing-note = Poznámka
pages-thing-picture = Obrázek
pages-thing-formula = Rovnice
pages-thing-table = Tabulka
# One of the fields of a table, with what is in it.
pages-cell = Buňka
# How the number, the name, and the first paragraph after the name of every element of a level look, as the path calls them: $level is what the level is called, as Chapter.
pages-level-number = { $level }, číslo
pages-level-name = { $level }, název
pages-level-after = { $level }, první odstavec
pages-level-text = { $level }, text
# The style that every name is based on, taken under All names in the panel Levels.
pages-all-names = Všechny názvy
pages-level-entry = { $level }, položka v obsahu
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = Poznámka na okraji
# What the program makes, as it is called on the path: a line of the table of contents, with a name and the number of its page;
pages-made-contents = Položka v obsahu
# one of the list of figures, and of that of tables;
pages-made-figure = Obrázek v seznamu
pages-made-table = Tabulka v seznamu
# a book or an article as it stands in the bibliography;
pages-made-work = Dílo v bibliografii
# and the lines of the title page, and what else is made of the details of the document.
pages-made-title = Název
pages-made-subtitle = Podnázev
pages-made-authors = Autoři
pages-made-affiliation = Pracoviště
pages-made-roles = Editoři a překladatelé
pages-made-date = Datum
pages-made-half-title = Patitul
pages-made-keywords = Klíčová slova
# A line of a paragraph.
pages-line = Řádek
pages-word = Slovo
# The space between two words.
pages-space = Mezera

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = Písmo
# How large the letters, a page, a box or an image is.
pages-size = Velikost
pages-line-spacing = Řádkování
# Beside the size of a text that was made smaller to have room in its box: "Shrunk to 62 %".
pages-shrunk = Zmenšeno na
# How an element is numbered, at its name: after it stands an example, as "1.1" or "Chapter I".
pages-number = Číslo
# It has no number.
pages-number-none = Žádné
# Over the number of a name on the pages, which can be dragged off it to stand in a box by itself.
pages-number-off = Přetáhněte číslo pryč od názvu
# What can be done with the number of an element that stands in a box by itself: it stands with its name again.
pages-back-to-name = Zpět k názvu
    .also = číslo, společně
# Of a page, a box, an image, a table, and of the space between two words.
pages-width = Šířka
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = Mezery
pages-tight = Těsné
pages-normal = Normální
pages-open = Volné
# Before what a box has in it: "Contains Notes". An element stands there by its name.
pages-carries = Obsahuje
pages-carries-text = Text
pages-carries-notes = Poznámky
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = Název
pages-carries-number = Číslo stránky
pages-carries-nothing = Nic

## What a box contains, chosen in its panel: "Contains [The aurora]", from a
## list of the elements of the document; whether its name is printed as a
## heading; the style of its text.

# Of a box, in the list of what it can contain: the text that is not in a box of its own, which then goes on in this one.
pages-contains-text = Hlavní text
# In the same list, first in it: an element is made for the box, and one goes to it to write.
pages-contains-new-text = Nový text
# The same with an image, which is asked for.
pages-contains-new-image = Nový obrázek…
pages-contains-find = Najít prvek
pages-contains-none-found = Žádný takový prvek
# Beside the name of an element, the page where it has a box: "p. 4", in the list of documents and in that of a box. $page: the number as the page has it.
pages-contains-on = s. { $page }
# The same where it goes on through boxes on several pages.
pages-contains-from-to = s. { $first }–{ $last }
# At a box with a text: whether the program adds pages like its own, with all that is on it, for as long as that has more to come: it does not, one after this page, or together with the page that faces it.
pages-add-pages = Přidávat stránky
    .also = opakovat, znovu, každá, další stránky, textová stránka
pages-add-pages-off = Vypnuto
pages-add-pages-one = Tuto stránku
pages-add-pages-two = Obě stránky
# Where a page of the writer's own stands, or a box that one page alone has: with a place in the text, so that it moves on as more is written before it, or always as that page of the document.
pages-page-is = Stránka
    .also = následovat, pevná, přesunout, zůstat, text
pages-page-follows = Posouvá se s textem
pages-page-stays = Vždy tato stránka
# A switch, after the name of an element, as a chapter: the pages it stands on are its own, and not those of every element like it.
pages-own-pages = Vlastní stránky
    .also = úvodní, první, kapitola, oddíl
# The design of the first of them, by the name of the element.
pages-own-first = { $name }, první stránka
# Among what is said of the whole document: the element that what is written in a new box goes in, chosen from a list.
pages-new-texts-in = Nové texty do
    .also = místo, prvky, strom, pod, rámečky
# In its place where none is chosen yet: it is asked the first time that something is made for a box.
pages-new-texts-unsaid = Nevybráno
# In the window that asks for it: an element that is made for them, whose name can be written over. The name that it has from the start is after that.
pages-new-texts-new = Nový prvek
pages-new-texts-name = Název nového prvku
pages-loose-elements = Volné prvky
# To put a box in the middle of its page.
pages-centre = Na střed stránky
    .also = uprostřed, vodorovně, svisle, zarovnat
pages-centre-across = Vodorovně
pages-centre-down = Svisle
# In a box on the pages that waits for something to be dragged into it, which is not printed.
pages-waits-image = Přetáhněte sem obrázek
pages-waits-element = Přetáhněte sem prvek
pages-style-new = Nový styl…
# Over the list of all styles: which kind of paragraph a paragraph is of where nothing else is said.
pages-ordinary = Běžný odstavec
    .also = výchozí, normální, základní text
pages-style-new-name = Název nového stylu
pages-style-of-type = Styly typu dokumentu
# In the list of all styles of a document: the number or the sign before something ("Note, number", "List, bullet"), a paragraph that
# stands right after another ("Verse after Speaker"), and something so deep ("List, level 2"); and what words are set in.
pages-style-sign = { $style }, číslo
pages-style-bullet = { $style }, odrážka
pages-style-after = { $style } (za: { $after })
pages-style-depth = { $style }, úroveň { $depth }
pages-style-lead = První slova
pages-style-endnote = Koncová poznámka
pages-style-notes-title = Nadpis nad poznámkami
pages-style-notes-name = Nadpis mezi poznámkami
pages-style-running = Záhlaví a zápatí
# The line that a box prints itself where its text goes on on another page, or comes from one: "Continued on page 5".
pages-style-continued = Pokračování
pages-style-note-call = Číslo poznámky v textu
pages-style-todo-done = Úkol, hotovo
# How the numbers of numberings look, in a margin and above, and in the text.
pages-style-number-margin = Číslo na okraji
pages-style-number-text = Číslo v textu
# The authors of an element as they stand in its entry in a contents.
pages-style-entry-authors = Autoři v obsahu

# $length: a number as the language writes it.
pages-mm = { $length } mm
pages-pt = { $length } b.
pages-mm-both = { $width } × { $height } mm

## Adjusting what is taken. After what is adjusted and how it is now stand two
## buttons, a minus and a plus with a word each, that ask for a little less or
## a little more: "Size 10.5 pt  - Smaller  + Larger".

# Of letters, of an image, and of the space between two words.
pages-smaller-it = Menší
pages-larger-it = Větší
# Of the spaces between the words of a line, and of how far apart the lines are.
pages-tighter = Těsnější
pages-looser = Volnější

# A button with a pin: what is adjusted is kept as it is, whatever else is
# changed about it. Pressed, it says that it is so, and pressed again it is not.
pages-fix = Zafixovat
pages-fixed = Zafixováno
# A small button with an arrow back: takes away what was said here by hand, so
# that it is again as the document has it.
pages-let-go = Vrátit původní

## A button at words that lead somewhere, as "Figure 2" or a line of the
## contents. Where they lead to an address of the web, the button says that.

pages-go-to-page = Přejít na stránku { $number }
# The same, where it is on the page one is at.
pages-go-there = Přejít tam

## What is taken of a page, dragged: a box to another place or size, a picture
## out of its text to a place of its own, and how near text may come.

# Beside a box while it is dragged to another place: how far its left side is
# from the left margin, and its top from the top margin. $across and $down are
# lengths, as "12 mm".
pages-moving-place = { $across } zleva, { $down } shora
# Where an image, a table or an equation of a text stands: in line, where it was written, or on the page at the top of the text, at the bottom, or wherever it was let go.
pages-position = Poloha
    .also = přesunout, místo, ukotvit, pevná, dole
pages-position-line = V řádku
pages-position-top = Nahoře
pages-position-foot = Dole
pages-position-free = Volně
# Of one that is not in line, on which page it is: "On the page of [Text before]", the page that has the text before it, or the first of the text after it.
pages-page-of = Na stránce, kde je
pages-text-before = Text před
pages-text-after = Text za
# The text goes round it; where it has a shape of its own, round that or round a square.
pages-text-round = Kolem něj
# Of a box: the text of another box is printed over it, or it hides that text.
pages-text-over = Tiskne se přes něj
pages-text-under = Je jím zakryt

## Where an adjustment holds: a menu after a line, shown by the name of what is chosen.

# At this paragraph, line, word, space, image, table or column and no other.
pages-only-here = Jen zde
pages-only-this-page = Tato stránka
# Of a box: on this page and on all like it that come after.
pages-from-here-on = Odtud dál
# In an element and all that stands in it, $name: In “The tides”.
pages-in = V prvku „{ $name }“
# All of the same kind in the document. $style is what the kind is called in the lists of kinds: Every Byline.
pages-every = Všude: { $style }
# The same of the kind that is called Text: all others have what they say nothing of from it.
pages-every-text = Všechen text
# The same of a kind that is called as several already: All Foreign words.
pages-every-several = Všechna místa: { $style }
# The same of words that are given a mark, by the name of that: All words in Italic.
pages-every-word = Všechna slova: { $style }
# The names of all elements of a level, their numbers, and their entries in the contents: Every Chapter heading.
pages-every-heading = Každý nadpis: { $level }
pages-every-number = Každé číslo: { $level }
pages-every-entry = Každá položka v obsahu: { $level }
# The same where the document has no levels: of every name, or of every one that is so deep, 1 being the first.
pages-every-any-heading = Každý nadpis
pages-every-any-heading-depth = Každý nadpis úrovně { $depth }
pages-every-heading-number = Každé číslo nadpisu
pages-every-heading-number-depth = Každé číslo nadpisu úrovně { $depth }
# Of a paragraph: all of its kind that stand right after such as it stands after; $style is what those are called: After Quotation.
pages-after = Za odstavcem: { $style }
# The same after the heading of an element: of a level, After Chapter heading, or of any.
pages-after-heading = Za nadpisem: { $level }
pages-after-any-heading = Za nadpisem
# Of an image, a table and a formula: all of them in the document.
pages-all-images = Všechny obrázky
pages-all-tables = Všechny tabulky
pages-all-formulas = Všechny rovnice
pages-all-pages = Všechny stránky
# Where the document has pages of several designs: all of the same design as this one, by what that is called; and where it has no name.
pages-every-page-of = Každá stránka s rozvržením „{ $design }“
pages-every-page = Každá stránka jako tato
# Of a cell of a table: for its row, or its column.
pages-row-of-it = Řádek
pages-column-of-it = Sloupec
# What is said of the document itself.
pages-whole-document = Celý dokument
# The button of the menu, told to those who cannot see it; $place is one of those above.
pages-holds = Platnost: { $place }

## Another document type is chosen, and what was adjusted for the whole
## document goes. The writer is asked first, and told what it was.

pages-type-title = Zvolit typ „{ $name }“?
# Before a list of what was adjusted, a line for each thing, as in pages-changed.
pages-type-goes = Co jste upravili pro celý dokument, zmizí s typem dokumentu, který opouštíte:
# In that list, a line for each choice of the writer's own in the document (Page size, with A5 and A4).
pages-type-goes-choice = Volba { $name }
# After the list. Undo is Ctrl+Z.
pages-type-stays = Co jste upravili v jednom prvku nebo na jednom místě, zůstane.
# Before a list, a line for each element, of what does nothing once another type is chosen: it was adjusted of something that only the old type has.
pages-type-idle = Co jste upravili v těchto prvcích, u nich zůstane, ale v typu dokumentu, který volíte, nemá účinek:
# An element and what was adjusted in it: "The tides: Heading: Size".
pages-type-idle-in = { $name }: { $what }
# What an element is set as, which the other type has not. $part: what it is called, Interlude.
pages-type-idle-set-as = sázeno jako { $part }
pages-type-rest-stays = Ostatní, co jste upravili v jednom prvku nebo na jednom místě, zůstane.
pages-type-choose = Zvolit
# Over a list of what the writer has changed or added among what the type that is left brought, each with a tick.
pages-type-keep = Ponechat
# A thing and what was adjusted of it, $what a list: "Paragraph: Size, Line spacing".
pages-changed = { $of }: { $what }
# Last in such a list.
pages-changed-others = Jiné změny

## Add, at the end of the bar of the pages: a menu of what can be drawn on a page.

pages-add = Přidat
pages-add-box = Textový rámeček
pages-add-picture = Obrázek
# A line drawn on a page, whichever way.
pages-add-line = Čára
# A box with a ground, square at first, which can be made round or cut to another shape.
pages-add-shape = Tvar
# A shape or a curved line of the writer's own, drawn point by point.
pages-add-freeform = Volný tvar
# A box that waits for an image, or for an element, to be dragged into it; it prints nothing until then.
pages-add-image-frame = Obrázkový rámeček
pages-add-element-frame = Rámeček s prvkem
# The last entry of that menu: a page. Where it can be put in more places than one, these stand under it.
pages-add-page = Stránka
# The title of the dialog in which the picture to be drawn on a page is chosen.
pages-add-picture-choose = Vyberte obrázek

# A picture was drawn on a page that has no text of the document on it to put it into.

## The boxes that a text runs through.

# Of the boxes that the text of an element runs through, the one that is chosen: "Box 2 of 3".
pages-box-of = Rámeček { $number } z { $count }
# On the button beside that: the boxes are pressed in the order the text is to run through them.
pages-order = Pořadí
# Beside "Box 2 of 3": takes the box before it in the order the text runs, or the one after.
pages-box-previous = Předchozí
pages-box-next = Další
# A switch: a line is shown over the pages from each of these boxes to the next.
pages-between = Čára mezi rámečky
# Over the pages, after Go on in another box is pressed: the box is waited for.
pages-go-on-press = Klikněte na rámeček, nebo nakreslete nový
# Over the pages, while the colour is waited for that is to be transparent in an image.
pages-pick-press = Klikněte na barvu v obrázku

## On which of its pages a box is that comes on many.

# Switches: no page before this one has the box; and no page after it.
pages-begins-here = Zde začíná
    .also = první, začátek, od této stránky
pages-ends-here = Zde končí
    .also = poslední, konec, do této stránky
# How each is told of among what was adjusted on a page by hand. The box is not on that page and those after it, or not on that page alone.
pages-told-stops-here = Odtud dál ne
pages-told-out-here = Na této stránce ne
# Of a box that was taken out of a page, in the list of what lies on it: has it there again.
pages-put-back = Vrátit
# Where an adjustment of a box holds: in every box that contains the element $name.
pages-all-boxes-of = Všechny rámečky prvku „{ $name }“
# While the order of the boxes is said anew: what to do, pressing them one after another.
pages-order-press = Klikejte na rámečky v pořadí
# Takes away the order said by hand: the text runs through the pages in their order, and on a page through its boxes as they stand.
pages-order-pages = Pořadí stránek

## Two texts kept in step all through: chosen in the panel of a box of either, by three ways, each of which says first what it found.

# Before what the text of a box is in step with: "In step with [The speech]", or None; and over the list of the texts it can be in step with.
pages-in-step = Souběžně s
    .also = paralelně, vedle sebe, zrcadlové texty
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = Souběžně s textem „{ $name }“
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = { $one } a { $other }
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = Jiné texty
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = Žádný jiný text nemá rámeček.
# The first way: the two texts stand on the same pages where they have the same number at a place in the text.
pages-in-step-numbers = Kde mají oba stejné číslo
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = Odstavec po odstavci
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = Rovnoměrně mezi propojeními
# What the first way found: how many numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] Žádná čísla v obou
    [one] Jedno číslo v obou
    [few] { $count } čísla v obou
   *[other] { $count } čísel v obou
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
    [one] Jeden odstavec
    [few] { $one } odstavce
   *[other] { $one } odstavců
  } a { $other }
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] Žádná ruční propojení
    [one] Jedno ruční propojení
    [few] { $count } ruční propojení
   *[other] { $count } ručních propojení
  }
# The ways in a few words, where it is told how two texts are in step: "same numbers, paragraph by paragraph".
pages-in-step-short-numbers = stejná čísla
pages-in-step-short-paragraphs = odstavec po odstavci
pages-in-step-short-evenly = rovnoměrně mezi propojeními
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name }: { $ways }

## All pages of a document, small, chosen where the zoom is chosen: found, added, taken away and moved.

# In the menu of the zoom, and on its button while they are shown.
pages-all = Všechny stránky
# The field over the list of the pages: what is written is the number of a page, or words of the text it is on.
pages-all-find = Stránka nebo text
# Where words were found, the one gone to among them: "2 of 9".
pages-all-found = { $at } z { $count }
pages-all-not-found = Nenalezeno
# Over the pages of the document that were laid out by hand, one by one.
pages-all-laid = Rozvrženo ručně
# Over the pages after those laid by hand, on which what has no box yet stands as ordinary text.
pages-all-rest = Zatím neumístěno
# Beside "Laid by hand": which pages they are.
pages-all-page = stránka { $page }
pages-all-from-to = stránky { $first } až { $last }
# Over the pages: all of them, only those on which something was adjusted by hand, or those with something to look at, as what no longer fits.
pages-all-all = Vše
pages-all-adjusted = Upraveno ručně
pages-all-look = Ke kontrole
pages-all-none-adjusted = Žádná stránka nebyla upravena ručně.
pages-all-none-look = Není co kontrolovat.
# The three dots at a page, which open its menu.
pages-all-menu = Další
# The page is shown with what is said of its design, and other designs for it.
pages-all-design = Rozvržení…

## The design of a page that is taken, in its panel: pressed, the designs of the document are shown as small pages to choose among.

# What a page is made by: its boxes, their places and how they look.
pages-design = Rozvržení
# A page whose design is its own alone, laid by hand, and not one of those the document has.
pages-design-own = Vlastní
# The last of the small pages: a design of the document made of the page as it is.
pages-design-new = Nové rozvržení
# The small pages, told to those who cannot see them.
pages-design-all = Rozvržení stránek
# Where the design chosen holds, told to those who cannot see it.
pages-design-holds = Platnost
# Where the design chosen holds: for the first page of every element of a level or an other part, $division by what the document calls it, "chapter".
pages-design-first-of-every = První stránka každého výskytu: { $division }
# Over the field in which the writer names a design made of the page.
pages-design-of-page = Název rozvržení
pages-design-make = Vytvořit rozvržení
# In a box on a page that waits to be told what it contains; pressed, it is chosen.
pages-design-choose-element = Vyberte prvek

## What is told of a page: what was adjusted on it by hand, a box that is full, and what no longer fits.

# What an adjustment was made at, where it was said of a whole page.
pages-told-page = Stránka
# An adjustment in the list of those of a page: what it was made at, and the words that stand there. "Line: “likely that he may fall in love…”"
pages-told-of = { $what }: „{ $words }“
# Of a box in the list: it was drawn on this page by hand.
pages-told-drawn = Nakresleno na této stránce
# Of a picture placed on a page by hand, in the list of what was adjusted on it.
pages-told-placed = Umístěno na této stránce
# What was said of an adjustment: a setting was asked to be more, or less, than the design has it.
pages-told-more = { $setting }: více
pages-told-less = { $setting }: méně
# What was said of a space: its width was fixed. $value is a length, "1.9 pt".
pages-told-fixed = Zafixováno na { $value }
# What was said of an adjustment: a setting and what it was set to.
pages-told-set = { $setting }: { $value }
# The heading of the list of what was adjusted by hand on a page, or in the whole document.
pages-told-adjusted = Upraveno ručně
# The heading of those adjustments of the elements on a page that do nothing now, as the line or the paragraph they were asked of has other words, or the line another width.
pages-told-asleep = Teď se nepoužívá
# Why one does nothing now.
pages-told-asleep-words = Slova se od té doby změnila.
pages-told-asleep-font = Písmo se od té doby změnilo.
pages-told-asleep-size = Velikost písma se od té doby změnila.
pages-told-asleep-width = Řádek má teď jinou šířku.
# Under the list of a page: how many adjustments by hand act on the pages of the whole document, and on how many pages. Pressed, they are all listed, by page.
pages-told-whole = Celý dokument: { $count } na { $pages ->
    [one] jedné stránce
    [few] { $pages } stránkách
   *[other] { $pages } stránkách
}
# Back from the whole document to the list of the page that is taken.
pages-told-this-page = Tato stránka
# Beside a box that has more to carry than it has room for. $name is the element it contains.
pages-told-full-lines = Tento rámeček je plný. { $count ->
    [one] Jeden řádek prvku „{ $name }“ zbývá a netiskne se.
    [few] { $count } řádky prvku „{ $name }“ zbývají a netisknou se.
   *[other] { $count } řádků prvku „{ $name }“ zbývá a netiskne se.
}
pages-told-full-lines-plain = Tento rámeček je plný. { $count ->
    [one] Jeden řádek zbývá a netiskne se.
    [few] { $count } řádky zbývají a netisknou se.
   *[other] { $count } řádků zbývá a netiskne se.
}
pages-told-full-others = Tento rámeček je plný: { $count ->
    [one] obrázek nebo tabulka se do něj nevejde a netiskne se.
    [few] { $count } obrázky nebo tabulky se do něj nevejdou a netisknou se.
   *[other] { $count } obrázků nebo tabulek se do něj nevejde a netiskne se.
}
pages-told-full-wide = Tento rámeček je plný: slovo v něm je širší než jeho řádek.
pages-told-full = Tento rámeček je plný.
# Beside where the running text would go on, where no page from here has a box for it.
pages-told-no-box = Odtud dál text nemá žádný rámeček. Zbytek se netiskne.
# Of the box that is chosen, how much of its text has no room and is not printed.
pages-left-over = { $count ->
    [one] Zbývá 1 řádek
    [few] Zbývají { $count } řádky
   *[other] Zbývá { $count } řádků
}
pages-left-over-others = { $count ->
    [one] Zbývá 1 obrázek nebo tabulka
    [few] Zbývají { $count } obrázky nebo tabulky
   *[other] Zbývá { $count } obrázků nebo tabulek
}
# The ways to mend a box that is full, where what is in it cannot go on in another.
pages-told-larger = Zvětšit rámeček
pages-told-smaller-text = Zmenšit text
# Leaves what is told as it is: the words go, and the mark stays.
pages-told-leave = Zavřít
# Beside a heading that something adjusted by hand has left alone at the foot of a page.
pages-told-heading = Nadpis „{ $name }“ teď stojí sám a jeho text je až na další stránce.
# The same, of a paragraph that is to stand with the next and is no heading.
pages-told-with-next = Toto má zůstat pohromadě s tím, co následuje, ale teď to stojí samo a pokračování je až na další stránce.
pages-told-foot = Dole na stránce stojí příliš málo řádků tohoto odstavce, zbytek je na další.
pages-told-head = Nahoře na stránce stojí příliš málo řádků tohoto odstavce, zbytek je na předchozí.
pages-told-divided = Tento odstavec se nemá rozdělovat, a teď je rozdělen mezi dvě stránky.
pages-told-later = Obrázek nebo tabulka z tohoto místa se sem nevešly a stojí na pozdější stránce.
# Of a page that ends before what begins a new page, with fewer lines than may stand alone there.
pages-told-end = Na této stránce, poslední před začátkem nové, zůstalo příliš málo řádků.
# Of something of the running text that has no room on any page and stands past its foot all the same; $what: table, picture, formula or text.
pages-told-past = { $what ->
    [table] Tato tabulka
    [picture] Tento obrázek
    [formula] Tato rovnice
   *[text] Tento text
} se nevejde na žádnou stránku a přesahuje její dolní hranu.
# Of a table turned on its side whose head and first row are higher than the page is wide.
pages-told-past-turned = Záhlaví a první řádek této tabulky otočené na bok jsou vyšší, než je stránka široká, a přesahují její boční hranu.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
pages-told-past-wide = Tato rovnice je širší než její rámeček a přesahuje jeho boční hranu.
# Of the text of one part that an image of another part, on the page that faces it, reaches over the fold; $page is that of the image.
pages-told-covered = Obrázek na stránce { $page } přesahuje přes ohyb na tento text.
# The ways to mend what no longer fits.
pages-told-heading-too = Přesunout i nadpis
pages-told-line-too = Přesunout i řádek
pages-told-all-next = Přesunout celý na další stránku
pages-told-picture-lower = Snížit výšku obrázku
pages-told-picture-smaller = Zmenšit obrázek

## Keep the pages, a switch at the end of the bar of the pages: where each page
## begins is kept as it is, and what is changed later is made up for nearby, by
## setting a paragraph a line shorter or longer where that does not make it look
## worse. Where it cannot, the pages after it move. While the pages are kept, a
## list beside them says what was done.

pages-keep = Zachovat konce stránek
# The title of that list.
pages-kept-since = Od zachování stránek
# The words of a paragraph on a page were set a little closer together, so that it has one line less and the page ends where it did.
pages-kept-closer = Stránka { $page }: odstavec vysazen nepatrně těsněji, o řádek méně
# The same, a little further apart, so that it has one line more.
pages-kept-wider = Stránka { $page }: odstavec vysazen nepatrně šířeji, o řádek více
# The same two, done so that a line or two at the end of a chapter, or of what else ends before a new page, are not left alone at the top of the next page.
pages-kept-closer-end = Stránka { $page }: odstavec vysazen nepatrně těsněji, o řádek méně, aby žádná poslední stránka neměla příliš málo řádků
pages-kept-wider-end = Stránka { $page }: odstavec vysazen nepatrně šířeji, o řádek více, aby žádná poslední stránka neměla příliš málo řádků
# The same two, done so that the text of two pages that face each other ends at one height.
pages-kept-closer-even = Stránka { $page }: odstavec vysazen nepatrně těsněji, o řádek méně, aby protilehlé stránky končily ve stejné výšce
pages-kept-wider-even = Stránka { $page }: odstavec vysazen nepatrně šířeji, o řádek více, aby protilehlé stránky končily ve stejné výšce
# The pages could not be held where they were: they now begin elsewhere in the text.
pages-kept-moved = Stránky { $first } až { $last } se posunuly
pages-kept-moved-one = Stránka { $page } se posunula
pages-kept-still = Žádná stránka se neposunula

## The numbers of pages, said at the number of a page and from an element (sketches 32 and 32a).
pages-numbers = Čísla stránek
# In the menu of an element.
pages-numbers-of = Čísla stránek…
# Over what is said from an element.
pages-numbers-from-element = Čísla stránek od prvku „{ $name }“
pages-numbers-shown = Zobrazují se
pages-numbers-counted = Počítají se
# The number of the page that is taken.
pages-numbers-this-page = Tato stránka je
# Of an element.
pages-numbers-first-page = Jeho první stránka je
# The number that the first page has, among what goes with a document type.
pages-numbers-first = První číslo
# How the numbers are written: 1, 2, 3 or i, ii, iii, or an example of one's own.
pages-numbers-written = Formát
pages-numbers-own = Vlastní…
pages-numbers-holds = Platnost
pages-numbers-hold-page = Tato stránka
pages-numbers-hold-on = Odtud dál
pages-numbers-hold-in = V prvku „{ $name }“
# Every element of a level or an other part, by what the writer calls it.
pages-numbers-hold-every = Všude: { $part }
pages-numbers-hold-levels = Odkud začínají úrovně
pages-numbers-hold-all = Všechny stránky
pages-numbers-in-document = V tomto dokumentu
# A place in the list of what is said: a page by its number.
pages-numbers-page = Stránka { $page }
pages-numbers-not-shown = nezobrazují se
pages-numbers-not-counted = nepočítají se
pages-numbers-from = od { $from }
# The numbers that a place gives, and from which: “1, 2, 3, from 1”.
pages-numbers-shows-from = { $shows }, od { $from }
