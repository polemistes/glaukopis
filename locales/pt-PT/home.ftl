# The documents: the list of them, and what is done with them.

home-join = Juntar-se a um documento partilhado
home-from-document = Importar um documento…
home-new = Novo documento

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Mais
home-search = Procurar um documento
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Procurar em
home-search-last = Procurar no último documento
home-search-none = Nenhum documento tem esse nome.
home-list-none = Não há documentos.

## Folders of documents

home-new-folder = Nova pasta
home-folder-rename-title = Mudar o nome da pasta
home-folder-name-placeholder = Nome da pasta
home-folder-name-missing = Dê um nome à pasta.
home-menu-move = Mover para a pasta
home-menu-out = Fora das pastas
home-folder-open-at-start = Desdobrada ao iniciar
home-folder-delete-title = Eliminar a pasta «{ $name }»?
home-folder-delete-message = As pastas e os documentos que contém ficam: sobem para onde a pasta estava.
home-folder-delete-confirm = Eliminar a pasta
home-folder-failed = Não foi possível fazer isso com a pasta
home-moved-to = «{ $name }» foi movido para { $folder }
home-moved-out = «{ $name }» já não está em nenhuma pasta
home-move-failed = Não foi possível mover o documento

## The pane at the left, which shows one of three lists

home-lists = Documentos, referências e ficheiros
home-list-documents = Documentos
home-list-references = Referências
home-list-files = Ficheiros
home-pane = A lista de documentos
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = A lista
home-pane-between = Entre a lista e a vista
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Está aberto agora
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Abrir ao lado
home-enter-beside = Entrar ao lado
home-enter = Entrar
home-open = Abrir
home-close = Fechar
home-new-menu = Novo documento, nova pasta, juntar-se a um ou abrir um
home-start-recent = Abertos por último
home-fold = Recolher
home-unfold = Desdobrar
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = Não foi possível lê-lo
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Ainda sem nada

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = Novo documento aqui
home-owl-new-folder = Nova pasta aqui

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Um documento de todos os documentos…
home-map-title = Um documento de todos os documentos
home-map-about = Um novo documento: as pastas como elementos, e sob cada pasta os documentos que contém.
home-map-name-default = Documentos
home-map-what = O que o documento contém
home-map-names = Só os nomes
home-map-names-hint = Um elemento por documento, com a sua descrição como texto.
home-map-everything = Com tudo o que têm dentro
home-map-everything-hint = Sob cada documento todos os seus elementos, com os nomes e os textos.
home-map-note = As citações mantêm as suas referências. Uma remissão para uma imagem, uma tabela ou uma parte não aponta para nada no novo documento, e os comentários ficam para trás.
home-map-reading = A ler «{ $name }»…
home-map-working = A fazer o documento…
home-map-make = Fazer o documento
home-map-failed = Não foi possível fazer o documento

## When there are none yet

home-welcome = Boas-vindas ao Glaukopis
home-welcome-text = Um programa de escrita orientado para as ideias
home-begin = Começar um documento

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Mais para { $name }
home-deleted-projects = { $count ->
    [one] { $count } documento eliminado
    [many] { $count } documentos eliminados
   *[other] { $count } documentos eliminados
}

## The menu of a document

home-menu-rename = Mudar o nome…
home-menu-duplicate = Duplicar…
home-menu-history = Versões anteriores…
home-menu-save-file = Exportar como ficheiro…
home-menu-save-org = Exportar como Org…

## Naming a document

home-rename-title = Mudar o nome do documento
home-duplicate-title = Duplicar o documento
home-name = Nome
home-name-placeholder = Nome
home-name-missing = Dê um nome ao documento.
home-create = Criar
home-duplicate = Duplicar
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, cópia
home-failed = Isso não resultou.

## Deleting a document

home-delete-title = Eliminar «{ $name }»?
home-delete-message = O documento é movido para o lixo do Glaukopis, de onde pode ser trazido de volta. As referências não são tocadas.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = O documento é movido para o lixo do Glaukopis nos seus computadores, de onde pode ser trazido de volta.
home-delete-owner = O documento é movido para o lixo do Glaukopis, de onde pode ser trazido de volta. Fica no servidor e com aqueles com quem o partilha; para o tirar do servidor, abra-o e deixe primeiro de o partilhar.
home-delete-member = O documento é movido para o lixo do Glaukopis, de onde pode ser trazido de volta. Os outros ficam com o deles.
home-delete-confirm = Eliminar o documento
home-deleted = «{ $name }» foi movido para o lixo
home-delete-failed = Não foi possível eliminar o documento

## The trash

home-trash-title = Documentos eliminados
home-trash-none = Não há nenhum.
home-deleted-ago = Eliminado { $ago }
home-restore = Trazer de volta
home-restored = «{ $name }» está de volta entre os documentos
home-restore-failed = Não foi possível trazer o documento de volta
home-purge = Remover de vez
home-purge-title = Remover «{ $name }» de vez?
home-purge-message = O que o documento contém não pode ser trazido de volta depois disto. As referências não são tocadas.
home-purge-failed = Não foi possível remover o documento

## Earlier versions of a document

home-history-title = Versões anteriores
home-history-about = De «{ $name }». Uma versão abre-se como documento próprio; este fica como está.
home-history-none = Ainda não se guardou nenhuma. Uma versão guarda-se de vez em quando enquanto se trabalha: de perto para o recente, mais espaçadamente para o antigo.
home-history-open = Abrir uma cópia
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, em { $day }
home-history-unread = Não foi possível ler as versões anteriores
home-history-open-failed = Não foi possível abrir essa versão

## A document as one file

home-file-open = Importar um ficheiro do Glaukopis…
home-file-open-title = Importar um ficheiro do Glaukopis
# The kind of file, in the dialog that asks for one.
home-file-filter = Documento do Glaukopis
home-file-save-title = Exportar o documento como ficheiro
home-file-saved = «{ $name }» foi exportado como ficheiro
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Exportar «{ $name }»
home-whence = Incluir origens e metadados
home-whence-export = Exportar
home-file-save-failed = Não foi possível exportar o documento como ficheiro
home-file-open-failed = Não foi possível importar o ficheiro de documento
home-file-opened = «{ $name }» foi feito a partir do ficheiro
home-file-opened-added = «{ $name }» foi feito a partir do ficheiro. { $count ->
    [one] Uma obra foi acrescentada
    [many] { $count } obras foram acrescentadas
   *[other] { $count } obras foram acrescentadas
} às suas referências.
home-file-problems = { $count ->
    [one] Não foi possível trazer uma obra para as suas referências. É citada como estava no ficheiro.
    [many] Não foi possível trazer { $count } obras para as suas referências. São citadas como estavam no ficheiro.
   *[other] Não foi possível trazer { $count } obras para as suas referências. São citadas como estavam no ficheiro.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Obras citadas
home-file-references-about = Antes de se fazer «{ $name }»: tem estas obras entre as suas referências, mas não como estão no ficheiro.
home-file-in-file = No ficheiro
home-file-same-id = Diferente da sua referência
home-file-merged = Entre as suas referências, fundida nesta
home-file-what-to-do = Ação
home-file-keep-library = Manter a sua
home-file-take-file = Ficar com a do ficheiro
home-file-keep-both = Manter ambas
home-file-cite-library = Citar a sua
home-file-add-another = Acrescentar a do ficheiro como outra obra
home-file-same = { $count ->
    [one] Uma obra está entre as suas referências como está no ficheiro.
    [many] { $count } obras estão entre as suas referências como estão no ficheiro.
   *[other] { $count } obras estão entre as suas referências como estão no ficheiro.
}
home-file-added = { $count ->
    [one] Uma obra não está entre as suas referências, e é-lhes acrescentada.
    [many] { $count } obras não estão entre as suas referências, e são-lhes acrescentadas.
   *[other] { $count } obras não estão entre as suas referências, e são-lhes acrescentadas.
}
home-file-make = Fazer o documento

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Importar um ficheiro Org…
home-org-open-title = Importar um ficheiro Org
# The kind of file, in the dialog that asks for one.
home-org-filter = Ficheiro Org
home-org-open-failed = Não foi possível importar o ficheiro Org
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
    [one] Tem uma citação solta.
    [many] Tem { $count } citações soltas.
   *[other] Tem { $count } citações soltas.
}
home-org-save-title = Escolher a pasta para onde exportar o documento como Org
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = Substituir { $files }?
home-org-replace-message = A pasta já tem isto, e vai perder-se.
home-org-replace = Substituir
home-org-saved = «{ $name }» foi exportado como Org
home-org-save-failed = Não foi possível exportar o documento como Org

## Changes of the home undone and done again
home-redo = Refazer
# What was undone, as the message of the change said it.
home-undone = Anulado: { $what }
home-undo-failed = Não foi possível anular isso

## What a change of the home says, with a way back
home-renamed = «{ $old }» chama-se agora «{ $name }»
home-project-made = «{ $name }» foi feito
home-folder-made = A pasta «{ $name }» foi feita
home-moved-many-to = { $count ->
    [one] { $count } item foi movido para { $folder }
    [many] { $count } itens foram movidos para { $folder }
   *[other] { $count } itens foram movidos para { $folder }
}
home-moved-many-out = { $count ->
    [one] { $count } item não está agora em nenhuma pasta
    [many] { $count } itens não estão agora em nenhuma pasta
   *[other] { $count } itens não estão agora em nenhuma pasta
}
home-folder-deleted = A pasta «{ $name }» foi eliminada; o que nela estava subiu
home-deleted-many = { $count ->
    [one] { $count } item foi eliminado
    [many] { $count } itens foram eliminados
   *[other] { $count } itens foram eliminados
}
home-not-in-trash = O documento já não está no lixo.
home-folders-delete-title = { $count ->
    [one] Eliminar { $count } pasta?
    [many] Eliminar { $count } pastas?
   *[other] Eliminar { $count } pastas?
}
home-folders-delete-message = As pastas e os documentos que contêm ficam: sobem para onde as pastas estavam.
home-folders-delete-confirm = Eliminar as pastas
home-delete-many-title = { $count ->
    [one] Eliminar { $count } documento?
    [many] Eliminar { $count } documentos?
   *[other] Eliminar { $count } documentos?
}
home-delete-many-message = Os documentos são movidos para o lixo do Glaukopis, de onde podem ser trazidos de volta. As referências não são tocadas.
home-delete-many-message-phone = Os documentos são movidos para o lixo do Glaukopis nos seus computadores, de onde podem ser trazidos de volta.
home-delete-many-shared = Os documentos são movidos para o lixo do Glaukopis, de onde podem ser trazidos de volta. Os que partilha ficam no servidor e com os outros.
home-delete-many-confirm = Eliminar os documentos

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Partilhar…

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Importar um mapa mental…
home-mindmap-open-title = Importar um mapa mental
home-mindmap-filter = Mapa mental (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = Não foi possível importar o mapa mental
home-menu-save-mindmap = Exportar como mapa mental…
home-mindmap-save-title = Exportar o documento como mapa mental
home-mindmap-filter-freeplane = Freeplane e FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = «{ $name }» foi exportado como mapa mental
home-mindmap-save-failed = Não foi possível exportar o documento como mapa mental
home-mindmap-not-a-map = «{ $name }» não é um mapa mental do Freeplane, do FreeMind ou do XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = Parte do que o mapa mental contém não tem lugar num documento, e ficou de fora:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = Parte do que o documento contém não tem lugar num mapa mental, e ficou de fora:
home-mindmap-left-out-images = { $count ->
    [one] Uma imagem
    [many] { $count } imagens
   *[other] { $count } imagens
}
home-mindmap-left-out-pictures = { $count ->
    [one] Uma imagem num texto; a sua legenda ficou
    [many] { $count } imagens em textos; as suas legendas ficaram
   *[other] { $count } imagens em textos; as suas legendas ficaram
}
home-mindmap-left-out-clouds = { $count ->
    [one] Uma nuvem
    [many] { $count } nuvens
   *[other] { $count } nuvens
}
home-mindmap-left-out-summaries = { $count ->
    [one] Um resumo
    [many] { $count } resumos
   *[other] { $count } resumos
}
home-mindmap-left-out-boundaries = { $count ->
    [one] Um limite
    [many] { $count } limites
   *[other] { $count } limites
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] Uma ligação a uma página da web ou a um ficheiro
    [many] { $count } ligações a páginas da web ou a ficheiros
   *[other] { $count } ligações a páginas da web ou a ficheiros
}
home-mindmap-left-out-icons = { $count ->
    [one] Um ícone ou marcador que o Glaukopis não conhece
    [many] { $count } ícones ou marcadores que o Glaukopis não conhece
   *[other] { $count } ícones ou marcadores que o Glaukopis não conhece
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] Um atributo que não Kind, Time e Left out
    [many] { $count } atributos que não Kind, Time e Left out
   *[other] { $count } atributos que não Kind, Time e Left out
}
home-mindmap-left-out-labels = { $count ->
    [one] Uma etiqueta depois da primeira, que se tornou a parte
    [many] { $count } etiquetas depois da primeira, que se tornou a parte
   *[other] { $count } etiquetas depois da primeira, que se tornou a parte
}
home-mindmap-left-out-times = { $count ->
    [one] Um tempo que não foi possível ler
    [many] { $count } tempos que não foi possível ler
   *[other] { $count } tempos que não foi possível ler
}
home-mindmap-left-out-associations = { $count ->
    [one] Uma associação a um tópico que não está lá
    [many] { $count } associações a tópicos que não estão lá
   *[other] { $count } associações a tópicos que não estão lá
}
home-mindmap-left-out-references = { $count ->
    [one] Uma remissão para uma imagem, uma tabela ou uma parte, que lá não tem nada para onde apontar
    [many] { $count } remissões para imagens, tabelas ou partes, que lá não têm nada para onde apontar
   *[other] { $count } remissões para imagens, tabelas ou partes, que lá não têm nada para onde apontar
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Favoritos
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Ordenar
home-sort-name = Por nome
home-sort-changed = Por data de alteração
home-sort-a-z = De A a Z
home-sort-z-a = De Z a A
home-sort-newest = Mais recentes primeiro
home-sort-oldest = Mais antigos primeiro
home-favourite-add = Acrescentar aos favoritos
home-favourite-remove = Retirar dos favoritos

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = Nova janela
home-open-window = Abrir numa nova janela

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = Mover «{ $name }» para dentro de «{ $into }»?
home-into-message = Torna-se aí um elemento, com tudo o que está sob ele, e deixa de ser um documento próprio. O documento vai para o lixo, de onde pode ser trazido de volta.
home-into-confirm = Mover
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = «{ $name }» não pode ser movido para dentro de outro documento
home-into-shared-message = Está partilhado, e outros escrevem nele. Mantenha Ctrl premido enquanto arrasta, para o copiar.
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = «{ $name }» foi movido para dentro de «{ $into }»
home-copied-into = «{ $name }» foi copiado para dentro de «{ $into }»
home-moved-many-into = { $count } elementos foram movidos para dentro de «{ $into }»
home-copied-many-into = { $count } elementos foram copiados para dentro de «{ $into }»

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = Caixa de entrada
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = Receber aqui
# On the row of the folder that receives.
home-receives = Recebe
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = «{ $name }» é agora um documento em { $folder }
home-documents-of = { $count } documentos foram feitos em { $folder }
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = Acrescentar ficheiros…
# The title of the system's dialog in which the files are chosen.
home-add-files-title = Acrescentar ficheiros
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = Importar notas…
