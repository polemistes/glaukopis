# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = Páginas
# A page, as it is told to those who cannot see it.
pages-page = Página { $number }
# After the field with the number of the page in view: "12 of 340".
pages-of = de { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = Ir para uma página
pages-not-made = Não foi possível fazer as páginas

## How the pages are shown.

pages-zoom = Zoom
# The size of the pages against their size on paper.
pages-percent = { $percent } %
pages-larger = Ampliar
pages-smaller = Reduzir
pages-fit-width = Ajustar à largura
# As large as a page can be with all of it seen.
pages-whole = Página inteira
# One page under another, against two beside each other as in an open book.
pages-one = Uma página
pages-two = Duas páginas
# A switch over the pages: a thin line is shown round every box on them, also round one with nothing in it. On the screen alone; nothing of it is printed.
pages-borders = Mostrar os contornos de todas as molduras

## The pages in a window of their own, on a second screen say. It belongs to the
## window it was opened from, and shows the document that stands there.

# A button over the pages: they are shown in a window of their own, and no longer here.
pages-window = Abrir numa nova janela
# A button in that window: it closes, and the pages are again where they were taken out, in the window it belongs to.
pages-window-back = Voltar à janela principal
# The title of that window, $name the name of the document.
pages-window-title = Páginas · { $name }
pages-window-failed = Não foi possível mostrar as páginas numa janela própria

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
    [one] { $count } observação
    [many] { $count } observações
   *[other] { $count } observações
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = Página { $page }: a imagem «{ $name }» não está lá
# The same, of a picture that has no name.
pages-picture-gone-nameless = Página { $page }: o ficheiro de uma imagem não está lá
# A box on a page has more text than it has room for. The box is called by what it contains, or else by its name in the design of the page.
pages-too-much = Página { $page }: mais do que cabe em «{ $box }»
# The same, of a box that has no name.
pages-too-much-nameless = Página { $page }: mais do que cabe numa moldura
# Before the pages are printed: from this page on the running text has no box on any page, and is not printed.
pages-no-box = Página { $page }: o texto não tem moldura daqui em diante, e o resto não se imprime
# A font that the document is set in is neither on the computer nor in the document; $instead is the font the pages have in its place.
pages-font-gone = A fonte «{ $font }» não está lá: usa-se { $instead } em seu lugar
# A font lacks some of the letters in the text. $letters are those letters, with spaces between them, $others the fonts they are printed in.
pages-font-letters = «{ $font }» não tem { $letters }: compõem-se em { $others }
# A button that opens a menu of fonts: all letters of the script, “Greek”, are to be set in the one that is chosen.
pages-font-for-script = Fonte para { $script }
# Who made the font has said in it that it must not be handed on. Its file is put in the document, as that of other fonts is, only where the writer says so: asked in a message, and at this line.
pages-font-restricted = Quem fez «{ $font }» marcou-a como não podendo ser passada a outros. Guardada neste documento, o seu ficheiro vai para todos os que recebam o documento; pode ser que tenha autorização para isso.
# The same, where the writer said that the document is to keep it all the same.
pages-font-restricted-kept = Quem fez «{ $font }» marcou-a como não podendo ser passada a outros: fica guardada neste documento, como pediu
# The writer said that the file of a font is not to be put in the document. On a computer where the font is not installed, the pages are set in another.
pages-font-left-out = «{ $font }» não fica guardada neste documento: onde não estiver instalada, usa-se outra
# The file of a font is larger than 50 MB; it is put in the document all the same, until the writer leaves it out. $size is in megabytes.
pages-font-large = «{ $font }» tem { $size } MB: guardada neste documento, torna-o maior nessa medida
# The document is shared through a server ($host) that takes no file larger than $most megabytes, and the file of the font is larger: the others the document is shared with do not get it.
pages-font-server = «{ $font }» tem { $size } MB, e { $host } não aceita ficheiros com mais de { $most } MB: os outros não a recebem
# Buttons: the file of the font is to be put in the document, or not.
pages-font-keep = Guardá-la
pages-font-leave-out = Deixá-la de fora
pages-works-gone = { $count ->
    [one] { $count } obra citada não foi encontrada, nem entre as suas referências nem no documento.
    [many] { $count } obras citadas não foram encontradas, nem entre as suas referências nem no documento.
   *[other] { $count } obras citadas não foram encontradas, nem entre as suas referências nem no documento.
}

## What is taken of a page by clicking it. The panel beside the pages has the way in
## to it, "Page 3 > Text box > Paragraph > Line", and its name, and under that what it
## is like: "Size 10.5 pt". One word each, or two.

# The margins at the sides of a page, where no two pages face each other; else they are the inner and the outer.
pages-margin-left = Margem esquerda
pages-margin-right = Margem direita
# The part of a page that the running text stands in.
pages-box-text = Moldura de texto
pages-box-image = Moldura de imagem
# One that waits for an element of the document.
pages-box-element = Moldura de elemento
# One with nothing in it.
pages-box = Moldura
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = Vínculo
# Over the pages, after Tie is pressed for a word: the next word pressed in another text is tied to it.
pages-tie-press = Clique numa palavra de outro texto
# Gives up tying the word, after Tie was pressed.
pages-tie-give-up = Não vincular
# In the panel of a tie: where its two words are to stand.
pages-tie-holds = Mantém
pages-tie-same = Na mesma página
pages-tie-facing = Em páginas frente a frente
# Said of a tie whose two words do not stand where it says, in its panel and in the list of what was adjusted: the other text has no box on the pages where one word stands, or another tie asks for what cannot be at the same time.
pages-tie-unheld = Não se mantém
pages-tie-unheld-box = O outro texto não tem moldura nestas páginas.
pages-tie-unheld-ties = Outro vínculo pede o que não pode ser ao mesmo tempo.
# The two pages that a tie's words stand on, in its panel.
pages-pages-two = Páginas { $first } e { $second }
# What can be done with a line: the page ends after this line, and the text goes on on the next.
pages-page-ends = A página acaba aqui
    .also = quebra de página, nova página, página seguinte
# The first row of the panel for a paragraph: which kind it is of, as the menu over the text has them.
pages-kind = Tipo
    .also = estilo, citação, verso, lista
pages-thing-paragraph = Parágrafo
pages-thing-heading = Título
pages-thing-note = Nota
pages-thing-picture = Imagem
pages-thing-formula = Equação
pages-thing-table = Tabela
# One of the fields of a table, with what is in it.
pages-cell = Célula
# How the number, the name, and the first paragraph after the name of every element of a level look, as the path calls them: $level is what the level is called, as Chapter.
pages-level-number = { $level }, número
pages-level-name = { $level }, nome
pages-level-after = { $level }, primeiro parágrafo
pages-level-text = { $level }, texto
# The style that every name is based on, taken under All names in the panel Levels.
pages-all-names = Todos os nomes
pages-level-entry = { $level }, entrada no índice
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = Nota à margem
# What the program makes, as it is called on the path: a line of the table of contents, with a name and the number of its page;
pages-made-contents = Entrada no índice
# one of the list of figures, and of that of tables;
pages-made-figure = Figura no índice de figuras
pages-made-table = Tabela no índice de tabelas
# a book or an article as it stands in the bibliography;
pages-made-work = Obra na bibliografia
# and the lines of the title page, and what else is made of the details of the document.
pages-made-title = Título
pages-made-subtitle = Subtítulo
pages-made-authors = Autores
pages-made-affiliation = Afiliação
pages-made-roles = Editores e tradutores
pages-made-date = Data
pages-made-half-title = Anterrosto
pages-made-keywords = Palavras-chave
# A line of a paragraph.
pages-line = Linha
pages-word = Palavra
# The space between two words.
pages-space = Espaço

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = Fonte
# How large the letters, a page, a box or an image is.
pages-size = Tamanho
pages-line-spacing = Entrelinha
# Beside the size of a text that was made smaller to have room in its box: "Shrunk to 62 %".
pages-shrunk = Reduzido a
# How an element is numbered, at its name: after it stands an example, as "1.1" or "Chapter I".
pages-number = Número
# It has no number.
pages-number-none = Nenhum
# Over the number of a name on the pages, which can be dragged off it to stand in a box by itself.
pages-number-off = Arraste o número para fora do nome
# What can be done with the number of an element that stands in a box by itself: it stands with its name again.
pages-back-to-name = De volta ao nome
    .also = número, junto
# Of a page, a box, an image, a table, and of the space between two words.
pages-width = Largura
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = Espaços
pages-tight = Apertados
pages-normal = Normais
pages-open = Abertos
# Before what a box has in it: "Contains Notes". An element stands there by its name.
pages-carries = Contém
pages-carries-text = Texto
pages-carries-notes = Notas
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = Nome
pages-carries-number = Número de página
pages-carries-nothing = Nada

## What a box contains, chosen in its panel: "Contains [The aurora]", from a
## list of the elements of the document; whether its name is printed as a
## heading; the style of its text.

# Of a box, in the list of what it can contain: the text that is not in a box of its own, which then goes on in this one.
pages-contains-text = Texto principal
# In the same list, first in it: an element is made for the box, and one goes to it to write.
pages-contains-new-text = Novo texto
# The same with an image, which is asked for.
pages-contains-new-image = Nova imagem…
pages-contains-find = Procurar um elemento
pages-contains-none-found = Não há tal elemento
# Beside the name of an element, the page where it has a box: "p. 4", in the list of documents and in that of a box. $page: the number as the page has it.
pages-contains-on = p. { $page }
# The same where it goes on through boxes on several pages.
pages-contains-from-to = pp. { $first }–{ $last }
# At a box with a text: whether the program adds pages like its own, with all that is on it, for as long as that has more to come: it does not, one after this page, or together with the page that faces it.
pages-add-pages = Acrescentar páginas
    .also = repetir, de novo, cada, mais páginas, página de texto
pages-add-pages-off = Não
pages-add-pages-one = Esta página
pages-add-pages-two = Ambas as páginas
# Where a page of the writer's own stands, or a box that one page alone has: with a place in the text, so that it moves on as more is written before it, or always as that page of the document.
pages-page-is = Página
    .also = seguir, fixa, mover, ficar, texto
pages-page-follows = Segue o texto
pages-page-stays = Sempre esta página
# A switch, after the name of an element, as a chapter: the pages it stands on are its own, and not those of every element like it.
pages-own-pages = Páginas próprias
    .also = abertura, primeira, capítulo, secção
# The design of the first of them, by the name of the element.
pages-own-first = { $name }, primeira página
# Among what is said of the whole document: the element that what is written in a new box goes in, chosen from a list.
pages-new-texts-in = Novos textos em
    .also = lugar, elementos, árvore, sob, molduras
# In its place where none is chosen yet: it is asked the first time that something is made for a box.
pages-new-texts-unsaid = Por escolher
# In the window that asks for it: an element that is made for them, whose name can be written over. The name that it has from the start is after that.
pages-new-texts-new = Novo elemento
pages-new-texts-name = Nome do novo elemento
pages-loose-elements = Elementos soltos
# To put a box in the middle of its page.
pages-centre = Centrar na página
    .also = meio, horizontal, vertical, alinhar
pages-centre-across = Na horizontal
pages-centre-down = Na vertical
# In a box on the pages that waits for something to be dragged into it, which is not printed.
pages-waits-image = Arraste uma imagem para aqui
pages-waits-element = Arraste um elemento para aqui
pages-style-new = Novo estilo…
# Over the list of all styles: which kind of paragraph a paragraph is of where nothing else is said.
pages-ordinary = Parágrafo comum
    .also = predefinido, normal, corpo
pages-style-new-name = Nome do novo estilo
pages-style-of-type = Estilos do tipo de documento
# In the list of all styles of a document: the number or the sign before something ("Note, number", "List, bullet"), a paragraph that
# stands right after another ("Verse after Speaker"), and something so deep ("List, level 2"); and what words are set in.
pages-style-sign = { $style }, número
pages-style-bullet = { $style }, marca
pages-style-after = { $style } depois de { $after }
pages-style-depth = { $style }, nível { $depth }
pages-style-lead = Primeiras palavras
pages-style-endnote = Nota final
pages-style-notes-title = Título das notas
pages-style-notes-name = Título entre as notas
pages-style-running = Cabeçalho e rodapé
# The line that a box prints itself where its text goes on on another page, or comes from one: "Continued on page 5".
pages-style-continued = Continuação
pages-style-note-call = Número da nota no texto
pages-style-todo-done = Por fazer, feito
# How the numbers of numberings look, in a margin and above, and in the text.
pages-style-number-margin = Número na margem
pages-style-number-text = Número no texto
# The authors of an element as they stand in its entry in a contents.
pages-style-entry-authors = Autores no índice

# $length: a number as the language writes it.
pages-mm = { $length } mm
pages-pt = { $length } pt
pages-mm-both = { $width } × { $height } mm

## Adjusting what is taken. After what is adjusted and how it is now stand two
## buttons, a minus and a plus with a word each, that ask for a little less or
## a little more: "Size 10.5 pt  - Smaller  + Larger".

# Of letters, of an image, and of the space between two words.
pages-smaller-it = Menor
pages-larger-it = Maior
# Of the spaces between the words of a line, and of how far apart the lines are.
pages-tighter = Mais apertado
pages-looser = Mais aberto

# A button with a pin: what is adjusted is kept as it is, whatever else is
# changed about it. Pressed, it says that it is so, and pressed again it is not.
pages-fix = Fixar
pages-fixed = Fixo
# A small button with an arrow back: takes away what was said here by hand, so
# that it is again as the document has it.
pages-let-go = Repor

## A button at words that lead somewhere, as "Figure 2" or a line of the
## contents. Where they lead to an address of the web, the button says that.

pages-go-to-page = Ir para a página { $number }
# The same, where it is on the page one is at.
pages-go-there = Ir para lá

## What is taken of a page, dragged: a box to another place or size, a picture
## out of its text to a place of its own, and how near text may come.

# Beside a box while it is dragged to another place: how far its left side is
# from the left margin, and its top from the top margin. $across and $down are
# lengths, as "12 mm".
pages-moving-place = { $across } da esquerda, { $down } do topo
# Where an image, a table or an equation of a text stands: in line, where it was written, or on the page at the top of the text, at the bottom, or wherever it was let go.
pages-position = Posição
    .also = mover, lugar, âncora, fixa, pé
pages-position-line = Na linha
pages-position-top = Topo
pages-position-foot = Fundo
pages-position-free = Livre
# Of one that is not in line, on which page it is: "On the page of [Text before]", the page that has the text before it, or the first of the text after it.
pages-page-of = Na página do
pages-text-before = Texto anterior
pages-text-after = Texto seguinte
# The text goes round it; where it has a shape of its own, round that or round a square.
pages-text-round = À volta dela
# Of a box: the text of another box is printed over it, or it hides that text.
pages-text-over = Imprime-se sobre ela
pages-text-under = Fica escondido por ela

## Where an adjustment holds: a menu after a line, shown by the name of what is chosen.

# At this paragraph, line, word, space, image, table or column and no other.
pages-only-here = Só aqui
pages-only-this-page = Esta página
# Of a box: on this page and on all like it that come after.
pages-from-here-on = Daqui em diante
# In an element and all that stands in it, $name: In “The tides”.
pages-in = Em «{ $name }»
# All of the same kind in the document. $style is what the kind is called in the lists of kinds: Every Byline.
pages-every = Cada { $style }
# The same of the kind that is called Text: all others have what they say nothing of from it.
pages-every-text = Todo o texto
# The same of a kind that is called as several already: All Foreign words.
pages-every-several = Tudo o que é { $style }
# The same of words that are given a mark, by the name of that: All words in Italic.
pages-every-word = Todas as palavras em { $style }
# The names of all elements of a level, their numbers, and their entries in the contents: Every Chapter heading.
pages-every-heading = Cada título de { $level }
pages-every-number = Cada número de { $level }
pages-every-entry = Cada entrada de { $level } no índice
# The same where the document has no levels: of every name, or of every one that is so deep, 1 being the first.
pages-every-any-heading = Cada título
pages-every-any-heading-depth = Cada título de nível { $depth }
pages-every-heading-number = Cada número de título
pages-every-heading-number-depth = Cada número de título de nível { $depth }
# Of a paragraph: all of its kind that stand right after such as it stands after; $style is what those are called: After Quotation.
pages-after = Depois de { $style }
# The same after the heading of an element: of a level, After Chapter heading, or of any.
pages-after-heading = Depois de um título de { $level }
pages-after-any-heading = Depois de um título
# Of an image, a table and a formula: all of them in the document.
pages-all-images = Todas as imagens
pages-all-tables = Todas as tabelas
pages-all-formulas = Todas as equações
pages-all-pages = Todas as páginas
# Where the document has pages of several designs: all of the same design as this one, by what that is called; and where it has no name.
pages-every-page-of = Cada página de «{ $design }»
pages-every-page = Cada página como esta
# Of a cell of a table: for its row, or its column.
pages-row-of-it = A linha
pages-column-of-it = A coluna
# What is said of the document itself.
pages-whole-document = Todo o documento
# The button of the menu, told to those who cannot see it; $place is one of those above.
pages-holds = Aplica-se a: { $place }

## Another document type is chosen, and what was adjusted for the whole
## document goes. The writer is asked first, and told what it was.

pages-type-title = Escolher { $name }?
# Before a list of what was adjusted, a line for each thing, as in pages-changed.
pages-type-goes = O que ajustou para todo o documento desaparece com o tipo de documento que deixa:
# In that list, a line for each choice of the writer's own in the document (Page size, with A5 and A4).
pages-type-goes-choice = A escolha { $name }
# After the list. Undo is Ctrl+Z.
pages-type-stays = O que ajustou num só elemento ou num só lugar fica.
# Before a list, a line for each element, of what does nothing once another type is chosen: it was adjusted of something that only the old type has.
pages-type-idle = O que ajustou nestes elementos fica com eles, mas não faz nada no tipo de documento que escolhe:
# An element and what was adjusted in it: "The tides: Heading: Size".
pages-type-idle-in = { $name }: { $what }
# What an element is set as, which the other type has not. $part: what it is called, Interlude.
pages-type-idle-set-as = composto como { $part }
pages-type-rest-stays = O resto do que ajustou num só elemento ou num só lugar fica.
pages-type-choose = Escolher
# Over a list of what the writer has changed or added among what the type that is left brought, each with a tick.
pages-type-keep = Manter
# A thing and what was adjusted of it, $what a list: "Paragraph: Size, Line spacing".
pages-changed = { $of }: { $what }
# Last in such a list.
pages-changed-others = Outras alterações

## Add, at the end of the bar of the pages: a menu of what can be drawn on a page.

pages-add = Acrescentar
pages-add-box = Moldura de texto
pages-add-picture = Imagem
# A line drawn on a page, whichever way.
pages-add-line = Linha
# A box with a ground, square at first, which can be made round or cut to another shape.
pages-add-shape = Forma
# A shape or a curved line of the writer's own, drawn point by point.
pages-add-freeform = Forma livre
# A box that waits for an image, or for an element, to be dragged into it; it prints nothing until then.
pages-add-image-frame = Moldura de imagem
pages-add-element-frame = Moldura de elemento
# The last entry of that menu: a page. Where it can be put in more places than one, these stand under it.
pages-add-page = Página
# The title of the dialog in which the picture to be drawn on a page is chosen.
pages-add-picture-choose = Escolher uma imagem

# A picture was drawn on a page that has no text of the document on it to put it into.

## The boxes that a text runs through.

# Of the boxes that the text of an element runs through, the one that is chosen: "Box 2 of 3".
pages-box-of = Moldura { $number } de { $count }
# On the button beside that: the boxes are pressed in the order the text is to run through them.
pages-order = Ordem
# Beside "Box 2 of 3": takes the box before it in the order the text runs, or the one after.
pages-box-previous = Anterior
pages-box-next = Seguinte
# A switch: a line is shown over the pages from each of these boxes to the next.
pages-between = Linha entre as molduras
# Over the pages, after Go on in another box is pressed: the box is waited for.
pages-go-on-press = Clique numa moldura, ou desenhe uma nova
# Over the pages, while the colour is waited for that is to be transparent in an image.
pages-pick-press = Clique numa cor da imagem

## On which of its pages a box is that comes on many.

# Switches: no page before this one has the box; and no page after it.
pages-begins-here = Começa aqui
    .also = primeira, início, a partir desta página
pages-ends-here = Acaba aqui
    .also = última, parar, até esta página
# How each is told of among what was adjusted on a page by hand. The box is not on that page and those after it, or not on that page alone.
pages-told-stops-here = Não daqui em diante
pages-told-out-here = Não nesta página
# Of a box that was taken out of a page, in the list of what lies on it: has it there again.
pages-put-back = Voltar a pôr
# Where an adjustment of a box holds: in every box that contains the element $name.
pages-all-boxes-of = Todas as molduras de «{ $name }»
# While the order of the boxes is said anew: what to do, pressing them one after another.
pages-order-press = Clique nas molduras pela ordem
# Takes away the order said by hand: the text runs through the pages in their order, and on a page through its boxes as they stand.
pages-order-pages = Ordem das páginas

## Two texts kept in step all through: chosen in the panel of a box of either, by three ways, each of which says first what it found.

# Before what the text of a box is in step with: "In step with [The speech]", or None; and over the list of the texts it can be in step with.
pages-in-step = A par de
    .also = paralelo, lado a lado, textos frente a frente
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = A par de { $name }
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = { $one } e { $other }
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = Outros textos
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = Nenhum outro texto tem uma moldura.
# The first way: the two texts stand on the same pages where they have the same number at a place in the text.
pages-in-step-numbers = Onde ambos têm o mesmo número
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = Parágrafo a parágrafo
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = Por igual entre os vínculos
# What the first way found: how many numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] Nenhum número em ambos
    [one] Um número em ambos
    [many] { $count } números em ambos
   *[other] { $count } números em ambos
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
    [one] Um parágrafo
    [many] { $one } parágrafos
   *[other] { $one } parágrafos
  } e { $other }
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] Nenhum vínculo feito à mão
    [one] Um vínculo feito à mão
    [many] { $count } vínculos feitos à mão
   *[other] { $count } vínculos feitos à mão
  }
# The ways in a few words, where it is told how two texts are in step: "same numbers, paragraph by paragraph".
pages-in-step-short-numbers = mesmos números
pages-in-step-short-paragraphs = parágrafo a parágrafo
pages-in-step-short-evenly = por igual entre os vínculos
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name }: { $ways }

## All pages of a document, small, chosen where the zoom is chosen: found, added, taken away and moved.

# In the menu of the zoom, and on its button while they are shown.
pages-all = Todas as páginas
# The field over the list of the pages: what is written is the number of a page, or words of the text it is on.
pages-all-find = Página ou texto
# Where words were found, the one gone to among them: "2 of 9".
pages-all-found = { $at } de { $count }
pages-all-not-found = Não encontrado
# Over the pages of the document that were laid out by hand, one by one.
pages-all-laid = Dispostas à mão
# Over the pages after those laid by hand, on which what has no box yet stands as ordinary text.
pages-all-rest = Ainda por colocar
# Beside "Laid by hand": which pages they are.
pages-all-page = página { $page }
pages-all-from-to = páginas { $first } a { $last }
# Over the pages: all of them, only those on which something was adjusted by hand, or those with something to look at, as what no longer fits.
pages-all-all = Todas
pages-all-adjusted = Ajustadas à mão
pages-all-look = A verificar
pages-all-none-adjusted = Nenhuma página foi ajustada à mão.
pages-all-none-look = Não há nada a verificar.
# The three dots at a page, which open its menu.
pages-all-menu = Mais
# The page is shown with what is said of its design, and other designs for it.
pages-all-design = Design…

## The design of a page that is taken, in its panel: pressed, the designs of the document are shown as small pages to choose among.

# What a page is made by: its boxes, their places and how they look.
pages-design = Design
# A page whose design is its own alone, laid by hand, and not one of those the document has.
pages-design-own = Personalizado
# The last of the small pages: a design of the document made of the page as it is.
pages-design-new = Novo design
# The small pages, told to those who cannot see them.
pages-design-all = Designs
# Where the design chosen holds, told to those who cannot see it.
pages-design-holds = Aplica-se a
# Where the design chosen holds: for the first page of every element of a level or an other part, $division by what the document calls it, "chapter".
pages-design-first-of-every = A primeira página de cada { $division }
# Over the field in which the writer names a design made of the page.
pages-design-of-page = Nome do design
pages-design-make = Fazer o design
# In a box on a page that waits to be told what it contains; pressed, it is chosen.
pages-design-choose-element = Escolher um elemento

## What is told of a page: what was adjusted on it by hand, a box that is full, and what no longer fits.

# What an adjustment was made at, where it was said of a whole page.
pages-told-page = Página
# An adjustment in the list of those of a page: what it was made at, and the words that stand there. "Line: “likely that he may fall in love…”"
pages-told-of = { $what }: «{ $words }»
# Of a box in the list: it was drawn on this page by hand.
pages-told-drawn = Desenhada nesta página
# Of a picture placed on a page by hand, in the list of what was adjusted on it.
pages-told-placed = Colocada nesta página
# What was said of an adjustment: a setting was asked to be more, or less, than the design has it.
pages-told-more = { $setting }: mais
pages-told-less = { $setting }: menos
# What was said of a space: its width was fixed. $value is a length, "1.9 pt".
pages-told-fixed = Fixo em { $value }
# What was said of an adjustment: a setting and what it was set to.
pages-told-set = { $setting }: { $value }
# The heading of the list of what was adjusted by hand on a page, or in the whole document.
pages-told-adjusted = Ajustado à mão
# The heading of those adjustments of the elements on a page that do nothing now, as the line or the paragraph they were asked of has other words, or the line another width.
pages-told-asleep = Sem uso agora
# Why one does nothing now.
pages-told-asleep-words = As palavras mudaram entretanto.
pages-told-asleep-font = A fonte mudou entretanto.
pages-told-asleep-size = O tamanho da letra mudou entretanto.
pages-told-asleep-width = A linha tem agora outra largura.
# Under the list of a page: how many adjustments by hand act on the pages of the whole document, and on how many pages. Pressed, they are all listed, by page.
pages-told-whole = Todo o documento: { $count } em { $pages ->
    [one] uma página
    [many] { $pages } páginas
   *[other] { $pages } páginas
}
# Back from the whole document to the list of the page that is taken.
pages-told-this-page = Esta página
# Beside a box that has more to carry than it has room for. $name is the element it contains.
pages-told-full-lines = Esta moldura está cheia. { $count ->
    [one] Uma linha de «{ $name }» fica de fora e não se imprime.
    [many] { $count } linhas de «{ $name }» ficam de fora e não se imprimem.
   *[other] { $count } linhas de «{ $name }» ficam de fora e não se imprimem.
}
pages-told-full-lines-plain = Esta moldura está cheia. { $count ->
    [one] Uma linha fica de fora e não se imprime.
    [many] { $count } linhas ficam de fora e não se imprimem.
   *[other] { $count } linhas ficam de fora e não se imprimem.
}
pages-told-full-others = Esta moldura está cheia: { $count ->
    [one] uma imagem ou uma tabela não cabe nela e não se imprime.
    [many] { $count } imagens ou tabelas não cabem nela e não se imprimem.
   *[other] { $count } imagens ou tabelas não cabem nela e não se imprimem.
}
pages-told-full-wide = Esta moldura está cheia: uma palavra é mais larga do que a linha.
pages-told-full = Esta moldura está cheia.
# Beside where the running text would go on, where no page from here has a box for it.
pages-told-no-box = O texto não tem moldura daqui em diante. O resto não se imprime.
# Of the box that is chosen, how much of its text has no room and is not printed.
pages-left-over = { $count ->
    [one] 1 linha de fora
    [many] { $count } linhas de fora
   *[other] { $count } linhas de fora
}
pages-left-over-others = { $count ->
    [one] 1 imagem ou tabela de fora
    [many] { $count } imagens ou tabelas de fora
   *[other] { $count } imagens ou tabelas de fora
}
# The ways to mend a box that is full, where what is in it cannot go on in another.
pages-told-larger = Aumentar a moldura
pages-told-smaller-text = Diminuir o texto
# Leaves what is told as it is: the words go, and the mark stays.
pages-told-leave = Dispensar
# Beside a heading that something adjusted by hand has left alone at the foot of a page.
pages-told-heading = O título «{ $name }» fica agora sozinho, com o seu texto na página seguinte.
# The same, of a paragraph that is to stand with the next and is no heading.
pages-told-with-next = Isto deve ficar com o que se lhe segue, e está agora sozinho, com esse na página seguinte.
pages-told-foot = Ficam poucas linhas deste parágrafo no fundo da página, e o resto na seguinte.
pages-told-head = Ficam poucas linhas deste parágrafo no alto da página, e o resto na anterior.
pages-told-divided = Este parágrafo deve ficar inteiro, e está agora dividido por duas páginas.
pages-told-later = Uma imagem ou uma tabela aqui escrita não coube, e fica numa página adiante.
# Of a page that ends before what begins a new page, with fewer lines than may stand alone there.
pages-told-end = Ficam poucas linhas sozinhas nesta página, a última antes de uma nova página.
# Of something of the running text that has no room on any page and stands past its foot all the same; $what: table, picture, formula or text.
pages-told-past = { $what ->
    [table] Esta tabela não cabe em nenhuma página, e passa
    [picture] Esta imagem não cabe em nenhuma página, e passa
    [formula] Esta equação não cabe em nenhuma página, e passa
   *[text] Este texto não cabe em nenhuma página, e passa
} do fundo da página.
# Of a table turned on its side whose head and first row are higher than the page is wide.
pages-told-past-turned = O cabeçalho e a primeira linha desta tabela, deitada, são mais altos do que a largura da página, e passam do seu lado.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
pages-told-past-wide = Esta equação é mais larga do que a sua moldura, e passa do seu lado.
# Of the text of one part that an image of another part, on the page that faces it, reaches over the fold; $page is that of the image.
pages-told-covered = A imagem da página { $page } passa a dobra e fica sobre este texto.
# The ways to mend what no longer fits.
pages-told-heading-too = Mover também o título
pages-told-line-too = Mover também a linha
pages-told-all-next = Mover tudo para a página seguinte
pages-told-picture-lower = Reduzir a altura da imagem
pages-told-picture-smaller = Diminuir a imagem

## Keep the pages, a switch at the end of the bar of the pages: where each page
## begins is kept as it is, and what is changed later is made up for nearby, by
## setting a paragraph a line shorter or longer where that does not make it look
## worse. Where it cannot, the pages after it move. While the pages are kept, a
## list beside them says what was done.

pages-keep = Manter as quebras de página
# The title of that list.
pages-kept-since = Desde que as páginas se mantêm
# The words of a paragraph on a page were set a little closer together, so that it has one line less and the page ends where it did.
pages-kept-closer = Página { $page }: um parágrafo muito ligeiramente mais apertado, uma linha a menos
# The same, a little further apart, so that it has one line more.
pages-kept-wider = Página { $page }: um parágrafo muito ligeiramente mais aberto, uma linha a mais
# The same two, done so that a line or two at the end of a chapter, or of what else ends before a new page, are not left alone at the top of the next page.
pages-kept-closer-end = Página { $page }: um parágrafo muito ligeiramente mais apertado, uma linha a menos, para que nenhuma última página tenha poucas linhas
pages-kept-wider-end = Página { $page }: um parágrafo muito ligeiramente mais aberto, uma linha a mais, para que nenhuma última página tenha poucas linhas
# The same two, done so that the text of two pages that face each other ends at one height.
pages-kept-closer-even = Página { $page }: um parágrafo muito ligeiramente mais apertado, uma linha a menos, para que as páginas frente a frente acabem à mesma altura
pages-kept-wider-even = Página { $page }: um parágrafo muito ligeiramente mais aberto, uma linha a mais, para que as páginas frente a frente acabem à mesma altura
# The pages could not be held where they were: they now begin elsewhere in the text.
pages-kept-moved = As páginas { $first } a { $last } mudaram de lugar
pages-kept-moved-one = A página { $page } mudou de lugar
pages-kept-still = Nenhuma página mudou de lugar

## The numbers of pages, said at the number of a page and from an element (sketches 32 and 32a).
pages-numbers = Números de página
# In the menu of an element.
pages-numbers-of = Números de página…
# Over what is said from an element.
pages-numbers-from-element = Números de página a partir de «{ $name }»
pages-numbers-shown = Mostrado
pages-numbers-counted = Contado
# The number of the page that is taken.
pages-numbers-this-page = Esta página é a
# Of an element.
pages-numbers-first-page = A sua primeira página é a
# The number that the first page has, among what goes with a document type.
pages-numbers-first = Primeiro número
# How the numbers are written: 1, 2, 3 or i, ii, iii, or an example of one's own.
pages-numbers-written = Formato
pages-numbers-own = Outro à escolha…
pages-numbers-holds = Aplica-se a
pages-numbers-hold-page = Esta página
pages-numbers-hold-on = Daqui em diante
pages-numbers-hold-in = Em «{ $name }»
# Every element of a level or an other part, by what the writer calls it.
pages-numbers-hold-every = Cada { $part }
pages-numbers-hold-levels = A partir de onde começam os níveis
pages-numbers-hold-all = Todas as páginas
pages-numbers-in-document = Neste documento
# A place in the list of what is said: a page by its number.
pages-numbers-page = Página { $page }
pages-numbers-not-shown = não mostrado
pages-numbers-not-counted = não contado
pages-numbers-from = a partir de { $from }
# The numbers that a place gives, and from which: “1, 2, 3, from 1”.
pages-numbers-shows-from = { $shows }, a partir de { $from }
