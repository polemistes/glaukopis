# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Não foi possível ler os documentos

## The view of a document

project-open-failed = Não foi possível abrir o documento
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Não foi possível abrir o documento.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Este documento foi escrito por uma versão posterior do Glaukopis. Atualize o Glaukopis para o abrir.
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = Este documento está como uma versão anterior do Glaukopis o escreveu, e não foi convertido, por isso não pode ser aberto. Nada nele foi alterado.
# The same on a phone, which converts nothing.
project-earlier-phone = Este documento foi escrito por uma versão anterior do Glaukopis. Abra-o primeiro num computador.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Documentos de uma versão anterior
project-shaping-message = { $count ->
    [one] Um documento foi feito por uma versão anterior do Glaukopis. É agora convertido para esta versão, e guardado como estava entre as suas versões anteriores.
    [many] { $count } documentos foram feitos por uma versão anterior do Glaukopis. São agora convertidos para esta versão, e cada um é guardado como estava entre as suas versões anteriores.
   *[other] { $count } documentos foram feitos por uma versão anterior do Glaukopis. São agora convertidos para esta versão, e cada um é guardado como estava entre as suas versões anteriores.
}
project-shaping-convert = Converter
project-shaping-quit = Sair
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = A percorrer os documentos
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = A converter os documentos: { $done } de { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = À espera dos seus outros computadores, para que nada do que enviaram fique de fora
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
    [one] Não foi possível converter um documento
    [many] Não foi possível converter { $count } documentos
   *[other] Não foi possível converter { $count } documentos
}
project-shaping-failed-message = { $count ->
    [one] Fica guardado como estava, e tenta-se de novo quando for aberto.
    [many] Ficam guardados como estavam, e tenta-se de novo com cada um quando for aberto.
   *[other] Ficam guardados como estavam, e tenta-se de novo com cada um quando for aberto.
}
project-shaping-go-on = Continuar
project-fetching = A obter o documento
project-fetching-on-the-way = Vem a caminho, do servidor.
project-not-saved = Não guardado
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = Não foi possível guardar as últimas alterações em «{ $name }». Fica aberto até que se guardem.
project-redo = Refazer
project-view-this = Vista deste documento
project-diagram = Diagrama
project-text = Texto
project-one-at-a-time = Um de cada vez
project-side-by-side = Vista dividida
# The menu of the Split view button: what the second side shows.
project-beside-this = Este elemento, em diagrama e em texto
project-beside-element = Outro elemento…
project-beside-project = Outro documento…
project-beside-element-title = Ao lado: escolher um elemento
project-beside-show = Mostrar ao lado
project-beside-title = Ao lado: escolher um documento
project-close-side = Fechar a vista
project-references = Referências
project-pictures = Imagens
project-side-tabs = O que o painel do documento mostra
project-between-maps = Entre os dois lados
project-between-pictures = Entre os lados e as imagens
project-between-references = Entre os lados e o painel do documento

## When the sharing ends from the other side

project-unshared = O documento já não está partilhado
project-unshared-this = Este documento já não está partilhado
project-left-out = Já não está entre os colaboradores
project-unshared-unfetched = Ainda não tinha sido obtido, por isso nada dele está neste computador.
project-unshared-not-removed = O documento não tinha sido obtido, e não foi possível tirá-lo da lista de documentos
project-unshared-kept = Quem o partilhava tirou-o do servidor. Fica com o documento como está agora, e pode continuar a trabalhar nele por sua conta.
project-left-out-kept = Fica com o documento como está agora, e pode continuar a trabalhar nele por sua conta. O que os outros escreverem depois disto não lhe chega.
project-understood = Entendido

## Files dropped on the document

project-drop-picture = Largue uma imagem sobre o elemento a que pertence
project-cited-in = { $count ->
    [one] A referência é citada em «{ $name }»
    [many] { $count } referências são citadas em «{ $name }»
   *[other] { $count } referências são citadas em «{ $name }»
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] A referência é citada no elemento
    [many] { $count } referências são citadas no elemento
   *[other] { $count } referências são citadas no elemento
}

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Sem título
project-where = Onde está
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Subir a «{ $name }» · Alt+Shift+seta para cima
# Up to the element over the one in view: the arrow before the path over a side, the item in the menu of the element in view, and the small round button by it in the diagram.
project-leave-map = Subir a «{ $name }»
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }, partilhado por si
project-badge-joined = { $name }, a que se juntou
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = Copiar para «{ $name }»
project-move-to-project = Mover para «{ $name }»
project-document-into = Um ficheiro para dentro dele…
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = De onde veio…
project-from-title = De onde veio «{ $name }»
project-copied-to = Copiado para «{ $name }»
project-moved-to = Movido para «{ $name }»
project-other-projects = Outros documentos
project-send-failed = Não foi possível escrever em «{ $project }». Aqui nada foi alterado.
project-send-no-element = O elemento já não está nesse documento.

## What is done to elements, in the diagram and in the text

project-write-text = Escrever o seu texto
project-associate = Associar a…
project-leave-out = Não se imprime
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = Só em molduras
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Nome como título
project-printed-usual = Como diz o documento
project-printed-yes = Mostrado
project-printed-no = Não mostrado
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Compor como
# Of the top of a project: a part is put in under it.
project-insert-part = Parte
project-set-as-stands = Como está
project-set-as-levels = Níveis
project-set-as-others = Outras partes
project-set-as-more = Mais…
project-set-as-own = Uma parte própria…
project-set-as-own-title = Uma parte própria
project-set-as-own-called = Nome
project-set-as-own-create = Criar
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Número
project-number-usual = Como o documento o tem
project-number-yes = Com número
project-number-no = Sem número
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Copiar para
project-cut = Cortar
project-join = Juntar
project-joined = { $count } elementos juntos num só
project-cut-not-removed = O que foi cortado foi colado, mas não foi possível tirá-lo do documento de onde veio
project-copy = Copiar
# Pasting what was copied under the element the menu is of.
project-paste-under = Colar sob ele
project-move-to = Mover para
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Escolher onde…
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [one] Copiar «{ $name }» para
    [many] Copiar { $count } elementos para
   *[other] Copiar { $count } elementos para
}
project-pick-move-title = { $count ->
    [one] Mover «{ $name }» para
    [many] Mover { $count } elementos para
   *[other] Mover { $count } elementos para
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Copiar para aqui
project-pick-move = Mover para aqui
project-pick-find = Procurar um elemento pelo nome
project-pick-none = Nenhum elemento tem esse nome
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = Um elemento não pode ir para dentro de si mesmo, nem do que está sob ele
project-tidy-branch = Arrumar este ramo
project-place-automatically = Colocar automaticamente
project-itself-stays = O próprio documento fica
project-itself-stays-detail = Elimine o documento a partir da lista.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] «{ $name }» foi eliminado
    [one] «{ $name }» foi eliminado, com { $under } elemento sob ele
    [many] «{ $name }» foi eliminado, com { $under } elementos sob ele
   *[other] «{ $name }» foi eliminado, com { $under } elementos sob ele
}
project-deleted-many = { $count ->
    [one] { $count } elemento eliminado
    [many] { $count } elementos eliminados
   *[other] { $count } elementos eliminados
}

project-delete-busy-title = Alguém está a escrever aqui
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] está
    [many] estão
   *[other] estão
} a trabalhar no que seria eliminado. O que aí se escreve agora perder-se-ia com ele, e não poderia ser trazido de volta.
project-delete-busy-confirm = Eliminar mesmo assim

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Elemento
project-name-placeholder = Nome
project-write-here = Escreva aqui. Escreva @ para citar.
project-words = { $count ->
    [one] { $count } palavra
    [many] { $count } palavras
   *[other] { $count } palavras
}
project-read-on = Duplo clique para continuar a ler
project-left-out-of-document = Não impresso

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Citadas
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Usadas
# The second choice of both lists.
project-all = Todas
project-nothing-found = Nada encontrado
project-edit-reference = Alterar a referência…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Acrescentar referências
project-which-references = Que referências
project-search-references = Procurar referências
project-library-empty = Ainda não há referências
project-library-empty-hint = Acrescente uma referência, ou importe as que tem.
project-no-references = Ainda não há referências
project-no-references-hint = O que citar enquanto escreve fica listado aqui. Para citar, escolha Citar sobre o texto, ou escreva @.
project-cited-in-heading = Citada em
project-not-cited = Não é citada neste documento.
project-references-drag = Arraste uma referência para dentro de um texto para a citar aí, ou para cima de um elemento para a citar no fim do seu texto.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } neste documento não está entre as suas referências.
    [many] { $count } neste documento não estão entre as suas referências.
   *[other] { $count } neste documento não estão entre as suas referências.
}
project-open-picture = Abrir…
project-put-into-text = Pôr no texto
project-add-pictures = Acrescentar imagens de ficheiros
project-which-pictures = Que imagens
project-search-pictures = Procurar imagens
project-a-picture = Uma imagem
project-not-on-computer = Não está neste computador
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Sem descrição
project-no-pictures = Ainda não há imagens
project-no-pictures-hint = Aqui se enumeram as imagens dos textos do documento. Todas as imagens dos seus ficheiros estão em Todas.
project-pictures-drag = Arraste uma imagem para dentro de um texto para aí a pôr, ou para cima de um elemento para a pôr no fim do seu texto.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } neste documento não está neste computador.
    [many] { $count } neste documento não estão neste computador.
   *[other] { $count } neste documento não estão neste computador.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } elemento
    [many] { $count } elementos
   *[other] { $count } elementos
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } está aqui
project-link-placeholder = Palavras
project-link-label = Palavras da associação
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Seta
project-link-arrow-none = Nenhuma
# An arrow that points at the element named.
project-link-arrow-to = Para «{ $name }»
project-link-arrow-both = Nos dois sentidos
project-link-colour = Cor
project-link-colour-none = Nenhuma

## A copy and its original.
copy-title = A cópia e o seu original
copy-from = Copiado de «{ $name }»
copy-original-changed = O original mudou desde que foi copiado, ou desde que isso se viu pela última vez.
copy-original-same = O original está como estava quando foi copiado.
copy-original-unknown = Não se sabe se o original mudou desde que foi copiado: a cópia foi feita antes de isso se guardar.
copy-original-gone = O original já lá não está.
copy-how-shown = Abaixo, rasurado, está o que só o original tem, e marcado, o que só esta cópia tem.
copy-alike = Os nomes e os textos são iguais. Podem diferir no que não são palavras: citações, imagens, marcas.
copy-only-original = Só no original
copy-only-copy = Só nesta cópia
copy-go = Ir ao original
copy-seen = Manter esta cópia como está
copy-take = Tomar o nome e o texto do original
copy-changed-mark = O original mudou desde que isto foi copiado
copy-compare = Comparar com o original…
copy-copied-from = Copiado de «{ $name }»
copy-copied-from-changed = Copiado de «{ $name }», que mudou entretanto

## How far the writing of an element has come, as its writer says.
status = Estado
status-idea = Ideia
status-draft = Rascunho
status-done = Concluído
status-none = Sem estado
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count ->
    [one] { $count } palavra
    [many] { $count } palavras
   *[other] { $count } palavras
}
status-count-idea = { $count ->
    [one] { $count } ideia
    [many] { $count } ideias
   *[other] { $count } ideias
}
status-count-draft = { $count ->
    [one] { $count } rascunho
    [many] { $count } rascunhos
   *[other] { $count } rascunhos
}
status-count-done = { $count } concluídos
# The words of the drafts and of what is done, in a document.
status-words-written = { $count ->
    [one] { $count } palavra escrita
    [many] { $count } palavras escritas
   *[other] { $count } palavras escritas
}
status-progress = Progresso

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Mais do caminho
project-switch-sides = Trocar os lados

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Documento
project-badge-offline = não é possível chegar ao servidor
project-badge-refused = o servidor não aceita as últimas alterações

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Imprimir…
project-bar-export = Exportar…
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Imprimir como caderno…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = A compor as páginas…

## Fewer words, stage 2 (agent "chrome")

project-add-child = Acrescentar um subelemento
project-add-sibling = Acrescentar um elemento irmão
project-delete-promote = Eliminar e subir os subelementos
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Eliminar, manter o texto
project-delete-keep-all = Eliminar, manter o texto e os subelementos
project-delete-with = Eliminar com os subelementos

## A file shown in a side of the window (2026-10-26).

project-show-file = Mostrar o ficheiro
# Where a work has several files: one item for each, by its name.
project-show-file-named = Mostrar «{ $name }»
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = O documento do outro lado

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Não há imagens entre os seus ficheiros
project-library-no-images-hint = Acrescente imagens de ficheiros, ou largue-as sobre um texto.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Os separadores do documento
project-beside-surface = Um mural

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Composto a partir daqui
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = Novos textos aqui
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Composto a partir daqui
