# What the core says of text read from PDFs and pictures, in English.
# See locales/README.md.

## What a file is.

ocr-kind-pdf = PDF
ocr-numbers-of-lines = Linhas
ocr-numbers-of-pages = Páginas
ocr-no-headings = Não se encontrou nenhum título: as páginas são os elementos.
ocr-kind-picture = Imagem

## When text cannot be read.

ocr-stopped = A leitura foi interrompida.
ocr-no-language = O Tesseract não tem dados para a língua «{ $language }».
ocr-no-languages = O Tesseract não tem dados para língua nenhuma. Importe os de uma em Definições › Programas, ou instale-os com o gestor de pacotes do sistema, como tesseract-data-eng no Arch.
ocr-not-pdf = «{ $file }» não é um PDF.
ocr-no-pages = «{ $file }» não tem páginas.
ocr-locked = «{ $file }» está protegido por palavra-passe, e as suas páginas não podem ser desenhadas.
ocr-unreadable = Não foi possível ler «{ $file }» como PDF. Pode estar danificado.
ocr-page-not-drawn = Não foi possível desenhar a página { $page }.
ocr-no-such-page = O PDF não tem página { $page }: tem { $pages }.
ocr-reading-gone = A leitura já não está guardada: leia o ficheiro de novo.
ocr-picture-unreadable = Não foi possível ler a imagem: { $message }
ocr-not-made = O Tesseract não fez { $path }.
ocr-not-made-said = O Tesseract não fez { $path }. Disse: { $message }
ocr-drawing = Um desenho (SVG) não tem dentro nenhuma imagem de que se leia texto.
ocr-child-time = A leitura de «{ $file }» demorou mais do que pode, e foi interrompida. O ficheiro pode estar danificado, ou feito de um modo que não se consegue ler.
ocr-child-memory = A leitura de «{ $file }» ocupou mais memória do que pode, e foi interrompida. O ficheiro pode estar danificado, ou feito de um modo que não se consegue ler.
ocr-child-failed = Não foi possível ler «{ $file }»: { $message }
ocr-child-not-started = Não foi possível ler «{ $file }», porque não se conseguiu iniciar um processo em que o ler: { $message }

## Making a PDF searchable.

ocr-searchable-locked = O PDF está protegido, e não pode tornar-se pesquisável. O seu texto pode ainda assim ser trazido para um documento como elementos.
ocr-searchable-unreadable = Não foi possível tornar o PDF pesquisável: { $message }
ocr-not-whole = o que se fez não se leu de volta inteiro, e não foi guardado.

## What the one who reads a PDF should know, before the elements are made.

ocr-remark-failed = Não foi possível ler a página { $page }: { $message }
ocr-remark-more-failed = { $count ->
    [one] Não foi possível ler mais uma página.
    [many] Não foi possível ler mais { $count } páginas.
   *[other] Não foi possível ler mais { $count } páginas.
}
ocr-remark-empty = Não se encontrou texto.
ocr-remark-poorly = { $count ->
    [one] Uma página foi mal lida: { $pages }. Outra língua, o modelo Fraktur para letra gótica, ou outra disposição podem lê-la melhor; experimente antes de a ler de novo.
    [many] { $count } páginas foram mal lidas: { $pages }. Outra língua, o modelo Fraktur para letra gótica, ou outra disposição podem lê-las melhor; experimente uma página antes de as ler todas de novo.
   *[other] { $count } páginas foram mal lidas: { $pages }. Outra língua, o modelo Fraktur para letra gótica, ou outra disposição podem lê-las melhor; experimente uma página antes de as ler todas de novo.
}

## What a reading of a PDF came to (ADR 0044).

ocr-remark-counts = { $read ->
    [0] Nenhuma página lida pelo Tesseract
    [one] Uma página lida pelo Tesseract
    [many] { $read } páginas lidas pelo Tesseract
   *[other] { $read } páginas lidas pelo Tesseract
}, { $taken ->
    [0] nenhuma tirada do texto do próprio PDF
    [one] uma tirada do texto do próprio PDF
    [many] { $taken } tiradas do texto do próprio PDF
   *[other] { $taken } tiradas do texto do próprio PDF
}, { $failed ->
    [0] nenhuma que não se pudesse ler.
    [one] uma que não se pôde ler.
    [many] { $failed } que não se puderam ler.
   *[other] { $failed } que não se puderam ler.
}
# Stands in the element in the place of a page that could not be read.
ocr-page-failed-line = [Não foi possível ler esta página: { $message }]
ocr-why-no-tesseract = O Tesseract, que lê texto em imagens, não está instalado.

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Under pages read poorly, where the language read was once set in Gothic type, and neither Norwegian nor Danish was read.
ocr-remark-fraktur = Os livros em letra gótica, como eram muitos dos noruegueses, dinamarqueses, suecos e alemães antes de cerca de 1900, leem-se com Fraktur (letra gótica), alemão, escolhido primeiro ou sozinho, seja qual for a sua língua. Não conhece æ, ø nem å, e lê-os como e, o e a.
# The same, where Norwegian or Danish was read: the Fraktur model of Glaukopis's server that knows æ, ø and å.
ocr-remark-fraktur-dan = Os livros noruegueses e dinamarqueses em letra gótica, como muitos eram antes de cerca de 1900, leem-se com Fraktur (letra gótica), norueguês e dinamarquês, importado do servidor do Glaukopis e escolhido primeiro ou sozinho, sejam quais forem as línguas ao lado: conhece æ, ø e å, o que o alemão não faz.

# Making a PDF of a stack: none of its images or texts could be made a page.
ocr-book-no-pages = De nada se conseguiu fazer uma página.
