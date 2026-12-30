# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = documento
export-title = Exportar
export-kind = Tipo de ficheiro
export-pdf-about = Como é impresso
export-docx-about = O que a maioria das editoras e revistas pede
export-odt-about = Para o LibreOffice Writer e outros
export-latex-about = Para compor com LuaLaTeX ou XeLaTeX
export-markdown-about = Texto simples, com as citações como chaves
export-html = Página web
export-html-about = Um só ficheiro, para ler num navegador
export-epub = Livro eletrónico
export-epub-about = EPUB, para leitores de livros eletrónicos e as aplicações que os leem; é o leitor que compõe o texto
export-biblatex = Manter as citações como comandos do BibLaTeX
export-biblatex-hint = As referências escrevem-se num ficheiro .bib ao lado do documento. O estilo de citação é então o do BibLaTeX mais próximo do escolhido.

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = Aspeto
export-as-design = Como o design
# Every style by its name, and nothing said of how it looks.
export-plain = Simples
export-page = Tamanho e margens da página
export-as-pages = Como nas páginas
export-not-said = Por dizer
export-edges = Cabeçalho e rodapé
export-none = Nenhum
export-breaks = Quebras de página
export-columns = Colunas
export-columns-one = Uma
export-fields = Campos
export-as-fields = Como campos
export-as-words = Como palavras
export-notes = Notas na margem
export-as-footnotes = Como notas de rodapé
export-in-frames = Em molduras
# What boxes show on the pages that the text does not hold.
export-boxes = Molduras
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Perto do texto
# Each as paragraphs of the text.
export-boxes-text = No texto
export-annotations = Anotações
export-left-out = Deixadas de fora
export-in-line = Na linha
# The lines are counted by the program that opens the file.
export-counted-word = Números de linha do Word
export-counted-writer = Números de linha do Writer
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Lugar na linha
export-before = Antes
export-after = Depois
export-set-off = Separado por
export-tab = Tabulação
export-spaces = { $count ->
    [one] 1 espaço
    [many] { $count } espaços
   *[other] { $count } espaços
}
# The choices saved under a name, one for each who receives files.
export-set = Conjunto de escolhas
export-set-none = Conjuntos
export-set-save = Guardar como…
export-set-name = Nome

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Exportar como { $kind }
export-run = Exportar…
export-working = A fazer o documento…
export-failed = Não foi possível fazer o documento.
export-stop = Parar
export-stopped = A exportação foi interrompida. Nenhum ficheiro foi escrito.
# Under the name of the file that was made: another file made with it.
export-also = com { $file }
export-missing = { $count ->
    [one] Uma obra citada não foi encontrada, e está marcada no texto.
    [many] { $count } obras citadas não foram encontradas, e estão marcadas no texto.
   *[other] { $count } obras citadas não foram encontradas, e estão marcadas no texto.
}
export-show-in-folder = Mostrar na pasta
export-open-failed = Não foi possível abrir o ficheiro
export-folder-failed = Não foi possível abrir a pasta
export-another = Exportar outro
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] A preparar uma página para impressão…
    [many] A preparar { $count } páginas para impressão…
   *[other] A preparar { $count } páginas para impressão…
}
export-print-failed = Não foi possível imprimir as páginas

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Feito para
# to be read on a screen and printed on one's own printer;
export-pdf-screen = Um ecrã
# to be printed on a printing press, in its inks;
export-pdf-press = Uma gráfica
# to be kept in an archive, unchanged for years.
export-pdf-archive = Um arquivo
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Impressão
# Offset on coated paper, the usual in Europe.
export-press-coated = Papel couché
export-press-coated-older = Papel couché, norma mais antiga
export-press-uncoated = Papel não revestido
export-press-uncoated-older = Papel não revestido, norma mais antiga
export-press-yellowish = Papel não revestido amarelado
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Offset rotativo, papel couché
export-press-lightweight = Offset rotativo, papel couché leve
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Rotogravura, papel de revista
export-press-newsprint = Papel de jornal
export-press-newsprint-america = Papel de jornal, América do Norte
export-press-coated-america = Papel couché, América do Norte
export-press-web-america = Offset rotativo, América do Norte
export-press-web-america-lower = Offset rotativo, qualidade inferior, América do Norte
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = Com o Glaukopis
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Acrescentados
# A profile is the file in which a printer says how their press prints.
export-press-add = Acrescentar um perfil…
export-press-add-title = Acrescentar um perfil de impressão
# The kind of file in the dialog that asks for one.
export-press-filter = Perfis de cor
export-press-add-failed = Não foi possível acrescentar o perfil.
export-marks-cut = Marcas de corte
export-marks-folds = Marcas de dobra
export-black-over = Sobreimprimir o preto
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Sangria: { $mm } mm
export-past-none = Sem sangria
export-lacks-looking = A ver as páginas…
export-lacks-failed = Não foi possível ver as páginas.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] Página { $pages }
    [many] Páginas { $pages }
   *[other] Páginas { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: uma imagem, { $name }, tem { $dots } pontos por polegada, e uma gráfica pede { $asked }.
export-lack-not-sharp-nameless = { $pages }: uma imagem tem { $dots } pontos por polegada, e uma gráfica pede { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: algo chega até { $sides } da página, onde não há sangria.
export-lack-edge-nowhere = { $pages }: algo chega até { $sides } da página, e as páginas não têm sangria.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }: há palavras a menos de { $mm } mm de { $sides } da página, onde ela é cortada, e podem ficar cortadas.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Página { $page }: a moldura de «{ $name }» não mostra todo o seu texto.
export-short-element-things = Página { $page }: a moldura de «{ $name }» não mostra tudo o que nela está.
# $kind: what the box has: table, formula or picture.
export-short-figure = Página { $page }: { $kind ->
    [table] uma tabela
    [formula] uma fórmula
   *[picture] uma imagem
} em «{ $name }» não cabe na sua moldura.
export-short-figure-nameless = Página { $page }: { $kind ->
    [table] uma tabela
    [formula] uma fórmula
   *[picture] uma imagem
} não cabe na sua moldura.
export-short-box = Página { $page }: uma moldura não mostra tudo o que nela está.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Página { $page }: { $kind ->
    [table] uma tabela
    [formula] uma fórmula
    [picture] uma imagem
   *[text] texto
} em «{ $name }» passa do fundo da página.
export-short-past-nameless = Página { $page }: { $kind ->
    [table] uma tabela
    [formula] uma fórmula
    [picture] uma imagem
   *[text] texto
} passa do fundo da página.
export-short-past-turned = Página { $page }: uma tabela deitada em «{ $name }» passa do lado da página.
export-short-past-turned-nameless = Página { $page }: uma tabela deitada passa do lado da página.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Página { $page }: uma equação em «{ $name }» é mais larga do que a sua moldura, e passa do seu lado.
export-short-past-wide-nameless = Página { $page }: uma equação é mais larga do que a sua moldura, e passa do seu lado.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = Nem tudo se imprime
export-short-print = Imprimir mesmo assim
export-side-top = o topo
export-side-foot = o fundo
export-side-left = o lado esquerdo
export-side-right = o lado direito
# The edge away from the spine, of a page that faces another.
export-side-outer = o lado exterior

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = Um caderno
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = Imprima-o em frente e verso, virado pela margem curta.
export-booklet-title = Imprimir como caderno
export-booklet-paper = Papel
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } mm
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = Mover as páginas interiores em direção à dobra
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = Para um caderno que é cortado depois de agrafado.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Indicar por
export-booklet-weight = Gramagem
export-booklet-thickness = Espessura
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = g/m²
export-booklet-setting = A compor as páginas…
export-booklet-failed = Não foi possível compor as páginas.
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] Uma página numa folha
        [many] { $pages } páginas numa folha
       *[other] { $pages } páginas numa folha
    }
    [many] { $pages } páginas em { $sheets } folhas
   *[other] { $pages } páginas em { $sheets } folhas
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = As páginas são reduzidas a { $percent } % do seu tamanho, para caberem em meia folha.
export-booklet-empty = { $count ->
    [one] Uma página vazia no fim.
    [many] { $count } páginas vazias no fim.
   *[other] { $count } páginas vazias no fim.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = As páginas mais interiores são movidas { $mm } mm em direção à dobra.
export-booklet-printer = A impressora imprime
export-booklet-printer-both = Dos dois lados
export-booklet-printer-one = De um lado
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = Na janela da impressora, imprima em frente e verso, virado pela margem curta.
export-booklet-fronts-first = Imprimem-se primeiro as frentes das folhas, e depois os versos.
export-booklet-print = Imprimir…
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = As frentes estão impressas. Vire o maço, e ponha-o de novo na impressora.
export-booklet-print-backs = Imprimir os versos…
