# Snippets, which was the notebook: what is collected outside all documents, each thing a snippet (record 0101).

## What is said of it, and of what arrives

notebook-title = Fragmentos
# Said where what waits to be taken in could not be made documents.
notebook-unreadable = Não foi possível ler o que chegou
# Said under notebook-unreadable of a text written in the window Quick document, by an earlier version or a later one: no document is made of it, and it is tried again at the next start.
notebook-note-unreadable = Um documento rápido contém algo que esta versão do Glaukopis não sabe ler. Fica guardado, e nada nele é alterado.
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Os fragmentos foram escritos por uma versão posterior do Glaukopis. Atualize o Glaukopis para os abrir.
notebook-redo = Refazer
notebook-name = Nome
notebook-write = Escreva, ou cole o que encontrou
# What came from outside has arrived: from the plugin for Firefox, the window a thing is written in by itself, a cut of the screen, a phone.
notebook-arrived = Acrescentado à Caixa de entrada
notebook-arrived-from = Acrescentado à Caixa de entrada: { $title }
notebook-arrived-many = { $count ->
    [one] Uma coisa acrescentada à Caixa de entrada
    [many] { $count } coisas acrescentadas à Caixa de entrada
   *[other] { $count } coisas acrescentadas à Caixa de entrada
}

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Abrir { $name }
notebook-file-not-here = O ficheiro não está neste dispositivo

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Não foi possível acrescentar alguns ficheiros

# Words selected in a file read in Glaukopis, or a part of a page marked, could not be made a document in the Inbox.
notebook-from-file-not-added = Não foi possível acrescentá-lo à Caixa de entrada

## Sources

# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° E
notebook-source-west = { $degrees }° O

notebook-source-reference = Referência
notebook-source-url = Endereço
notebook-source-page-title = Título
notebook-source-place = Lugar
notebook-source-words = Origem
notebook-source-file-name = Nome
notebook-source-file-changed = Última alteração
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Tirada
notebook-source-file-where = Onde
notebook-source-element-project = Documento
notebook-source-element = Elemento
notebook-source-copied = Copiado

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = De
notebook-about = Sobre
# Of a web page: the day it was read.
notebook-source-read = Lida
# The way a snippet came: one of notebook-way-….
notebook-about-way = Via
# Of a snippet imported from another program: the program.
notebook-about-program = Programa
notebook-about-device = Dispositivo
notebook-about-writer = Recolhido por
# Of a thing shared on a phone: the app it came from.
notebook-about-app = Aplicação
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Janela
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
notebook-about-camera = Câmara
# Of an image: its width and height in pixels.
notebook-about-pixels = Tamanho
# Of a photograph: which way the camera was held.
notebook-about-turned = Rodada
notebook-about-caption = Legenda
notebook-way-written = Escrito aqui
notebook-way-pasted = Colado
notebook-way-file = Um ficheiro
notebook-way-selection = Seleção no Firefox
notebook-way-area = Parte de uma página no Firefox
notebook-way-image = Imagem no Firefox
notebook-way-page = Página no Firefox
notebook-way-window = Documento rápido
notebook-way-shared = Partilhado num telemóvel
notebook-way-camera = Câmara de um telemóvel
notebook-way-screen = Recortado do ecrã
notebook-way-read = Lido num ficheiro
notebook-way-import = Importado

## Folders and tags (the folders are the boxes of the code: record 0159)

## The words read in pictures, and what is made of them

# Words read in the images of snippets, kept for finding.
notebook-read-text = Ler o texto
notebook-reading = { $count ->
    [one] A ler { $name }…
    [many] A ler { $name } ({ $done } de { $count })…
   *[other] A ler { $name } ({ $done } de { $count })…
}
notebook-reading-stop = Parar
notebook-read-done = { $count ->
    [one] O texto da imagem está lido
    [many] O texto de { $count } imagens está lido
   *[other] O texto de { $count } imagens está lido
}
notebook-read-failed = Não foi possível ler o texto de { $name }
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = Converter em texto
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (texto)
notebook-made-text-none = Não se leram palavras nestas imagens
notebook-make-pdf = Fazer um PDF
notebook-making-pdf = { $count ->
    [one] A fazer um PDF de { $name }…
    [many] A fazer um PDF de { $name } ({ $done } de { $count })…
   *[other] A fazer um PDF de { $name } ({ $done } de { $count })…
}
notebook-pdf-made = { $count ->
    [one] Fez-se um PDF de uma página
    [many] Fez-se um PDF de { $count } páginas
   *[other] Fez-se um PDF de { $count } páginas
}
notebook-pdf-without-words = Não tem palavras sob as suas páginas: o Tesseract, que as lê, não está instalado.
notebook-pdf-failed-pages = { $count ->
    [one] Não foi possível ler as palavras de uma página.
    [many] Não foi possível ler as palavras de { $count } páginas.
   *[other] Não foi possível ler as palavras de { $count } páginas.
}
notebook-pdf-failed = Não foi possível fazer um PDF de { $name }

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Remover os metadados
notebook-without-details-nothing = Não há metadados a remover
notebook-without-details-failed = Não foi possível remover os metadados

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are documents (notebook-import-done).
notebook-import-title = Importar notas
notebook-import-folder = Uma pasta…
notebook-import-file = Um ficheiro…
notebook-import-programs = Uma pasta do Obsidian, do Joplin, do Notion, do Bear, do Google Keep ou do OneNote, ou de Markdown e texto; um ficheiro do Evernote (.enex) ou do OneNote (.one), ou um ficheiro Markdown.
notebook-import-choose-folder = Escolher uma pasta de notas
notebook-import-choose-file = Escolher um ficheiro de notas
notebook-import-filter = Notas
notebook-import-kind = { $kind ->
    [obsidian] Notas do Obsidian
    [joplin] Notas do Joplin
    [notion] Notas do Notion
    [bear] Notas do Bear
    [evernote] Notas do Evernote
    [keep] Notas do Google Keep
    [onenote] Notas do OneNote
   *[markdown] Ficheiros de Markdown e de texto
}
notebook-import-count = { $count ->
    [one] Uma nota
    [many] { $count } notas
   *[other] { $count } notas
}
notebook-import-files = { $count ->
    [0] sem imagens nem ficheiros
    [one] uma imagem ou um ficheiro
    [many] { $count } imagens e ficheiros
   *[other] { $count } imagens e ficheiros
}
notebook-import-none = Não se encontraram notas aqui.
notebook-import-to-know = Notas
notebook-import-unread = Não foi possível ler isto como notas.
notebook-import-do = Importar
notebook-import-reading = A ler { $done } de { $count }: { $name }
# While a document is made of each note that was read.
notebook-import-making = A fazer os documentos…
notebook-import-stop = Parar
notebook-import-done = { $count ->
    [one] Um documento importado para { $folder }
    [many] { $count } documentos importados para { $folder }
   *[other] { $count } documentos importados para { $folder }
}
notebook-import-nothing = Não se encontrou nada para importar
notebook-import-problems = { $count ->
    [one] Não foi possível ler uma coisa: { $first }
    [many] Não foi possível ler { $count } coisas: { $first }
   *[other] Não foi possível ler { $count } coisas: { $first }
}

## The files of what was taken in, put among the library's

notebook-pane-picture-not-moved = Não foi possível pôr { $name } entre os ficheiros

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

# The title of the window.
notebook-note-window-title = Documento rápido
notebook-note-window-placeholder = Escreva um documento rápido
notebook-note-window-send = Para a Caixa de entrada
notebook-note-window-add-file = Acrescentar um ficheiro…
# A button in the row of the window: takes away everything written in it, so that it is empty. Undo brings it back.
notebook-note-window-clear = Limpar
notebook-note-window-not-sent = Não foi possível pô-lo na Caixa de entrada
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = Enviado para a Caixa de entrada

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] Posto em Ficheiros
    [many] { $count } ficheiros postos em Ficheiros
   *[other] { $count } ficheiros postos em Ficheiros
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = Não foi possível pôr { $name } em Ficheiros

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Autor
# When the page was published, as the page wrote it.
notebook-about-published = Publicado
# The name of the website.
notebook-about-site = Site
notebook-about-language = Língua
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Endereço das palavras
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Endereço da imagem

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-inbox = Páginas para a Caixa de entrada…
notebook-pages-title = Páginas de «{ $name }» para a Caixa de entrada
# Under the title of the dialog.
notebook-pages-beside = Faz-se um documento, com um elemento para cada página.
notebook-pages-range = Páginas
notebook-pages-counting = A contar as páginas…
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [one] Todas, uma página
    [many] Todas as { $count } páginas
   *[other] Todas as { $count } páginas
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = De
notebook-pages-to = a
notebook-pages-resolution = Resolução (ppp)
# Under the resolution.
notebook-pages-scans = As páginas digitalizadas mantêm a sua imagem original.
notebook-pages-go = Fazer o documento
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = A fazer imagens das páginas de «{ $name }»…
notebook-pages-progress = A fazer imagens das páginas de «{ $name }», página { $done } de { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Página { $number }
# The message when the document is made.
notebook-pages-made = { $count ->
    [one] Fez-se um documento de uma página
    [many] Fez-se um documento de { $count } páginas
   *[other] Fez-se um documento de { $count } páginas
}
notebook-pages-left-out = { $count ->
    [one] Não foi possível desenhar uma página.
    [many] Não foi possível desenhar { $count } páginas.
   *[other] Não foi possível desenhar { $count } páginas.
}
notebook-pages-failed = Não foi possível fazer um documento das páginas de «{ $name }»

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Editar
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = A imagem está editada

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = A imagem está dividida em duas

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = Dividir as páginas…
notebook-split-pages-title = Dividir as páginas de «{ $name }»
notebook-split-pages-title-selected = Dividir as páginas das imagens selecionadas
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = as imagens selecionadas
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = { $split } de { $count } a dividir
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] Uma incerta
    [many] { $count } incertas
   *[other] { $count } incertas
}
notebook-split-pages-not-sure = Não é certo onde está a dobra
notebook-split-pages-alike = O mesmo lugar em todas
notebook-split-pages-order = Ordem das páginas
notebook-split-pages-left-first = A página esquerda primeiro
notebook-split-pages-right-first = A página direita primeiro
notebook-split-pages-cut-away = Aparar
notebook-split-pages-cut-none = Nada
notebook-split-pages-cut-little = Um pouco
notebook-split-pages-cut-more = Mais
notebook-split-pages-go = Dividir
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Dividir esta imagem
notebook-split-pages-large = Mostrar em grande
notebook-split-pages-back = De volta a todas as imagens
notebook-split-pages-previous = A imagem anterior
notebook-split-pages-next = A imagem seguinte
notebook-split-pages-images = As imagens
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = A procurar as dobras em «{ $name }», imagem { $done } de { $count }
notebook-split-working = A dividir as páginas de «{ $name }», imagem { $done } de { $count }
notebook-split-failed = Não foi possível dividir as páginas de «{ $name }»
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (páginas)
notebook-split-pages-stack = Páginas
notebook-split-left-whole = { $count ->
    [one] Não foi possível dividir uma imagem, que lá está inteira.
    [many] Não foi possível dividir { $count } imagens, que lá estão inteiras.
   *[other] Não foi possível dividir { $count } imagens, que lá estão inteiras.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Endireitar cada página

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = A editar as imagens de «{ $name }», imagem { $done } de { $count }
notebook-edit-all-failed = Não foi possível editar as imagens de «{ $name }»
notebook-edit-all-done = { $count ->
    [one] Uma imagem está editada
    [many] { $count } imagens estão editadas
   *[other] { $count } imagens estão editadas
}
notebook-edit-all-left = { $count ->
    [one] Não foi possível editar uma imagem, que está como estava.
    [many] Não foi possível editar { $count } imagens, que estão como estavam.
   *[other] Não foi possível editar { $count } imagens, que estão como estavam.
}

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = Os Fragmentos passam a ser a Caixa de entrada
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [one] O que vem de fora é agora um documento, na pasta Caixa de entrada. Da única coisa que está em Fragmentos faz-se lá um documento.
    [many] O que vem de fora é agora um documento, na pasta Caixa de entrada. Dos { $count } fragmentos e pilhas que estão em Fragmentos fazem-se lá documentos: de um fragmento um documento, de uma pilha um documento com os seus fragmentos como elementos.
   *[other] O que vem de fora é agora um documento, na pasta Caixa de entrada. Dos { $count } fragmentos e pilhas que estão em Fragmentos fazem-se lá documentos: de um fragmento um documento, de uma pilha um documento com os seus fragmentos como elementos.
}
notebook-converting-not-kept = As suas etiquetas, os textos iniciais, as associações entre fragmentos e o lugar onde estavam na superfície não se mantêm. Mantêm-se todos os textos, imagens e origens.
notebook-converting-looking = A ler os Fragmentos
notebook-converting-waiting = À espera dos seus outros computadores, para que nada se converta duas vezes
notebook-converting-go-on = Converter sem esperar
notebook-converting-going = A converter os Fragmentos: { $done } de { $count }
# Said after the converting, over a list of the names of the snippets and stacks that could not be made documents.
notebook-converting-failed-title = { $count ->
    [one] Não foi possível converter uma coisa dos Fragmentos
    [many] Não foi possível converter { $count } coisas dos Fragmentos
   *[other] Não foi possível converter { $count } coisas dos Fragmentos
}
notebook-converting-failed-message = Os Fragmentos ficam neste computador como estavam.
