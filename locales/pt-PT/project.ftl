# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Não foi possível ler os projetos

## The view of a document

project-open-failed = Não foi possível abrir o projeto
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Não foi possível abrir o projeto.
project-fetching = A obter o projeto
project-fetching-on-the-way = Vem a caminho, do servidor.
project-not-saved = Não guardado
project-redo = Refazer
project-view-this = Vista deste mapa
project-diagram = Diagrama
project-text = Texto
project-one-at-a-time = Um de cada vez
project-side-by-side = Dois lado a lado
project-close-side = Fechar este lado
project-references = Referências
project-between-maps = Entre os dois mapas

## When the sharing ends from the other side

project-unshared = O projeto já não está partilhado
project-unshared-this = Este projeto já não está partilhado
project-left-out = Já não está entre os colaboradores
project-unshared-unfetched = Ainda não tinha sido obtido, por isso nada dele está neste computador.
project-unshared-kept = Quem o partilhava tirou-o do servidor. Fica com o projeto como está agora, e pode continuar a trabalhar nele por sua conta.
project-left-out-kept = Fica com o projeto como está agora, e pode continuar a trabalhar nele por sua conta. O que os outros escreverem depois disto não lhe chega.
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
project-copied-to = Copiado para «{ $name }»
project-moved-to = Movido para «{ $name }»

## What is done to elements, in the diagram and in the text

project-write-text = Escrever o seu texto
project-associate = Associar a…
project-leave-out = Deixar fora do documento
project-copy = Copiar
# Pasting what was copied under the element the menu is of.
project-paste-under = Colar sob ele
project-tidy-branch = Arrumar este ramo
project-place-automatically = Colocar automaticamente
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
project-left-out-of-document = Fora do documento

## The panels at the side: the references and the pictures
project-nothing-found = Nada encontrado
project-edit-reference = Alterar a referência…
project-which-references = Que referências
project-search-references = Procurar referências
project-library-empty = A biblioteca está vazia
project-library-empty-hint = Acrescente uma referência, ou importe as que tem.
project-no-references = Ainda não há referências
project-no-references-hint = O que citar enquanto escreve fica listado aqui. Para citar, escolha Citar sobre o texto, ou escreva @.
project-cited-in-heading = Citada em
project-not-cited = Não é citada neste projeto.
project-references-drag = Arraste uma referência para dentro de um texto para a citar aí, ou para cima de um elemento para a citar no fim do seu texto.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } neste projeto não está na biblioteca.
    [many] { $count } neste projeto não estão na biblioteca.
   *[other] { $count } neste projeto não estão na biblioteca.
}
project-open-picture = Abrir…
project-put-into-text = Pôr no texto
project-add-pictures = Acrescentar imagens de ficheiros
project-which-pictures = Que imagens
project-search-pictures = Procurar imagens
project-a-picture = Uma imagem
project-not-on-computer = Não está neste computador
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Ainda nada se diz dela
project-no-pictures = Ainda não há imagens
project-pictures-drag = Arraste uma imagem para dentro de um texto para aí fazer dela uma figura, ou para cima de um elemento para a pôr no fim do seu texto.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } neste projeto não está neste computador.
    [many] { $count } neste projeto não estão neste computador.
   *[other] { $count } neste projeto não estão neste computador.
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
project-link-placeholder = Como se relacionam
project-link-label = Rótulo da associação

## A copy and its original.
copy-title = A cópia e o seu original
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
status-progress = Até onde o mapa chegou

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)

## Stage 3 of the sides, the panes and the bars (agent "bars")

## Export and print from the bar of a side (record 0091)

## Fewer words, stage 2 (agent "chrome")

## A file shown in a side of the window (2026-10-26).
