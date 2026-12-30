# The documents: the list of them, and what is done with them.

home-join = Unirse a un proyecto compartido
home-from-document = Un proyecto a partir de un documento…
home-new = Nuevo proyecto

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Más
home-search = Buscar un proyecto
home-search-none = Ningún proyecto se llama así.
home-list-none = No hay proyectos.

## Folders of documents

home-new-folder = Nueva carpeta
home-folder-rename-title = Renombrar la carpeta
home-folder-name-placeholder = Lo que contiene la carpeta
home-folder-name-missing = Dé un nombre a la carpeta.
home-menu-move = Mover a una carpeta
home-menu-out = Fuera de las carpetas
home-folder-delete-title = ¿Eliminar la carpeta «{ $name }»?
home-folder-delete-message = Las carpetas y los proyectos que contiene se conservan: suben a donde estaba la carpeta.
home-folder-delete-confirm = Eliminar la carpeta
home-folder-failed = Eso no se pudo hacer con la carpeta
home-moved-to = «{ $name }» se movió a { $folder }
home-moved-out = «{ $name }» ya no está en ninguna carpeta
home-move-failed = No se pudo mover el proyecto

## The pane at the left, which shows one of three lists

## The owl map: the documents drawn around the owl, the folders as plain labels

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Un mapa de los proyectos…
home-map-title = Un mapa de los proyectos
home-map-about = Un proyecto nuevo, con un mapa: las carpetas como elementos, y bajo cada carpeta los proyectos que contiene.
home-map-name-default = Proyectos
home-map-what = Qué contiene el mapa
home-map-names = Solo los nombres
home-map-names-hint = Un elemento por cada proyecto, con su descripción como texto.
home-map-everything = Con todo lo que contienen
home-map-everything-hint = Bajo cada proyecto sus mapas, y bajo cada mapa todos sus elementos, con sus nombres y textos.
home-map-note = Las citas conservan sus referencias. Una remisión a una figura o a una parte no apunta a nada en el proyecto nuevo, y los comentarios se quedan atrás.
home-map-reading = Leyendo «{ $name }»…
home-map-working = Haciendo el mapa…
home-map-make = Hacer el mapa
home-map-failed = No se pudo hacer el mapa de los proyectos

## When there are none yet

home-welcome = Le damos la bienvenida a Glaukopis
home-begin = Empezar un proyecto

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Más para { $name }
home-deleted-projects = { $count ->
    [one] { $count } proyecto eliminado
    [many] { $count } de proyectos eliminados
   *[other] { $count } proyectos eliminados
}

## The menu of a document

home-menu-rename = Renombrar…
home-menu-duplicate = Duplicar…
home-menu-history = Versiones anteriores…

## Naming a document

home-rename-title = Renombrar el proyecto
home-duplicate-title = Duplicar el proyecto
home-name = Nombre
home-name-placeholder = El título provisional del libro o el artículo
home-name-missing = Dé un nombre al proyecto.
home-create = Crear
home-duplicate = Duplicar
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, copia
home-failed = Eso no funcionó.

## Deleting a document

home-delete-title = ¿Eliminar «{ $name }»?
home-delete-message = El proyecto se mueve a la papelera de Glaukopis, de la que se puede recuperar. Sus referencias no se tocan.
home-delete-owner = El proyecto se mueve a la papelera de Glaukopis, de la que se puede recuperar. Sigue en el servidor y con aquellos con quienes lo comparte; para quitarlo del servidor, ábralo y deje de compartirlo primero.
home-delete-member = El proyecto se mueve a la papelera de Glaukopis, de la que se puede recuperar. Los demás conservan el suyo.
home-delete-confirm = Eliminar el proyecto
home-deleted = «{ $name }» se movió a la papelera
home-delete-failed = No se pudo eliminar el proyecto

## The trash

home-trash-title = Proyectos eliminados
home-trash-none = No hay ninguno.
home-deleted-ago = Eliminado { $ago }
home-restore = Recuperar
home-restored = «{ $name }» vuelve a estar entre los proyectos
home-restore-failed = No se pudo recuperar el proyecto
home-purge = Eliminar definitivamente
home-purge-title = ¿Eliminar «{ $name }» definitivamente?
home-purge-message = Después de esto, lo que contiene el proyecto no se puede recuperar. Sus referencias no se tocan.
home-purge-failed = No se pudo eliminar el proyecto

## Earlier versions of a document

home-history-title = Versiones anteriores
home-history-about = De «{ $name }». Una versión se abre como proyecto propio; este se queda como está.
home-history-none = Aún no se ha guardado ninguna. Se guarda una versión de vez en cuando mientras trabaja: a menudo para lo reciente, más de tarde en tarde para lo antiguo.
home-history-open = Abrir una copia
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, a { $day }
home-history-unread = No se pudieron leer las versiones anteriores
home-history-open-failed = No se pudo abrir esa versión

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
