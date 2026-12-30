# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = Ficheiros
files-all = Todos os ficheiros
files-file = Ficheiro
files-unread = Não foi possível ler os ficheiros
files-count = { $count ->
    [one] { $count } ficheiro
    [many] { $count } ficheiros
   *[other] { $count } ficheiros
}
files-shown-of = { $shown } de { $count ->
    [one] { $count } ficheiro
    [many] { $count } ficheiros
   *[other] { $count } ficheiros
}
files-selected-of = { $selected } de { $count } selecionados
files-selected = { $count ->
    [one] { $count } ficheiro selecionado
    [many] { $count } ficheiros selecionados
   *[other] { $count } ficheiros selecionados
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = Tipo de ficheiro
files-kind-pdf = PDF
files-kind-picture = Imagem
files-kind-document = Ficheiro de texto
files-kind-font = Fonte
files-kind-other = Outro ficheiro

## Taking in.

files-add = Acrescentar ficheiros…
files-add-title = Acrescentar ficheiros
files-add-folder = Acrescentar uma pasta…
files-add-folder-title = Acrescentar uma pasta
files-more = Mais maneiras de acrescentar
files-taking-in = { $count ->
    [one] A acrescentar um ficheiro…
    [many] A acrescentar { $count } ficheiros e pastas…
   *[other] A acrescentar { $count } ficheiros e pastas…
}
files-taking-in-progress = A acrescentar { $done } de { $count }: { $name }
files-taken-in = { $count ->
    [one] Um ficheiro acrescentado
    [many] { $count } ficheiros acrescentados
   *[other] { $count } ficheiros acrescentados
}
files-same = { $count ->
    [one] { $count } já lá estava
    [many] { $count } já lá estavam
   *[other] { $count } já lá estavam
}
files-folders-made = { $count ->
    [one] uma pasta feita
    [many] { $count } pastas feitas
   *[other] { $count } pastas feitas
}
files-problems = { $count ->
    [one] não foi possível ler um
    [many] não foi possível ler { $count }
   *[other] não foi possível ler { $count }
}
files-taken-none = Nada foi acrescentado
files-take-in-failed = Não foi possível acrescentar os ficheiros

## Empty, searched and filtered.

files-empty = Ainda não há ficheiros
files-empty-text = Acrescente ficheiros ou uma pasta, ou largue-os aqui. Guardam-se ficheiros de todos os tipos, e uma pasta mantém as pastas que contém.
files-folder-empty = Nada nesta pasta
files-folder-empty-text = Largue ficheiros aqui, ou arraste-os de outra pasta para aqui.
files-search = Procurar nos ficheiros
files-search-in = Procurar em { $name }
files-search-clear = Limpar a procura
files-nothing-found = Nada encontrado
files-nothing-found-text = Nenhum ficheiro tem essas palavras no nome, nem na sua referência.
files-nothing-passes = Nenhum ficheiro daqui passa nos filtros.
files-filters = Filtrar
files-filters-on = { $count ->
    [one] Filtrar: um filtro ativo
    [many] Filtrar: { $count } filtros ativos
   *[other] Filtrar: { $count } filtros ativos
}
files-filter-kind = Tipo
files-filter-all = Todos os tipos
files-filter-pdf = PDF
files-filter-picture = Imagens
files-filter-document = Ficheiros de texto
files-filter-font = Fontes
files-filter-other = Outros ficheiros
files-filter-unassigned = Só os sem referência
files-filter-search-all = Procurar em todas as pastas
# A row of a type over the folders, with no file of it.
files-type-empty = Não há ficheiros deste tipo
files-filter-clear = Limpar os filtros
files-sort = Ordenar
files-sort-name = Por nome
files-sort-reference = Por referência
files-sort-added = Por data de adição
files-sort-size = Por tamanho
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = De A a Z
files-sort-z-a = De Z a A
files-sort-newest = Mais recentes primeiro
files-sort-oldest = Mais antigos primeiro
files-sort-largest = Maiores primeiro
files-sort-smallest = Menores primeiro
files-sort-pdfs-first = Os PDF primeiro
files-sort-others-first = Os outros ficheiros primeiro

## The list.

files-no-reference = Sem referência
files-missing = em falta
files-reveal = Mostrar no gestor de ficheiros
files-move = Mover…
files-move-to = Mover para
files-move-failed = Não foi possível mover o ficheiro
files-at-top = Nível de cima

## Folders.

files-folders = Pastas
files-folders-hint = As pastas mantêm os ficheiros em ordem: um lugar para cada ficheiro. Uma pasta que se acrescenta mantém as pastas que contém.
files-folder-new = Nova pasta
files-folder-new-in = Nova pasta em { $name }
files-folder-new-inside = Nova pasta dentro
files-folder-name = Nome da pasta
files-folder-name-failed = Não foi possível dar nome à pasta
files-folder-move-to = Mover para
files-folder-to-top = Para o topo
files-folder-move-failed = Não foi possível mover a pasta
files-folder-expand = Abrir
files-folder-collapse = Fechar
files-folder-delete = Eliminar a pasta
files-folder-delete-title = Eliminar a pasta «{ $name }»?
files-folder-delete-empty = A pasta está vazia.
files-folder-delete-subfolders = { $count ->
    [one] A pasta contém uma subpasta. O que fazer com ela?
    [many] A pasta contém { $count } subpastas. O que fazer com elas?
   *[other] A pasta contém { $count } subpastas. O que fazer com elas?
}
files-folder-move-up = Subir um nível
files-folder-delete-all-under = Eliminar todas as pastas sob esta
files-folder-delete-files = { $count ->
    [one] A pasta contém um ficheiro. O que fazer com ele?
    [many] A pasta contém { $count } ficheiros. O que fazer com eles?
   *[other] A pasta contém { $count } ficheiros. O que fazer com eles?
}
files-folder-delete-files-under = { $count ->
    [one] A pasta e as pastas sob ela contêm um ficheiro. O que fazer com ele?
    [many] A pasta e as pastas sob ela contêm { $count } ficheiros. O que fazer com eles?
   *[other] A pasta e as pastas sob ela contêm { $count } ficheiros. O que fazer com eles?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [one] Um deles pertence a uma referência, que o perderia.
    [many] { $count } deles pertencem a referências, que os perderiam.
   *[other] { $count } deles pertencem a referências, que os perderiam.
}
files-folder-files-to-parent = Pôr na pasta de cima
files-folder-files-delete = Eliminar
files-folder-delete-failed = Não foi possível eliminar a pasta

## The pane of a file.

files-name = Nome
files-references = Referências
files-unassigned = Sem referência: o ficheiro não pertence a nenhuma.
files-assign = Atribuir a uma referência…
files-assign-title = Atribuir «{ $name }» a uma referência
files-assign-failed = Não foi possível atribuir o ficheiro
files-unassign = Tirar de «{ $name }»
files-unassign-failed = Não foi possível tirar o ficheiro da referência
files-about = Dados do ficheiro
files-size = Tamanho do ficheiro
files-pages = Páginas
# $text is one of the three below.
files-pdf-pages = { $count ->
    [one] { $count } página · { $text }
    [many] { $count } páginas · { $text }
   *[other] { $count } páginas · { $text }
}
files-pdf-has-text = tem texto
files-pdf-no-text = sem texto
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = não foi possível lê-lo: { $reason }
files-pdf-some-text = { $count ->
    [one] uma página sem texto
    [many] { $count } páginas sem texto
   *[other] { $count } páginas sem texto
}
files-added = Acrescentado
files-origin = Veio de
files-searchable = Tornar pesquisável…
files-read-into = Importar o seu texto…
files-read-text = Ler o texto…
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Copiar sem metadados
files-without-details-done = Guardado como { $name }
files-without-details-nothing = Não há metadados a remover
files-without-details-failed = Não foi possível remover os metadados
files-bring-in = Trazer como elementos…
files-rename-failed = Não foi possível mudar o nome do ficheiro

## Removing.

files-remove = Remover
files-remove-title = Remover «{ $name }»?
files-remove-message = O ficheiro é eliminado.
files-remove-message-assigned = { $count ->
    [one] O ficheiro pertence a { $names }, que o perde. É eliminado.
    [many] O ficheiro pertence a { $count } referências, { $names }, que o perdem. É eliminado.
   *[other] O ficheiro pertence a { $count } referências, { $names }, que o perdem. É eliminado.
}
files-remove-many-title = Remover { $count } ficheiros?
files-remove-many-message = Os ficheiros são eliminados.
files-remove-many-assigned = { $count ->
    [one] Um deles pertence a uma referência, que o perde. São eliminados.
    [many] { $count } deles pertencem a referências, que os perdem. São eliminados.
   *[other] { $count } deles pertencem a referências, que os perdem. São eliminados.
}
files-remove-failed = Não foi possível remover o ficheiro
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] Com isso, uma pasta fica vazia.
    [many] Com isso, { $count } pastas ficam vazias.
   *[other] Com isso, { $count } pastas ficam vazias.
}
files-remove-with-folders = Remover, com as pastas vazias
files-remove-keep-folders = Remover, manter as pastas
files-removing = A remover { $count } ficheiros…
files-removed = { $count ->
    [0] Nenhum ficheiro removido
    [one] Um ficheiro removido
    [many] { $count } ficheiros removidos
   *[other] { $count } ficheiros removidos
}
files-removed-folders = { $count ->
    [one] uma pasta vazia com eles
    [many] { $count } pastas vazias com eles
   *[other] { $count } pastas vazias com eles
}
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = Eliminar com os ficheiros

## Choosing a reference.

files-choose-reference = Escolher uma referência
files-choose-search = Procurar por autor, título ou ano
files-choose-references = Referências
files-choose-none = Nenhuma referência tem essas palavras.
files-choose-empty = Ainda não tem referências.
files-choose-more = … e mais { $count }: procure para as encontrar
files-choose-files = Ficheiros
files-choose-files-search = Procurar pelo nome, ou pela obra a que um ficheiro pertence
files-choose-files-none = Nenhum ficheiro corresponde
files-choose-add = { $count ->
    [0] Acrescentar ficheiros
    [one] Acrescentar um ficheiro
    [many] Acrescentar { $count } ficheiros
   *[other] Acrescentar { $count } ficheiros
}
files-added-to = { $count ->
    [one] Um ficheiro acrescentado a «{ $title }»
    [many] { $count } ficheiros acrescentados a «{ $title }»
   *[other] { $count } ficheiros acrescentados a «{ $title }»
}
files-choose-new = Nova referência…
files-choose = Escolher

## Nothing selected.

files-none-selected = Nenhum ficheiro selecionado
files-none-selected-text = Selecione um ficheiro para ver os seus dados.
# $name is the folder in view, or “All files”.
files-tally = { $name }: { $count ->
    [one] um ficheiro
    [many] { $count } ficheiros
   *[other] { $count } ficheiros
}, { $unassigned } sem referência

## The going-through: files given to their references.

files-go-through-head = Atribuir ficheiros a referências…
files-go-through-chosen = { $count ->
    [one] Percorrê-lo…
    [many] Percorrer estes { $count }…
   *[other] Percorrer estes { $count }…
}
files-go-through-nothing = Todos os ficheiros daqui pertencem a uma referência
files-folder-go-through = Percorrer os ficheiros sem referência…
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] Um ficheiro daqui não pertence a nenhuma referência.
    [many] { $count } ficheiros daqui não pertencem a nenhuma referência.
   *[other] { $count } ficheiros daqui não pertencem a nenhuma referência.
}
files-unassigned-go = Percorrê-los…
files-unassigned-hide = Esconder isto
files-going-title = Atribuir ficheiros a referências
files-going-subtitle = { $count ->
    [one] Um ficheiro
    [many] { $count } ficheiros
   *[other] { $count } ficheiros
}
files-going-finding = { $count ->
    [one] A descobrir o que é o ficheiro…
    [many] A descobrir o que são os { $count } ficheiros…
   *[other] A descobrir o que são os { $count } ficheiros…
}
files-going-progress = { $done } de { $count }: { $name }
files-going-finding-hint = Em cada ficheiro procura-se um identificador e um título, lê-se o seu nome, e a sua primeira página é comparada com as suas referências. O que se descobre fica guardado enquanto a aplicação está aberta.
files-going-stop = Parar
files-going-failed = Não foi possível descobrir o que são os ficheiros
files-going-all-certain = { $count ->
    [one] O único encontrado com certeza:
    [many] Todos os { $count } encontrados com certeza:
   *[other] Todos os { $count } encontrados com certeza:
}
files-going-all-probable = { $count ->
    [one] O único encontrado como provável:
    [many] Todos os { $count } encontrados como prováveis:
   *[other] Todos os { $count } encontrados como prováveis:
}
files-going-all-new = { $count ->
    [one] O único novo, dos serviços:
    [many] Todos os { $count } novos, dos serviços:
   *[other] Todos os { $count } novos, dos serviços:
}
files-going-all-nothing = { $count ->
    [one] O único sem nada encontrado:
    [many] Os { $count } sem nada encontrado:
   *[other] Os { $count } sem nada encontrado:
}
files-going-this-new = Nova referência
files-going-show-all = Mostrar todos os { $count }
files-going-what = Referência para { $name }
files-going-this = Esta
files-going-other = Outra…
files-going-new = Nova referência…
files-going-later = Mais tarde
files-going-certain = certa
files-going-probable = provável
files-going-which = Referência proposta
# $origin is where the description comes from: a service, or the file.
files-going-lookup = Uma nova referência · de { $origin }
files-going-nothing = Nada encontrado
files-going-chosen = Escolhida
files-going-made-here = Feita aqui
files-going-none = Não foi possível percorrer nenhum dos ficheiros.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] Um ficheiro não foi visto. Fica como está, para outra altura.
    [many] { $count } ficheiros não foram vistos. Ficam como estão, para outra altura.
   *[other] { $count } ficheiros não foram vistos. Ficam como estão, para outra altura.
}
files-going-counts = { $assign } a atribuir, { $later } mais tarde
files-going-done = { $count ->
    [0] Nada a atribuir
    [one] Atribuir um ficheiro à sua referência
    [many] Atribuir { $count } ficheiros às suas referências
   *[other] Atribuir { $count } ficheiros às suas referências
}
files-going-applying = A atribuir os ficheiros às suas referências…
files-going-source = Os ficheiros
files-going-assigned = { $count ->
    [0] Nenhum ficheiro atribuído
    [one] Um ficheiro atribuído
    [many] { $count } ficheiros atribuídos
   *[other] { $count } ficheiros atribuídos
}
files-going-made = { $count ->
    [one] uma nova referência
    [many] { $count } novas referências
   *[other] { $count } novas referências
}
files-going-later-count = { $count ->
    [one] { $count } deixado para mais tarde
    [many] { $count } deixados para mais tarde
   *[other] { $count } deixados para mais tarde
}
files-going-undo = Anular
files-going-undone = { $count ->
    [0] Nenhuma atribuição anulada
    [one] Anulou-se a atribuição de um ficheiro
    [many] Anulou-se a atribuição de { $count } ficheiros
   *[other] Anulou-se a atribuição de { $count } ficheiros
}
files-going-undone-made = { $count ->
    [one] uma nova referência removida
    [many] { $count } novas referências removidas
   *[other] { $count } novas referências removidas
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [one] Anular: um ficheiro atribuído à sua referência
    [many] Anular: { $count } ficheiros atribuídos às suas referências
   *[other] Anular: { $count } ficheiros atribuídos às suas referências
}

## Exporting.

files-export-folder-title = Escolher a pasta para onde exportar
files-export-title = { $count ->
    [one] Exportar um ficheiro
    [many] Exportar { $count } ficheiros
   *[other] Exportar { $count } ficheiros
}
files-export-all-what = Cada ficheiro é escrito na pasta que escolher a seguir, com o nome da sua referência, Autor Ano - Título, ou com o seu próprio se a não tiver; as suas pastas tornam-se pastas nela.
files-export-folder-what = Os ficheiros da pasta são escritos na que escolher a seguir, com os nomes das suas referências, ou com os seus próprios se as não tiverem; as pastas sob ela tornam-se pastas nela.
files-export-files-what = { $count ->
    [one] O ficheiro é escrito na pasta que escolher a seguir, com o nome da sua referência, ou com o seu próprio se a não tiver.
    [many] Os ficheiros são escritos na pasta que escolher a seguir, com os nomes das suas referências, ou com os seus próprios se as não tiverem.
   *[other] Os ficheiros são escritos na pasta que escolher a seguir, com os nomes das suas referências, ou com os seus próprios se as não tiverem.
}
files-export-bib = Com um references.bib
files-export-bib-hint = As obras a que os ficheiros pertencem, cada uma com o nome dos seus ficheiros onde são escritos, para que o Zotero ou o JabRef leiam a pasta por inteiro.
files-export-go = Escolher a pasta…
files-exporting = { $count ->
    [one] A exportar um ficheiro…
    [many] A exportar { $count } ficheiros…
   *[other] A exportar { $count } ficheiros…
}
files-exporting-progress = A exportar { $done } de { $count }: { $name }
files-exported = { $count ->
    [0] Nenhum ficheiro exportado
    [one] Um ficheiro exportado
    [many] { $count } ficheiros exportados
   *[other] { $count } ficheiros exportados
}
files-exported-folders = { $count ->
    [one] uma pasta
    [many] { $count } pastas
   *[other] { $count } pastas
}
files-exported-bib = com um references.bib
files-exported-stopped = parado quando faltavam { $count }
files-exported-show = Mostrar
files-export-failed = Não foi possível exportar os ficheiros
files-reveal-failed = Não foi possível mostrar a pasta
files-export = Exportar…
files-export-chosen = Exportar estes { $count }…
files-export-all = Exportar todos os ficheiros…

## A file shown in a side of the window (2026-10-26).

files-show = Acrescentar aos separadores de um documento…
files-open-elsewhere = Abrir noutro programa

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = Ver
files-rename = Mudar o nome
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Clique duas vezes, ou prima F2, para mudar o nome
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = Abrir no { $program }
files-open-with = Abrir com…
# The title of the window in which the program is chosen as a file.
files-open-with-title = Abrir «{ $name }» com
# What the window offers to choose, on macOS.
files-open-with-programs = Aplicações
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Outro programa…
files-open-with-system = Predefinição do sistema

# One place for files: images are files of the library (ADR 0070).
files-add-images = Acrescentar imagens…
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [one] «{ $name }» está entre os ficheiros
    [many] { $count } imagens estão entre os ficheiros
   *[other] { $count } imagens estão entre os ficheiros
}

# One place for files, the view (ADR 0070).
files-view = Vista
files-as-list = Lista
files-as-grid = Miniaturas
files-size-small = Pequeno
files-size-medium = Médio
files-size-large = Grande
files-include-subfolders = Incluir as subpastas
files-sort-kind = Por tipo
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Usado em
files-used-figure = Uma imagem em { $project }
files-used-figures = Uma imagem em { $count } documentos
files-used-font = Uma fonte em { $project }
files-used-fonts = Uma fonte em { $count } documentos
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = Um perfil de impressão em { $project }
files-used-profiles = Um perfil de impressão em { $count } documentos
files-used-nowhere = Ainda sem uso
files-pixels-label = Resolução
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Descrição
files-preview-none = Não há pré-visualização para este tipo de ficheiro
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Feito a partir de
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] É uma imagem num documento, que nada mostrará no seu lugar.
    [many] É uma imagem em { $count } documentos, que nada mostrarão no seu lugar.
   *[other] É uma imagem em { $count } documentos, que nada mostrarão no seu lugar.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] Um documento é composto nela, e terá outro aspeto onde a fonte não estiver instalada.
    [many] { $count } documentos são compostos nela, e terão outro aspeto onde a fonte não estiver instalada.
   *[other] { $count } documentos são compostos nela, e terão outro aspeto onde a fonte não estiver instalada.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] É o perfil de impressão com que um documento é exportado, o que não se pode fazer sem ele.
    [many] É o perfil de impressão com que { $count } documentos são exportados, o que não se pode fazer sem ele.
   *[other] É o perfil de impressão com que { $count } documentos são exportados, o que não se pode fazer sem ele.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Entre eles há imagens de um documento, que nada mostrará no seu lugar.
    [many] Entre eles há imagens de { $count } documentos, que nada mostrarão no seu lugar.
   *[other] Entre eles há imagens de { $count } documentos, que nada mostrarão no seu lugar.
}
files-remove-many-used-font = { $count ->
    [one] Um documento é composto numa das fontes que estão entre eles, e terá outro aspeto onde ela não estiver instalada.
    [many] { $count } documentos são compostos em fontes que estão entre eles, e terão outro aspeto onde elas não estiverem instaladas.
   *[other] { $count } documentos são compostos em fontes que estão entre eles, e terão outro aspeto onde elas não estiverem instaladas.
}
files-remove-many-used-profile = { $count ->
    [one] Entre eles está o perfil de impressão com que um documento é exportado, o que não se pode fazer sem ele.
    [many] Entre eles estão perfis de impressão com que { $count } documentos são exportados, o que não se pode fazer sem eles.
   *[other] Entre eles estão perfis de impressão com que { $count } documentos são exportados, o que não se pode fazer sem eles.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Cópias feitas a partir dele

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = Não há documento a que acrescentar
files-added-to-tabs = Acrescentado aos separadores de { $project }
files-already-in-tabs = Já está nos separadores de { $project }
files-show-tabs = Mostrar
files-name-by-reference = Dar o nome da referência
files-name-by-references = Dar os nomes das referências
files-named = { $count ->
    [one] Um ficheiro com o nome da sua referência
    [many] { $count } ficheiros com os nomes das suas referências
   *[other] { $count } ficheiros com os nomes das suas referências
}
files-named-kept = { $count ->
    [one] Um ficheiro sem referência manteve o seu nome
    [many] { $count } ficheiros sem referência mantiveram os seus nomes
   *[other] { $count } ficheiros sem referência mantiveram os seus nomes
}
files-named-none = Os nomes já eram os das referências

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Copiar
files-copy-chosen = Copiar estes { $count }
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [one] Copiar a imagem
    [many] Copiar as { $count } imagens
   *[other] Copiar as { $count } imagens
}
files-copied = { $count ->
    [one] Copiado
    [many] { $count } ficheiros copiados
   *[other] { $count } ficheiros copiados
}
files-copy-failed = Não foi possível copiar o ficheiro

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Reduzir o tamanho…
files-smaller-title = Reduzir o tamanho de «{ $name }»
# Under the title of the dialog.
files-smaller-beside = Faz-se um novo ficheiro ao lado dele.
files-smaller-resolution = Resolução (ppp)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Sem alteração
# How good the JPEG of each image is made.
files-smaller-quality = Qualidade
files-smaller-high = Alta
files-smaller-medium = Média
files-smaller-low = Baixa
files-smaller-colour = Cor
files-smaller-grey = Cinzento
files-smaller-black-white = Preto e branco
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = Cerca de { $before } → { $after }
files-smaller-trying = A experimentar…
files-smaller-no-images = Não tem imagens.
files-smaller-none = Nada ficaria mais pequeno.
files-smaller-go = Reduzir
# In the line at the foot of the window, while it is made.
files-smaller-working = A reduzir o tamanho de «{ $name }»…
files-smaller-progress = A reduzir o tamanho de «{ $name }», imagem { $done } de { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Tamanho reduzido: { $before } → { $after }
files-smaller-left = { $count ->
    [one] Uma imagem ficou como estava
    [many] { $count } imagens ficaram como estavam
   *[other] { $count } imagens ficaram como estavam
}
files-smaller-nothing = Nada em «{ $name }» pôde ser reduzido
files-smaller-failed = Não foi possível reduzir o tamanho de «{ $name }»

## The reference of one file, and the services searched by title (record 0156).

files-find = Procurar a sua referência…
files-find-title = A referência de «{ $name }»
files-find-finding = A procurar a referência…
files-find-read = Lido no ficheiro
files-find-read-title = Título
files-find-read-people = Pessoas
files-find-read-year = Ano
files-find-read-number = Número
files-find-read-nothing = Não se conseguiu ler nada nele.
files-find-proposals = Propostas
files-find-words = Procurar por
files-find-search = Procurar
files-find-stop = Parar
files-find-this = Esta
files-find-other = Outra referência…
files-find-new = Nova referência
files-find-given = Atribuído a { $reference }
files-find-failed = Não foi possível encontrar a referência
files-find-give-failed = Não foi possível atribuir o ficheiro à referência
files-proposed-searched = Uma nova referência · de { $source }, pelo título
files-proposed-words = Uma nova referência · de { $source }, pelas palavras procuradas
files-proposed-sent = Procurou-se: { $words }
files-going-search-titles = Procurar pelo título onde não se encontra um número
files-going-searching = A procurar pelo título…

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Limpar o ficheiro…
# The same, for several PDFs at once.
files-unclutter-many = Limpar os ficheiros…
files-without-title = Uma cópia de «{ $name }» sem…
# Under the title of the window.
files-without-beside = Faz-se um novo ficheiro ao lado dele.
files-without-reading = A ler…
files-without-nothing = Não contém nada que se possa tirar.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Comentários e marcações
files-without-kind-repeated = Imagens repetidas
files-without-kind-links = Ligações
files-without-kind-bookmarks = Marcadores
files-without-kind-attached = Ficheiros anexos
files-without-kind-forms = Formulários
files-without-kind-scripts = Scripts
files-without-kind-thumbnails = Miniaturas
files-without-kind-about = Metadados
files-without-kind-programs = Dados de aplicações
files-without-kind-unseen = Camada de texto escondida
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] 1 comentário
    [many] { $count } comentários
   *[other] { $count } comentários
}
files-without-count-links = { $count ->
    [one] 1 ligação
    [many] { $count } ligações
   *[other] { $count } ligações
}
files-without-count-bookmarks = { $count ->
    [one] 1 marcador
    [many] { $count } marcadores
   *[other] { $count } marcadores
}
files-without-count-attached = { $count ->
    [one] 1 ficheiro
    [many] { $count } ficheiros
   *[other] { $count } ficheiros
}
files-without-count-forms = { $count ->
    [one] 1 campo
    [many] { $count } campos
   *[other] { $count } campos
}
files-without-count-scripts = { $count ->
    [one] 1 script
    [many] { $count } scripts
   *[other] { $count } scripts
}
files-without-count-thumbnails = { $count ->
    [one] em 1 página
    [many] em { $count } páginas
   *[other] em { $count } páginas
}
files-without-count-programs = { $count ->
    [one] em 1 lugar
    [many] em { $count } lugares
   *[other] em { $count } lugares
}
files-without-count-unseen = { $count ->
    [one] em 1 página
    [many] em { $count } páginas
   *[other] em { $count } páginas
}
# Of a picture repeated: on how many pages it is drawn.
files-without-on-pages = { $count ->
    [one] em 1 página
    [many] em { $count } páginas
   *[other] em { $count } páginas
}
# What stands for a picture repeated: its size in pixels.
files-without-picture-alt = Uma imagem de { $width } × { $height }
files-without-signed = O PDF está assinado; a cópia não.
files-without-filled = Os valores preenchidos são tirados com os formulários.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = Cerca de { $before } → { $after }
files-without-go = Fazer a cópia
# In the line at the foot of the window, while it is made.
files-without-working = A fazer uma cópia de «{ $name }»…
files-without-progress = A fazer uma cópia de «{ $name }», página { $done } de { $count }
# The message when it is made: the size before, and the size after.
files-without-made = Fez-se uma cópia: { $before } → { $after }
files-without-failed = Não foi possível fazer uma cópia de «{ $name }»

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Cada novo ficheiro é feito ao lado do seu PDF. Nenhum é removido.
files-many-stop = Parar
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Parado depois de { $done } de { $count }
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] Não foi possível ler 1 ficheiro
    [many] Não foi possível ler { $count } ficheiros
   *[other] Não foi possível ler { $count } ficheiros
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] O ficheiro feito foi removido
    [many] Os { $count } ficheiros feitos foram removidos
   *[other] Os { $count } ficheiros feitos foram removidos
}
files-many-undo-failed = Não foi possível remover os ficheiros feitos
files-smaller-many-title = Reduzir o tamanho de { $count } PDF
# While what each comes to is found, one file after another.
files-smaller-many-trying = A experimentar { $done } de { $count }: { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → cerca de { $after }
files-smaller-many-no-images = Sem imagens
files-smaller-many-not-tried = Não experimentado
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [one] 1 ficheiro com pouco a ganhar
    [many] { $count } ficheiros com pouco a ganhar
   *[other] { $count } ficheiros com pouco a ganhar
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [one] 1 ficheiro, { $before } → cerca de { $after }
    [many] { $count } ficheiros, { $before } → cerca de { $after }
   *[other] { $count } ficheiros, { $before } → cerca de { $after }
}
files-smaller-many-go = Reduzir ({ $count })
files-smaller-many-unread = Não foi possível saber com que tamanho ficariam os ficheiros
# In the line at the foot of the window, while they are made.
files-smaller-many-working = A reduzir o tamanho de { $count } PDF…
files-smaller-many-progress = A reduzir, { $done } de { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] 1 ficheiro reduzido: { $before } → { $after }
    [many] { $count } ficheiros reduzidos: { $before } → { $after }
   *[other] { $count } ficheiros reduzidos: { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] 1 não ficou mais pequeno, e dele não se fez um novo ficheiro
    [many] { $count } não ficaram mais pequenos, e deles não se fizeram novos ficheiros
   *[other] { $count } não ficaram mais pequenos, e deles não se fizeram novos ficheiros
}
files-smaller-many-not-made = { $count ->
    [one] 1 não pôde ser reduzido
    [many] { $count } não puderam ser reduzidos
   *[other] { $count } não puderam ser reduzidos
}
files-smaller-many-nothing = Nada pôde ser reduzido
files-smaller-many-failed = Não foi possível reduzir o tamanho dos ficheiros
files-without-many-title = Cópias de { $count } PDF sem…
# While what each file holds is read, one file after another.
files-without-many-reading = A ler { $done } de { $count }: { $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [one] em 1 ficheiro
    [many] em { $count } ficheiros
   *[other] em { $count } ficheiros
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [one] mais 1 ficheiro
    [many] mais { $count } ficheiros
   *[other] mais { $count } ficheiros
}
files-without-many-signed = { $count ->
    [one] 1 ficheiro está assinado; a sua cópia não.
    [many] { $count } ficheiros estão assinados; as suas cópias não.
   *[other] { $count } ficheiros estão assinados; as suas cópias não.
}
files-without-many-filled = { $count ->
    [one] O que foi preenchido sai com o formulário, em 1 ficheiro.
    [many] O que foi preenchido sai com o formulário, em { $count } ficheiros.
   *[other] O que foi preenchido sai com o formulário, em { $count } ficheiros.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] 1 ficheiro, { $before } → cerca de { $after }
    [many] { $count } ficheiros, { $before } → cerca de { $after }
   *[other] { $count } ficheiros, { $before } → cerca de { $after }
}
files-without-many-go = Fazer as cópias ({ $count })
files-without-many-unread = Não foi possível ler o que os ficheiros contêm
# In the line at the foot of the window, while they are made.
files-without-many-working = A fazer { $count } cópias…
files-without-many-progress = A fazer uma cópia, { $done } de { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] 1 cópia feita: { $before } → { $after }
    [many] { $count } cópias feitas: { $before } → { $after }
   *[other] { $count } cópias feitas: { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] Não foi possível fazer 1 cópia
    [many] Não foi possível fazer { $count } cópias
   *[other] Não foi possível fazer { $count } cópias
}
files-without-many-nothing = Não foi possível fazer nenhuma cópia
files-without-many-failed = Não foi possível fazer as cópias

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Pasta
files-column-name = Nome do ficheiro
files-column-size = Tamanho
files-column-reference = Referência
files-column-added = Data de adição
files-column-kind = Tipo
files-columns = Colunas
files-sort-folder = Por pasta

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Mostrar o que contém
files-thing-hide = Esconder o que contém
files-thing-show-page = Mostrar na página
files-thing-page = Página { $page }
files-thing-more = { $count ->
    [one] e mais 1
    [many] e mais { $count }
   *[other] e mais { $count }
}
files-thing-none = Não se conseguiu ler nada disto.
files-thing-untitled = Sem nome
files-thing-empty = Vazio
# The kinds of comments and markings.
files-thing-note = Nota
files-thing-highlight = Realce
files-thing-underline = Sublinhado
files-thing-struckOut = Rasurado
files-thing-text = Texto na página
files-thing-line = Linha
files-thing-shape = Forma
files-thing-drawing = Desenho
files-thing-stamp = Carimbo
files-thing-marking = Marcação
# Where a link leads.
files-thing-to-page = Para a página { $page }
files-thing-to-named = Para «{ $name }» no ficheiro
files-thing-to-file = Para o ficheiro { $name }
files-thing-to-nowhere = Destino desconhecido
# Where a script runs.
files-thing-runs-opening = Quando o ficheiro se abre
files-thing-runs-name = Pelo nome «{ $name }»
files-thing-runs-field = No campo «{ $name }»
files-thing-runs-page = Quando a página { $page } se abre ou se fecha
files-thing-runs-marking = Numa marcação da página { $page }
files-thing-runs-document = Quando o ficheiro se fecha, se guarda ou se imprime
files-thing-runs-other = Noutro lugar do ficheiro
