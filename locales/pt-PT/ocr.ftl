# Text read from PDFs and pictures by Tesseract: in the dialog of files
# brought in, in the files of a reference, in the store of pictures, and in
# the settings. See locales/README.md.

## Reading

ocr-filter = PDF e imagens
ocr-no-tesseract = O Tesseract, que lê texto em imagens, não está instalado ou não foi encontrado. Instale-o com o gestor de pacotes do sistema, com os dados das línguas que lê (no Arch: tesseract e tesseract-data-por, tesseract-data-eng e assim por diante), ou diga nas definições onde ele está.
ocr-failed = Não foi possível ler o texto.
ocr-looking = A examinar { $file }…
ocr-about-picture = O texto lê-se da imagem.
# Where the pages of a PDF are pictures of too few dots to the inch to be read well.
ocr-low-resolution = As páginas são imagens a { $dpi } pontos por polegada: demasiado poucos para que as suas letras se leiam bem, seja o que for que se escolha.
ocr-low-resolution-text = Lê-las de novo não melhora o texto que o PDF tem.

ocr-trying = A ler a página { $page }…
ocr-tried-nothing = Não se leu texto na página { $label }.
ocr-tried-blocks = { $count ->
    [one] Mostrar o bloco de texto
    [many] Mostrar os { $count } blocos de texto
   *[other] Mostrar os { $count } blocos de texto
}
ocr-tried-blocks-hint = Os blocos de texto que o Tesseract encontrou, numerados pela ordem em que os lê. Duas colunas tomadas por uma, ou notas metidas no texto, leem-se pela ordem errada: outra disposição pode separá-las.

ocr-read = Ler o texto
ocr-read-pages = { $count ->
    [one] Ler uma página
    [many] Ler { $count } páginas
   *[other] Ler { $count } páginas
}
ocr-read-text-pages = Tomar as páginas que têm texto
ocr-take-text = Tomar o texto
ocr-reading = A ler { $file }…
ocr-reading-pages = { $done } de { $total } páginas lidas
ocr-reading-hint = Uma página leva alguns segundos.

## How the text is read: what to try when a reading goes badly

ocr-how-dpi = Resolução (ppp)
ocr-how-layout = Disposição da página
ocr-how-layout-auto = Automática
ocr-how-layout-column = Uma coluna
ocr-how-layout-block = Um bloco de texto
ocr-how-layout-sparse = Texto esparso
ocr-how-contrast = Preto e branco
ocr-how-hint = O que experimentar quando uma leitura corre mal: uma resolução mais alta para letra pequena, uma coluna onde as colunas se confundem, um bloco de texto para um parágrafo único, e preto e branco para impressão ténue ou desigual.

## The languages of the text

ocr-languages = Línguas do texto
ocr-languages-hint = A mais provável primeiro. Cada uma a mais torna a leitura mais lenta, e nem sempre melhor.
ocr-language-add = Acrescentar uma língua…
ocr-language-remove = Tirar { $language }
# A script rather than a language: "Latin script".
ocr-language-script = Escrita { $script }
ocr-language-fraktur = { $language }, Fraktur
ocr-language-old = { $language }, forma antiga
ocr-language-vertical = { $language }, vertical

## A PDF of the library made searchable

ocr-searchable-button = Tornar pesquisável…
ocr-searchable-title = Tornar o PDF pesquisável
ocr-searchable-damaged = Não foi possível desmontar o PDF para o alterar: pode estar danificado. O seu texto pode ainda assim ser trazido para um documento como elementos.
ocr-searchable-make = Tornar pesquisável
ocr-searchable-done = { $count ->
    [one] O PDF está pesquisável: leu-se uma página
    [many] O PDF está pesquisável: leram-se { $count } páginas
   *[other] O PDF está pesquisável: leram-se { $count } páginas
}
ocr-searchable-failed = { $count ->
    [one] Não foi possível ler uma página.
    [many] Não foi possível ler { $count } páginas.
   *[other] Não foi possível ler { $count } páginas.
}
ocr-searchable-poorly = { $count ->
    [one] Uma página foi mal lida: { $pages }.
    [many] { $count } páginas foram mal lidas: { $pages }.
   *[other] { $count } páginas foram mal lidas: { $pages }.
} Experimente uma página com outra língua, ou com o modelo Fraktur para letra gótica.

## A PDF of the library read into a document, as a tree of elements

ocr-map-title = Importar o seu texto
ocr-map-into = Para o documento
ocr-map-new-project = Um novo documento, com o seu nome
ocr-map-make = Importar
ocr-map-making = A importar…
ocr-map-failed = Não foi possível fazer os elementos.

## The text of a picture of the store

ocr-picture-title = O texto da imagem
ocr-picture-empty = Não se encontrou texto na imagem.
ocr-picture-copy = Copiar
ocr-picture-copied = O texto está copiado
ocr-picture-copy-failed = Não foi possível copiar o texto
ocr-picture-map = Fazer dele um elemento

## Tesseract in the settings

ocr-settings-looking = A procurar…
ocr-settings-missing = Não encontrado. É preciso para ler texto de digitalizações e imagens. Instale o tesseract com o gestor de pacotes do sistema, com os dados das línguas que lê (no Arch, tesseract-data-por para o português, tesseract-data-eng para o inglês, tesseract-data-grc para o grego antigo, …), ou diga abaixo onde está.
# The Tesseract found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
ocr-settings-needs-newer-system = O Tesseract encontrado precisa do macOS { $least } ou mais recente. Só é preciso para ler texto em digitalizações e imagens.
ocr-settings-by-itself = Encontrado automaticamente
ocr-settings-where = Localização do Tesseract
ocr-settings-look-failed = Não foi possível procurar o Tesseract
ocr-settings-title = Reconhecimento ótico de caracteres (OCR)
ocr-settings-has-none = Não tem os dados de nenhuma língua: importe os de uma abaixo, ou instale os de uma com o gestor de pacotes do sistema, como tesseract-data-por.
ocr-settings-first = Línguas predefinidas do OCR
ocr-settings-how = Predefinições do OCR
ocr-settings-languages = Línguas do OCR
ocr-settings-languages-hint = O Glaukopis usa o Tesseract para o OCR. Os ficheiros de língua que aqui importar são usados em vez dos que possa ter instalados no sistema.
ocr-source-system = Sistema
ocr-source-imported = Importado
ocr-settings-not-found = O Tesseract não foi encontrado. Diga onde está em Programas, abaixo.

## What becomes of the text a PDF has (the same in every dialog that reads one).

ocr-text-title = Texto do PDF

## What is found of the text a PDF has, and what can be done with it (ADR 0044).

ocr-text-scheme-greek-names = O grego está guardado como os nomes dos glifos de { $fonts }, e pode converter-se em letras gregas.
ocr-text-scheme-expert-names = Os versaletes e os algarismos antigos de { $fonts } estão guardados pelo nome, e podem converter-se nas suas letras e algarismos.
ocr-text-scheme-beta-code = O grego está escrito em Beta Code, e pode converter-se em letras gregas.
ocr-text-page = Página { $label }
ocr-text-page-none = Não há texto nesta página: lê-se de uma imagem dela.
ocr-text-rest-failed = Não foi possível ler as páginas depois destas.
ocr-searchable-make-readable = Tornar legível
ocr-searchable-readable-done = { $count ->
    [one] O texto do PDF está agora legível: deram-se a uma fonte as suas letras
    [many] O texto do PDF está agora legível: deram-se a { $count } fontes as suas letras
   *[other] O texto do PDF está agora legível: deram-se a { $count } fontes as suas letras
}

## The shape of the pages, and scripts whose letters look alike (ADR 0045).

ocr-shape = Manter a forma das páginas
ocr-shape-hint = Os títulos, as linhas mantidas como linhas, os números na margem, e os títulos correntes deixados de fora. Se não estiver ligado, as páginas tornam-se parágrafos simples.
# How a PDF read with its shape kept becomes elements: the PDF's own tree, or an element for each page.
ocr-structure = Elementos
ocr-structure-headings = Pelos seus títulos
ocr-page-marks = Marcar onde começa cada página
ocr-page-marks-hint = O número da página, onde ela começava.
# What is made of a PDF that was read, asked after the reading: the same reading made anew.
ocr-made-title = Estrutura
ocr-made-headings = { $count ->
    [0] Não se encontraram títulos
    [one] Pelo seu único título
    [many] Pelos seus { $count } títulos
   *[other] Pelos seus { $count } títulos
}
ocr-made-pages = { $count ->
    [one] Pela sua única página
    [many] Pelas suas { $count } páginas
   *[other] Pelas suas { $count } páginas
}
ocr-made-failed = Não foi possível fazer os elementos de novo
# The outline shown before a PDF read by its headings is made into elements.
ocr-outline-title = Pré-visualização
ocr-outline-all = Mostrar todos os { $count }

# The styles of text that recur beside the body, shown after the reading, for the writer to say what each is.
ocr-styles-title = Estilos encontrados
ocr-styles-about = { $count ->
    [one] Além do corpo do texto, há um estilo que se repete. Diga o que é, ou deixe-o como texto.
    [many] Além do corpo do texto, há { $count } estilos que se repetem. Diga o que é cada um, ou deixe-os como texto.
   *[other] Além do corpo do texto, há { $count } estilos que se repetem. Diga o que é cada um, ou deixe-os como texto.
}
# How often a style found occurs: "12 times on 9 pages".
ocr-styles-often = { $count ->
    [one] Uma vez
    [many] { $count } vezes
   *[other] { $count } vezes
} em { $pages ->
    [one] uma página
    [many] { $pages } páginas
   *[other] { $pages } páginas
}
ocr-styles-own = Um tipo próprio…
ocr-styles-own-name = Nome do tipo
# The first guess of the name of a kind of your own: the look of the style in words, put together as "{ $look } text", "Smaller italic text", "Indented text", or for lines kept as lines, "{ $look } lines kept", "Lines kept". $kept is yes for lines kept, where a language bends the words of the look by it.
ocr-style-guess = { $kept ->
    [yes] Linhas mantidas { $look }
   *[other] Texto { $look }
}
ocr-style-indented = { $kept ->
   *[other] com avanço
}
ocr-style-smaller = { $kept ->
    [yes] mais pequenas
   *[other] mais pequeno
}
ocr-style-larger = { $kept ->
   *[other] maior
}
ocr-style-bold = { $kept ->
   *[other] em negrito
}
ocr-style-italic = { $kept ->
   *[other] em itálico
}
# A style that differs from the body only by its font.
ocr-style-family = Texto em { $family }
ocr-style-other = Outro texto
# A script among the languages chosen, as it stands in the warning below: "the Greek script is read together with the Latin".
ocr-script = { $script ->
    [Greek] grego
    [Cyrillic] cirílico
   *[Latin] latino
}
# $alike: the letters that look alike, in pairs, the first script's first: "ϲ c, ο o, ν v".
ocr-languages-scripts-alike = O alfabeto { $a } lê-se juntamente com o { $b }: as letras que são parecidas nos dois ({ $alike }) leem-se muitas vezes como as do outro, e palavras inteiras saem erradas. Para um só alfabeto, tire os outros.

## The strip of the pages of a PDF, drawn small, to choose a page from.

ocr-strip = As páginas
ocr-strip-page = Página { $number }
# A page that could not be drawn, where nothing more is said of why.
ocr-strip-page-failed = Não desenhada
# $from and $to: the first and the last of the pages, counted from one, that were to be drawn together.
ocr-strip-failed = Não foi possível desenhar as páginas { $from }–{ $to }.

# The panes of the workbench: the picture of the page in view, the text the
# PDF has for it, what Tesseract read of it with the page's trials, and the
# column of the reading settings beside them. The panes' titles and their
# lines on a page without text are ocr-text-page, ocr-text-title and
# ocr-text-page-none above; the blocks drawn on the picture, ocr-tried-blocks.

ocr-settings-heading = Definições do OCR
# The button under the reading settings: the page in view is read with them.
ocr-settings-try = Experimentar a página { $page }
# A trial's settings said in a line, where no language was chosen: Tesseract then reads English.
ocr-settings-said-no-language = Inglês (predefinido)
# A trial's settings said in a line, where the page was made black and white before it was read.
ocr-settings-said-contrast = P/B
# How large the picture of the page is shown: the whole page in the pane, or its own size, or twice that.
ocr-picture-size = Tamanho da imagem
ocr-picture-fit = Ajustar
ocr-picture-actual = 100 %
ocr-picture-double = 200 %
# The alternative text of the picture of the page in view.
ocr-picture-alt = Página { $label }
ocr-pane-translated = Descodificar os nomes dos glifos
ocr-pane-sound = Lê-se como texto
ocr-pane-poor = Texto ilegível
ocr-pane-tesseract = Texto do OCR
ocr-pane-try-hint = Clique em «Experimentar a página { $page }» para ler esta página com as definições ao lado.
# How sure Tesseract was of a page tried, in one line: "Page 40: Low confidence (73%) · 89 of 251 words unsure". Low is under 80, good up to 89, high from 90.
ocr-tried-page = Página { $label }:
ocr-confidence-low = Confiança baixa ({ $confidence } %)
ocr-confidence-good = Confiança boa ({ $confidence } %)
ocr-confidence-high = Confiança alta ({ $confidence } %)
ocr-tried-unsure = { $unsure ->
    [0] nenhuma palavra incerta
   *[other] { $unsure } de { $words } palavras incertas
}
ocr-tried-low-hint = Abaixo de 80 %: experimente outra língua, o modelo Fraktur para letra gótica, ou outra disposição.
# The tooltip of a word Tesseract was unsure of.
ocr-pane-unsure-word = Lida com uma confiança de { $confidence } %
# Said after the line over the settings, where the pages selected are read in different ways: a change holds for all of them.
ocr-settings-scope-differ = (lidas de maneiras diferentes)
# Over the list of the page's trials, each said by the settings it was read with.
ocr-trials = Experimentada com
ocr-trial-confidence = { $confidence } %
ocr-trial-nothing = Nada lido
ocr-trial-use = Usar estas definições

# The pages of the workbench

# The line over the strip of pages says what each page gets: the text the PDF has, or what Tesseract reads.
ocr-pages-said-pdf = { $pages ->
    [one] A página toma o texto que o PDF tem.
    [many] Todas as { $pages } páginas tomam o texto que o PDF tem.
   *[other] Todas as { $pages } páginas tomam o texto que o PDF tem.
}
ocr-pages-said-read = { $pages ->
    [one] A página é lida com o Tesseract.
    [many] Todas as { $pages } páginas são lidas com o Tesseract.
   *[other] Todas as { $pages } páginas são lidas com o Tesseract.
}
ocr-pages-said-both = { $pdf ->
    [one] Uma página toma o texto que o PDF tem;
    [many] { $pdf } páginas tomam o texto que o PDF tem;
   *[other] { $pdf } páginas tomam o texto que o PDF tem;
} { $read ->
    [one] uma é lida com o Tesseract.
    [many] { $read } são lidas com o Tesseract.
   *[other] { $read } são lidas com o Tesseract.
}
# Where Tesseract is not installed, and pages are to be read.
ocr-pages-said-unreadable = { $pages ->
    [one] A página não pode ser lida: o Tesseract não está instalado.
    [many] Nenhuma das { $pages } páginas pode ser lida: o Tesseract não está instalado.
   *[other] Nenhuma das { $pages } páginas pode ser lida: o Tesseract não está instalado.
}
ocr-pages-said-both-unreadable = { $pdf ->
    [one] Uma página toma o texto que o PDF tem;
    [many] { $pdf } páginas tomam o texto que o PDF tem;
   *[other] { $pdf } páginas tomam o texto que o PDF tem;
} { $read ->
    [one] uma não pode ser lida sem o Tesseract.
    [many] { $read } não podem ser lidas sem o Tesseract.
   *[other] { $read } não podem ser lidas sem o Tesseract.
}
ocr-pages-said-picture = O texto lê-se da imagem.
ocr-pages-said-picture-unreadable = O texto da imagem não pode ser lido sem o Tesseract.
# What the actions beside it hold for: every page, or those selected ($pages: "pages 39–120", as ocr-pages-selection says them).
ocr-pages-scope-all = { $pages ->
    [one] Para a página
    [many] Para todas as { $pages } páginas
   *[other] Para todas as { $pages } páginas
}
ocr-pages-scope = Para: { $pages }
# Pages selected, as they stand in a sentence: "page 280", "pages 3–5, 9".
ocr-pages-selection = { $count ->
    [one] página { $pages }
    [many] páginas { $pages }
   *[other] páginas { $pages }
}
ocr-pages-all = Todas as páginas
ocr-pages-pdf = O texto do PDF
ocr-pages-pdf-hint = Estas páginas tomam o texto que o PDF tem. As páginas sem texto são lidas na mesma.
ocr-pages-read = Ler com o Tesseract
ocr-pages-read-hint = Estas páginas são lidas de novo a partir de imagens delas, seja qual for o texto que tenham.
ocr-pages-decide = Decidir pela qualidade do texto
ocr-pages-decide-hint = Página a página: toma-se o texto que se lê como texto; o que não se lê assim, e as páginas sem texto, são lidos.

# The mark in the corner of a page in the strip, saying what it gets.
ocr-strip-source-pdf = PDF
ocr-strip-source-read = Lida
ocr-strip-source-pdf-hint = Toma o texto que o PDF tem.
ocr-strip-source-read-hint = É lida com o Tesseract.
ocr-strip-poor = Texto ilegível
# The band over a stretch of pages read alike: its languages, the resolution where it is not 300, the layout where it is told, and black and white.
ocr-strip-band-none = Inglês (predefinido)
ocr-strip-band-dpi = { $dpi } ppp
# Black and white, in short.
ocr-strip-band-contrast = P/B
ocr-strip-band-hint = { $count ->
    [one] Página { $from }: { $said }
    [many] Páginas { $from }–{ $to }: { $said }
   *[other] Páginas { $from }–{ $to }: { $said }
}

# The summary of a reading, as the dialog opens: what the file is, said in parts joined by commas.
ocr-summary-pages = { $pages ->
    [one] Uma página
    [many] { $pages } páginas
   *[other] { $pages } páginas
}
ocr-summary-scanned = digitalização a { $dpi } ppp
ocr-summary-no-text = { $pages ->
    [one] sem texto próprio
    [many] sem texto próprio
   *[other] sem texto próprio
}
ocr-summary-text-all = { $pages ->
    [one] com texto próprio
    [many] todas com texto próprio
   *[other] todas com texto próprio
}
ocr-summary-text-some = { $with ->
    [one] uma delas com texto próprio
    [many] { $with } delas com texto próprio
   *[other] { $with } delas com texto próprio
}
ocr-summary-poor = { $poor ->
    [one] uma das quais não se lê como texto
    [many] { $poor } das quais não se leem como texto
   *[other] { $poor } das quais não se leem como texto
}
ocr-summary-poor-all = que não se lê como texto
# Over the choice of what every page takes.
ocr-summary-whole = Origem do texto
ocr-summary-mixed = Escolhida página a página. Uma escolha aqui volta a valer para todas as páginas.
# Under the reading settings, where no page is to be read with Tesseract.
ocr-summary-idle = Nenhuma página é lida com o Tesseract.
ocr-summary-pages-open = Ver as páginas e experimentá-las…
ocr-summary-picture-open = Experimentar…
ocr-summary-back = De volta ao resumo

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Tesseract's Fraktur model, among the languages of the text: named for the type it reads, then for the language it was trained on.
ocr-language-fraktur-german = Fraktur (letra gótica), alemão
# Glaukopis's own Fraktur model: Tesseract's, taught æ, ø and å on Norwegian books; it reads Danish as well.
ocr-language-fraktur-norwegian = Fraktur (letra gótica), norueguês e dinamarquês
# Under the languages of the text, where a model of Gothic type is installed and neither Norwegian nor Danish is chosen.
ocr-languages-fraktur-hint = Os livros em letra gótica, como eram muitas vezes os noruegueses, dinamarqueses, suecos e alemães antes de cerca de 1900, leem-se com Fraktur (letra gótica), alemão, escolhido primeiro ou sozinho, seja qual for a sua língua. Não conhece æ, ø nem å; os livros noruegueses e dinamarqueses leem-se com Fraktur (letra gótica), norueguês e dinamarquês, que os conhece.
# The same, where Norwegian or Danish is chosen.
ocr-languages-fraktur-hint-dan = Os livros noruegueses e dinamarqueses em letra gótica, como muitos eram antes de cerca de 1900, leem-se com Fraktur (letra gótica), norueguês e dinamarquês, escolhido primeiro ou sozinho, sejam quais forem as línguas ao lado: conhece æ, ø e å, o que o alemão não faz.
