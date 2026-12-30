# The documents: the list of them, and what is done with them.

home-join = Juntar-se a um projeto partilhado
home-from-document = Um projeto a partir de um documento…
home-new = Novo projeto

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Mais
home-search = Encontrar um projeto
home-search-none = Nenhum projeto tem esse nome.
home-list-none = Não há projetos.

## Folders of documents

home-new-folder = Nova pasta
home-folder-rename-title = Mudar o nome da pasta
home-folder-name-placeholder = O que a pasta contém
home-folder-name-missing = Dê um nome à pasta.
home-menu-move = Mover para a pasta
home-menu-out = Fora das pastas
home-folder-delete-title = Eliminar a pasta «{ $name }»?
home-folder-delete-message = As pastas e os projetos que contém ficam: sobem para onde a pasta estava.
home-folder-delete-confirm = Eliminar a pasta
home-folder-failed = Não foi possível fazer isso com a pasta
home-moved-to = «{ $name }» foi movido para { $folder }
home-moved-out = «{ $name }» já não está em nenhuma pasta
home-move-failed = Não foi possível mover o projeto

## The pane at the left, which shows one of three lists

## The owl map: the documents drawn around the owl, the folders as plain labels

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Um mapa dos projetos…
home-map-title = Um mapa dos projetos
home-map-about = Um novo projeto, com um mapa: as pastas como elementos, e sob cada pasta os projetos que contém.
home-map-name-default = Projetos
home-map-what = O que o mapa contém
home-map-names = Só os nomes
home-map-names-hint = Um elemento por projeto, com a sua descrição como texto.
home-map-everything = Com tudo o que têm dentro
home-map-everything-hint = Sob cada projeto os seus mapas, e sob cada mapa todos os seus elementos, com os nomes e os textos.
home-map-note = As citações guardam as suas referências. Uma remissão para uma figura ou uma parte não aponta para nada no novo projeto, e os comentários ficam para trás.
home-map-reading = A ler «{ $name }»…
home-map-working = A fazer o mapa…
home-map-make = Fazer o mapa
home-map-failed = Não foi possível fazer o mapa dos projetos

## When there are none yet

home-welcome = Boas-vindas ao Glaukopis
home-begin = Começar um projeto

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Mais para { $name }
home-deleted-projects = { $count ->
    [one] { $count } projeto eliminado
    [many] { $count } projetos eliminados
   *[other] { $count } projetos eliminados
}

## The menu of a document

home-menu-rename = Mudar o nome…
home-menu-duplicate = Duplicar…
home-menu-history = Versões anteriores…

## Naming a document

home-rename-title = Mudar o nome do projeto
home-duplicate-title = Duplicar o projeto
home-name = Nome
home-name-placeholder = O título de trabalho do livro ou do artigo
home-name-missing = Dê um nome ao projeto.
home-create = Criar
home-duplicate = Duplicar
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, cópia
home-failed = Isso não resultou.

## Deleting a document

home-delete-title = Eliminar «{ $name }»?
home-delete-message = O projeto é movido para o lixo do Glaukopis, de onde pode ser trazido de volta. As referências não são tocadas.
home-delete-owner = O projeto é movido para o lixo do Glaukopis, de onde pode ser trazido de volta. Fica no servidor e com aqueles com quem o partilha; para o tirar do servidor, abra-o e deixe primeiro de o partilhar.
home-delete-member = O projeto é movido para o lixo do Glaukopis, de onde pode ser trazido de volta. Os outros ficam com o deles.
home-delete-confirm = Eliminar o projeto
home-deleted = «{ $name }» foi movido para o lixo
home-delete-failed = Não foi possível eliminar o projeto

## The trash

home-trash-title = Projetos eliminados
home-trash-none = Não há nenhum.
home-deleted-ago = Eliminado { $ago }
home-restore = Trazer de volta
home-restored = «{ $name }» está de volta entre os projetos
home-restore-failed = Não foi possível trazer o projeto de volta
home-purge = Remover de vez
home-purge-title = Remover «{ $name }» de vez?
home-purge-message = O que o projeto contém não pode ser trazido de volta depois disto. As referências não são tocadas.
home-purge-failed = Não foi possível remover o projeto

## Earlier versions of a document

home-history-title = Versões anteriores
home-history-about = De «{ $name }». Uma versão abre-se como projeto próprio; este fica como está.
home-history-none = Ainda não se guardou nenhuma. Uma versão guarda-se de vez em quando enquanto se trabalha: de perto para o recente, mais espaçadamente para o antigo.
home-history-open = Abrir uma cópia
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, em { $day }
home-history-unread = Não foi possível ler as versões anteriores
home-history-open-failed = Não foi possível abrir essa versão

## A document as one file

## A document as Org: its readable copy in a folder, and a new document made of an Org file

## Changes of the home undone and done again

## What a change of the home says, with a way back

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

## A document, or elements of one, dropped on the row of another document or of one of its elements

## The Inbox: the folder that is always there, in which what comes from outside is put as documents
