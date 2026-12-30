# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Imagem
figures-width = Largura
figures-width-third = Um terço
figures-width-half = Metade
figures-width-three-quarters = Três quartos
figures-width-whole = Inteira
figures-shows = Descrição
figures-shows-placeholder = Descreva a imagem
figures-another-picture = Outra imagem…
figures-remove = Remover a imagem
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Legenda
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Legenda curta
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Escolher uma imagem
# What the files that can be chosen there are called.
figures-picture-files = Imagens

## The images of the library, as the text reads them.

figures-picture-not-taken = Não foi possível acrescentar a imagem
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = Uma imagem não pode ficar aqui
figures-picture-not-kept = Não foi possível guardar a legenda

## Where a figure, a table or an equation stands.

figures-stands = Fica
figures-stands-in-row = ao lado de outras, numa fila
figures-stands-alone = Sozinha de novo
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Posição
    }
figures-side-format = Como o tipo de documento
figures-side-left = À esquerda
figures-side-middle = Ao meio
figures-side-right = À direita
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = O tipo de documento põe { $kind ->
        [figure] as imagens
        [table] as tabelas
       *[equation] as equações
    } { $side ->
        [left] à esquerda
        [right] à direita
       *[center] ao meio
    }{ $flow ->
        [around] , com o texto a correr à volta delas
        [apart] , separadas do texto
       *[none] {""}
    }.
figures-text = Texto
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Texto à volta
    }
figures-flow-format = Como o tipo de documento
figures-flow-around = Corre à volta dela
figures-flow-apart = Fica separado
figures-beside = Pô-la ao lado da anterior

## A formula in the line, and an equation on a line of its own.

figures-formula = Fórmula
figures-equation = Equação
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = Uma equação não pode ficar aqui
figures-formula-field = Fórmula (TeX)
figures-formula-empty = O que se escreve mostra-se aqui como vai ficar.
figures-formula-hint = Escrita como em TeX. Enter quando estiver pronta, Esc para a deixar como estava.
figures-equation-hint = Escrita como em TeX. Enter quando estiver pronta, Shift+Enter para uma nova linha, Esc para a deixar como estava.
figures-formula-unread = Não foi possível ler a fórmula.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = Não é possível mostrar as fórmulas: { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = fórmula
figures-equation-blank = Uma equação

## What can be put into a formula by pressing.

figures-sign-raised = Expoente
figures-sign-lowered = Índice
figures-sign-fraction = Fração
figures-sign-root = Raiz
figures-sign-sum = Somatório
figures-sign-integral = Integral
figures-sign-brackets = Parênteses grandes
figures-sign-alpha = alfa
figures-sign-beta = beta
figures-sign-gamma = gama
figures-sign-lambda = lambda
figures-sign-pi = pi
figures-sign-sigma = sigma
figures-sign-less-or-equal = Menor ou igual
figures-sign-greater-or-equal = Maior ou igual
figures-sign-not-equal = Diferente
figures-sign-nearly-equal = Aproximadamente igual
figures-sign-times = Vezes
figures-sign-plus-or-minus = Mais ou menos
figures-sign-arrow = Seta
figures-sign-infinity = Infinito
figures-sign-words = Texto
figures-may-break = Pode quebrar aqui
figures-may-break-not-here = Uma fórmula não pode quebrar dentro de uma fração, de chavetas ou de parênteses que crescem.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Mostrada como
figures-form-full = A palavra e o número
figures-form-number = Só o número
figures-form-equation = O número tal como está junto à equação
figures-form-its-number = O seu número
figures-form-its-name = O seu nome
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = O seu número de página
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = página de { $what }
# The same of words in a text that are made a target.
figures-page-of-words = página de «{ $words }»
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name } em «{ $words }»
figures-go-to = Ir aonde remete
figures-pointed-gone = Aquilo para que isto remete já não está no documento
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = Aquilo para que isto remete não tem número
figures-point-elsewhere = Remeter para outra coisa…

## Choosing what a cross-reference refers to.

figures-targets = Escolher para que remeter
figures-targets-placeholder = Imagem, tabela, equação, parte ou lugar no texto
figures-targets-search = Procurar aquilo para que se pode remeter
figures-targets-results = Resultados
figures-targets-figures = Imagens
figures-targets-tables = Tabelas
figures-targets-equations = Equações
figures-targets-parts = Partes do documento
figures-targets-words = Lugares no texto
figures-targets-figure-unsaid = Uma imagem sem legenda
figures-targets-table-unsaid = Uma tabela sem legenda
figures-targets-no-match = Sem resultados
figures-targets-none = Ainda não há para que remeter: nenhuma imagem, nenhuma tabela, nenhuma equação numerada, nenhuma parte com nome, nenhumas palavras feitas destino.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = Pelo seu número de página

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Número de página
figures-field-pages = Total de páginas
figures-field-title = Título
figures-field-subtitle = Subtítulo
figures-field-author = Autor
figures-field-date = Data
figures-field-place = Lugar
figures-field-affiliation = Afiliação
figures-field-email = E-mail
figures-field-publisher = Editora
figures-field-edition = Edição
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Página da moldura seguinte
figures-field-previous = Página da moldura anterior
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Páginas das notas
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Número de ordem
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = Nome de { $level }
figures-field-level-number = Número de { $level }
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Nível { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Nome
figures-field-number = Número
# Over how a count can be written: 1, i, a.
figures-field-written = Escrito como
# Which field it is, in the menu of a field in the text.
figures-field-shows = Mostra
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = Antes e depois…
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = Antes e depois de { $field }
figures-field-before = Antes
figures-field-after = Depois

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = A imagem não está neste dispositivo
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = Não foi possível ler a imagem: { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Versões
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
