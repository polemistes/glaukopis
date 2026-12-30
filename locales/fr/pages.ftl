# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = Pages
# A page, as it is told to those who cannot see it.
pages-page = Page { $number }
# After the field with the number of the page in view: "12 of 340".
pages-of = sur { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = Aller à une page
pages-not-made = Les pages n’ont pas pu être composées

## How the pages are shown.

pages-zoom = Zoom
# The size of the pages against their size on paper.
pages-percent = { $percent } %
pages-larger = Agrandir
pages-smaller = Réduire
pages-fit-width = Ajuster à la largeur
# As large as a page can be with all of it seen.
pages-whole = Page entière
# One page under another, against two beside each other as in an open book.
pages-one = Une page
pages-two = Deux pages
# A switch over the pages: a thin line is shown round every box on them, also round one with nothing in it. On the screen alone; nothing of it is printed.
pages-borders = Afficher le contour de tous les cadres

## The pages in a window of their own, on a second screen say. It belongs to the
## window it was opened from, and shows the document that stands there.

# A button over the pages: they are shown in a window of their own, and no longer here.
pages-window = Ouvrir dans une nouvelle fenêtre
# A button in that window: it closes, and the pages are again where they were taken out, in the window it belongs to.
pages-window-back = Revenir à la fenêtre principale
# The title of that window, $name the name of the document.
pages-window-title = Pages · { $name }
pages-window-failed = Les pages n’ont pas pu être affichées dans une fenêtre à part

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
    [one] { $count } remarque
    [many] { $count } remarques
   *[other] { $count } remarques
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = Page { $page } : l’image « { $name } » est introuvable
# The same, of a picture that has no name.
pages-picture-gone-nameless = Page { $page } : le fichier d’une image est introuvable
# A box on a page has more text than it has room for. The box is called by what it contains, or else by its name in the design of the page.
pages-too-much = Page { $page } : plus que ce qui tient dans « { $box } »
# The same, of a box that has no name.
pages-too-much-nameless = Page { $page } : plus que ce qui tient dans un cadre
# Before the pages are printed: from this page on the running text has no box on any page, and is not printed.
pages-no-box = Page { $page } : le texte n’a plus de cadre à partir d’ici, et le reste n’est pas imprimé
# A font that the document is set in is neither on the computer nor in the document; $instead is the font the pages have in its place.
pages-font-gone = La police « { $font } » est introuvable : { $instead } est utilisée à la place
# A font lacks some of the letters in the text. $letters are those letters, with spaces between them, $others the fonts they are printed in.
pages-font-letters = « { $font } » n’a pas { $letters } : ces lettres sont composées en { $others }
# A button that opens a menu of fonts: all letters of the script, “Greek”, are to be set in the one that is chosen.
pages-font-for-script = Police pour { $script }
# Who made the font has said in it that it must not be handed on. Its file is put in the document, as that of other fonts is, only where the writer says so: asked in a message, and at this line.
pages-font-restricted = L’auteur de « { $font } » l’a marquée comme ne devant pas être transmise. Gardé dans ce document, son fichier va à tous ceux qui reçoivent le document ; vous en avez peut-être l’autorisation.
# The same, where the writer said that the document is to keep it all the same.
pages-font-restricted-kept = L’auteur de « { $font } » l’a marquée comme ne devant pas être transmise : elle est gardée dans ce document, comme vous l’avez dit
# The writer said that the file of a font is not to be put in the document. On a computer where the font is not installed, the pages are set in another.
pages-font-left-out = « { $font } » n’est pas gardée dans ce document : là où elle n’est pas installée, une autre est utilisée
# The file of a font is larger than 50 MB; it is put in the document all the same, until the writer leaves it out. $size is in megabytes.
pages-font-large = « { $font } » pèse { $size } Mo : gardée dans ce document, elle l’alourdit d’autant
# The document is shared through a server ($host) that takes no file larger than $most megabytes, and the file of the font is larger: the others the document is shared with do not get it.
pages-font-server = « { $font } » pèse { $size } Mo, et { $host } n’accepte aucun fichier de plus de { $most } Mo : les autres ne la reçoivent pas
# Buttons: the file of the font is to be put in the document, or not.
pages-font-keep = La garder
pages-font-leave-out = La laisser de côté
pages-works-gone = { $count ->
    [one] { $count } œuvre citée est introuvable, dans vos références comme dans le document.
    [many] { $count } œuvres citées sont introuvables, dans vos références comme dans le document.
   *[other] { $count } œuvres citées sont introuvables, dans vos références comme dans le document.
}

## What is taken of a page by clicking it. The panel beside the pages has the way in
## to it, "Page 3 > Text box > Paragraph > Line", and its name, and under that what it
## is like: "Size 10.5 pt". One word each, or two.

# The margins at the sides of a page, where no two pages face each other; else they are the inner and the outer.
pages-margin-left = Marge de gauche
pages-margin-right = Marge de droite
# The part of a page that the running text stands in.
pages-box-text = Cadre de texte
pages-box-image = Cadre d’image
# One that waits for an element of the document.
pages-box-element = Cadre d’élément
# One with nothing in it.
pages-box = Cadre
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = Attache
# Over the pages, after Tie is pressed for a word: the next word pressed in another text is tied to it.
pages-tie-press = Cliquez sur un mot d’un autre texte
# Gives up tying the word, after Tie was pressed.
pages-tie-give-up = Ne pas attacher
# In the panel of a tie: where its two words are to stand.
pages-tie-holds = Tient
pages-tie-same = Sur la même page
pages-tie-facing = Sur des pages en regard
# Said of a tie whose two words do not stand where it says, in its panel and in the list of what was adjusted: the other text has no box on the pages where one word stands, or another tie asks for what cannot be at the same time.
pages-tie-unheld = Ne tient pas
pages-tie-unheld-box = L’autre texte n’a pas de cadre sur ces pages.
pages-tie-unheld-ties = Une autre attache demande ce qui ne peut pas être en même temps.
# The two pages that a tie's words stand on, in its panel.
pages-pages-two = Pages { $first } et { $second }
# What can be done with a line: the page ends after this line, and the text goes on on the next.
pages-page-ends = La page s’arrête ici
    .also = saut de page, nouvelle page, page suivante
# The first row of the panel for a paragraph: which kind it is of, as the menu over the text has them.
pages-kind = Type
    .also = style, citation, vers, liste
pages-thing-paragraph = Paragraphe
pages-thing-heading = Titre
pages-thing-note = Note
pages-thing-picture = Image
pages-thing-formula = Équation
pages-thing-table = Tableau
# One of the fields of a table, with what is in it.
pages-cell = Cellule
# How the number, the name, and the first paragraph after the name of every element of a level look, as the path calls them: $level is what the level is called, as Chapter.
pages-level-number = { $level }, numéro
pages-level-name = { $level }, nom
pages-level-after = { $level }, premier paragraphe
pages-level-text = { $level }, texte
# The style that every name is based on, taken under All names in the panel Levels.
pages-all-names = Tous les noms
pages-level-entry = { $level }, entrée de la table des matières
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = Note marginale
# What the program makes, as it is called on the path: a line of the table of contents, with a name and the number of its page;
pages-made-contents = Entrée de la table des matières
# one of the list of figures, and of that of tables;
pages-made-figure = Figure de la liste
pages-made-table = Tableau de la liste
# a book or an article as it stands in the bibliography;
pages-made-work = Œuvre de la bibliographie
# and the lines of the title page, and what else is made of the details of the document.
pages-made-title = Titre
pages-made-subtitle = Sous-titre
pages-made-authors = Auteurs
pages-made-affiliation = Affiliation
pages-made-roles = Éditeurs scientifiques et traducteurs
pages-made-date = Date
pages-made-half-title = Faux-titre
pages-made-keywords = Mots-clés
# A line of a paragraph.
pages-line = Ligne
pages-word = Mot
# The space between two words.
pages-space = Espace

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = Police
# How large the letters, a page, a box or an image is.
pages-size = Taille
pages-line-spacing = Interligne
# Beside the size of a text that was made smaller to have room in its box: "Shrunk to 62 %".
pages-shrunk = Réduit à
# How an element is numbered, at its name: after it stands an example, as "1.1" or "Chapter I".
pages-number = Numéro
# It has no number.
pages-number-none = Aucun
# Over the number of a name on the pages, which can be dragged off it to stand in a box by itself.
pages-number-off = Glisser le numéro hors du nom
# What can be done with the number of an element that stands in a box by itself: it stands with its name again.
pages-back-to-name = Remettre avec le nom
    .also = numéro, ensemble
# Of a page, a box, an image, a table, and of the space between two words.
pages-width = Largeur
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = Espaces
pages-tight = Serrées
pages-normal = Normales
pages-open = Larges
# Before what a box has in it: "Contains Notes". An element stands there by its name.
pages-carries = Contient
pages-carries-text = Texte
pages-carries-notes = Notes
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = Nom
pages-carries-number = Numéro de page
pages-carries-nothing = Rien

## What a box contains, chosen in its panel: "Contains [The aurora]", from a
## list of the elements of the document; whether its name is printed as a
## heading; the style of its text.

# Of a box, in the list of what it can contain: the text that is not in a box of its own, which then goes on in this one.
pages-contains-text = Texte principal
# In the same list, first in it: an element is made for the box, and one goes to it to write.
pages-contains-new-text = Nouveau texte
# The same with an image, which is asked for.
pages-contains-new-image = Nouvelle image…
pages-contains-find = Trouver un élément
pages-contains-none-found = Aucun élément de ce nom
# Beside the name of an element, the page where it has a box: "p. 4", in the list of documents and in that of a box. $page: the number as the page has it.
pages-contains-on = p. { $page }
# The same where it goes on through boxes on several pages.
pages-contains-from-to = p. { $first }–{ $last }
# At a box with a text: whether the program adds pages like its own, with all that is on it, for as long as that has more to come: it does not, one after this page, or together with the page that faces it.
pages-add-pages = Ajouter des pages
    .also = répéter, de nouveau, chaque, plus de pages, page de texte
pages-add-pages-off = Non
pages-add-pages-one = Cette page
pages-add-pages-two = Les deux pages
# Where a page of the writer's own stands, or a box that one page alone has: with a place in the text, so that it moves on as more is written before it, or always as that page of the document.
pages-page-is = Page
    .also = suivre, fixe, déplacer, rester, texte
pages-page-follows = Suit le texte
pages-page-stays = Toujours cette page
# A switch, after the name of an element, as a chapter: the pages it stands on are its own, and not those of every element like it.
pages-own-pages = Pages propres
    .also = ouverture, première, chapitre, section
# The design of the first of them, by the name of the element.
pages-own-first = { $name }, première page
# Among what is said of the whole document: the element that what is written in a new box goes in, chosen from a list.
pages-new-texts-in = Nouveaux textes dans
    .also = place, éléments, arbre, sous, cadres
# In its place where none is chosen yet: it is asked the first time that something is made for a box.
pages-new-texts-unsaid = Non choisi
# In the window that asks for it: an element that is made for them, whose name can be written over. The name that it has from the start is after that.
pages-new-texts-new = Nouvel élément
pages-new-texts-name = Nom du nouvel élément
pages-loose-elements = Éléments isolés
# To put a box in the middle of its page.
pages-centre = Centrer sur la page
    .also = milieu, horizontalement, verticalement, aligner
pages-centre-across = Horizontalement
pages-centre-down = Verticalement
# In a box on the pages that waits for something to be dragged into it, which is not printed.
pages-waits-image = Glissez une image ici
pages-waits-element = Glissez un élément ici
pages-style-new = Nouveau style…
# Over the list of all styles: which kind of paragraph a paragraph is of where nothing else is said.
pages-ordinary = Paragraphe ordinaire
    .also = par défaut, normal, corps du texte
pages-style-new-name = Nom du nouveau style
pages-style-of-type = Styles du type de document
# In the list of all styles of a document: the number or the sign before something ("Note, number", "List, bullet"), a paragraph that
# stands right after another ("Verse after Speaker"), and something so deep ("List, level 2"); and what words are set in.
pages-style-sign = { $style }, numéro
pages-style-bullet = { $style }, puce
pages-style-after = { $style } après { $after }
pages-style-depth = { $style }, niveau { $depth }
pages-style-lead = Premiers mots
pages-style-endnote = Note de fin
pages-style-notes-title = Titre au-dessus des notes
pages-style-notes-name = Titre parmi les notes
pages-style-running = En-tête et pied de page
# The line that a box prints itself where its text goes on on another page, or comes from one: "Continued on page 5".
pages-style-continued = Suite
pages-style-note-call = Appel de note dans le texte
pages-style-todo-done = À faire, fait
# How the numbers of numberings look, in a margin and above, and in the text.
pages-style-number-margin = Numéro dans la marge
pages-style-number-text = Numéro dans le texte
# The authors of an element as they stand in its entry in a contents.
pages-style-entry-authors = Auteurs dans la table des matières

# $length: a number as the language writes it.
pages-mm = { $length } mm
pages-pt = { $length } pt
pages-mm-both = { $width } × { $height } mm

## Adjusting what is taken. After what is adjusted and how it is now stand two
## buttons, a minus and a plus with a word each, that ask for a little less or
## a little more: "Size 10.5 pt  - Smaller  + Larger".

# Of letters, of an image, and of the space between two words.
pages-smaller-it = Plus petit
pages-larger-it = Plus grand
# Of the spaces between the words of a line, and of how far apart the lines are.
pages-tighter = Plus serré
pages-looser = Plus lâche

# A button with a pin: what is adjusted is kept as it is, whatever else is
# changed about it. Pressed, it says that it is so, and pressed again it is not.
pages-fix = Fixer
pages-fixed = Fixé
# A small button with an arrow back: takes away what was said here by hand, so
# that it is again as the document has it.
pages-let-go = Réinitialiser

## A button at words that lead somewhere, as "Figure 2" or a line of the
## contents. Where they lead to an address of the web, the button says that.

pages-go-to-page = Aller à la page { $number }
# The same, where it is on the page one is at.
pages-go-there = Y aller

## What is taken of a page, dragged: a box to another place or size, a picture
## out of its text to a place of its own, and how near text may come.

# Beside a box while it is dragged to another place: how far its left side is
# from the left margin, and its top from the top margin. $across and $down are
# lengths, as "12 mm".
pages-moving-place = { $across } à partir de la gauche, { $down } à partir du haut
# Where an image, a table or an equation of a text stands: in line, where it was written, or on the page at the top of the text, at the bottom, or wherever it was let go.
pages-position = Position
    .also = déplacer, placer, ancrer, fixe, pied
pages-position-line = Dans la ligne
pages-position-top = En haut
pages-position-foot = En bas
pages-position-free = Libre
# Of one that is not in line, on which page it is: "On the page of [Text before]", the page that has the text before it, or the first of the text after it.
pages-page-of = Sur la page du
pages-text-before = Texte qui précède
pages-text-after = Texte qui suit
# The text goes round it; where it has a shape of its own, round that or round a square.
pages-text-round = Autour
# Of a box: the text of another box is printed over it, or it hides that text.
pages-text-over = S’imprime par-dessus
pages-text-under = Est caché par le cadre

## Where an adjustment holds: a menu after a line, shown by the name of what is chosen.

# At this paragraph, line, word, space, image, table or column and no other.
pages-only-here = Ici seulement
pages-only-this-page = Cette page
# Of a box: on this page and on all like it that come after.
pages-from-here-on = À partir d’ici
# In an element and all that stands in it, $name: In “The tides”.
pages-in = Dans « { $name } »
# All of the same kind in the document. $style is what the kind is called in the lists of kinds: Every Byline.
pages-every = Chaque { $style }
# The same of the kind that is called Text: all others have what they say nothing of from it.
pages-every-text = Tout le texte
# The same of a kind that is called as several already: All Foreign words.
pages-every-several = Tous les { $style }
# The same of words that are given a mark, by the name of that: All words in Italic.
pages-every-word = Tous les mots en { $style }
# The names of all elements of a level, their numbers, and their entries in the contents: Every Chapter heading.
pages-every-heading = Titre de chaque { $level }
pages-every-number = Numéro de chaque { $level }
pages-every-entry = Entrée de chaque { $level } dans la table des matières
# The same where the document has no levels: of every name, or of every one that is so deep, 1 being the first.
pages-every-any-heading = Chaque titre
pages-every-any-heading-depth = Chaque titre de niveau { $depth }
pages-every-heading-number = Chaque numéro de titre
pages-every-heading-number-depth = Chaque numéro de titre de niveau { $depth }
# Of a paragraph: all of its kind that stand right after such as it stands after; $style is what those are called: After Quotation.
pages-after = Après { $style }
# The same after the heading of an element: of a level, After Chapter heading, or of any.
pages-after-heading = Après le titre de chaque { $level }
pages-after-any-heading = Après un titre
# Of an image, a table and a formula: all of them in the document.
pages-all-images = Toutes les images
pages-all-tables = Tous les tableaux
pages-all-formulas = Toutes les équations
pages-all-pages = Toutes les pages
# Where the document has pages of several designs: all of the same design as this one, by what that is called; and where it has no name.
pages-every-page-of = Chaque page de « { $design } »
pages-every-page = Chaque page comme celle-ci
# Of a cell of a table: for its row, or its column.
pages-row-of-it = La ligne
pages-column-of-it = La colonne
# What is said of the document itself.
pages-whole-document = Tout le document
# The button of the menu, told to those who cannot see it; $place is one of those above.
pages-holds = S’applique à : { $place }

## Another document type is chosen, and what was adjusted for the whole
## document goes. The writer is asked first, and told what it was.

pages-type-title = Choisir { $name } ?
# Before a list of what was adjusted, a line for each thing, as in pages-changed.
pages-type-goes = Ce que vous avez ajusté pour tout le document s’en va avec le type de document que vous quittez :
# In that list, a line for each choice of the writer's own in the document (Page size, with A5 and A4).
pages-type-goes-choice = Le choix { $name }
# After the list. Undo is Ctrl+Z.
pages-type-stays = Ce que vous avez ajusté dans un élément ou à un endroit reste.
# Before a list, a line for each element, of what does nothing once another type is chosen: it was adjusted of something that only the old type has.
pages-type-idle = Ce que vous avez ajusté dans ces éléments y reste, mais ne fait rien dans le type de document que vous choisissez :
# An element and what was adjusted in it: "The tides: Heading: Size".
pages-type-idle-in = { $name } : { $what }
# What an element is set as, which the other type has not. $part: what it is called, Interlude.
pages-type-idle-set-as = défini comme { $part }
pages-type-rest-stays = Le reste de ce que vous avez ajusté dans un élément ou à un endroit reste.
pages-type-choose = Choisir
# Over a list of what the writer has changed or added among what the type that is left brought, each with a tick.
pages-type-keep = Garder
# A thing and what was adjusted of it, $what a list: "Paragraph: Size, Line spacing".
pages-changed = { $of } : { $what }
# Last in such a list.
pages-changed-others = Autres modifications

## Add, at the end of the bar of the pages: a menu of what can be drawn on a page.

pages-add = Ajouter
pages-add-box = Cadre de texte
pages-add-picture = Image
# A line drawn on a page, whichever way.
pages-add-line = Ligne
# A box with a ground, square at first, which can be made round or cut to another shape.
pages-add-shape = Forme
# A shape or a curved line of the writer's own, drawn point by point.
pages-add-freeform = Forme libre
# A box that waits for an image, or for an element, to be dragged into it; it prints nothing until then.
pages-add-image-frame = Cadre d’image
pages-add-element-frame = Cadre d’élément
# The last entry of that menu: a page. Where it can be put in more places than one, these stand under it.
pages-add-page = Page
# The title of the dialog in which the picture to be drawn on a page is chosen.
pages-add-picture-choose = Choisir une image

# A picture was drawn on a page that has no text of the document on it to put it into.

## The boxes that a text runs through.

# Of the boxes that the text of an element runs through, the one that is chosen: "Box 2 of 3".
pages-box-of = Cadre { $number } sur { $count }
# On the button beside that: the boxes are pressed in the order the text is to run through them.
pages-order = Ordre
# Beside "Box 2 of 3": takes the box before it in the order the text runs, or the one after.
pages-box-previous = Précédent
pages-box-next = Suivant
# A switch: a line is shown over the pages from each of these boxes to the next.
pages-between = Ligne entre les cadres
# Over the pages, after Go on in another box is pressed: the box is waited for.
pages-go-on-press = Cliquez sur un cadre, ou dessinez-en un nouveau
# Over the pages, while the colour is waited for that is to be transparent in an image.
pages-pick-press = Cliquez sur une couleur de l’image

## On which of its pages a box is that comes on many.

# Switches: no page before this one has the box; and no page after it.
pages-begins-here = Commence ici
    .also = premier, début, à partir de cette page
pages-ends-here = S’arrête ici
    .also = dernier, fin, jusqu’à cette page
# How each is told of among what was adjusted on a page by hand. The box is not on that page and those after it, or not on that page alone.
pages-told-stops-here = Plus à partir d’ici
pages-told-out-here = Pas sur cette page
# Of a box that was taken out of a page, in the list of what lies on it: has it there again.
pages-put-back = Remettre
# Where an adjustment of a box holds: in every box that contains the element $name.
pages-all-boxes-of = Tous les cadres de « { $name } »
# While the order of the boxes is said anew: what to do, pressing them one after another.
pages-order-press = Cliquez sur les cadres dans l’ordre
# Takes away the order said by hand: the text runs through the pages in their order, and on a page through its boxes as they stand.
pages-order-pages = Ordre des pages

## Two texts kept in step all through: chosen in the panel of a box of either, by three ways, each of which says first what it found.

# Before what the text of a box is in step with: "In step with [The speech]", or None; and over the list of the texts it can be in step with.
pages-in-step = En parallèle avec
    .also = parallèle, côte à côte, textes en regard
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = En parallèle avec { $name }
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = { $one } et { $other }
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = Autres textes
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = Aucun autre texte n’a de cadre.
# The first way: the two texts stand on the same pages where they have the same number at a place in the text.
pages-in-step-numbers = Là où les deux ont le même numéro
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = Paragraphe par paragraphe
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = Régulièrement entre les attaches
# What the first way found: how many numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] Aucun numéro dans les deux
    [one] Un numéro dans les deux
    [many] { $count } numéros dans les deux
   *[other] { $count } numéros dans les deux
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
    [one] Un paragraphe
    [many] { $one } paragraphes
   *[other] { $one } paragraphes
  } et { $other }
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] Aucune attache faite à la main
    [one] Une attache faite à la main
    [many] { $count } attaches faites à la main
   *[other] { $count } attaches faites à la main
  }
# The ways in a few words, where it is told how two texts are in step: "same numbers, paragraph by paragraph".
pages-in-step-short-numbers = mêmes numéros
pages-in-step-short-paragraphs = paragraphe par paragraphe
pages-in-step-short-evenly = régulièrement entre les attaches
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name } : { $ways }

## All pages of a document, small, chosen where the zoom is chosen: found, added, taken away and moved.

# In the menu of the zoom, and on its button while they are shown.
pages-all = Toutes les pages
# The field over the list of the pages: what is written is the number of a page, or words of the text it is on.
pages-all-find = Page ou texte
# Where words were found, the one gone to among them: "2 of 9".
pages-all-found = { $at } sur { $count }
pages-all-not-found = Rien trouvé
# Over the pages of the document that were laid out by hand, one by one.
pages-all-laid = Disposées à la main
# Over the pages after those laid by hand, on which what has no box yet stands as ordinary text.
pages-all-rest = Pas encore placé
# Beside "Laid by hand": which pages they are.
pages-all-page = page { $page }
pages-all-from-to = pages { $first } à { $last }
# Over the pages: all of them, only those on which something was adjusted by hand, or those with something to look at, as what no longer fits.
pages-all-all = Toutes
pages-all-adjusted = Ajustées à la main
pages-all-look = À vérifier
pages-all-none-adjusted = Aucune page n’a été ajustée à la main.
pages-all-none-look = Il n’y a rien à regarder.
# The three dots at a page, which open its menu.
pages-all-menu = Plus
# The page is shown with what is said of its design, and other designs for it.
pages-all-design = Gabarit…

## The design of a page that is taken, in its panel: pressed, the designs of the document are shown as small pages to choose among.

# What a page is made by: its boxes, their places and how they look.
pages-design = Gabarit
# A page whose design is its own alone, laid by hand, and not one of those the document has.
pages-design-own = Personnalisé
# The last of the small pages: a design of the document made of the page as it is.
pages-design-new = Nouveau gabarit
# The small pages, told to those who cannot see them.
pages-design-all = Gabarits
# Where the design chosen holds, told to those who cannot see it.
pages-design-holds = S’applique à
# Where the design chosen holds: for the first page of every element of a level or an other part, $division by what the document calls it, "chapter".
pages-design-first-of-every = La première page de chaque { $division }
# Over the field in which the writer names a design made of the page.
pages-design-of-page = Nom du gabarit
pages-design-make = Créer le gabarit
# In a box on a page that waits to be told what it contains; pressed, it is chosen.
pages-design-choose-element = Choisir un élément

## What is told of a page: what was adjusted on it by hand, a box that is full, and what no longer fits.

# What an adjustment was made at, where it was said of a whole page.
pages-told-page = Page
# An adjustment in the list of those of a page: what it was made at, and the words that stand there. "Line: “likely that he may fall in love…”"
pages-told-of = { $what } : « { $words } »
# Of a box in the list: it was drawn on this page by hand.
pages-told-drawn = Dessiné sur cette page
# Of a picture placed on a page by hand, in the list of what was adjusted on it.
pages-told-placed = Placée sur cette page
# What was said of an adjustment: a setting was asked to be more, or less, than the design has it.
pages-told-more = { $setting } : plus
pages-told-less = { $setting } : moins
# What was said of a space: its width was fixed. $value is a length, "1.9 pt".
pages-told-fixed = Fixée à { $value }
# What was said of an adjustment: a setting and what it was set to.
pages-told-set = { $setting } : { $value }
# The heading of the list of what was adjusted by hand on a page, or in the whole document.
pages-told-adjusted = Ajusté à la main
# The heading of those adjustments of the elements on a page that do nothing now, as the line or the paragraph they were asked of has other words, or the line another width.
pages-told-asleep = Sans effet à présent
# Why one does nothing now.
pages-told-asleep-words = Les mots ont changé depuis.
pages-told-asleep-font = La police a changé depuis.
pages-told-asleep-size = La taille de la police a changé depuis.
pages-told-asleep-width = La ligne a maintenant une autre largeur.
# Under the list of a page: how many adjustments by hand act on the pages of the whole document, and on how many pages. Pressed, they are all listed, by page.
pages-told-whole = Tout le document : { $count } sur { $pages ->
    [one] une page
    [many] { $pages } pages
   *[other] { $pages } pages
}
# Back from the whole document to the list of the page that is taken.
pages-told-this-page = Cette page
# Beside a box that has more to carry than it has room for. $name is the element it contains.
pages-told-full-lines = Ce cadre est plein. { $count ->
    [one] Une ligne de « { $name } » est de trop et n’est pas imprimée.
    [many] { $count } lignes de « { $name } » sont de trop et ne sont pas imprimées.
   *[other] { $count } lignes de « { $name } » sont de trop et ne sont pas imprimées.
}
pages-told-full-lines-plain = Ce cadre est plein. { $count ->
    [one] Une ligne est de trop et n’est pas imprimée.
    [many] { $count } lignes sont de trop et ne sont pas imprimées.
   *[other] { $count } lignes sont de trop et ne sont pas imprimées.
}
pages-told-full-others = Ce cadre est plein : { $count ->
    [one] une image ou un tableau qu’il contient n’a pas la place et n’est pas imprimé.
    [many] { $count } images ou tableaux qu’il contient n’ont pas la place et ne sont pas imprimés.
   *[other] { $count } images ou tableaux qu’il contient n’ont pas la place et ne sont pas imprimés.
}
pages-told-full-wide = Ce cadre est plein : un mot y est plus large que sa ligne.
pages-told-full = Ce cadre est plein.
# Beside where the running text would go on, where no page from here has a box for it.
pages-told-no-box = Le texte n’a plus de cadre à partir d’ici. Le reste n’est pas imprimé.
# Of the box that is chosen, how much of its text has no room and is not printed.
pages-left-over = { $count ->
    [one] 1 ligne de trop
    [many] { $count } lignes de trop
   *[other] { $count } lignes de trop
}
pages-left-over-others = { $count ->
    [one] 1 image ou tableau de trop
    [many] { $count } images ou tableaux de trop
   *[other] { $count } images ou tableaux de trop
}
# The ways to mend a box that is full, where what is in it cannot go on in another.
pages-told-larger = Agrandir le cadre
pages-told-smaller-text = Réduire le texte
# Leaves what is told as it is: the words go, and the mark stays.
pages-told-leave = Ignorer
# Beside a heading that something adjusted by hand has left alone at the foot of a page.
pages-told-heading = Le titre « { $name } » se trouve maintenant seul, son texte à la page suivante.
# The same, of a paragraph that is to stand with the next and is no heading.
pages-told-with-next = Ceci doit rester avec ce qui le suit, et se trouve maintenant seul, la suite à la page suivante.
pages-told-foot = Trop peu de lignes de ce paragraphe se trouvent au bas de la page, le reste à la suivante.
pages-told-head = Trop peu de lignes de ce paragraphe se trouvent en haut de la page, le reste à la précédente.
pages-told-divided = Ce paragraphe doit rester d’un seul tenant, et se trouve maintenant partagé entre deux pages.
pages-told-later = Une image ou un tableau écrit ici n’avait pas la place, et se trouve sur une page suivante.
# Of a page that ends before what begins a new page, with fewer lines than may stand alone there.
pages-told-end = Trop peu de lignes se trouvent seules sur cette page, la dernière avant une nouvelle page.
# Of something of the running text that has no room on any page and stands past its foot all the same; $what: table, picture, formula or text.
pages-told-past = { $what ->
    [table] Ce tableau n’a
    [picture] Cette image n’a
    [formula] Cette équation n’a
   *[text] Ce texte n’a
} la place sur aucune page, et dépasse le bas de la page.
# Of a table turned on its side whose head and first row are higher than the page is wide.
pages-told-past-turned = L’en-tête et la première ligne de ce tableau, tourné sur le côté, sont plus hauts que la page n’est large, et dépassent son bord.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
pages-told-past-wide = Cette équation est plus large que son cadre, et en dépasse le bord.
# Of the text of one part that an image of another part, on the page that faces it, reaches over the fold; $page is that of the image.
pages-told-covered = L’image de la page { $page } passe par-dessus le pli et recouvre ce texte.
# The ways to mend what no longer fits.
pages-told-heading-too = Déplacer aussi le titre
pages-told-line-too = Déplacer aussi la ligne
pages-told-all-next = Tout déplacer à la page suivante
pages-told-picture-lower = Réduire la hauteur de l’image
pages-told-picture-smaller = Réduire l’image

## Keep the pages, a switch at the end of the bar of the pages: where each page
## begins is kept as it is, and what is changed later is made up for nearby, by
## setting a paragraph a line shorter or longer where that does not make it look
## worse. Where it cannot, the pages after it move. While the pages are kept, a
## list beside them says what was done.

pages-keep = Garder les sauts de page
# The title of that list.
pages-kept-since = Depuis que les pages sont gardées
# The words of a paragraph on a page were set a little closer together, so that it has one line less and the page ends where it did.
pages-kept-closer = Page { $page } : un paragraphe composé très légèrement plus serré, une ligne de moins
# The same, a little further apart, so that it has one line more.
pages-kept-wider = Page { $page } : un paragraphe composé très légèrement plus lâche, une ligne de plus
# The same two, done so that a line or two at the end of a chapter, or of what else ends before a new page, are not left alone at the top of the next page.
pages-kept-closer-end = Page { $page } : un paragraphe composé très légèrement plus serré, une ligne de moins, pour qu’aucune dernière page n’ait trop peu de lignes
pages-kept-wider-end = Page { $page } : un paragraphe composé très légèrement plus lâche, une ligne de plus, pour qu’aucune dernière page n’ait trop peu de lignes
# The same two, done so that the text of two pages that face each other ends at one height.
pages-kept-closer-even = Page { $page } : un paragraphe composé très légèrement plus serré, une ligne de moins, pour que les pages en regard finissent à la même hauteur
pages-kept-wider-even = Page { $page } : un paragraphe composé très légèrement plus lâche, une ligne de plus, pour que les pages en regard finissent à la même hauteur
# The pages could not be held where they were: they now begin elsewhere in the text.
pages-kept-moved = Les pages { $first } à { $last } ont bougé
pages-kept-moved-one = La page { $page } a bougé
pages-kept-still = Aucune page n’a bougé

## The numbers of pages, said at the number of a page and from an element (sketches 32 and 32a).
pages-numbers = Numéros de page
# In the menu of an element.
pages-numbers-of = Numéros de page…
# Over what is said from an element.
pages-numbers-from-element = Numéros de page à partir de « { $name } »
pages-numbers-shown = Affiché
pages-numbers-counted = Compté
# The number of the page that is taken.
pages-numbers-this-page = Cette page est la
# Of an element.
pages-numbers-first-page = Sa première page est la
# The number that the first page has, among what goes with a document type.
pages-numbers-first = Premier numéro
# How the numbers are written: 1, 2, 3 or i, ii, iii, or an example of one's own.
pages-numbers-written = Format
pages-numbers-own = Le vôtre…
pages-numbers-holds = S’applique à
pages-numbers-hold-page = Cette page
pages-numbers-hold-on = À partir d’ici
pages-numbers-hold-in = Dans « { $name } »
# Every element of a level or an other part, by what the writer calls it.
pages-numbers-hold-every = Chaque { $part }
pages-numbers-hold-levels = À partir du début des niveaux
pages-numbers-hold-all = Toutes les pages
pages-numbers-in-document = Dans ce document
# A place in the list of what is said: a page by its number.
pages-numbers-page = Page { $page }
pages-numbers-not-shown = non affiché
pages-numbers-not-counted = non compté
pages-numbers-from = à partir de { $from }
# The numbers that a place gives, and from which: “1, 2, 3, from 1”.
pages-numbers-shows-from = { $shows }, à partir de { $from }
