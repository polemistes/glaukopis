# A file of the library shown in a side of the window: its pages, its bar, and what can go wrong.

viewer-file = Ficheiro
# The page in view, of how many: "Page 3 of 271".
viewer-page-of = Página { $page } de { $count }
# The number the page has in print, where it differs from its count: shown after the count, small.
viewer-printed = ({ $label })
viewer-go-to-page = Ir para a página
viewer-fit-width = Ajustar à largura
viewer-zoom-percent = { $percent } %
viewer-not-drawn = Não foi possível desenhar esta página: { $why }
viewer-not-found = O ficheiro já não está entre os seus ficheiros.
viewer-locked = O ficheiro pede uma palavra-passe, e não pode ser mostrado.
viewer-not-shown = Este tipo de ficheiro não pode ser mostrado aqui: abra-o noutro programa.
viewer-loading = A abrir o ficheiro…
# The zoom of an image, fitted: all of it seen, however small that makes it.
viewer-fit-image = Ajustar à vista
# The field in which a zoom is written, in percent.
viewer-zoom-field = Zoom, em percentagem
viewer-zoom-choose = Escolher um zoom
viewer-files-menu = Ficheiros
viewer-files-search = Procurar um ficheiro
viewer-tree-empty = Ainda nada aqui

# A simple image editor (docs/plans/a-simple-image-editor.md): the button in the bar, the row under it, and what it says.
viewer-edit = Editar
viewer-edit-turn-left = Rodar para a esquerda
viewer-edit-turn-right = Rodar para a direita
viewer-edit-flip-sideways = Inverter na horizontal
viewer-edit-flip-over = Inverter na vertical
viewer-edit-crop = Recortar
viewer-edit-brightness = Brilho
viewer-edit-contrast = Contraste
viewer-edit-saturation = Saturação
# How much of a colour the image has, 100 being as it is.
viewer-edit-percent = { $percent } %
# Puts one slider back at 100 %.
viewer-edit-as-it-was = Repor
viewer-edit-start-again = Começar de novo
viewer-edit-keep = Guardar como novo ficheiro
# Where the image edited is the picture of an element, which the edited image takes the place of.
viewer-edit-keep-in-place = Guardar
# The size the crop cuts to, of the size of the whole: "Cut to 800 × 600 of 1600 × 1200".
viewer-edit-cut-to = Recortar para { $width } × { $height } de { $fullWidth } × { $fullHeight }
viewer-edit-leave-title = Sair sem guardar?
viewer-edit-leave = Sair
viewer-edit-kept = Guardada como { $name }
viewer-edit-not-kept = Não foi possível guardar a imagem editada
viewer-edit-not-opened = Não foi possível abrir a imagem para a editar
viewer-edit-too-large-title = Demasiado grande para ser editada
viewer-edit-too-large-message = A imagem tem mais de { $most } MB, o máximo que uma imagem pode ter. Pode fazer-se uma cópia mais pequena, e editar essa.
viewer-edit-make-smaller = Fazer uma cópia mais pequena

# Sources in tabs, bookmarks in a file (docs/plans/sources-in-tabs-bookmarks-and-the-scrolling-of-pages.md).
viewer-tabs = Separadores
viewer-tab-add = Acrescentar um ficheiro…
viewer-tab-add-title = Acrescentar ficheiros aos separadores
viewer-tab-menu = O menu do separador
viewer-tab-close = Fechar o separador
viewer-tab-close-others = Fechar os outros separadores
viewer-tab-again = Abrir de novo num novo separador
viewer-tab-in-library = Mostrar em Ficheiros
viewer-tab-gone = Já não está entre os seus ficheiros
viewer-tabs-none = Ainda não há ficheiros aqui
# The tooltip of the document's name in the cell of a file side.
viewer-sources-of = Os separadores de { $name }
viewer-places = Marcadores e índice
viewer-bookmark-here = Acrescentar um marcador
viewer-bookmarks = Marcadores
viewer-bookmarks-none = Ainda não há marcadores
# The default name of a bookmark, and the small page said beside one.
viewer-bookmark-page = Página { $label }
viewer-bookmark-name = O nome do marcador
viewer-bookmark-rename = Mudar o nome
viewer-bookmark-remove = Remover
viewer-bookmark-not-kept = Não foi possível guardar os marcadores
viewer-contents = Índice
viewer-contents-none = Sem índice

# The tabs opened, files by their references, a file read in the library (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
viewer-back = Voltar

# Printing (docs/plans/printing.md, record 0075).
# The button in the bar of a file, and in the dialog of its pages, that prints.
viewer-print = Imprimir…
# The dialog that asks which pages of a PDF to print, before they are drawn.
viewer-print-pages = Páginas a imprimir
viewer-print-all = { $count ->
    [one] A única página
    [many] Todas as { $count } páginas
   *[other] Todas as { $count } páginas
}
# "From [3] to [10]": the words around two fields of page numbers.
viewer-print-from = De
viewer-print-to = a
# Told while the pages are drawn for printing, before the system's dialog opens.
viewer-print-drawing = { $count ->
    [one] A desenhar uma página para impressão…
    [many] A desenhar { $count } páginas para impressão…
   *[other] A desenhar { $count } páginas para impressão…
}
viewer-print-stop = Parar
viewer-print-failed = Não foi possível desenhar as páginas para impressão

# The button in the bar: words selected are a new document in the Inbox; with none, a part of the page is marked with the pointer.
viewer-to-notebook = Para a Caixa de entrada
# The pages while a part of one is being marked.
viewer-mark-part = Marcar uma parte da página
# The menu at the button, where the file belongs to more than one reference.
viewer-to-notebook-which = Que referência?

# An image split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
viewer-edit-split = Dividir
viewer-edit-split-line = Linha de divisão
viewer-edit-split-order = Ordem das páginas
viewer-edit-split-left-first = A página esquerda primeiro
viewer-edit-split-right-first = A página direita primeiro
viewer-edit-cut-away = Aparar
viewer-edit-cut-none = Nada
viewer-edit-cut-little = Um pouco
viewer-edit-cut-more = Mais
viewer-edit-keep-split = Guardar como dois ficheiros
# Where the image split is the picture of an element, which the two take the place of, each an element.
viewer-edit-keep-split-in-place = Guardar como duas imagens
viewer-edit-split-kept = A imagem está dividida em dois ficheiros

# Straightening a crooked scan (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
viewer-edit-straighten = Endireitar
viewer-edit-angle = { $degrees }°
viewer-edit-straighten-find = Encontrar
viewer-edit-no-lines = Não se encontraram linhas de texto

# One edit kept for all the pictures that stand under one element (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8): said where the element is not named (pictures-keep-all-under names it).
viewer-edit-keep-all = Guardar para todas
