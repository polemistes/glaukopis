# Text read from PDFs and pictures by Tesseract: in the dialog of files
# brought in, in the files of a reference, in the store of pictures, and in
# the settings. See locales/README.md.

## Reading

ocr-filter = PDF e imagens
ocr-no-tesseract = O Tesseract, que lê texto em imagens, não está instalado ou não foi encontrado. Instale-o com o gestor de pacotes do sistema, com os dados das línguas que lê (no Arch: tesseract e tesseract-data-por, tesseract-data-eng e assim por diante), ou diga nas definições onde ele está.
ocr-failed = Não foi possível ler o texto.
ocr-looking = A examinar { $file }…
ocr-about-picture = O texto lê-se da imagem.

ocr-read = Ler o texto
ocr-read-text-pages = Tomar as páginas que têm texto
ocr-take-text = Tomar o texto
ocr-reading = A ler { $file }…
ocr-reading-pages = { $done } de { $total } páginas lidas
ocr-reading-hint = Uma página leva alguns segundos. Cancelar interrompe a leitura.

## How the text is read: what to try when a reading goes badly

ocr-how-dpi = Resolução, em pontos por polegada
ocr-how-layout = Disposição da página
ocr-how-layout-auto = Como o Tesseract julgar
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
ocr-language-vertical = { $language }, escrito na vertical

## A PDF of the library made searchable

ocr-searchable-button = Tornar pesquisável…
ocr-searchable-title = Tornar o PDF pesquisável
ocr-searchable-damaged = Não foi possível desmontar o PDF para o alterar: pode estar danificado. O seu texto pode ainda assim ser trazido para um projeto como mapa.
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

## A PDF of the library read into a document, as a tree of elements

ocr-map-title = Um mapa do texto
ocr-map-into = Para o projeto
ocr-map-new-project = Um novo projeto, com o nome dele
ocr-map-making = A fazer o mapa…
ocr-map-failed = Não foi possível fazer o mapa.

## The text of a picture of the store

ocr-picture-title = O texto da imagem
ocr-picture-empty = Não se encontrou texto na imagem.
ocr-picture-copy = Copiar
ocr-picture-copied = O texto está copiado
ocr-picture-map = Fazer dele um mapa

## Tesseract in the settings

ocr-settings-looking = A procurar…
ocr-settings-missing = Não encontrado. É preciso para ler texto de digitalizações e imagens. Instale o tesseract com o gestor de pacotes do sistema, com os dados das línguas que lê (no Arch, tesseract-data-por para o português, tesseract-data-eng para o inglês, tesseract-data-grc para o grego antigo, …), ou diga abaixo onde está.
ocr-settings-by-itself = Encontrado por si
ocr-settings-where = Onde está o Tesseract
ocr-settings-look-failed = Não foi possível procurar o Tesseract
ocr-settings-has-none = Não tem os dados de nenhuma língua: instale os de uma, como tesseract-data-por.
ocr-settings-first = Ler, à partida, em
ocr-settings-how = Como o texto se lê à partida

## What becomes of the text a PDF has (the same in every dialog that reads one).

## What is found of the text a PDF has, and what can be done with it (ADR 0044).

## The shape of the pages, and scripts whose letters look alike (ADR 0045).

## The strip of the pages of a PDF, drawn small, to choose a page from.

# The panes of the workbench: the picture of the page in view, the text the
# PDF has for it, what Tesseract read of it with the page's trials, and the
# column of the reading settings beside them. The panes' titles and their
# lines on a page without text are ocr-text-page, ocr-text-title and
# ocr-text-page-none above; the blocks drawn on the picture, ocr-tried-blocks.

# The pages of the workbench

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.
